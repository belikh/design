#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docPath = join(root, "docs/ui-contract.md");
const pkgPath = join(root, "packages/ui/package.json");
const tsconfigPath = join(root, "packages/ui/tsconfig.build.json");

const errors = [];
const warnings = [];

function readJson(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}

if (!existsSync(docPath)) {
  errors.push("missing docs/ui-contract.md");
} else {
  const doc = readFileSync(docPath, "utf8");
  const requiredSections = [
    "## Current contract (source-first)",
    "## Dist/build expectations",
    "## Risks",
    "## Migration path to dist exports",
    "## Verification",
  ];
  for (const section of requiredSections) {
    if (!doc.includes(section)) errors.push(`docs/ui-contract.md missing section: ${section}`);
  }
  for (const token of ["source-first", "dist", "exports", "typesVersions", "tsconfig.build.json"]) {
    if (!doc.toLowerCase().includes(token.toLowerCase())) errors.push(`docs/ui-contract.md missing token: ${token}`);
  }
}

if (!existsSync(pkgPath)) {
  errors.push("missing packages/ui/package.json");
} else {
  const pkg = readJson(pkgPath);
  const build = pkg.scripts?.build;
  if (typeof build !== "string" || !build.trim()) {
    errors.push("packages/ui/package.json missing scripts.build");
  } else {
    if (!build.includes("dist")) errors.push("packages/ui/package.json scripts.build must reference dist");
    if (!build.includes("tsconfig.build.json")) errors.push("packages/ui/package.json scripts.build must reference tsconfig.build.json");
  }

  const files = Array.isArray(pkg.files) ? pkg.files : [];
  if (!files.includes("dist")) errors.push("packages/ui/package.json files must include dist");
  if (!files.includes("src")) errors.push("packages/ui/package.json files must include src");

  const exportsField = pkg.exports && typeof pkg.exports === "object" && !Array.isArray(pkg.exports) ? pkg.exports : null;
  if (!exportsField) {
    errors.push("packages/ui/package.json exports must be an object map");
  } else {
    for (const [key, value] of Object.entries(exportsField)) {
      const targets = typeof value === "string" ? [value] : [];
      for (const t of targets) {
        if (t.includes("/dist/") || t.startsWith("./dist/")) {
          errors.push(`packages/ui/package.json export ${key} points to dist (${t}); source-first contract expects src targets until migration`);
        }
      }
      if (value && typeof value === "object" && !Array.isArray(value)) {
        errors.push(`packages/ui/package.json export ${key} uses condition object; source-first contract currently expects string src targets`);
      }
    }
  }

  const tvStar = pkg.typesVersions?.["*"];
  if (!tvStar || typeof tvStar !== "object" || Array.isArray(tvStar)) {
    errors.push("packages/ui/package.json typesVersions[\"*\"] must be an object map");
  } else {
    for (const [key, value] of Object.entries(tvStar)) {
      const vals = Array.isArray(value) ? value : [value];
      for (const v of vals) {
        if (typeof v === "string" && (v.startsWith("dist/") || v.includes("/dist/"))) {
          errors.push(`packages/ui/package.json typesVersions["*"].${key} points to dist (${v}); current contract expects src`);
        }
      }
    }
  }
}

if (!existsSync(tsconfigPath)) {
  errors.push("missing packages/ui/tsconfig.build.json");
} else {
  const ts = readJson(tsconfigPath);
  const outDir = ts.compilerOptions?.outDir;
  if (outDir !== "dist") errors.push(`packages/ui/tsconfig.build.json compilerOptions.outDir must be "dist" (got ${JSON.stringify(outDir)})`);
  if (ts.compilerOptions?.declaration !== true) errors.push("packages/ui/tsconfig.build.json compilerOptions.declaration must be true");
  if (ts.compilerOptions?.emitDeclarationOnly !== true) warnings.push("packages/ui/tsconfig.build.json emitDeclarationOnly is not true; verify dist/build expectations and docs");
}

if (warnings.length) {
  console.warn(`UI contract warnings:\n  ${warnings.join("\n  ")}`);
}
if (errors.length) {
  console.error(`UI contract check failed:\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log("UI contract ok (docs sections present; package build/dist signals consistent with source-first contract).");
