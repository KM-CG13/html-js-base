import { createInstanceStore } from "../core/instances.js";
import { initNativeDialog } from "../core/native-dialog.js";
import { parseBoolean } from "../core/options.js";

const DEFAULT_OPTIONS = /* @__PURE__ */ Object.freeze({
  closeOnBackdrop: true,
  closeOnEscape: true,
  initialFocus: null,
  restoreFocus: true,
});

const OPTION_SCHEMA = /* @__PURE__ */ Object.freeze({
  closeOnBackdrop: {
    dataKey: "hjbDrawerCloseOnBackdrop",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  closeOnEscape: {
    dataKey: "hjbDrawerCloseOnEscape",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  initialFocus: {
    dataKey: "hjbDrawerInitialFocus",
    parse: String,
    validate: (value) => value === null || typeof value === "string" || value instanceof Element,
  },
  restoreFocus: {
    dataKey: "hjbDrawerRestoreFocus",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
});

const config = /* @__PURE__ */ Object.freeze({
  closeSelector: "[data-hjb-drawer-close]",
  component: "drawer",
  defaults: DEFAULT_OPTIONS,
  instanceStore: /* @__PURE__ */ createInstanceStore(),
  optionSchema: OPTION_SCHEMA,
  rootSelector: 'dialog[data-hjb="drawer"]',
  titleIdPrefix: "hjb-drawer-title",
  titleSelector: "[data-hjb-drawer-title]",
});

/**
 * Adds drawer behavior to a native dialog element.
 *
 * @param {HTMLDialogElement} dialog
 * @param {{ closeOnBackdrop?: boolean, closeOnEscape?: boolean, initialFocus?: Element | string | null, restoreFocus?: boolean }} [providedOptions]
 * @returns {{ readonly element: HTMLDialogElement, readonly isDestroyed: boolean, readonly isOpen: boolean, readonly options: object, close: (returnValue?: string) => boolean, destroy: () => void, open: () => boolean }}
 */
export function initDrawer(dialog, providedOptions = {}) {
  return initNativeDialog(dialog, providedOptions, config);
}
