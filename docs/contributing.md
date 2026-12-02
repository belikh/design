# Contributing

## Before changing UI

1. Read `AGENTS.md` and `packages/ui/skill/SKILL.md`.
2. Check `packages/ui/src/components.manifest.json` before creating new UI.
3. Prefer existing components/tokens; extend upstream when gap is reusable.

## Development checks

Run the relevant local checks before opening or updating a PR:

```bash
npm ci
npm run build
npm run lint
npm run typecheck
npm test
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

| Gate | Command | CI wired | Local | Notes |
| --- | --- | --- | --- | --- |
| Lint bundle | `npm run lint` | Yes (`ci.yml` build) | Yes | Runs divergence, admin style lint, skill, manifest, public API, agent-eval, performance-budgets, versioning-doc, visual-regression, showcase-separation, deprecations, export-map, consumer-fixtures. |
| Manifest | `npm run check:manifest` | Yes (via `npm run lint`) | Yes | Component manifest schema/metadata check. |
| A11y matrix | `npm run check:a11y-matrix` | Yes (`ci.yml` build) | Yes | Checks accessibility/quality matrix and platform coverage metadata. |
| Public API | `npm run check:public-api` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Checks export maps, required docs, and API snapshot. For intentional changes: `node scripts/check-public-api.mjs --write`. |
| Consumer matrix | `npm run check:consumer-matrix` | Yes (`ci.yml` build) | Yes | Checks consumer matrix/docs coverage. |
| Consumer fixtures | `npm run check:consumer-fixtures` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates `docs/consumer-fixtures.md` and `examples/consumers/*` skeletons; not clean external install proof. |
| Agent eval | `npm run check:agent-eval` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates agent-evaluation doc structure; no scenario runs. |
| Performance budgets | `npm run check:performance-budgets` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates performance budget doc structure; not measured/enforced. |
| Versioning doc | `npm run check:versioning-doc` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates docs versioning model doc. |
| Visual regression plan | `npm run check:visual-regression` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates visual regression plan structure; baselines not wired. |
| Showcase separation | `npm run check:showcase-separation` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates showcase separation plan; separation not executed. |
| Deprecations | `npm run check:deprecations` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Validates deprecation registry/manifest consistency. |
| Export map | `npm run check:export-map` | Yes (`ci.yml` build and via `npm run lint`) | Yes | Audits export wildcards/typesVersions; `./*` fails, warnings allowed. |
| A11y report freshness | `npm run check:a11y-report` | Yes (`ci.yml` build, `--check`) | Yes | Fails if `docs/accessibility.md` is stale; regenerate with `npm run generate:a11y-report` and commit. |
| Components doc freshness | `npm run check:components-doc` | Yes (`ci.yml` build, `--check`) | Yes | Fails if `docs/components.md` is stale; regenerate with `npm run generate:components-doc` and commit. |
| Typecheck | `npm run typecheck` | Yes (`ci.yml` build) | Yes | TypeScript checks after package builds. |
| Tests | `npm test` | Yes (`ci.yml` build) | Yes | Package/admin/ESPhome/GitHub tests. |
| Build | `npm run build` | Yes (`ci.yml` build) | Yes | Package and admin build. |
| Consumer integration | `npm run check:consumer` | Yes (`ci.yml` build) | Yes | Verifies a design change reaches `examples/consumer`. |

CI also runs additional gates: install paths, version sync, sample export check, palette check, browser e2e, generated Rust/GitHub artefact freshness, release assets, LaTeX, Rust, and Linux GUI validation. Use `.github/workflows/ci.yml` as the source of truth.

## Component changes

- Add/update tests.
- Update manifest entry (status/package/since/a11y/tests).
- Update docs/skill if public behaviour changes.
- Keep accessibility states: keyboard, focus, disabled/loading/error/empty where relevant.

## Token/output changes

- Edit token source, not generated dist.
- Regenerate with build.
- Check version sync and consumer impact.

## Promotion

Use promotion flow for reusable demo/local patterns. Do not copy shared primitives into apps.
