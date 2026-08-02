import { beforeEach, describe, expect, it } from "vitest";

import { AUTO_INIT_COMPONENTS, initAll } from "../src/auto-init.js";

function accordionMarkup() {
  return `
    <div data-hjb="accordion">
      <section data-hjb-accordion-item>
        <button data-hjb-accordion-trigger>質問</button>
        <div data-hjb-accordion-panel>回答</div>
      </section>
    </div>
  `;
}

describe("initAll", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("initializes explicitly marked descendants", () => {
    document.body.innerHTML = `
      ${accordionMarkup()}
      <div data-hjb="toast-region"></div>
    `;

    const instances = initAll(document);

    expect(instances).toHaveLength(2);
    expect(instances[0].element.dataset.hjb).toBe("accordion");
    expect(instances[1].element.getAttribute("aria-live")).toBe("polite");
    expect(Object.isFrozen(instances)).toBe(true);
  });

  it("includes an element root and accepts component options", () => {
    document.body.innerHTML = accordionMarkup();
    const root = document.querySelector('[data-hjb="accordion"]');

    const [instance] = initAll(root, { accordion: { multiple: true } });

    expect(instance.options.multiple).toBe(true);
  });

  it("returns existing instances on another scan", () => {
    document.body.innerHTML = accordionMarkup();

    expect(initAll(document)[0]).toBe(initAll(document)[0]);
  });

  it("can skip selected component types", () => {
    document.body.innerHTML = `${accordionMarkup()}<div data-hjb="toast-region"></div>`;

    const instances = initAll(document, { accordion: false });

    expect(instances).toHaveLength(1);
    expect(instances[0].element.dataset.hjb).toBe("toast-region");
  });

  it("supports multiple component names on one compatible root", () => {
    document.body.innerHTML = `
      <div data-hjb="character-counter password-toggle" data-hjb-character-counter-maximum="20">
        <input type="password" data-hjb-character-counter-input data-hjb-password-input>
        <span data-hjb-character-counter-output></span>
        <button data-hjb-password-toggle-control>表示</button>
      </div>
    `;

    const instances = initAll(document);
    const root = document.querySelector('[data-hjb~="character-counter"]');

    expect(instances).toHaveLength(2);
    expect(root.getAttribute("data-hjb-character-counter-state")).toBe("valid");
    expect(root.getAttribute("data-hjb-password-toggle-state")).toBe("hidden");
  });

  it("rejects unknown markers and option names", () => {
    document.body.innerHTML = '<div data-hjb="typo"></div>';

    expect(() => initAll(document)).toThrow('Unknown data-hjb component "typo"');
    document.body.innerHTML = accordionMarkup();
    expect(() => initAll(document, { typo: {} })).toThrow('auto-init component "typo"');
  });

  it("publishes all supported component names", () => {
    expect(AUTO_INIT_COMPONENTS).toEqual([
      "accordion",
      "character-counter",
      "conditional-display",
      "drawer",
      "dropdown",
      "form-validation",
      "modal",
      "password-toggle",
      "tabs",
      "toast-region",
    ]);
  });
});
