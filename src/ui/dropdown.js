import {
  assertElement,
  ensureId,
  isOwnedByRoot,
  restoreAttributes,
  snapshotAttributes,
} from "../core/dom.js";
import { dispatchComponentEvent } from "../core/events.js";
import { restoreFocus } from "../core/focus.js";
import { createInstanceStore } from "../core/instances.js";
import { getLayerStack } from "../core/layer-stack.js";
import { createLifecycle } from "../core/lifecycle.js";
import { createVisibilityMotion, isMotionAdapter } from "../core/motion.js";
import { parseBoolean, resolveOptions } from "../core/options.js";
import { createStateReflector } from "../core/state.js";

const COMPONENT = "dropdown";
const ROOT_SELECTOR = '[data-hjb="dropdown"]';
const TRIGGER_SELECTOR = "[data-hjb-dropdown-trigger]";
const PANEL_SELECTOR = "[data-hjb-dropdown-panel]";
const CLOSE_SELECTOR = "[data-hjb-dropdown-close]";

const DEFAULT_OPTIONS = /* @__PURE__ */ Object.freeze({
  closeOnEscape: true,
  closeOnOutside: true,
  motion: null,
  restoreFocus: true,
});

const OPTION_SCHEMA = /* @__PURE__ */ Object.freeze({
  closeOnEscape: {
    dataKey: "hjbDropdownCloseOnEscape",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  closeOnOutside: {
    dataKey: "hjbDropdownCloseOnOutside",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  motion: {
    validate: (value) => value === null || isMotionAdapter(value),
  },
  restoreFocus: {
    dataKey: "hjbDropdownRestoreFocus",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
});

const instanceStore = /* @__PURE__ */ createInstanceStore();

function ownedElements(root, selector) {
  return Array.from(root.querySelectorAll(selector)).filter((element) =>
    isOwnedByRoot(element, root, ROOT_SELECTOR),
  );
}

/**
 * Adds dropdown behavior to an existing element.
 *
 * @param {Element} root
 * @param {{ closeOnEscape?: boolean, closeOnOutside?: boolean, motion?: { enter: Function, leave: Function } | null, restoreFocus?: boolean }} [providedOptions]
 * @returns {{ readonly element: Element, readonly isDestroyed: boolean, readonly isOpen: boolean, readonly options: object, close: () => boolean, destroy: () => void, open: () => boolean, toggle: () => boolean }}
 */
export function initDropdown(root, providedOptions = {}) {
  assertElement(root, "root");

  const existing = instanceStore.get(root);

  if (existing) {
    return existing;
  }

  const options = Object.freeze(
    resolveOptions(root, DEFAULT_OPTIONS, providedOptions, OPTION_SCHEMA),
  );
  const triggers = ownedElements(root, TRIGGER_SELECTOR);
  const panels = ownedElements(root, PANEL_SELECTOR);

  if (triggers.length !== 1 || !(triggers[0] instanceof HTMLButtonElement)) {
    throw new TypeError("Dropdown requires exactly one button trigger.");
  }

  if (panels.length !== 1 || !(panels[0] instanceof HTMLElement)) {
    throw new TypeError("Dropdown requires exactly one panel.");
  }

  const trigger = triggers[0];
  const panel = panels[0];
  const attributeSnapshots = [
    ...snapshotAttributes(trigger, ["id", "type", "aria-controls", "aria-expanded"]),
    ...snapshotAttributes(panel, ["id", "aria-labelledby", "hidden"]),
  ];
  const expanded = trigger.getAttribute("aria-expanded");
  let openState = expanded === null ? !panel.hidden : expanded === "true";

  trigger.type = "button";
  trigger.setAttribute("aria-controls", ensureId(panel, "hjb-dropdown-panel").id);
  panel.setAttribute("aria-labelledby", ensureId(trigger, "hjb-dropdown-trigger").id);

  const lifecycle = createLifecycle();
  const state = createStateReflector(root, COMPONENT);
  const visibility = createVisibilityMotion(panel, options.motion, (phase) => state.set(phase));
  const stack = getLayerStack(root.ownerDocument);
  let layerRegistration = null;
  let previousFocus = null;
  let instance;

  function setLogicalState(open) {
    openState = open;
    trigger.setAttribute("aria-expanded", String(open));
  }

  function releaseLayer() {
    layerRegistration?.remove();
    layerRegistration = null;
  }

  function registerLayer() {
    releaseLayer();
    layerRegistration = stack.register({
      element: root,
      onEscape: () => options.closeOnEscape && close("escape"),
    });
  }

  function close(reason = "api") {
    if (lifecycle.destroyed || !openState) {
      return false;
    }

    const detail = { instance, reason };

    if (
      !dispatchComponentEvent(root, COMPONENT, "before-close", {
        cancelable: true,
        detail,
      })
    ) {
      return false;
    }

    setLogicalState(false);
    releaseLayer();

    if (options.restoreFocus && reason !== "outside") {
      restoreFocus(previousFocus ?? trigger);
    }

    previousFocus = null;
    visibility.hide(detail, () => {
      dispatchComponentEvent(root, COMPONENT, "close", { detail });
    });

    return true;
  }

  function open(reason = "api") {
    if (lifecycle.destroyed || openState) {
      return false;
    }

    const detail = { instance, reason };

    if (
      !dispatchComponentEvent(root, COMPONENT, "before-open", {
        cancelable: true,
        detail,
      })
    ) {
      return false;
    }

    const activeElement = root.ownerDocument.activeElement;
    previousFocus =
      activeElement instanceof HTMLElement && activeElement !== root.ownerDocument.body
        ? activeElement
        : trigger;
    setLogicalState(true);
    registerLayer();
    visibility.show(detail, () => {
      dispatchComponentEvent(root, COMPONENT, "open", { detail });
    });

    return true;
  }

  instance = Object.freeze({
    element: root,
    get isDestroyed() {
      return lifecycle.destroyed;
    },
    get isOpen() {
      return openState;
    },
    options,
    close() {
      return close("api");
    },
    destroy() {
      if (lifecycle.destroyed) {
        return;
      }

      releaseLayer();
      visibility.destroy();
      lifecycle.destroy();
      restoreAttributes(attributeSnapshots);
      state.restore();
      instanceStore.delete(root);
    },
    open() {
      return open("api");
    },
    toggle() {
      return openState ? close("api") : open("api");
    },
  });

  root.addEventListener(
    "click",
    (event) => {
      const clickedTrigger = event.target.closest?.(TRIGGER_SELECTOR);

      if (clickedTrigger === trigger) {
        instance.toggle();
        return;
      }

      const closeControl = event.target.closest?.(CLOSE_SELECTOR);

      if (closeControl && isOwnedByRoot(closeControl, root, ROOT_SELECTOR)) {
        event.preventDefault();
        close("control");
      }
    },
    { signal: lifecycle.signal },
  );

  root.ownerDocument.addEventListener(
    "pointerdown",
    (event) => {
      if (
        openState &&
        options.closeOnOutside &&
        layerRegistration?.isTop &&
        event.target instanceof Node &&
        !root.contains(event.target)
      ) {
        close("outside");
      }
    },
    { capture: true, signal: lifecycle.signal },
  );

  setLogicalState(openState);
  visibility.set(openState);

  if (openState) {
    registerLayer();
  }

  instanceStore.set(root, instance);

  return instance;
}
