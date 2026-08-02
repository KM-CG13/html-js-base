import { ensureId, isOwnedByRoot, restoreAttributes, snapshotAttributes } from "./dom.js";
import { dispatchComponentEvent } from "./events.js";
import { focusInitialElement, restoreFocus } from "./focus.js";
import { createLifecycle } from "./lifecycle.js";
import { getLayerStack } from "./layer-stack.js";
import { resolveOptions } from "./options.js";
import { acquireScrollLock } from "./scroll-lock.js";

function isBackdropClick(dialog, event) {
  if (event.target !== dialog) {
    return false;
  }

  const rect = dialog.getBoundingClientRect();

  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

/**
 * Initializes a component backed by a native modal dialog.
 *
 * @param {HTMLDialogElement} dialog
 * @param {Record<string, unknown>} providedOptions
 * @param {{ component: string, rootSelector: string, titleSelector: string, closeSelector: string, titleIdPrefix: string, defaults: Record<string, unknown>, optionSchema: Record<string, unknown>, instanceStore: ReturnType<import("./instances.js").createInstanceStore> }} config
 * @returns {object}
 */
export function initNativeDialog(dialog, providedOptions, config) {
  if (!(dialog instanceof HTMLDialogElement)) {
    throw new TypeError("dialog must be an HTMLDialogElement.");
  }

  const existing = config.instanceStore.get(dialog);

  if (existing) {
    return existing;
  }

  if (typeof dialog.showModal !== "function" || typeof dialog.close !== "function") {
    throw new TypeError("This browser does not support the native modal dialog API.");
  }

  if (dialog.open) {
    throw new TypeError("Modal dialog must be closed before initialization.");
  }

  const options = Object.freeze(
    resolveOptions(dialog, config.defaults, providedOptions, config.optionSchema),
  );
  let preferredFocus = options.initialFocus;

  if (typeof preferredFocus === "string") {
    try {
      preferredFocus = dialog.querySelector(preferredFocus);
    } catch {
      throw new TypeError(`Invalid initialFocus selector "${options.initialFocus}".`);
    }

    if (!preferredFocus) {
      throw new TypeError(
        `initialFocus selector "${options.initialFocus}" did not match an element.`,
      );
    }
  }

  if (preferredFocus instanceof Element && !dialog.contains(preferredFocus)) {
    throw new TypeError("initialFocus must be a descendant of the dialog.");
  }

  const titles = Array.from(dialog.querySelectorAll(config.titleSelector)).filter((title) =>
    isOwnedByRoot(title, dialog, config.rootSelector),
  );
  const title = titles[0] ?? null;
  const hasAccessibleName =
    dialog.hasAttribute("aria-label") || dialog.hasAttribute("aria-labelledby");

  if (!hasAccessibleName && !title) {
    throw new TypeError(
      `${config.component} requires an aria-label, aria-labelledby, or marked title.`,
    );
  }

  const attributeSnapshots = snapshotAttributes(dialog, ["aria-labelledby"]);

  if (title) {
    attributeSnapshots.push(...snapshotAttributes(title, ["id"]));
  }

  if (!hasAccessibleName && title) {
    dialog.setAttribute("aria-labelledby", ensureId(title, config.titleIdPrefix).id);
  }

  const lifecycle = createLifecycle();
  const stack = getLayerStack(dialog.ownerDocument);
  let layerRegistration = null;
  let releaseScrollLock = null;
  let previousFocus = null;
  let ignoredNativeCloseEvents = 0;
  let instance;

  function releaseOverlayResources() {
    layerRegistration?.remove();
    layerRegistration = null;
    releaseScrollLock?.();
    releaseScrollLock = null;
  }

  function finishClose(detail, shouldDispatch = true) {
    releaseOverlayResources();

    if (options.restoreFocus) {
      restoreFocus(previousFocus);
    }

    previousFocus = null;

    if (shouldDispatch) {
      dispatchComponentEvent(dialog, config.component, "close", { detail });
    }
  }

  function close(returnValue = "", reason = "api") {
    if (lifecycle.destroyed || !dialog.open) {
      return false;
    }

    const detail = { instance, reason, returnValue: String(returnValue) };

    if (
      !dispatchComponentEvent(dialog, config.component, "before-close", {
        cancelable: true,
        detail,
      })
    ) {
      return false;
    }

    ignoredNativeCloseEvents += 1;

    try {
      dialog.close(detail.returnValue);
    } catch (error) {
      ignoredNativeCloseEvents -= 1;
      throw error;
    }

    finishClose(detail);

    return true;
  }

  instance = Object.freeze({
    element: dialog,
    get isDestroyed() {
      return lifecycle.destroyed;
    },
    get isOpen() {
      return dialog.open;
    },
    options,
    close(returnValue = "") {
      return close(returnValue, "api");
    },
    destroy() {
      if (lifecycle.destroyed) {
        return;
      }

      if (dialog.open) {
        ignoredNativeCloseEvents += 1;
        dialog.close();
        finishClose({ instance, reason: "destroy", returnValue: "" }, false);
      } else {
        releaseOverlayResources();
      }

      lifecycle.destroy();
      restoreAttributes(attributeSnapshots);
      config.instanceStore.delete(dialog);
    },
    open() {
      if (lifecycle.destroyed || dialog.open) {
        return false;
      }

      const detail = { instance };

      if (
        !dispatchComponentEvent(dialog, config.component, "before-open", {
          cancelable: true,
          detail,
        })
      ) {
        return false;
      }

      const activeElement = dialog.ownerDocument.activeElement;
      previousFocus =
        activeElement instanceof HTMLElement && activeElement !== dialog.ownerDocument.body
          ? activeElement
          : null;
      dialog.returnValue = "";
      dialog.showModal();
      releaseScrollLock = acquireScrollLock(dialog.ownerDocument);
      layerRegistration = stack.register({
        element: dialog,
        nativeEscape: true,
      });
      focusInitialElement(dialog, preferredFocus);
      dispatchComponentEvent(dialog, config.component, "open", { detail });

      return true;
    },
  });

  dialog.addEventListener(
    "cancel",
    (event) => {
      event.preventDefault();

      if (layerRegistration?.isTop && options.closeOnEscape) {
        close("", "escape");
      }
    },
    { signal: lifecycle.signal },
  );

  dialog.addEventListener(
    "click",
    (event) => {
      const closeControl = event.target.closest?.(config.closeSelector);

      if (closeControl && isOwnedByRoot(closeControl, dialog, config.rootSelector)) {
        event.preventDefault();
        const returnValue = closeControl instanceof HTMLButtonElement ? closeControl.value : "";
        close(returnValue, "control");
        return;
      }

      if (options.closeOnBackdrop && layerRegistration?.isTop && isBackdropClick(dialog, event)) {
        close("", "backdrop");
      }
    },
    { signal: lifecycle.signal },
  );

  dialog.addEventListener(
    "close",
    () => {
      if (ignoredNativeCloseEvents > 0) {
        ignoredNativeCloseEvents -= 1;
        return;
      }

      finishClose({ instance, reason: "native", returnValue: dialog.returnValue });
    },
    { signal: lifecycle.signal },
  );

  config.instanceStore.set(dialog, instance);

  return instance;
}
