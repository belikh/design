# Showcase external skeleton

Minimal in-repo skeleton simulating a **separate showcase repository** that consumes `@belikh/jupiter-*` as an external consumer.

## Status

- **Purpose:** reference skeleton inside `belikh/design`; not the canonical showcase.
- **Canonical external repo:** `/home/io/Projects/design-showcase` (local) and https://github.com/belikh/design-showcase (pushed).
- **Dependency mode:** `file:` paths to `../../packages/*` for local/offline simulation. Real external showcase should move to released packages (registry/tarball/GitHub Packages per policy).
- **Maturity labels:** demo-only routes/data labelled in UI copy; no demo-only behaviour presented as package API.

## What this proves

- App structure can depend on `@belikh/jupiter-tokens` and `@belikh/jupiter-ui` without importing monorepo app source.
- Tokens/components are consumed through package imports (`@belikh/jupiter-tokens/*`, `@belikh/jupiter-ui/*`).
- Fictional data and composition stay outside `packages/*`.

## What this does not prove

- Clean external install from released registry artefacts.
- Full `apps/admin` route migration, visual baselines, or showcase CI against released packages.
- Public npm/GitHub Packages install policy.

## Build scripts

From this directory:

```bash
npm install
npm run dev
npm run build
npm run preview
npm run typecheck
```

> Note: this directory is not in root workspaces. `npm install` resolves `file:` dependencies relative to this folder. For a true external test, copy outside the monorepo or use the canonical `design-showcase` repo.

## Move to separate repo

See `../../docs/showcase-external.md` for migration steps and honest gap status.
