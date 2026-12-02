#!/usr/bin/env node
// Pack @belikh/jupiter-* packages into a directory for offline/vendored installs.
// Usage: node scripts/pack-design-packages.mjs --out ./vendor/design-system [--include-fonts]
import { execSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const out = resolve(flag("--out", "vendor/design-system"));
const includeFonts = args.includes("--include-fonts");
const pkgs = ["tokens", "graphics", "ui", "esphome", "github"];
if (includeFonts) pkgs.push("fonts");
mkdirSync(out, { recursive: true });
for (const p of pkgs) {
  const dir = join(root, "packages", p);
  const tgz = execSync(`npm pack --silent --pack-destination ${JSON.stringify(out)}`, { cwd: dir, stdio: "pipe" }).toString().trim().split("\n").pop();
  console.log(tgz);
}
console.log(`Packed ${pkgs.length} packages into ${out}`);
