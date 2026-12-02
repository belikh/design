# Documentation index

Index for Jupiter Design System docs. Status is honest: `draft`, `stable`, or `generated` where appropriate.

## Purpose

- Give agents and contributors a short map of design-system documentation.
- Separate package contract docs from notes, specs, and historical material.
- Point to canonical sources; do not duplicate them.

## Reading order

1. [`../README.rst`](../README.rst) - product positioning and quick links.
2. [`../START.md`](../START.md) - fastest supported route to a working app.
3. [`../AGENTS.md`](../AGENTS.md) - repository rules for agents.
4. [`../SKILL.md`](../SKILL.md) - installable package-level agent skill.
5. [`support.md`](./support.md) - support, audience, maturity, licensing.
6. [`consuming.md`](./consuming.md) - install and package use.
7. [`tokens.md`](./tokens.md) - token model and naming.
8. [`components.md`](./components.md) - component selection, composition, manifest.
9. [`recipes.md`](./recipes.md) - stable page patterns.
10. [`accessibility.md`](./accessibility.md) - a11y expectations and checks.
11. [`platforms.md`](./platforms.md) - platform outputs and verification levels.
12. [`releases.md`](./releases.md) - versioning and release checks.
13. [`contributing.md`](./contributing.md) - contribution and promotion rules.

## Core docs

| Doc | Purpose | Status |
| --- | --- | --- |
| [`support.md`](./support.md) | Support contract, maturity, licensing, audience. | draft |
| [`consuming.md`](./consuming.md) | How projects depend on `@belikh/jupiter-*`. | draft |
| [`tokens.md`](./tokens.md) | Token source, model, naming, generation. | draft |
| [`components.md`](./components.md) | Component adoption, manifest, composition rules. | draft |
| [`recipes.md`](./recipes.md) | Common page shapes and scaffolds. | draft |
| [`extensions.md`](./extensions.md) | Approved customisation and extension points. | draft |
| [`migration.md`](./migration.md) | Local-to-upstream and breaking-change migration. | draft |
| [`adapters.md`](./adapters.md) | Data/platform adapter boundaries and wrappers. | draft |
| [`accessibility.md`](./accessibility.md) | Accessibility baseline, testing, review. | draft |
| [`platforms.md`](./platforms.md) | Platform matrix and verification levels. | draft |
| [`releases.md`](./releases.md) | Semver, pre-release checks, release artefacts. | draft |
| [`contributing.md`](./contributing.md) | Contribution workflow and quality checks. | draft |

## Consumer and template docs

| Doc | Purpose | Status |
| --- | --- | --- |
| [`consumers.md`](./consumers.md) | Consumer/framework support matrix; honest CI status. | draft |
| [`consumer-fixtures.md`](./consumer-fixtures.md) | Consumer fixture skeleton index; structure checked, not external install proof. | draft |
| [`templates.md`](./templates.md) | Starting points and templates. | draft |

## Governance and v2 gates

| Doc | Purpose | Status |
| --- | --- | --- |
| [`v2-status.md`](./v2-status.md) | Honest v2 acceptance/gap status map. | draft |
| [`versioning.md`](./versioning.md) | Docs versioning model and release linkage. | draft |
| [`versioning-publish.md`](./versioning-publish.md) | Local helper for versioned docs snapshot publish flow; no CI publish/deploy wiring. | draft |
| [`deprecations.md`](./deprecations.md) | Deprecation registry and migration policy. | draft |
| [`gates.md`](./gates.md) | Automated gate index and aggregator entry point. | draft |
| [`ui-contract.md`](./ui-contract.md) | `@belikh/jupiter-ui` source-vs-dist contract; current contract recorded. | draft |
| [`compat-aliases.md`](./compat-aliases.md) | Compat alias/legacy deep-path policy, inventory, removal timeline. | draft |
| [`export-map.md`](./export-map.md) | Export map/wildcard audit and remediation. | draft |
| [`agent-evaluation.md`](./agent-evaluation.md) | Agent evaluation scenarios/rubric; no runs yet. | draft |
| [`performance-budgets.md`](./performance-budgets.md) | Performance budget targets; not measured yet. | draft |
| [`visual-regression.md`](./visual-regression.md) | Visual regression plan/scope; baselines not wired. | draft |
| [`showcase-separation.md`](./showcase-separation.md) | Showcase separation plan and blockers. | draft |

## Evidence and audits

| Doc | Purpose | Status |
| --- | --- | --- |
| [`a11y-evidence.md`](./a11y-evidence.md) | Generated in-repo a11y command evidence; manual audits still required. | generated |
| [`a11y-static-audit.md`](./a11y-static-audit.md) | Generated static a11y scan over manifest/source; not runtime/AT audit. | generated |
| [`a11y-test-evidence.md`](./a11y-test-evidence.md) | Recorded automated a11y test command evidence; no manual audit. | draft |
| [`build-evidence.md`](./build-evidence.md) | Generated build/lint/test command evidence snapshot. | generated |
| [`clean-install-matrix.md`](./clean-install-matrix.md) | Clean tarball install/build evidence; honest scope limits. | draft |
| [`perf-evidence.md`](./perf-evidence.md) | Generated performance measurement snapshot; not a pass claim. | generated |
| [`showcase-external.md`](./showcase-external.md) | External showcase repo provisioned; release-install gap remains. | draft |
| [`showcase-proof.md`](./showcase-proof.md) | Tarball showcase install/build proof; not released-registry proof. | draft |
| [`v2-completion-audit.md`](./v2-completion-audit.md) | Brutal-honesty v2 completion audit snapshot. | draft |

## Specs, notes, and historical material

| Doc | Purpose | Status |
| --- | --- | --- |
| [`admin-dashboard-spec.md`](./admin-dashboard-spec.md) | Admin template coverage spec. | draft |
| [`modernisation.md`](./modernisation.md) | Modernisation backlog and status tracking. | draft |
| [`merge-notes.md`](./merge-notes.md) | Historical notes from docs/admin merge. | draft |
| [`design-system-post.md`](./design-system-post.md) | Background article / rationale. | draft |
| [`status/`](./status/) | Component/view coverage status notes. | draft |

## Canonical sources

- Token source: [`../packages/tokens/jupiter.tokens.json`](../packages/tokens/jupiter.tokens.json)
- Component manifest: [`../packages/ui/src/components.manifest.json`](../packages/ui/src/components.manifest.json)
- v2 plan: [`../v2.md`](../v2.md)

## Missing or planned by v2

No v2 §17 root docs missing at this check. Keep this section for future gaps; do not claim planned docs as stable.
