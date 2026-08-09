import { beforeEach, describe, expect, it } from "vitest";

import { initPasswordToggle } from "../../src/ui/password-toggle.js";

function createToggle(attributes = "") {
  document.body.innerHTML = `
    <div data-hjb="password-toggle" ${attributes}>
      <input type="password" data-hjb-password-input value="secret">
      <button data-hjb-password-toggle-control>
        <span data-hjb-password-toggle-label>表示</span>
      </button>
    </div>
  `;
  return document.querySelector('[data-hjb="password-toggle"]');
}

describe("initPasswordToggle", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("connects the button and reflects password visibility", () => {
    const root = createToggle(
      'data-hjb-password-toggle-show-label="表示する" data-hjb-password-toggle-hide-label="隠す"',
    );
    const input = root.querySelector("input");
    const button = root.querySelector("button");
    const instance = initPasswordToggle(root);

    expect(button.type).toBe("button");
    expect(button.getAttribute("aria-controls")).toBe(input.id);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(button.getAttribute("aria-label")).toBe("表示する");
    expect(root.getAttribute("data-hjb-password-toggle-state")).toBe("hidden");

    button.click();

    expect(instance.isVisible).toBe(true);
    expect(input.type).toBe("text");
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(button.textContent.trim()).toBe("隠す");
    expect(root.getAttribute("data-hjb-password-toggle-state")).toBe("visible");
  });

  it("supports show, hide, and cancelable events", () => {
    const root = createToggle();
    const instance = initPasswordToggle(root);
    root.addEventListener("hjb:password-toggle:before-show", (event) => event.preventDefault());

    expect(instance.show()).toBe(false);
    expect(instance.isVisible).toBe(false);
    expect(instance.hide()).toBe(false);
  });

  it("preserves the text selection while toggling", () => {
    const root = createToggle();
    const input = root.querySelector("input");
    const instance = initPasswordToggle(root);
    input.setSelectionRange(1, 4);

    instance.show();

    expect(input.selectionStart).toBe(1);
    expect(input.selectionEnd).toBe(4);
  });

  it("returns one instance and restores markup on destroy", () => {
    const root = createToggle();
    const input = root.querySelector("input");
    const button = root.querySelector("button");
    const instance = initPasswordToggle(root);
    expect(initPasswordToggle(root)).toBe(instance);

    instance.show();
    instance.destroy();
    button.click();

    expect(input.type).toBe("password");
    expect(input.id).toBe("");
    expect(button.hasAttribute("type")).toBe(false);
    expect(button.hasAttribute("aria-pressed")).toBe(false);
    expect(button.textContent.trim()).toBe("表示");
    expect(root.hasAttribute("data-hjb-password-toggle-state")).toBe(false);
    expect(instance.isDestroyed).toBe(true);
  });

  it("rejects incomplete markup", () => {
    const root = createToggle();
    root.querySelector("button").remove();
    expect(() => initPasswordToggle(root)).toThrow("button control");
  });
});
