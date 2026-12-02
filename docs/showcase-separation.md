# Showcase separation plan

**Status:** in progress, not separated  
**Owner:** design-system maintainers  
**Scope:** v2 gap "showcase not separated" (`v2.md` §16, §22 criterion 10)  
**Evidence date:** 2026-12-02

External showcase repo exists: <https://github.com/belikh/design-showcase>. Tarball install proof recorded in `docs/showcase-proof.md` (partial: local packed artefacts build, no released-registry install proof).

## Current state

- External showcase repo exists: `belikh/design-showcase` (<https://github.com/belikh/design-showcase>).
- Tarball install proof recorded in `docs/showcase-proof.md`: local packed `jupiter-ds` tarballs install/build in showcase (partial pass); no released-registry install proof, no clean external CI proof.
- `apps/admin` exists in-repo as `@belikh/jupiter-admin` (`apps/admin/package.json`, private).
- Root workspace includes `apps/*` (`package.json` workspaces), so the showcase-like app is built/tested inside the monorepo.
- `apps/admin` depends on workspace packages (`@belikh/jupiter-tokens`, `@belikh/jupiter-ui`, `@belikh/jupiter-graphics`, `@belikh/jupiter-esphome`) and contains the design-system site and admin/demo routes.
- `examples/consumer` exists as the minimal in-repo consumer fixture (`examples/consumer/package.json`) and is used by `scripts/consumer-check.mjs` / CI consumer checks.
- `scripts/check-divergence.mjs` currently enforces "exactly one `apps/*` package serves UI" (`apps/admin`), which conflicts with keeping multiple in-repo demo apps but does not by itself create an external showcase.
- `docs/v2-status.md` marks P0 "Showcase separation plan" as missing and §22 criterion 10 as missing.

## Target state

- Create or provision a separate showcase repository, e.g. `belikh/design-showcase`.
- Showcase depends on released `@belikh/jupiter-*` packages, installed as an external consumer would (registry/tarball/GitHub Packages per support policy).
- Showcase contains fictional data adapters, route/domain demonstrations, screenshots/visual regression baselines, and cross-component composition proof.
- Showcase labels examples as stable/beta/experimental/demo-only and never presents demo-only behaviour as package API.
- This repository retains only a minimal in-repo consumer fixture (`examples/consumer` or equivalent) needed for package CI reliability.
- `apps/admin` route catalogue moves to showcase; reusable behaviour moves to `packages/*` before or during migration.

## Phased migration

| Phase | Work | Exit check |
|---|---|---|
| P0 - Plan and boundary | Keep this plan current; classify `apps/admin` routes/components as package, recipe, or demo-only; record blockers. | Plan reviewed; no demo-only route mistaken for package API. |
| P1 - Package extraction | Promote reusable patterns from `apps/admin` into `packages/ui`/docs with tests, manifest, a11y notes. | Extracted patterns have package exports, tests, manifest entries. |
| P2 - Minimal in-repo fixture | Reduce in-repo app surface to minimal consumer/package smoke fixture; keep `examples/consumer` green. | Package CI does not depend on full admin catalogue. |
| P3 - External showcase repo | Create `belikh/design-showcase`; install released packages; move routes, fictional data, visual baselines. | Showcase builds/tests against released packages only. |
| P4 - CI and governance | Add showcase CI consuming released artefacts; add checks that in-repo packages do not import showcase source; update docs/manifest/skill. | §22 criterion 10 evidence: showcase depends on packages as external consumer. |

## Acceptance criteria

- [x] Separation plan exists and is honest about in-repo showcase presence.
- [x] A separate showcase repository exists and is named for its role: `belikh/design-showcase` (<https://github.com/belikh/design-showcase>).
- [ ] Showcase depends on released `@belikh/jupiter-*` packages; no sibling monorepo source imports. (Tarball proof in `docs/showcase-proof.md` is partial; released-registry install not proven.)
- [ ] Showcase routes/data/baselines moved from `apps/admin`; demo-only patterns labelled.
- [ ] Reusable components/patterns promoted to packages before/with migration; no unsupported fork.
- [ ] Minimal in-repo consumer fixture remains for package CI reliability.
- [ ] This repository no longer needs its own demo app to prove package correctness.
- [ ] v2 §22 criterion 10 satisfied: showcase depends on packages as an external consumer does.

## Blockers

- **Released-package install proof missing.** `docs/showcase-proof.md` records local tarball install/build only; no published GitHub Packages/npm/registry install proof, no clean external CI proof.
- **Public API boundary not final.** `@belikh/jupiter-ui` still exposes wide source-style exports; external showcase should consume stable documented subpaths only.
- **Divergence rule tension.** `scripts/check-divergence.mjs` assumes one in-repo UI app; migration must update governance/checks without allowing app drift.
- **Extraction workload.** `apps/admin` contains routes with reusable and demo-only behaviour; promotion requires tests, manifest, docs, and a11y evidence before removal.
- **Ownership/licensing clarity.** Package licensing/notice checks should be complete before widening external consumption.

## References

- `v2.md` §16 Showcase repository plan
- `v2.md` §22 Acceptance criteria, especially criterion 10
- `docs/v2-status.md` P0 "Showcase separation plan", §22 criterion 10
- `docs/showcase-proof.md` (tarball install proof, partial)
- `https://github.com/belikh/design-showcase`
- `examples/consumer/package.json`
- `apps/admin/package.json`
