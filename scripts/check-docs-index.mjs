#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readmePath = join(root, "docs/README.md");
const failures = [];
const warnings = [];

if (!existsSync(readmePath)) {
  console.error("Docs index check failed:\n  missing docs/README.md");
  process.exit(1);
}

const readme = readFileSync(readmePath, "utf8");
const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
const links = [];
for (const m of readme.matchAll(linkRe)) {
  const raw = m[1].trim();
  if (!raw || raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("mailto:") || raw.startsWith("#")) continue;
  const clean = raw.split("#")[0].split("?")[0];
  if (!clean) continue;
  links.push(clean);
}

const resolvedLinks = new Set(links.map((l) => resolve(root, "docs", l)));

for (const l of links) {
  const target = resolve(root, "docs", l);
  if (!existsSync(target)) failures.push(`broken link in docs/README.md: ${l}`);
}

// v2 §17 documentation architecture: expected docs and their repo-root-relative paths.
const expected = [
  { path: "README.rst", label: "product positioning and quick links" },
  { path: "START.md", label: "fastest supported route to a working app" },
  { path: "docs/support.md", label: "support, browser and licensing policy" },
  { path: "docs/consuming.md", label: "package use and update behavior" },
  { path: "docs/tokens.md", label: "token model and naming" },
  { path: "docs/components.md", label: "component adoption and composition" },
  { path: "docs/recipes.md", label: "stable page patterns" },
  { path: "docs/extensions.md", label: "approved customization" },
  { path: "docs/migration.md", label: "local-to-upstream and breaking-change migration" },
  { path: "docs/adapters.md", label: "data and platform adapters" },
  { path: "docs/accessibility.md", label: "quality rules and supported behavior" },
  { path: "docs/platforms.md", label: "platform targets and verification levels" },
  { path: "docs/releases.md", label: "version and release policy" },
  { path: "docs/contributing.md", label: "tests, contribution and promotion rules" },
  { path: "AGENTS.md", label: "repository instructions for agents" },
  { path: "SKILL.md", label: "installable package-level agent skill" },
];

const readmeRefs = new Set();
for (const l of links) {
  const abs = resolve(root, "docs", l);
  const relFromRoot = abs.startsWith(root + "/") ? abs.slice(root.length + 1) : null;
  if (relFromRoot) readmeRefs.add(relFromRoot);
}
// Also catch plain-text references like ../START.md written as code, not links.
for (const e of expected) {
  const base = e.path.split("/").pop();
  if (readme.includes(e.path) || readme.includes(`../${base}`) || readme.includes(`./${base}`) || readme.includes(base)) {
    readmeRefs.add(e.path);
  }
}

const missingExpected = [];
for (const e of expected) {
  const abs = join(root, e.path);
  const exists = existsSync(abs);
  if (!exists) {
    missingExpected.push(e.path);
    warnings.push(`missing expected v2 §17 doc: ${e.path} (${e.label})`);
    continue;
  }
  if (!readmeRefs.has(e.path)) failures.push(`docs/README.md missing reference to existing v2 doc: ${e.path}`);
}

if (missingExpected.length) {
  warnings.push(`v2 §17 gaps: ${missingExpected.join(", ")}. Keep honest until added.`);
}

if (warnings.length) console.warn(`Docs index warnings:\n  ${warnings.join("\n  ")}`);
if (failures.length) {
  console.error(`Docs index check failed:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log(`Docs index ok (${expected.length - missingExpected.length}/${expected.length} v2 §17 docs present, ${missingExpected.length} gaps).`);
