# Next.js client consumer fixture

## Status

**Runnable minimal skeleton.** Local file-dep verification possible in-repo; App Router client boundary demonstrated; not promoted to CI-verified external support claim.

## Purpose

Minimal Next.js App Router fixture for client-side use of Jupiter packages, per `v2.md` §12.

## Local verification (in-repo, file deps)

From repo root, ensure packages are built (tokens dist required):

```bash
npm run build:packages
cd examples/consumers/next-client
npm install
npm run build
npm run dev
```

`npm run dev` starts Next.js dev server; `npm run build` produces production build.

## External registry install (separate step)

For clean external verification, create a project outside this monorepo:

```bash
npm install next react@^19 react-dom@^19 @belikh/jupiter-tokens @belikh/jupiter-ui
npm install -D typescript @types/node @types/react @types/react-dom
npm run build
```

Confirm published package versions and Next.js compatibility before claiming support.

## Setup contract

- **Provider setup**: wrap client UI in `PrefsProvider` from `@belikh/jupiter-ui/store` inside a `"use client"` component.
- **CSS import order**: in `app/layout.tsx`, import `@belikh/jupiter-tokens/tokens.css`, then `@belikh/jupiter-tokens/components.css`, then `./globals.css`.
- **Font setup**: token CSS references Jupiter fonts; verify font delivery in Next.js (public/self-hosted/package path) before support claim.
- **SSR/CSR guidance**: Jupiter UI components are client-only in this skeleton. Keep them behind `"use client"` boundaries; do not import client-only UI exports from Server Components. Audit exports before claiming RSC support.
- **Update command**: `npm update @belikh/jupiter-tokens @belikh/jupiter-ui` (registry install) or rebuild local packages and reinstall file deps.

## What to verify before promotion

- Clean external install succeeds.
- `next build` succeeds in clean environment.
- SSR/RSC boundaries explicit and validated.
- Client components render tokens and representative UI primitives.
- CSS import order documented for App Router.
- Font setup documented and works.
- Production build and minimal runtime smoke check pass.

## Gaps

- No clean external install CI evidence.
- No App Router boundary audit for all `@belikh/jupiter-ui` exports.
- No consumer-matrix CI job.
- No SSR/CSR guidance validated against real Next.js runtime beyond skeleton structure.
- Font delivery path not verified as external contract.
