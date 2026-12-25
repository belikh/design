# Components

Component source of truth is `packages/ui/src` and `packages/ui/src/components.manifest.json`.

## Agent/component decision flow

1. Determine whether need is package behaviour or project-specific composition.
2. Search `components.manifest.json` by intent/name.
3. Read component reference/example; prefer existing stable/beta component.
4. If one component fits, use it directly.
5. If multiple primitives fit, compose them.
6. If reusable gap exists, add/promote upstream; do not create project-local shared primitive copy.
7. If project-specific, keep local and label which upstream decisions cannot be reused.
8. Verify with lint, tests, accessibility checks, and representative screenshot.

## Manifest fields

Each entry should include:

- `name`, `file`, `when`, `props`
- `package` - npm package owner
- `status` - `stable|beta|experimental|demo`
- `since` - version or `unreleased`
- `a11y` - accessibility review level/notes
- `tests` - relative test paths when available
- `whenNotToUse` - string[] cases where another component/pattern is better
- `composition` - string[] accepted children/slots/patterns
- `a11yNotes` - string[] key accessibility behaviour/requirements
- `migration` - `null` or object `{ from?, note? }`

Optional but typed/shape-checked when present:

- `description` - short component description
- `import` - public import path (e.g. `@belikh/jupiter-ui/DataTable.tsx`)
- `examples` - string[] usage examples
- `states` - string[] relevant UI states
- `related` - string[] related component names (must exist in manifest)
- `platforms` - string[] platform availability (e.g. `["web"]`)
- `deprecation` - `null` or object `{ since?, reason?, replacement? }`

`node scripts/check-manifest.mjs` validates shape/presence for these fields.

## Promotion rule

Promote demo/local pattern upstream when at least two are true:

- needed across two+ projects;
- meaningful interaction/a11y behaviour;
- represents Jupiter design decision;
- agents likely to reimplement incorrectly;
- prevents divergence in common workflow;
- stable, testable, domain-independent API.

Do not promote single-domain pages, fictional data, unstable integrations, or demo-only implementation details.

## Commands

```bash
node scripts/check-manifest.mjs
node scripts/new-component.mjs --name MyWidget
node scripts/promote-experiment.mjs --name MyWidget --source path/to/experiment.tsx
```

<!-- GENERATED:components-catalog:start -->
## Generated component catalog

Generated from `packages/ui/src/components.manifest.json` by `node scripts/generate-components-doc.mjs`. Do not edit this section by hand.

Summary: 67 components. Status: beta=37, stable=30. A11y: partial=34, reviewed=33.

| Name | Status | Package | A11y | Platforms | Tests | When | When not to use | Composition | Related |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `DataTable` | stable | @belikh/jupiter-ui | reviewed | web | 2: DataTable.test.tsx, tableFilters.test.ts | Show, sort, filter, group, page and edit many records; bulk edit; export | Small static table (<~20 rows, no edit/sort/filter needs) - use SimpleTable.<br>Non-tabular layout - use list/cards. | cols: ColDef[] with editor/validate/agg/cf<br>toolbar/actions via DataTable props<br>pairs with useCollection for live data | Editable, BulkEditPanel, Pagination, SimpleTable, useCollection |
| `Editable` | stable | @belikh/jupiter-ui | reviewed | web | 1: editable.test.tsx | Edit one value in place (detail fields, titles, cards) | Multi-field form submission - use Field + inputs.<br>Bulk edit many rows - use DataTable bulk edit. | editor: EditorSpec<br>display: custom view renderer<br>wraps FieldEditor internally | FieldEditor, DataTable, usePrefs |
| `FieldEditor` | stable | @belikh/jupiter-ui | reviewed | web | 1: editable.test.tsx | Just the editor control (inside custom panels); prefer Editable | Standalone field UX - use Editable.<br>Full form layout - use Field + inputs. | spec: EditorSpec<br>Used inside Editable/DataTable cell editors | Editable, DataTable |
| `BulkEditPanel` | beta | @belikh/jupiter-ui | partial | web | 1: bulkEdit.test.ts | Bulk edit outside DataTable (DataTable already includes it) | Bulk edit inside DataTable - DataTable already includes it.<br>Single-record edit - use Editable/Field. | fields: bulk field defs<br>commit: async bulk commit handler | DataTable, useCollection |
| `PageHeader` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Top of every page: title (can be Editable), description, crumbs, actions | Section inside page - use Section/Panel.<br>No page-level title/action semantics needed. | title: string\|ReactNode (can be Editable)<br>crumbs/actions/status slots | Panel, Btn, Badge |
| `Panel` | stable | @belikh/jupiter-ui | reviewed | web | 0 | A titled card/section | Page-level section with kicker/h2 doc style - use Section.<br>Settings description/control split - use SettingsSection. | title/actions header slots<br>children body; flush removes padding | PageHeader, Section |
| `Btn` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Any button | Navigation to URL - use link/anchor styled as action.<br>Toggle selection group - use Segmented/Tabs. | icon: Icon/name slot<br>children label; variant/sm/disabled props | Icon, Menu, PageHeader |
| `Badge` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Status chip | Interactive filter/tag control - use chip/button pattern.<br>Complex status with action - use Alert/Callout. | children text/node<br>s: ok\|warn\|danger\|info | StageBadge |
| `StageBadge` | beta | @belikh/jupiter-ui | partial | web | 1: StageBadge.test.tsx | A note's growth stage (seedling, budding, evergreen) as a badge with its icon | Generic status - use Badge.<br>Non-growth-stage taxonomy. | stage: seedling\|budding\|evergreen | Badge, Icon |
| `Modal` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Blocking dialog with a form or detail | Non-blocking side context - use Drawer.<br>Transient message - use toast/Alert.<br>Destructive confirm only - use ConfirmDelete. | title, children body, footer actions via children/composition | Drawer, ConfirmDelete, Btn |
| `Drawer` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Side panel for a record or filters | Blocking decision/form requiring full attention - use Modal.<br>Small contextual info - use Popover/Tooltip. | title, children body | Modal, Panel |
| `ConfirmDelete` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Irreversible actions only (reversible ones get an undo toast) | Reversible action - use undo toast.<br>Non-destructive confirmation - use Modal. | onConfirm/onClose handlers<br>Descriptive content via props/children as supported | Modal, Btn, usePrefs |
| `Menu` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Overflow and action menus | Primary navigation - use Tabs/TabBar/nav.<br>Form value selection - use Select/Combobox. | items: {label,onSelect,...}[]<br>label trigger | Btn, ConfirmDelete |
| `Tabs` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Switch between views of one page | Route-level primary nav on mobile - use TabBar.<br>Sequential workflow - use Stepper/Wizard.<br>Independent collapsible sections - use Disclosure/Accordion pattern. | tabs: {id,label,...}[]<br>value/onChange controlled | TabBar, PageHeader |
| `EmptyState` | stable | @belikh/jupiter-ui | reviewed | web | 0 | No data yet or no results: one primary action | Loading - use Skeleton/PageSkeleton.<br>Error with recovery detail - use Alert/ErrorState pattern.<br>Tiny inline empty cell - handle locally. | spot/icon, title, body, action slot | Alert, Skeleton, Spot, Btn |
| `Skeleton` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Loading placeholder (not a spinner) | Known short wait with progress meaning - consider progress indicator.<br>Full page load - prefer PageSkeleton. | w/size/shape props | PageSkeleton, EmptyState |
| `Alert` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Inline notice or error | Transient success/info - use toast.<br>Long-form documentation note - use Callout.<br>Page-empty/error state - use EmptyState. | s/title/children<br>optional onClose | Callout, usePrefs, EmptyState |
| `Pagination` | beta | @belikh/jupiter-ui | partial | web | 0 | Paged lists outside DataTable | DataTable paging - DataTable has built-in pagination.<br>Infinite scroll/feed - use list virtualization/feed pattern. | page/pages/onChange controlled | DataTable |
| `Field` | stable | @belikh/jupiter-ui | reviewed | web | 1: inputs.test.tsx | Label + hint + error wrapper for any input | In-place table/cell edit - use Editable/FieldEditor.<br>Custom control that manages its own label semantics - ensure equivalent a11y. | label/hint/error<br>children render function receiving id | TextInput, useFieldErrors, FormSummary |
| `TextInput` | stable | @belikh/jupiter-ui | reviewed | web | 1: inputs.test.tsx | Single-line text | Multi-line text - use TextArea.<br>Rich text - use dedicated editor.<br>Select from options - use Select/Combobox. | Used inside Field<br>value/onChange controlled | Field, TextArea |
| `TextArea` | beta | @belikh/jupiter-ui | partial | web | 1: inputs.test.tsx | Multi-line text | Single-line input - use TextInput.<br>Rich formatted text - use dedicated editor. | Used inside Field<br>value/onChange controlled | TextInput, Field |
| `Select` | beta | @belikh/jupiter-ui | partial | web | 1: inputs.test.tsx | Pick one from a short list | Long/searchable list - use Combobox.<br>2-4 visible options - consider Segmented/RadioCards.<br>Multi-select tags - use Combobox/tag mode. | options: {value,label}[]<br>Used inside Field | Combobox, Segmented, Field |
| `Combobox` | stable | @belikh/jupiter-ui | reviewed | web | 1: inputs.test.tsx | Pick from a long list, or tags | Short fixed list (<~7) - use Select.<br>Binary/tiny choice - use Segmented/Switch. | options/value/onChange<br>supports search/tags/creatable as implemented | Select, Field |
| `Segmented` | beta | @belikh/jupiter-ui | partial | web | 1: inputs.test.tsx | Pick one of 2-4 options | More than ~4 options - use Select/Combobox.<br>Independent toggles - use Checkbox/Switch. | options/value/onChange/label | Select |
| `Switch` | beta | @belikh/jupiter-ui | partial | web | 1: inputs.test.tsx | Boolean setting | Choice that requires Save/submit to take effect - use Checkbox or form control.<br>More than two states - use Select/Segmented. | checked/onChange<br>label via Field/wrapper | Checkbox, Field |
| `Checkbox` | beta | @belikh/jupiter-ui | partial | web | 1: inputs.test.tsx | Boolean in a list or form | Immediate-setting toggle with on/off semantics - consider Switch.<br>Single choice among many - use Radio/Select. | checked/onChange/label | Switch, Field |
| `Icon` | beta | @belikh/jupiter-ui | partial | web | 1: Icon.test.tsx | Line icons from @belikh/jupiter-graphics | Meaningful illustration - use Spot or image with alt.<br>Icon-only without accessible name on interactive parent. | name from @belikh/jupiter-graphics<br>size | Spot, Btn |
| `Spot` | beta | @belikh/jupiter-ui | partial | web | 1: Icon.test.tsx | Spot illustration for empty and error states | Small inline icon - use Icon.<br>Meaningful data graphic - use chart with text alternative. | name from graphics spots<br>size | EmptyState, Icon |
| `createCollection` | stable | @belikh/jupiter-ui | reviewed | web | 1: mock.test.ts | The mock data source for a page (async, latency, injectable failure) | Real backend integration - implement adapter/service.<br>Non-collection state - use appropriate store. | seed rows<br>opts: latency/failWhen/etc | useCollection, SyncStatus, ConflictPrompt |
| `useCollection` | stable | @belikh/jupiter-ui | reviewed | web | 2: mock.test.ts, sync.test.tsx | Live rows + loading state + a save that fits DataTable onCommit | Real API with different contract - wrap via adapter matching expected shape.<br>Simple local state - use React state. | collection from createCollection/adapter<br>returns rows/state/save/conflict/refresh | createCollection, DataTable, SyncStatus, ConflictPrompt |
| `usePrefs` | stable | @belikh/jupiter-ui | reviewed | web | 1: store.toast.test.tsx | Theme, density, language, editCommit, toast (with undo) | App-specific domain state - use domain store.<br>Server-synced user settings needing backend source of truth. | PrefsProvider context<br>theme/density/language/editCommit/toast | Editable, Alert |
| `useDraft` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Keep form state across reloads, with a restored notice and discard | Server-owned draft/versioning - use backend drafts.<br>Ephemeral field not worth persisting. | key, initial<br>returns [draft,setDraft,clear,restored] shape as implemented | useAutosave, useUnsavedGuard, FormSummary |
| `useAutosave` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Save a form shortly after edits stop (no Save button); returns status, error, retry | Explicit submit/approval workflow - use form submit.<br>High-risk changes needing confirmation - confirm before save. | value/save/delay<br>returns status/error/retry | SaveStatusText, useDraft, useUnsavedGuard |
| `SaveStatusText` | beta | @belikh/jupiter-ui | partial | web | 0 | The Saving / Saved / error + Retry text for autosave | Non-autosave forms - use submit feedback/Alert.<br>Silent background sync - use SyncStatus. | status/error/onRetry | useAutosave |
| `useUnsavedGuard` | beta | @belikh/jupiter-ui | partial | web | 0 | Warn before leaving a page with unsaved changes (route links and reload) | Autosave with reliable save state - guard may be unnecessary.<br>No navigation risk. | dirty boolean | useDraft, useAutosave |
| `usePublishSelection` | beta | @belikh/jupiter-ui | partial | web | 0 | Publish checked-row actions so the command palette lists them (DataTable does this already) | Selection not actionable from command palette - skip.<br>DataTable selection - DataTable handles publishing. | source/count/actions | DataTable, BulkEditPanel |
| `parseDateShortcut` | beta | @belikh/jupiter-ui | partial | web | 0 | Turn 'tomorrow', '+3d', 'next mon' into an ISO date (date editors already accept these) | Complex natural-language scheduling - use dedicated parser/service.<br>Locale-specific formats beyond supported shortcuts - validate explicitly. | text, now? | Editable, FieldEditor |
| `usePasteFill` | beta | @belikh/jupiter-ui | partial | web | 0 | Let any form accept pasted 'Label: value' lines or a tab-separated row | Untrusted paste mapping without review - confirm mapping for sensitive fields.<br>Single simple input. | ref, onFilled handler | Field, useFieldErrors |
| `useFieldErrors` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Validate on blur and summarise on submit, with FormSummary | Schema-form library already owns validation - avoid double ownership.<br>Single trivial field with no submit summary need. | values/rules<br>pairs with Field and FormSummary | FormSummary, Field, usePasteFill |
| `FormSummary` | beta | @belikh/jupiter-ui | partial | web | 0 | The error list shown after a failed submit, with jump links | Inline-only single error with no submit summary - Field error may suffice.<br>No failed submit state. | items: {id,label,message}[]<br>onJump focuses field | useFieldErrors, Field |
| `SameAsAbove` | beta | @belikh/jupiter-ui | partial | web | 0 | A 'same as above' checkbox for repeated address-style blocks | Fields not semantically equivalent - do not copy silently.<br>Complex conditional mapping - use explicit controls. | checked/onChange<br>pair with address/block fields | Field, Checkbox |
| `Disclosure` | beta | @belikh/jupiter-ui | partial | web | 0 | Hide advanced fields behind a toggle (progressive disclosure) | Critical required fields - do not hide by default.<br>Navigation tabs - use Tabs. | label/defaultOpen<br>children content | Panel, Section |
| `SyncStatus` | stable | @belikh/jupiter-ui | reviewed | web | 1: sync.test.tsx | Offline, 'N changes pending' and stale-data indicator for a useCollection | No sync/offline concept - omit.<br>Detailed conflict resolution - use ConflictPrompt. | online/pending/stale/updatedAt/onRefresh | useCollection, ConflictPrompt, createCollection |
| `ConflictPrompt` | stable | @belikh/jupiter-ui | reviewed | web | 1: sync.test.tsx | Keep mine / take theirs when a row changed under you (useCollection.conflict) | No concurrent edit conflicts - omit.<br>Auto-mergeable non-destructive changes - resolve automatically and inform. | conflict, field, onResolve | useCollection, SyncStatus |
| `PageSkeleton` | beta | @belikh/jupiter-ui | partial | web | 0 | Suspense fallback for a page: header, tiles and a table, no layout shift | Inline component loading - use Skeleton.<br>Content already available. | No props; full-page placeholder layout | Skeleton, PageHeader, Panel |
| `pushUndo` | beta | @belikh/jupiter-ui | partial | web | 0 | Register a reversible edit so Ctrl/Cmd+Z and the palette can undo and redo it (Editable and bulk edit already do) | Irreversible destructive action - use ConfirmDelete.<br>Server-only irreversible operation without rollback. | label, undo, redo functions | Editable, usePrefs, DataTable |
| `Section` | beta | @belikh/jupiter-ui | partial | web | 0 | A titled block on a page: mono kicker over an h2, then content (the documentation look) | Card container without doc-style section heading - use Panel.<br>Settings split layout - use SettingsSection. | kicker/title/id<br>children content | Panel, PageHeader, SettingsSection |
| `Spotlight` | beta | @belikh/jupiter-ui | partial | web | 1: spotlight.test.tsx | The one item a page is about right now (next truck, open incident), large, with a status bar and an action | Multiple equal-priority items - use list/cards/table.<br>Passive info - use Panel/Alert. | eyebrow/title/tone/actions/children | Panel, Badge, Btn |
| `SettingsSection` | beta | @belikh/jupiter-ui | partial | web | 0 | A group on a settings or admin page: title and explanation on the left, controls on the right | Non-settings content - use Section/Panel.<br>Single small control - use Field/Panel directly. | id/title/desc<br>children controls | SettingsRail, Section, Field |
| `SettingsRail` | beta | @belikh/jupiter-ui | partial | web | 0 | Sticky links to the SettingsSection ids of a long settings page, with the current one marked | Short settings page without scroll - omit.<br>Primary app navigation - use Sidebar/TabBar. | items: {id,label}[] matching SettingsSection ids | SettingsSection |
| `BrandPicker` | beta | @belikh/jupiter-ui | partial | web | 1: BrandPicker.test.tsx | Pick a colour theme (data-brand preset) from the design system's brand palettes | Arbitrary colour picker - use colour input/design tool.<br>Token-level theme authoring - use token tooling. | value/onChange/brands presets | usePrefs |
| `Callout` | beta | @belikh/jupiter-ui | partial | web | 0 | A short info, warn or danger note with a text prefix (the generated .jp-callout markup) | Urgent actionable alert - use Alert.<br>Form validation error - use Field error/FormSummary. | variant/title/children | Alert |
| `KeyValue` | beta | @belikh/jupiter-ui | partial | web | 0 | A mono key / value list for a few facts | Tabular multi-row dataset - use SimpleTable/DataTable.<br>Editable fields - use Field/Editable. | items: {key,value}[] | Panel, Section |
| `SimpleTable` | beta | @belikh/jupiter-ui | partial | web | 0 | A small static sortable table in plain .jp-table markup; use DataTable for editable or large data | Large/editable/filterable/server data - use DataTable.<br>Complex cell interactions - use DataTable. | columns/rows/maxHeight | DataTable |
| `StatTile` | stable | @belikh/jupiter-ui | reviewed | web | 0 | A KPI tile: label, big value, delta and a sparkline. Use instead of hand-written stat markup | Complex chart analysis - use LineChart/BarChart.<br>Non-KPI decorative number - use text. | label/value/delta/spark/sub | LineChart, BarChart, Panel |
| `LineChart` | stable | @belikh/jupiter-ui | reviewed | web | 1: Charts.test.tsx | Time series line or area chart with tooltips and a data-table toggle | Part-to-whole at one point - use Donut/BarChart.<br>Tiny KPI trend only - use StatTile spark.<br>Precise table-first reading - use SimpleTable/DataTable. | series/labels/area/smooth/height | BarChart, Donut, StatTile |
| `BarChart` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Categorical bars (horizontal or vertical) | Continuous time-series trend emphasis - consider LineChart.<br>Part-to-whole single composition - consider Donut. | data series/categories | LineChart, Donut, StatTile |
| `Donut` | stable | @belikh/jupiter-ui | reviewed | web | 0 | Part-to-whole ring with a centre label | Many categories or precise comparison - use BarChart/SimpleTable.<br>Time series - use LineChart. | data segments, centre label | LineChart, BarChart, StatTile |
| `Terrain` | beta | @belikh/jupiter-ui | partial | web | 1: Terrain.test.tsx | A contour map of linked items: each item is a hill (its height says how developed or important it is), links are dotted trails, placed by links or by meaning. Real links, plain SVG, works on the server | Precise geographic map - use map component.<br>Large dense graph needing graph-specific controls - evaluate dedicated graph. | nodes/links/layout/focus/legend | Icon, StageBadge |
| `Planner` | beta | @belikh/jupiter-ui | partial | web | 1: Planner.test.tsx | A plan as a grid: a row per person, lane or resource, a column per day or time slot, one block per cell (staff roster, lane rotation, bookings, availability). Sticky headers, arrow keys, summary rows | Simple list/calendar event feed - use list/calendar view.<br>DataTable-style record editing - use DataTable. | columns/rows/cell renderer<br>PlanChip/PlanLegend companions | PlanChip, PlanLegend |
| `PlanChip` | beta | @belikh/jupiter-ui | partial | web | 1: Planner.test.tsx | One plan block on its own (a shift, a position) in a list, a drawer or a heading | Interactive selection outside Planner context without semantics - add button semantics.<br>Generic badge - use Badge. | block: {code,label,series,tone,note,quiet,pending} | Planner, PlanLegend |
| `PlanLegend` | beta | @belikh/jupiter-ui | partial | web | 1: Planner.test.tsx | The key to the codes and colours of a Planner | Planner not present.<br>Legend data embedded elsewhere accessibly. | items/label | Planner, PlanChip |
| `TabBar` | beta | @belikh/jupiter-ui | partial | web | 1: TabBar.test.tsx | Bottom navigation for a phone app: three to five destinations as icon over label. Last child of .adm-shell; hidden on wide screens | Desktop primary nav - use Sidebar/TopBar.<br>More than 5 destinations - use nav patterns.<br>In-page content tabs - use Tabs. | items: {to,label,icon,end,count}[] | Tabs |
| `initTouchMode` | beta | @belikh/jupiter-ui | partial | web | 0 | Call once at start so phones and tablets get 44px targets (styles/touch.css); keeps a person's own choice | Non-web/non-DOM environment.<br>Designs that must never adapt touch targets - avoid overriding accessibility defaults. | Call once at app start; works with touch.css | TabBar |
| `TreeView` | beta | @belikh/jupiter-ui | reviewed | web | 1: TreeView.test.tsx | Hierarchical explorer with WAI-ARIA tree semantics, keyboard arrow navigation, type-ahead, count badges, and optional drop-target highlight (locations, assemblies, nested folders) | Flat lists or simple menus - use List or Menu.<br>Large tabular records with columns/sorting - use DataTable.<br>Simple doc sidebar nav without counts/drop targets - TreeNav is lighter. | nodes: TreeViewNode[] with recursive children, optional icon, count, meta, disabled<br>Controlled or uncontrolled expandedIds/defaultExpandedIds | Icon |
| `QrCode` | beta | @belikh/jupiter-ui | reviewed | web | 1: QrCode.test.tsx | Render a crisp, zero-canvas deterministic inline SVG QR code for URLs, short codes, or printed labels | Payloads exceeding QR Version 10 byte capacity for the chosen ECC level.<br>Interactive camera scanning - use QrScanner. | Standalone inline SVG wrapped in a semantic <figure> with optional <figcaption>.<br>Exports encodeQrMatrix and qrMatrixToPath helpers for server-side SVG or PDF generation. | QrScanner |
| `QrScanner` | beta | @belikh/jupiter-ui | reviewed | web | 1: QrScanner.test.tsx | Accessible camera QR and barcode scanner with BarcodeDetector API, lazy fallback hook, camera selector, torch toggle, and keyboard fallback input | Displaying a static QR code - use QrCode.<br>Plain text entry without camera scanning - use TextInput. | Supply decodeFallback to lazily integrate a WASM decoder (e.g. @zxing/wasm) without bundling it in @belikh/jupiter-ui. | QrCode, Icon |
<!-- GENERATED:components-catalog:end -->
