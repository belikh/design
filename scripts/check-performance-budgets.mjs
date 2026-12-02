#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "docs/performance-budgets.md");
const baselinePath = join(root, "performance/baseline.json");
const measurePath = join(root, "scripts/measure-performance.mjs");
const bad = [];
const warn = [];

for (const [p, label] of [
  [docPath, "docs/performance-budgets.md"],
  [baselinePath, "performance/baseline.json"],
  [measurePath, "scripts/measure-performance.mjs"],
]) {
  if (!existsSync(p)) bad.push(`missing ${label}`);
}

if (!existsSync(docPath)) {
  console.error(`Performance budgets check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}

const md = readFileSync(docPath, "utf8");

function parseTable(sectionMd) {
  const lines = sectionMd.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("|"));
  if (lines.length < 2) return { headers: [], rows: [] };
  const split = (line) => line.split("|").slice(1, -1).map((c) => c.trim());
  const headers = split(lines[0]).map((h) => h.toLowerCase());
  const rows = lines.slice(2).map(split).filter((r) => r.some(Boolean));
  return { headers, rows };
}

function section(heading) {
  const idx = md.indexOf(heading);
  if (idx < 0) return null;
  return md.slice(idx + heading.length).split(/\n## /)[0];
}

const requiredSections = [
  "# Performance budgets",
  "## Budget targets",
  "## Measurement plan",
  "## Commands",
  "## Runtime harness hooks",
  "## CI output contract",
  "## Gaps",
];
for (const h of requiredSections) {
  if (!md.includes(h)) bad.push(`missing required section: ${h}`);
}

for (const needle of [
  "scripts/measure-performance.mjs",
  "performance/baseline.json",
  "node scripts/measure-performance.mjs",
  "node scripts/check-performance-budgets.mjs",
  "--check",
  "--json",
]) {
  if (!md.includes(needle)) bad.push(`doc missing required command/file reference: ${needle}`);
}

const lower = md.toLowerCase();
if (!/baseline captured|measured/.test(lower)) bad.push("doc must state baseline is captured/measured (honestly)");
if (/no baseline has been captured in ci yet/.test(lower)) bad.push("doc contains stale 'no baseline captured' claim");
if (!/manual\/pending|pending-manual/.test(lower)) bad.push("doc must mark runtime metrics as manual/pending");

const budgetSection = section("## Budget targets");
if (!budgetSection) {
  bad.push("cannot parse budget table: missing ## Budget targets");
} else {
  const table = parseTable(budgetSection);
  const requiredCols = ["area", "metric", "budget", "current", "evidence", "measurement plan"];
  for (const col of requiredCols) {
    if (!table.headers.some((h) => h.includes(col))) bad.push(`budget table missing column containing '${col}'`);
  }
  if (table.rows.length < 5) bad.push("budget table must have at least 5 data rows");

  const text = table.rows.map((r) => r.join(" ").toLowerCase()).join("\n");
  const requiredAreas = ["core", "chart", "icon", "table"];
  for (const area of requiredAreas) {
    if (!text.includes(area)) bad.push(`budget table missing required area/category: ${area}`);
  }
  const hasCoreJs = /core .*js|js bundle|javascript/.test(text);
  const hasCoreCss = /core .*css|css bundle/.test(text);
  if (!hasCoreJs) bad.push("budget table missing core JS budget row");
  if (!hasCoreCss) bad.push("budget table missing core CSS budget row");

  const currentIdx = table.headers.findIndex((h) => h.includes("current"));
  const evidenceIdx = table.headers.findIndex((h) => h.includes("evidence"));
  if (currentIdx >= 0) {
    for (const [i, row] of table.rows.entries()) {
      const current = (row[currentIdx] || "").trim();
      if (!current) bad.push(`budget row ${i + 1} missing Current value`);
      if (/^\d/.test(current) && !/(pass|fail|measured|unknown|pending|manual)/i.test(current)) {
        warn.push(`budget row ${i + 1} has numeric Current value without status label`);
      }
    }
  }
  if (evidenceIdx >= 0) {
    for (const [i, row] of table.rows.entries()) {
      const ev = (row[evidenceIdx] || "").trim();
      if (!ev) bad.push(`budget row ${i + 1} missing Evidence value`);
    }
  }
}

let baseline = null;
if (existsSync(baselinePath)) {
  try {
    baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
  } catch (e) {
    bad.push(`invalid performance/baseline.json: ${String(e)}`);
  }
}

if (baseline) {
  if (baseline.schemaVersion !== 1) bad.push("baseline.schemaVersion must be 1");
  if (baseline.kind !== "jupiter-performance-baseline") bad.push("baseline.kind must be jupiter-performance-baseline");
  if (typeof baseline.measuredAt !== "string" || !baseline.measuredAt) bad.push("baseline.measuredAt required");
  if (!baseline.environment || typeof baseline.environment !== "object") bad.push("baseline.environment required");
  if (!Array.isArray(baseline.budgets) || baseline.budgets.length < 5) bad.push("baseline.budgets must be an array with >=5 entries");
  if (!baseline.summary || typeof baseline.summary !== "object") bad.push("baseline.summary required");

  const ids = new Set();
  for (const b of baseline.budgets ?? []) {
    if (!b || typeof b !== "object") { bad.push("baseline budget entry must be object"); continue; }
    if (typeof b.id !== "string" || !b.id) bad.push("baseline budget missing id");
    if (ids.has(b.id)) bad.push(`duplicate baseline budget id: ${b.id}`);
    ids.add(b.id);
    if (typeof b.area !== "string" || !b.area) bad.push(`baseline ${b.id}: missing area`);
    if (typeof b.metric !== "string" || !b.metric) bad.push(`baseline ${b.id}: missing metric`);
    if (typeof b.status !== "string" || !b.status) bad.push(`baseline ${b.id}: missing status`);
    if (!["pass", "fail", "measured", "unknown", "pending-manual"].includes(b.status)) {
      bad.push(`baseline ${b.id}: invalid status ${b.status}`);
    }
    if (!b.current || typeof b.current !== "object") bad.push(`baseline ${b.id}: missing current object`);
    if (typeof b.evidence !== "string" || !b.evidence) bad.push(`baseline ${b.id}: missing evidence`);
    if (b.status === "pass" || b.status === "fail" || b.status === "measured") {
      if (b.current?.value == null && b.current?.count == null) bad.push(`baseline ${b.id}: measured/pass/fail status requires current value or count`);
      if (!b.measuredAt) bad.push(`baseline ${b.id}: measured/pass/fail status requires measuredAt`);
    }
    if (b.status === "pending-manual") {
      if (b.manual !== true) bad.push(`baseline ${b.id}: pending-manual must set manual=true`);
      if (!b.harness || typeof b.harness !== "object") bad.push(`baseline ${b.id}: pending-manual requires harness object`);
      else {
        if (typeof b.harness.type !== "string" || !b.harness.type) bad.push(`baseline ${b.id}: harness.type required`);
        if (b.harness.status !== "pending") bad.push(`baseline ${b.id}: harness.status must be pending`);
        if (typeof b.harness.command !== "string" || !b.harness.command.includes("--manual")) bad.push(`baseline ${b.id}: harness.command must include --manual`);
        if (typeof b.harness.fixture !== "string" || !b.harness.fixture) bad.push(`baseline ${b.id}: harness.fixture required`);
      }
    }
    if (b.status === "unknown") {
      if (b.current && b.current.value != null) warn.push(`baseline ${b.id}: unknown status but current.value present`);
    }
  }

  for (const req of ["core-js-gzip", "core-css-gzip", "charts-js-gzip", "charts-render-100pts", "table-render-100", "table-render-10k-virtual", "table-render-100k-server", "consumer-tti", "admin-max-js-chunk", "build-release-time"]) {
    if (!ids.has(req)) bad.push(`baseline missing required budget id: ${req}`);
  }
}

if (warn.length) console.warn(`Performance budgets warnings:\n  ${warn.join("\n  ")}`);
if (bad.length) {
  console.error(`Performance budgets check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}

const table = parseTable(section("## Budget targets") || "");
const bCount = baseline?.budgets?.length ?? 0;
console.log(`Performance budgets ok (${table.rows.length} doc rows, ${bCount} baseline budgets).`);
