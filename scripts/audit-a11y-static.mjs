#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "packages/ui/src/components.manifest.json");
const outMd = join(root, "docs/a11y-static-audit.md");
const args = new Set(process.argv.slice(2));
const jsonOut = args.has("--json");
const check = args.has("--check");

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const components = [...(manifest.components ?? [])].sort((a, b) => a.name.localeCompare(b.name));

const SIGNALS = [
  { key: "ariaAttributes", label: "ARIA attributes", re: /\baria-[a-z-]+/g },
  { key: "role", label: "role attribute/prop", re: /\brole\s*[=:]/g },
  { key: "labels", label: "Labels/names", re: /\baria-label\b|\baria-labelledby\b|\baria-describedby\b|\bhtmlFor\b|<label\b|\blabel\s*[:=]/g },
  { key: "keyboard", label: "Keyboard handlers", re: /\bonKeyDown\b|\bonKeyUp\b|\bonKeyPress\b|\btabIndex\b|\bkeyboard\b/g },
  { key: "focus", label: "Focus management", re: /\.focus\(|\bautoFocus\b|\brestoreFocus\b|\bFocusTrap\b|\bfocusTrap\b|\btrapFocus\b|\bfocus-visible\b|\btabIndex\s*=\s*\{-?1\b|\bscrollIntoView\b/g },
];
const WARN_PATTERNS = [
  { key: "positiveTabIndex", label: "Positive tabIndex", re: /\btabIndex\s*=\s*\{?[1-9]/g },
  { key: "mouseOnlyClick", label: "onClick without obvious keyboard signal in same file", re: null },
];

function readSource(file) {
  const p = join(root, "packages/ui/src", file);
  if (!existsSync(p)) return { path: p, text: null };
  return { path: p, text: readFileSync(p, "utf8") };
}

function countMatches(text, re) {
  const m = text.match(re);
  return m ? m.length : 0;
}

function uniqueMatches(text, re) {
  const m = text.match(re);
  return [...new Set(m ?? [])].sort();
}

const sourceCache = new Map();
function getSource(file) {
  if (!sourceCache.has(file)) sourceCache.set(file, readSource(file));
  return sourceCache.get(file);
}

const results = components.map((c) => {
  const src = getSource(c.file);
  const text = src.text ?? "";
  const signals = {};
  for (const s of SIGNALS) {
    const count = text ? countMatches(text, s.re) : 0;
    signals[s.key] = { count, examples: text ? uniqueMatches(text, s.re).slice(0, 8) : [] };
  }
  const hasClick = text ? /\bonClick\b/.test(text) : false;
  const hasKeyboard = signals.keyboard.count > 0 || /\brole\s*=\s*["']button["']/.test(text) || /<button\b|<a\b|<input\b|<select\b|<textarea\b/.test(text);
  const warnings = [];
  if (text) {
    const posTab = countMatches(text, WARN_PATTERNS[0].re);
    if (posTab) warnings.push({ key: "positiveTabIndex", count: posTab, note: "Positive tabIndex can break natural tab order." });
    if (hasClick && !hasKeyboard) warnings.push({ key: "mouseOnlyClick", count: 1, note: "onClick present; no obvious keyboard handler/semantic control pattern detected in file." });
  } else {
    warnings.push({ key: "missingSource", count: 1, note: "Source file missing." });
  }
  const present = Object.values(signals).filter((s) => s.count > 0).length;
  const testCount = Array.isArray(c.tests) ? c.tests.length : 0;
  const a11yNotes = Array.isArray(c.a11yNotes) ? c.a11yNotes.length : 0;
  const staticScore = present + (testCount > 0 ? 1 : 0) + (a11yNotes > 0 ? 1 : 0);
  return {
    name: c.name,
    file: c.file,
    status: c.status,
    manifestA11y: c.a11y,
    tests: c.tests ?? [],
    a11yNotes: c.a11yNotes ?? [],
    signals,
    warnings,
    presentSignalKinds: present,
    staticScore,
  };
});

const totals = {
  components: results.length,
  filesScanned: new Set(results.map((r) => r.file)).size,
  withAria: results.filter((r) => r.signals.ariaAttributes.count > 0).length,
  withRole: results.filter((r) => r.signals.role.count > 0).length,
  withLabels: results.filter((r) => r.signals.labels.count > 0).length,
  withKeyboard: results.filter((r) => r.signals.keyboard.count > 0).length,
  withFocus: results.filter((r) => r.signals.focus.count > 0).length,
  withWarnings: results.filter((r) => r.warnings.length > 0).length,
  missingSource: results.filter((r) => r.warnings.some((w) => w.key === "missingSource")).length,
};

const report = {
  scope: "static-source-manifest-audit",
  honestLimitations: [
    "Static scan only: regex/pattern matching over source and manifest metadata.",
    "No runtime DOM, no browser, no assistive technology, no screen reader audit.",
    "No keyboard traversal proof, no focus order proof, no announcement proof.",
    "No colour contrast, zoom/reflow, forced-colours, or reduced-motion runtime verification.",
    "Signals indicate presence patterns, not correctness or sufficiency.",
  ],
  totals,
  signalDefinitions: SIGNALS.map(({ key, label, re }) => ({ key, label, pattern: String(re) })),
  components: results,
};

function mdEsc(s) { return String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " "); }
function signalCell(r, key) {
  const s = r.signals[key];
  return s.count > 0 ? `yes (${s.count})` : "no";
}

const lines = [];
lines.push("# Static A11y Audit");
lines.push("");
lines.push("Generator: `node scripts/audit-a11y-static.mjs`");
lines.push("");
lines.push("## Scope");
lines.push("");
lines.push("Static audit over `packages/ui/src/components.manifest.json` and referenced component source files. Checks basic a11y signals only.");
lines.push("");
lines.push("## Honest Limitations");
lines.push("");
for (const l of report.honestLimitations) lines.push(`- ${l}`);
lines.push("");
lines.push("## Commands");
lines.push("");
lines.push("```sh");
lines.push("node scripts/audit-a11y-static.mjs");
lines.push("node scripts/audit-a11y-static.mjs --json");
lines.push("node scripts/check-manifest.mjs");
lines.push("```");
lines.push("");
lines.push("## Summary");
lines.push("");
lines.push(`- Components: ${totals.components}`);
lines.push(`- Source files scanned: ${totals.filesScanned}`);
lines.push(`- With ARIA attributes: ${totals.withAria}`);
lines.push(`- With role: ${totals.withRole}`);
lines.push(`- With labels/names: ${totals.withLabels}`);
lines.push(`- With keyboard handlers: ${totals.withKeyboard}`);
lines.push(`- With focus management: ${totals.withFocus}`);
lines.push(`- With warnings: ${totals.withWarnings}`);
lines.push("");
lines.push("## Component Signals");
lines.push("");
lines.push("| Component | File | Manifest a11y | Tests | ARIA | Role | Labels | Keyboard | Focus | Warnings |");
lines.push("| --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- |");
for (const r of results) {
  const warn = r.warnings.length ? r.warnings.map((w) => w.key).join(", ") : "—";
  lines.push(`| \`${mdEsc(r.name)}\` | \`${mdEsc(r.file)}\` | ${mdEsc(r.manifestA11y)} | ${r.tests.length} | ${signalCell(r, "ariaAttributes")} | ${signalCell(r, "role")} | ${signalCell(r, "labels")} | ${signalCell(r, "keyboard")} | ${signalCell(r, "focus")} | ${mdEsc(warn)} |`);
}
lines.push("");
lines.push("## Warnings");
lines.push("");
const warned = results.filter((r) => r.warnings.length);
if (!warned.length) {
  lines.push("No static warnings.");
} else {
  for (const r of warned) {
    for (const w of r.warnings) lines.push(`- \`${r.name}\` (\`${r.file}\`): **${w.key}** - ${w.note}`);
  }
}
lines.push("");
lines.push("## Signal Definitions");
lines.push("");
for (const s of SIGNALS) lines.push(`- **${s.label}** (\`${s.key}\`): \`${String(s.re)}\``);
lines.push("- **Positive tabIndex** warning: `\\btabIndex\\s*=\\s*\\{?[1-9]`");
lines.push("- **mouseOnlyClick** warning: file has `onClick` but no obvious keyboard/semantic control pattern.");
lines.push("");
lines.push("## Remaining Gaps");
lines.push("");
lines.push("- No runtime axe/ARIA validation; static presence != correct semantics.");
lines.push("- No screen reader announcement, name/role/value, or live-region behaviour verification.");
lines.push("- No keyboard-only traversal, focus trap/restore, or roving tabindex runtime proof.");
lines.push("- No contrast/forced-colours/zoom/reflow/reduced-motion runtime checks.");
lines.push("- No touch target size measurement.");
lines.push("- Components sharing a source file are reported per component but scanned by file; file-level signals may not map 1:1 to exported component.");
lines.push("- Manual audit still required before strong accessibility claims.");
lines.push("");

const md = lines.join("\n");
if (jsonOut) {
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
} else {
  if (check) {
    const cur = existsSync(outMd) ? readFileSync(outMd, "utf8") : "";
    if (cur === md) { console.log(`A11y static audit up-to-date (${results.length} components).`); process.exit(0); }
    console.error("A11y static audit stale. Run: node scripts/audit-a11y-static.mjs");
    process.exit(1);
  }
  mkdirSync(dirname(outMd), { recursive: true });
  writeFileSync(outMd, md);
  console.log(`Wrote docs/a11y-static-audit.md (${results.length} components, ${totals.filesScanned} files).`);
  console.log(`Signals: aria=${totals.withAria} role=${totals.withRole} labels=${totals.withLabels} keyboard=${totals.withKeyboard} focus=${totals.withFocus} warnings=${totals.withWarnings}`);
}
