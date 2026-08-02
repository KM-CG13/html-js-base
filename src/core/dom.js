let nextId = 0;

/**
 * Ensures that an element has an ID and returns whether the ID was generated.
 *
 * @param {Element} element
 * @param {string} prefix
 * @returns {{ id: string, generated: boolean }}
 */
export function ensureId(element, prefix) {
  if (element.id) {
    return { id: element.id, generated: false };
  }

  let id;

  do {
    nextId += 1;
    id = `${prefix}-${nextId}`;
  } while (element.ownerDocument.getElementById(id));

  element.id = id;

  return { id: element.id, generated: true };
}

/**
 * Throws when a value is not an Element.
 *
 * @param {unknown} value
 * @param {string} name
 * @returns {asserts value is Element}
 */
export function assertElement(value, name = "element") {
  if (!(value instanceof Element)) {
    throw new TypeError(`${name} must be an Element.`);
  }
}

/**
 * Returns whether an element belongs to a component root rather than a nested root.
 *
 * @param {Element} element
 * @param {Element} root
 * @param {string} rootSelector
 * @returns {boolean}
 */
export function isOwnedByRoot(element, root, rootSelector) {
  const closestRoot = element.closest(rootSelector);

  return closestRoot === root || !root.contains(closestRoot);
}

/**
 * Captures attributes so they can be restored when a component is destroyed.
 *
 * @param {Element} element
 * @param {string[]} names
 * @returns {Array<{ element: Element, name: string, value: string | null }>}
 */
export function snapshotAttributes(element, names) {
  return names.map((name) => ({
    element,
    name,
    value: element.getAttribute(name),
  }));
}

/**
 * Restores attributes captured by snapshotAttributes.
 *
 * @param {Array<{ element: Element, name: string, value: string | null }>} snapshots
 */
export function restoreAttributes(snapshots) {
  for (const snapshot of snapshots) {
    if (snapshot.value === null) {
      snapshot.element.removeAttribute(snapshot.name);
    } else {
      snapshot.element.setAttribute(snapshot.name, snapshot.value);
    }
  }
}
