# Jupiter DS v2 status

Honest status map against `v2.md` §21 (priorities) and §22 (acceptance criteria).  
Evidence date: 2026-12-02. Scope: repository state in `/home/io/Projects/design/jupiter-ds`.

## Checks run

| Check | Result | Evidence |
|---|---|---|
| `node scripts/check-all-gates.mjs --fast` | pass | `Gates: 21 pass, 0 fail, 4 skipped (fast)`. Skips: `install-paths`, `a11y-evidence`, `clean-install-matrix`, `consumer-check`. |
| `node scripts/check-all-gates.mjs --full` | pass | `Gates: 25 pass, 0 fail, 0 skipped (full)`. Blocking failures: none. |
| `node scripts/check-manifest.mjs` | pass | `Manifest ok (64 components).` |
| `node scripts/check-docs-index.mjs` | pass | `Docs index ok (16/16 v2 §17 docs present, 0 gaps).` |
| `node scripts/check-tokens-contract.mjs` | pass | `Token contract ok (15 groups, 16 roles/scheme, 33 brand presets).` |
| `node scripts/check-public-api.mjs` | pass (warnings) | `Public API ok (6 packages, 11 required docs).` Warning: `@belikh/jupiter-esphome` export targets missing build artefacts (`dist/src/index.d.ts`, `dist/src/index.js`). |
| `node scripts/check-ui-contract.mjs` | pass | `UI contract ok (docs sections present; package build/dist signals consistent with source-first contract).` |
| `node scripts/check-compat-aliases.mjs` | pass | `Compat alias check ok (30 inventory entries, 30 known aliases).` |
| `node scripts/check-a11y-evidence.mjs` | pass | Generated `docs/a11y-evidence.md`; runs a11y-matrix, a11y-static-audit --check, a11y-report --check, admin axe vitest, Playwright e2e. |
| `node scripts/check-clean-install-matrix.mjs` | pass | `2/2 consumers passed` from packed tarballs: `react-vite-clean` (`vite build`), `plain-html-clean` (CSS refs/files check). Evidence: `docs/clean-install-matrix.md`. |
| `node scripts/check-showcase-separation.mjs` | pass | Notes: in-repo showcase `apps/admin`; minimal in-repo consumer fixture `examples/consumer`. Separation not executed. |
| `node scripts/check-agent-eval.mjs` | pass | `Agent eval ok (doc 8 scenarios, harness 8 scenarios).` Scaffold/harness only; no executed scored runs. |
| `node scripts/check-performance-budgets.mjs` | pass | `Performance budgets ok (14 doc rows, 14 baseline budgets).` Baseline file/harness exist; not CI-enforced runtime budget gate. |
| `node scripts/check-visual-regression.mjs` | pass | Scaffold ok (`manifest cases: 10, P0=7, reviewed=0, auto-captured=10 (pending human review), not-captured=0`). No baselines captured. |
| `node scripts/check-versioning-doc.mjs` | pass | `Versioning doc ok.` Policy doc only; no real published versioned site. |
| `node scripts/check-deprecations.mjs` | pass | `Deprecation check ok (0 registry entries, 0 manifest deprecations).` Registry scaffold; no active deprecations. |
| `node scripts/check-export-map.mjs` | pass | `Export map ok (no ./* wildcard exports in public packages; accepted asset wildcards documented).` |
| `node scripts/check-consumer-fixtures.mjs` | pass | `Consumer fixtures ok (4 fixtures).` Structure/skeleton check. |
| Manifest maturity scan | partial | `packages/ui/src/components.manifest.json`: 64 components, `stable: 30`, `beta: 34`, `missingStatus: 0`, all have `a11y` (`reviewed: 30`, `partial: 34`), 25 have `tests`. 19 stable components have no listed tests. |

## P0 — must do before a v2 release

| Item | Status | Evidence | Gaps |
|---|---:|---|---|
| Licensing and support policy | partial | `LICENSE` (MIT). `docs/support.md` defines audience, maturity levels, package surfaces, framework assumptions, browser/AT caveat, support expectations. Package `license` fields: `packages/ui/package.json`, `packages/tokens/package.json` are MIT. | Need explicit license/notice CI check across all publishable packages/generated artefacts. Full `UNLICENSED`/notice audit across publishable artefacts not evidenced here. |
| Clean package installation | partial | `examples/consumer/` exists and builds in consumer check. `examples/consumers/*` skeletons exist; `check-consumer-fixtures` passes. `scripts/check-clean-install-matrix.mjs` passes (3 packages packed, 2 clean temp consumers built from packed tarballs). `docs/clean-install-matrix.md` records 2026-12-02 pass. | Clean-install proof is tarball/local-script only: React+Vite and plain HTML/tokens. No published registry/GitHub Packages/public npm install proof. No Next.js, Astro, Node/SSR import sanity, Tailwind, vendored, fonts package, or update/migration matrix. CI wiring/published artefact traceability incomplete. |
| Public API/subpath stability | partial | Explicit exports in `packages/tokens/package.json` and `packages/ui/package.json`. `check-public-api`, `check-export-map`, `check-ui-contract`, `check-compat-aliases` pass. `docs/ui-contract.md` records source-first contract; `docs/compat-aliases.md` inventories 30 compat aliases. | `@belikh/jupiter-ui` still exposes many source-file subpaths, not the v2 target package structure (`/core,/inputs,/forms,/table,/charts,/overlays,/navigation,/feedback,/preferences,/patterns`). `typesVersions` top-level `"*"` and accepted asset wildcards remain debt. Package split (`@belikh/jupiter-data`, `@belikh/jupiter-platform`) not implemented. `check-public-api` warns on missing `@belikh/jupiter-esphome` dist targets. Compat aliases have no exercised deprecation/removal window. |
| Demo-versus-stable distinction | partial | Manifest has `maturityLevels` and `status` for every component; no `demo` components in manifest. `docs/support.md` defines `demo` maturity. AGENTS warns demo is not package API. | `apps/admin` remains in-repo and mixes design-system site/admin template/showcase role. External showcase repo exists (`belikh/design-showcase`) but still depends on local file deps for development; released-package install proof incomplete. Boundary not structurally enforced. |
| Maturity manifest | partial | `packages/ui/src/components.manifest.json` schema v2, 64 components, all with `status`, `package`, `since`, `a11y`, `tests`. CI checks manifest and generates docs/a11y report. | v2 target fields incomplete: `intent/when to use` normalisation beyond `when`, `when not to use` not consistently machine-validated as v2 contract, platform availability coarse, migration/deprecation metadata mostly null/unused, no manifest-driven docs/catalog as single generated source of truth for all surfaces. |
| Accessibility and component quality baseline | partial | `docs/accessibility.md`, `docs/a11y-evidence.md`, `docs/a11y-static-audit.md`, `docs/a11y-test-evidence.md` exist. `check-a11y-matrix`, `check-a11y-evidence`, static audit, generated report pass. Admin axe vitest (253 tests) and Playwright e2e (10/10) pass in a11y evidence run. 25/64 components have listed tests. | 34/64 components partial a11y. 19 stable components have no listed tests. Automated checks are not manual AT audit. No manual screen reader, touch, zoom/reflow, forced-colours/high-contrast, or narrow/wide viewport audit evidence. Axe/jsdom route test disables several rules (including colour contrast). No full stable-component keyboard/focus/state/AT evidence matrix. |
| Consumer build and update check | partial | `check-consumer` passes. `check-consumer-matrix` and `check-consumer-fixtures` pass. `check-clean-install-matrix` passes for React+Vite and plain HTML from packed tarballs. | Workspace-local and tarball-local proof only; no published registry/install-auth CI matrix. No Next.js/Astro/Node SSR/Tailwind/vendored/public npm/GitHub Packages clean install proof. Update/migration path for external consumers not evidenced. |
| Release migration and deprecation policy | partial | `docs/releases.md`, `CHANGELOG.md`, `docs/deprecations.md`, `docs/migration.md`, `docs/compat-aliases.md` exist. `check-deprecations` passes. Release workflow has breaking-change gate and publish flow. | Deprecation registry empty (0 entries) and unexercised. Compat aliases recorded but not exercised through deprecation/removal. No comprehensive migration notes/enforcement for all public API/export/token/class removals. `docs/migration.md` not a full consumer migration guide. |
| Showcase separation plan | partial | `docs/showcase-separation.md`, `docs/showcase-external.md`, `docs/showcase-proof.md` exist. `check-showcase-separation` passes. External repo `belikh/design-showcase` exists and has tarball build proof. | Separation not executed. `apps/admin` remains in-repo. External showcase currently uses local file deps for dev and tarball proof only; no released-package install/CI proof. v2 §22 #10 not satisfied. |

## P1 — required for best-in-class adoption

| Item | Status | Evidence | Gaps |
|---|---:|---|---|
| Comprehensive component catalog | partial | `packages/ui/src/components.manifest.json` (64 entries), `docs/components.md` generated, manifest/docs checks pass. | Far from v2 §7 breadth. Catalog not proven as single source for all docs/skill surfaces. Many required component families missing or not stable. |
| Agent evaluation suite | partial | `docs/agent-evaluation.md` defines 8 scenarios; `eval/scenarios.json`, `eval/README.md`, `scripts/run-agent-eval.mjs` exist; `check-agent-eval` passes. | No executed scenario runs, no scored results, no recorded evidence/baselines, no CI result artefacts. Harness/scaffold only. |
| Framework support matrix | partial | `docs/consumers.md`, `docs/consumer-fixtures.md`, `check-consumer-matrix`, `check-consumer-fixtures`, `check-clean-install-matrix` exist/pass. | Most matrix rows unsupported/partial/unknown. Skeleton fixtures and two tarball consumers are not a full supported clean-install CI matrix. No registry/public install proof. |
| Visual regression suite | partial | `docs/visual-regression.md`, `visual-regression/manifest.json`, `visual-regression/README.md`, `scripts/visual-regression-harness.mjs`, `check-visual-regression` exist/pass. Playwright e2e exists in CI. | Real baselines auto-captured (`reviewed=0, auto-captured=10, not-captured=0`, Playwright/chromium, 2026-12-02) but not human-reviewed. No CI visual regression job. Harness now has real captured evidence pending review. |
| Production adapter contract | missing | `useCollection`/`createCollection`/sync/conflict primitives exist in manifest and UI package. | No public `CollectionAdapter<T>` contract documented/implemented as v2 §11. Mock adapter not clearly labelled as demo-only vs lightweight default. No real transport/data provider adapter shipped/documented. |
| Performance budgets | partial | `docs/performance-budgets.md`, `docs/perf-evidence.md`, `performance/baseline.json`, `scripts/measure-performance.mjs`, `check-performance-budgets` exist/pass. Evidence records 3 pass, 1 measured, 4 unknown, 6 pending-manual, 0 fail. | Not measured/enforced in CI as runtime gate. No CI artefact publication/enforcement. Core JS gzip, charts delta, icon route payload, route-chunk growth unknown; runtime/manual budgets pending. |
| Versioned documentation | partial | `docs/versioning.md`, `docs/versioning-publish.md`, `scripts/snapshot-docs.mjs`, `scripts/publish-docs-snapshot.mjs`, `check-versioning-doc` exist/pass. | No real published versioned docs site. No snapshot directories published. No CI/release publish wiring, remote deploy target, immutable snapshot verification, or package-version-to-docs selector. |
| Public changelog and migration notes | partial | `CHANGELOG.md` exists. `docs/releases.md` mentions breaking changes/migration notes. | Migration notes not comprehensive per release/public API change. No evidence of generated package/API changelog. |
| Platform verification levels | partial | `docs/platforms.md` defines levels and surface table. `check-a11y-matrix` checks platform matrix shape. CI has LaTeX/Rust/Linux GUI jobs. | Many surfaces generated/parsed/compiled only; no target-hardware validation. No per-release machine-readable verification report beyond docs table. |

## P2 — broad differentiating work

| Item | Status | Evidence | Gaps |
|---|---:|---|---|
| Many reusable specialist components | partial | 64 manifest entries cover core/table/forms/charts/sync/planner/terrain primitives. | Far from v2 §7 breadth; many requested components/patterns absent or not stable. |
| Cross-platform parity reports | missing | Platform matrix doc exists. | No parity reports across web/native/mobile/embedded/LaTeX/GitHub surfaces. |
| Real adapter examples | missing | Mock collection exists. | No real transport/data provider adapter examples. |
| Showcase workflow gallery | missing/partial | `apps/admin` contains routes/showcase-like app. External `design-showcase` repo exists. | Not separated as released-package consumer; no labelled workflow gallery with stable/beta/demo status and migration evidence. |
| Brand customization workflow | partial | `scripts/add-brand.mjs` exists. Tokens/build support brands conceptually. | No complete governed brand preset workflow, contrast validation, or consumer docs as full v2 contract. |
| More complete chart and table capabilities | partial | `DataTable` has many props; charts exist (`LineChart`, `BarChart`, `Donut`, `StatTile`). | Missing many v2 chart types/accessibility/export contracts; table features need hardening/evidence. |
| Generated package usage analytics or adoption reports | missing | No evidence found. | Not implemented. |
| Automated component usage feedback from consumer projects | missing | No evidence found. | Not implemented. |

## §22 Acceptance criteria

| # | Criterion | Status | Evidence | Gap |
|---:|---|---:|---|---|
| 1 | Clean project can install and build a page using published packages | partial | `examples/consumer` builds in consumer check; `check-clean-install-matrix` passes for React+Vite and plain HTML from packed tarballs. | Not proven as clean external install from published registry/GitHub Packages/public npm; current proof is workspace-local/tarball-local. |
| 2 | Package license and terms are explicit | partial | `LICENSE`, package `license: MIT`, `docs/support.md`. | No full licence/notice CI audit evidence across all publishable packages/generated artefacts. |
| 3 | Every public component has a maturity level and public API reference | partial | Manifest has status for 64 components; generated `docs/components.md`; export snapshot exists. | Not every public export/component family has full v2-quality reference; many source-file subpaths remain; package split not done. |
| 4 | Demo components cannot be mistaken for package APIs | partial | Manifest has no `demo` entries; AGENTS warns against demo-as-API. | `apps/admin` remains in-repo; boundary not structurally enforced by separation/released showcase proof. |
| 5 | Agent manifest, skill, catalog, and package exports agree | partial | `check-manifest`, `check-skill`, `check-public-api`, `check-export-map`, `check-ui-contract`, `check-compat-aliases` pass. | Agreement checks are structural; v2 richness incomplete. `check-public-api` warns on missing esphome dist targets. Wildcards/asset contracts and source-subpath exposure remain debt. |
| 6 | Agent can solve common UI tasks without copying or inventing a shared primitive | unknown/partial | AGENTS decision flow, manifest, skills, component coverage exist. `docs/agent-evaluation.md`, `eval/` harness, and `check-agent-eval` scaffold+validate scenarios/rubric. | No executed agent evaluation runs/scored evidence proving this behaviour. |
| 7 | Agent knows exactly when and how to promote a reusable capability upstream | partial | AGENTS decision flow, `scripts/new-component.mjs`, `scripts/promote-experiment.mjs`, `docs/migration.md`, `docs/contributing.md`. | Promotion workflow not fully automated to v2 spec (docs/examples/a11y checklist/catalog updates generated). |
| 8 | All stable components cover essential keyboard, focus, state and accessibility behavior | missing | 30 components marked stable; a11y matrix/report/evidence exist. | Evidence insufficient: 19 stable components lack listed tests; 34/64 partial a11y overall; no complete per-stable keyboard/focus/state/AT evidence. Automated checks are not manual AT audits. |
| 9 | Visual regression and real-browser checks cover representative workflows | partial | Playwright e2e runs in CI/a11y evidence; `apps/admin/visual` exists. `docs/visual-regression.md`, manifest, harness, `check-visual-regression` define/validate scaffold. | No captured visual baselines or CI visual regression suite covering required workflows/states/themes/viewports. Real-browser a11y/manual audits still missing. |
| 10 | Showcase depends on packages as an external consumer does | missing | `examples/consumer` depends on packages; external `belikh/design-showcase` repo exists with tarball build proof. `docs/showcase-separation.md` + checks exist. | Separation not executed; no released-package external install/CI proof. `apps/admin` still in-repo. |
| 11 | Framework consumer matrix passes in CI | missing | `docs/consumers.md`, `docs/consumer-fixtures.md`, `check-consumer-matrix`, `check-consumer-fixtures`, `check-clean-install-matrix` exist/pass. | Matrix rows mostly unsupported/partial/unknown; only two clean tarball consumers proven. No full clean external install/CI support proof. |
| 12 | Cross-platform outputs have truthful verification levels | partial | `docs/platforms.md` provides honest levels; CI validates some generated/compiled outputs. | Truthful but incomplete; many surfaces only generated/parsed/compiled, no target hardware, no per-release evidence bundle. |
| 13 | Release assets and package tarballs are verified before publication | partial | `release.yml` builds assets/checks/publishes; `scripts/release-assets.sh`, `scripts/pack-design-packages.mjs`, `scripts/check-clean-install-matrix.mjs`, `docs/build-evidence.md` exist. | Full package tarball verification across clean consumers not evidenced as required by v2; publish path exists but pre-publish clean-consumer matrix incomplete. |
| 14 | Token, class and export removals trigger a major or migration process | partial | `release.yml` has breaking-change gate for `--jp-*`/`.jp-*`; `docs/releases.md` states semver policy; public API snapshot and compat-alias checks exist. | Export/token/class removal enforcement is partial and process-heavy; deprecation registry empty/unexercised; migration keys/notes not comprehensively enforced. |
| 15 | Performance budgets exist and are enforced | partial | `docs/performance-budgets.md`, `docs/perf-evidence.md`, `performance/baseline.json`, `scripts/measure-performance.mjs`, `check-performance-budgets` exist; checks pass. | No CI measurement artefacts/enforcement gate; runtime/manual metrics still pending and several budgets unknown. |
| 16 | Repository distinguishes personal-system intent from external support commitments | done | `README.rst` "Is this for you?" reconciles personal ownership with explicit support/licensing/maturity docs; `docs/support.md`. | Keep wording aligned as support evolves. |
| 17 | Local customizations have a safe, documented route upstream | partial | `docs/migration.md`, `docs/extensions.md`, `scripts/new-component.mjs`, `scripts/promote-experiment.mjs`, `scripts/add-brand.mjs`, AGENTS divergence rules. | No tool that checks common escape-hatch abuse beyond existing lint/divergence checks; promotion flow not fully v2-complete. |

## Key gaps summary

- **P0 blockers:** showcase separation not executed (external repo/tarball proof exists, but no released-package external install/CI proof; `apps/admin` in-repo); clean external install/framework matrix incomplete (tarball proof for React+Vite + plain HTML only); public API/subpath cleanup incomplete (source-first contract and compat aliases documented, but many source-file subpaths/typesVersions wildcard/package split remain); stable a11y/quality evidence insufficient (34 partial a11y, 19 stable without listed tests, no manual AT/touch/zoom/forced-colours/real browser audits); release migration/deprecation enforcement incomplete (registry empty/unexercised).
- **P1 gaps:** agent eval/visual regression/performance budgets/versioned docs have docs+harness+checks, but no executed scored runs, no captured visual baselines, no CI runtime perf enforcement/artefacts, no real published versioned docs site; no production adapter contract; framework matrix not fully supported/CI-proven.
- **Honest strengths:** manifest has maturity metadata for all 64 components; gates registry/check-all-gates cover 25 blocking gates with fast/full pass; UI contract/compat-alias/export-map/docs-index/tokens-contract checks pass; a11y evidence/static audit/test evidence/build evidence/perf evidence docs exist; clean-install matrix script passed 2/2 packed-tarball consumers; external showcase repo exists with recorded tarball build proof.

## Concrete next actions (cannot close in-repo alone)

- **Clean external install/framework matrix:** publish/install from registry or vetted tarballs in CI; add clean Next.js/Astro/static/Tailwind/vendored/public npm/GitHub Packages fixtures with build+import smoke.
- **Real audits:** run manual AT audits (VoiceOver/NVDA/JAWS as scoped) for stable components; capture evidence in `docs/accessibility.md` and component records.
- **External publish proof:** run real publish dry-run/release from CI with package tarball verification against clean consumers; verify GitHub Packages/public npm install paths.
- **Hardware/platform verification:** validate ESPHome/kiosk/mobile/Linux GUI outputs on target hardware; record evidence in `docs/platforms.md`.
- **Visual/perf evidence:** capture visual baselines with human review and run perf measurements in CI, publishing artefacts and enforcing budgets.
- **Versioned docs publish:** wire snapshot/publish helper into CI/release, deploy immutable snapshots, verify published site.

## Evidence paths

- Plan: `v2.md`
- Repo instructions: `AGENTS.md`, `README.rst`, `SKILL.md`
- Manifest/catalog: `packages/ui/src/components.manifest.json`, `docs/components.md`
- Policy/docs: `docs/support.md`, `docs/releases.md`, `docs/accessibility.md`, `docs/platforms.md`, `docs/consumers.md`, `docs/migration.md`, `docs/contributing.md`, `docs/ui-contract.md`, `docs/compat-aliases.md`, `docs/gates.md`
- Evidence docs: `docs/a11y-evidence.md`, `docs/a11y-static-audit.md`, `docs/a11y-test-evidence.md`, `docs/build-evidence.md`, `docs/clean-install-matrix.md`, `docs/perf-evidence.md`, `docs/showcase-proof.md`, `docs/showcase-external.md`, `docs/versioning-publish.md`
- CI/release: `.github/workflows/ci.yml`, `.github/workflows/release.yml`
- Scripts/gates: `scripts/check-all-gates.mjs`, `scripts/check-manifest.mjs`, `scripts/check-public-api.mjs`, `scripts/check-ui-contract.mjs`, `scripts/check-compat-aliases.mjs`, `scripts/check-a11y-evidence.mjs`, `scripts/check-clean-install-matrix.mjs`, `scripts/check-skill.mjs`, `scripts/check-a11y-matrix.mjs`, `scripts/check-consumer-matrix.mjs`, `scripts/consumer-check.mjs`, `scripts/public-api.snapshot.json`
- Packages/fixtures: `package.json`, `packages/ui/package.json`, `packages/tokens/package.json`, `examples/consumer/package.json`, `apps/admin/`
