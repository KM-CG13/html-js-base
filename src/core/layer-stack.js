const stacks = /* @__PURE__ */ new WeakMap();

/**
 * Creates an overlay stack scoped to one document.
 *
 * @param {Document} ownerDocument
 * @returns {{ readonly size: number, readonly top: Element | null, register: (options: { element: Element, nativeEscape?: boolean, onEscape?: (event: KeyboardEvent) => boolean }) => { readonly isTop: boolean, remove: () => void } }}
 */
export function createLayerStack(ownerDocument) {
  const layers = [];

  function handleKeydown(event) {
    if (event.key !== "Escape" || event.defaultPrevented) {
      return;
    }

    const layer = layers.at(-1);

    if (!layer || layer.nativeEscape || typeof layer.onEscape !== "function") {
      return;
    }

    if (layer.onEscape(event)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function syncListener() {
    if (layers.length === 1) {
      ownerDocument.addEventListener("keydown", handleKeydown, true);
    } else if (layers.length === 0) {
      ownerDocument.removeEventListener("keydown", handleKeydown, true);
    }
  }

  return {
    get size() {
      return layers.length;
    },
    get top() {
      return layers.at(-1)?.element ?? null;
    },
    register({ element, nativeEscape = false, onEscape }) {
      if (!(element instanceof Element)) {
        throw new TypeError("Layer element must be an Element.");
      }

      const layer = { element, nativeEscape, onEscape };
      let removed = false;
      layers.push(layer);
      syncListener();

      return Object.freeze({
        get isTop() {
          return !removed && layers.at(-1) === layer;
        },
        remove() {
          if (removed) {
            return;
          }

          removed = true;
          const index = layers.indexOf(layer);

          if (index !== -1) {
            layers.splice(index, 1);
            syncListener();
          }
        },
      });
    },
  };
}

/**
 * Returns the shared overlay stack for a document.
 *
 * @param {Document} [ownerDocument]
 * @returns {ReturnType<typeof createLayerStack>}
 */
export function getLayerStack(ownerDocument = document) {
  let stack = stacks.get(ownerDocument);

  if (!stack) {
    stack = createLayerStack(ownerDocument);
    stacks.set(ownerDocument, stack);
  }

  return stack;
}
