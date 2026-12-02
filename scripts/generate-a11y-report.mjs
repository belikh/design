#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "packages/ui/src/components.manifest.json");
const docPath = join(root, "docs/accessibility.md");
const start = "<!-- GENERATED:a11y-status:start -->";
const end = "<!-- GENERATED:a11y-status:end -->";

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const components = [...(manifest.components ?? [])].sort((a, b) => a.name.localeCompare(b.name));
const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ").trim();
const noteFor = (c) => esc(c.notes ?? c.a11yNote ?? c.note ?? "");
const testsFor = (c) => (Array.isArray(c.tests) && c.tests.length ? c.tests.map(esc).join(", ") : "—");

const headers = ["Component", "Status", "A11y", "Tests", "Notes"];
const rows = components.map((c) => {
  const base = [`\`${esc(c.name)}\``, esc(c.status), esc(c.a11y), testsFor(c), noteFor(c) || "—"];
  return `| ${base.join(" | ")} |`;
});

const counts = (key) => {
  const m = new Map();
  for (const c of components) m.set(c[key], (m.get(c[key]) || 0) + 1);
  return [...m.entries()].sort(([a], [b]) => String(a).localeCompare(String(b))).map(([k, v]) => `${k}=${v}`).join(", ");
};

const block = [
  start,
  "## Component a11y status",
  "",
  "Generated from `packages/ui/src/components.manifest.json` by `node scripts/generate-a11y-report.mjs`. Do not edit this section by hand.",
  "",
  `Summary: ${components.length} components. Status: ${counts("status")}. A11y: ${counts("a11y")}.`,
  "",
  `| ${headers.join(" | ")} |`,
  `| ${headers.map(() => "---").join(" | ")} |`,
  ...rows,
  "",
  "A11y levels: `reviewed` = reviewed against baseline, evidence still required for strong claims; `partial` = known gaps; `planned` = not yet reviewed; `na` = not applicable.",
  end,
].join("\n");

const check = process.argv.includes("--check");
const current = readFileSync(docPath, "utf8");
let doc = current;
if (doc.includes(start) && doc.includes(end)) {
  const before = doc.slice(0, doc.indexOf(start));
  const after = doc.slice(doc.indexOf(end) + end.length);
  doc = `${before}${block}${after}`;
} else {
  const anchor = "## Testing";
  const idx = doc.indexOf(anchor);
  if (idx >= 0) doc = `${doc.slice(0, idx)}${block}\n\n${doc.slice(idx)}`;
  else doc = `${doc.replace(/\s*$/, "")}\n\n${block}\n`;
}

if (check) {
  if (doc === current) {
    console.log(`A11y report up-to-date (${components.length} components).`);
    process.exit(0);
  }
  console.error("A11y report stale. Run: node scripts/generate-a11y-report.mjs");
  process.exit(1);
}

writeFileSync(docPath, doc);
console.log(`Generated component a11y status in docs/accessibility.md (${components.length} components).`);
