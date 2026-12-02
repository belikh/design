# Astro / static consumer fixture

## Status

**Runnable minimal skeleton.** Local file-dep verification possible in-repo; token/static consumption demonstrated; not promoted to CI-verified external support claim.

## Purpose

Minimal Astro static fixture for token/CSS consumption, per `v2.md` §12. React island path is optional and not verified by this skeleton.

## Local verification (in-repo, file deps)

From repo root, ensure packages are built (tokens dist required):

```bash
npm run build:packages
cd examples/consumers/astro-static
npm install
npm run build
npm run dev
```

`npm run dev` starts Astro dev server; `npm run build` produces static output in `dist/`.

## External registry install (separate step)

For clean external verification, create a project outside this monorepo:

```bash
npm create astro@latest
npm install @belikh/jupiter-tokens
npm run build
```

Add `@belikh/jupiter-ui` and React integration only when verifying a client-island boundary; document directives and SSR/CSR boundaries.

## Setup contract

- **Provider setup**: none required for token/static path. If adding React islands, wrap island UI with required providers and document boundary.
- **CSS import order**: import `@belikh/jupiter-tokens/tokens.css`, then `@belikh/jupiter-tokens/components.css`, then app CSS in page/layout frontmatter or global style.
- **Font setup**: token CSS references Jupiter fonts; verify font delivery in Astro/static output before support claim.
- **SSR/CSR guidance**: this skeleton is static/token-only. Any React/UI island path must document Astro client directives and server/client boundaries explicitly.
- **Update command**: `npm update @belikh/jupiter-tokens` (registry install) or rebuild local packages and reinstall file deps.

## What to verify before promotion

- Clean external install succeeds.
- `astro build` succeeds in clean environment.
- Token CSS loads in static output; `--jp-*` variables resolve.
- Plain token/CSS consumption works without React where claimed.
- Any React island path has documented SSR/CSR boundaries.
- Font setup documented and works.
- Production build and minimal output smoke check pass.

## Gaps

- No clean external install CI evidence.
- No Astro + React island runnable path in this skeleton.
- No consumer-matrix CI job.
- No automated static output smoke test in CI.
- Font delivery path not verified as external contract.
