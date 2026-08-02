const lockStates = /* @__PURE__ */ new WeakMap();

function captureStyle(element, property) {
  return {
    priority: element.style.getPropertyPriority(property),
    value: element.style.getPropertyValue(property),
  };
}

function restoreStyle(element, property, snapshot) {
  if (snapshot.value) {
    element.style.setProperty(property, snapshot.value, snapshot.priority);
  } else {
    element.style.removeProperty(property);
  }
}

/**
 * Prevents document scrolling and returns an idempotent release function.
 *
 * @param {Document} [ownerDocument]
 * @returns {() => void}
 */
export function acquireScrollLock(ownerDocument = document) {
  const body = ownerDocument.body;

  if (!body) {
    throw new TypeError("Scroll lock requires document.body.");
  }

  let state = lockStates.get(ownerDocument);

  if (!state) {
    state = {
      count: 0,
      overflow: null,
      paddingRight: null,
    };
    lockStates.set(ownerDocument, state);
  }

  if (state.count === 0) {
    state.overflow = captureStyle(body, "overflow");
    state.paddingRight = captureStyle(body, "padding-right");

    const ownerWindow = ownerDocument.defaultView;
    const scrollbarWidth = ownerWindow
      ? Math.max(0, ownerWindow.innerWidth - ownerDocument.documentElement.clientWidth)
      : 0;

    body.style.setProperty("overflow", "hidden");

    if (scrollbarWidth > 0 && ownerWindow) {
      const currentPadding =
        Number.parseFloat(ownerWindow.getComputedStyle(body).paddingRight) || 0;
      body.style.setProperty("padding-right", `${currentPadding + scrollbarWidth}px`);
    }
  }

  state.count += 1;
  let released = false;

  return () => {
    if (released) {
      return;
    }

    released = true;
    state.count -= 1;

    if (state.count === 0) {
      restoreStyle(body, "overflow", state.overflow);
      restoreStyle(body, "padding-right", state.paddingRight);
      lockStates.delete(ownerDocument);
    }
  };
}

/**
 * Returns the current lock count for diagnostics and tests.
 *
 * @param {Document} [ownerDocument]
 * @returns {number}
 */
export function getScrollLockCount(ownerDocument = document) {
  return lockStates.get(ownerDocument)?.count ?? 0;
}
