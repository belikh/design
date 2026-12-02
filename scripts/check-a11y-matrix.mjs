#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "packages/ui/src/components.manifest.json");
const a11yDocPath = join(root, "docs/accessibility.md");
const platformsDocPath = join(root, "docs/platforms.md");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const allowedA11y = new Set(["reviewed", "partial", "planned", "na"]);
const bad = [];
const warn = [];

function read(path) {
  if (!existsSync(path)) { bad.push(`missing file: ${path.replace(root + "/", "")}`); return ""; }
  return readFileSync(path, "utf8");
}

function parseTable(md, heading) {
  const idx = md.indexOf(heading);
  if (idx < 0) return null;
  const section = md.slice(idx + heading.length).split(/\n## /)[0];
  const lines = section.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("|"));
  if (lines.length < 2) return { heading, headers: [], rows: [] };
  const split = (line) => line.split("|").slice(1, -1).map((c) => c.trim());
  const headers = split(lines[0]).map((h) => h.toLowerCase());
  const rows = lines.slice(2).map(split).filter((r) => r.some(Boolean));
  return { heading, headers, rows };
}

const a11yMd = read(a11yDocPath);
const platformsMd = read(platformsDocPath);

// Manifest a11y metadata
const components = manifest.components ?? [];
for (const c of components) {
  if (typeof c.a11y !== "string" || !c.a11y) bad.push(`manifest: missing a11y for ${c.name}`);
  else if (!allowedA11y.has(c.a11y)) bad.push(`manifest: invalid a11y for ${c.name}: ${c.a11y}`);
  if (!c.status) bad.push(`manifest: missing status for ${c.name}`);
}
const byStatus = {};
const byA11y = {};
for (const c of components) {
  byStatus[c.status] = (byStatus[c.status] || 0) + 1;
  byA11y[c.a11y] = (byA11y[c.a11y] || 0) + 1;
}

// Accessibility doc matrix
const quality = parseTable(a11yMd, "## Quality matrix");
if (!quality) {
  bad.push("docs/accessibility.md: missing '## Quality matrix' section with markdown table");
} else {
  const requiredCols = ["component", "keyboard", "focus", "screen reader", "reduced motion", "evidence"];
  for (const col of requiredCols) {
    if (!quality.headers.some((h) => h.includes(col))) bad.push(`docs/accessibility.md: quality matrix missing column containing '${col}'`);
  }
  if (quality.rows.length < 3) bad.push("docs/accessibility.md: quality matrix must have at least 3 data rows");
  const statusCol = quality.headers.findIndex((h) => h.includes("evidence") || h.includes("status"));
  if (statusCol >= 0) {
    for (const [i, row] of quality.rows.entries()) {
      const cell = (row[statusCol] || "").toLowerCase();
      if (!cell) bad.push(`docs/accessibility.md: quality matrix row ${i + 1} missing evidence/status`);
      const absolute = /\bgreen\b|\bpass\b|100%|fully compliant/.test(cell);
      if (absolute && !/automated|manual|partial|limited|review/.test(cell)) warn.push(`docs/accessibility.md: row ${i + 1} evidence looks absolute; keep claims honest`);
    }
  }
}

// Platforms doc verification matrix
const platforms = parseTable(platformsMd, "## Current surfaces");
if (!platforms) {
  bad.push("docs/platforms.md: missing '## Current surfaces' section with markdown table");
} else {
  for (const col of ["surface", "evidence"]) {
    if (!platforms.headers.some((h) => h.includes(col))) bad.push(`docs/platforms.md: current surfaces table missing column containing '${col}'`);
  }
  if (platforms.rows.length < 3) bad.push("docs/platforms.md: current surfaces table must have at least 3 data rows");
}
if (!platformsMd.includes("## Verification levels")) bad.push("docs/platforms.md: missing '## Verification levels' section");

if (warn.length) console.warn(`A11y/quality warnings:\n  ${warn.join("\n  ")}`);
if (bad.length) { console.error(`A11y/quality matrix check failed:\n  ${bad.join("\n  ")}`); process.exit(1); }

console.log(`A11y/quality matrix ok.`);
console.log(`  manifest: ${components.length} components`);
console.log(`  status: ${Object.entries(byStatus).map(([k, v]) => `${k}=${v}`).join(", ")}`);
console.log(`  a11y: ${Object.entries(byA11y).map(([k, v]) => `${k}=${v}`).join(", ")}`);
console.log(`  quality matrix rows: ${quality.rows.length}`);
console.log(`  platform surface rows: ${platforms.rows.length}`);
