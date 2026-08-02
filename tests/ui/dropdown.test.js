import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { initDropdown } from "../../src/ui/dropdown.js";

function dropdownMarkup() {
  return `
    <div data-hjb="dropdown">
      <button data-hjb-dropdown-trigger aria-expanded="false">Actions</button>
      <div data-hjb-dropdown-panel>
        <button type="button" data-hjb-dropdown-close>Done</button>
      </div>
    </div>
  `;
}

function createDropdown() {
  document.body.innerHTML = `${dropdownMarkup()}<button id="outside">Outside</button>`;
  return document.querySelector('[data-hjb="dropdown"]');
}

let instances;

function initialize(root, options) {
  const instance = initDropdown(root, options);
  instances.push(instance);
  return instance;
}

describe("initDropdown", () => {
  afterEach(() => {
    for (const instance of instances.reverse()) {
      instance.destroy();
    }
  });

  beforeEach(() => {
    document.body.innerHTML = "";
    instances = [];
  });

  it("connects its trigger and panel", () => {
    const root = createDropdown();
    const instance = initialize(root);
    const trigger = root.querySelector("[data-hjb-dropdown-trigger]");
    const panel = root.querySelector("[data-hjb-dropdown-panel]");

    expect(trigger.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(trigger.id);
    expect(instance.isOpen).toBe(false);
    expect(panel.hidden).toBe(true);
    expect(root.getAttribute("data-hjb-dropdown-state")).toBe("closed");
  });

  it("toggles from the trigger and closes from a marked control", () => {
    const root = createDropdown();
    const instance = initialize(root);
    const trigger = root.querySelector("[data-hjb-dropdown-trigger]");

    trigger.click();
    expect(instance.isOpen).toBe(true);
    expect(root.getAttribute("data-hjb-dropdown-state")).toBe("open");

    root.querySelector("[data-hjb-dropdown-close]").click();
    expect(instance.isOpen).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("closes only the top dropdown on Escape", () => {
    document.body.innerHTML = `${dropdownMarkup()}${dropdownMarkup()}`;
    const roots = document.querySelectorAll('[data-hjb="dropdown"]');
    const first = initialize(roots[0]);
    const second = initialize(roots[1]);
    first.open();
    second.open();

    document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Escape" }));

    expect(first.isOpen).toBe(true);
    expect(second.isOpen).toBe(false);
  });

  it("closes on an outside pointer interaction without stealing focus", () => {
    const root = createDropdown();
    const outside = document.querySelector("#outside");
    const instance = initialize(root);
    instance.open();
    outside.focus();

    outside.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));

    expect(instance.isOpen).toBe(false);
    expect(document.activeElement).toBe(outside);
  });

  it("allows opening to be canceled", () => {
    const root = createDropdown();
    const instance = initialize(root);
    root.addEventListener("hjb:dropdown:before-open", (event) => event.preventDefault());

    expect(instance.open()).toBe(false);
    expect(instance.isOpen).toBe(false);
  });

  it("keeps a closing panel inert until motion completes", async () => {
    const root = createDropdown();
    const panel = root.querySelector("[data-hjb-dropdown-panel]");
    let finishLeave;
    const closed = vi.fn();
    const instance = initialize(root, {
      motion: {
        enter() {},
        leave: () =>
          new Promise((resolve) => {
            finishLeave = resolve;
          }),
      },
    });
    root.addEventListener("hjb:dropdown:close", closed);
    instance.open();

    expect(instance.close()).toBe(true);
    expect(instance.isOpen).toBe(false);
    expect(panel.hidden).toBe(false);
    expect(panel.hasAttribute("inert")).toBe(true);
    expect(root.dataset.hjbDropdownState).toBe("closing");
    expect(closed).not.toHaveBeenCalled();

    finishLeave();
    await Promise.resolve();
    await Promise.resolve();

    expect(panel.hidden).toBe(true);
    expect(root.dataset.hjbDropdownState).toBe("closed");
    expect(closed).toHaveBeenCalledOnce();
  });

  it("restores focus immediately while Escape motion finishes", async () => {
    const root = createDropdown();
    const trigger = root.querySelector("[data-hjb-dropdown-trigger]");
    const panel = root.querySelector("[data-hjb-dropdown-panel]");
    const closeControl = root.querySelector("[data-hjb-dropdown-close]");
    let finishLeave;
    const closed = vi.fn();
    const instance = initialize(root, {
      motion: {
        enter() {},
        leave: () =>
          new Promise((resolve) => {
            finishLeave = resolve;
          }),
      },
    });
    root.addEventListener("hjb:dropdown:close", closed);

    trigger.focus();
    trigger.click();
    closeControl.focus();
    document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Escape" }));

    expect(instance.isOpen).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(panel.hidden).toBe(false);
    expect(panel.hasAttribute("inert")).toBe(true);
    expect(root.dataset.hjbDropdownState).toBe("closing");
    expect(closed).not.toHaveBeenCalled();

    finishLeave();
    await Promise.resolve();
    await Promise.resolve();

    expect(panel.hidden).toBe(true);
    expect(root.dataset.hjbDropdownState).toBe("closed");
    expect(closed).toHaveBeenCalledOnce();
    expect(closed.mock.calls[0][0].detail.reason).toBe("escape");
  });

  it("restores markup on destroy and supports reinitialization", () => {
    const root = createDropdown();
    const trigger = root.querySelector("[data-hjb-dropdown-trigger]");
    const instance = initialize(root);

    instance.destroy();

    expect(trigger.hasAttribute("id")).toBe(false);
    expect(trigger.hasAttribute("aria-controls")).toBe(false);
    expect(root.hasAttribute("data-hjb-dropdown-state")).toBe(false);
    expect(instance.isDestroyed).toBe(true);
    expect(initialize(root)).not.toBe(instance);
  });

  it("dispatches close events with the reason", () => {
    const root = createDropdown();
    const closed = vi.fn();
    const instance = initialize(root);
    root.addEventListener("hjb:dropdown:close", closed);
    instance.open();
    instance.close();

    expect(closed).toHaveBeenCalledOnce();
    expect(closed.mock.calls[0][0].detail.reason).toBe("api");
  });
});
