#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "docs/compat-aliases.md");
const uiPkgPath = join(root, "packages/ui/package.json");
const bad = [];
const warn = [];

function read(path) {
  if (!existsSync(path)) {
    bad.push(`missing file: ${path.replace(root + "/", "")}`);
    return "";
  }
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

function cell(row, headers, name) {
  const i = headers.findIndex((h) => h.includes(name));
  return i >= 0 ? (row[i] || "").trim() : "";
}

function uncode(s) {
  return s.replace(/^`+|`+$/g, "").trim();
}

const md = read(docPath);
const uiPkg = existsSync(uiPkgPath) ? JSON.parse(readFileSync(uiPkgPath, "utf8")) : null;
if (!uiPkg) bad.push("missing package: packages/ui/package.json");

for (const heading of ["## Policy", "## Timeline", "## Canonical paths", "## Inventory", "## Verification"]) {
  if (!md.includes(heading)) bad.push(`docs/compat-aliases.md: missing '${heading}' section`);
}

const requiredCols = ["alias", "canonical", "kind", "status", "since", "remove in", "migration"];
const inventory = parseTable(md, "## Inventory");
if (!inventory) {
  bad.push("docs/compat-aliases.md: missing '## Inventory' markdown table");
} else {
  for (const col of requiredCols) {
    if (!inventory.headers.some((h) => h.includes(col))) bad.push(`docs/compat-aliases.md: inventory table missing column containing '${col}'`);
  }
}

const allowedKind = new Set(["extensioned", "capitalized", "legacy-name"]);
const allowedStatus = new Set(["compat", "deprecated", "removed"]);
const verRe = /^v\d+\.\d+\.\d+$/;
const majorRe = /^v\d+\.0\.0$/;
const aliasRe = /^\.\/[A-Za-z0-9][A-Za-z0-9._/-]*$/;

const entries = [];
if (inventory) {
  for (const [i, row] of inventory.rows.entries()) {
    const alias = uncode(cell(row, inventory.headers, "alias"));
    const canonical = uncode(cell(row, inventory.headers, "canonical"));
    const kind = cell(row, inventory.headers, "kind").toLowerCase();
    const status = cell(row, inventory.headers, "status").toLowerCase();
    const since = cell(row, inventory.headers, "since");
    const removeIn = cell(row, inventory.headers, "remove in");
    const migration = cell(row, inventory.headers, "migration");
    const label = `docs/compat-aliases.md: inventory row ${i + 1} (${alias || "missing alias"})`;

    if (!aliasRe.test(alias)) bad.push(`${label}: alias must be a ./subpath`);
    if (!aliasRe.test(canonical)) bad.push(`${label}: canonical must be a ./subpath`);
    if (!allowedKind.has(kind)) bad.push(`${label}: invalid kind '${kind}'`);
    if (!allowedStatus.has(status)) bad.push(`${label}: invalid status '${status}'`);
    if (!verRe.test(since)) bad.push(`${label}: Since must be vX.Y.Z`);
    if (!(majorRe.test(removeIn) || removeIn === "TBD")) bad.push(`${label}: Remove in must be vX.0.0 or TBD`);
    if (!migration || migration === "-") bad.push(`${label}: missing Migration`);

    if (removeIn === "TBD" && status === "deprecated") {
      bad.push(`${label}: deprecated alias requires vX.0.0 Remove in`);
    }
    if (status === "compat" && majorRe.test(removeIn)) {
      // allowed: planned major removal window, but not formally deprecated yet.
    }
    if (status === "removed") {
      warn.push(`${label}: removed alias still listed; keep for history only if intentional`);
    }
    entries.push({ alias, canonical, kind, status, since, removeIn, migration });
  }
}

const seen = new Set();
for (const e of entries) {
  if (seen.has(e.alias)) bad.push(`docs/compat-aliases.md: duplicate alias ${e.alias}`);
  seen.add(e.alias);
}

function score(x) {
  const ext = /\.(ts|tsx)$/.test(x) ? 2 : 0;
  const jsoncss = /\.(css|json)$/.test(x) ? 1 : 0;
  const cap = /^\.\/[A-Z]/.test(x) ? 1 : 0;
  return ext + jsoncss + cap;
}

function bestCanonical(exports, k) {
  const target = exports[k];
  const cands = Object.keys(exports).filter((x) => exports[x] === target)
    .sort((a, b) => score(a) - score(b) || a.length - b.length || a.localeCompare(b));
  return cands[0];
}

const exports = uiPkg?.exports ?? {};
const known = new Map();
for (const k of Object.keys(exports)) {
  const best = bestCanonical(exports, k);
  if (best === k) continue;
  if (/\.(ts|tsx)$/.test(k)) { known.set(k, { canonical: best, kind: "extensioned" }); continue; }
  if (/^\.\/[A-Z]/.test(k) && !/\.(css|json)$/.test(k)) { known.set(k, { canonical: best, kind: "capitalized" }); continue; }
}

for (const [alias, info] of known.entries()) {
  const row = entries.find((e) => e.alias === alias);
  if (!row) {
    bad.push(`missing inventory row for compat alias: ${alias} -> ${info.canonical} (${info.kind})`);
    continue;
  }
  if (row.kind !== info.kind) bad.push(`kind mismatch for ${alias}: doc=${row.kind} expected=${info.kind}`);
  if (row.canonical !== info.canonical) bad.push(`canonical mismatch for ${alias}: doc=${row.canonical} expected=${info.canonical}`);
  if (!(alias in exports)) bad.push(`inventory alias not exported: ${alias}`);
  if (!(row.canonical in exports)) bad.push(`inventory canonical not exported for ${alias}: ${row.canonical}`);
  if (exports[alias] !== exports[row.canonical]) bad.push(`target mismatch for ${alias}: alias and canonical map to different exports`);
}

for (const row of entries) {
  if (!known.has(row.alias)) {
    if (!(row.alias in exports)) bad.push(`inventory row has unknown alias not in exports: ${row.alias}`);
    else bad.push(`inventory row not classified as known compat alias by check rules: ${row.alias}`);
  }
  if (row.alias in exports && row.canonical in exports && exports[row.alias] !== exports[row.canonical]) {
    bad.push(`inventory mapping mismatch for ${row.alias}: ${exports[row.alias]} vs ${exports[row.canonical]}`);
  }
}

// Policy sanity checks
if (!/no compat alias is removed in a minor or patch release/i.test(md)) {
  bad.push("docs/compat-aliases.md: policy must state no minor/patch removal");
}
if (!/major release/i.test(md)) {
  bad.push("docs/compat-aliases.md: policy must require major release for removal");
}
if (!/docs\/deprecations\.md/.test(md)) {
  bad.push("docs/compat-aliases.md: policy must reference docs/deprecations.md");
}

if (warn.length) console.warn(`Compat alias warnings:\n  ${warn.join("\n  ")}`);
if (bad.length) {
  console.error(`Compat alias check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}

console.log(`Compat alias check ok (${entries.length} inventory entries, ${known.size} known aliases).`);
