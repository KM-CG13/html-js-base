/**
 * Owns listeners and other resources created by one component instance.
 *
 * @returns {{ readonly destroyed: boolean, signal: AbortSignal, addCleanup: (cleanup: () => void) => void, destroy: () => void }}
 */
export function createLifecycle() {
  const controller = new AbortController();
  const cleanups = [];
  let destroyed = false;

  return {
    get destroyed() {
      return destroyed;
    },
    signal: controller.signal,
    addCleanup(cleanup) {
      if (typeof cleanup !== "function") {
        throw new TypeError("cleanup must be a function.");
      }

      if (destroyed) {
        cleanup();
        return;
      }

      cleanups.push(cleanup);
    },
    destroy() {
      if (destroyed) {
        return;
      }

      destroyed = true;
      controller.abort();

      const errors = [];

      for (const cleanup of cleanups.reverse()) {
        try {
          cleanup();
        } catch (error) {
          errors.push(error);
        }
      }

      cleanups.length = 0;

      if (errors.length > 0) {
        throw new AggregateError(errors, "One or more cleanup operations failed.");
      }
    },
  };
}
