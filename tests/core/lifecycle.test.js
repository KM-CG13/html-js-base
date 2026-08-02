import { describe, expect, it, vi } from "vitest";

import { createLifecycle } from "../../src/core/lifecycle.js";

describe("createLifecycle", () => {
  it("aborts listeners and runs cleanups in reverse order", () => {
    const lifecycle = createLifecycle();
    const calls = [];
    const listener = vi.fn();

    document.addEventListener("hjb-test", listener, { signal: lifecycle.signal });
    lifecycle.addCleanup(() => calls.push("first"));
    lifecycle.addCleanup(() => calls.push("second"));

    lifecycle.destroy();
    document.dispatchEvent(new Event("hjb-test"));

    expect(listener).not.toHaveBeenCalled();
    expect(calls).toEqual(["second", "first"]);
    expect(lifecycle.destroyed).toBe(true);
  });

  it("can be destroyed more than once", () => {
    const lifecycle = createLifecycle();
    const cleanup = vi.fn();

    lifecycle.addCleanup(cleanup);
    lifecycle.destroy();
    lifecycle.destroy();

    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});
