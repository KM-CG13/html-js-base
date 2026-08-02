import { describe, expect, it } from "vitest";

import { parseBoolean, parseNumber, resolveOptions } from "../../src/core/options.js";

const schema = {
  enabled: {
    dataKey: "hjbExampleEnabled",
    parse: parseBoolean,
    validate: (value) => typeof value === "boolean",
  },
};

describe("options", () => {
  it("resolves defaults, data attributes, and provided options in order", () => {
    const element = document.createElement("div");
    element.dataset.hjbExampleEnabled = "false";

    expect(resolveOptions(element, { enabled: true }, {}, schema)).toEqual({ enabled: false });
    expect(resolveOptions(element, { enabled: true }, { enabled: true }, schema)).toEqual({
      enabled: true,
    });
  });

  it("rejects ambiguous boolean values", () => {
    expect(() => parseBoolean("1")).toThrow(TypeError);
  });

  it("rejects unknown options", () => {
    const element = document.createElement("div");

    expect(() => resolveOptions(element, { enabled: true }, { typo: true }, schema)).toThrow(
      'Unknown option "typo"',
    );
  });

  it("parses only finite numbers", () => {
    expect(parseNumber("12.5")).toBe(12.5);
    expect(() => parseNumber("Infinity")).toThrow(TypeError);
  });

  it("supports JavaScript-only options without reading data attributes", () => {
    const element = document.createElement("div");
    const value = { enter() {}, leave() {} };
    const javascriptOnlySchema = {
      motion: {
        validate: (option) => option === null || typeof option === "object",
      },
    };

    expect(
      resolveOptions(element, { motion: null }, { motion: value }, javascriptOnlySchema),
    ).toEqual({ motion: value });
  });
});
