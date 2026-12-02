#!/usr/bin/env node
// Snapshot generated docs/site artifacts into a versioned directory with manifest.
// Usage:
//   node scripts/snapshot-docs.mjs --version vX.Y [--source dist/site] [--out dist/site/vX.Y] [--latest] [--dry-run] [--force]
// No publish. Dry-run writes nothing.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const has = (n) => args.includes(n);
const flag = (n, d = undefined) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };

if (has("--help") || has("-h")) {
  console.log(`Usage: node scripts/snapshot-docs.mjs --version vX.Y [--source dist/site] [--out <dir>] [--latest] [--dry-run] [--force]

Copies generated site artifacts from --source into a versioned snapshot directory.
Writes snapshot.json manifest. No network publish.

Options:
  --version vX.Y   Required release line, e.g. v2.1 or 2.1
  --source <dir>   Source artifacts dir (default: dist/site)
  --out <dir>      Snapshot output dir (default: <source>/vX.Y)
  --latest         Also copy snapshot to <source>/latest
  --dry-run        Print actions; write nothing
  --force          Replace existing snapshot/latest output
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

const sourceArg = flag("--source", "dist/site");
const source = resolve(root, sourceArg);
const outArg = flag("--out");
const out = resolve(root, outArg ?? join(sourceArg, version));
const latestOut = resolve(source, "latest");
const dryRun = has("--dry-run");
const force = has("--force");
const withLatest = has("--latest");

const bad = [];
if (!existsSync(source)) bad.push(`missing source: ${relative(root, source)}`);
else if (!statSync(source).isDirectory()) bad.push(`source is not a directory: ${relative(root, source)}`);
if (existsSync(out) && !force) bad.push(`output exists (use --force): ${relative(root, out)}`);
if (withLatest && existsSync(latestOut) && !force) bad.push(`latest exists (use --force): ${relative(root, latestOut)}`);
if (resolve(out) === resolve(source)) bad.push("output must not equal source");
if (withLatest && resolve(latestOut) === resolve(source)) bad.push("latest output must not equal source");
if (bad.length) {
  console.error(`Snapshot docs failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}

const versionDirRe = /^v\d+\.\d+$/;
const skipTop = new Set(["latest"]);
const shouldSkip = (srcPath) => {
  const rel = relative(source, srcPath);
  if (!rel || rel.startsWith("..")) return false;
  const top = rel.split(/[\\/]/)[0];
  if (skipTop.has(top)) return true;
  if (versionDirRe.test(top)) return true;
  if (resolve(srcPath) === resolve(out)) return true;
  if (withLatest && resolve(srcPath) === resolve(latestOut)) return true;
  return false;
};

const collectFiles = (dir) => {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (shouldSkip(p)) continue;
    if (entry.isDirectory()) files.push(...collectFiles(p));
    else if (entry.isFile()) files.push(p);
  }
  return files;
};

const files = collectFiles(source);
if (files.length === 0) {
  console.error(`Snapshot docs failed:\n  no artifacts found in ${relative(root, source)}`);
  process.exit(1);
}

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const pkgVersions = {};
for (const d of readdirSync(join(root, "packages"), { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  const pkgPath = join(root, "packages", d.name, "package.json");
  if (!existsSync(pkgPath)) continue;
  try {
    const pkg = readJson(pkgPath);
    if (pkg.name) pkgVersions[pkg.name] = pkg.version ?? null;
  } catch {
    // ignore malformed package metadata
  }
}

let sourceRef = "unknown";
try {
  sourceRef = execSync("git rev-parse HEAD", { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || "unknown";
} catch {
  // no git ref available
}

const released = new Date().toISOString().slice(0, 10);
const manifest = {
  schemaVersion: 1,
  version,
  released,
  source_ref: sourceRef,
  source: relative(root, source).replaceAll("\\", "/"),
  package_versions: pkgVersions,
  files: files.length,
};

const copySnapshot = (target) => {
  if (existsSync(target)) {
    if (dryRun) console.log(`dry-run: remove ${relative(root, target)}`);
    else rmSync(target, { recursive: true, force: true });
  }
  if (dryRun) {
    console.log(`dry-run: mkdir ${relative(root, target)}`);
  } else {
    mkdirSync(target, { recursive: true });
  }
  for (const srcFile of files) {
    const rel = relative(source, srcFile);
    const destFile = join(target, rel);
    if (dryRun) {
      console.log(`dry-run: copy ${relative(root, srcFile)} -> ${relative(root, destFile)}`);
      continue;
    }
    mkdirSync(dirname(destFile), { recursive: true });
    cpSync(srcFile, destFile);
  }
  const manifestPath = join(target, "snapshot.json");
  const body = JSON.stringify(manifest, null, 2) + "\n";
  if (dryRun) console.log(`dry-run: write ${relative(root, manifestPath)}`);
  else writeFileSync(manifestPath, body);
};

copySnapshot(out);
if (withLatest) copySnapshot(latestOut);

console.log(`${dryRun ? "Dry-run ok" : "Snapshot ok"}: ${version} (${files.length} files)${withLatest ? " + latest" : ""}`);
console.log(`  source: ${relative(root, source)}`);
console.log(`  out: ${relative(root, out)}`);
if (withLatest) console.log(`  latest: ${relative(root, latestOut)}`);
