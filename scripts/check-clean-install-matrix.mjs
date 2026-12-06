#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const reportPath = flag("--report", "");
const keep = args.includes("--keep");
const tmp = mkdtempSync(join(tmpdir(), "jp-clean-install-"));
const packDir = join(tmp, "packs");
mkdirSync(packDir, { recursive: true });

const run = (cmd, cmdArgs, cwd, timeout = 300000) => {
  try {
    const out = execFileSync(cmd, cmdArgs, { cwd, stdio: "pipe", timeout, env: { ...process.env, npm_config_loglevel: "error" } });
    return { ok: true, out: out.toString(), err: "" };
  } catch (e) {
    return { ok: false, out: e.stdout?.toString() || "", err: e.stderr?.toString() || e.message, code: e.status ?? 1 };
  }
};

const results = { ok: true, generatedAt: new Date().toISOString(), tmp, packDir, packages: [], consumers: [] };

function packPackages() {
  const pkgs = ["tokens", "graphics", "ui"];
  for (const p of pkgs) {
    const dir = join(root, "packages", p);
    const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
    const preflight = [];
    if (p === "tokens") {
      for (const f of ["dist/jupiter-tokens.css", "dist/jupiter-components.css", "dist/jupiter.css"]) {
        if (!existsSync(join(dir, f))) preflight.push(`missing ${f}`);
      }
    }
    if (p === "ui") {
      if (!existsSync(join(dir, "src/kit.tsx"))) preflight.push("missing src/kit.tsx");
    }
    const r = run("npm", ["pack", "--silent", "--pack-destination", packDir], dir);
    const tgz = r.out.trim().split("\n").pop() || "";
    const tgzPath = tgz ? (tgz.startsWith("/") ? tgz : join(packDir, tgz)) : "";
    const exists = tgzPath && existsSync(tgzPath);
    const entry = { package: pkg.name, dir: `packages/${p}`, tgz: tgzPath, ok: r.ok && exists && preflight.length === 0, preflight, pack: { ok: r.ok, err: r.err.slice(-500) } };
    results.packages.push(entry);
    if (!entry.ok) results.ok = false;
  }
}

function writeConsumer(name, files) {
  const dir = join(tmp, name);
  mkdirSync(dir, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const p = join(dir, rel);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, content);
  }
  return dir;
}

function tarball(name) {
  const found = results.packages.find((p) => p.package === name);
  return found?.tgz || "";
}

function record(name, dir, steps) {
  const ok = steps.every((s) => s.ok);
  results.consumers.push({ name, dir, ok, steps });
  if (!ok) results.ok = false;
}

function reactVite() {
  const tTokens = tarball("@belikh/jupiter-tokens");
  const tUi = tarball("@belikh/jupiter-ui");
  const tGfx = tarball("@belikh/jupiter-graphics");
  const dir = writeConsumer("react-vite", {
    "package.json": JSON.stringify({
      name: "clean-consumer-react-vite",
      private: true,
      version: "0.0.0",
      type: "module",
      scripts: { build: "vite build" },
      dependencies: {
        "@belikh/jupiter-tokens": `file:${tTokens}`,
        "@belikh/jupiter-ui": `file:${tUi}`,
        "@belikh/jupiter-graphics": `file:${tGfx}`,
        react: "19.2.8",
        "react-dom": "19.2.8",
        "react-router-dom": "7.18.4"
      },
      devDependencies: {
        "@vitejs/plugin-react": "6.0.4",
        typescript: "7.0.2",
        vite: "8.1.5",
        "@types/react": "19.2.17",
        "@types/react-dom": "19.2.3"
      }
    }, null, 2),
    "tsconfig.json": JSON.stringify({
      compilerOptions: { target: "ES2022", module: "ESNext", moduleResolution: "Bundler", jsx: "react-jsx", strict: true, skipLibCheck: true, types: ["vite/client"] },
      include: ["src"]
    }, null, 2),
    "vite.config.ts": `import { defineConfig } from "vite";\nimport react from "@vitejs/plugin-react";\nexport default defineConfig({ plugins: [react()] });\n`,
    "index.html": `<!doctype html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>Clean install</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>\n`,
    "src/main.tsx": `import { StrictMode } from "react";\nimport { createRoot } from "react-dom/client";\nimport { BrowserRouter } from "react-router-dom";\nimport "@belikh/jupiter-tokens/tokens.css";\nimport "@belikh/jupiter-tokens/components.css";\nimport { PrefsProvider } from "@belikh/jupiter-ui/store";\nimport { Badge, Btn, PageHeader, Panel } from "@belikh/jupiter-ui/kit";\nimport { DataTable, type Col } from "@belikh/jupiter-ui/DataTable";\n\ntype Row = { id: string; name: string; status: string };\nconst rows: Row[] = [{ id: "a", name: "First", status: "ok" }];\nconst cols: Col<Row>[] = [{ key: "id", header: "ID" }, { key: "name", header: "Name", editor: { type: "text" } }, { key: "status", header: "Status" }];\n\ncreateRoot(document.getElementById("root")!).render(\n  <StrictMode>\n    <PrefsProvider>\n      <BrowserRouter>\n        <main style={{ padding: "var(--jp-space-5)" }}>\n          <PageHeader title="Clean install" desc="Packed tarballs" />\n          <Panel title="Components"><div className="adm-row"><Btn variant="primary">Primary</Btn><Badge s="ok">ok</Badge></div></Panel>\n          <Panel title="Table"><DataTable rows={rows} cols={cols} ariaLabel="Consumer table" onCommit={() => null} /></Panel>\n        </main>\n      </BrowserRouter>\n    </PrefsProvider>\n  </StrictMode>\n);\n`
  });
  const steps = [];
  steps.push({ name: "npm install", ...run("npm", ["install", "--no-audit", "--no-fund"], dir, 600000) });
  if (steps[0].ok) steps.push({ name: "npm run build", ...run("npm", ["run", "build"], dir, 300000) });
  else steps.push({ name: "npm run build", ok: false, out: "", err: "skipped: install failed", code: 1 });
  record("react-vite-clean", dir, steps);
}

function plainHtml() {
  const tTokens = tarball("@belikh/jupiter-tokens");
  const dir = writeConsumer("plain-html", {
    "package.json": JSON.stringify({ name: "clean-consumer-plain-html", private: true, version: "0.0.0", scripts: { check: "node check.mjs" }, dependencies: { "@belikh/jupiter-tokens": `file:${tTokens}` } }, null, 2),
    "index.html": `<!doctype html><html lang="en" data-theme="dark"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>Plain HTML clean install</title><link rel="stylesheet" href="./node_modules/@belikh/jupiter-tokens/dist/jupiter-tokens.css" /><link rel="stylesheet" href="./node_modules/@belikh/jupiter-tokens/dist/jupiter-components.css" /><link rel="stylesheet" href="./styles.css" /></head><body><main><h1>Plain HTML / CSS consumer</h1><div class="demo-row"><button class="jp-btn jp-btn--primary" type="button">Primary</button><button class="jp-btn jp-btn--secondary" type="button">Secondary</button><span class="jp-badge jp-badge--ok">ok</span></div></main></body></html>\n`,
    "styles.css": `body{margin:0;font-family:var(--jp-font-sans);background:var(--jp-bg);color:var(--jp-text);}main{padding:var(--jp-space-5);}.demo-row{display:flex;gap:var(--jp-space-3);align-items:center;}\n`,
    "check.mjs": `import { existsSync, readFileSync } from "node:fs";\nconst html = readFileSync("index.html","utf8");\nconst refs = ["./node_modules/@belikh/jupiter-tokens/dist/jupiter-tokens.css","./node_modules/@belikh/jupiter-tokens/dist/jupiter-components.css","./styles.css"];\nconst bad=[];\nfor(const r of refs){ if(!html.includes(r)) bad.push("missing ref: "+r); if(!existsSync(r)) bad.push("missing file: "+r); }\nif(bad.length){ console.error(bad.join("\\n")); process.exit(1); }\nconsole.log("plain-html clean install ok");\n`
  });
  const steps = [];
  steps.push({ name: "npm install", ...run("npm", ["install", "--no-audit", "--no-fund"], dir, 300000) });
  if (steps[0].ok) steps.push({ name: "npm run check", ...run("npm", ["run", "check"], dir, 60000) });
  else steps.push({ name: "npm run check", ok: false, out: "", err: "skipped: install failed", code: 1 });
  record("plain-html-clean", dir, steps);
}

try {
  packPackages();
  const packsOk = results.packages.every((p) => p.ok);
  if (packsOk) {
    reactVite();
    plainHtml();
  } else {
    results.consumers.push({ name: "react-vite-clean", ok: false, steps: [{ name: "pack", ok: false, err: "pack failed", out: "" }] });
    results.consumers.push({ name: "plain-html-clean", ok: false, steps: [{ name: "pack", ok: false, err: "pack failed", out: "" }] });
    results.ok = false;
  }
} finally {
  results.summary = {
    packages: { total: results.packages.length, ok: results.packages.filter((p) => p.ok).length },
    consumers: { total: results.consumers.length, ok: results.consumers.filter((c) => c.ok).length },
    ok: results.ok,
  };
  const json = JSON.stringify(results, null, 2);
  if (reportPath) {
    const rp = resolve(reportPath);
    mkdirSync(dirname(rp), { recursive: true });
    writeFileSync(rp, json);
  }
  console.log(json);
  if (!keep) rmSync(tmp, { recursive: true, force: true });
}
process.exit(results.ok ? 0 : 1);
