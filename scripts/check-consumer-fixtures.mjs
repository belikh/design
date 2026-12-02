#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fixturesDir = join(root, "examples/consumers");
const bad = [];
const warn = [];

function readJson(path, label) {
  if (!existsSync(path)) {
    bad.push(`missing ${label}: ${path}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    bad.push(`invalid JSON ${label}: ${path}: ${e.message}`);
    return null;
  }
}

function hasCommand(readme, cmd) {
  return readme.includes(cmd);
}

const fixtures = [
  {
    name: "react-vite",
    requiredFiles: ["package.json", "vite.config.ts", "tsconfig.json", "index.html", "src/main.tsx", "README.md"],
    requiredScripts: ["dev", "build"],
    requiredDeps: ["@belikh/jupiter-tokens", "@belikh/jupiter-ui", "react", "react-dom"],
    requiredDevDeps: ["vite"],
    readmeCommands: ["npm install", "npm run build", "npm run dev"],
  },
  {
    name: "next-client",
    requiredFiles: ["package.json", "next.config.mjs", "tsconfig.json", "app/layout.tsx", "app/page.tsx", "README.md"],
    requiredScripts: ["dev", "build"],
    requiredDeps: ["@belikh/jupiter-tokens", "@belikh/jupiter-ui", "next", "react", "react-dom"],
    requiredDevDeps: ["typescript"],
    readmeCommands: ["npm install", "npm run build", "npm run dev"],
  },
  {
    name: "astro-static",
    requiredFiles: ["package.json", "astro.config.mjs", "tsconfig.json", "src/pages/index.astro", "README.md"],
    requiredScripts: ["dev", "build"],
    requiredDeps: ["@belikh/jupiter-tokens", "astro"],
    requiredDevDeps: [],
    readmeCommands: ["npm install", "npm run build", "npm run dev"],
  },
  {
    name: "plain-html",
    requiredFiles: ["package.json", "index.html", "styles.css", "check.mjs", "README.md"],
    requiredScripts: ["check"],
    requiredDeps: [],
    requiredDevDeps: [],
    readmeCommands: ["npm run check"],
  },
  {
    name: "node-ssr-import",
    requiredFiles: ["package.json", "check.mjs", "README.md"],
    requiredScripts: ["check"],
    requiredDeps: [
      "@belikh/jupiter-tokens",
      "@belikh/jupiter-graphics",
      "@belikh/jupiter-esphome",
      "@belikh/jupiter-github",
      "@belikh/jupiter-fonts",
      "@belikh/jupiter-ui",
    ],
    requiredDevDeps: [],
    readmeCommands: ["npm install", "npm run check"],
  },
];

if (!existsSync(fixturesDir)) {
  console.error(`Consumer fixtures check failed:\n  missing ${fixturesDir}`);
  process.exit(1);
}

for (const f of fixtures) {
  const dir = join(fixturesDir, f.name);
  if (!existsSync(dir)) {
    bad.push(`missing fixture dir: ${f.name}`);
    continue;
  }
  for (const rel of f.requiredFiles) {
    const p = join(dir, rel);
    if (!existsSync(p)) bad.push(`${f.name}: missing file ${rel}`);
  }

  const pkgPath = join(dir, "package.json");
  const pkg = readJson(pkgPath, `${f.name}/package.json`);
  if (pkg) {
    if (pkg.private !== true) bad.push(`${f.name}: package.json must have private: true`);
    if (typeof pkg.name !== "string" || !pkg.name) bad.push(`${f.name}: package.json missing name`);
    const scripts = pkg.scripts || {};
    for (const s of f.requiredScripts) {
      if (typeof scripts[s] !== "string" || !scripts[s].trim()) bad.push(`${f.name}: package.json missing script ${s}`);
    }
    const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    for (const d of f.requiredDeps) {
      if (!deps[d]) bad.push(`${f.name}: missing dependency ${d}`);
    }
    for (const d of f.requiredDevDeps) {
      if (!(pkg.devDependencies || {})[d]) bad.push(`${f.name}: missing devDependency ${d}`);
    }
    // Local file deps for offline verification where package deps exist.
    for (const d of ["@belikh/jupiter-tokens", "@belikh/jupiter-ui"]) {
      if (deps[d] && typeof deps[d] === "string" && !deps[d].startsWith("file:")) {
        warn.push(`${f.name}: ${d} is not a file: dep (ok if intentional)`);
      }
    }
  }

  const readmePath = join(dir, "README.md");
  if (existsSync(readmePath)) {
    const readme = readFileSync(readmePath, "utf8");
    for (const cmd of f.readmeCommands) {
      if (!hasCommand(readme, cmd)) bad.push(`${f.name}: README missing command/text "${cmd}"`);
    }
    if (!/status/i.test(readme)) bad.push(`${f.name}: README missing Status section/label`);
    if (!/external registry|registry install|npm install @belikh/i.test(readme)) {
      warn.push(`${f.name}: README should mark external registry install as separate step`);
    }
  }
}

const docPath = join(root, "docs/consumer-fixtures.md");
if (!existsSync(docPath)) bad.push("missing docs/consumer-fixtures.md");
else {
  const doc = readFileSync(docPath, "utf8");
  for (const f of fixtures) {
    if (!doc.includes(`examples/consumers/${f.name}/`)) bad.push(`docs/consumer-fixtures.md missing ${f.name}`);
  }
  if (!/scripts\/check-consumer-fixtures\.mjs/.test(doc)) warn.push("docs/consumer-fixtures.md does not reference check script");
}

for (const w of warn) console.warn(`WARN: ${w}`);
if (bad.length) {
  console.error(`Consumer fixtures check failed:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
console.log(`Consumer fixtures ok (${fixtures.length} fixtures).`);
