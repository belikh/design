#!/usr/bin/env node
// Lightweight checks for install/auth ergonomics (no registry network required).
import { execSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, existsSync, lstatSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tmp = mkdtempSync(join(tmpdir(), "jp-install-"));
const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: "pipe" }).toString();
const bad = [];
try {
  // setup-registry creates/updates .npmrc
  const proj = join(tmp, "proj");
  execSync(`mkdir -p ${proj}`);
  run(`node ${join(root, "scripts/setup-registry.mjs")}`, proj);
  const npmrc = readFileSync(join(proj, ".npmrc"), "utf8");
  if (!npmrc.includes("@belikh:registry=https://npm.pkg.github.com")) bad.push("setup-registry: missing scope registry");
  if (!npmrc.includes("npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}")) bad.push("setup-registry: missing auth token line");
  run(`node ${join(root, "scripts/setup-registry.mjs")} --check`, proj);

  // new-project --local scaffolds
  const localDir = join(tmp, "my-local");
  run(`node ${join(root, "scripts/new-project.mjs")} ${localDir} --local`);
  const pkg = JSON.parse(readFileSync(join(localDir, "package.json"), "utf8"));
  if (!String(pkg.dependencies["@belikh/jupiter-tokens"]).startsWith("file:")) bad.push("new-project --local: tokens dep not file:");
  try { lstatSync(join(localDir, ".claude/skills/jupiter-design-system")); } catch { bad.push("new-project --local: missing skill link"); }
  const agents = readFileSync(join(localDir, "AGENTS.md"), "utf8");
  if (!agents.includes("jupiter-design-system")) bad.push("new-project --local: AGENTS missing skill");

  console.log(bad.length ? `install path checks failed:\n- ${bad.join("\n- ")}` : "install path checks ok");
  process.exit(bad.length ? 1 : 0);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
