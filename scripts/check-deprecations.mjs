#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "docs/deprecations.md");
const manifestPath = join(root, "packages/ui/src/components.manifest.json");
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

const md = read(docPath);
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : null;
if (!manifest) bad.push("missing manifest: packages/ui/src/components.manifest.json");

for (const heading of ["## Policy", "## Required fields", "## Timeline", "## Registry"]) {
  if (!md.includes(heading)) bad.push(`docs/deprecations.md: missing '${heading}' section`);
}

const requiredCols = ["id", "scope", "item", "reason", "since", "remove in", "replacement", "migration", "status"];
const registry = parseTable(md, "## Registry");
if (!registry) {
  bad.push("docs/deprecations.md: missing '## Registry' markdown table");
} else {
  for (const col of requiredCols) {
    if (!registry.headers.some((h) => h.includes(col))) bad.push(`docs/deprecations.md: registry table missing column containing '${col}'`);
  }
}

const allowedScope = new Set(["component", "token", "class", "export", "package", "platform", "other"]);
const allowedStatus = new Set(["active", "removed", "cancelled"]);
const idRe = /^DEP-\d{3,}$/;
const verRe = /^v\d+\.\d+\.\d+$/;
const majorRe = /^v\d+\.0\.0$/;

function cell(row, headers, name) {
  const i = headers.findIndex((h) => h.includes(name));
  return i >= 0 ? (row[i] || "").trim() : "";
}

const entries = [];
if (registry) {
  for (const [i, row] of registry.rows.entries()) {
    const id = cell(row, registry.headers, "id");
    const scope = cell(row, registry.headers, "scope").toLowerCase();
    const item = cell(row, registry.headers, "item");
    const reason = cell(row, registry.headers, "reason");
    const since = cell(row, registry.headers, "since");
    const removeIn = cell(row, registry.headers, "remove in");
    const replacement = cell(row, registry.headers, "replacement");
    const migration = cell(row, registry.headers, "migration");
    const status = cell(row, registry.headers, "status").toLowerCase();

    const isNone = id === "-" && /none/i.test(item + " " + reason);
    if (isNone) continue;

    const label = `docs/deprecations.md: registry row ${i + 1} (${id || "missing id"})`;
    if (!idRe.test(id)) bad.push(`${label}: ID must match DEP-NNN`);
    if (!allowedScope.has(scope)) bad.push(`${label}: invalid scope '${scope}'`);
    if (!item || item === "-") bad.push(`${label}: missing Item`);
    if (!reason || reason === "-") bad.push(`${label}: missing Reason`);
    if (!verRe.test(since)) bad.push(`${label}: Since must be vX.Y.Z`);
    if (!(majorRe.test(removeIn) || removeIn === "TBD")) bad.push(`${label}: Remove in must be vX.0.0 or TBD`);
    if (!replacement || replacement === "-") bad.push(`${label}: missing Replacement`);
    if (!migration || migration === "-") bad.push(`${label}: missing Migration`);
    if (!allowedStatus.has(status)) bad.push(`${label}: invalid Status '${status}'`);

    if (removeIn === "TBD" && !/track|issue|todo|planned|tbd/i.test(migration)) {
      bad.push(`${label}: TBD Remove in requires tracking note in Migration`);
    }
    if (status === "active" && replacement.toLowerCase() === "none" && !/no supported|no equivalent|consequence|remove/i.test(migration)) {
      warn.push(`${label}: Replacement is none; Migration should explain consequence`);
    }
    entries.push({ id, scope, item, reason, since, removeIn, replacement, migration, status });
  }
}

const ids = new Set();
for (const e of entries) {
  if (ids.has(e.id)) bad.push(`docs/deprecations.md: duplicate ID ${e.id}`);
  ids.add(e.id);
}

// Manifest deprecation entries must be represented.
const manifestDeps = [];
if (manifest) {
  for (const c of manifest.components ?? []) {
    const d = c.deprecation;
    if (d && typeof d === "object" && !Array.isArray(d)) {
      manifestDeps.push({ name: c.name, deprecation: d });
      const expected = `@belikh/jupiter-ui/${c.name}`;
      const found = entries.some((e) => e.scope === "component" && (e.item === expected || e.item === c.name || e.item.includes(`/${c.name}`) || e.item.includes(c.name)));
      if (!found) bad.push(`manifest deprecation not represented in docs/deprecations.md: ${c.name} (${expected})`);
      if (d.since !== undefined && typeof d.since !== "string") bad.push(`manifest deprecation.since must be string for ${c.name}`);
      if (d.reason !== undefined && typeof d.reason !== "string") bad.push(`manifest deprecation.reason must be string for ${c.name}`);
      if (d.replacement !== undefined && typeof d.replacement !== "string") bad.push(`manifest deprecation.replacement must be string for ${c.name}`);
    }
  }
}

// Active registry component entries should have manifest deprecation object.
for (const e of entries.filter((e) => e.scope === "component" && e.status === "active")) {
  const name = e.item.split("/").pop();
  const comp = (manifest?.components ?? []).find((c) => c.name === name);
  if (!comp) bad.push(`docs/deprecations.md: active component deprecation references unknown manifest component: ${e.item}`);
  else if (!(comp.deprecation && typeof comp.deprecation === "object" && !Array.isArray(comp.deprecation))) {
    bad.push(`docs/deprecations.md: active component ${e.item} missing manifest deprecation object`);
  }
}

if (warn.length) console.warn(`Deprecation warnings:\n  ${warn.join("\n  ")}`);
if (bad.length) {
  console.error(`Deprecation check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}

console.log(`Deprecation check ok (${entries.length} registry entries, ${manifestDeps.length} manifest deprecations).`);
