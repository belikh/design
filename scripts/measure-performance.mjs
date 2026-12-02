#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const baselinePath = join(root, "performance/baseline.json");
const argv = process.argv.slice(2);
const args = new Set(argv);
const checkOnly = args.has("--check");
const jsonOut = args.has("--json");
const manualIdx = argv.indexOf("--manual");
const manualId = manualIdx >= 0 ? argv[manualIdx + 1] : null;

function walk(dir, exts) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p, exts));
    else if (exts.some((e) => p.endsWith(e))) out.push(p);
  }
  return out.sort();
}

function measureFile(absPath) {
  const buf = readFileSync(absPath);
  return {
    path: relative(root, absPath),
    bytes: buf.length,
    gzipBytes: gzipSync(buf, { level: 9 }).length,
  };
}

function sum(files) {
  return files.reduce(
    (acc, f) => ({ bytes: acc.bytes + f.bytes, gzipBytes: acc.gzipBytes + f.gzipBytes }),
    { bytes: 0, gzipBytes: 0 },
  );
}

function fmtBytes(n) {
  if (n == null) return "unknown";
  if (n < 1024) return `${n} B`;
  const kb = n / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 10 ? 1 : 2)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function npmPackUnpacked(pkgDir) {
  const r = spawnSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: pkgDir,
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
  });
  if (r.status !== 0) return { ok: false, error: (r.stderr || r.stdout || "npm pack failed").trim().slice(0, 400) };
  try {
    const out = r.stdout.trim();
    // npm may emit logs before JSON; find last JSON value.
    let parsed = null;
    for (let i = out.lastIndexOf("["); i >= 0; i = out.lastIndexOf("[", i - 1)) {
      try { parsed = JSON.parse(out.slice(i)); break; } catch {}
    }
    if (!parsed) {
      for (let i = out.lastIndexOf("{"); i >= 0; i = out.lastIndexOf("{", i - 1)) {
        try { parsed = JSON.parse(out.slice(i)); break; } catch {}
      }
    }
    if (!parsed) parsed = JSON.parse(out);
    let entry = Array.isArray(parsed) ? parsed[0] : parsed;
    if (entry && typeof entry === "object" && entry.unpackedSize == null) {
      const values = Object.values(entry).filter((v) => v && typeof v === "object" && ("unpackedSize" in v || "size" in v));
      if (values.length === 1) entry = values[0];
    }
    return { ok: true, unpackedSize: entry?.unpackedSize ?? null, filename: entry?.filename ?? null };
  } catch (e) {
    return { ok: false, error: `parse error: ${String(e).slice(0, 200)}` };
  }
}

const measuredAt = new Date().toISOString();
const environment = {
  node: process.version,
  platform: process.platform,
  arch: process.arch,
};

const tokenCssFiles = walk(join(root, "packages/tokens/dist"), [".css"]).map(measureFile);
const adminAssetFiles = walk(join(root, "apps/admin/dist/assets"), [".js", ".css"]).map(measureFile);
const adminJs = adminAssetFiles.filter((f) => f.path.endsWith(".js"));
const adminCss = adminAssetFiles.filter((f) => f.path.endsWith(".css"));
const adminMaxJs = adminJs.reduce((m, f) => (f.bytes > (m?.bytes ?? -1) ? f : m), null);
const adminMaxCss = adminCss.reduce((m, f) => (f.bytes > (m?.bytes ?? -1) ? f : m), null);

const jupiterCss = tokenCssFiles.find((f) => f.path.endsWith("jupiter.css")) || null;
const tokensPkg = npmPackUnpacked(join(root, "packages/tokens"));
const uiPkg = npmPackUnpacked(join(root, "packages/ui"));
const installMeasured = tokensPkg.ok && uiPkg.ok && tokensPkg.unpackedSize != null && uiPkg.unpackedSize != null;
const installUnpacked = installMeasured ? tokensPkg.unpackedSize + uiPkg.unpackedSize : null;

function budget(def) {
  const current = def.measure();
  const hasThreshold = def.threshold != null;
  const hasValue = current.value != null;
  const hasInventory = current.count != null || current.bytes != null;
  let status = "unknown";
  if (def.manual) status = "pending-manual";
  else if (hasThreshold && hasValue) status = current.value <= def.threshold ? "pass" : "fail";
  else if (hasValue || hasInventory) status = "measured";
  else status = "unknown";

  return {
    id: def.id,
    area: def.area,
    metric: def.metric,
    threshold: def.threshold,
    thresholdUnit: def.thresholdUnit,
    thresholdLabel: def.thresholdLabel,
    status,
    enforce: Boolean(def.enforce && hasThreshold && hasValue),
    manual: Boolean(def.manual),
    harness: def.harness ?? null,
    current,
    evidence: def.evidence(current),
    measuredAt: hasValue || hasInventory || def.manual ? measuredAt : null,
  };
}

const budgets = [
  budget({
    id: "core-js-gzip",
    area: "Core package JS",
    metric: "Minimal consumer JS bundle (gzip), app importing @belikh/jupiter-ui/core only",
    threshold: 60 * 1024,
    thresholdUnit: "gzipBytes",
    thresholdLabel: "<= 60 KB gzip",
    enforce: false,
    measure: () => ({ value: null, bytes: null, gzipBytes: null, source: "no clean consumer fixture build output in repo" }),
    evidence: () => "not measured; requires clean Vite consumer fixture importing @belikh/jupiter-ui/core only",
  }),
  budget({
    id: "core-css-gzip",
    area: "Core package CSS",
    metric: "Initial CSS bundle (gzip), tokens + core components",
    threshold: 35 * 1024,
    thresholdUnit: "gzipBytes",
    thresholdLabel: "<= 35 KB gzip",
    enforce: true,
    measure: () => ({
      value: jupiterCss?.gzipBytes ?? null,
      bytes: jupiterCss?.bytes ?? null,
      gzipBytes: jupiterCss?.gzipBytes ?? null,
      source: jupiterCss?.path ?? null,
    }),
    evidence: (c) => c.source ?? "packages/tokens/dist/jupiter.css missing; run package build",
  }),
  budget({
    id: "charts-js-gzip",
    area: "Charts",
    metric: "Additional JS (gzip) when importing @belikh/jupiter-ui/charts",
    threshold: 45 * 1024,
    thresholdUnit: "gzipBytes",
    thresholdLabel: "<= 45 KB gzip",
    enforce: false,
    measure: () => ({ value: null, bytes: null, gzipBytes: null, source: "no clean core-vs-charts consumer fixture build output in repo" }),
    evidence: () => "not measured; requires core-vs-charts consumer fixtures and gzip delta",
  }),
  budget({
    id: "charts-render-100pts",
    area: "Charts",
    metric: "Chart render/update cost, 100 points, 60 fps target",
    threshold: 16,
    thresholdUnit: "ms",
    thresholdLabel: "<= 16 ms render, <= 8 ms update",
    manual: true,
    harness: {
      type: "browser-bench",
      status: "pending",
      command: "node scripts/measure-performance.mjs --manual charts-render-100pts",
      fixture: "bench/charts-100pts (to be implemented)",
      notes: "Capture render/update median+p95 with Performance API/Playwright on representative runner.",
    },
    measure: () => ({ value: null, unit: "ms", renderMs: null, updateMs: null, source: "manual harness pending" }),
    evidence: () => "manual/pending; browser benchmark harness not implemented",
  }),
  budget({
    id: "icons-route-payload",
    area: "Icons/graphics",
    metric: "Icon/spot asset payload per route (gzip/transfer), lazy-loaded",
    threshold: 20 * 1024,
    thresholdUnit: "gzipBytes",
    thresholdLabel: "<= 20 KB initial, <= 100 KB route",
    enforce: false,
    measure: () => ({ value: null, bytes: null, gzipBytes: null, source: "no route-level network payload capture in repo" }),
    evidence: () => "not measured; requires Playwright route network capture on representative routes",
  }),
  budget({
    id: "table-render-100",
    area: "Tables",
    metric: "DataTable render, 100 rows, comfortable mode",
    threshold: 100,
    thresholdUnit: "ms",
    thresholdLabel: "<= 100 ms",
    manual: true,
    harness: {
      type: "browser-bench",
      status: "pending",
      command: "node scripts/measure-performance.mjs --manual table-render-100",
      fixture: "bench/datatable-100 (to be implemented)",
      notes: "Use React profiler/browser performance marks in deterministic fixture.",
    },
    measure: () => ({ value: null, unit: "ms", source: "manual harness pending" }),
    evidence: () => "manual/pending; table benchmark harness not implemented",
  }),
  budget({
    id: "table-render-10k-virtual",
    area: "Tables",
    metric: "DataTable render, 10,000 rows, virtualised",
    threshold: 300,
    thresholdUnit: "ms",
    thresholdLabel: "<= 300 ms initial, <= 16 ms scroll frame budget",
    manual: true,
    harness: {
      type: "browser-bench",
      status: "pending",
      command: "node scripts/measure-performance.mjs --manual table-render-10k-virtual",
      fixture: "bench/datatable-10k-virtual (to be implemented)",
      notes: "Measure initial render and scroll-frame p95 in virtualised fixture.",
    },
    measure: () => ({ value: null, unit: "ms", initialMs: null, scrollP95Ms: null, source: "manual harness pending" }),
    evidence: () => "manual/pending; virtualised table benchmark harness not implemented",
  }),
  budget({
    id: "table-render-100k-server",
    area: "Tables",
    metric: "DataTable render, 100,000 rows, server/virtual mode",
    threshold: 500,
    thresholdUnit: "ms",
    thresholdLabel: "<= 500 ms initial, <= 16 ms scroll frame budget",
    manual: true,
    harness: {
      type: "browser-bench",
      status: "pending",
      command: "node scripts/measure-performance.mjs --manual table-render-100k-server",
      fixture: "bench/datatable-100k-server (to be implemented)",
      notes: "Mock server adapter; confirm no full-DOM row mount; capture initial render and scroll p95.",
    },
    measure: () => ({ value: null, unit: "ms", initialMs: null, scrollP95Ms: null, source: "manual harness pending" }),
    evidence: () => "manual/pending; server/virtual table benchmark harness not implemented",
  }),
  budget({
    id: "package-install-unpacked",
    area: "Package install",
    metric: "Minimal package install size (@belikh/jupiter-tokens + @belikh/jupiter-ui + peers excluded)",
    threshold: 2 * 1024 * 1024,
    thresholdUnit: "bytes",
    thresholdLabel: "<= 2 MB unpacked",
    enforce: true,
    measure: () => ({
      value: installUnpacked,
      bytes: installUnpacked,
      gzipBytes: null,
      source: installMeasured ? "npm pack --dry-run --json (tokens+ui)" : null,
      detail: {
        tokens: tokensPkg.ok ? { unpackedSize: tokensPkg.unpackedSize, filename: tokensPkg.filename } : { error: tokensPkg.error },
        ui: uiPkg.ok ? { unpackedSize: uiPkg.unpackedSize, filename: uiPkg.filename } : { error: uiPkg.error },
      },
    }),
    evidence: (c) => c.source ?? `npm pack unavailable/failed: tokens=${tokensPkg.error ?? "ok"} ui=${uiPkg.error ?? "ok"}`,
  }),
  budget({
    id: "consumer-tti",
    area: "Consumer TTI",
    metric: "Time-to-interactive, minimal consumer route, representative CI runner",
    threshold: 2500,
    thresholdUnit: "ms",
    thresholdLabel: "<= 2.5 s",
    manual: true,
    harness: {
      type: "browser-trace",
      status: "pending",
      command: "node scripts/measure-performance.mjs --manual consumer-tti",
      fixture: "examples/consumer or clean fixture route (to be implemented)",
      notes: "Capture Playwright+Lighthouse/trace on built consumer fixture; record environment details.",
    },
    measure: () => ({ value: null, unit: "ms", source: "manual harness pending" }),
    evidence: () => "manual/pending; consumer TTI trace harness not implemented",
  }),
  budget({
    id: "route-chunk-growth",
    area: "Route growth",
    metric: "Route chunk growth per PR",
    threshold: 10 * 1024,
    thresholdUnit: "gzipBytes",
    thresholdLabel: "<= 10 KB gzip regression without justification",
    enforce: false,
    measure: () => ({ value: null, bytes: null, gzipBytes: null, source: "no PR baseline comparison wired" }),
    evidence: () => "not measured; requires committed/CI baseline comparison per PR",
  }),
  budget({
    id: "admin-max-js-chunk",
    area: "Showcase/admin chunk",
    metric: "Monolithic admin/showcase chunk",
    threshold: 2 * 1024 * 1024,
    thresholdUnit: "bytes",
    thresholdLabel: "no > 2 MB monolithic chunk",
    enforce: true,
    measure: () => ({
      value: adminMaxJs?.bytes ?? null,
      bytes: adminMaxJs?.bytes ?? null,
      gzipBytes: adminMaxJs?.gzipBytes ?? null,
      source: adminMaxJs?.path ?? null,
    }),
    evidence: (c) => c.source ?? "apps/admin/dist/assets missing; run admin build",
  }),
  budget({
    id: "build-release-time",
    area: "Build/release",
    metric: "Package build and release time",
    threshold: 10 * 60 * 1000,
    thresholdUnit: "ms",
    thresholdLabel: "<= 10 min CI package build, <= 20 min release job",
    manual: true,
    harness: {
      type: "ci-duration",
      status: "pending",
      command: "node scripts/measure-performance.mjs --manual build-release-time",
      fixture: "CI workflow timings",
      notes: "Record CI job durations from workflow run metadata/artifacts; alert on regression trend.",
    },
    measure: () => ({ value: null, unit: "ms", source: "manual harness pending" }),
    evidence: () => "manual/pending; CI duration capture not wired",
  }),
  budget({
    id: "generated-asset-growth",
    area: "Generated assets",
    metric: "Generated asset count and total size",
    threshold: null,
    thresholdUnit: "percent",
    thresholdLabel: "track; no unreviewed growth > 10%",
    enforce: false,
    measure: () => {
      const files = [
        ...walk(join(root, "packages/tokens/dist"), [".css", ".js", ".json", ".html", ".sh", ".yaml", ".sty"]),
        ...walk(join(root, "packages/graphics/dist"), [".svg", ".js", ".json"]),
      ].map(measureFile);
      const totals = sum(files);
      return { value: null, count: files.length, bytes: totals.bytes, gzipBytes: totals.gzipBytes, source: "packages/*/dist generated outputs" };
    },
    evidence: (c) => c.source,
  }),
];

if (manualId) {
  const b = budgets.find((x) => x.id === manualId);
  if (!b) {
    console.error(`Unknown manual budget id: ${manualId}`);
    console.error(`Known ids: ${budgets.map((x) => x.id).join(", ")}`);
    process.exit(1);
  }
  if (!b.manual) {
    console.error(`Budget ${manualId} is not manual/pending; run without --manual.`);
    process.exit(1);
  }
  const payload = { id: b.id, status: "pending-manual", harness: b.harness, message: "Manual harness not implemented; no measurement recorded." };
  if (jsonOut) console.log(JSON.stringify(payload, null, 2));
  else console.log(`Manual harness pending: ${b.id}\n  command: ${b.harness?.command ?? ""}\n  fixture: ${b.harness?.fixture ?? ""}\n  status: ${b.harness?.status ?? "pending"}\n  No measurement recorded.`);
  process.exit(0);
}

const report = {
  schemaVersion: 1,
  kind: "jupiter-performance-baseline",
  measuredAt,
  environment,
  command: "node scripts/measure-performance.mjs",
  checkOnly,
  distInventory: {
    tokenCss: {
      count: tokenCssFiles.length,
      totalBytes: sum(tokenCssFiles).bytes,
      totalGzipBytes: sum(tokenCssFiles).gzipBytes,
      files: tokenCssFiles,
    },
    adminAssets: {
      jsCount: adminJs.length,
      cssCount: adminCss.length,
      jsTotalBytes: sum(adminJs).bytes,
      jsTotalGzipBytes: sum(adminJs).gzipBytes,
      cssTotalBytes: sum(adminCss).bytes,
      cssTotalGzipBytes: sum(adminCss).gzipBytes,
      maxJs: adminMaxJs,
      maxCss: adminMaxCss,
    },
  },
  budgets,
  summary: {
    total: budgets.length,
    pass: budgets.filter((b) => b.status === "pass").length,
    fail: budgets.filter((b) => b.status === "fail").length,
    measured: budgets.filter((b) => b.status === "measured").length,
    unknown: budgets.filter((b) => b.status === "unknown").length,
    pendingManual: budgets.filter((b) => b.status === "pending-manual").length,
  },
};

const failures = budgets.filter((b) => b.status === "fail");

if (!checkOnly) {
  mkdirSync(dirname(baselinePath), { recursive: true });
  writeFileSync(baselinePath, JSON.stringify(report, null, 2) + "\n");
}

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Performance measurement ${checkOnly ? "(check)" : "written"}: ${relative(root, baselinePath)}`);
  console.log(`  measuredAt: ${measuredAt}`);
  for (const b of budgets) {
    let cur = "unknown";
    if (b.current.value != null) {
      if (b.thresholdUnit === "gzipBytes") cur = `${fmtBytes(b.current.value)} gzip`;
      else if (b.thresholdUnit === "bytes") cur = `${fmtBytes(b.current.value)}`;
      else if (b.thresholdUnit === "ms") cur = `${b.current.value} ms`;
      else cur = String(b.current.value);
    } else if (b.current.count != null) {
      cur = `${b.current.count} files / ${fmtBytes(b.current.bytes)} (${fmtBytes(b.current.gzipBytes)} gzip)`;
    }
    console.log(`  [${b.status}] ${b.id}: ${cur} (budget ${b.thresholdLabel})`);
  }
  console.log(`  summary: ${report.summary.pass} pass, ${report.summary.fail} fail, ${report.summary.measured} measured, ${report.summary.unknown} unknown, ${report.summary.pendingManual} pending-manual`);
  if (failures.length) {
    console.error(`Performance budget failures:\n  ${failures.map((f) => `${f.id}: ${JSON.stringify(f.current)} > ${f.thresholdLabel}`).join("\n  ")}`);
  }
}

if (failures.length) process.exit(1);
