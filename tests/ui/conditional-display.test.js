import { beforeEach, describe, expect, it } from "vitest";

import { initConditionalDisplay } from "../../src/ui/conditional-display.js";

function createCheckbox(attributes = "") {
  document.body.innerHTML = `
    <div data-hjb="conditional-display" ${attributes}>
      <label><input type="checkbox" data-hjb-conditional-display-control>詳細を入力</label>
      <div data-hjb-conditional-display-panel>
        <input name="details" required>
        <input name="fixed" disabled>
      </div>
    </div>
  `;
  return document.querySelector('[data-hjb="conditional-display"]');
}

describe("initConditionalDisplay", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("hides an unchecked section and disables its controls", () => {
    const root = createCheckbox();
    const trigger = root.querySelector("[data-hjb-conditional-display-control]");
    const panel = root.querySelector("[data-hjb-conditional-display-panel]");
    const fields = panel.querySelectorAll("input");
    const instance = initConditionalDisplay(root);

    expect(instance.isShown).toBe(false);
    expect(panel.hidden).toBe(true);
    expect(fields[0].disabled).toBe(true);
    expect(root.getAttribute("data-hjb-conditional-display-state")).toBe("hidden");

    trigger.checked = true;
    trigger.dispatchEvent(new Event("change", { bubbles: true }));

    expect(instance.isShown).toBe(true);
    expect(panel.hidden).toBe(false);
    expect(fields[0].disabled).toBe(false);
    expect(fields[1].disabled).toBe(true);
    expect(root.getAttribute("data-hjb-conditional-display-state")).toBe("shown");
  });

  it("supports select values", () => {
    document.body.innerHTML = `
      <div data-hjb="conditional-display" data-hjb-conditional-display-value="company">
        <select data-hjb-conditional-display-control>
          <option value="person">個人</option>
          <option value="company">法人</option>
        </select>
        <div data-hjb-conditional-display-panel>法人情報</div>
      </div>
    `;
    const root = document.querySelector("div");
    const select = root.querySelector("select");
    const instance = initConditionalDisplay(root);
    expect(instance.isShown).toBe(false);

    select.value = "company";
    select.dispatchEvent(new Event("input", { bubbles: true }));
    expect(instance.isShown).toBe(true);
  });

  it("supports a radio group", () => {
    document.body.innerHTML = `
      <div data-hjb="conditional-display" data-hjb-conditional-display-value="yes">
        <input type="radio" name="answer" value="no" data-hjb-conditional-display-control checked>
        <input type="radio" name="answer" value="yes" data-hjb-conditional-display-control>
        <div data-hjb-conditional-display-panel>詳細</div>
      </div>
    `;
    const root = document.querySelector("div");
    const controls = root.querySelectorAll("input");
    const instance = initConditionalDisplay(root);
    controls[1].checked = true;
    controls[1].dispatchEvent(new Event("change", { bubbles: true }));
    expect(instance.isShown).toBe(true);
  });

  it("allows a visibility change to be canceled", () => {
    const root = createCheckbox();
    const trigger = root.querySelector("[data-hjb-conditional-display-control]");
    const instance = initConditionalDisplay(root);
    root.addEventListener("hjb:conditional-display:before-show", (event) => event.preventDefault());
    trigger.checked = true;

    expect(instance.refresh()).toBe(false);
    expect(instance.isShown).toBe(false);
  });

  it("returns one instance and restores hidden and disabled states", () => {
    const root = createCheckbox();
    const panel = root.querySelector("[data-hjb-conditional-display-panel]");
    const fields = panel.querySelectorAll("input");
    const instance = initConditionalDisplay(root);
    expect(initConditionalDisplay(root)).toBe(instance);

    instance.destroy();

    expect(panel.hidden).toBe(false);
    expect(fields[0].disabled).toBe(false);
    expect(fields[1].disabled).toBe(true);
    expect(root.hasAttribute("data-hjb-conditional-display-state")).toBe(false);
    expect(instance.isDestroyed).toBe(true);
  });

  it("rejects incomplete markup", () => {
    const root = createCheckbox();
    root.querySelector("[data-hjb-conditional-display-panel]").remove();
    expect(() => initConditionalDisplay(root)).toThrow("requires a panel");
  });

  it("returns to the reset control state", async () => {
    document.body.innerHTML = `<form>${createCheckboxMarkup()}</form>`;
    const root = document.querySelector('[data-hjb="conditional-display"]');
    const trigger = root.querySelector("[data-hjb-conditional-display-control]");
    const instance = initConditionalDisplay(root);
    trigger.checked = true;
    instance.refresh();
    expect(instance.isShown).toBe(true);

    trigger.form.reset();
    await Promise.resolve();

    expect(instance.isShown).toBe(false);
  });
});

function createCheckboxMarkup() {
  return `
    <div data-hjb="conditional-display">
      <input type="checkbox" data-hjb-conditional-display-control>
      <div data-hjb-conditional-display-panel><input name="details"></div>
    </div>
  `;
}
