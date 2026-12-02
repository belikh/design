# Performance budgets

Status: **baseline captured (partial enforcement)**. Real dist-asset measurements are recorded by `scripts/measure-performance.mjs` in `performance/baseline.json`. Runtime/browser/CI metrics are manual/pending with harness hooks; unknown values are honest, not fabricated.

## Budget targets

| Area | Metric | Budget | Current | Evidence | Measurement plan |
| --- | --- | ---: | --- | --- | --- |
| Core package JS | Minimal consumer JS bundle (gzip), app importing `@belikh/jupiter-ui/core` only | <= 60 KB | unknown | not measured; requires clean Vite consumer fixture importing `@belikh/jupiter-ui/core` only | Build clean Vite consumer fixture; record `dist/assets/*.js` gzip size in CI artifact. |
| Core package CSS | Initial CSS bundle (gzip), tokens + core components | <= 35 KB | 12.46 KB gzip (pass, 2026-12-02) | `packages/tokens/dist/jupiter.css` (112700 B, 12756 B gzip) | Measured by `node scripts/measure-performance.mjs` from built token dist output. |
| Charts | Additional JS (gzip) when importing `@belikh/jupiter-ui/charts` | <= 45 KB | unknown | not measured; requires core-vs-charts consumer fixtures and gzip delta | Separate consumer fixture importing charts entry; compare against core-only bundle. |
| Charts | Chart render/update cost, 100 points, 60 fps target | <= 16 ms render, <= 8 ms update | manual/pending | manual/pending; browser benchmark harness not implemented | Harness hook: `node scripts/measure-performance.mjs --manual charts-render-100pts`, fixture `bench/charts-100pts` (pending). Capture render/update median+p95 with Performance API/Playwright. |
| Icons/graphics | Icon/spot asset payload per route (gzip/transfer), lazy-loaded | <= 20 KB initial, <= 100 KB route | unknown | not measured; requires Playwright route network capture on representative routes | Measure network payload in Playwright for representative routes; track SVG asset count/size. |
| Tables | DataTable render, 100 rows, comfortable mode | <= 100 ms | manual/pending | manual/pending; table benchmark harness not implemented | Harness hook: `node scripts/measure-performance.mjs --manual table-render-100`, fixture `bench/datatable-100` (pending). Use React profiler/browser performance marks. |
| Tables | DataTable render, 10,000 rows, virtualised | <= 300 ms initial, <= 16 ms scroll frame budget | manual/pending | manual/pending; virtualised table benchmark harness not implemented | Harness hook: `node scripts/measure-performance.mjs --manual table-render-10k-virtual`, fixture `bench/datatable-10k-virtual` (pending). Measure initial render and scroll-frame p95. |
| Tables | DataTable render, 100,000 rows, server/virtual mode | <= 500 ms initial, <= 16 ms scroll frame budget | manual/pending | manual/pending; server/virtual table benchmark harness not implemented | Harness hook: `node scripts/measure-performance.mjs --manual table-render-100k-server`, fixture `bench/datatable-100k-server` (pending). Mock server adapter; confirm no full-DOM row mount. |
| Package install | Minimal package install size (`@belikh/jupiter-tokens` + `@belikh/jupiter-ui` + peers excluded) | <= 2 MB unpacked | 1.01 MB unpacked (pass, 2026-12-02) | `npm pack --dry-run --json --ignore-scripts` (tokens 423052 B + ui 631755 B = 1054807 B) | Measured by `node scripts/measure-performance.mjs`; rerun after package content changes. |
| Consumer TTI | Time-to-interactive, minimal consumer route, representative CI runner | <= 2.5 s | manual/pending | manual/pending; consumer TTI trace harness not implemented | Harness hook: `node scripts/measure-performance.mjs --manual consumer-tti`, fixture `examples/consumer` or clean fixture (pending). Capture Playwright+Lighthouse/trace with environment details. |
| Route growth | Route chunk growth per PR | <= 10 KB gzip regression without justification | unknown | not measured; requires committed/CI baseline comparison per PR | Compare built chunk sizes against `performance/baseline.json` in CI; fail on unjustified regression. |
| Showcase/admin chunk | Monolithic admin/showcase chunk | no > 2 MB monolithic chunk | 591.74 KB max JS chunk (pass, 2026-12-02) | `apps/admin/dist/assets/index-aEka5TER.js` (605943 B, 187303 B gzip) | Measured by `node scripts/measure-performance.mjs` from `apps/admin/dist/assets/*.js`. |
| Build/release | Package build and release time | <= 10 min CI package build, <= 20 min release job | manual/pending | manual/pending; CI duration capture not wired | Harness hook: `node scripts/measure-performance.mjs --manual build-release-time`, source CI workflow timings (pending). Record job durations from workflow metadata/artifacts. |
| Generated assets | Generated asset count and total size | track; no unreviewed growth > 10% | 291 files, 1.53 MB, 481.2 KB gzip (measured, 2026-12-02) | `packages/*/dist` generated outputs inventory | Measured by `node scripts/measure-performance.mjs`; compare count/bytes over time; review >10% growth. |

## Measurement plan

1. **Baselines first.** `performance/baseline.json` records measured dist-asset values and explicit unknown/manual-pending entries. Do not fabricate measurements.
2. **Clean consumer fixtures.** Use minimal consumer projects, not `apps/admin`, for package JS/CSS/install budgets that require bundling fixtures.
3. **Dedicated bench fixtures.** Table and chart budgets use deterministic fixtures with fixed data, viewport, and hardware profile.
4. **CI publication.** Every measured run writes JSON summary (`performance/baseline.json`) and human-readable output. CI should archive artifacts.
5. **Regression policy.** Enforced measured budgets fail when threshold exceeded. Unknown/manual-pending budgets are reported, not faked.
6. **Environment honesty.** Record Node, platform, arch, and measurement timestamp with every measurement. Browser/runtime harnesses must record runner/browser/throttling details.

## Commands

```sh
node scripts/measure-performance.mjs          # measure dist assets, write performance/baseline.json, compare thresholds
node scripts/measure-performance.mjs --check  # measure + compare, do not write baseline
node scripts/measure-performance.mjs --json   # emit JSON report
node scripts/check-performance-budgets.mjs    # validate doc, baseline schema, and required files/commands
```

## Runtime harness hooks

Runtime metrics are **manual/pending** until browser/CI harnesses are implemented. `performance/baseline.json` records each as `status: "pending-manual"` with a `harness` object:

| Budget ID | Harness type | Hook command | Fixture/source | Status |
| --- | --- | --- | --- | --- |
| `charts-render-100pts` | browser-bench | `node scripts/measure-performance.mjs --manual charts-render-100pts` | `bench/charts-100pts` (pending) | pending |
| `table-render-100` | browser-bench | `node scripts/measure-performance.mjs --manual table-render-100` | `bench/datatable-100` (pending) | pending |
| `table-render-10k-virtual` | browser-bench | `node scripts/measure-performance.mjs --manual table-render-10k-virtual` | `bench/datatable-10k-virtual` (pending) | pending |
| `table-render-100k-server` | browser-bench | `node scripts/measure-performance.mjs --manual table-render-100k-server` | `bench/datatable-100k-server` (pending) | pending |
| `consumer-tti` | browser-trace | `node scripts/measure-performance.mjs --manual consumer-tti` | `examples/consumer` or clean fixture (pending) | pending |
| `build-release-time` | ci-duration | `node scripts/measure-performance.mjs --manual build-release-time` | CI workflow timings (pending) | pending |

Manual harness commands are placeholders until fixtures/harnesses are implemented; they must report pending status, not fake measurements.

## CI output contract

Every measured run should publish:

- budget id/name;
- measured value;
- budget target;
- pass/fail/unknown/pending-manual status;
- evidence artifact path or source;
- measuredAt and environment.

`performance/baseline.json` is the machine-readable baseline/report. Human-readable summary is printed by `scripts/measure-performance.mjs`.

## Gaps

- No clean consumer fixture for core JS bundle or charts JS delta; `core-js-gzip` and `charts-js-gzip` remain unknown.
- No route-level icon/graphics payload capture; `icons-route-payload` unknown.
- No PR baseline comparison wired for route chunk growth; `route-chunk-growth` unknown.
- Runtime/browser benchmarks not implemented; chart/table/TTI metrics are manual/pending with harness hooks only.
- CI duration capture not wired; `build-release-time` manual/pending.
- Generated asset growth is measured as inventory but has no previous-baseline percentage comparison yet.
- `scripts/measure-performance.mjs --manual <id>` hooks are placeholders; implementing them requires bench fixtures/harnesses.
