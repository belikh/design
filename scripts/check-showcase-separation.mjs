#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "docs/showcase-separation.md");
const bad = [];
const notes = [];

if (!existsSync(docPath)) {
  bad.push("missing docs/showcase-separation.md");
} else {
  const doc = readFileSync(docPath, "utf8");
  const required = [
    "## Current state",
    "## Target state",
    "## Phased migration",
    "## Acceptance criteria",
    "## Blockers",
  ];
  for (const section of required) {
    if (!doc.includes(section)) bad.push(`missing required section: ${section}`);
  }
  if (!/v2\.md/.test(doc) || !/§16/.test(doc)) bad.push("doc must reference v2.md §16");
  if (!/§22/.test(doc)) bad.push("doc must reference v2.md §22");
}

const adminPkg = join(root, "apps/admin/package.json");
const adminDir = join(root, "apps/admin");
if (existsSync(adminPkg) || existsSync(adminDir)) {
  notes.push("in-repo showcase present: apps/admin");
} else {
  notes.push("in-repo showcase not present: apps/admin");
}

const consumerPkg = join(root, "examples/consumer/package.json");
if (existsSync(consumerPkg)) notes.push("minimal in-repo consumer fixture present: examples/consumer");
else bad.push("missing minimal in-repo consumer fixture: examples/consumer/package.json");

for (const note of notes) console.log(`Note: ${note}`);
if (bad.length) {
  console.error(`Showcase separation check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
console.log("Showcase separation check ok.");
