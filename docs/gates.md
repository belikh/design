# Gates

Index of automated design-system gates. Status is honest: this doc describes gate intent and current registry; CI/lint wiring may run a subset.

## Purpose

- Make gate ownership and blocking status explicit.
- Provide one aggregator for key checks: `node scripts/check-all-gates.mjs`.
- Reduce fragmentation: add new check scripts to the registry and this doc.

## Commands

```bash
node scripts/check-all-gates.mjs          # full registry
node scripts/check-all-gates.mjs --fast   # skip slow/heavy gates
node scripts/check-all-gates.mjs --json   # machine-readable summary
```

Exit code: `0` when no blocking gate fails; `1` when any blocking gate fails.

## Gate registry

| ID | Gate | Script | Owner | Blocking | Fast | Description |
| --- | --- | --- | --- | --- | --- | --- |
| `manifest` | Component manifest | `scripts/check-manifest.mjs` | design-system | yes | yes | Component manifest schema, file/test refs, metadata. |
| `public-api` | Public API snapshot | `scripts/check-public-api.mjs` | design-system | yes | yes | Package exports, required docs, API snapshot drift. |
| `export-map` | Export map | `scripts/check-export-map.mjs` | design-system | yes | yes | No undocumented wildcard exports in public packages. |
| `compat-aliases` | Compat aliases | `scripts/check-compat-aliases.mjs` | design-system | yes | yes | Compat alias contract and package export mapping. |
| `ui-contract` | UI contract | `scripts/check-ui-contract.mjs` | design-system | yes | yes | UI package contract, exports, and build config. |
| `docs-index` | Docs index | `scripts/check-docs-index.mjs` | docs | yes | yes | `docs/README.md` links and v2 §17 doc coverage. |
| `tokens-contract` | Tokens contract | `scripts/check-tokens-contract.mjs` | tokens | yes | yes | Token groups, roles, brand preset contract. |
| `consumer-matrix` | Consumer matrix | `scripts/check-consumer-matrix.mjs` | design-system | yes | yes | Consumer/framework support matrix structure and evidence. |
| `a11y-matrix` | A11y/quality matrix | `scripts/check-a11y-matrix.mjs` | a11y | yes | yes | Manifest a11y metadata and docs accessibility/platform matrices. |
| `skill` | Skill drift | `scripts/check-skill.mjs` | design-system | yes | yes | Agent skill paths/scripts/packages/facts match repo. |
| `divergence` | Divergence | `scripts/check-divergence.mjs` | design-system | yes | yes | No app/library/token/class divergence regressions. |
| `deprecations` | Deprecations | `scripts/check-deprecations.mjs` | design-system | yes | yes | Deprecation metadata and docs consistency. |
| `versioning-doc` | Versioning doc | `scripts/check-versioning-doc.mjs` | release | yes | yes | Release/versioning documentation contract. |
| `showcase-separation` | Showcase separation | `scripts/check-showcase-separation.mjs` | design-system | yes | yes | Showcase/demo separation rules. |
| `versions` | Versions | `scripts/check-versions.mjs` | release | yes | yes | Package version alignment. |
| `a11y-report` | A11y report | `scripts/generate-a11y-report.mjs --check` | a11y | yes | yes | Generated a11y report is up to date. |
| `components-doc` | Components doc | `scripts/generate-components-doc.mjs --check` | docs | yes | yes | Generated components doc is up to date. |
| `agent-eval` | Agent evaluation | `scripts/check-agent-eval.mjs` | design-system | yes | yes | Agent evaluation scenario/doc contract. |
| `performance-budgets` | Performance budgets | `scripts/check-performance-budgets.mjs` | performance | yes | yes | Performance budget doc/baseline/measurement contract. |
| `visual-regression` | Visual regression | `scripts/check-visual-regression.mjs` | design-system | yes | yes | Visual regression manifest/doc/harness contract. |
| `install-paths` | Install paths | `scripts/check-install-paths.mjs` | release | yes | no | Local install/scaffold smoke checks (temp project). |
| `a11y-evidence` | A11y evidence | `scripts/check-a11y-evidence.mjs` | a11y | yes | no | A11y evidence report from tests/e2e artefacts. |
| `clean-install-matrix` | Clean install matrix | `scripts/check-clean-install-matrix.mjs` | release | yes | no | Pack/install/build matrix for clean external installs. |
| `consumer-fixtures` | Consumer fixtures | `scripts/check-consumer-fixtures.mjs` | design-system | yes | yes | Consumer fixture structure/readme/package contracts. |
| `consumer-check` | Consumer runtime | `scripts/consumer-check.mjs` | tokens | yes | no | End-to-end token change reaches consumer build outputs. |

## Blocking status

- **Blocking (yes)**: failure means gate did not pass; aggregator exits non-zero.
- **Advisory (no)**: none currently in registry; add only with explicit rationale in script and this doc.
- **Fast (no)**: skipped by `--fast` because it performs builds/scaffolds/heavy runtime work.

## Ownership

| Owner | Scope |
| --- | --- |
| `design-system` | Manifest, API/export contracts, divergence, deprecations, showcase separation, consumer contracts. |
| `tokens` | Token contract and token-to-consumer runtime proof. |
| `docs` | Docs index and generated component documentation. |
| `a11y` | Accessibility matrix/report contracts. |
| `release` | Version alignment, versioning/install path checks. |
| `performance` | Performance budget contract. |

## Known gaps

- Registry includes key `check-*` scripts and `consumer-check`; it does not run `lint:style`, typecheck, tests, or build. Those remain separate CI/lint commands.
- `npm run lint` in `package.json` runs a hand-curated chain; it is not yet generated from this registry. Drift possible until unified.
- `consumer-check`, `install-paths`, `a11y-evidence`, and `clean-install-matrix` are slow; full mode cost is higher than fast mode.
- Generated-doc checks (`a11y-report --check`, `components-doc --check`) depend on generator scripts, not dedicated `check-*` files.
- No single machine-readable gate manifest file yet beyond script registry; `--json` output is the current contract.
- Owners are role labels, not individual maintainers; add CODEOWNERS mapping if individual ownership needed.
