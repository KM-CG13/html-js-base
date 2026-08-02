import { beforeEach, describe, expect, it } from "vitest";

import { initTabs } from "../../src/ui/tabs.js";

function createTabs(attributes = "") {
  document.body.innerHTML = `
    <div data-hjb="tabs" ${attributes}>
      <div data-hjb-tabs-list>
        <button data-hjb-tabs-tab aria-selected="true">First</button>
        <button data-hjb-tabs-tab aria-selected="false">Second</button>
        <button data-hjb-tabs-tab aria-selected="false">Third</button>
      </div>
      <div data-hjb-tabs-panel>First panel</div>
      <div data-hjb-tabs-panel>Second panel</div>
      <div data-hjb-tabs-panel>Third panel</div>
    </div>
  `;

  return document.querySelector('[data-hjb="tabs"]');
}

describe("initTabs", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("creates the accessible tab relationships", () => {
    const root = createTabs();
    const instance = initTabs(root);
    const list = root.querySelector("[data-hjb-tabs-list]");
    const tabs = root.querySelectorAll("[data-hjb-tabs-tab]");
    const panels = root.querySelectorAll("[data-hjb-tabs-panel]");

    expect(instance.selectedIndex).toBe(0);
    expect(list.getAttribute("role")).toBe("tablist");
    expect(tabs[0].getAttribute("role")).toBe("tab");
    expect(tabs[0].getAttribute("aria-controls")).toBe(panels[0].id);
    expect(panels[0].getAttribute("aria-labelledby")).toBe(tabs[0].id);
    expect(panels[0].getAttribute("role")).toBe("tabpanel");
    expect(panels[0].hidden).toBe(false);
    expect(panels[1].hidden).toBe(true);
  });

  it("selects a tab on click", () => {
    const root = createTabs();
    const instance = initTabs(root);
    const tabs = root.querySelectorAll("[data-hjb-tabs-tab]");

    tabs[1].click();

    expect(instance.selectedIndex).toBe(1);
    expect(tabs[0].tabIndex).toBe(-1);
    expect(tabs[1].tabIndex).toBe(0);
  });

  it("wraps arrow navigation and activates automatically", () => {
    const root = createTabs();
    const instance = initTabs(root);
    const tabs = root.querySelectorAll("[data-hjb-tabs-tab]");

    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "ArrowLeft" }));

    expect(document.activeElement).toBe(tabs[2]);
    expect(instance.selectedIndex).toBe(2);
  });

  it("separates focus and selection in manual activation mode", () => {
    const root = createTabs('data-hjb-tabs-activation="manual"');
    const instance = initTabs(root);
    const tabs = root.querySelectorAll("[data-hjb-tabs-tab]");

    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "ArrowRight" }));

    expect(document.activeElement).toBe(tabs[1]);
    expect(instance.selectedIndex).toBe(0);

    tabs[1].dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Enter" }));
    expect(instance.selectedIndex).toBe(1);
  });

  it("uses vertical arrow keys when configured vertically", () => {
    const root = createTabs('data-hjb-tabs-orientation="vertical"');
    const instance = initTabs(root);
    const list = root.querySelector("[data-hjb-tabs-list]");
    const tabs = root.querySelectorAll("[data-hjb-tabs-tab]");

    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "ArrowDown" }));

    expect(list.getAttribute("aria-orientation")).toBe("vertical");
    expect(instance.selectedIndex).toBe(1);
  });

  it("skips disabled tabs", () => {
    const root = createTabs();
    const instance = initTabs(root);
    const tabs = root.querySelectorAll("[data-hjb-tabs-tab]");
    tabs[1].disabled = true;

    tabs[0].focus();
    tabs[0].dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "ArrowRight" }));

    expect(instance.selectedIndex).toBe(2);
    expect(document.activeElement).toBe(tabs[2]);
  });

  it("allows selection changes to be canceled", () => {
    const root = createTabs();
    const instance = initTabs(root);

    root.addEventListener("hjb:tabs:before-change", (event) => event.preventDefault());

    expect(instance.select(1)).toBe(false);
    expect(instance.selectedIndex).toBe(0);
  });

  it("restores markup and supports reinitialization", () => {
    const root = createTabs();
    const list = root.querySelector("[data-hjb-tabs-list]");
    const tab = root.querySelector("[data-hjb-tabs-tab]");
    const instance = initTabs(root);

    instance.destroy();

    expect(list.hasAttribute("role")).toBe(false);
    expect(tab.hasAttribute("id")).toBe(false);
    expect(tab.hasAttribute("role")).toBe(false);
    expect(instance.isDestroyed).toBe(true);
    expect(initTabs(root)).not.toBe(instance);
  });

  it("rejects mismatched tabs and panels before modifying markup", () => {
    const root = createTabs();
    const list = root.querySelector("[data-hjb-tabs-list]");
    root.querySelectorAll("[data-hjb-tabs-panel]")[2].remove();

    expect(() => initTabs(root)).toThrow("same non-zero number");
    expect(list.hasAttribute("role")).toBe(false);
  });
});
