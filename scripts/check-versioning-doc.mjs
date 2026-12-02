#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "docs/versioning.md");
const snapshotScriptPath = join(root, "scripts/snapshot-docs.mjs");
const bad = [];

if (!existsSync(docPath)) {
  console.error("Versioning doc check failed:\n  missing: docs/versioning.md");
  process.exit(1);
}

const doc = readFileSync(docPath, "utf8");

const requiredHeadings = [
  "# Documentation versioning",
  "## Purpose",
  "## Current state",
  "## Current implementation status",
  "## Target",
  "## Versioning model",
  "## Snapshot layout",
  "## Commands",
  "## Migration and deprecation linkage",
  "## Release workflow",
  "## Consumer and agent behaviour",
  "## Gaps",
  "## References",
];

for (const h of requiredHeadings) {
  if (!doc.includes(h)) bad.push(`missing heading: ${h}`);
}

const requiredPatterns = [
  { label: "current state unversioned", re: /unversioned/i },
  { label: "latest on main", re: /latest[^\n]*main|main[^\n]*latest|see latest `main`/i },
  { label: "target versioned snapshots per major/minor", re: /versioned snapshots per major and minor release line|per major and minor/i },
  { label: "migration linkage", re: /migration/i },
  { label: "deprecation linkage", re: /deprecation/i },
  { label: "releases.md reference", re: /releases\.md/ },
  { label: "migration.md reference", re: /migration\.md/ },
  { label: "CHANGELOG.md reference", re: /CHANGELOG\.md/ },
  { label: "honest not-yet-published state", re: /not yet published|do not claim snapshots that do not exist/i },
  { label: "v2.md reference", re: /v2\.md/ },
  { label: "snapshot script reference", re: /scripts\/snapshot-docs\.mjs/ },
  { label: "snapshot manifest reference", re: /snapshot\.json/ },
  { label: "dry-run command", re: /--dry-run/ },
  { label: "version command", re: /--version vX\.Y|--version v2\.1/ },
  { label: "current implementation status table/section content", re: /Snapshot script\s*\|\s*done \(local\)|Local snapshot script exists/i },
];

for (const { label, re } of requiredPatterns) {
  if (!re.test(doc)) bad.push(`missing required content: ${label}`);
}

for (const ref of ["docs/releases.md", "docs/migration.md", "CHANGELOG.md", "v2.md", "scripts/snapshot-docs.mjs"]) {
  const p = join(root, ref);
  if (!existsSync(p)) bad.push(`missing referenced file: ${ref}`);
}

if (!existsSync(snapshotScriptPath)) {
  bad.push("missing snapshot script: scripts/snapshot-docs.mjs");
} else {
  const script = readFileSync(snapshotScriptPath, "utf8");
  const scriptPatterns = [
    { label: "script supports --version", re: /--version/ },
    { label: "script supports --dry-run", re: /--dry-run/ },
    { label: "script writes snapshot manifest", re: /snapshot\.json/ },
    { label: "script includes source_ref in manifest", re: /source_ref/ },
    { label: "script includes package_versions in manifest", re: /package_versions/ },
    { label: "script avoids fake publish claim", re: /No publish|No fake publish|no network publish/i },
  ];
  for (const { label, re } of scriptPatterns) {
    if (!re.test(script)) bad.push(`snapshot script missing required behavior: ${label}`);
  }
}

if (bad.length) {
  console.error(`Versioning doc check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}

console.log("Versioning doc ok.");