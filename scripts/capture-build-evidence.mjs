#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outPath = join(root, "docs/build-evidence.md");
const checks = [
  { id: "lint", cmd: "npm run lint" },
  { id: "typecheck", cmd: "npm run typecheck" },
  { id: "test", cmd: "npm test" },
  { id: "build", cmd: "npm run build" },
];

function tailLines(text, n = 40) {
  const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
  const trimmed = lines.length && lines[lines.length - 1] === "" ? lines.slice(0, -1) : lines;
  return trimmed.slice(-n).join("\n");
}

function runCheck(check) {
  const startedAt = new Date().toISOString();
  const t0 = Date.now();
  const r = spawnSync(check.cmd, {
    cwd: root,
    shell: true,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    env: process.env,
  });
  const ms = Date.now() - t0;
  const stdout = r.stdout || "";
  const stderr = r.stderr || "";
  const output = [stdout, stderr].filter(Boolean).join(stdout && stderr ? "\n--- stderr ---\n" : "");
  const exitCode = r.error ? 1 : (r.status ?? 1);
  return {
    ...check,
    startedAt,
    durationMs: ms,
    exitCode,
    ok: exitCode === 0 && !r.error,
    error: r.error ? String(r.error.message || r.error) : null,
    tail: tailLines(output, 40),
  };
}

const runStartedAt = new Date().toISOString();
const results = [];
for (const check of checks) {
  console.log(`RUN ${check.id}: ${check.cmd}`);
  const result = runCheck(check);
  results.push(result);
  console.log(`END ${check.id}: exit=${result.exitCode} duration=${result.durationMs}ms`);
}

const runFinishedAt = new Date().toISOString();
const pass = results.filter((r) => r.ok).length;
const fail = results.length - pass;

const lines = [];
lines.push("# Build Evidence");
lines.push("");
lines.push(`Generated: ${runFinishedAt}`);
lines.push(`Run started: ${runStartedAt}`);
lines.push(`Run finished: ${runFinishedAt}`);
lines.push(`Working directory: \`${root}\``);
lines.push("");
lines.push("## Summary");
lines.push("");
lines.push("| Check | Command | Exit | Duration (ms) | Status |");
lines.push("| --- | --- | ---: | ---: | --- |");
for (const r of results) {
  lines.push(`| ${r.id} | \`${r.cmd}\` | ${r.exitCode} | ${r.durationMs} | ${r.ok ? "pass" : "fail"} |`);
}
lines.push("");
lines.push(`Totals: ${pass} pass, ${fail} fail.`);
lines.push("");
lines.push("## Details");
lines.push("");
for (const r of results) {
  lines.push(`### ${r.id}`);
  lines.push("");
  lines.push(`- Command: \`${r.cmd}\``);
  lines.push(`- Started: ${r.startedAt}`);
  lines.push(`- Duration: ${r.durationMs}ms`);
  lines.push(`- Exit code: ${r.exitCode}`);
  lines.push(`- Status: ${r.ok ? "pass" : "fail"}`);
  if (r.error) lines.push(`- Error: ${r.error}`);
  lines.push("");
  lines.push("Tail output (last 40 lines):");
  lines.push("");
  lines.push("```text");
  lines.push(r.tail || "(no output)");
  lines.push("```");
  lines.push("");
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, lines.join("\n"), "utf8");
console.log(`WROTE ${outPath}`);
if (fail) process.exit(1);
