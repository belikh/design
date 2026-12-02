# Performance evidence

## Capture

- Command: `node scripts/measure-performance.mjs --json`
- Captured: `2026-12-02T08:29:34.634Z`
- Environment: Node `v26.13.1`, `linux`, `x64`
- Raw output: [`performance/evidence/latest.json`](../performance/evidence/latest.json)

## Artifact presence

- `packages/tokens/dist`: present (`jupiter.css` measured).
- `apps/admin/dist/assets`: present (386 JS, 19 CSS assets).
- `npm pack --dry-run --json --ignore-scripts`: succeeded for `@belikh/jupiter-tokens` and `@belikh/jupiter-ui`.
- Clean consumer fixtures for core JS / charts delta: missing.
- Route-level icon/graphics network capture: missing.
- Browser/CI runtime harness fixtures: missing.

## Summary

| Status | Count |
| --- | ---: |
| pass | 3 |
| fail | 0 |
| measured | 1 |
| unknown | 4 |
| pending-manual | 6 |
| total | 14 |

## Budget evidence

| ID | Status | Current | Budget | Evidence / gap |
| --- | --- | --- | --- | --- |
| `core-js-gzip` | unknown | unknown | <= 60 KB gzip | No clean Vite consumer fixture importing `@belikh/jupiter-ui/core` only. |
| `core-css-gzip` | pass | 12.46 KB gzip (112700 B) | <= 35 KB gzip | `packages/tokens/dist/jupiter.css`. |
| `charts-js-gzip` | unknown | unknown | <= 45 KB gzip | No core-vs-charts consumer fixtures; gzip delta not measured. |
| `charts-render-100pts` | pending-manual | unknown | <= 16 ms render, <= 8 ms update | Browser bench harness pending (`bench/charts-100pts`). |
| `icons-route-payload` | unknown | unknown | <= 20 KB initial, <= 100 KB route | No Playwright route network capture. |
| `table-render-100` | pending-manual | unknown | <= 100 ms | Browser bench harness pending (`bench/datatable-100`). |
| `table-render-10k-virtual` | pending-manual | unknown | <= 300 ms initial, <= 16 ms scroll frame budget | Browser bench harness pending (`bench/datatable-10k-virtual`). |
| `table-render-100k-server` | pending-manual | unknown | <= 500 ms initial, <= 16 ms scroll frame budget | Browser bench harness pending (`bench/datatable-100k-server`). |
| `package-install-unpacked` | pass | 1.01 MB unpacked (tokens 423052 B + ui 636861 B) | <= 2 MB unpacked | `npm pack --dry-run --json --ignore-scripts` (tokens+ui). |
| `consumer-tti` | pending-manual | unknown | <= 2.5 s | Browser trace harness pending (`examples/consumer` or clean fixture). |
| `route-chunk-growth` | unknown | unknown | <= 10 KB gzip regression without justification | No PR baseline comparison wired. |
| `admin-max-js-chunk` | pass | 591.74 KB (605943 B, 187303 B gzip) | no > 2 MB monolithic chunk | `apps/admin/dist/assets/index-aEka5TER.js`. |
| `build-release-time` | pending-manual | unknown | <= 10 min CI package build, <= 20 min release job | CI duration capture pending. |
| `generated-asset-growth` | measured | 291 files, 1.53 MB, 481.2 KB gzip | track; no unreviewed growth > 10% | `packages/*/dist` generated outputs inventory; no prior comparison baseline. |

## Honesty / gaps

- Unknown budgets are real gaps, not pass/fail claims.
- Manual/pending budgets have harness hooks only; no runtime/browser/CI measurements fabricated.
- `generated-asset-growth` is inventory-only; >10% regression policy needs prior baseline comparison.
- `node scripts/measure-performance.mjs --json` wrote `performance/baseline.json` as a side effect during capture; this is an existing perf file outside this task's owned paths.
