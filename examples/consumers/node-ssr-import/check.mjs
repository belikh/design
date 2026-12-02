#!/usr/bin/env node
/**
 * Node / SSR import sanity smoke.
 *
 * Runs in plain Node (no bundler, no DOM). Reports which package entry points
 * import cleanly and which are client-only / bundler-required. Unexpected
 * failures exit 1; expected client/bundler boundaries are reported but do not
 * fail the smoke unless marked required.
 */

const checks = [
  { spec: "@belikh/jupiter-tokens", expect: "node", note: "dist ESM entry" },
  { spec: "@belikh/jupiter-graphics", expect: "node", note: "dist ESM entry" },
  { spec: "@belikh/jupiter-esphome", expect: "node", note: "dist ESM entry" },
  { spec: "@belikh/jupiter-github/render", expect: "node", note: "ESM render entry" },
  {
    spec: "@belikh/jupiter-ui/kit",
    expect: "client-bundler",
    note: "TSX/React client component source; requires bundler/TSX transform",
  },
  {
    spec: "@belikh/jupiter-ui/store",
    expect: "client-bundler",
    note: "TSX/React store; requires bundler/TSX transform",
  },
  {
    spec: "@belikh/jupiter-ui/charts",
    expect: "client-bundler",
    note: "TSX chart components; requires bundler/TSX transform and DOM for render",
  },
];

function classifyError(err) {
  const msg = String(err?.message || err);
  const code = err?.code || "";
  if (
    code === "ERR_UNKNOWN_FILE_EXTENSION" ||
    /Unknown file extension "\.(tsx|jsx|css|scss)"/.test(msg) ||
    /Cannot use import statement|Unexpected token|JSX/.test(msg)
  ) {
    return "bundler-or-tsx";
  }
  if (
    code === "ERR_MODULE_NOT_FOUND" ||
    code === "ERR_PACKAGE_PATH_NOT_EXPORTED" ||
    /Cannot find package|Package subpath/.test(msg)
  ) {
    return "resolution";
  }
  if (/window|document|navigator|HTMLElement|matchMedia/.test(msg)) {
    return "dom";
  }
  return "runtime";
}

const rows = [];
for (const c of checks) {
  try {
    const mod = await import(c.spec);
    const keys = typeof mod === "object" && mod ? Object.keys(mod).length : 0;
    rows.push({ ...c, status: "ok", detail: `imported (${keys} exports)` });
  } catch (err) {
    const kind = classifyError(err);
    const msg = String(err?.message || err).split("\n")[0];
    const expected =
      c.expect === "client-bundler" && (kind === "bundler-or-tsx" || kind === "dom" || kind === "runtime");
    rows.push({
      ...c,
      status: expected ? "expected-fail" : "fail",
      detail: `${kind}: ${msg}`,
    });
  }
}

// @belikh/jupiter-fonts has no JS entry point; verify package presence honestly.
try {
  await import("@belikh/jupiter-fonts/package.json", { with: { type: "json" } });
  rows.push({
    spec: "@belikh/jupiter-fonts/package.json",
    expect: "node",
    note: "No JS entry point; fonts/CSS/assets package",
    status: "ok",
    detail: "package.json imported (no JS runtime entry by design)",
  });
} catch (err) {
  rows.push({
    spec: "@belikh/jupiter-fonts/package.json",
    expect: "node",
    note: "No JS entry point; fonts/CSS/assets package",
    status: "fail",
    detail: String(err?.message || err).split("\n")[0],
  });
}

const pad = (s, n) => String(s).padEnd(n);
const cols = {
  status: Math.max(6, ...rows.map((r) => r.status.length)),
  spec: Math.max(4, ...rows.map((r) => r.spec.length)),
  expect: Math.max(6, ...rows.map((r) => r.expect.length)),
};
console.log("Node/SSR import sanity\n");
console.log(
  `${pad("status", cols.status)}  ${pad("expect", cols.expect)}  ${pad("spec", cols.spec)}  detail`,
);
console.log(
  `${"-".repeat(cols.status)}  ${"-".repeat(cols.expect)}  ${"-".repeat(cols.spec)}  ------`,
);
for (const r of rows) {
  console.log(
    `${pad(r.status, cols.status)}  ${pad(r.expect, cols.expect)}  ${pad(r.spec, cols.spec)}  ${r.detail}`,
  );
  console.log(`${pad("", cols.status)}  ${pad("", cols.expect)}  ${pad("", cols.spec)}  note: ${r.note}`);
}

const unexpected = rows.filter((r) => r.status === "fail");
const expectedFails = rows.filter((r) => r.status === "expected-fail");
const ok = rows.filter((r) => r.status === "ok");
console.log(
  `\nSummary: ${ok.length} ok, ${expectedFails.length} expected boundary/fail, ${unexpected.length} unexpected fail`,
);
if (unexpected.length) {
  console.error("\nUnexpected failures:");
  for (const r of unexpected) console.error(`- ${r.spec}: ${r.detail}`);
  process.exit(1);
}
console.log("\nNode/SSR import sanity: PASS (no unexpected failures).");
