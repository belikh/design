#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "docs/agent-evaluation.md");
const scenariosPath = join(root, "eval/scenarios.json");
const evalReadmePath = join(root, "eval/README.md");
const runnerPath = join(root, "scripts/run-agent-eval.mjs");
const bad = [];

if (!existsSync(docPath)) {
  console.error(`Agent eval check failed:\n  missing file: docs/agent-evaluation.md`);
  process.exit(1);
}

const doc = readFileSync(docPath, "utf8");
const lines = doc.split(/\r?\n/);

const requiredSections = [
  "# Agent evaluation suite",
  "## Purpose",
  "## Scope",
  "## Scenarios",
  "## Rubric",
  "## Current status",
  "## How to run later",
  "## Validation",
];
for (const section of requiredSections) {
  if (!lines.some((line) => line.trim() === section)) bad.push(`missing section: ${section}`);
}

const requiredPhrases = [
  "No evaluation runs have been executed",
  "must not contain fabricated results",
];
for (const phrase of requiredPhrases) {
  if (!doc.includes(phrase)) bad.push(`missing required honesty phrase: ${phrase}`);
}

function parseTableAfter(section) {
  const start = lines.findIndex((line) => line.trim() === section);
  if (start < 0) return null;
  let i = start + 1;
  while (i < lines.length && !lines[i].trim().startsWith("|")) i++;
  if (i >= lines.length) return null;
  const header = lines[i].trim();
  const sep = lines[i + 1]?.trim() ?? "";
  if (!/^\|[-:\s|]+\|$/.test(sep)) return null;
  const cols = header.split("|").slice(1, -1).map((c) => c.trim());
  const rows = [];
  i += 2;
  while (i < lines.length && lines[i].trim().startsWith("|")) {
    const row = lines[i].trim().split("|").slice(1, -1).map((c) => c.trim());
    rows.push(row);
    i++;
  }
  return { cols, rows };
}

function hasCols(table, expected, name) {
  if (!table) { bad.push(`missing table: ${name}`); return; }
  for (const col of expected) if (!table.cols.includes(col)) bad.push(`missing column in ${name}: ${col}`);
}

const scenarios = parseTableAfter("## Scenarios");
hasCols(scenarios, ["ID", "Scenario", "Prompt / fixture", "Expected signal", "Status", "Last run", "Score", "Notes"], "Scenarios");

const rubric = parseTableAfter("## Rubric");
hasCols(rubric, ["Category", "What to score", "Pass signal", "Fail signal"], "Rubric");

const status = parseTableAfter("## Current status");
hasCols(status, ["Item", "Status", "Evidence"], "Current status");

const expectedScenarioIds = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8"];
const requiredCategories = [
  "Correct component",
  "Public API use",
  "Tokens and semantics",
  "States and behaviour",
  "Accessibility",
  "Tests",
  "No package internals",
];

if (scenarios) {
  const ids = scenarios.rows.map((r) => r[0]);
  for (const id of expectedScenarioIds) if (!ids.includes(id)) bad.push(`missing scenario id: ${id}`);
  for (const row of scenarios.rows) {
    const [id, , , , state] = row;
    if (state && state !== "not-run") bad.push(`scenario ${id || "?"} status must be not-run in skeleton, got: ${state}`);
  }
}

if (rubric) {
  const cats = rubric.rows.map((r) => r[0]);
  for (const c of requiredCategories) if (!cats.includes(c)) bad.push(`missing rubric category: ${c}`);
}

// Harness skeleton files
for (const [p, label] of [[scenariosPath, "eval/scenarios.json"], [evalReadmePath, "eval/README.md"], [runnerPath, "scripts/run-agent-eval.mjs"]]) {
  if (!existsSync(p)) bad.push(`missing file: ${label}`);
}

let scenarioData = null;
if (existsSync(scenariosPath)) {
  try {
    scenarioData = JSON.parse(readFileSync(scenariosPath, "utf8"));
  } catch (e) {
    bad.push(`invalid JSON: eval/scenarios.json (${e.message})`);
  }
}

if (scenarioData) {
  if (scenarioData.schemaVersion !== 1) bad.push(`eval/scenarios.json schemaVersion must be 1`);
  if (scenarioData?.honesty?.executed !== false) bad.push("eval/scenarios.json honesty.executed must be false");
  if (!Array.isArray(scenarioData.scenarios)) bad.push("eval/scenarios.json scenarios must be array");
  else {
    const ids = scenarioData.scenarios.map((s) => s?.id);
    for (const id of expectedScenarioIds) if (!ids.includes(id)) bad.push(`eval/scenarios.json missing scenario id: ${id}`);
    for (const s of scenarioData.scenarios) {
      const id = s?.id ?? "?";
      for (const field of ["id", "name", "status", "prompt", "fixture", "expectedSignals", "rubricFocus"]) {
        if (s?.[field] === undefined) bad.push(`eval/scenarios.json ${id} missing field: ${field}`);
      }
      if (s?.status !== "not-run") bad.push(`eval/scenarios.json ${id} status must be not-run, got: ${s?.status}`);
      if (typeof s?.prompt !== "string" || !s.prompt.trim()) bad.push(`eval/scenarios.json ${id} prompt must be non-empty string`);
      if (!Array.isArray(s?.expectedSignals) || s.expectedSignals.length === 0) bad.push(`eval/scenarios.json ${id} expectedSignals must be non-empty array`);
      if (!Array.isArray(s?.rubricFocus) || s.rubricFocus.length === 0) bad.push(`eval/scenarios.json ${id} rubricFocus must be non-empty array`);
      for (const c of s?.rubricFocus ?? []) if (!requiredCategories.includes(c)) bad.push(`eval/scenarios.json ${id} unknown rubricFocus: ${c}`);
      if (s?.fixture !== undefined && (typeof s.fixture !== "object" || s.fixture === null || Array.isArray(s.fixture))) bad.push(`eval/scenarios.json ${id} fixture must be object`);
    }
  }
  if (!Array.isArray(scenarioData.rubricCategories)) bad.push("eval/scenarios.json rubricCategories must be array");
  else for (const c of requiredCategories) if (!scenarioData.rubricCategories.includes(c)) bad.push(`eval/scenarios.json missing rubricCategory: ${c}`);
}

if (existsSync(runnerPath)) {
  const runner = readFileSync(runnerPath, "utf8");
  for (const marker of ["not-run", "pending", "executed: false", "No scenarios executed"]) {
    if (!runner.includes(marker)) bad.push(`scripts/run-agent-eval.mjs missing honesty marker: ${marker}`);
  }
}

if (existsSync(evalReadmePath)) {
  const readme = readFileSync(evalReadmePath, "utf8");
  for (const marker of ["node scripts/run-agent-eval.mjs", "No evaluation runs have been executed", "no fake pass"]) {
    if (!readme.toLowerCase().includes(marker.toLowerCase())) bad.push(`eval/README.md missing marker: ${marker}`);
  }
}

if (bad.length) {
  console.error(`Agent eval check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}

console.log(`Agent eval ok (doc ${scenarios?.rows.length ?? 0} scenarios, harness ${scenarioData?.scenarios?.length ?? 0} scenarios).`);
