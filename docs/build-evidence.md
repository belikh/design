# Build Evidence

Generated: 2026-12-02T08:34:34.838Z
Run started: 2026-12-02T08:30:32.773Z
Run finished: 2026-12-02T08:34:34.838Z
Working directory: `/home/io/Projects/design/jupiter-ds`

## Summary

| Check | Command | Exit | Duration (ms) | Status |
| --- | --- | ---: | ---: | --- |
| lint | `npm run lint` | 0 | 1512 | pass |
| typecheck | `npm run typecheck` | 0 | 11670 | pass |
| test | `npm test` | 0 | 212580 | pass |
| build | `npm run build` | 0 | 16297 | pass |

Totals: 4 pass, 0 fail.

## Details

### lint

- Command: `npm run lint`
- Started: 2026-12-02T08:30:32.778Z
- Duration: 1512ms
- Exit code: 0
- Status: pass

Tail output (last 40 lines):

```text
No divergence: one app, one component library, one token source, one class vocabulary, every stylesheet wired.
Style lint OK (51 legacy violations remain in the baseline).
The agent skill matches the repository.
Manifest ok (64 components).
Public API ok (6 packages, 11 required docs).
Agent eval ok (doc 8 scenarios, harness 8 scenarios).
Performance budgets ok (14 doc rows, 14 baseline budgets).
Versioning doc ok.
Visual regression scaffold ok.
  required sections: 6
  current status rows: 4
  required surface rows: 10
  tooling option rows: 4
  manifest cases: 10 (P0=7, baseline=0, not-captured=10)
  harness: scripts/visual-regression-harness.mjs
Note: in-repo showcase present: apps/admin
Note: minimal in-repo consumer fixture present: examples/consumer
Showcase separation check ok.
Deprecation check ok (0 registry entries, 0 manifest deprecations).
Export map ok (no ./* wildcard exports in public packages; accepted asset wildcards documented).
Consumer fixtures ok (4 fixtures).

--- stderr ---
npm notice run lint
npm notice run node scripts/check-divergence.mjs && npm run lint:style -w @belikh/jupiter-admin && node scripts/check-skill.mjs && node scripts/check-manifest.mjs && npm run check:public-api && node scripts/check-agent-eval.mjs && node scripts/check-performance-budgets.mjs && node scripts/check-versioning-doc.mjs && node scripts/check-visual-regression.mjs && node scripts/check-showcase-separation.mjs && node scripts/check-deprecations.mjs && node scripts/check-export-map.mjs && node scripts/check-consumer-fixtures.mjs
npm notice run @belikh/jupiter-admin@0.1.0 lint:style
npm notice run node scripts/lint-style.mjs
npm notice run check:public-api
npm notice run node scripts/check-public-api.mjs
```

### typecheck

- Command: `npm run typecheck`
- Started: 2026-12-02T08:30:34.290Z
- Duration: 11670ms
- Exit code: 0
- Status: pass

Tail output (last 40 lines):

```text
dist/jupiter-gtk-widgets.css
dist/Jupiter.qml
dist/qmldir
dist/JupiterLight.colors
dist/JupiterDark.colors
dist/jupiter-github.json
dist/jupiter.mobile.json
packages/rust/src/generated.rs
packages/github/src/theme.json
names.json: 79 variables, 109 classes
graphics 1.10.4: 123 icon, 114 spot, 12 scene, 16 rule; style gate passed
packages/github/src/logo.mjs
wrote 530 README graphics to packages/github/graphics
packages/github/assets: 24 files
banner-light.svg
social-preview-light.svg
banner-dark.svg
social-preview-dark.svg

--- stderr ---
npm notice run typecheck
npm notice run npm run build:packages && npm run typecheck -w @belikh/jupiter-tokens && npm run typecheck -w @belikh/jupiter-ui && npm run typecheck -w @belikh/jupiter-admin
npm notice run build:packages
npm notice run npm run build -w @belikh/jupiter-tokens && npm run build -w @belikh/jupiter-graphics && npm run build -w @belikh/jupiter-esphome && npm run build -w @belikh/jupiter-github && npm run build -w @belikh/jupiter-ui
npm notice run @belikh/jupiter-tokens@1.10.4 build
npm notice run rm -rf dist && tsc -p . && node scripts/validate.ts && node scripts/build-outputs.ts && node scripts/names.ts
npm notice run @belikh/jupiter-graphics@1.10.4 build
npm notice run rm -rf dist && node scripts/build.ts
npm notice run @belikh/jupiter-esphome@1.10.4 build
npm notice run rm -rf dist && tsc -p .
npm notice run @belikh/jupiter-github@1.10.4 build
npm notice run node scripts/sync-logo.mjs && node scripts/readme-graphics.mjs && node src/make.mjs --assets && node src/make.mjs --logo --title Jupiter --subtitle "One JSON file, every surface" --eyebrow "design system" --footer "belikh/design" --only banner,social --out ../../.github/assets
npm notice run @belikh/jupiter-ui@1.10.4 build
npm notice run rm -rf dist && tsc -p tsconfig.build.json
npm notice run @belikh/jupiter-tokens@1.10.4 typecheck
npm notice run tsc -p . --noEmit
npm notice run @belikh/jupiter-ui@1.10.4 typecheck
npm notice run tsc -p . --noEmit
npm notice run @belikh/jupiter-admin@0.1.0 typecheck
npm notice run tsc -b --noEmit
```

### test

- Command: `npm test`
- Started: 2026-12-02T08:30:45.960Z
- Duration: 212580ms
- Exit code: 0
- Status: pass

Tail output (last 40 lines):

```text
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
npm notice run @belikh/jupiter-esphome@1.10.4 test
npm notice run node --test "test/*.test.ts"
npm notice run @belikh/jupiter-github@1.10.4 test
npm notice run node --test "test/*.test.ts"
```

### build

- Command: `npm run build`
- Started: 2026-12-02T08:34:18.541Z
- Duration: 16297ms
- Exit code: 0
- Status: pass

Tail output (last 40 lines):

```text
dist/assets/create-custom-subagents-claude-code-docs-BxxsNAAk.js                                            83.08 kB │ gzip:  27.21 kB
dist/assets/pages-hmYvP3ug.js                                                                              101.66 kB │ gzip:  32.96 kB
dist/assets/issues-B393YOil.js                                                                             102.90 kB │ gzip:  19.16 kB
dist/assets/retrieval-models-arent-tool-savvybenchmarking-tool-retrieval-for-large-language-5ZWFCJFC.js    118.46 kB │ gzip:  40.58 kB
dist/assets/superalloy-wikipedia-BSvJ5uOM.js                                                               119.49 kB │ gzip:  33.74 kB
dist/assets/pages-C8Vl9jyA.js                                                                              129.91 kB │ gzip:  42.98 kB
dist/assets/issues-2-DPKBhBwz.js                                                                           134.57 kB │ gzip:  32.03 kB
dist/assets/issues-3-XSVFQqJi.js                                                                           136.98 kB │ gzip:  33.70 kB
dist/assets/au-lga-CRr384nc.js                                                                             138.48 kB │ gzip:  48.88 kB
dist/assets/pages-oVMtKdHI.js                                                                              147.05 kB │ gzip:  44.69 kB
dist/assets/pages-BD_IfssT.js                                                                              197.66 kB │ gzip:  62.24 kB
dist/assets/pages-CiYOZoAj.js                                                                              227.54 kB │ gzip:  71.41 kB
dist/assets/Icon-B80Vy3XZ.js                                                                               290.51 kB │ gzip:  99.59 kB
dist/assets/Quality-DAWLG0xp.js                                                                            391.49 kB │ gzip: 142.37 kB
dist/assets/index-aEka5TER.js                                                                              605.94 kB │ gzip: 188.92 kB

✓ built in 1.92s

--- stderr ---
npm notice run build
npm notice run npm run build:packages && npm run build -w @belikh/jupiter-admin
npm notice run build:packages
npm notice run npm run build -w @belikh/jupiter-tokens && npm run build -w @belikh/jupiter-graphics && npm run build -w @belikh/jupiter-esphome && npm run build -w @belikh/jupiter-github && npm run build -w @belikh/jupiter-ui
npm notice run @belikh/jupiter-tokens@1.10.4 build
npm notice run rm -rf dist && tsc -p . && node scripts/validate.ts && node scripts/build-outputs.ts && node scripts/names.ts
npm notice run @belikh/jupiter-graphics@1.10.4 build
npm notice run rm -rf dist && node scripts/build.ts
npm notice run @belikh/jupiter-esphome@1.10.4 build
npm notice run rm -rf dist && tsc -p .
npm notice run @belikh/jupiter-github@1.10.4 build
npm notice run node scripts/sync-logo.mjs && node scripts/readme-graphics.mjs && node src/make.mjs --assets && node src/make.mjs --logo --title Jupiter --subtitle "One JSON file, every surface" --eyebrow "design system" --footer "belikh/design" --only banner,social --out ../../.github/assets
npm notice run @belikh/jupiter-ui@1.10.4 build
npm notice run rm -rf dist && tsc -p tsconfig.build.json
npm notice run @belikh/jupiter-admin@0.1.0 build
npm notice run tsc -b && vite build
[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
```
