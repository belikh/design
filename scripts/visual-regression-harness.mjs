#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { inflateSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "visual-regression/manifest.json");
const baselinesRoot = join(root, "visual-regression/baselines");
const outDir = join(root, ".visual-regression");
const args = process.argv.slice(2);
const has = (n) => args.includes(n);
const arg = (n) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : "";
};
const jsonOut = has("--json");
const update = has("--update");
const dryRun = has("--dry-run") || !arg("--url");
const onlyCase = arg("--case");
const baseUrl = arg("--url").replace(/\/$/, "");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

const DEFAULT_GRID = manifest.baselinePolicy?.diffThreshold?.grid ?? [24, 14];
const MEAN_LIMIT = manifest.baselinePolicy?.diffThreshold?.meanLuminanceDelta ?? 2.5;
const CELL_LIMIT = manifest.baselinePolicy?.diffThreshold?.maxCellDelta ?? 45;
const GX = DEFAULT_GRID[0];
const GY = DEFAULT_GRID[1];

function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function variantId(v) {
  const parts = [
    v.viewport?.name ?? `${v.viewport?.width}x${v.viewport?.height}`,
    v.theme ?? "light",
    v.contrast && v.contrast !== "normal" ? `contrast-${v.contrast}` : null,
    v.reducedMotion ? "reduced-motion" : null,
    v.zoom ? `zoom-${v.zoom}` : null,
  ].filter(Boolean);
  return parts.map(slug).join("__");
}

function caseVariants(c) {
  return (c.variants ?? []).map((v) => ({ ...v, id: variantId(v) }));
}

function selectedCases() {
  const cases = manifest.cases ?? [];
  return onlyCase ? cases.filter((c) => c.id === onlyCase) : cases;
}

function decodePng(buf) {
  let o = 8, w = 0, h = 0, ct = 0;
  const idat = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o);
    const type = buf.toString("ascii", o + 4, o + 8);
    const d = buf.subarray(o + 8, o + 8 + len);
    if (type === "IHDR") {
      w = d.readUInt32BE(0); h = d.readUInt32BE(4);
      if (d[8] !== 8 || d[12] !== 0) throw new Error("unsupported PNG bit depth/interlace");
      ct = d[9];
    } else if (type === "IDAT") idat.push(d);
    o += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0;
  if (!bpp) throw new Error(`unsupported PNG colour type ${ct}`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[dst + x - bpp] : 0;
      const b = y ? px[dst - stride + x] : 0;
      const c = x >= bpp && y ? px[dst - stride + x - bpp] : 0;
      let v = raw[src + x];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      px[dst + x] = v & 255;
    }
  }
  return { w, h, bpp, px };
}

function grid({ w, h, bpp, px }) {
  const sum = new Float64Array(GX * GY);
  const cnt = new Float64Array(GX * GY);
  for (let y = 0; y < h; y++) {
    const gy = Math.min(GY - 1, Math.floor((y * GY) / h));
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * bpp;
      const gx = Math.min(GX - 1, Math.floor((x * GX) / w));
      const idx = gy * GX + gx;
      sum[idx] += 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
      cnt[idx]++;
    }
  }
  return Buffer.from(Array.from(sum, (s, i) => Math.round(s / cnt[i]))).toString("base64");
}

function diff(a, b) {
  const A = Buffer.from(a, "base64");
  const B = Buffer.from(b, "base64");
  const len = Math.min(A.length, B.length);
  let t = 0, m = 0;
  for (let i = 0; i < len; i++) {
    const d = Math.abs(A[i] - B[i]);
    t += d; m = Math.max(m, d);
  }
  return { mean: len ? t / len : 0, max: m, comparable: A.length === B.length };
}

async function loadPlaywright() {
  const attempts = [
    "playwright-core",
    pathToFileURL(join(root, "node_modules/playwright-core/index.mjs")).href,
    pathToFileURL(join(root, "apps/admin/node_modules/playwright-core/index.mjs")).href,
  ];
  let lastErr;
  for (const spec of attempts) {
    try {
      const mod = await import(spec);
      if (mod.chromium) return mod;
    } catch (e) {
      lastErr = e;
    }
  }
  const err = new Error(`playwright-core not available: ${String(lastErr?.message ?? lastErr)}`);
  err.code = "PLAYWRIGHT_UNAVAILABLE";
  throw err;
}

function fixtureUrl(c) {
  if (/^https?:\/\//.test(c.fixture ?? "")) return c.fixture;
  if (!baseUrl) return null;
  const f = String(c.fixture ?? "").replace(/^\//, "");
  return `${baseUrl}/${f}`;
}

async function captureCase(browser, c, v) {
  const url = fixtureUrl(c);
  if (!url) return { status: "skipped", reason: "no --url and fixture is not absolute" };
  const context = await browser.newContext({
    viewport: { width: v.viewport.width, height: v.viewport.height },
    deviceScaleFactor: v.zoom ?? 1,
    reducedMotion: v.reducedMotion ? "reduce" : "no-preference",
    colorScheme: v.theme === "dark" ? "dark" : "light",
  });
  await context.addInitScript((state) => {
    try {
      localStorage.setItem("jp-theme", state.theme);
      localStorage.setItem("jp-density", state.density ?? "comfortable");
      localStorage.setItem("jp-contrast", state.contrast ?? "normal");
    } catch { /* ignore */ }
  }, { theme: v.theme ?? "light", density: v.density ?? "comfortable", contrast: v.contrast ?? "normal" });
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: "load", timeout: 60000 });
    await page.waitForTimeout(300);
    await page.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
    await page.waitForTimeout(200);
    mkdirSync(join(outDir, c.id), { recursive: true });
    const file = join(outDir, c.id, `${v.id}.png`);
    await page.screenshot({ path: file, fullPage: false });
    const g = grid(decodePng(readFileSync(file)));
    return { status: "captured", file: relative(root, file), grid: g };
  } finally {
    await page.close();
    await context.close();
  }
}

function baselineFile(c, v) {
  return join(baselinesRoot, c.id, `${v.id}.png`);
}
function baselineMetaFile(c, v) {
  return join(baselinesRoot, c.id, `${v.id}.json`);
}

function compareOrUpdate(c, v, captured) {
  const bFile = baselineFile(c, v);
  const bMeta = baselineMetaFile(c, v);
  if (update) {
    mkdirSync(dirname(bFile), { recursive: true });
    writeFileSync(bFile, readFileSync(join(root, captured.file)));
    writeFileSync(bMeta, JSON.stringify({ caseId: c.id, variantId: v.id, grid: captured.grid, updatedAt: new Date().toISOString(), fixture: c.fixture }, null, 2) + "\n");
    return { status: "baseline-updated" };
  }
  if (!existsSync(bMeta) && !existsSync(bFile)) return { status: "missing-baseline" };
  let oldGrid = null;
  if (existsSync(bMeta)) {
    try { oldGrid = JSON.parse(readFileSync(bMeta, "utf8")).grid; } catch { oldGrid = null; }
  }
  if (!oldGrid && existsSync(bFile)) oldGrid = grid(decodePng(readFileSync(bFile)));
  if (!oldGrid) return { status: "missing-baseline" };
  const d = diff(oldGrid, captured.grid);
  if (!d.comparable) return { status: "diff-error", reason: "grid size mismatch" };
  if (d.mean > MEAN_LIMIT || d.max > CELL_LIMIT) return { status: "changed", mean: Number(d.mean.toFixed(2)), max: d.max };
  return { status: "ok", mean: Number(d.mean.toFixed(2)), max: d.max };
}

function summarize(results) {
  const counts = {};
  for (const r of results) counts[r.status] = (counts[r.status] ?? 0) + 1;
  return counts;
}

async function main() {
  const cases = selectedCases();
  if (onlyCase && cases.length === 0) {
    console.error(`No case found: ${onlyCase}`);
    process.exit(1);
  }

  const plan = cases.map((c) => ({ id: c.id, surface: c.surface, status: c.status, priority: c.priority, fixture: c.fixture, variants: caseVariants(c).map((v) => v.id) }));

  if (dryRun) {
    const report = {
      mode: "dry-run",
      manifest: relative(root, manifestPath),
      baselineDir: relative(root, baselinesRoot),
      cases: plan,
      counts: {
        cases: cases.length,
        variants: plan.reduce((n, c) => n + c.variants.length, 0),
        notCapturedCases: cases.filter((c) => c.status === "not-captured").length,
      },
      notes: [
        "No screenshots captured. Provide --url <fixture-base-url> to capture/compare.",
        "No fake baselines written.",
        baseUrl ? `Base URL: ${baseUrl}` : "Base URL missing.",
      ],
    };
    if (jsonOut) console.log(JSON.stringify(report, null, 2));
    else {
      console.log("Visual regression harness dry-run.");
      console.log(`  manifest: ${report.manifest}`);
      console.log(`  cases: ${report.counts.cases}, variants: ${report.counts.variants}, not-captured cases: ${report.counts.notCapturedCases}`);
      for (const c of plan) console.log(`  - ${c.id} [${c.priority}] ${c.status} variants=${c.variants.length} fixture=${c.fixture}`);
      console.log("  no screenshots captured; no baselines written");
    }
    return;
  }

  let playwright;
  try {
    playwright = await loadPlaywright();
  } catch (e) {
    const report = { mode: "dry-run", reason: e.message, cases: plan };
    if (jsonOut) console.log(JSON.stringify(report, null, 2));
    else {
      console.error(`Visual regression harness: ${e.message}`);
      console.error("Dry-run only. Install playwright-core and provide browser to capture.");
    }
    process.exit(2);
  }

  const executablePath = process.env.CHROMIUM || process.env.PLAYWRIGHT_CHROMIUM || undefined;
  const launchOpts = { args: ["--no-sandbox", "--disable-gpu", "--hide-scrollbars"] };
  if (executablePath) launchOpts.executablePath = executablePath;
  let browser;
  try {
    browser = await playwright.chromium.launch(launchOpts);
  } catch (e) {
    const msg = String(e?.message ?? e);
    const report = { mode: "dry-run", reason: `browser launch failed: ${msg}`, cases: plan };
    if (jsonOut) console.log(JSON.stringify(report, null, 2));
    else console.error(`Visual regression harness: browser launch failed.\n${msg}\nDry-run only.`);
    process.exit(2);
  }

  const results = [];
  try {
    for (const c of cases) {
      for (const v of caseVariants(c)) {
        const key = `${c.id}/${v.id}`;
        try {
          const captured = await captureCase(browser, c, v);
          if (captured.status !== "captured") {
            results.push({ caseId: c.id, variantId: v.id, status: captured.status, reason: captured.reason });
            continue;
          }
          const cmp = compareOrUpdate(c, v, captured);
          results.push({ caseId: c.id, variantId: v.id, file: captured.file, ...cmp });
        } catch (e) {
          results.push({ caseId: c.id, variantId: v.id, status: "error", reason: String(e?.message ?? e).split("\n")[0] });
        }
      }
    }
  } finally {
    await browser.close();
  }

  const counts = summarize(results);
  const report = { mode: update ? "update" : "compare", baseUrl, manifest: relative(root, manifestPath), results, counts };
  if (jsonOut) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(`Visual regression harness ${report.mode}.`);
    console.log(`  cases: ${cases.length}, variants: ${results.length}`);
    for (const [k, v] of Object.entries(counts)) console.log(`  ${k}: ${v}`);
    for (const r of results.filter((r) => !["ok", "baseline-updated"].includes(r.status))) {
      console.log(`  - ${r.caseId}/${r.variantId}: ${r.status}${r.reason ? ` (${r.reason})` : ""}${r.mean !== undefined ? ` mean=${r.mean} max=${r.max}` : ""}`);
    }
  }
  const bad = results.some((r) => ["changed", "error", "diff-error"].includes(r.status));
  const missing = results.some((r) => r.status === "missing-baseline");
  if (bad || (!update && missing)) process.exit(1);
}

main().catch((e) => {
  console.error(String(e?.stack ?? e));
  process.exit(1);
});
