#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(root, "index.html"), "utf8");
const bad = [];
for (const ref of ["../../../packages/tokens/dist/jupiter-tokens.css", "../../../packages/tokens/dist/jupiter-components.css", "./styles.css"]) {
  if (!html.includes(ref)) bad.push(`index.html missing ref: ${ref}`);
  const p = join(root, ref);
  if (!existsSync(p)) bad.push(`missing file: ${ref}`);
}
if (bad.length) {
  console.error(`Plain HTML fixture check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
console.log("Plain HTML fixture ok.");
