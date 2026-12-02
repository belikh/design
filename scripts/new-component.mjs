#!/usr/bin/env node
// Scaffold a new shared UI component in packages/ui/src.
// Usage: node scripts/new-component.mjs --name MyWidget
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const name = flag("--name");
if (!name || !/^[A-Z][A-Za-z0-9]*$/.test(name)) {
  console.error("Usage: node scripts/new-component.mjs --name MyWidget");
  process.exit(1);
}
const file = `${name}.tsx`;
const path = join(root, "packages/ui/src", file);
if (existsSync(path)) { console.error(`${path} already exists`); process.exit(1); }
const cssName = `jp-${name.replace(/[A-Z]/g, (m, i) => (i ? "-" : "") + m.toLowerCase())}`;
writeFileSync(path, `import type { HTMLAttributes, ReactNode } from "react";

export interface ${name}Props extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

/** TODO: describe when to use ${name}. */
export function ${name}({ className, children, ...rest }: ${name}Props) {
  return <div className={["${cssName}", className].filter(Boolean).join(" ")} {...rest}>{children}</div>;
}
`);

const manifestPath = join(root, "packages/ui/src/components.manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
if (!manifest.components.some((c) => c.name === name)) {
  manifest.components.push({
    name,
    file,
    when: "TODO: describe the need it answers",
    description: "TODO: short description",
    import: `@belikh/jupiter-ui/${file}`,
    props: ["className", "children"],
    examples: [],
    states: ["default"],
    related: [],
    platforms: ["web"],
    deprecation: null,
    whenNotToUse: ["TODO: when not to use this component"],
    composition: ["TODO: accepted children/composition patterns"],
    a11yNotes: ["TODO: key accessibility behaviour/requirements"],
    migration: null,
    package: "@belikh/jupiter-ui",
    status: "experimental",
    since: "unreleased",
    a11y: "partial",
    tests: [],
  });
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
}

console.log(`Created packages/ui/src/${file}`);
console.log(`Added ${name} to packages/ui/src/components.manifest.json`);
console.log("Next: implement component, add styles/tokens if needed, add tests, update docs/recipes.md and skill if appropriate.");
