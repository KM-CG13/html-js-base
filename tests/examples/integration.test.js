import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import axe from "axe-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

const html = readFileSync(resolve("examples/integration.html"), "utf8");

function loadFixture() {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  document.documentElement.lang = parsed.documentElement.lang;
  document.head.innerHTML = parsed.head.innerHTML;
  document.body.innerHTML = parsed.body.innerHTML;

  const dialog = document.querySelector("dialog");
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

describe("site integration fixture", () => {
  beforeEach(() => {
    vi.resetModules();
    loadFixture();
  });

  it("combines state styling hooks, external controls, and application feedback", async () => {
    const { integration } = await import("../../examples/integration.js");
    const dropdown = document.querySelector('[data-hjb="dropdown"]');
    const drawer = document.querySelector('dialog[data-hjb="drawer"]');
    const tabs = document.querySelectorAll("[data-hjb-tabs-tab]");
    const conditional = document.querySelector('[data-hjb="conditional-display"]');

    expect(document.querySelector("#integration-status").textContent).toBe(
      "6コンポーネントを初期化しました。",
    );
    expect(dropdown.dataset.hjbDropdownState).toBe("closed");

    dropdown.querySelector("[data-hjb-dropdown-trigger]").click();
    expect(dropdown.dataset.hjbDropdownState).toBe("open");

    document.querySelector("#site-menu-open").click();
    expect(drawer.open).toBe(true);
    drawer.querySelector("[data-hjb-drawer-close]").click();
    expect(drawer.open).toBe(false);

    tabs[1].click();
    expect(integration.components.tabs.selectedIndex).toBe(1);

    conditional.querySelector("[data-hjb-conditional-display-control]").click();
    expect(conditional.dataset.hjbConditionalDisplayState).toBe("shown");

    document
      .querySelector("#integration-form")
      .dispatchEvent(new SubmitEvent("submit", { bubbles: true, cancelable: true }));
    expect(document.querySelector('[data-hjb="toast-region"]').textContent).toContain(
      "通知設定を保存しました",
    );

    integration.destroy();
  });

  it("removes application listeners and supports mounting again", async () => {
    const { integration, mountIntegration } = await import("../../examples/integration.js");
    const drawer = document.querySelector('dialog[data-hjb="drawer"]');
    const trigger = document.querySelector("#site-menu-open");

    integration.destroy();
    trigger.click();

    expect(drawer.open).toBe(false);
    expect(document.querySelector("#integration-status").textContent).toBe(
      "統合UIを破棄しました。",
    );

    const remounted = mountIntegration(document);
    trigger.click();

    expect(drawer.open).toBe(true);
    expect(remounted.isDestroyed).toBe(false);

    remounted.destroy();
  });

  it("has no detectable serious accessibility violations after mounting", async () => {
    const { integration } = await import("../../examples/integration.js");
    const results = await axe.run(document, {
      rules: {
        "color-contrast": { enabled: false },
      },
    });
    const seriousViolations = results.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    );

    integration.destroy();

    expect(seriousViolations).toEqual([]);
  });
});
