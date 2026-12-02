#!/usr/bin/env node
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";

const argv = process.argv.slice(2);
function arg(name, fallback = null) {
  const i = argv.indexOf(name);
  return i >= 0 ? argv[i + 1] ?? fallback : fallback;
}
const dir = resolve(arg("--dir", "dist/assets"));
const out = arg("--out");
const root = resolve(arg("--root", process.cwd()));

if (!existsSync(dir)) {
  console.error(`Missing dir: ${dir}`);
  process.exit(1);
}

const files = readdirSync(dir)
  .filter((f) => /\.(js|css)$/i.test(f))
  .map((f) => {
    const p = join(dir, f);
    const buf = readFileSync(p);
    return {
      file: relative(root, p),
      bytes: buf.length,
      gzipBytes: gzipSync(buf, { level: 9 }).length,
      type: f.endsWith(".css") ? "css" : "js",
    };
  })
  .sort((a, b) => a.file.localeCompare(b.file));

const totals = files.reduce(
  (acc, f) => {
    acc[f.type].bytes += f.bytes;
    acc[f.type].gzipBytes += f.gzipBytes;
    acc.all.bytes += f.bytes;
    acc.all.gzipBytes += f.gzipBytes;
    return acc;
  },
  { js: { bytes: 0, gzipBytes: 0 }, css: { bytes: 0, gzipBytes: 0 }, all: { bytes: 0, gzipBytes: 0 } },
);

const report = { dir: relative(root, dir), files, totals };
const text = JSON.stringify(report, null, 2);
if (out) {
  const outPath = resolve(out);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, text + "\n");
  console.error(`Wrote ${relative(root, outPath)}`);
}
console.log(text);
