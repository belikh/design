# Static A11y Audit

Generator: `node scripts/audit-a11y-static.mjs`

## Scope

Static audit over `packages/ui/src/components.manifest.json` and referenced component source files. Checks basic a11y signals only.

## Honest Limitations

- Static scan only: regex/pattern matching over source and manifest metadata.
- No runtime DOM, no browser, no assistive technology, no screen reader audit.
- No keyboard traversal proof, no focus order proof, no announcement proof.
- No colour contrast, zoom/reflow, forced-colours, or reduced-motion runtime verification.
- Signals indicate presence patterns, not correctness or sufficiency.

## Commands

```sh
node scripts/audit-a11y-static.mjs
node scripts/audit-a11y-static.mjs --json
node scripts/check-manifest.mjs
```

## Summary

- Components: 67
- Source files scanned: 22
- With ARIA attributes: 62
- With role: 57
- With labels/names: 62
- With keyboard handlers: 39
- With focus management: 38
- With warnings: 0

## Component Signals

| Component | File | Manifest a11y | Tests | ARIA | Role | Labels | Keyboard | Focus | Warnings |
| --- | --- | --- | ---: | --- | --- | --- | --- | --- | --- |
| `Alert` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Badge` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `BarChart` | `Charts.tsx` | reviewed | 0 | yes (23) | yes (18) | yes (26) | no | no | — |
| `BrandPicker` | `BrandPicker.tsx` | partial | 1 | yes (5) | yes (1) | yes (4) | no | no | — |
| `Btn` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `BulkEditPanel` | `BulkEditPanel.tsx` | partial | 1 | yes (5) | yes (3) | yes (9) | no | yes (1) | — |
| `Callout` | `kit.tsx` | partial | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Checkbox` | `inputs.tsx` | partial | 1 | yes (31) | yes (12) | yes (40) | yes (2) | yes (3) | — |
| `Combobox` | `inputs.tsx` | reviewed | 1 | yes (31) | yes (12) | yes (40) | yes (2) | yes (3) | — |
| `ConfirmDelete` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `ConflictPrompt` | `sync.tsx` | reviewed | 1 | yes (1) | yes (1) | no | no | no | — |
| `createCollection` | `mock.ts` | reviewed | 1 | no | no | no | no | no | — |
| `DataTable` | `DataTable.tsx` | reviewed | 2 | yes (50) | yes (16) | yes (91) | yes (9) | yes (6) | — |
| `Disclosure` | `kit.tsx` | partial | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Donut` | `Charts.tsx` | reviewed | 0 | yes (23) | yes (18) | yes (26) | no | no | — |
| `Drawer` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Editable` | `editable.tsx` | reviewed | 1 | yes (17) | yes (5) | yes (15) | yes (4) | yes (13) | — |
| `EmptyState` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Field` | `inputs.tsx` | reviewed | 1 | yes (31) | yes (12) | yes (40) | yes (2) | yes (3) | — |
| `FieldEditor` | `editable.tsx` | reviewed | 1 | yes (17) | yes (5) | yes (15) | yes (4) | yes (13) | — |
| `FormSummary` | `forms.tsx` | partial | 0 | yes (3) | yes (2) | yes (4) | no | no | — |
| `Icon` | `Icon.tsx` | partial | 1 | yes (2) | yes (1) | yes (1) | no | no | — |
| `initTouchMode` | `touch.ts` | partial | 0 | no | no | no | no | no | — |
| `KeyValue` | `kit.tsx` | partial | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `LineChart` | `Charts.tsx` | reviewed | 1 | yes (23) | yes (18) | yes (26) | no | no | — |
| `Menu` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Modal` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `PageHeader` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `PageSkeleton` | `kit.tsx` | partial | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Pagination` | `kit.tsx` | partial | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Panel` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `parseDateShortcut` | `forms.tsx` | partial | 0 | yes (3) | yes (2) | yes (4) | no | no | — |
| `PlanChip` | `Planner.tsx` | partial | 1 | yes (6) | no | yes (9) | yes (2) | yes (1) | — |
| `PlanLegend` | `Planner.tsx` | partial | 1 | yes (6) | no | yes (9) | yes (2) | yes (1) | — |
| `Planner` | `Planner.tsx` | partial | 1 | yes (6) | no | yes (9) | yes (2) | yes (1) | — |
| `pushUndo` | `undo.ts` | partial | 0 | no | no | yes (1) | yes (1) | no | — |
| `QrCode` | `QrCode.tsx` | reviewed | 1 | yes (1) | yes (1) | yes (2) | no | no | — |
| `QrScanner` | `QrScanner.tsx` | reviewed | 1 | yes (5) | yes (1) | yes (5) | yes (3) | no | — |
| `SameAsAbove` | `forms.tsx` | partial | 0 | yes (3) | yes (2) | yes (4) | no | no | — |
| `SaveStatusText` | `forms.tsx` | partial | 0 | yes (3) | yes (2) | yes (4) | no | no | — |
| `Section` | `kit.tsx` | partial | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Segmented` | `inputs.tsx` | partial | 1 | yes (31) | yes (12) | yes (40) | yes (2) | yes (3) | — |
| `Select` | `inputs.tsx` | partial | 1 | yes (31) | yes (12) | yes (40) | yes (2) | yes (3) | — |
| `SettingsRail` | `kit.tsx` | partial | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `SettingsSection` | `kit.tsx` | partial | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `SimpleTable` | `simpletable.tsx` | partial | 0 | yes (1) | no | yes (1) | no | no | — |
| `Skeleton` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Spot` | `Icon.tsx` | partial | 1 | yes (2) | yes (1) | yes (1) | no | no | — |
| `Spotlight` | `kit.tsx` | partial | 1 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `StageBadge` | `kit.tsx` | partial | 1 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `StatTile` | `Charts.tsx` | reviewed | 0 | yes (23) | yes (18) | yes (26) | no | no | — |
| `Switch` | `inputs.tsx` | partial | 1 | yes (31) | yes (12) | yes (40) | yes (2) | yes (3) | — |
| `SyncStatus` | `sync.tsx` | reviewed | 1 | yes (1) | yes (1) | no | no | no | — |
| `TabBar` | `TabBar.tsx` | partial | 1 | yes (2) | no | yes (3) | no | no | — |
| `Tabs` | `kit.tsx` | reviewed | 0 | yes (30) | yes (10) | yes (29) | yes (3) | yes (2) | — |
| `Terrain` | `Terrain.tsx` | partial | 1 | yes (10) | yes (2) | yes (5) | no | no | — |
| `TextArea` | `inputs.tsx` | partial | 1 | yes (31) | yes (12) | yes (40) | yes (2) | yes (3) | — |
| `TextInput` | `inputs.tsx` | reviewed | 1 | yes (31) | yes (12) | yes (40) | yes (2) | yes (3) | — |
| `TreeView` | `TreeView.tsx` | reviewed | 1 | yes (11) | yes (5) | yes (3) | yes (2) | yes (1) | — |
| `useAutosave` | `forms.tsx` | reviewed | 0 | yes (3) | yes (2) | yes (4) | no | no | — |
| `useCollection` | `mock.ts` | reviewed | 2 | no | no | no | no | no | — |
| `useDraft` | `forms.tsx` | reviewed | 0 | yes (3) | yes (2) | yes (4) | no | no | — |
| `useFieldErrors` | `forms.tsx` | reviewed | 0 | yes (3) | yes (2) | yes (4) | no | no | — |
| `usePasteFill` | `forms.tsx` | partial | 0 | yes (3) | yes (2) | yes (4) | no | no | — |
| `usePrefs` | `store.tsx` | reviewed | 1 | yes (5) | yes (2) | yes (3) | no | no | — |
| `usePublishSelection` | `selection.ts` | partial | 0 | no | no | yes (1) | no | no | — |
| `useUnsavedGuard` | `forms.tsx` | partial | 0 | yes (3) | yes (2) | yes (4) | no | no | — |

## Warnings

No static warnings.

## Signal Definitions

- **ARIA attributes** (`ariaAttributes`): `/\baria-[a-z-]+/g`
- **role attribute/prop** (`role`): `/\brole\s*[=:]/g`
- **Labels/names** (`labels`): `/\baria-label\b|\baria-labelledby\b|\baria-describedby\b|\bhtmlFor\b|<label\b|\blabel\s*[:=]/g`
- **Keyboard handlers** (`keyboard`): `/\bonKeyDown\b|\bonKeyUp\b|\bonKeyPress\b|\btabIndex\b|\bkeyboard\b/g`
- **Focus management** (`focus`): `/\.focus\(|\bautoFocus\b|\brestoreFocus\b|\bFocusTrap\b|\bfocusTrap\b|\btrapFocus\b|\bfocus-visible\b|\btabIndex\s*=\s*\{-?1\b|\bscrollIntoView\b/g`
- **Positive tabIndex** warning: `\btabIndex\s*=\s*\{?[1-9]`
- **mouseOnlyClick** warning: file has `onClick` but no obvious keyboard/semantic control pattern.

## Remaining Gaps

- No runtime axe/ARIA validation; static presence != correct semantics.
- No screen reader announcement, name/role/value, or live-region behaviour verification.
- No keyboard-only traversal, focus trap/restore, or roving tabindex runtime proof.
- No contrast/forced-colours/zoom/reflow/reduced-motion runtime checks.
- No touch target size measurement.
- Components sharing a source file are reported per component but scanned by file; file-level signals may not map 1:1 to exported component.
- Manual audit still required before strong accessibility claims.
