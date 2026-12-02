# Performance fixtures

Minimal consumer fixtures for the performance-budget gaps in `docs/performance-budgets.md`. These fixtures are owned by `performance/fixtures/**`; they do not replace `scripts/measure-performance.mjs`, but they provide reproducible build outputs and a small reporter for bundle/route measurements.

## Gaps covered

| Gap | Budget ID | Fixture | What it measures |
| --- | --- | --- | --- |
| Core JS unknown | `core-js-gzip` | `core-only/` | Gzip total of built JS assets for a minimal app importing `@belikh/jupiter-ui/core` only. |
| Charts JS unknown | `charts-js-gzip` | `charts/` | Gzip total of built JS assets for a minimal app importing core + `@belikh/jupiter-ui/charts`; compare delta against `core-only/`. |
| Icons/route payload unknown | `icons-route-payload` | `icons-routes/` | Lazy route chunks containing icon/spot routes; measure per-route JS/CSS gzip/transfer. |
| Route chunk growth unknown | `route-chunk-growth` | `route-chunks/` | Deterministic lazy route chunks; capture chunk report and diff against a previous report/PR baseline. |

## Prerequisites

Build package outputs that fixtures consume via local `file:` dependencies:

```sh
npm run build -w @belikh/jupiter-tokens -w @belikh/jupiter-graphics
```

`@belikh/jupiter-ui` is consumed from source (`src/*.tsx` exports) by Vite, but its package dependencies must be installed at repo root.

## Install

Install each fixture independently:

```sh
cd performance/fixtures/core-only && npm install
cd performance/fixtures/charts && npm install
cd performance/fixtures/icons-routes && npm install
cd performance/fixtures/route-chunks && npm install
```

## Build

```sh
npm run build --prefix performance/fixtures/core-only
npm run build --prefix performance/fixtures/charts
npm run build --prefix performance/fixtures/icons-routes
npm run build --prefix performance/fixtures/route-chunks
```

## Report bundle sizes

`report-bundle.mjs` reports raw and gzip bytes for every JS/CSS file in a dist assets directory.

```sh
node performance/fixtures/report-bundle.mjs --dir performance/fixtures/core-only/dist/assets
node performance/fixtures/report-bundle.mjs --dir performance/fixtures/charts/dist/assets
node performance/fixtures/report-bundle.mjs --dir performance/fixtures/icons-routes/dist/assets
node performance/fixtures/report-bundle.mjs --dir performance/fixtures/route-chunks/dist/assets --out performance/fixtures/route-chunks/dist/chunk-report.json
```

Expected output shape:

```json
{
  "dir": "performance/fixtures/core-only/dist/assets",
  "files": [
    { "file": "dist/assets/index-*.js", "bytes": 12345, "gzipBytes": 4567, "type": "js" }
  ],
  "totals": {
    "js": { "bytes": 12345, "gzipBytes": 4567 },
    "css": { "bytes": 0, "gzipBytes": 0 },
    "all": { "bytes": 12345, "gzipBytes": 4567 }
  }
}
```

Values vary by dependency versions and Vite/Rollup output; record the measured environment when capturing a baseline.

## How to measure each gap

### 1. `core-js-gzip`

1. Build `core-only/`.
2. Run `report-bundle.mjs` on `core-only/dist/assets`.
3. Record `totals.js.gzipBytes` as the core-only JS gzip candidate.
4. Compare against budget `<= 60 KB gzip`.

Expected output: one or more JS assets; total JS gzip should represent only the core-only consumer path.

### 2. `charts-js-gzip`

1. Build `core-only/` and `charts/`.
2. Report both asset directories.
3. Compute `charts.totals.js.gzipBytes - core-only.totals.js.gzipBytes`.
4. Compare delta against budget `<= 45 KB gzip`.

Expected output: charts fixture JS gzip >= core-only; delta isolates chart import cost. If Vite chunking moves shared code, compare total JS gzip and inspect chunk breakdown.

### 3. `icons-route-payload`

1. Build `icons-routes/`.
2. Run `report-bundle.mjs` and inspect per-file JS chunks.
3. Run `npm run preview --prefix performance/fixtures/icons-routes`.
4. Capture route network transfer with Playwright/browser DevTools:
   - load `/` (initial route)
   - navigate to `/icons`
   - navigate to `/spots`
5. Record gzip/transfer for initial route and each lazy route chunk.

Expected output:
- initial route loads base app chunk(s)
- `/icons` loads an icons route chunk lazily
- `/spots` loads a spots route chunk lazily
- per-route payload can be compared to budget `<= 20 KB initial, <= 100 KB route`

### 4. `route-chunk-growth`

1. Build `route-chunks/`.
2. Write a report: `npm run report --prefix performance/fixtures/route-chunks` (writes `dist/chunk-report.json`).
3. Save the report as a baseline artifact for the branch/PR.
4. On a later PR, regenerate report and diff `files[].gzipBytes` by chunk name/path.
5. Flag any unjustified route chunk gzip regression > `10 KB`.

Expected output: stable chunk report JSON with per-file gzip sizes. For CI, compare against committed/previous artifact; this fixture provides the deterministic chunk source until `scripts/measure-performance.mjs` wires PR baseline comparison.

## Notes

- Fixtures use local `file:` deps, so they measure the current workspace packages.
- Do not commit fixture `node_modules/` or `dist/` outputs unless intentionally capturing evidence.
- If `scripts/measure-performance.mjs` gains fixture-aware measurement, these fixtures should be the canonical inputs for the four unknown gaps above.
