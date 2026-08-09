import {
  assertElement,
  ensureId,
  isOwnedByRoot,
  restoreAttributes,
  snapshotAttributes,
} from "../core/dom.js";
import { dispatchComponentEvent } from "../core/events.js";
import { createInstanceStore } from "../core/instances.js";
import { createLifecycle } from "../core/lifecycle.js";
import { resolveOptions } from "../core/options.js";
import { createStateReflector } from "../core/state.js";

const COMPONENT = "password-toggle";
const ROOT_SELECTOR = '[data-hjb="password-toggle"]';
const INPUT_SELECTOR = "[data-hjb-password-input]";
const TOGGLE_SELECTOR = "[data-hjb-password-toggle-control]";
const LABEL_SELECTOR = "[data-hjb-password-toggle-label]";

const DEFAULT_OPTIONS = /* @__PURE__ */ Object.freeze({
  hideLabel: "Hide password",
  showLabel: "Show password",
});

const OPTION_SCHEMA = /* @__PURE__ */ Object.freeze({
  hideLabel: {
    dataKey: "hjbPasswordToggleHideLabel",
    parse: String,
    validate: (value) => typeof value === "string" && value.length > 0,
  },
  showLabel: {
    dataKey: "hjbPasswordToggleShowLabel",
    parse: String,
    validate: (value) => typeof value === "string" && value.length > 0,
  },
});

const instanceStore = /* @__PURE__ */ createInstanceStore();

/**
 * Adds a password visibility control to an existing input.
 *
 * @param {Element} root
 * @param {{ hideLabel?: string, showLabel?: string }} [providedOptions]
 * @returns {{ readonly element: Element, readonly isDestroyed: boolean, readonly isVisible: boolean, readonly options: object, destroy: () => void, hide: () => boolean, show: () => boolean, toggle: () => boolean }}
 */
export function initPasswordToggle(root, providedOptions = {}) {
  assertElement(root, "root");

  const existing = instanceStore.get(root);
  if (existing) return existing;

  const input = Array.from(root.querySelectorAll(INPUT_SELECTOR)).find((element) =>
    isOwnedByRoot(element, root, ROOT_SELECTOR),
  );
  const toggle = Array.from(root.querySelectorAll(TOGGLE_SELECTOR)).find((element) =>
    isOwnedByRoot(element, root, ROOT_SELECTOR),
  );

  if (!(input instanceof HTMLInputElement)) {
    throw new TypeError("Password Toggle requires an input.");
  }
  if (!(toggle instanceof HTMLButtonElement)) {
    throw new TypeError("Password Toggle requires a button control.");
  }
  if (input.type !== "password" && input.type !== "text") {
    throw new TypeError('Password Toggle input type must be "password" or "text".');
  }

  const options = Object.freeze(
    resolveOptions(root, DEFAULT_OPTIONS, providedOptions, OPTION_SCHEMA),
  );
  const lifecycle = createLifecycle();
  const state = createStateReflector(root, COMPONENT);
  const label = toggle.querySelector(LABEL_SELECTOR);
  const snapshots = [
    ...snapshotAttributes(input, ["id", "type"]),
    ...snapshotAttributes(toggle, ["aria-controls", "aria-label", "aria-pressed", "type"]),
  ];
  const labelText = label?.textContent ?? null;
  const inputId = ensureId(input, "hjb-password-input").id;
  let visible = input.type === "text";
  let instance;

  toggle.type = "button";
  toggle.setAttribute("aria-controls", inputId);

  function render() {
    const accessibleLabel = visible ? options.hideLabel : options.showLabel;
    input.type = visible ? "text" : "password";
    toggle.setAttribute("aria-label", accessibleLabel);
    toggle.setAttribute("aria-pressed", String(visible));
    state.set(visible ? "visible" : "hidden");
    if (label) label.textContent = accessibleLabel;
  }

  function change(nextVisible) {
    if (lifecycle.destroyed || visible === nextVisible) return false;

    const action = nextVisible ? "show" : "hide";
    if (
      !dispatchComponentEvent(root, COMPONENT, `before-${action}`, {
        cancelable: true,
        detail: { instance },
      })
    ) {
      return false;
    }

    const selectionStart = input.selectionStart;
    const selectionEnd = input.selectionEnd;
    visible = nextVisible;
    render();
    if (selectionStart !== null && selectionEnd !== null) {
      input.setSelectionRange(selectionStart, selectionEnd);
    }
    dispatchComponentEvent(root, COMPONENT, action, { detail: { instance } });
    return true;
  }

  instance = Object.freeze({
    element: root,
    get isDestroyed() {
      return lifecycle.destroyed;
    },
    get isVisible() {
      return !lifecycle.destroyed && visible;
    },
    options,
    destroy() {
      if (lifecycle.destroyed) return;
      lifecycle.destroy();
      restoreAttributes(snapshots);
      state.restore();
      if (label && labelText !== null) label.textContent = labelText;
      instanceStore.delete(root);
    },
    hide() {
      return change(false);
    },
    show() {
      return change(true);
    },
    toggle() {
      return change(!visible);
    },
  });

  render();
  toggle.addEventListener("click", () => instance.toggle(), { signal: lifecycle.signal });
  input.form?.addEventListener(
    "reset",
    () => {
      queueMicrotask(() => {
        if (!lifecycle.destroyed) instance.hide();
      });
    },
    { signal: lifecycle.signal },
  );
  instanceStore.set(root, instance);
  return instance;
}
