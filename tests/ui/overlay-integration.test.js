import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getScrollLockCount } from "../../src/core/scroll-lock.js";
import { initDrawer } from "../../src/ui/drawer.js";
import { initDropdown } from "../../src/ui/dropdown.js";
import { initModal } from "../../src/ui/modal.js";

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

let instances;

describe("overlay integration", () => {
  afterEach(() => {
    for (const instance of instances.reverse()) {
      instance.destroy();
    }
  });

  beforeEach(() => {
    document.body.innerHTML = "";
    instances = [];
  });

  it("keeps scroll locked until the last native overlay closes", () => {
    document.body.innerHTML = `
      <dialog data-hjb="modal" aria-label="Modal"><button>Modal</button></dialog>
      <dialog data-hjb="drawer" aria-label="Drawer"><button>Drawer</button></dialog>
    `;
    const modal = initModal(mockDialog(document.querySelector('[data-hjb="modal"]')));
    const drawer = initDrawer(mockDialog(document.querySelector('[data-hjb="drawer"]')));
    instances.push(modal, drawer);

    modal.open();
    drawer.open();
    expect(getScrollLockCount(document)).toBe(2);

    modal.element.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(modal.isOpen).toBe(true);

    drawer.element.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(drawer.isOpen).toBe(false);
    expect(getScrollLockCount(document)).toBe(1);

    modal.element.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(modal.isOpen).toBe(false);
    expect(getScrollLockCount(document)).toBe(0);
  });

  it("closes a dropdown above a modal without closing the modal", () => {
    document.body.innerHTML = `
      <dialog data-hjb="modal" aria-label="Modal">
        <div data-hjb="dropdown">
          <button data-hjb-dropdown-trigger aria-expanded="false">Actions</button>
          <div data-hjb-dropdown-panel><button>Action</button></div>
        </div>
      </dialog>
    `;
    const dialog = mockDialog(document.querySelector("dialog"));
    const modal = initModal(dialog);
    const dropdown = initDropdown(dialog.querySelector('[data-hjb="dropdown"]'));
    instances.push(modal, dropdown);
    modal.open();
    dropdown.open();

    document.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Escape" }));

    expect(dropdown.isOpen).toBe(false);
    expect(modal.isOpen).toBe(true);
  });
});
