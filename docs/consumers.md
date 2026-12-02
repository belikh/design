# Consumer and framework matrix

This document tracks consumer/framework support for Jupiter packages, per `v2.md` §12 (Consumer and framework support) and §19 (Consumer matrix).

Status is honest: no fake green. A consumer is `supported` only when a clean fixture, install/build checks, and documented boundaries exist in CI.

See also [`consumer-fixtures.md`](./consumer-fixtures.md) for `examples/consumers/*` skeleton status and `npm run check:consumer-fixtures`.

## Scope

Matrix rows requested for current check:

- React + Vite
- Next.js (client)
- Astro / SSR
- Plain HTML / CSS
- Node / SSR import sanity

## Matrix

| Consumer | Status | Evidence | Gaps |
|---|---|---|---|
| React + Vite | partial | `examples/consumer/` used by `npm run check:consumer` (in-repo). `examples/consumers/react-vite/` is a runnable skeleton (`file:` deps) verified by `npm run check:consumer-fixtures`; not clean external install/registry proof. | No clean external install matrix in CI; CSS/font/provider setup contract incomplete; no production smoke beyond build/token propagation. |
| Next.js (client) | unsupported | `examples/consumers/next-client/` is a runnable skeleton (`file:` deps) checked by `npm run check:consumer-fixtures`; not a supported contract or CI matrix. | Verify client boundaries, provider setup, CSS import order, font setup, SSR/CSR guidance, clean install, production build in CI. |
| Astro / SSR | unsupported | `examples/consumers/astro-static/` is a runnable static skeleton (`file:` dep) checked by `npm run check:consumer-fixtures`; React island/SSR paths not verified. | Verify token/CSS consumption, SSR/island boundaries, clean external install, and CI build. |
| Plain HTML / CSS | partial | Tokens generate CSS outputs. `examples/consumers/plain-html/` is a runnable static skeleton checked by `npm run check:consumer-fixtures`; uses in-repo dist paths, not external distribution contract. | Document external token CSS/font delivery contract; add clean external install/copy CI check. |
| Node / SSR import sanity | unknown | Package export maps exist for `@belikh/jupiter-tokens`, `@belikh/jupiter-ui`, `@belikh/jupiter-graphics`, `@belikh/jupiter-fonts`, `@belikh/jupiter-esphome`, `@belikh/jupiter-github`; no explicit Node/SSR import smoke test. | Add Node import sanity check for package entry points and SSR-safe paths; verify React UI client/server boundaries; record expected failures for client-only exports. |

## Required checks per supported consumer

From `v2.md` §12, each supported framework should have:

- minimal consumer fixture;
- provider setup;
- CSS import order;
- font setup;
- SSR/CSR guidance;
- update command;
- clean install test;
- production build test.

From `v2.md` §19, consumer matrix CI should cover, as applicable: Vite, Next.js, Tailwind, static HTML, vendored tarballs, GitHub Packages installation, public package installation.

## Known packages

- `@belikh/jupiter-tokens`
- `@belikh/jupiter-ui`
- `@belikh/jupiter-graphics`
- `@belikh/jupiter-fonts`
- `@belikh/jupiter-esphome`
- `@belikh/jupiter-github`

## Gaps and next steps

- Promote React + Vite from partial to supported by adding clean external install/build CI fixture and documented setup.
- Add explicit Node/SSR import sanity script before claiming SSR compatibility.
- Promote Next.js/Astro/HTML skeletons to supported only with clean external install, boundary docs, and CI matrix evidence.
- Keep this matrix aligned with actual fixtures and CI evidence; do not mark green without runnable proof. `npm run check:consumer-fixtures` checks skeleton structure, not support claims.
