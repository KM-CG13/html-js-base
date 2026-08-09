import { describe, expect, it } from "vitest";

import * as publicApi from "../src/index.js";

const { NAMESPACE } = publicApi;

describe("public entry point", () => {
  it("exports the project namespace", () => {
    expect(NAMESPACE).toBe("hjb");
  });

  it("runs with a browser-like DOM", () => {
    const element = document.createElement("div");

    element.dataset.hjb = "example";

    expect(element.outerHTML).toBe('<div data-hjb="example"></div>');
  });

  it("keeps the reviewed public export surface stable", () => {
    expect(Object.keys(publicApi).sort()).toEqual([
      "AUTO_INIT_COMPONENTS",
      "NAMESPACE",
      "initAccordion",
      "initAll",
      "initCharacterCounter",
      "initConditionalDisplay",
      "initDrawer",
      "initDropdown",
      "initFormValidation",
      "initModal",
      "initPasswordToggle",
      "initTabs",
      "initToastRegion",
    ]);
  });
});
