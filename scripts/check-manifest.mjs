#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "packages/ui/src/components.manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const allowed = new Set(["stable", "beta", "experimental", "demo"]);
const bad = [];
if ((manifest.schemaVersion ?? 0) < 2) bad.push("schemaVersion must be >= 2");
const names = new Set();
for (const c of manifest.components ?? []) {
  if (!c.name || !c.file || !c.when) bad.push(`missing required field in ${JSON.stringify(c).slice(0, 80)}`);
  if (names.has(c.name)) bad.push(`duplicate: ${c.name}`);
  names.add(c.name);
}
for (const c of manifest.components ?? []) {
  const file = join(root, "packages/ui/src", c.file);
  if (!existsSync(file)) bad.push(`missing file: ${c.file} (${c.name})`);
  if (!allowed.has(c.status)) bad.push(`invalid status for ${c.name}: ${c.status}`);
  if (c.package !== "@belikh/jupiter-ui") bad.push(`invalid package for ${c.name}: ${c.package}`);
  if (typeof c.since !== "string" || !c.since) bad.push(`missing since for ${c.name}`);
  if (typeof c.a11y !== "string" || !c.a11y) bad.push(`missing a11y for ${c.name}`);
  if (!Array.isArray(c.tests)) bad.push(`tests must be array for ${c.name}`);
  for (const t of c.tests) {
    const tp = join(root, "packages/ui/src", t);
    if (!existsSync(tp) && !existsSync(join(root, t))) bad.push(`missing test for ${c.name}: ${t}`);
  }
  if (c.description !== undefined && typeof c.description !== "string") bad.push(`description must be string for ${c.name}`);
  if (c.import !== undefined && typeof c.import !== "string") bad.push(`import must be string for ${c.name}`);
  if (c.examples !== undefined && (!Array.isArray(c.examples) || c.examples.some((e) => typeof e !== "string"))) bad.push(`examples must be string[] for ${c.name}`);
  if (c.states !== undefined && (!Array.isArray(c.states) || c.states.some((s) => typeof s !== "string"))) bad.push(`states must be string[] for ${c.name}`);
  if (c.platforms !== undefined && (!Array.isArray(c.platforms) || c.platforms.some((s) => typeof s !== "string"))) bad.push(`platforms must be string[] for ${c.name}`);
  if (c.related !== undefined) {
    if (!Array.isArray(c.related) || c.related.some((r) => typeof r !== "string")) bad.push(`related must be string[] for ${c.name}`);
    else for (const r of c.related) if (!names.has(r)) bad.push(`related unknown for ${c.name}: ${r}`);
  }
  if (!Array.isArray(c.whenNotToUse) || c.whenNotToUse.some((s) => typeof s !== "string")) bad.push(`whenNotToUse must be string[] for ${c.name}`);
  if (!Array.isArray(c.composition) || c.composition.some((s) => typeof s !== "string")) bad.push(`composition must be string[] for ${c.name}`);
  if (!Array.isArray(c.a11yNotes) || c.a11yNotes.some((s) => typeof s !== "string")) bad.push(`a11yNotes must be string[] for ${c.name}`);
  if (!(c.migration === null || (typeof c.migration === "object" && !Array.isArray(c.migration)))) bad.push(`migration must be null|object for ${c.name}`);
  if (c.migration && typeof c.migration === "object") {
    const m = c.migration;
    if (m.from !== undefined && typeof m.from !== "string") bad.push(`migration.from must be string for ${c.name}`);
    if (m.note !== undefined && typeof m.note !== "string") bad.push(`migration.note must be string for ${c.name}`);
  }
  if (c.deprecation !== undefined && c.deprecation !== null) {
    const d = c.deprecation;
    if (typeof d !== "object" || Array.isArray(d)) bad.push(`deprecation must be null|object for ${c.name}`);
    else {
      if (d.since !== undefined && typeof d.since !== "string") bad.push(`deprecation.since must be string for ${c.name}`);
      if (d.reason !== undefined && typeof d.reason !== "string") bad.push(`deprecation.reason must be string for ${c.name}`);
      if (d.replacement !== undefined && typeof d.replacement !== "string") bad.push(`deprecation.replacement must be string for ${c.name}`);
    }
  }
}
if (bad.length) { console.error(`Manifest check failed:\n  ${bad.join("\n  ")}`); process.exit(1); }
console.log(`Manifest ok (${manifest.components.length} components).`);
