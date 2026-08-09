import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const html = readFileSync(resolve("examples/parts/index.html"), "utf8");
const css = readFileSync(resolve("examples/parts/snippets.css"), "utf8");
let currentCatalog;
let writeText;

function loadFixture() {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  document.documentElement.lang = parsed.documentElement.lang;
  document.head.innerHTML = parsed.head.innerHTML;
  document.body.innerHTML = parsed.body.innerHTML;
}

describe("parts catalog", () => {
  beforeEach(() => {
    vi.resetModules();
    loadFixture();
    currentCatalog = null;
    writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        text: vi.fn().mockResolvedValue(css),
      }),
    );
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    HTMLDialogElement.prototype.showModal = vi.fn(function showModal() {
      this.setAttribute("open", "");
    });
    HTMLDialogElement.prototype.close = vi.fn(function close(returnValue = "") {
      if (!this.open) {
        return;
      }

      this.returnValue = returnValue;
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    });
  });

  afterEach(() => {
    currentCatalog?.destroy();
    vi.unstubAllGlobals();
  });

  it("initializes every registered part from an untouched template", async () => {
    const { catalogReady } = await import("../../examples/parts/catalog.js");
    currentCatalog = await catalogReady;

    expect(currentCatalog.definitions).toHaveLength(10);
    expect(currentCatalog.articles).toHaveLength(10);
    expect(currentCatalog.instances).toHaveLength(10);
    expect(document.querySelector("#catalog-status").textContent).toBe(
      "10パーツを初期化しました。",
    );
    expect(
      document.querySelector('[data-parts-preview="accordion"]').getAttribute("aria-label"),
    ).toBe("Accordionの操作プレビュー");
    expect(
      document.querySelector('template[data-part-template="accordion"]').innerHTML,
    ).not.toContain("data-hjb-accordion-state");
  });

  it("copies canonical HTML instead of initialized preview markup", async () => {
    const { catalogReady } = await import("../../examples/parts/catalog.js");
    currentCatalog = await catalogReady;
    const article = document.querySelector("#parts-accordion");

    article.querySelector('[data-copy-source="accordion:html"]').click();

    await vi.waitFor(() => expect(writeText).toHaveBeenCalledOnce());
    expect(writeText.mock.calls[0][0]).toContain('data-hjb="accordion"');
    expect(writeText.mock.calls[0][0]).not.toContain("data-hjb-accordion-state");
    expect(writeText.mock.calls[0][0]).not.toContain("hjb-accordion-trigger-");

    article.querySelector('[data-copy-source="accordion:css"]').click();

    await vi.waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));
    expect(writeText.mock.calls[1][0]).toContain("[hidden]");
    expect(writeText.mock.calls[1][0]).toContain("[data-hjb-accordion-item]");
    expect(writeText.mock.calls[1][0]).not.toContain("[data-hjb-dropdown-panel]");
  });

  it("filters parts and keeps representative previews interactive", async () => {
    const { catalogReady } = await import("../../examples/parts/catalog.js");
    currentCatalog = await catalogReady;
    const filter = document.querySelector("#parts-filter");
    const accordion = document.querySelector('[data-parts-preview="accordion"]');
    const tabs = document.querySelector('[data-parts-preview="tabs"]');
    const modalPreview = document.querySelector('[data-parts-preview="modal"]');
    const toastPreview = document.querySelector('[data-parts-preview="toast"]');

    accordion.querySelector("[data-hjb-accordion-trigger]").click();
    expect(accordion.querySelector("[data-hjb-accordion-item]").dataset.hjbAccordionState).toBe(
      "closed",
    );

    tabs.querySelectorAll("[data-hjb-tabs-tab]")[1].click();
    expect(currentCatalog.instances[1].selectedIndex).toBe(1);

    modalPreview.querySelector("[data-modal-open]").click();
    expect(modalPreview.querySelector("dialog").open).toBe(true);

    toastPreview.querySelector("[data-toast-show]").click();
    expect(toastPreview.textContent).toContain("保存しました");

    filter.value = "overlay";
    filter.dispatchEvent(new Event("input", { bubbles: true }));

    expect(currentCatalog.articles.filter((article) => !article.hidden)).toHaveLength(3);
    expect(document.querySelector("#catalog-status").textContent).toBe(
      "3/10パーツを表示しています。",
    );
  });

  it("has no detectable serious accessibility violations", async () => {
    const { catalogReady } = await import("../../examples/parts/catalog.js");
    currentCatalog = await catalogReady;
    const results = await axe.run(document, {
      rules: {
        "color-contrast": { enabled: false },
      },
    });
    const seriousViolations = results.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    );

    expect(seriousViolations).toEqual([]);
  });
});
