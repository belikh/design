#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const writeMode = process.argv.includes("--write");
const snapshotPath = join(root, "scripts/public-api.snapshot.json");

const REQUIRED_DOCS = [
  "docs/releases.md",
  "docs/support.md",
  "docs/contributing.md",
  "docs/consuming.md",
  "docs/tokens.md",
  "docs/components.md",
  "docs/accessibility.md",
  "docs/platforms.md",
  "docs/migration.md",
  "docs/adapters.md",
  "docs/extensions.md",
];

const bad = [];
const warn = [];

function readJson(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, sortKeys(value[k])]));
  }
  return value;
}

function collectExportTargets(value, out = []) {
  if (typeof value === "string") { out.push(value); return out; }
  if (Array.isArray(value)) { for (const v of value) collectExportTargets(v, out); return out; }
  if (value && typeof value === "object") { for (const v of Object.values(value)) collectExportTargets(v, out); }
  return out;
}

function exportTargetExists(pkgDir, target) {
  if (!target.startsWith("./")) return true;
  if (target.includes("*")) {
    const base = target.split("*")[0].replace(/\/$/, "");
    const p = join(pkgDir, base);
    return existsSync(p);
  }
  return existsSync(join(pkgDir, target));
}

function pkgDirs() {
  const dir = join(root, "packages");
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => join(dir, d.name))
    .filter((d) => existsSync(join(d, "package.json")))
    .sort();
}

// Required docs
for (const d of REQUIRED_DOCS) {
  if (!existsSync(join(root, d))) bad.push(`missing required doc: ${d}`);
}

// Manifest schema
const manifestPath = join(root, "packages/ui/src/components.manifest.json");
if (!existsSync(manifestPath)) {
  bad.push("missing manifest: packages/ui/src/components.manifest.json");
} else {
  const manifest = readJson(manifestPath);
  if ((manifest.schemaVersion ?? 0) < 2) bad.push(`manifest schemaVersion must be >= 2, got ${manifest.schemaVersion}`);
  if (!Array.isArray(manifest.components)) bad.push("manifest components must be array");
}

// Package exports + snapshot
const packages = {};
for (const dir of pkgDirs()) {
  const pkg = readJson(join(dir, "package.json"));
  const name = pkg.name;
  if (!name) { bad.push(`missing package name: ${relative(root, dir)}`); continue; }
  if (!pkg.exports || typeof pkg.exports !== "object" || Array.isArray(pkg.exports)) {
    bad.push(`package export map missing/invalid: ${name}`);
  } else {
    const targets = collectExportTargets(pkg.exports);
    if (targets.length === 0) bad.push(`package export map has no targets: ${name}`);
    for (const t of targets) {
      if (typeof t !== "string") continue;
      if (!t.startsWith("./")) continue;
      if (!exportTargetExists(dir, t)) {
        const rel = relative(root, join(dir, t.replace(/\*.*$/, ""))) || t;
        // dist targets may be absent before build; warn rather than fail hard
        if (t.includes("/dist/") || t.startsWith("./dist")) warn.push(`export target missing (build?): ${name} -> ${t}`);
        else if (name === "@belikh/jupiter-fonts" && (t === "./fonts.css" || t.startsWith("./files/"))) warn.push(`export target missing (packed at release?): ${name} -> ${t}`);
        else bad.push(`export target missing: ${name} -> ${t}`);
      }
    }
  }
  packages[name] = {
    exports: sortKeys(pkg.exports ?? null),
  };
}

const snapshot = sortKeys({
  schemaVersion: 1,
  packages: sortKeys(packages),
});

if (writeMode) {
  writeFileSync(snapshotPath, JSON.stringify(snapshot, null, 2) + "\n");
  console.log(`Public API snapshot written: ${relative(root, snapshotPath)}`);
} else if (!existsSync(snapshotPath)) {
  bad.push(`missing snapshot: ${relative(root, snapshotPath)} (run: node scripts/check-public-api.mjs --write)`);
} else {
  const current = JSON.stringify(snapshot);
  const existing = JSON.stringify(sortKeys(readJson(snapshotPath)));
  if (current !== existing) {
    bad.push("public API snapshot mismatch; review exports and run: node scripts/check-public-api.mjs --write");
    const oldPkgs = readJson(snapshotPath).packages ?? {};
    for (const name of Object.keys(snapshot.packages)) {
      if (JSON.stringify(oldPkgs[name]) !== JSON.stringify(snapshot.packages[name])) bad.push(`  changed: ${name}`);
    }
    for (const name of Object.keys(oldPkgs)) {
      if (!(name in snapshot.packages)) bad.push(`  removed: ${name}`);
    }
  }
}

if (warn.length) console.warn(`Public API warnings:\n  ${warn.join("\n  ")}`);
if (bad.length) { console.error(`Public API check failed:\n  ${bad.join("\n  ")}`); process.exit(1); }
console.log(`Public API ok (${Object.keys(packages).length} packages, ${REQUIRED_DOCS.length} required docs).`);
