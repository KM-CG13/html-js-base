/**
 * Creates private per-component instance storage.
 *
 * @returns {{ delete: (element: Element) => boolean, get: (element: Element) => unknown, set: (element: Element, instance: unknown) => void }}
 */
export function createInstanceStore() {
  const instances = new WeakMap();

  return {
    delete(element) {
      return instances.delete(element);
    },
    get(element) {
      return instances.get(element);
    },
    set(element, instance) {
      instances.set(element, instance);
    },
  };
}
