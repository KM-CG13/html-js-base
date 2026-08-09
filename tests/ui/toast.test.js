import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { initToastRegion } from "../../src/ui/toast.js";

let instances;

function createRegion(attributes = "") {
  document.body.innerHTML = `<div data-hjb="toast-region" ${attributes}></div>`;
  return document.querySelector('[data-hjb="toast-region"]');
}

function initialize(region, options) {
  const instance = initToastRegion(region, options);
  instances.push(instance);
  return instance;
}

describe("initToastRegion", () => {
  afterEach(() => {
    for (const instance of instances.reverse()) {
      instance.destroy();
    }
    vi.useRealTimers();
  });

  beforeEach(() => {
    document.body.innerHTML = "";
    instances = [];
  });

  it("configures a live region and safely adds a notification", () => {
    const region = createRegion();
    const instance = initialize(region);
    const toast = instance.show("<strong>Saved</strong>", { tone: "success" });

    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(instance.size).toBe(1);
    expect(toast.element.dataset.hjbToastTone).toBe("success");
    expect(toast.element.querySelector("strong")).toBeNull();
    expect(toast.element.textContent).toContain("<strong>Saved</strong>");
  });

  it("automatically dismisses after the duration", () => {
    vi.useFakeTimers();
    const region = createRegion();
    const dismissed = vi.fn();
    const instance = initialize(region, { duration: 1000 });
    region.addEventListener("hjb:toast:dismiss", dismissed);
    const toast = instance.show("Saved");

    vi.advanceTimersByTime(1000);

    expect(toast.isDismissed).toBe(true);
    expect(instance.size).toBe(0);
    expect(dismissed.mock.calls[0][0].detail.reason).toBe("timeout");
  });

  it("pauses its timeout during pointer interaction", () => {
    vi.useFakeTimers();
    const region = createRegion();
    const instance = initialize(region, { duration: 1000 });
    const toast = instance.show("Saved");

    vi.advanceTimersByTime(400);
    toast.element.dispatchEvent(new PointerEvent("pointerenter"));
    vi.advanceTimersByTime(1000);
    expect(toast.isDismissed).toBe(false);

    toast.element.dispatchEvent(new PointerEvent("pointerleave"));
    vi.advanceTimersByTime(600);
    expect(toast.isDismissed).toBe(true);
  });

  it("dismisses the oldest notification at the visible limit", () => {
    const region = createRegion('data-hjb-toast-max-visible="2"');
    const instance = initialize(region, { duration: 0 });
    const first = instance.show("First");
    instance.show("Second");
    instance.show("Third");

    expect(first.isDismissed).toBe(true);
    expect(instance.size).toBe(2);
    expect(region.textContent).not.toContain("First");
  });

  it("allows showing and dismissal to be canceled", () => {
    const region = createRegion();
    const instance = initialize(region, { duration: 0 });
    const cancelShow = (event) => event.preventDefault();
    region.addEventListener("hjb:toast:before-show", cancelShow);

    expect(instance.show("Blocked")).toBeNull();
    region.removeEventListener("hjb:toast:before-show", cancelShow);

    const toast = instance.show("Visible");
    region.addEventListener("hjb:toast:before-dismiss", (event) => event.preventDefault());
    expect(toast.dismiss()).toBe(false);
    expect(toast.isDismissed).toBe(false);
  });

  it("restores the region and removes notifications on destroy", () => {
    const region = createRegion();
    const instance = initialize(region, { duration: 0 });
    instance.show("Visible");

    instance.destroy();

    expect(region.childElementCount).toBe(0);
    expect(region.hasAttribute("aria-live")).toBe(false);
    expect(instance.isDestroyed).toBe(true);
    expect(initialize(region)).not.toBe(instance);
  });
});
