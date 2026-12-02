# Releases and compatibility

## Versioning

Jupiter uses semantic versioning across published packages/token source.

- **major**: removed public exports, renamed tokens/classes with incompatible migration, incompatible prop semantics.
- **minor**: backwards-compatible components, props, outputs, platform support.
- **patch**: bug fixes, performance fixes, documentation corrections.

## Pre-release checks

Run the current local gates before release:

```bash
npm run build
npm run lint
npm run typecheck
npm test
npm run check:versions
npm run check:manifest
npm run check:skill
npm run check:public-api
npm run check:a11y-matrix
npm run check:consumer-matrix
npm run check:consumer-fixtures
npm run check:agent-eval
npm run check:performance-budgets
npm run check:versioning-doc
npm run check:visual-regression
npm run check:showcase-separation
npm run check:deprecations
npm run check:export-map
npm run check:a11y-report
npm run check:components-doc
npm run check:consumer
```

## Current gates

| Gate | Command | CI wired | Local | Purpose |
| --- | --- | --- | --- | --- |
| Divergence/style/skill/manifest/public API lint bundle | `npm run lint` | Yes (`ci.yml` build) | Yes | Runs divergence check, admin style lint, skill, manifest, public API, agent-eval, performance-budgets, versioning-doc, visual-regression, showcase-separation, deprecations, export-map, consumer-fixtures. |
| Manifest | `npm run check:manifest` | Yes (via `npm run lint`) | Yes | Validates component manifest structure/metadata. |
| Skill | `npm run check:skill` | Yes (via `npm run lint`) | Yes | Verifies agent skill matches repo expectations. |
| A11y matrix | `npm run check:a11y-matrix` | Yes (`ci.yml` build) | Yes | Validates `docs/accessibility.md` matrix, manifest a11y metadata, and platform matrix. |
| Public API | `npm run check:public-api` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates package export maps, required docs, manifest schema version, and `scripts/public-api.snapshot.json`. |
| Consumer matrix | `npm run check:consumer-matrix` | Yes (`ci.yml` build) | Yes | Validates `docs/consumers.md` matrix and known packages. |
| Consumer fixtures | `npm run check:consumer-fixtures` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates `docs/consumer-fixtures.md` and `examples/consumers/*` skeletons/README/commands; not clean external install proof. |
| Agent eval | `npm run check:agent-eval` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates `docs/agent-evaluation.md` structure (scenarios/rubric); does not run scenarios. |
| Performance budgets | `npm run check:performance-budgets` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates `docs/performance-budgets.md` structure; budgets not measured/enforced yet. |
| Versioning doc | `npm run check:versioning-doc` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates `docs/versioning.md` required sections/model. |
| Visual regression plan | `npm run check:visual-regression` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates `docs/visual-regression.md` plan structure; no baselines/CI snapshots. |
| Showcase separation | `npm run check:showcase-separation` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates `docs/showcase-separation.md` plan; reports in-repo showcase/fixture reality. |
| Deprecations | `npm run check:deprecations` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates `docs/deprecations.md` registry and manifest deprecation consistency. |
| Export map | `npm run check:export-map` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Audits wildcard exports/typesVersions; `./*` wildcard fails, asset/typesVersions wildcards warn. `@belikh/jupiter-ui` `./*` removed; warnings remain for asset wildcards and top-level `typesVersions` `"*"`. |
| A11y report freshness | `npm run check:a11y-report` (`node scripts/generate-a11y-report.mjs --check`) | Yes (`ci.yml` build) | Yes | Fails if `docs/accessibility.md` is stale; regenerate with `npm run generate:a11y-report` and commit. |
| Components doc freshness | `npm run check:components-doc` (`node scripts/generate-components-doc.mjs --check`) | Yes (`ci.yml` build) | Yes | Fails if `docs/components.md` is stale; regenerate with `npm run generate:components-doc` and commit. |
| Typecheck | `npm run typecheck` | Yes (`ci.yml` build) | Yes | Typechecks packages/admin after package builds. |
| Tests | `npm test` | Yes (`ci.yml` build) | Yes | Runs UI/admin/ESPhome/GitHub tests. |
| Build | `npm run build` | Yes (`ci.yml` build) | Yes | Builds packages and admin app. |
| Consumer integration | `npm run check:consumer` | Yes (`ci.yml` build) | Yes | Builds `examples/consumer`, applies a design change, verifies, and restores. |

`check-public-api.mjs` compares `scripts/public-api.snapshot.json`. For intentional public export changes, run `node scripts/check-public-api.mjs --write` and include the snapshot in release/migration review.

CI also runs additional gates not listed as pre-release commands above, including install-path checks, version sync, sample export checks, palette checks, browser e2e, generated Rust/GitHub artefact freshness, release asset build, LaTeX compilation, Rust checks, and Linux GUI output validation. See `.github/workflows/ci.yml` for the full pipeline.

## Breaking changes

- Record breaking changes in `CHANGELOG.md` and migration notes.
- Provide replacement/deprecation path where possible.
- Keep migration keys/notes for renamed tokens/classes/exports.
- Do not silently remove stable public API.
- Treat export-map/snapshot changes as public API changes; review with `node scripts/check-public-api.mjs`.

## Release artefacts

Release assets are built by `scripts/release-assets.sh` and workflow publishing. Verify package tarballs and generated files before publication. Package builds should also produce publish-facing declaration/output files where configured (for example `@belikh/jupiter-ui` emits declarations to `dist/` via `npm run build -w @belikh/jupiter-ui`).
