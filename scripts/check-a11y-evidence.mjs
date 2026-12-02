#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = join(root, "docs/a11y-evidence.md");
const args = new Set(process.argv.slice(2));
const check = args.has("--check");

function nowIso() { return new Date().toISOString(); }
function rel(p) { return relative(root, p) || "."; }
function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".git" || e.name === "dist") continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function run(cmd, cmdArgs, opts = {}) {
  const started = Date.now();
  const r = spawnSync(cmd, cmdArgs, {
    cwd: opts.cwd ?? root,
    encoding: "utf8",
    timeout: opts.timeout ?? 120000,
    maxBuffer: 2 * 1024 * 1024,
    env: { ...process.env, ...(opts.env ?? {}) },
  });
  const durationMs = Date.now() - started;
  const stdout = r.stdout ?? "";
  const stderr = r.stderr ?? "";
  const timedOut = r.error?.code === "ETIMEDOUT";
  const code = timedOut ? 124 : (r.status ?? (r.error ? 1 : 0));
  return {
    cmd: [cmd, ...cmdArgs].join(" "),
    cwd: rel(opts.cwd ?? root),
    code,
    timedOut,
    durationMs,
    stdout: stdout.trimEnd(),
    stderr: stderr.trimEnd(),
    error: r.error ? String(r.error.message ?? r.error) : "",
  };
}

function trunc(s, max = 4000) {
  if (s.length <= max) return s;
  return s.slice(0, max) + `\n... [truncated ${s.length - max} chars]`;
}

function mdCode(s) {
  return String(s ?? "").replace(/```/g, "`\u200b``");
}

function discoverA11yTests() {
  const files = walk(root).filter((p) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(p));
  const hits = [];
  for (const p of files) {
    let text = "";
    try { text = readFileSync(p, "utf8"); } catch { continue; }
    const signals = [];
    if (/axe-core|jest-axe|vitest-axe|toHaveNoViolations/.test(text)) signals.push("axe");
    if (/aria-|getByRole|getByLabelText|accessib/i.test(text)) signals.push("a11y-query/aria");
    if (/keyboard|tabIndex|focus/i.test(text)) signals.push("keyboard/focus");
    if (/playwright|page\.accessibility/.test(text)) signals.push("playwright-a11y");
    if (/a11y|accessib/i.test(p)) signals.push("a11y-filename");
    if (signals.length) hits.push({ file: rel(p), signals: [...new Set(signals)] });
  }
  return hits.sort((a, b) => a.file.localeCompare(b.file));
}

function discoverPlaywrightA11y() {
  const files = walk(root).filter((p) => /e2e|playwright/.test(p) && /\.(mjs|cjs|js|ts|mts|cts)$/.test(p));
  const hits = [];
  for (const p of files) {
    let text = "";
    try { text = readFileSync(p, "utf8"); } catch { continue; }
    if (/axe|accessib|aria|toHaveNoViolations/i.test(text)) hits.push(rel(p));
  }
  return hits.sort();
}

const checks = [];
checks.push({ name: "a11y-matrix", ...run("node", ["scripts/check-a11y-matrix.mjs"]) });
checks.push({ name: "a11y-static-audit-check", ...run("node", ["scripts/audit-a11y-static.mjs", "--check"]) });
checks.push({ name: "a11y-report-check", ...run("node", ["scripts/generate-a11y-report.mjs", "--check"]) });

// Try existing axe test. Real command; may be slow. Timeout guarded.
checks.push({
  name: "admin-axe-vitest",
  ...run("npm", ["test", "-w", "@belikh/jupiter-admin", "--", "a11y"], { timeout: 240000 }),
});

// Playwright e2e: only report presence/runnability honestly; do not fake run if browser unavailable.
const pwCore = existsSync(join(root, "node_modules/playwright-core"));
const chromiumBin = ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"].find((p) => existsSync(p));
let pwRun;
if (!pwCore) {
  pwRun = { name: "playwright-e2e", cmd: "(not run)", cwd: ".", code: null, timedOut: false, durationMs: 0, stdout: "", stderr: "", error: "playwright-core not installed in workspace; not run" };
} else if (!chromiumBin) {
  pwRun = { name: "playwright-e2e", cmd: "(not run)", cwd: ".", code: null, timedOut: false, durationMs: 0, stdout: "", stderr: "", error: "no system chromium/chrome binary found; playwright e2e not run" };
} else {
  pwRun = { name: "playwright-e2e", ...run("node", ["apps/admin/scripts/e2e.mjs"], { timeout: 240000, env: { CHROMIUM: chromiumBin } }) };
}
checks.push(pwRun);

const a11yTests = discoverA11yTests();
const pwA11yFiles = discoverPlaywrightA11y();

const lines = [];
lines.push("# A11y Evidence");
lines.push("");
lines.push("Generated: `node scripts/check-a11y-evidence.mjs`.");
lines.push(`Run at: ${nowIso()}`);
lines.push("");
lines.push("## Scope");
lines.push("");
lines.push("In-repo a11y evidence only. No manual audit fabricated. Manual screen reader/touch/zoom/forced-colours/narrow viewport audits remain required.");
lines.push("");
lines.push("## Real Command Results");
lines.push("");
for (const c of checks) {
  const status = c.code === null ? "NOT RUN" : c.code === 0 ? "PASS" : c.timedOut ? "TIMEOUT" : "FAIL";
  lines.push(`### ${c.name} — ${status}`);
  lines.push("");
  lines.push(`- Command: \`${mdCode(c.cmd)}\``);
  lines.push(`- CWD: \`${mdCode(c.cwd)}\``);
  lines.push(`- Exit: \`${c.code === null ? "n/a" : c.code}\``);
  lines.push(`- Duration: ${c.durationMs}ms`);
  if (c.timedOut) lines.push("- Timed out: yes");
  if (c.error) lines.push(`- Error: ${mdCode(c.error)}`);
  lines.push("");
  if (c.stdout) { lines.push("```text"); lines.push(mdCode(trunc(c.stdout))); lines.push("```"); lines.push(""); }
  if (c.stderr) { lines.push("```text"); lines.push(mdCode(trunc(c.stderr))); lines.push("```"); lines.push(""); }
  if (!c.stdout && !c.stderr && !c.error) { lines.push("_No output._"); lines.push(""); }
}

lines.push("## A11y Test Coverage Scan");
lines.push("");
lines.push(`Found ${a11yTests.length} test files with a11y-related signals.`);
lines.push("");
lines.push("| File | Signals |");
lines.push("| --- | --- |");
for (const t of a11yTests) lines.push(`| \`${mdCode(t.file)}\` | ${t.signals.join(", ")} |`);
if (!a11yTests.length) lines.push("| _none_ | — |");
lines.push("");

lines.push("## Playwright/E2E Files With A11y Signals");
lines.push("");
if (pwA11yFiles.length) for (const f of pwA11yFiles) lines.push(`- \`${mdCode(f)}\``);
else lines.push("- None detected by static scan.");
lines.push("");

lines.push("## Remaining Gaps");
lines.push("");
lines.push("- Manual screen reader pass on representative flows not performed.");
lines.push("- Touch device audit not performed.");
lines.push("- Zoom/text scaling audit not performed.");
lines.push("- High-contrast/forced-colours runtime audit not performed.");
lines.push("- Narrow/wide viewport manual audit not performed.");
const axeCheck = checks.find((c) => c.name === "admin-axe-vitest");
if (axeCheck && axeCheck.code !== 0) lines.push("- Axe vitest route check did not pass cleanly in this run; see command result above.");
if (pwRun.code === null) lines.push("- Playwright browser e2e not executed in this environment; no runtime browser a11y evidence from e2e.");
lines.push("- Automated checks do not prove WCAG conformance.");
lines.push("");

const md = lines.join("\n");
if (check) {
  const cur = existsSync(outPath) ? readFileSync(outPath, "utf8") : "";
  if (cur === md) { console.log(`A11y evidence up-to-date: ${rel(outPath)}`); process.exit(0); }
  console.error(`A11y evidence stale. Run: node scripts/check-a11y-evidence.mjs`);
  process.exit(1);
}
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, md);
const failed = checks.filter((c) => c.code !== 0 && c.code !== null);
console.log(`Wrote ${rel(outPath)}`);
console.log(`Checks: ${checks.map((c) => `${c.name}=${c.code === null ? "not-run" : c.code}`).join(", ")}`);
if (failed.length) process.exitCode = 1;
