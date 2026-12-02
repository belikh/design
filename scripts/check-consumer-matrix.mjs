#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "docs/consumers.md");
const bad = [];
const warn = [];

if (!existsSync(docPath)) {
  console.error("Consumer matrix check failed:\n  missing docs/consumers.md");
  process.exit(1);
}

const doc = readFileSync(docPath, "utf8");
const lower = doc.toLowerCase();

const requiredSections = [
  "# Consumer and framework matrix",
  "## Scope",
  "## Matrix",
  "## Required checks per supported consumer",
  "## Known packages",
  "## Gaps and next steps",
];
for (const section of requiredSections) {
  if (!lower.includes(section.toLowerCase())) bad.push(`missing section: ${section}`);
}

const requiredColumns = ["Consumer", "Status", "Evidence", "Gaps"];
const tableLine = doc
  .split(/\r?\n/)
  .find((line) => line.includes("|") && requiredColumns.every((col) => line.toLowerCase().includes(col.toLowerCase())));
if (!tableLine) {
  bad.push(`missing matrix table header with columns: ${requiredColumns.join(", ")}`);
} else {
  const cols = tableLine.split("|").map((c) => c.trim()).filter(Boolean).map((c) => c.toLowerCase());
  for (const col of requiredColumns) {
    if (!cols.includes(col.toLowerCase())) bad.push(`missing matrix column: ${col}`);
  }
}

const requiredRows = [
  "React + Vite",
  "Next.js (client)",
  "Astro / SSR",
  "Plain HTML / CSS",
  "Node / SSR import sanity",
];
for (const row of requiredRows) {
  if (!doc.includes(row)) bad.push(`missing matrix row: ${row}`);
}

const allowedStatuses = new Set(["supported", "partial", "unsupported", "unknown", "blocked"]);
for (const row of requiredRows) {
  const line = doc.split(/\r?\n/).find((l) => l.includes(row) && l.includes("|"));
  if (!line) continue;
  const cells = line.split("|").map((c) => c.trim()).filter(Boolean);
  // Expected: Consumer | Status | Evidence | Gaps
  const status = (cells[1] || "").toLowerCase();
  if (!allowedStatuses.has(status)) bad.push(`invalid status for ${row}: ${cells[1] || "<missing>"}`);
  if (status === "supported") {
    const evidence = (cells[2] || "").toLowerCase();
    if (!evidence || evidence === "tbd" || evidence === "none") bad.push(`supported row lacks evidence: ${row}`);
  }
}

function pkgNames() {
  const dir = join(root, "packages");
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => join(dir, d.name, "package.json"))
    .filter((p) => existsSync(p))
    .map((p) => JSON.parse(readFileSync(p, "utf8")).name)
    .filter(Boolean)
    .sort();
}

const known = pkgNames();
for (const name of known) {
  if (!doc.includes(name)) bad.push(`missing known package reference: ${name}`);
}

if (!doc.includes("v2.md")) warn.push("doc does not reference v2.md");
if (!doc.includes("§12") && !doc.toLowerCase().includes("section 12")) warn.push("doc does not reference §12");
if (!doc.includes("§19") && !doc.toLowerCase().includes("section 19")) warn.push("doc does not reference §19");

for (const w of warn) console.warn(`WARN: ${w}`);
if (bad.length) {
  console.error(`Consumer matrix check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
console.log(`Consumer matrix ok (${requiredRows.length} rows, ${known.length} known packages).`);
