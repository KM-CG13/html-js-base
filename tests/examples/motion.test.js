import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

const html = readFileSync(resolve("examples/motion.html"), "utf8");

function loadFixture() {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  document.head.innerHTML = parsed.head.innerHTML;
  document.body.innerHTML = parsed.body.innerHTML;
}

describe("motion example", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("CSS", {
      supports: vi.fn((property, value) => {
        return property === "transition-behavior" && value === "allow-discrete";
      }),
    });
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        addEventListener: vi.fn(),
        matches: false,
        media: "(prefers-reduced-motion: reduce)",
        removeEventListener: vi.fn(),
      })),
    );
    loadFixture();
  });

  it("reports support and keeps component state attributes in sync", async () => {
    await import("../../examples/motion.js");

    const accordion = document.querySelector('[data-hjb="accordion"]');
    const firstItem = accordion.querySelector("[data-hjb-accordion-item]");
    const dropdown = document.querySelector('[data-hjb="dropdown"]');

    expect(document.querySelector("#module-status").textContent).toBe(
      "ES Moduleを読み込みました。",
    );
    expect(document.querySelector("#discrete-support").textContent).toBe("対応");
    expect(document.querySelector("#reduced-motion-status").textContent).toBe("no-preference");
    expect(firstItem.getAttribute("data-hjb-accordion-state")).toBe("open");

    firstItem.querySelector("[data-hjb-accordion-trigger]").click();
    dropdown.querySelector("[data-hjb-dropdown-trigger]").click();

    expect(firstItem.getAttribute("data-hjb-accordion-state")).toBe("closed");
    expect(firstItem.querySelector("[data-hjb-accordion-panel]").hidden).toBe(true);
    expect(dropdown.getAttribute("data-hjb-dropdown-state")).toBe("open");
    expect(dropdown.querySelector("[data-hjb-dropdown-panel]").hidden).toBe(false);
    expect(document.querySelector("#motion-log").textContent).toContain("accordion: close");
    expect(document.querySelector("#motion-log").textContent).toContain("dropdown: open");

    const preview = document.querySelector("#motion-preview");
    preview.value = "force";
    preview.dispatchEvent(new Event("change", { bubbles: true }));
    expect(document.documentElement.dataset.motionPreview).toBe("force");
  });

  it("keeps an accordion panel visible until its height animation finishes", async () => {
    await import("../../examples/motion.js");

    const firstItem = document.querySelector("[data-hjb-accordion-item]");
    const panel = firstItem.querySelector("[data-hjb-accordion-panel]");
    const preview = document.querySelector("#motion-preview");
    let finishAnimation;
    const cancel = vi.fn();

    preview.value = "force";
    preview.dispatchEvent(new Event("change", { bubbles: true }));
    vi.spyOn(panel, "getBoundingClientRect").mockReturnValue({ height: 120 });
    panel.animate = vi.fn(() => ({
      cancel,
      finished: new Promise((resolve) => {
        finishAnimation = resolve;
      }),
    }));

    firstItem.querySelector("[data-hjb-accordion-trigger]").click();

    expect(firstItem.dataset.hjbAccordionState).toBe("closing");
    expect(panel.hidden).toBe(false);
    expect(panel.hasAttribute("inert")).toBe(true);

    finishAnimation();
    await Promise.resolve();
    await Promise.resolve();

    expect(firstItem.dataset.hjbAccordionState).toBe("closed");
    expect(panel.hidden).toBe(true);
    expect(cancel).toHaveBeenCalledOnce();
  });
});
