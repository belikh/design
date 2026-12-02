# Consumer fixtures

This document indexes consumer fixtures for `v2.md` §12 (Consumer and framework support). Status is honest: no fake green.

## Status legend

| Status | Meaning |
|---|---|
| `scaffold` | Directory/README exists with intended setup and verification steps; no runnable fixture. |
| `partial` | Runnable minimal fixture exists, but required clean external install/matrix/CI evidence is incomplete. |
| `supported` | Fixture exists and required clean install/build/matrix checks pass in CI with documented boundaries. |
| `unsupported` | No fixture/evidence; not claimed as supported. |

## Fixtures

| Fixture | Path | Target | Status | Notes |
|---|---|---|---|---|
| React + Vite | `examples/consumers/react-vite/` | Vite + React 19, client-rendered app | partial | Runnable skeleton with local `file:` deps, `PrefsProvider`, token/component CSS import order, and build/dev scripts. Missing clean external install and consumer-matrix CI evidence. |
| Next.js client | `examples/consumers/next-client/` | Next.js App Router, client boundary | partial | Runnable skeleton with App Router client boundary (`"use client"`), `transpilePackages`, local `file:` deps, and build/dev scripts. Missing clean external install, full export boundary audit, and CI evidence. |
| Astro / static | `examples/consumers/astro-static/` | Astro static build, token/static path | partial | Runnable static skeleton with local `file:` dep on tokens, token/component CSS imports, and build/dev scripts. React island path not included; missing clean external install and CI evidence. |
| Plain HTML / CSS | `examples/consumers/plain-html/` | Static HTML + token CSS, no bundler | partial | Runnable static skeleton referencing in-repo token dist files and local `check` script. Missing documented external distribution contract, clean external install/copy CI evidence. |
| Node / SSR import | `examples/consumers/node-ssr-import/` | Plain Node import smoke, no bundler/DOM | partial | Pure Node import smoke for tokens/graphics/esphome/github/fonts/ui entries; classifies client-only/bundler boundary as expected. `@belikh/jupiter-ui` TSX entries are client-bundler boundary; not SSR render proof, no `renderToString`, no Node LTS matrix, no clean external install CI evidence. |

## Related existing in-repo consumer

| Consumer | Path | Status | Notes |
|---|---|---|---|
| Vite in-repo example | `examples/consumer/` | partial (per `docs/consumers.md`) | Used by in-repo consumer checks; not a clean external install/framework-matrix proof. |

## Verification commands

Fixture structure/field check:

```bash
npm run check:consumer-fixtures
# or
node scripts/check-consumer-fixtures.mjs
```

CI: `ci.yml` build job runs `node scripts/check-consumer-fixtures.mjs`. `npm run lint` includes it.

Per-fixture local commands (after `npm run build:packages` at repo root):

- `examples/consumers/react-vite/`: `npm install && npm run build`
- `examples/consumers/next-client/`: `npm install && npm run build`
- `examples/consumers/astro-static/`: `npm install && npm run build`
- `examples/consumers/plain-html/`: `npm run check`
- `examples/consumers/node-ssr-import/`: `npm install && npm run check`

External registry install is a separate step; see each fixture README.

## What these fixtures must prove before promotion

Per `v2.md` §12, a supported consumer fixture needs:

- minimal consumer fixture;
- provider setup;
- CSS import order;
- font setup;
- SSR/CSR guidance;
- update command;
- clean install test;
- production build test.

Per `v2.md` §19, consumer matrix CI should cover applicable cases: Vite, Next.js, Tailwind, static HTML, vendored tarballs, GitHub Packages installation, public package installation.

## Current gaps

- No clean external install tests for these fixtures (file deps used for in-repo verification).
- No consumer-matrix CI job covers these fixtures.
- Package distribution paths (GitHub Packages/public npm/vendored tarball) not verified by these fixtures.
- SSR/RSC/client boundaries for `@belikh/jupiter-ui` not fully audited (Next.js skeleton demonstrates client boundary only; node-ssr-import is import smoke only, not SSR render proof).
- Font setup and delivery contract not verified for external consumers.
- Astro React island path not implemented/verified.
- Node/SSR smoke: no Node LTS matrix, no `renderToString` smoke, no clean external install CI evidence; UI SSR-safe entry points not defined/audited.

## Ownership

This file and `examples/consumers/**` are fixture documentation/skeletons. They do not change package support claims in `docs/consumers.md`, package manifests, or CI workflows.
