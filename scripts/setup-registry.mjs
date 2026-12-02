#!/usr/bin/env node
// Configure GitHub Packages registry access for @belikh scope.
// Usage: node scripts/setup-registry.mjs [--check]
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join } from "node:path";

const check = process.argv.includes("--check");
const dir = process.cwd();
const npmrcPath = join(dir, ".npmrc");
const scopeLine = "@belikh:registry=https://npm.pkg.github.com";
const authLine = "//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}";

function hasGh() { try { execSync("gh --version", { stdio: "ignore" }); return true; } catch { return false; } }
function ghToken() { try { return execSync("gh auth token", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return ""; } }

if (check) {
  const text = existsSync(npmrcPath) ? readFileSync(npmrcPath, "utf8") : "";
  const ok = text.includes(scopeLine) && text.includes("npm.pkg.github.com/:_authToken");
  if (!ok) { console.error(".npmrc missing GitHub Packages config. Run: node scripts/setup-registry.mjs"); process.exit(1); }
  if (!process.env.NODE_AUTH_TOKEN) console.warn("NODE_AUTH_TOKEN is not set; installs from GitHub Packages will fail.");
  console.log(".npmrc ok");
  process.exit(0);
}

if (existsSync(npmrcPath)) {
  const text = readFileSync(npmrcPath, "utf8");
  const lines = text.split(/\r?\n/).filter(Boolean);
  let changed = false;
  if (!lines.includes(scopeLine)) { lines.push(scopeLine); changed = true; }
  if (!lines.some((l) => l.includes("npm.pkg.github.com/:_authToken"))) { lines.push(authLine); changed = true; }
  if (changed) writeFileSync(npmrcPath, lines.join("\n") + "\n");
  console.log(changed ? `updated ${npmrcPath}` : `.npmrc already configured: ${npmrcPath}`);
} else {
  writeFileSync(npmrcPath, `${scopeLine}\n${authLine}\n`);
  console.log(`created ${npmrcPath}`);
}

const token = process.env.NODE_AUTH_TOKEN || ghToken();
if (token) {
  console.log("NODE_AUTH_TOKEN is available (env or gh auth token).");
} else {
  console.log("Set NODE_AUTH_TOKEN from a token with read:packages scope:");
  if (hasGh()) console.log("  gh auth refresh -s read:packages && export NODE_AUTH_TOKEN=$(gh auth token)");
  else console.log("  export NODE_AUTH_TOKEN=<github-token-with-read:packages>");
}
console.log("For offline installs, use: node scripts/new-project.mjs <dir> --vendor <tarball-dir>");
