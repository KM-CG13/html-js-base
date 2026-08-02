import { assertElement, restoreAttributes, snapshotAttributes } from "./dom.js";

/**
 * Reflects a component state to a namespaced data attribute and restores it on demand.
 *
 * @param {Element} element
 * @param {string} component
 * @returns {{ readonly attributeName: string, restore: () => void, set: (state: string) => void }}
 */
export function createStateReflector(element, component) {
  assertElement(element, "element");

  const attributeName = `data-hjb-${component}-state`;
  const snapshot = snapshotAttributes(element, [attributeName]);

  return Object.freeze({
    attributeName,
    restore() {
      restoreAttributes(snapshot);
    },
    set(state) {
      element.setAttribute(attributeName, state);
    },
  });
}
