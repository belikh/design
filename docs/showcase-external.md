# External showcase

**Status:** external repo provisioned; release-install gap remains  
**Evidence date:** 2026-12-02  
**Related:** `docs/showcase-separation.md`

## Current state

- **Canonical external showcase repo:** `belikh/design-showcase`
  - Local: `/home/io/Projects/design-showcase`
  - Remote: https://github.com/belikh/design-showcase (`master`, pushed)
  - Depends on `@belikh/jupiter-fonts`, `@belikh/jupiter-graphics`, `@belikh/jupiter-tokens`, `@belikh/jupiter-ui`.
  - Current dependency mode: `file:../design/jupiter-ds/packages/*` for local development.
- **In-repo skeleton:** `examples/showcase-external/`
  - Minimal Vite + React + React Router app.
  - Depends on `@belikh/jupiter-tokens` and `@belikh/jupiter-ui` via `file:../../packages/*`.
  - Not in root workspaces; simulates external consumer shape without adding another in-repo app under `apps/*`.
  - Purpose: reference/checklist, not canonical showcase.

## How to move/use as separate repo

The separate repo already exists. To make it a true external consumer:

1. **Keep repo boundary clean.**
   - No imports from `belikh/design` app/source paths.
   - Only `@belikh/jupiter-*` package imports and local showcase code/data.
2. **Replace local file dependencies with released artefacts.**
   - Publish packages or produce tarballs per support policy.
   - Configure registry auth (GitHub Packages/npm as chosen).
   - Replace `file:../design/jupiter-ds/packages/*` with released versions/ranges.
   - Run `npm install`, `npm run build`, smoke routes.
3. **Move showcase concerns from `apps/admin`.**
   - Route/domain demos, fictional data adapters, screenshots/visual baselines go to `design-showcase`.
   - Reusable behaviour moves to `packages/*` first, with tests/manifest/a11y/docs.
   - Label demo-only/stable/beta/experimental clearly.
4. **Add showcase CI.**
   - Install released `@belikh/jupiter-*` packages.
   - Build/test/screenshot showcase.
   - Fail on unresolved local file deps or monorepo source imports.
5. **Reduce in-repo surface.**
   - Keep `examples/consumer` (and optionally this skeleton) for package CI/smoke.
   - Remove `apps/admin` only after package correctness no longer depends on it.

## Honest gap status

| Gap | Status | Notes |
|---|---|---|
| Separate showcase repo exists | **Done** | `belikh/design-showcase` created/pushed. |
| Showcase depends on released packages as external consumer | **Open** | Current deps are local `file:` paths. |
| Showcase contains moved admin routes/data/baselines | **Open/partial** | New external repo exists; full migration not evidenced here. |
| Reusable patterns promoted before migration | **Open** | Requires route-by-route extraction. |
| Minimal in-repo consumer fixture remains | **Done** | `examples/consumer` present. |
| In-repo package CI independent of full admin app | **Open** | `apps/admin` still present and central. |
| v2 §22 criterion 10 fully satisfied | **Not yet** | Repo exists, but released external install/migration evidence incomplete. |

## Remaining blockers

- Package release/install path (registry/tarball/GitHub Packages/public npm) not fully closed.
- `@belikh/jupiter-ui` public API boundary still wide; external showcase should use stable subpaths.
- `apps/admin` extraction workload and divergence-rule/governance updates remain.
- Ownership/licensing/notice checks needed before widening external consumption.
