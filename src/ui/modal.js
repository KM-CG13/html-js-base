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
    dataKey: "hjbModalCloseOnBackdrop",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  closeOnEscape: {
    dataKey: "hjbModalCloseOnEscape",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
  initialFocus: {
    dataKey: "hjbModalInitialFocus",
    parse: String,
    validate: (value) => value === null || typeof value === "string" || value instanceof Element,
  },
  restoreFocus: {
    dataKey: "hjbModalRestoreFocus",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
});

const config = /* @__PURE__ */ Object.freeze({
  closeSelector: "[data-hjb-modal-close]",
  component: "modal",
  defaults: DEFAULT_OPTIONS,
  instanceStore: /* @__PURE__ */ createInstanceStore(),
  optionSchema: OPTION_SCHEMA,
  rootSelector: 'dialog[data-hjb="modal"]',
  titleIdPrefix: "hjb-modal-title",
  titleSelector: "[data-hjb-modal-title]",
});

/**
 * Adds modal behavior to a native dialog element.
 *
 * @param {HTMLDialogElement} dialog
 * @param {{ closeOnBackdrop?: boolean, closeOnEscape?: boolean, initialFocus?: Element | string | null, restoreFocus?: boolean }} [providedOptions]
 * @returns {{ readonly element: HTMLDialogElement, readonly isDestroyed: boolean, readonly isOpen: boolean, readonly options: object, close: (returnValue?: string) => boolean, destroy: () => void, open: () => boolean }}
 */
export function initModal(dialog, providedOptions = {}) {
  return initNativeDialog(dialog, providedOptions, config);
}
