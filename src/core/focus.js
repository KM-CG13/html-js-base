const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "details > summary:first-of-type",
  "iframe",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function isUnavailable(element) {
  if (element.closest("[hidden], [inert], [aria-hidden='true']")) {
    return true;
  }

  for (let current = element; current instanceof HTMLElement; current = current.parentElement) {
    const style = getComputedStyle(current);

    if (style.display === "none" || style.visibility === "hidden") {
      return true;
    }
  }

  return false;
}

/**
 * Returns focusable descendants in DOM order.
 *
 * @param {Element} root
 * @returns {HTMLElement[]}
 */
export function getFocusableElements(root) {
  return Array.from(root.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (element) => element instanceof HTMLElement && !isUnavailable(element),
  );
}

/**
 * Focuses a preferred descendant or the first focusable descendant.
 *
 * @param {HTMLElement} root
 * @param {Element | string | null} [preferred]
 * @returns {HTMLElement | null}
 */
export function focusInitialElement(root, preferred = null) {
  const preferredElement =
    typeof preferred === "string" ? root.querySelector(preferred) : preferred;
  const canUsePreferred =
    preferredElement instanceof HTMLElement &&
    root.contains(preferredElement) &&
    !isUnavailable(preferredElement) &&
    !preferredElement.matches(":disabled");
  const target = canUsePreferred ? preferredElement : (getFocusableElements(root)[0] ?? root);

  target.focus({ preventScroll: true });

  return target.ownerDocument.activeElement === target ? target : null;
}

/**
 * Restores focus when the previous element is still connected.
 *
 * @param {Element | null} element
 * @returns {boolean}
 */
export function restoreFocus(element) {
  if (!(element instanceof HTMLElement) || !element.isConnected) {
    return false;
  }

  element.focus({ preventScroll: true });

  return element.ownerDocument.activeElement === element;
}
