import { NAMESPACE } from "./constants.js";

/**
 * Dispatches a namespaced component event.
 *
 * @param {Element} element
 * @param {string} component
 * @param {string} action
 * @param {{ cancelable?: boolean, detail?: unknown }} [options]
 * @returns {boolean} Whether the event was not canceled.
 */
export function dispatchComponentEvent(element, component, action, options = {}) {
  const event = new CustomEvent(`${NAMESPACE}:${component}:${action}`, {
    bubbles: true,
    cancelable: options.cancelable ?? false,
    detail: options.detail,
  });

  return element.dispatchEvent(event);
}
