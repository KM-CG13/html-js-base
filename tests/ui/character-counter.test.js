import { beforeEach, describe, expect, it, vi } from "vitest";

import { initCharacterCounter } from "../../src/ui/character-counter.js";

function createCounter(attributes = "", maximum = 10) {
  document.body.innerHTML = `
    <div data-hjb="character-counter" ${attributes}>
      <textarea data-hjb-character-counter-input maxlength="${maximum}"></textarea>
      <span data-hjb-character-counter-output>初期値</span>
    </div>
  `;
  return document.querySelector('[data-hjb="character-counter"]');
}

describe("initCharacterCounter", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("uses maxlength and updates the linked output", () => {
    const root = createCounter('data-hjb-character-counter-template="残り{remaining}文字"');
    const input = root.querySelector("textarea");
    const output = root.querySelector("span");
    const instance = initCharacterCounter(root);

    expect(output.textContent).toBe("残り10文字");
    expect(input.getAttribute("aria-describedby")).toContain(output.id);
    expect(root.getAttribute("data-hjb-character-counter-state")).toBe("valid");
    input.value = "abcd";
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));

    expect(instance.count).toBe(4);
    expect(instance.remaining).toBe(6);
    expect(output.textContent).toBe("残り6文字");
  });

  it("allows an option to provide and apply the maximum", () => {
    const root = createCounter("", -1);
    const input = root.querySelector("textarea");
    const instance = initCharacterCounter(root, { maximum: 12 });

    expect(instance.maximum).toBe(12);
    expect(input.maxLength).toBe(12);
  });

  it("dispatches updates only when the count changes", () => {
    const root = createCounter();
    const input = root.querySelector("textarea");
    const listener = vi.fn();
    const instance = initCharacterCounter(root);
    root.addEventListener("hjb:character-counter:update", listener);

    instance.update();
    input.value = "abc";
    instance.update();

    expect(listener).toHaveBeenCalledOnce();
    expect(listener.mock.calls[0][0].detail.remaining).toBe(7);
  });

  it("returns one instance and restores markup on destroy", () => {
    const root = createCounter();
    const input = root.querySelector("textarea");
    const output = root.querySelector("span");
    const instance = initCharacterCounter(root);
    expect(initCharacterCounter(root)).toBe(instance);

    instance.destroy();

    expect(output.id).toBe("");
    expect(output.textContent).toBe("初期値");
    expect(output.hasAttribute("aria-live")).toBe(false);
    expect(input.hasAttribute("aria-describedby")).toBe(false);
    expect(root.hasAttribute("data-hjb-character-counter-state")).toBe(false);
  });

  it("requires a maximum and complete markup", () => {
    const root = createCounter("", -1);
    expect(() => initCharacterCounter(root)).toThrow("requires a maximum");
    root.querySelector("span").remove();
    expect(() => initCharacterCounter(root, { maximum: 10 })).toThrow("output element");
  });
});
