# A11y Evidence

Generated: `node scripts/check-a11y-evidence.mjs`.
Run at: 2026-12-02T09:34:26.584Z

## Scope

In-repo a11y evidence only. No manual audit fabricated. Manual screen reader/touch/zoom/forced-colours/narrow viewport audits remain required.

## Real Command Results

### a11y-matrix — PASS

- Command: `node scripts/check-a11y-matrix.mjs`
- CWD: `.`
- Exit: `0`
- Duration: 60ms

```text
A11y/quality matrix ok.
  manifest: 64 components
  status: stable=30, beta=34
  a11y: reviewed=30, partial=34
  quality matrix rows: 7
  platform surface rows: 9
```

### a11y-static-audit-check — PASS

- Command: `node scripts/audit-a11y-static.mjs --check`
- CWD: `.`
- Exit: `0`
- Duration: 105ms

```text
A11y static audit up-to-date (64 components).
```

### a11y-report-check — PASS

- Command: `node scripts/generate-a11y-report.mjs --check`
- CWD: `.`
- Exit: `0`
- Duration: 69ms

```text
A11y report up-to-date (64 components).
```

### admin-axe-vitest — PASS

- Command: `npm test -w @belikh/jupiter-admin -- a11y`
- CWD: `.`
- Exit: `0`
- Duration: 80404ms

```text

 RUN  v5.1.0 /home/io/Projects/design/jupiter-ds/apps/admin


 Test Files  1 passed (1)
      Tests  253 passed (253)
   Start at  19:32:31
   Duration  79.68s (tests 97%, transform 1%, environment 1%)
```

```text
npm notice run @belikh/jupiter-admin@0.1.0 test
npm notice run vitest run a11y
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
```

### playwright-e2e — PASS

- Command: `node apps/admin/scripts/e2e.mjs`
- CWD: `.`
- Exit: `0`
- Duration: 35397ms

```text
e2e against http://127.0.0.1:3101
  ok   command palette: focus moves in, Escape returns it to the trigger
  ok   type on a focused cell replaces its value, Enter commits
  ok   pasting a block from the real clipboard fills cells
  ok   Tab moves the editor to the next editable cell
  ok   Ctrl+Z undoes an in-place edit
  ok   menus open in the top layer and close on Escape
  ok   rows can be reordered by dragging the handle
  ok   space can be typed in a cell editor without toggling the row
  ok   dragging the fill handle repeats a cell down the column
  ok   on a phone the sidebar opens from the menu button and closes after navigating

10 passed, 0 failed
```

## A11y Test Coverage Scan

Found 48 test files with a11y-related signals.

| File | Signals |
| --- | --- |
| `apps/admin/src/areas/charts-more/charts.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/charts/charts.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/chrome/chrome.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/chrome/nav.test.tsx` | a11y-query/aria |
| `apps/admin/src/areas/devtools/devtools.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/diagrams/diagrams.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/domain/domain.pages.test.tsx` | a11y-query/aria |
| `apps/admin/src/areas/forms/forms.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/homelab/cameras.test.tsx` | a11y-query/aria |
| `apps/admin/src/areas/homelab/cameras.zones.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/homelab/finance.test.tsx` | a11y-query/aria |
| `apps/admin/src/areas/homelab/network.live.test.tsx` | a11y-query/aria |
| `apps/admin/src/areas/homelab/network.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/homelab/printing.test.tsx` | a11y-query/aria |
| `apps/admin/src/areas/homelab/quality.test.tsx` | a11y-query/aria |
| `apps/admin/src/areas/homelab/retro.test.tsx` | a11y-query/aria |
| `apps/admin/src/areas/homelab/vault.real.test.tsx` | a11y-query/aria |
| `apps/admin/src/areas/homelab/vault.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/inputs/components.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/records/pages.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/signals/charts.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/tables/datatable.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/tables/editlab.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/tables/pages.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/views/pages.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/widgets/components.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/areas/widgets/media-real.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/docs/docs.test.tsx` | a11y-query/aria |
| `apps/admin/src/pages/detail-edit.test.tsx` | a11y-query/aria |
| `apps/admin/src/pages/forms-hooks.test.tsx` | a11y-query/aria |
| `apps/admin/src/pages/forms-lib.test.tsx` | a11y-query/aria |
| `apps/admin/src/pages/forms.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/pages/notifications.test.tsx` | a11y-query/aria |
| `apps/admin/src/pages/warehouse.test.tsx` | a11y-query/aria |
| `apps/admin/src/shell/shell.test.tsx` | a11y-query/aria, keyboard/focus |
| `apps/admin/src/shell/undo.test.tsx` | keyboard/focus |
| `apps/admin/src/test/a11y.test.tsx` | axe, a11y-query/aria, keyboard/focus, a11y-filename |
| `eval/fixtures/S7/seed/src/pages/Metrics.test.tsx` | a11y-query/aria |
| `packages/ui/src/BrandPicker.test.tsx` | a11y-query/aria |
| `packages/ui/src/DataTable.test.tsx` | a11y-query/aria |
| `packages/ui/src/editable.test.tsx` | a11y-query/aria, keyboard/focus |
| `packages/ui/src/inputs.test.tsx` | a11y-query/aria, keyboard/focus |
| `packages/ui/src/Planner.test.tsx` | a11y-query/aria, keyboard/focus |
| `packages/ui/src/spotlight.test.tsx` | a11y-query/aria |
| `packages/ui/src/store.toast.test.tsx` | a11y-query/aria |
| `packages/ui/src/sync.test.tsx` | a11y-query/aria |
| `packages/ui/src/TabBar.test.tsx` | a11y-query/aria |
| `packages/ui/src/Terrain.test.tsx` | a11y-query/aria, keyboard/focus |

## Playwright/E2E Files With A11y Signals

- `apps/admin/scripts/e2e-media.mjs`
- `apps/admin/scripts/e2e.mjs`

## Remaining Gaps

- Manual screen reader pass on representative flows not performed.
- Touch device audit not performed.
- Zoom/text scaling audit not performed.
- High-contrast/forced-colours runtime audit not performed.
- Narrow/wide viewport manual audit not performed.
- Automated checks do not prove WCAG conformance.
