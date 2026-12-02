#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const fast = args.includes("--fast");
const jsonOut = args.includes("--json");
const help = args.includes("--help") || args.includes("-h");

if (help) {
  console.log(`Usage: node scripts/check-all-gates.mjs [--fast] [--json]

Runs Jupiter DS gate scripts and reports a pass/fail summary.

Options:
  --fast  Skip slow/heavy gates (builds, scaffolds, consumer runtime checks)
  --json  Emit machine-readable JSON summary
  --help  Show this help`);
  process.exit(0);
}

// Gate registry. blocking: gate is expected to pass in normal CI/lint flow.
// fast: included in --fast mode. slow gates are skipped with status "skipped".
const gates = [
  { id: "manifest", name: "Component manifest", script: "scripts/check-manifest.mjs", owner: "design-system", blocking: true, fast: true, description: "Component manifest schema, file/test refs, metadata." },
  { id: "public-api", name: "Public API snapshot", script: "scripts/check-public-api.mjs", owner: "design-system", blocking: true, fast: true, description: "Package exports, required docs, API snapshot drift." },
  { id: "export-map", name: "Export map", script: "scripts/check-export-map.mjs", owner: "design-system", blocking: true, fast: true, description: "No undocumented wildcard exports in public packages." },
  { id: "compat-aliases", name: "Compat aliases", script: "scripts/check-compat-aliases.mjs", owner: "design-system", blocking: true, fast: true, description: "Compat alias contract and package export mapping." },
  { id: "ui-contract", name: "UI contract", script: "scripts/check-ui-contract.mjs", owner: "design-system", blocking: true, fast: true, description: "UI package contract, exports, and build config." },
  { id: "docs-index", name: "Docs index", script: "scripts/check-docs-index.mjs", owner: "docs", blocking: true, fast: true, description: "docs/README.md links and v2 §17 doc coverage." },
  { id: "tokens-contract", name: "Tokens contract", script: "scripts/check-tokens-contract.mjs", owner: "tokens", blocking: true, fast: true, description: "Token groups, roles, brand preset contract." },
  { id: "consumer-matrix", name: "Consumer matrix", script: "scripts/check-consumer-matrix.mjs", owner: "design-system", blocking: true, fast: true, description: "Consumer/framework support matrix structure and evidence." },
  { id: "a11y-matrix", name: "A11y/quality matrix", script: "scripts/check-a11y-matrix.mjs", owner: "a11y", blocking: true, fast: true, description: "Manifest a11y metadata and docs accessibility/platform matrices." },
  { id: "skill", name: "Skill drift", script: "scripts/check-skill.mjs", owner: "design-system", blocking: true, fast: true, description: "Agent skill paths/scripts/packages/facts match repo." },
  { id: "divergence", name: "Divergence", script: "scripts/check-divergence.mjs", owner: "design-system", blocking: true, fast: true, description: "No app/library/token/class divergence regressions." },
  { id: "deprecations", name: "Deprecations", script: "scripts/check-deprecations.mjs", owner: "design-system", blocking: true, fast: true, description: "Deprecation metadata and docs consistency." },
  { id: "versioning-doc", name: "Versioning doc", script: "scripts/check-versioning-doc.mjs", owner: "release", blocking: true, fast: true, description: "Release/versioning documentation contract." },
  { id: "showcase-separation", name: "Showcase separation", script: "scripts/check-showcase-separation.mjs", owner: "design-system", blocking: true, fast: true, description: "Showcase/demo separation rules." },
  { id: "versions", name: "Versions", script: "scripts/check-versions.mjs", owner: "release", blocking: true, fast: true, description: "Package version alignment." },
  { id: "a11y-report", name: "A11y report", script: "scripts/generate-a11y-report.mjs", args: ["--check"], owner: "a11y", blocking: true, fast: true, description: "Generated a11y report is up to date." },
  { id: "components-doc", name: "Components doc", script: "scripts/generate-components-doc.mjs", args: ["--check"], owner: "docs", blocking: true, fast: true, description: "Generated components doc is up to date." },
  { id: "agent-eval", name: "Agent evaluation", script: "scripts/check-agent-eval.mjs", owner: "design-system", blocking: true, fast: true, description: "Agent evaluation scenario/doc contract." },
  { id: "performance-budgets", name: "Performance budgets", script: "scripts/check-performance-budgets.mjs", owner: "performance", blocking: true, fast: true, description: "Performance budget doc/baseline/measurement contract." },
  { id: "visual-regression", name: "Visual regression", script: "scripts/check-visual-regression.mjs", owner: "design-system", blocking: true, fast: true, description: "Visual regression manifest/doc/harness contract." },
  { id: "install-paths", name: "Install paths", script: "scripts/check-install-paths.mjs", owner: "release", blocking: true, fast: false, description: "Local install/scaffold smoke checks (temp project)." },
  { id: "a11y-evidence", name: "A11y evidence", script: "scripts/check-a11y-evidence.mjs", owner: "a11y", blocking: true, fast: false, description: "A11y evidence report from tests/e2e artefacts." },
  { id: "clean-install-matrix", name: "Clean install matrix", script: "scripts/check-clean-install-matrix.mjs", owner: "release", blocking: true, fast: false, description: "Pack/install/build matrix for clean external installs." },
  { id: "consumer-fixtures", name: "Consumer fixtures", script: "scripts/check-consumer-fixtures.mjs", owner: "design-system", blocking: true, fast: true, description: "Consumer fixture structure/readme/package contracts." },
  { id: "consumer-check", name: "Consumer runtime", script: "scripts/consumer-check.mjs", owner: "tokens", blocking: true, fast: false, description: "End-to-end token change reaches consumer build outputs." },
];

const selected = gates.filter((g) => (fast ? g.fast : true));
const results = [];

for (const gate of selected) {
  const scriptPath = join(root, gate.script);
  const cmdArgs = [scriptPath, ...(gate.args || [])];
  const t0 = Date.now();
  const r = spawnSync(process.execPath, cmdArgs, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
    env: process.env,
  });
  const ms = Date.now() - t0;
  const out = `${r.stdout || ""}${r.stderr || ""}`.trim();
  const lines = out.split(/\r?\n/).filter(Boolean);
  const tail = lines.slice(-3).join(" | ");
  const ok = r.status === 0 && !r.error;
  results.push({
    id: gate.id,
    name: gate.name,
    script: gate.script,
    owner: gate.owner,
    blocking: gate.blocking,
    status: ok ? "pass" : "fail",
    exitCode: r.error ? 1 : r.status ?? 1,
    ms,
    summary: tail || (ok ? "ok" : (r.error ? String(r.error.message || r.error) : "failed")),
  });
}

for (const gate of gates.filter((g) => fast && !g.fast)) {
  results.push({
    id: gate.id,
    name: gate.name,
    script: gate.script,
    owner: gate.owner,
    blocking: gate.blocking,
    status: "skipped",
    exitCode: null,
    ms: 0,
    summary: "skipped (--fast)",
  });
}

// Keep deterministic order by registry.
const byId = new Map(results.map((r) => [r.id, r]));
const ordered = gates.map((g) => byId.get(g.id)).filter(Boolean);

const counts = { pass: 0, fail: 0, skipped: 0 };
for (const r of ordered) counts[r.status] = (counts[r.status] || 0) + 1;
const blockingFails = ordered.filter((r) => r.blocking && r.status === "fail");

const summary = {
  ok: blockingFails.length === 0,
  mode: fast ? "fast" : "full",
  totals: { total: ordered.length, ...counts },
  blockingFailures: blockingFails.map((r) => r.id),
  results: ordered,
};

if (jsonOut) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  const label = { pass: "PASS", fail: "FAIL", skipped: "SKIP" };
  for (const r of ordered) {
    const ms = r.status === "skipped" ? "" : ` ${r.ms}ms`;
    console.log(`${label[r.status]} [${r.blocking ? "blocking" : "advisory"}] ${r.id} (${relative(root, join(root, r.script))})${ms}`);
    if (r.status !== "pass") console.log(`  -> ${r.summary}`);
  }
  console.log("");
  console.log(`Gates: ${counts.pass} pass, ${counts.fail} fail, ${counts.skipped} skipped (${summary.mode})`);
  if (blockingFails.length) {
    console.log(`Blocking failures: ${blockingFails.map((r) => r.id).join(", ")}`);
  } else {
    console.log("Blocking failures: none");
  }
}

process.exit(blockingFails.length ? 1 : 0);
