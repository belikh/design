#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "packages/ui/src/components.manifest.json");
const docPath = join(root, "docs/components.md");
const start = "<!-- GENERATED:components-catalog:start -->";
const end = "<!-- GENERATED:components-catalog:end -->";

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const components = manifest.components ?? [];

const esc = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ").replace(/\r/g, "").trim();
const list = (v) => (Array.isArray(v) && v.length ? v.map((x) => esc(x)).join("<br>") : "—");
const inlineList = (v) => (Array.isArray(v) && v.length ? v.map((x) => esc(x)).join(", ") : "—");
const testsCell = (v) => {
  const n = Array.isArray(v) ? v.length : 0;
  if (!n) return "0";
  return `${n}: ${v.map((x) => esc(x)).join(", ")}`;
};

const headers = ["Name", "Status", "Package", "A11y", "Platforms", "Tests", "When", "When not to use", "Composition", "Related"];
const rows = components.map((c) => {
  const cells = [
    `\`${esc(c.name)}\``,
    esc(c.status),
    esc(c.package),
    esc(c.a11y),
    inlineList(c.platforms),
    testsCell(c.tests),
    esc(c.when),
    list(c.whenNotToUse),
    list(c.composition),
    inlineList(c.related),
  ];
  return `| ${cells.join(" | ")} |`;
});

const counts = (key) => {
  const m = new Map();
  for (const c of components) m.set(c[key] ?? "unknown", (m.get(c[key] ?? "unknown") || 0) + 1);
  return [...m.entries()].sort(([a], [b]) => String(a).localeCompare(String(b))).map(([k, v]) => `${k}=${v}`).join(", ");
};

const block = [
  start,
  "## Generated component catalog",
  "",
  "Generated from `packages/ui/src/components.manifest.json` by `node scripts/generate-components-doc.mjs`. Do not edit this section by hand.",
  "",
  `Summary: ${components.length} components. Status: ${counts("status")}. A11y: ${counts("a11y")}.`,
  "",
  `| ${headers.join(" | ")} |`,
  `| ${headers.map(() => "---").join(" | ")} |`,
  ...rows,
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
  doc = `${doc.replace(/\s*$/, "")}\n\n${block}\n`;
}

if (check) {
  if (doc === current) {
    console.log(`Components doc up-to-date (${components.length} components).`);
    process.exit(0);
  }
  console.error("Components doc stale. Run: node scripts/generate-components-doc.mjs");
  process.exit(1);
}

writeFileSync(docPath, doc);
console.log(`Generated component catalog in docs/components.md (${components.length} components).`);
