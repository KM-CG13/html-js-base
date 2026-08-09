import { beforeEach, describe, expect, it, vi } from "vitest";

import { initAccordion } from "../../src/ui/accordion.js";

function createAccordion(attributes = "") {
  document.body.innerHTML = `
    <div data-hjb="accordion" ${attributes}>
      <section data-hjb-accordion-item>
        <h2><button data-hjb-accordion-trigger aria-expanded="true">First</button></h2>
        <div data-hjb-accordion-panel>First panel</div>
      </section>
      <section data-hjb-accordion-item>
        <h2><button data-hjb-accordion-trigger aria-expanded="false">Second</button></h2>
        <div data-hjb-accordion-panel hidden>Second panel</div>
      </section>
    </div>
  `;

  return document.querySelector('[data-hjb="accordion"]');
}

describe("initAccordion", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("connects triggers and panels with accessible attributes", () => {
    const root = createAccordion();
    initAccordion(root);

    const trigger = root.querySelector("[data-hjb-accordion-trigger]");
    const panel = root.querySelector("[data-hjb-accordion-panel]");
    const item = root.querySelector("[data-hjb-accordion-item]");

    expect(trigger.type).toBe("button");
    expect(trigger.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(trigger.id);
    expect(panel.hidden).toBe(false);
    expect(item.getAttribute("data-hjb-accordion-state")).toBe("open");
  });

  it("keeps one item open by default", () => {
    const root = createAccordion();
    const instance = initAccordion(root);
    const triggers = root.querySelectorAll("[data-hjb-accordion-trigger]");
    const panels = root.querySelectorAll("[data-hjb-accordion-panel]");

    triggers[1].click();

    expect(instance.isOpen(0)).toBe(false);
    expect(instance.isOpen(1)).toBe(true);
    expect(triggers[0].getAttribute("aria-expanded")).toBe("false");
    expect(panels[0].hidden).toBe(true);
    expect(panels[1].hidden).toBe(false);
    expect(panels[0].closest("[data-hjb-accordion-item]").dataset.hjbAccordionState).toBe("closed");
    expect(panels[1].closest("[data-hjb-accordion-item]").dataset.hjbAccordionState).toBe("open");
  });

  it("uses aria-expanded as the initial state when markup is inconsistent", () => {
    const root = createAccordion();
    const panels = root.querySelectorAll("[data-hjb-accordion-panel]");

    panels[1].hidden = false;
    const instance = initAccordion(root);

    expect(instance.isOpen(0)).toBe(true);
    expect(instance.isOpen(1)).toBe(false);
    expect(panels[1].hidden).toBe(true);
  });

  it("supports multiple open items through data attributes", () => {
    const root = createAccordion('data-hjb-accordion-multiple="true"');
    const instance = initAccordion(root);

    instance.open(1);

    expect(instance.isOpen(0)).toBe(true);
    expect(instance.isOpen(1)).toBe(true);
  });

  it("keeps one item open when collapsible is false", () => {
    const root = createAccordion('data-hjb-accordion-collapsible="false"');
    const instance = initAccordion(root);
    const triggers = root.querySelectorAll("[data-hjb-accordion-trigger]");

    expect(instance.close(0)).toBe(false);
    expect(triggers[0].getAttribute("aria-disabled")).toBe("true");

    expect(instance.open(1)).toBe(true);
    expect(triggers[0].hasAttribute("aria-disabled")).toBe(false);
    expect(triggers[1].getAttribute("aria-disabled")).toBe("true");
  });

  it("lets JavaScript options override data attributes", () => {
    const root = createAccordion('data-hjb-accordion-multiple="false"');
    const instance = initAccordion(root, { multiple: true });

    expect(instance.options.multiple).toBe(true);
  });

  it("delays hidden and completion events while leave motion is pending", async () => {
    const root = createAccordion();
    const panel = root.querySelector("[data-hjb-accordion-panel]");
    const item = root.querySelector("[data-hjb-accordion-item]");
    let finishLeave;
    const closed = vi.fn();
    const instance = initAccordion(root, {
      motion: {
        enter() {},
        leave: () =>
          new Promise((resolve) => {
            finishLeave = resolve;
          }),
      },
    });
    root.addEventListener("hjb:accordion:close", closed);

    expect(instance.close(0)).toBe(true);
    expect(instance.isOpen(0)).toBe(false);
    expect(panel.hidden).toBe(false);
    expect(panel.hasAttribute("inert")).toBe(true);
    expect(item.dataset.hjbAccordionState).toBe("closing");
    expect(closed).not.toHaveBeenCalled();

    finishLeave();
    await Promise.resolve();
    await Promise.resolve();

    expect(panel.hidden).toBe(true);
    expect(panel.hasAttribute("inert")).toBe(false);
    expect(item.dataset.hjbAccordionState).toBe("closed");
    expect(closed).toHaveBeenCalledOnce();
  });

  it("rejects incomplete motion adapters", () => {
    const root = createAccordion();

    expect(() => initAccordion(root, { motion: { enter() {} } })).toThrow(
      'Invalid value for option "motion"',
    );
  });

  it("allows a before event to cancel a change", () => {
    const root = createAccordion();
    const instance = initAccordion(root);

    root.addEventListener("hjb:accordion:before-open", (event) => event.preventDefault());

    expect(instance.open(1)).toBe(false);
    expect(instance.isOpen(0)).toBe(true);
    expect(instance.isOpen(1)).toBe(false);
  });

  it("does not open another item when closing the current item is canceled", () => {
    const root = createAccordion();
    const instance = initAccordion(root);

    root.addEventListener("hjb:accordion:before-close", (event) => event.preventDefault());

    expect(instance.open(1)).toBe(false);
    expect(instance.isOpen(0)).toBe(true);
    expect(instance.isOpen(1)).toBe(false);
  });

  it("returns the same instance when initialized twice", () => {
    const root = createAccordion();

    expect(initAccordion(root)).toBe(initAccordion(root));
  });

  it("keeps separate root instances independent", () => {
    const firstRoot = createAccordion();
    const secondRoot = firstRoot.cloneNode(true);
    document.body.append(secondRoot);
    const first = initAccordion(firstRoot);
    const second = initAccordion(secondRoot);

    first.open(1);

    expect(first.isOpen(0)).toBe(false);
    expect(first.isOpen(1)).toBe(true);
    expect(second.isOpen(0)).toBe(true);
    expect(second.isOpen(1)).toBe(false);
  });

  it("restores attributes on destroy and can be initialized again", () => {
    const root = createAccordion();
    const trigger = root.querySelector("[data-hjb-accordion-trigger]");
    const panel = root.querySelector("[data-hjb-accordion-panel]");
    const item = root.querySelector("[data-hjb-accordion-item]");
    const instance = initAccordion(root);
    const clickListener = vi.fn();

    root.addEventListener("hjb:accordion:open", clickListener);
    instance.destroy();
    trigger.click();

    expect(instance.isDestroyed).toBe(true);
    expect(clickListener).not.toHaveBeenCalled();
    expect(trigger.hasAttribute("id")).toBe(false);
    expect(trigger.hasAttribute("type")).toBe(false);
    expect(trigger.hasAttribute("aria-controls")).toBe(false);
    expect(panel.hasAttribute("id")).toBe(false);
    expect(panel.hasAttribute("aria-labelledby")).toBe(false);
    expect(item.hasAttribute("data-hjb-accordion-state")).toBe(false);
    expect(instance.isOpen(0)).toBe(false);
    expect(initAccordion(root)).not.toBe(instance);
  });

  it("supports programmatic initialization without a data-hjb root attribute", () => {
    const root = createAccordion();
    root.removeAttribute("data-hjb");

    const instance = initAccordion(root);

    expect(instance.isOpen(0)).toBe(true);
  });

  it("does not partially modify valid items when a later item is invalid", () => {
    const root = createAccordion();
    const trigger = root.querySelector("[data-hjb-accordion-trigger]");
    root.querySelectorAll("[data-hjb-accordion-panel]")[1].remove();

    expect(() => initAccordion(root)).toThrow("requires a panel");
    expect(trigger.hasAttribute("id")).toBe(false);
    expect(trigger.hasAttribute("aria-controls")).toBe(false);
  });

  it("rejects markup without items", () => {
    document.body.innerHTML = '<div data-hjb="accordion"></div>';
    const root = document.querySelector('[data-hjb="accordion"]');

    expect(() => initAccordion(root)).toThrow("at least one item");
  });
});
