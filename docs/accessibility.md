# Accessibility

Accessibility is a stable-component quality requirement, not a post-hoc polish step.

## Baseline expectations

Stable UI components should document and support:

- keyboard interaction;
- focus entry/return and visible focus;
- screen-reader semantics/labels/live announcements where appropriate;
- touch target behaviour;
- loading/empty/error/disabled states;
- forced-colours and high-contrast resilience where supported;
- reduced-motion behaviour;
- narrow viewport/zoom behaviour;
- RTL/logical-property behaviour;
- controlled/uncontrolled usage where relevant.

## Quality matrix

Status is honest. "Automated" means covered by CI/tests where configured; it does not mean fully accessible. "Manual needed" means human verification still required before strong claims.

| Component / surface | Keyboard | Focus | Screen reader | Reduced motion | Evidence |
|---|---|---|---|---|---|
| Forms and inputs (`Field`, `TextInput`, `Combobox`, editors) | partial | partial | partial | partial | automated unit/e2e coverage in places; manual screen-reader and touch audit needed |
| Tables (`DataTable`, bulk edit, range select) | partial | partial | partial | partial | automated interaction tests exist; grid semantics and screen-reader flow need manual audit |
| Overlays (`Modal`, `Drawer`, `ConfirmDelete`, `Menu`) | partial | partial | partial | partial | focus trap/restore covered by tests in parts; manual screen-reader and forced-colours audit needed |
| Navigation/feedback (`Tabs`, `Alert`, `EmptyState`, `Skeleton`, toasts) | partial | partial | partial | partial | automated tests present for some patterns; manual verification needed |
| Charts (`LineChart`, `BarChart`, `Donut`, `StatTile`) | partial | partial | partial | partial | visual/interaction coverage limited; text alternative and keyboard point navigation need explicit verification |
| Data/prefs hooks (`useCollection`, `usePrefs`, sync/conflict) | n/a | n/a | partial | n/a | behaviour tested; UI announcements depend on consuming components; manual audit needed |
| Admin app routes | partial | partial | partial | partial | Vitest/axe-style route checks and Playwright e2e provide automated signal; not total WCAG compliance |

Per-component metadata lives in `packages/ui/src/components.manifest.json` (`a11y`: `reviewed|partial|planned|na`). `node scripts/check-a11y-matrix.mjs` validates matrix structure and manifest metadata. `node scripts/generate-a11y-report.mjs` refreshes the generated component a11y status section below.

<!-- GENERATED:a11y-status:start -->
## Component a11y status

Generated from `packages/ui/src/components.manifest.json` by `node scripts/generate-a11y-report.mjs`. Do not edit this section by hand.

Summary: 67 components. Status: beta=37, stable=30. A11y: partial=34, reviewed=33.

| Component | Status | A11y | Tests | Notes |
| --- | --- | --- | --- | --- |
| `Alert` | stable | reviewed | — | — |
| `Badge` | stable | reviewed | — | — |
| `BarChart` | stable | reviewed | — | — |
| `BrandPicker` | beta | partial | BrandPicker.test.tsx | — |
| `Btn` | stable | reviewed | — | — |
| `BulkEditPanel` | beta | partial | bulkEdit.test.ts | — |
| `Callout` | beta | partial | — | — |
| `Checkbox` | beta | partial | inputs.test.tsx | — |
| `Combobox` | stable | reviewed | inputs.test.tsx | — |
| `ConfirmDelete` | stable | reviewed | — | — |
| `ConflictPrompt` | stable | reviewed | sync.test.tsx | — |
| `createCollection` | stable | reviewed | mock.test.ts | — |
| `DataTable` | stable | reviewed | DataTable.test.tsx, tableFilters.test.ts | — |
| `Disclosure` | beta | partial | — | — |
| `Donut` | stable | reviewed | — | — |
| `Drawer` | stable | reviewed | — | — |
| `Editable` | stable | reviewed | editable.test.tsx | — |
| `EmptyState` | stable | reviewed | — | — |
| `Field` | stable | reviewed | inputs.test.tsx | — |
| `FieldEditor` | stable | reviewed | editable.test.tsx | — |
| `FormSummary` | beta | partial | — | — |
| `Icon` | beta | partial | Icon.test.tsx | — |
| `initTouchMode` | beta | partial | — | — |
| `KeyValue` | beta | partial | — | — |
| `LineChart` | stable | reviewed | Charts.test.tsx | — |
| `Menu` | stable | reviewed | — | — |
| `Modal` | stable | reviewed | — | — |
| `PageHeader` | stable | reviewed | — | — |
| `PageSkeleton` | beta | partial | — | — |
| `Pagination` | beta | partial | — | — |
| `Panel` | stable | reviewed | — | — |
| `parseDateShortcut` | beta | partial | — | — |
| `PlanChip` | beta | partial | Planner.test.tsx | — |
| `PlanLegend` | beta | partial | Planner.test.tsx | — |
| `Planner` | beta | partial | Planner.test.tsx | — |
| `pushUndo` | beta | partial | — | — |
| `QrCode` | beta | reviewed | QrCode.test.tsx | — |
| `QrScanner` | beta | reviewed | QrScanner.test.tsx | — |
| `SameAsAbove` | beta | partial | — | — |
| `SaveStatusText` | beta | partial | — | — |
| `Section` | beta | partial | — | — |
| `Segmented` | beta | partial | inputs.test.tsx | — |
| `Select` | beta | partial | inputs.test.tsx | — |
| `SettingsRail` | beta | partial | — | — |
| `SettingsSection` | beta | partial | — | — |
| `SimpleTable` | beta | partial | — | — |
| `Skeleton` | stable | reviewed | — | — |
| `Spot` | beta | partial | Icon.test.tsx | — |
| `Spotlight` | beta | partial | spotlight.test.tsx | — |
| `StageBadge` | beta | partial | StageBadge.test.tsx | — |
| `StatTile` | stable | reviewed | — | — |
| `Switch` | beta | partial | inputs.test.tsx | — |
| `SyncStatus` | stable | reviewed | sync.test.tsx | — |
| `TabBar` | beta | partial | TabBar.test.tsx | — |
| `Tabs` | stable | reviewed | — | — |
| `Terrain` | beta | partial | Terrain.test.tsx | — |
| `TextArea` | beta | partial | inputs.test.tsx | — |
| `TextInput` | stable | reviewed | inputs.test.tsx | — |
| `TreeView` | beta | reviewed | TreeView.test.tsx | — |
| `useAutosave` | stable | reviewed | — | — |
| `useCollection` | stable | reviewed | mock.test.ts, sync.test.tsx | — |
| `useDraft` | stable | reviewed | — | — |
| `useFieldErrors` | stable | reviewed | — | — |
| `usePasteFill` | beta | partial | — | — |
| `usePrefs` | stable | reviewed | store.toast.test.tsx | — |
| `usePublishSelection` | beta | partial | — | — |
| `useUnsavedGuard` | beta | partial | — | — |

A11y levels: `reviewed` = reviewed against baseline, evidence still required for strong claims; `partial` = known gaps; `planned` = not yet reviewed; `na` = not applicable.
<!-- GENERATED:a11y-status:end -->

## Testing

Automated:

- component/route a11y tests (axe or equivalent where configured);
- keyboard/focus interaction tests;
- Playwright e2e for focus, popovers, drag, undo flows;
- visual regression for key states (roadmap).

Manual (required before claiming strong a11y support):

- screen reader pass on representative flows;
- touch device pass;
- zoom/text scaling;
- high-contrast/forced-colours checks;
- narrow/wide viewport checks.

## CI honesty

CI may report automated accessibility audits. Do not claim total WCAG compliance from automated checks alone.
