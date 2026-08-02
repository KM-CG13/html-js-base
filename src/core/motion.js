import { assertElement } from "./dom.js";

/**
 * Returns whether a value implements the visibility motion adapter contract.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isMotionAdapter(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.enter === "function" &&
    typeof value.leave === "function"
  );
}

function resolveTask(result) {
  if (result === undefined || result === null) {
    return null;
  }

  if (typeof result.then === "function") {
    return { cancel: null, promise: Promise.resolve(result) };
  }

  if (
    typeof result === "object" &&
    result !== null &&
    typeof result.cancel === "function" &&
    result.finished &&
    typeof result.finished.then === "function"
  ) {
    return {
      cancel: () => result.cancel(),
      promise: Promise.resolve(result.finished),
    };
  }

  throw new TypeError("Motion adapters must return an Animation, a Promise, or nothing.");
}

/**
 * Coordinates optional enter and leave motion around the hidden attribute.
 *
 * @param {HTMLElement} element
 * @param {{ enter: Function, leave: Function } | null} adapter
 * @param {(phase: "closed" | "closing" | "open" | "opening") => void} reflectPhase
 * @returns {{ destroy: () => void, hide: (context: object, complete: () => void) => void, set: (visible: boolean) => void, show: (context: object, complete: () => void) => void }}
 */
export function createVisibilityMotion(element, adapter, reflectPhase) {
  assertElement(element, "element");

  if (!(element instanceof HTMLElement)) {
    throw new TypeError("element must be an HTMLElement.");
  }

  if (adapter !== null && !isMotionAdapter(adapter)) {
    throw new TypeError("adapter must provide enter and leave functions.");
  }

  if (typeof reflectPhase !== "function") {
    throw new TypeError("reflectPhase must be a function.");
  }

  const initiallyInert = element.hasAttribute("inert");
  let current = null;
  let destroyed = false;
  let sequence = 0;

  function restoreInert() {
    element.toggleAttribute("inert", initiallyInert);
  }

  function cancelCurrent() {
    const blockSize = element.hidden ? 0 : element.getBoundingClientRect().height;
    const operation = current;

    sequence += 1;
    current = null;

    if (operation) {
      operation.controller.abort();
      operation.cancel?.();
    }

    return blockSize;
  }

  function finish(visible, complete) {
    element.hidden = !visible;
    restoreInert();
    reflectPhase(visible ? "open" : "closed");
    complete();
  }

  function change(visible, context, complete) {
    if (destroyed) {
      return;
    }

    const fromBlockSize = cancelCurrent();

    if (visible) {
      element.hidden = false;
      restoreInert();
    } else {
      element.setAttribute("inert", "");
    }

    if (adapter === null) {
      finish(visible, complete);
      return;
    }

    reflectPhase(visible ? "opening" : "closing");

    const controller = new AbortController();
    const id = sequence;
    let task;

    try {
      task = resolveTask(
        adapter[visible ? "enter" : "leave"](element, {
          ...context,
          fromBlockSize,
          signal: controller.signal,
        }),
      );
    } catch {
      controller.abort();
      finish(visible, complete);
      return;
    }

    if (task === null) {
      finish(visible, complete);
      return;
    }

    current = {
      cancel: task.cancel,
      controller,
      id,
    };

    function settle() {
      if (destroyed || current?.id !== id) {
        return;
      }

      const operation = current;
      current = null;
      finish(visible, complete);
      operation.cancel?.();
    }

    task.promise.then(settle, settle);
  }

  return Object.freeze({
    destroy() {
      if (destroyed) {
        return;
      }

      destroyed = true;
      cancelCurrent();
      restoreInert();
    },
    hide(context, complete) {
      change(false, context, complete);
    },
    set(visible) {
      if (destroyed) {
        return;
      }

      cancelCurrent();
      element.hidden = !visible;
      restoreInert();
      reflectPhase(visible ? "open" : "closed");
    },
    show(context, complete) {
      change(true, context, complete);
    },
  });
}
