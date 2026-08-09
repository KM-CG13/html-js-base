import { beforeEach, describe, expect, it } from "vitest";

import { createStateReflector } from "../../src/core/state.js";

describe("createStateReflector", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("reflects state through a component-specific attribute", () => {
    const element = document.createElement("div");
    const state = createStateReflector(element, "dropdown");

    state.set("open");

    expect(state.attributeName).toBe("data-hjb-dropdown-state");
    expect(element.getAttribute("data-hjb-dropdown-state")).toBe("open");
  });

  it("restores an existing value", () => {
    const element = document.createElement("div");
    element.setAttribute("data-hjb-dropdown-state", "custom");
    const state = createStateReflector(element, "dropdown");

    state.set("closed");
    state.restore();

    expect(element.getAttribute("data-hjb-dropdown-state")).toBe("custom");
  });

  it("removes an attribute that did not exist initially", () => {
    const element = document.createElement("div");
    const state = createStateReflector(element, "dropdown");

    state.set("closed");
    state.restore();

    expect(element.hasAttribute("data-hjb-dropdown-state")).toBe(false);
  });
});
