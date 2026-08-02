import {
  assertElement,
  isOwnedByRoot,
  restoreAttributes,
  snapshotAttributes,
} from "../core/dom.js";
import { dispatchComponentEvent } from "../core/events.js";
import { createInstanceStore } from "../core/instances.js";
import { createLifecycle } from "../core/lifecycle.js";
import { parseBoolean, resolveOptions } from "../core/options.js";
import { createStateReflector } from "../core/state.js";

const COMPONENT = "conditional-display";
const ROOT_SELECTOR = '[data-hjb="conditional-display"]';
const CONTROL_SELECTOR = "[data-hjb-conditional-display-control]";
const PANEL_SELECTOR = "[data-hjb-conditional-display-panel]";

const DEFAULT_OPTIONS = /* @__PURE__ */ Object.freeze({
  disableWhenHidden: true,
  value: "checked",
});

const OPTION_SCHEMA = /* @__PURE__ */ Object.freeze({
  disableWhenHidden: {
    dataKey: "hjbConditionalDisplayDisableWhenHidden",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  value: {
    dataKey: "hjbConditionalDisplayValue",
    parse: String,
    validate: (value) => typeof value === "string",
  },
});

const instanceStore = /* @__PURE__ */ createInstanceStore();

function currentValue(controls) {
  const first = controls[0];

  if (first instanceof HTMLInputElement && first.type === "checkbox") {
    return first.checked ? "checked" : "unchecked";
  }

  if (first instanceof HTMLInputElement && first.type === "radio") {
    return controls.find((control) => control.checked)?.value ?? "";
  }

  return first.value;
}

/**
 * Shows or hides a form section according to a form control value.
 *
 * @param {Element} root
 * @param {{ disableWhenHidden?: boolean, value?: string }} [providedOptions]
 * @returns {{ readonly element: Element, readonly isDestroyed: boolean, readonly isShown: boolean, readonly options: object, destroy: () => void, refresh: () => boolean }}
 */
export function initConditionalDisplay(root, providedOptions = {}) {
  assertElement(root, "root");

  const existing = instanceStore.get(root);
  if (existing) return existing;

  const controls = Array.from(root.querySelectorAll(CONTROL_SELECTOR)).filter((element) =>
    isOwnedByRoot(element, root, ROOT_SELECTOR),
  );
  const panel = Array.from(root.querySelectorAll(PANEL_SELECTOR)).find((element) =>
    isOwnedByRoot(element, root, ROOT_SELECTOR),
  );

  if (
    controls.length === 0 ||
    controls.some(
      (control) =>
        !(
          control instanceof HTMLInputElement ||
          control instanceof HTMLSelectElement ||
          control instanceof HTMLTextAreaElement
        ),
    )
  ) {
    throw new TypeError("Conditional Display requires at least one form control.");
  }
  if (!(panel instanceof HTMLElement)) {
    throw new TypeError("Conditional Display requires a panel.");
  }

  const first = controls[0];
  if (
    controls.length > 1 &&
    !controls.every(
      (control) =>
        control instanceof HTMLInputElement &&
        control.type === "radio" &&
        control.name === first.name,
    )
  ) {
    throw new TypeError("Multiple Conditional Display controls must be one radio group.");
  }

  const options = Object.freeze(
    resolveOptions(root, DEFAULT_OPTIONS, providedOptions, OPTION_SCHEMA),
  );
  const lifecycle = createLifecycle();
  const state = createStateReflector(root, COMPONENT);
  const panelSnapshot = snapshotAttributes(panel, ["hidden"]);
  const affectedControls = Array.from(
    panel.querySelectorAll("button, fieldset, input, optgroup, option, select, textarea"),
  );
  const disabledSnapshots = affectedControls.flatMap((control) =>
    snapshotAttributes(control, ["disabled"]),
  );
  const initiallyDisabled = new Set(affectedControls.filter((control) => control.disabled));
  let shown = !panel.hidden;
  let instance;

  function render(nextShown) {
    panel.hidden = !nextShown;
    state.set(nextShown ? "shown" : "hidden");

    if (options.disableWhenHidden) {
      for (const control of affectedControls) {
        control.disabled = nextShown ? initiallyDisabled.has(control) : true;
      }
    }
  }

  function refresh() {
    if (lifecycle.destroyed) return false;
    const nextShown = currentValue(controls) === options.value;

    if (shown === nextShown) {
      render(nextShown);
      return false;
    }

    const action = nextShown ? "show" : "hide";
    if (
      !dispatchComponentEvent(root, COMPONENT, `before-${action}`, {
        cancelable: true,
        detail: { instance, value: currentValue(controls) },
      })
    ) {
      return false;
    }

    shown = nextShown;
    render(shown);
    dispatchComponentEvent(root, COMPONENT, action, {
      detail: { instance, value: currentValue(controls) },
    });
    return true;
  }

  instance = Object.freeze({
    element: root,
    get isDestroyed() {
      return lifecycle.destroyed;
    },
    get isShown() {
      return !lifecycle.destroyed && shown;
    },
    options,
    destroy() {
      if (lifecycle.destroyed) return;
      lifecycle.destroy();
      restoreAttributes(panelSnapshot);
      restoreAttributes(disabledSnapshots);
      state.restore();
      instanceStore.delete(root);
    },
    refresh,
  });

  for (const control of controls) {
    control.addEventListener("input", refresh, { signal: lifecycle.signal });
    control.addEventListener("change", refresh, { signal: lifecycle.signal });
  }

  first.form?.addEventListener(
    "reset",
    () => {
      queueMicrotask(() => {
        if (!lifecycle.destroyed) refresh();
      });
    },
    { signal: lifecycle.signal },
  );

  refresh();
  instanceStore.set(root, instance);
  return instance;
}
