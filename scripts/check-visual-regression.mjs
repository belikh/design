#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "docs/visual-regression.md");
const manifestPath = join(root, "visual-regression/manifest.json");
const harnessPath = join(root, "scripts/visual-regression-harness.mjs");
const vrReadmePath = join(root, "visual-regression/README.md");
const bad = [];
const warn = [];

for (const [p, label] of [[docPath, "docs/visual-regression.md"], [manifestPath, "visual-regression/manifest.json"], [harnessPath, "scripts/visual-regression-harness.mjs"], [vrReadmePath, "visual-regression/README.md"]]) {
  if (!existsSync(p)) bad.push(`missing ${label}`);
}
if (bad.length) {
  console.error(`Visual regression check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
const md = readFileSync(docPath, "utf8");
const norm = md.toLowerCase();
let manifest;
try {
  manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
} catch (e) {
  console.error(`Visual regression check failed:\n  invalid visual-regression/manifest.json: ${String(e.message ?? e)}`);
  process.exit(1);
}

const requiredSections = [
  "## Current status",
  "## Scope",
  "## Required stable component states",
  "## Tooling options",
  "## Baseline policy",
  "## Gaps",
];
for (const s of requiredSections) {
  if (!md.includes(s)) bad.push(`missing required section: ${s}`);
}

function parseTable(heading) {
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

function hasCols(table, cols, label) {
  if (!table) { bad.push(`missing table under ${label}`); return; }
  for (const col of cols) {
    if (!table.headers.some((h) => h.includes(col))) bad.push(`${label}: missing column containing '${col}'`);
  }
  if (table.rows.length < 3) bad.push(`${label}: must have at least 3 data rows`);
}

const current = parseTable("## Current status");
hasCols(current, ["status", "evidence"], "## Current status");
if (current) {
  const statusText = current.rows.map((r) => r.join(" ").toLowerCase()).join("\n");
  if (!/not implemented|partial|missing/.test(statusText)) bad.push("## Current status: must honestly report not-implemented/partial/missing state");
  if (/fully implemented|complete\b|all baselines present/.test(statusText)) bad.push("## Current status: cannot claim complete visual regression coverage");
}

const required = parseTable("## Required stable component states");
hasCols(required, ["surface", "required states"], "## Required stable component states");
if (required) {
  const blob = required.rows.map((r) => r.join(" ").toLowerCase()).join("\n");
  for (const needle of ["table", "form", "dialog", "chart", "empty"]) {
    if (!blob.includes(needle)) warn.push(`## Required stable component states: consider covering '${needle}' explicitly`);
  }
}

const tooling = parseTable("## Tooling options");
hasCols(tooling, ["option", "fit"], "## Tooling options");

const policy = md.includes("## Baseline policy") ? md.slice(md.indexOf("## Baseline policy")).split(/\n## /)[0].toLowerCase() : "";
for (const needle of ["no fake baselines", "human review", "deterministic"]) {
  if (!policy.includes(needle)) bad.push(`## Baseline policy: missing '${needle}'`);
}

if (!Number.isInteger(manifest.schemaVersion) || manifest.schemaVersion < 1) bad.push("visual-regression/manifest.json: schemaVersion must be integer >= 1");
if (manifest.baselinePolicy?.noFakeBaselines !== true) bad.push("visual-regression/manifest.json: baselinePolicy.noFakeBaselines must be true");
if (!Array.isArray(manifest.cases) || manifest.cases.length < 3) bad.push("visual-regression/manifest.json: cases must have at least 3 entries");
const caseIds = new Set();
for (const c of manifest.cases ?? []) {
  if (!c.id || typeof c.id !== "string") bad.push("visual-regression/manifest.json: case missing id");
  if (caseIds.has(c.id)) bad.push(`visual-regression/manifest.json: duplicate case id ${c.id}`);
  caseIds.add(c.id);
  for (const f of ["surface", "package", "maturity", "scope", "fixture", "status", "priority"]) {
    if (!c[f] || typeof c[f] !== "string") bad.push(`visual-regression/manifest.json: ${c.id ?? "<unknown>"} missing ${f}`);
  }
  if (!Array.isArray(c.states) || c.states.length === 0) bad.push(`visual-regression/manifest.json: ${c.id} missing states`);
  if (!Array.isArray(c.variants) || c.variants.length === 0) bad.push(`visual-regression/manifest.json: ${c.id} missing variants`);
  if (!["not-captured", "auto-captured", "baseline", "needs-review"].includes(c.status)) bad.push(`visual-regression/manifest.json: ${c.id} invalid status ${c.status}`);
  if (!["package", "demo"].includes(c.scope)) bad.push(`visual-regression/manifest.json: ${c.id} invalid scope ${c.scope}`);
}
const p0 = (manifest.cases ?? []).filter((c) => c.priority === "P0");
if (p0.length < 5) bad.push("visual-regression/manifest.json: expected at least 5 P0 cases");

for (const needle of ["node scripts/check-visual-regression.mjs", "node scripts/visual-regression-harness.mjs", "visual-regression/manifest.json"]) {
  if (!md.includes(needle)) bad.push(`docs/visual-regression.md: missing reference '${needle}'`);
}
if (!md.includes("--dry-run")) warn.push("docs/visual-regression.md: consider documenting --dry-run");
if (!norm.includes("not-captured") && !norm.includes("not captured")) bad.push("docs/visual-regression.md: must document not-captured status honestly");

if (!norm.includes("not a focused stable-package visual regression suite") && !norm.includes("not implemented")) {
  bad.push("document must state current visual regression baseline/suite is not implemented or not sufficient");
}
if (/stable package baselines are complete|ci visual regression passes/.test(norm)) {
  bad.push("document makes unsupported visual baseline claim");
}
if (!md.includes("v2 §14") && !norm.includes("v2")) bad.push("document must reference v2 scope/gap");

if (warn.length) console.warn(`Visual regression warnings:\n  ${warn.join("\n  ")}`);
if (bad.length) {
  console.error(`Visual regression check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}

const reviewed = (manifest.cases ?? []).filter((c) => c.status === "baseline").length;
const autoCaptured = (manifest.cases ?? []).filter((c) => c.status === "auto-captured").length;
const notCaptured = (manifest.cases ?? []).filter((c) => c.status === "not-captured").length;
console.log("Visual regression scaffold ok.");
console.log(`  required sections: ${requiredSections.length}`);
console.log(`  current status rows: ${current?.rows.length ?? 0}`);
console.log(`  required surface rows: ${required?.rows.length ?? 0}`);
console.log(`  tooling option rows: ${tooling?.rows.length ?? 0}`);
console.log(`  manifest cases: ${(manifest.cases ?? []).length} (P0=${p0.length}, reviewed=${reviewed}, auto-captured=${autoCaptured}, not-captured=${notCaptured})`);
console.log(`  harness: ${relative(root, harnessPath)}`);
