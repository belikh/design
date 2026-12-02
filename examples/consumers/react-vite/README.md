# React + Vite consumer fixture

## Status

**Runnable minimal skeleton.** Local file-dep verification possible in-repo; not promoted to CI-verified external support claim.

## Purpose

Minimal Vite + React 19 consumer for `@belikh/jupiter-tokens` and `@belikh/jupiter-ui`, per `v2.md` §12.

## Local verification (in-repo, file deps)

From repo root, ensure packages are built (tokens dist required):

```bash
npm run build:packages
cd examples/consumers/react-vite
npm install
npm run build
npm run dev
```

`npm run dev` starts Vite dev server; `npm run build` produces production build.

## External registry install (separate step)

For clean external verification, create a project outside this monorepo and install from registry/tarball:

```bash
npm install react@^19 react-dom@^19 react-router-dom@^7 @belikh/jupiter-tokens @belikh/jupiter-ui
npm install -D vite @vitejs/plugin-react typescript @types/react @types/react-dom
npm run build
```

Confirm published package versions and CSS export paths before claiming support.

## Setup contract

- **Provider setup**: wrap app in `PrefsProvider` from `@belikh/jupiter-ui/store`.
- **CSS import order**: `@belikh/jupiter-tokens/tokens.css`, then `@belikh/jupiter-tokens/components.css`, then app CSS.
- **Font setup**: token CSS references Jupiter fonts; verify font delivery in consumer (bundled/self-hosted/package path) before support claim.
- **SSR/CSR guidance**: Vite fixture is CSR. For SSR, verify boundaries separately.
- **Update command**: `npm update @belikh/jupiter-tokens @belikh/jupiter-ui` (registry install) or rebuild local packages and reinstall file deps.

## What to verify before promotion

- Clean external install succeeds (GitHub Packages/public npm/vendored tarball as supported).
- `npm run build` succeeds in clean environment.
- Token CSS loads; `--jp-*` variables resolve.
- Representative public UI export renders.
- Font setup documented and works.
- CSS import order stable.
- Production smoke test passes.

## Gaps

- No clean external install CI evidence.
- No consumer-matrix CI job.
- Font delivery path not verified as external contract.
- Production runtime smoke beyond build not automated.
