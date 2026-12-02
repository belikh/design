#!/usr/bin/env node
// Publish-flow helper for versioned docs snapshots.
// Orchestrates build/check/snapshot with clear commands. Dry-run by default; no writes/network publish unless --execute.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const has = (n) => args.includes(n);
const flag = (n, d = undefined) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };

if (has("--help") || has("-h")) {
  console.log(`Usage: node scripts/publish-docs-snapshot.mjs --version vX.Y [options]

Orchestrates docs snapshot publish flow: build site, run checks, create snapshot.
Dry-run by default: prints planned commands, writes nothing, runs nothing.

Options:
  --version vX.Y      Required release line, e.g. v2.1 or 2.1
  --execute           Run commands and write snapshot. Without this flag, dry-run.
  --skip-build        Skip site build step.
  --skip-check        Skip check step.
  --latest            Also update latest snapshot copy.
  --source <dir>      Site artifacts source (default: dist/site)
  --out <dir>         Snapshot output dir (default: <source>/vX.Y)
  --force             Replace existing snapshot output.
  --build-cmd <cmd>   Build command (default: npm run build:packages && npm run build -w @belikh/jupiter-admin)
  --check-cmd <cmd>   Check command (default: npm run check:versioning-doc && npm run check:manifest)
  --help              Show help.

Notes:
  - No network publish. --execute performs local build/check/snapshot only.
  - Publish/deploy wiring remains external to this script.
`);
  process.exit(0);
}

const rawVersion = flag("--version");
if (!rawVersion) {
  console.error("Missing --version vX.Y");
  process.exit(1);
}
const version = /^v\d+\.\d+$/.test(rawVersion)
  ? rawVersion
  : /^\d+\.\d+$/.test(rawVersion)
    ? `v${rawVersion}`
    : null;
if (!version) {
  console.error(`Invalid --version: ${rawVersion}. Expected vX.Y or X.Y`);
  process.exit(1);
}

const execute = has("--execute");
const dryRun = !execute;
const skipBuild = has("--skip-build");
const skipCheck = has("--skip-check");
const withLatest = has("--latest");
const force = has("--force");
const sourceArg = flag("--source", "dist/site");
const source = resolve(root, sourceArg);
const outArg = flag("--out");
const out = resolve(root, outArg ?? join(sourceArg, version));
const buildCmd = flag("--build-cmd", "npm run build:packages && npm run build -w @belikh/jupiter-admin");
const checkCmd = flag("--check-cmd", "npm run check:versioning-doc && npm run check:manifest");

const steps = [];
if (!skipBuild) steps.push({ name: "build", cmd: buildCmd, purpose: "Build packages and admin site artifacts into dist/site." });
if (!skipCheck) steps.push({ name: "check", cmd: checkCmd, purpose: "Run versioning/manifest checks before snapshot." });

const snapshotArgs = [
  "scripts/snapshot-docs.mjs",
  "--version", version,
  "--source", sourceArg,
  ...(outArg ? ["--out", outArg] : []),
  ...(withLatest ? ["--latest"] : []),
  ...(force ? ["--force"] : []),
  ...(dryRun ? ["--dry-run"] : []),
];
steps.push({
  name: "snapshot",
  cmd: `node ${snapshotArgs.join(" ")}`,
  purpose: "Copy site artifacts into versioned snapshot directory and write snapshot.json.",
  argv: [process.execPath, ...snapshotArgs],
});

const plan = {
  version,
  mode: dryRun ? "dry-run" : "execute",
  source: relative(root, source).replaceAll("\\", "/"),
  out: relative(root, out).replaceAll("\\", "/"),
  latest: withLatest,
  force,
  steps: steps.map((s) => ({ name: s.name, command: s.cmd, purpose: s.purpose })),
};

console.log(`Docs publish flow (${plan.mode})`);
console.log(`  version: ${version}`);
console.log(`  source: ${plan.source}`);
console.log(`  out: ${plan.out}`);
if (withLatest) console.log("  latest: yes");
console.log("");
for (const [i, step] of steps.entries()) {
  console.log(`${i + 1}. [${step.name}] ${step.purpose}`);
  console.log(`   $ ${step.cmd}`);
}

if (dryRun) {
  console.log("");
  console.log("Dry-run default: no commands executed, no files written.");
  console.log("Re-run with --execute to perform local build/check/snapshot.");
  process.exit(0);
}

const failures = [];
for (const step of steps) {
  console.log("");
  console.log(`==> ${step.name}`);
  const result = step.argv
    ? spawnSync(step.argv[0], step.argv.slice(1), { cwd: root, stdio: "inherit", env: process.env })
    : spawnSync(step.cmd, { cwd: root, stdio: "inherit", env: process.env, shell: true });
  if (result.error) {
    failures.push(`${step.name}: ${result.error.message}`);
    break;
  }
  if (result.status !== 0) {
    failures.push(`${step.name}: exited with status ${result.status}`);
    break;
  }
}

if (failures.length) {
  console.error(`\nDocs publish flow failed:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}

const manifestPath = join(out, "snapshot.json");
if (existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    console.log("");
    console.log(`Snapshot manifest: ${relative(root, manifestPath)}`);
    console.log(`  version: ${manifest.version}`);
    console.log(`  released: ${manifest.released}`);
    console.log(`  source_ref: ${manifest.source_ref}`);
    console.log(`  files: ${manifest.files}`);
  } catch {
    // ignore manifest read errors after successful snapshot
  }
}

console.log("");
console.log("Docs publish flow ok (local). No network publish performed.");
console.log("Next: publish/deploy the snapshot directory via your release infrastructure.");
