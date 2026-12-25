# Compat aliases and legacy deep paths

Policy, inventory, and deprecation timeline for `@belikh/jupiter-ui` compat aliases and legacy deep paths. Source of truth for alias removal planning.

## Policy

- Compat aliases remain exported and supported until formally deprecated.
- No compat alias is removed in a minor or patch release. Removal requires a major release (`vX.0.0`).
- Before removal: add a `docs/deprecations.md` registry entry, add migration note to `CHANGELOG.md`, and update this document.
- `Status` values: `compat` (supported, no removal scheduled), `deprecated` (removal scheduled; migration required), `removed` (removed in major release; keep row for history).
- `Remove in` must be `vX.0.0` or `TBD`. `TBD` means no date set; removal still requires major release + migration note.
- New code should use canonical paths. Compat aliases exist only for consumer/repo migration.

## Timeline

| Stage | Requirement |
| --- | --- |
| Compat | Alias exported. Canonical path documented. No warning required. |
| Deprecated | Registry entry in `docs/deprecations.md`, manifest/deprecation note where applicable, changelog entry, migration path. At least one minor release before removal for stable surfaces. |
| Removed | Major release only. Remove export, update snapshot/docs, record removal in changelog and this table. |

Current state: **no compat aliases formally deprecated**. All entries below are `compat`. Target removal window: earliest `v2.0.0`, only after migration notes and consumer warning window.

## Canonical paths

Canonical group/functional paths (preferred):

- Groups: `./core`, `./overlays`, `./navigation`, `./feedback`, `./preferences`, `./patterns`
- App/kit: `./kit`, `./extra`
- Inputs/forms: `./inputs`, `./forms`, `./editable`
- Data/charts: `./table`, `./charts`, `./simpletable`, `./chartTools`, `./tableExport`, `./tableFilters`, `./tableUtils`, `./selection`, `./bulkEdit`
- State/sync: `./store`, `./sync`, `./mock`, `./undo`, `./i18n`, `./stage`, `./touch`
- Components: `./Icon`, `./BrandPicker`, `./TabBar`, `./Planner`, `./Terrain`, `./ErrorBoundary`, `./BulkEditPanel`
- Styles/meta: `./dataTable.css`, `./editable.css`, `./styles/*.css`, `./components.manifest.json`, `./package.json`

## Inventory

| Alias | Canonical | Kind | Status | Since | Remove in | Migration |
| --- | --- | --- | --- | --- | --- | --- |
| `./store.tsx` | `./store` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/store.tsx` with `@belikh/jupiter-ui/store`. |
| `./DataTable` | `./table` | capitalized | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/DataTable` with `@belikh/jupiter-ui/table`. |
| `./DataTable.tsx` | `./table` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/DataTable.tsx` with `@belikh/jupiter-ui/table`. |
| `./Charts` | `./charts` | capitalized | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/Charts` with `@belikh/jupiter-ui/charts`. |
| `./Charts.tsx` | `./charts` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/Charts.tsx` with `@belikh/jupiter-ui/charts`. |
| `./BrandPicker.tsx` | `./BrandPicker` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/BrandPicker.tsx` with `@belikh/jupiter-ui/BrandPicker`. |
| `./BulkEditPanel.tsx` | `./BulkEditPanel` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/BulkEditPanel.tsx` with `@belikh/jupiter-ui/BulkEditPanel`. |
| `./ErrorBoundary.tsx` | `./ErrorBoundary` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/ErrorBoundary.tsx` with `@belikh/jupiter-ui/ErrorBoundary`. |
| `./Icon.tsx` | `./Icon` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/Icon.tsx` with `@belikh/jupiter-ui/Icon`. |
| `./Planner.tsx` | `./Planner` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/Planner.tsx` with `@belikh/jupiter-ui/Planner`. |
| `./TabBar.tsx` | `./TabBar` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/TabBar.tsx` with `@belikh/jupiter-ui/TabBar`. |
| `./Terrain.tsx` | `./Terrain` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/Terrain.tsx` with `@belikh/jupiter-ui/Terrain`. |
| `./bulkEdit.ts` | `./bulkEdit` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/bulkEdit.ts` with `@belikh/jupiter-ui/bulkEdit`. |
| `./chartTools.tsx` | `./chartTools` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/chartTools.tsx` with `@belikh/jupiter-ui/chartTools`. |
| `./editable.tsx` | `./editable` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/editable.tsx` with `@belikh/jupiter-ui/editable`. |
| `./extra.tsx` | `./extra` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/extra.tsx` with `@belikh/jupiter-ui/extra`. |
| `./forms.tsx` | `./forms` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/forms.tsx` with `@belikh/jupiter-ui/forms`. |
| `./i18n.ts` | `./i18n` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/i18n.ts` with `@belikh/jupiter-ui/i18n`. |
| `./inputs.tsx` | `./inputs` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/inputs.tsx` with `@belikh/jupiter-ui/inputs`. |
| `./kit.tsx` | `./kit` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/kit.tsx` with `@belikh/jupiter-ui/kit`. |
| `./mock.ts` | `./mock` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/mock.ts` with `@belikh/jupiter-ui/mock`. |
| `./selection.ts` | `./selection` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/selection.ts` with `@belikh/jupiter-ui/selection`. |
| `./simpletable.tsx` | `./simpletable` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/simpletable.tsx` with `@belikh/jupiter-ui/simpletable`. |
| `./stage.ts` | `./stage` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/stage.ts` with `@belikh/jupiter-ui/stage`. |
| `./sync.tsx` | `./sync` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/sync.tsx` with `@belikh/jupiter-ui/sync`. |
| `./tableExport.ts` | `./tableExport` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/tableExport.ts` with `@belikh/jupiter-ui/tableExport`. |
| `./tableFilters.ts` | `./tableFilters` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/tableFilters.ts` with `@belikh/jupiter-ui/tableFilters`. |
| `./tableUtils.ts` | `./tableUtils` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/tableUtils.ts` with `@belikh/jupiter-ui/tableUtils`. |
| `./touch.ts` | `./touch` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/touch.ts` with `@belikh/jupiter-ui/touch`. |
| `./undo.ts` | `./undo` | extensioned | compat | v1.0.0 | v2.0.0 | Replace `@belikh/jupiter-ui/undo.ts` with `@belikh/jupiter-ui/undo`. |
| `./TreeView.tsx` | `./TreeView` | extensioned | compat | v2.7.0 | v3.0.0 | Replace `@belikh/jupiter-ui/TreeView.tsx` with `@belikh/jupiter-ui/TreeView`. |
| `./QrCode.tsx` | `./QrCode` | extensioned | compat | v2.7.0 | v3.0.0 | Replace `@belikh/jupiter-ui/QrCode.tsx` with `@belikh/jupiter-ui/QrCode`. |
| `./qrMatrix.ts` | `./qrMatrix` | extensioned | compat | v2.7.0 | v3.0.0 | Replace `@belikh/jupiter-ui/qrMatrix.ts` with `@belikh/jupiter-ui/qrMatrix`. |
| `./QrScanner.tsx` | `./QrScanner` | extensioned | compat | v2.7.0 | v3.0.0 | Replace `@belikh/jupiter-ui/QrScanner.tsx` with `@belikh/jupiter-ui/QrScanner`. |

## Verification

```bash
node scripts/check-compat-aliases.mjs
```

The check validates table structure, required policy sections, status/timeline values, and that inventory matches known compat aliases in `packages/ui/package.json` exports. It does not prove external consumer migration; it enforces the deprecation-policy record.