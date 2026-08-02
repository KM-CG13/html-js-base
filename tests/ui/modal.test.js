import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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

function createModal(attributes = "") {
  document.body.innerHTML = `
    <button id="opener">Open</button>
    <dialog data-hjb="modal" ${attributes}>
      <h2 data-hjb-modal-title>Title</h2>
      <input id="first-input">
      <button type="button" value="confirmed" data-hjb-modal-close>Close</button>
    </dialog>
  `;

  return mockDialog(document.querySelector("dialog"));
}

describe("initModal", () => {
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

  it("creates an accessible name from the marked title", () => {
    const dialog = createModal();
    initModal(dialog);
    const title = dialog.querySelector("[data-hjb-modal-title]");

    expect(title.id).not.toBe("");
    expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
  });

  it("opens with initial focus and dispatches events", () => {
    const dialog = createModal('data-hjb-modal-initial-focus="#first-input"');
    const opener = document.querySelector("#opener");
    const opened = vi.fn();
    const instance = initModal(dialog);
    dialog.addEventListener("hjb:modal:open", opened);
    opener.focus();

    expect(instance.open()).toBe(true);
    expect(dialog.open).toBe(true);
    expect(document.activeElement.id).toBe("first-input");
    expect(opened).toHaveBeenCalledOnce();
  });

  it("allows opening to be canceled", () => {
    const dialog = createModal();
    const instance = initModal(dialog);
    dialog.addEventListener("hjb:modal:before-open", (event) => event.preventDefault());

    expect(instance.open()).toBe(false);
    expect(dialog.open).toBe(false);
  });

  it("closes with a return value and restores focus", () => {
    const dialog = createModal();
    const opener = document.querySelector("#opener");
    const closed = vi.fn();
    const instance = initModal(dialog);
    dialog.addEventListener("hjb:modal:close", closed);
    opener.focus();
    instance.open();

    expect(instance.close("saved")).toBe(true);
    expect(dialog.open).toBe(false);
    expect(dialog.returnValue).toBe("saved");
    expect(document.activeElement).toBe(opener);
    expect(closed).toHaveBeenCalledOnce();
    expect(closed.mock.calls[0][0].detail.reason).toBe("api");
  });

  it("allows closing to be canceled", () => {
    const dialog = createModal();
    const instance = initModal(dialog);
    instance.open();
    dialog.addEventListener("hjb:modal:before-close", (event) => event.preventDefault());

    expect(instance.close()).toBe(false);
    expect(dialog.open).toBe(true);
  });

  it("handles Escape according to the option", () => {
    const dialog = createModal('data-hjb-modal-close-on-escape="false"');
    const instance = initModal(dialog);
    instance.open();

    const cancelEvent = new Event("cancel", { cancelable: true });
    dialog.dispatchEvent(cancelEvent);

    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(dialog.open).toBe(true);
  });

  it("closes from the native cancel event by default", () => {
    const dialog = createModal();
    const closed = vi.fn();
    const instance = initModal(dialog);
    dialog.addEventListener("hjb:modal:close", closed);
    instance.open();

    const cancelEvent = new Event("cancel", { cancelable: true });
    dialog.dispatchEvent(cancelEvent);

    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(dialog.open).toBe(false);
    expect(closed).toHaveBeenCalledOnce();
    expect(closed.mock.calls[0][0].detail.reason).toBe("escape");
  });

  it("closes from a marked control", () => {
    const dialog = createModal();
    const instance = initModal(dialog);
    instance.open();

    dialog.querySelector("[data-hjb-modal-close]").click();

    expect(dialog.open).toBe(false);
    expect(dialog.returnValue).toBe("confirmed");
  });

  it("closes only when a click is outside the dialog bounds", () => {
    const dialog = createModal();
    dialog.getBoundingClientRect = () => ({
      bottom: 300,
      height: 200,
      left: 100,
      right: 300,
      top: 100,
      width: 200,
      x: 100,
      y: 100,
      toJSON() {},
    });
    const instance = initModal(dialog);
    instance.open();

    dialog.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 200, clientY: 200 }));
    expect(dialog.open).toBe(true);

    dialog.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 50, clientY: 50 }));
    expect(dialog.open).toBe(false);
  });

  it("closes safely on destroy, restores markup, and supports reinitialization", () => {
    const dialog = createModal();
    const title = dialog.querySelector("[data-hjb-modal-title]");
    const instance = initModal(dialog);
    instance.open();

    instance.destroy();

    expect(instance.isDestroyed).toBe(true);
    expect(dialog.open).toBe(false);
    expect(dialog.hasAttribute("aria-labelledby")).toBe(false);
    expect(title.hasAttribute("id")).toBe(false);
    expect(initModal(dialog)).not.toBe(instance);
  });

  it("requires an accessible name before modifying markup", () => {
    document.body.innerHTML = '<dialog data-hjb="modal"><button>Close</button></dialog>';
    const dialog = mockDialog(document.querySelector("dialog"));

    expect(() => initModal(dialog)).toThrow("requires an aria-label");
    expect(dialog.hasAttribute("aria-labelledby")).toBe(false);
  });
});
