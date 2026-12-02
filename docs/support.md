# Support and product contract

Jupiter v2 defines an explicit support contract for the design-system packages in this repository.

## Audience

- **Internal Jupiter projects**: primary audience.
- **External consumers**: may use published packages when they accept the support and licensing terms below.

## Maturity levels

Every public component/export/platform output should declare one maturity level:

| Level | Meaning |
|---|---|
| `stable` | Supported API/behaviour. Breaking changes follow migration policy. |
| `beta` | Useful, but has documented limitations and may change before stabilisation. |
| `experimental` | Evaluation only; may change or be removed. |
| `demo` | Showcase/example only; not a package compatibility promise. |

Machine-readable maturity lives in `packages/ui/src/components.manifest.json` (`schemaVersion >= 2`).

## Supported package surfaces

| Package | Purpose | Status |
|---|---|---|
| `@belikh/jupiter-tokens` | Token source and generated outputs | beta/stable by output; see `docs/platforms.md` |
| `@belikh/jupiter-ui` | React UI primitives/patterns | mixed; see manifest |
| `@belikh/jupiter-graphics` | Icons/logo/graphics assets | beta |
| `@belikh/jupiter-fonts` | Licensed font packaging | private/licensed |
| `@belikh/jupiter-esphome` | ESPHome widget generators | beta |
| `@belikh/jupiter-github` | GitHub asset/template generation | beta |
| `@belikh/jupiter-latex` / Rust crate | Platform outputs | beta |

## Framework/runtime assumptions

Current primary web support target:

- React 19
- React Router 7
- Vite/bundlers that consume package source/CSS as documented; `@belikh/jupiter-ui` also emits declaration files to `dist/`
- Node 24 in CI

Additional framework consumer fixtures (Next.js, Astro/static HTML, Tailwind v4, vendored install) are part of the v2 roadmap and should be added before claiming broad framework support.

## Browser and assistive technology

Stable UI components should target modern evergreen browsers and keyboard/screen-reader accessibility. Automated a11y checks do not equal full WCAG conformance; see `docs/accessibility.md`.

## Licensing

- Repository source code is MIT licensed unless a file/package states otherwise (`LICENSE`).
- Generated outputs should carry copyright/license metadata where applicable.

## Support expectations

This is a Jupiter-owned design system. Changes may be driven by Jupiter project needs. External users should pin versions and read migration notes before upgrading.

Public package export maps are guarded by `node scripts/check-public-api.mjs` against `scripts/public-api.snapshot.json`. Intentional export changes require snapshot update and migration/release review; CI runs the check in the build job and lint bundle.

## Quality gates

Current CI/local gates include manifest, public API snapshot, export-map, a11y matrix/report freshness, docs index/tokens contract, consumer matrix/consumer fixtures/install paths, agent-eval/performance-budgets/versioning/visual-regression/showcase-separation/deprecation doc checks, build/typecheck/tests/e2e, and consumer integration. See `docs/releases.md` and `.github/workflows/ci.yml`.

Status (2026-12-02): agent-eval, performance budgets, versioning, visual regression, and showcase separation are **scaffolded/plan checks only** - no scenario runs, no measured/enforced budgets, no versioned docs publishing, no visual baselines, no showcase extraction. Consumer fixtures are scaffolded and checked (structure/skeletons), not clean external install proof. Export-map passes; warnings remain for asset wildcards and `@belikh/jupiter-ui` top-level `typesVersions` `"*"`.

## Reporting issues

Use repository issues/PRs. Include package version, target platform, reproduction, and whether the issue concerns a stable, beta, experimental, or demo surface.
