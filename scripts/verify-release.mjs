import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const packageJson = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const packageLock = JSON.parse(await readFile(resolve(root, "package-lock.json"), "utf8"));
const changelog = await readFile(resolve(root, "CHANGELOG.md"), "utf8");
const problems = [];

function requireValue(value, message) {
  if (typeof value !== "string" || value.length === 0) {
    problems.push(message);
  }
}

requireValue(packageJson.name, "package name is missing");
requireValue(packageJson.version, "package version is missing");
requireValue(packageJson.description, "package description is missing");
requireValue(packageJson.homepage, "homepage is missing");
requireValue(packageJson.bugs?.url, "bugs.url is missing");
requireValue(packageJson.repository?.url, "repository.url is missing");

if (packageJson.private !== false) {
  problems.push('package.json must set "private" to false');
}

if (!packageJson.license || packageJson.license === "UNLICENSED") {
  problems.push("an SPDX license must be selected");
}

try {
  await access(resolve(root, "LICENSE"));
} catch {
  problems.push("LICENSE is missing");
}

if (packageJson.publishConfig?.access !== "public") {
  problems.push('publishConfig.access must be "public"');
}

if (packageJson.dependencies !== undefined) {
  problems.push("runtime dependencies must remain empty");
}

if (
  packageLock.version !== packageJson.version ||
  packageLock.packages[""].version !== packageJson.version
) {
  problems.push("package.json and package-lock.json versions differ");
}

if (!changelog.includes(`## [${packageJson.version}]`)) {
  problems.push(`CHANGELOG has no release heading for ${packageJson.version}`);
}

if (problems.length > 0) {
  console.error("Release is not ready:");

  for (const problem of problems) {
    console.error(`- ${problem}`);
  }

  process.exitCode = 1;
} else {
  assert.equal(problems.length, 0);
  console.log("Release metadata verified.");
}
