# A11y Test Evidence

Recorded: 2026-12-02 (session capture, `/home/io/Projects/design/jupiter-ds`)

## Scope

Real command execution evidence for automated a11y checks feasible in this environment. No manual screen-reader, touch, zoom, forced-colours, or narrow-viewport audit performed.

## Commands Run

### 1. A11y/quality matrix check

Command:

```sh
node scripts/check-a11y-matrix.mjs
```

Exit code: `0`

Output:

```text
A11y/quality matrix ok.
  manifest: 64 components
  status: stable=30, beta=34
  a11y: reviewed=30, partial=34
  quality matrix rows: 7
  platform surface rows: 9
```

### 2. Generated a11y report freshness check

Command:

```sh
node scripts/generate-a11y-report.mjs --check
```

Exit code: `0`

Output:

```text
A11y report up-to-date (64 components).
```

### 3. Static a11y audit freshness check

Command:

```sh
node scripts/audit-a11y-static.mjs --check
```

Exit code: `0`

Output:

```text
A11y static audit up-to-date (64 components).
```

### 4. Admin axe-core/jsdom route a11y test

Command:

```sh
npm run -w @belikh/jupiter-admin test -- src/test/a11y.test.tsx
```

Exit code: `0`

Key output:

```text
npm notice run @belikh/jupiter-admin@0.1.0 test
npm notice run vitest run src/test/a11y.test.tsx

 RUN  v5.1.0 /home/io/Projects/design/jupiter-ds/apps/admin

Not implemented: HTMLCanvasElement's getContext() method: without installing the @napi-rs/canvas npm package
[repeated 14 times total during run]

 Test Files  1 passed (1)
      Tests  253 passed (253)
   Start at  18:31:17
   Duration  190.17s (tests 97%, transform 2%, environment 1%)
```

Notes:

- Test file: `apps/admin/src/test/a11y.test.tsx`.
- Uses `axe-core` in jsdom against every route in `apps/admin/src/routes.ts`.
- Disabled axe rules in this test: `color-contrast`, `region`, `landmark-one-main`, `page-has-heading-one`, `scrollable-region-focusable`, `link-in-text-block`.
- Test is a ratchet against `apps/admin/src/test/a11y-baseline.json`; new violations fail.
- Canvas warnings are jsdom environment noise; test still passed.

## Not Run / Blockers

### Playwright browser e2e (`apps/admin/scripts/e2e.mjs`)

Command not executed.

Observed environment:

- `/usr/bin/chromium` present.
- `node_modules/playwright-core/package.json` missing at workspace root (`ls` returned not found).

Blocker/status: Playwright e2e not executed in this capture. It may be runnable after confirming `playwright-core` installation/location and required browser dependencies, but no runtime browser e2e evidence was collected here.

### `scripts/check-a11y-evidence.mjs`

Not executed as a single command because it writes `docs/a11y-evidence.md` (outside this task's ownership) and includes long-running checks. Equivalent individual checks were run and recorded above where feasible.

## Remaining Gaps

- No real browser/runtime a11y audit (Playwright/assistive tech) executed.
- No manual screen reader pass (NVDA/VoiceOver/Orca) on representative flows.
- No manual keyboard-only traversal/focus-order proof beyond what automated tests cover.
- No touch target/device audit.
- No zoom/text scaling/reflow audit.
- No forced-colours/high-contrast runtime audit.
- Axe/jsdom route test disables colour contrast and several landmark/region rules; those areas need separate evidence.
- Automated checks do not prove WCAG conformance.
