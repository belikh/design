#!/usr/bin/env node
// Promote an app experiment into packages/ui as a starter component.
// Usage: node scripts/promote-experiment.mjs --name MyWidget --source apps/admin/src/areas/.../MyWidget.tsx
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const name = flag("--name");
const source = flag("--source");
if (!name || !/^[A-Z][A-Za-z0-9]*$/.test(name)) {
  console.error("Usage: node scripts/promote-experiment.mjs --name MyWidget --source <path-to-experiment>");
  process.exit(1);
}
const dest = join(root, "packages/ui/src", `${name}.tsx`);
if (existsSync(dest)) { console.error(`${dest} already exists`); process.exit(1); }
let body = `import type { HTMLAttributes, ReactNode } from "react";

export interface ${name}Props extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

/** Promoted from experiment. Replace TODOs before release. */
export function ${name}({ className, children, ...rest }: ${name}Props) {
  return <div className={["jp-${name.replace(/[A-Z]/g, (m, i) => (i ? "-" : "") + m.toLowerCase())}", className].filter(Boolean).join(" ")} {...rest}>{children}</div>;
}
`;
if (source) {
  const srcPath = join(root, source);
  if (!existsSync(srcPath)) { console.error(`source not found: ${srcPath}`); process.exit(1); }
  const src = readFileSync(srcPath, "utf8");
  body = `// Promoted from ${source}. Review before release: remove app-specific imports, use var(--jp-*), add tests, and document in manifest/recipes.\n\n${src}`;
}
writeFileSync(dest, body);

const manifestPath = join(root, "packages/ui/src/components.manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
if (!manifest.components.some((c) => c.name === name)) {
  manifest.components.push({ name, file: `${name}.tsx`, when: "TODO: describe the need it answers", props: ["className", "children"] });
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
}
console.log(`Created packages/ui/src/${basename(dest)}`);
console.log("Review app-specific imports, token usage, tests, manifest, docs/recipes.md, and skill.");
