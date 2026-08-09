import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

const html = readFileSync(resolve("examples/verification.html"), "utf8");

function loadFixture() {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  document.head.innerHTML = parsed.head.innerHTML;
  document.body.innerHTML = parsed.body.innerHTML;

  for (const dialog of document.querySelectorAll("dialog")) {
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
  }
}

describe("verification example", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("CSS", { supports: vi.fn(() => true) });
    loadFixture();
  });

  it("wires the modal, drawer, and toast launchers and verifies their real click paths", async () => {
    await import("../../examples/verification.js");

    const modal = document.querySelector('dialog[data-hjb="modal"]');
    const drawer = document.querySelector('dialog[data-hjb="drawer"]');
    const toastRegion = document.querySelector('[data-hjb="toast-region"]');

    document.querySelector("#verification-modal-open").click();
    expect(modal.open).toBe(true);
    modal.querySelector("[data-hjb-modal-close]").click();
    expect(modal.open).toBe(false);

    document.querySelector("#verification-drawer-open").click();
    expect(drawer.open).toBe(true);
    drawer.querySelector("[data-hjb-drawer-close]").click();
    expect(drawer.open).toBe(false);

    document.querySelector("#verification-toast-show").click();
    expect(toastRegion.textContent).toContain("検証通知");

    document.querySelector("#run-verification").click();

    await vi.waitFor(() => {
      expect(document.querySelector("#verification-summary").textContent).toBe("11/11件成功");
    });
  });
});
