import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { rollup } from "rollup";

const root = resolve(import.meta.dirname, "..");
const packageJson = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const packageLock = JSON.parse(await readFile(resolve(root, "package-lock.json"), "utf8"));
const expectedExports = [
  ".",
  "./accordion",
  "./auto-init",
  "./character-counter",
  "./conditional-display",
  "./drawer",
  "./dropdown",
  "./form-validation",
  "./modal",
  "./package.json",
  "./password-toggle",
  "./tabs",
  "./toast",
];

assert.equal(packageLock.version, packageJson.version);
assert.equal(packageLock.packages[""].version, packageJson.version);
assert.equal(packageJson.dependencies, undefined);
assert.deepEqual(Object.keys(packageJson.exports).sort(), expectedExports);

for (const target of Object.values(packageJson.exports)) {
  const file = resolve(root, target);
  await access(file);

  if (target.endsWith(".js")) {
    await import(pathToFileURL(file));
  }
}

const bundle = await rollup({
  input: resolve(root, "tests/fixtures/tree-shaking.js"),
});
const { output } = await bundle.generate({ format: "es" });
const code = output.map((chunk) => (chunk.type === "chunk" ? chunk.code : "")).join("\n");

assert.match(code, /initAccordion/);
assert.doesNotMatch(code, /initModal|initToastRegion|initFormValidation/);
await bundle.close();

console.log("Package exports and tree shaking verified.");
