# Export map

Status: v2 gap `ui wildcard export remains` closed for `@belikh/jupiter-ui` wildcard (v2.md §5, §21). `check-export-map` partial warning closed for standard `typesVersions["*"]` container and documented asset wildcards. Phase B group subpaths `/core`, `/overlays`, `/navigation`, `/feedback`, `/preferences`, `/patterns` added as compat-safe barrels over existing components. Compat alias deprecation policy/check present (`docs/compat-aliases.md`, `scripts/check-compat-aliases.mjs`).

Owner: design-system package maintainers.  
Scope: public package export maps under `packages/*/package.json`.

## Current export map

Snapshot source: `packages/*/package.json` and `scripts/public-api.snapshot.json`.

| Package | Public? | Wildcard exports | Notes |
|---|---:|---|---|
| `@belikh/jupiter-esphome` | yes | none | Explicit `.` and `./package.json`. |
| `@belikh/jupiter-fonts` | yes (licensed/private assets) | none | Explicit font file exports under `./files/*name*`; `./files/*` removed. |
| `@belikh/jupiter-github` | yes | `./graphics/*` | Assets/templates explicit. `./graphics/*` accepted large asset tree (generated icon SVGs; contract below). |
| `@belikh/jupiter-graphics` | yes | `./svg/*` | Logo files explicit. `./svg/*` accepted large generated dist tree (contract below). |
| `@belikh/jupiter-tokens` | yes | none | Explicit generated outputs. |
| `@belikh/jupiter-ui` | yes | none | Explicit subpaths for known/public src files, styles, compat aliases. No `./*`. `typesVersions["*"]` is standard TS container. |

### `@belikh/jupiter-ui` export policy

- No `./*` wildcard export.
- `typesVersions` uses standard top-level `"*"` mapping object; keys/values inside must stay explicit (no wildcard patterns).
- Explicit exports for non-test public src files: components, helpers, styles, manifest.
- Compat aliases kept: `./store.tsx`, capitalized aliases, extensioned module paths used in repo/consumers.
- Grouped v2 subpaths added (Phase B): `./core`, `./overlays`, `./navigation`, `./feedback`, `./preferences`, `./patterns`. Barrels re-export existing components; explicit paths and compat aliases remain.

### `@belikh/jupiter-ui` current exports

Canonical groups:

- **Group barrels (v2 §5 Phase B):** `./core`, `./overlays`, `./navigation`, `./feedback`, `./preferences`, `./patterns`
- **App/kit:** `./kit`, `./extra`, `./Icon`, `./BrandPicker`, `./TabBar`, `./Planner`, `./Terrain`, `./ErrorBoundary`
- **Inputs/forms:** `./inputs`, `./forms`, `./editable`
- **Data/charts:** `./table`, `./DataTable`, `./charts`, `./Charts`, `./simpletable`, `./chartTools`, `./tableExport`, `./tableFilters`, `./tableUtils`, `./selection`, `./bulkEdit`, `./BulkEditPanel`
- **State/sync:** `./store`, `./store.tsx`, `./sync`, `./mock`, `./undo`, `./i18n`, `./stage`, `./touch`
- **Styles:** `./dataTable.css`, `./editable.css`, `./styles/*.css` (explicit file exports)
- **Meta:** `./components.manifest.json`, `./package.json`

See `packages/ui/package.json` for full authoritative map.

## Accepted asset wildcard contracts

Wildcards are errors for `./*` and warnings by default. Only documented large/stable asset trees below are accepted by `scripts/check-export-map.mjs`.

| Package | Export key | Contract | Why wildcard accepted | Change rule |
|---|---|---|---|---|
| `@belikh/jupiter-github` | `./graphics/*` | Maps to `./graphics/*`; generated icon SVG assets under `packages/github/graphics/**`. | Large generated tree (530 files); explicit enumeration would be noisy and churn-heavy. | Add/remove files only via generator/build; keep paths stable within major; document breaking path removals. |
| `@belikh/jupiter-graphics` | `./svg/*` | Maps to `./dist/svg/*`; generated SVG output. | Large generated dist tree (265 files); build output, not hand-maintained source list. | Treat published SVG paths as asset contract; breaking path removals require semver-major/migration note. |

Non-accepted wildcard export keys: make explicit or add contract here and to `ACCEPTED_ASSET_WILDCARDS` in `scripts/check-export-map.mjs`.

## Wildcard risk

| Risk | Impact | Current exposure |
|---|---|---|
| Accidental public API | Any `src/*` file becomes semver-sensitive. | Mitigated for `@belikh/jupiter-ui` by explicit exports. |
| No tree/package boundary | Consumers import internals bypassing intended modules. | Mitigated for UI; internal/test files not exported. |
| Migration drag | Hard to remove/rename files. | Reduced; export map explicit except accepted asset trees. |
| Tooling/type ambiguity | Wildcard `typesVersions` hides missing type entries. | Mitigated; UI uses standard top-level `"*"` container with explicit subpath mappings. |
| Asset wildcard creep | Path moves become breaking. | Limited to documented accepted asset contracts (`github/graphics/*`, `graphics/svg/*`). |

## Remaining work

| Item | Owner | Next action |
|---|---|---|
| UI grouped subpaths Phase B follow-up | `@belikh/jupiter-ui` maintainers | Refine barrel membership as components stabilise; keep compat aliases; document migration before removals. |
| Reduce accepted asset wildcards where practical | package owners | If github graphics or graphics svg stabilise/split, enumerate or add narrower explicit subpaths; keep contract doc in sync. |
| Source-vs-dist contract for UI (v2 §4/§5) | `@belikh/jupiter-ui` maintainers | Decide publish artifact shape; update exports/types/consumers. |
| Compat alias deprecation execution | maintainers + release owner | Policy/check present (`docs/compat-aliases.md`, `scripts/check-compat-aliases.mjs`); keep changelog/migration notes before any alias removal. |

## Verification

```bash
node scripts/check-export-map.mjs
node scripts/check-compat-aliases.mjs
node scripts/check-public-api.mjs
node scripts/check-manifest.mjs
```

`check-export-map.mjs` fails on `./*` in public packages; warns on undocumented wildcard export keys/targets and true wildcard `typesVersions` patterns; allows standard `typesVersions["*"]` container and documented accepted asset wildcards.
