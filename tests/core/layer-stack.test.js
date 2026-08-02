import { describe, expect, it, vi } from "vitest";

import { createLayerStack } from "../../src/core/layer-stack.js";

describe("createLayerStack", () => {
  it("sends Escape only to the top layer", () => {
    const stack = createLayerStack(document);
    const first = document.createElement("div");
    const second = document.createElement("div");
    const firstEscape = vi.fn(() => true);
    const secondEscape = vi.fn(() => true);
    const firstRegistration = stack.register({ element: first, onEscape: firstEscape });
    const secondRegistration = stack.register({ element: second, onEscape: secondEscape });

    document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Escape" }));

    expect(firstEscape).not.toHaveBeenCalled();
    expect(secondEscape).toHaveBeenCalledOnce();
    expect(firstRegistration.isTop).toBe(false);
    expect(secondRegistration.isTop).toBe(true);

    secondRegistration.remove();
    document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Escape" }));
    expect(firstEscape).toHaveBeenCalledOnce();

    firstRegistration.remove();
    expect(stack.size).toBe(0);
  });

  it("leaves native Escape handling to a native layer", () => {
    const stack = createLayerStack(document);
    const onEscape = vi.fn(() => true);
    const registration = stack.register({
      element: document.createElement("dialog"),
      nativeEscape: true,
      onEscape,
    });

    document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Escape" }));

    expect(onEscape).not.toHaveBeenCalled();
    registration.remove();
  });
});
