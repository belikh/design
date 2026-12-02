#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkgsDir = join(root, "packages");

const errors = [];
const warnings = [];

// Accepted asset wildcard export keys. Each must have a documented contract in docs/export-map.md.
// Prefer explicit exports; only large/generated/stable asset trees belong here.
const ACCEPTED_ASSET_WILDCARDS = new Set([
  "@belikh/jupiter-github::./graphics/*",
  "@belikh/jupiter-graphics::./svg/*",
]);

function readJson(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}

function pkgDirs() {
  return readdirSync(pkgsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => join(pkgsDir, d.name))
    .filter((d) => existsSync(join(d, "package.json")))
    .sort();
}

function collectTargets(value, out = []) {
  if (typeof value === "string") { out.push(value); return out; }
  if (Array.isArray(value)) { for (const v of value) collectTargets(v, out); return out; }
  if (value && typeof value === "object") { for (const v of Object.values(value)) collectTargets(v, out); }
  return out;
}

function hasWildcard(s) {
  return typeof s === "string" && s.includes("*");
}

function isStandardTypesVersionsContainer(key, value) {
  return key === "*" && value && typeof value === "object" && !Array.isArray(value);
}

for (const dir of pkgDirs()) {
  const pkgPath = join(dir, "package.json");
  const pkg = readJson(pkgPath);
  const name = pkg.name ?? relative(root, dir);
  if (pkg.private === true) continue; // public packages only

  const exportsField = pkg.exports;
  if (!exportsField || typeof exportsField !== "object" || Array.isArray(exportsField)) {
    warnings.push(`${name}: exports map missing or non-object; cannot audit wildcards`);
    continue;
  }

  for (const [key, value] of Object.entries(exportsField)) {
    const targets = collectTargets(value);
    const keyWildcard = hasWildcard(key);
    const targetWildcards = targets.filter(hasWildcard);

    if (key === "./*") {
      errors.push(`${name}: wildcard export key "./*" maps to ${JSON.stringify(value)} (remove; expose explicit subpaths)`);
      continue;
    }

    if (keyWildcard) {
      if (ACCEPTED_ASSET_WILDCARDS.has(`${name}::${key}`)) {
        // Documented asset contract; keep explicit where practical, allow large/stable trees.
      } else {
        warnings.push(`${name}: wildcard export key ${JSON.stringify(key)} -> ${JSON.stringify(value)} (document asset contract or make explicit)`);
      }
    }
    for (const t of targetWildcards) {
      if (!keyWildcard) {
        warnings.push(`${name}: export ${JSON.stringify(key)} has wildcard target ${JSON.stringify(t)} (document or make explicit)`);
      }
    }
  }

  const tv = pkg.typesVersions;
  if (tv && typeof tv === "object" && !Array.isArray(tv)) {
    for (const [k, v] of Object.entries(tv)) {
      if (isStandardTypesVersionsContainer(k, v)) {
        for (const [subKey, subVal] of Object.entries(v)) {
          const vals = Array.isArray(subVal) ? subVal : [subVal];
          if (subKey.includes("*") || vals.some(hasWildcard)) {
            warnings.push(`${name}: typesVersions["*"] contains wildcard ${JSON.stringify(subKey)} -> ${JSON.stringify(subVal)} (tighten with explicit subpath types)`);
          }
        }
        continue;
      }
      const vals = Array.isArray(v) ? v : (v && typeof v === "object" ? Object.values(v) : [v]);
      if (k.includes("*") || vals.some(hasWildcard)) {
        warnings.push(`${name}: typesVersions contains wildcard ${JSON.stringify(k)} -> ${JSON.stringify(v)} (tighten with explicit subpath types)`);
      }
    }
  }
}

if (warnings.length) {
  console.warn(`Export map warnings:\n  ${warnings.join("\n  ")}`);
}
if (errors.length) {
  console.error(`Export map check failed:\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log("Export map ok (no ./* wildcard exports in public packages; accepted asset wildcards documented).");
