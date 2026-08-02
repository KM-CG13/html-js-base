import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getScrollLockCount } from "../../src/core/scroll-lock.js";
import { initDrawer } from "../../src/ui/drawer.js";

function mockDialog(dialog) {
  dialog.showModal = vi.fn(function showModal() {
    this.setAttribute("open", "");
  });
  dialog.close = vi.fn(function close(returnValue = "") {
    if (!this.open) {
      return;
    }

    this.returnValue = returnValue;
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  });

  return dialog;
}

function createDrawer() {
  document.body.innerHTML = `
    <button id="opener">Open</button>
    <dialog data-hjb="drawer">
      <h2 data-hjb-drawer-title>Navigation</h2>
      <a href="#content">Content</a>
      <button type="button" data-hjb-drawer-close>Close</button>
    </dialog>
  `;

  return mockDialog(document.querySelector("dialog"));
}

describe("initDrawer", () => {
  afterEach(() => {
    for (const dialog of document.querySelectorAll("dialog")) {
      if (dialog.open) {
        dialog.close();
      }
    }
  });

  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("opens as a scroll-locking native dialog", () => {
    const dialog = createDrawer();
    const instance = initDrawer(dialog);

    expect(instance.open()).toBe(true);
    expect(dialog.open).toBe(true);
    expect(getScrollLockCount(document)).toBe(1);

    expect(instance.close()).toBe(true);
    expect(getScrollLockCount(document)).toBe(0);
  });

  it("uses drawer events and marked close controls", () => {
    const dialog = createDrawer();
    const closed = vi.fn();
    const instance = initDrawer(dialog);
    dialog.addEventListener("hjb:drawer:close", closed);
    instance.open();

    dialog.querySelector("[data-hjb-drawer-close]").click();

    expect(dialog.open).toBe(false);
    expect(closed).toHaveBeenCalledOnce();
  });
});
