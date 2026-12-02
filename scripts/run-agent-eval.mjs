#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const scenariosPath = join(root, "eval/scenarios.json");

function usage() {
  console.error(
    "Usage: node scripts/run-agent-eval.mjs [--scenario <id>] [--out <file>] [--pretty]\n" +
      "Emits agent-eval result templates. Does not execute scenarios or assign pass/fail scores.",
  );
}

function parseArgs(argv) {
  const args = { scenario: null, out: null, pretty: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") args.help = true;
    else if (a === "--scenario") args.scenario = argv[++i];
    else if (a.startsWith("--scenario=")) args.scenario = a.slice("--scenario=".length);
    else if (a === "--out") args.out = argv[++i];
    else if (a.startsWith("--out=")) args.out = a.slice("--out=".length);
    else if (a === "--pretty") args.pretty = true;
    else {
      console.error(`Unknown arg: ${a}`);
      args.help = true;
    }
  }
  return args;
}

function loadScenarios() {
  if (!existsSync(scenariosPath)) {
    console.error(`Missing scenarios file: ${scenariosPath}`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(scenariosPath, "utf8"));
}

function makeTemplate(scenario) {
  return {
    id: scenario.id,
    name: scenario.name,
    status: "not-run",
    score: null,
    scoresByCategory: Object.fromEntries((scenario.rubricFocus ?? []).map((c) => [c, null])),
    evidence: {
      prompt: scenario.prompt,
      transcript: null,
      filesTouched: [],
      commandsRun: [],
      screenshots: [],
      notes: [],
    },
    reviewer: null,
    model: null,
    harness: null,
    lastRun: null,
    result: "pending",
  };
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  usage();
  process.exit(args.scenario || args.out ? 1 : 0);
}

const data = loadScenarios();
const scenarios = Array.isArray(data.scenarios) ? data.scenarios : [];
let selected = scenarios;
if (args.scenario) {
  selected = scenarios.filter((s) => s.id === args.scenario);
  if (selected.length === 0) {
    console.error(`Unknown scenario id: ${args.scenario}`);
    process.exit(1);
  }
}

const output = {
  schemaVersion: 1,
  suite: data.suite ?? "jupiter-ds-agent-eval",
  generatedAt: new Date().toISOString(),
  executed: false,
  honesty: "Template only. No scenarios executed. No pass/fail assigned.",
  scenarios: selected.map(makeTemplate),
};

const json = JSON.stringify(output, null, args.pretty ? 2 : 0);
if (args.out) {
  const outPath = resolve(root, args.out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, json + "\n", "utf8");
  console.error(`Wrote ${outPath}`);
} else {
  process.stdout.write(json + "\n");
}
