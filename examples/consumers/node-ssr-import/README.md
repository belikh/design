# Node / SSR import sanity

## Status

**Runnable smoke fixture.** Verifies Node import behaviour for package entry points; not SSR rendering proof and not external support claim.

## Purpose

Addresses `docs/consumers.md` row "Node / SSR import sanity" (`v2.md` §12 / §19 gap). Runs in plain Node (no bundler, no DOM) and reports success/failure per entry point.

## Local verification (in-repo, file deps)

From repo root, ensure packages are built:

```bash
npm run build:packages
cd examples/consumers/node-ssr-import
npm install
npm run check
```

`npm run check` exits 0 when all expected Node-safe imports succeed and any client-only/bundler boundary fails are classified as expected.

## External registry install (separate step)

For clean external verification, create a project outside this monorepo and install from registry/tarball:

```bash
npm init -y
npm install @belikh/jupiter-tokens @belikh/jupiter-graphics @belikh/jupiter-esphome @belikh/jupiter-github @belikh/jupiter-fonts @belikh/jupiter-ui
node check.mjs
```

Confirm published package versions/exports before claiming support.

## Boundaries (honest)

- **Node-safe (expected OK):** `@belikh/jupiter-tokens`, `@belikh/jupiter-graphics`, `@belikh/jupiter-esphome`, `@belikh/jupiter-github/render` (dist/ESM entries).
- **No JS runtime entry:** `@belikh/jupiter-fonts` exports fonts/CSS/assets; no Node JS entry point by design.
- **Client-only / bundler-required:** `@belikh/jupiter-ui/*` source is TSX/React and may depend on DOM/browser APIs; plain Node import is expected to fail without bundler/TSX transform. This fixture does **not** claim SSR renderability for UI components.
- **Not covered:** React SSR rendering (`renderToString`), Next.js/RSC boundaries, CSS import in Node, browser DOM APIs, or production SSR app builds.

## What to verify before promotion

- Clean external install succeeds.
- Node-safe package entry points import in supported Node LTS versions.
- UI client/server boundaries documented with explicit SSR-safe subpaths or "client-only" markers.
- CI job runs smoke check against built artifacts / installed packages.
- Expected failures remain explicit; no silent green for client-only imports.

## Gaps

- No clean external install CI evidence.
- No Node LTS matrix.
- UI SSR-safe entry points not defined/audited; current UI exports are TSX source.
- No `renderToString` smoke for any UI component.
- Fixture wired into `scripts/check-consumer-fixtures.mjs`; clean external install and Node LTS matrix remain unproven.
