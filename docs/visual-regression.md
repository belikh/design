# Visual regression

Honest plan for v2 §14. No visual baselines are claimed as stable package baselines by this document.

## Current status

| Area | Status | Evidence | Honest note |
|---|---|---|---|
| Package-level visual regression suite | partial/scaffolded | `visual-regression/manifest.json`, `scripts/visual-regression-harness.mjs`, `visual-regression/README.md`, `scripts/check-visual-regression.mjs`, `visual-regression/fixtures/`, `visual-regression/baselines/` | Deterministic static fixtures exist for all manifest cases. Baselines auto-captured (29 variants, 10 cases) on 2026-12-02 via Playwright/chromium; **not human-reviewed**. `not-captured` remains the honest status for missing baselines. v2 §14 gap remains open until human review + CI gate. |
| Admin route visual script | partial/demo tooling | `apps/admin/scripts/visual.mjs`, `apps/admin/visual/baseline.json`, `apps/admin/package.json` scripts `visual`/`e2e` | Useful demo/app signal. Not a focused stable-package visual regression suite. |
| CI visual regression baseline | not implemented | No dedicated CI job enforcing representative stable-surface baselines | Do not claim CI visual coverage. |
| Human visual review | manual | Merge/review practice | Required, not sufficient. |

## Scope

In scope for v2 visual regression:

- Representative stable package surfaces and component states, not every admin demo route.
- Browser screenshots for consistency, with human review for hierarchy/squint-test quality.
- Light/dark, high-contrast, representative brand presets, reduced-motion where relevant, and key viewports.
- Focused baselines tied to package maturity and supported contracts.

Out of scope for this plan:

- Claiming `apps/admin/visual/baseline.json` as the v2 stable package baseline.
- Screenshotting every demo route as release evidence.
- Auto-approving visual changes without human review.
- Hardware/simulator pixel baselines for non-web targets unless explicitly added later.

## Required stable component states

Minimum representative surfaces/states before claiming v2 visual regression coverage:

| Surface | Required states | Viewports/themes | Priority |
|---|---|---|---|
| Typography and tokens | type scale, spacing, colour roles, focus ring sample | desktop; light/dark | P0 |
| Page shells | app shell/sidebar/top bar, page header, content container | desktop/tablet/mobile; light/dark | P0 |
| List/detail/form/dashboard recipes | default, loading, empty, error, offline where applicable | desktop/tablet/mobile; light/dark | P0 |
| Data table | comfortable/dense, sorted, filtered, selected row, empty, loading, error | desktop/tablet; light/dark | P0 |
| Primary form states | default, focus, filled, validation error, disabled, dirty/save state | desktop/mobile; light/dark | P0 |
| Dialogs and menus | modal, drawer, confirm destructive, menu/popover open, focus return target visible | desktop/mobile; light/dark | P0 |
| Chart type and legend states | line/bar/donut/stat or representative stable charts; legend/tooltip/empty/data fallback state | desktop; light/dark | P1 |
| Feedback states | alert, toast/progress, empty, skeleton, error, offline | desktop/mobile; light/dark | P0 |
| Kiosk/touch layouts | large targets, no hover-only affordance, kiosk viewport | kiosk/tablet; light/dark or kiosk theme as supported | P1 |
| Accessibility modes | high contrast, forced-colours where testable, reduced motion, 200% zoom sample | representative viewport | P1 |

Rules:

- Only stable/beta surfaces with documented support may enter release baselines; demo-only surfaces are labelled and excluded from package claims.
- Each baseline case records component/package maturity, route/fixture, theme, viewport, and state.
- Charts and complex widgets need an accessible data/table fallback or text alternative in the reviewed fixture.

## Tooling options

| Option | Fit | Pros | Risks / notes |
|---|---|---|---|
| Playwright screenshots + pixel/perceptual diff | primary candidate | Already used in repo (`playwright-core`, admin visual script); browser-realistic; CI-friendly | Flaky without deterministic fixtures, fonts, time, animation, viewport control. |
| Storybook/catalog visual snapshots | good companion | Isolates stable component states; easier focused baselines | No Storybook/catalog snapshot pipeline currently established as package baseline. |
| Percy/Chromatic or hosted visual review | optional later | Review workflow, cross-browser diffs | External service/cost/secrets; not required for first honest baseline. |
| Component test renderer snapshots | limited | Cheap for structure | Not visual regression; cannot replace screenshots. |

Recommended direction:

1. Build focused fixtures for stable package surfaces (consumer/showcase fixtures, not full admin route crawl).
2. Use Playwright browser screenshots with deterministic data, frozen time, disabled animation, font readiness, and fixed viewport matrix.
3. Store small reviewed baselines per case; keep human review on diffs.
4. Promote admin `visual.mjs` learnings, but do not treat its route baseline as package-release evidence.

## Baseline policy

- **No fake baselines.** A baseline is valid only after fixture is deterministic, reviewed, and committed with intent. Never generate placeholder baselines.
- **Status honesty.** `not-captured` means manifest/harness entry exists but reviewed screenshot baseline does not. `auto-captured` means a real screenshot baseline was captured by tooling but has not been human-reviewed; it is evidence, not a reviewed pass. `not-captured` is not a pass.
- **Scope label.** Every baseline case states: `package` or `demo`; `stable|beta|experimental|demo` maturity; owner; last reviewed date.
- **Update flow.** Baseline updates require human review in PR, reason, and before/after evidence. No silent `--update` on CI.
- **Stability controls.** Freeze time, locale, fonts, random seed/mock data, viewport, theme, density, reduced motion, and network. Fixtures must be deterministic.
- **Diff threshold.** Prefer strict diff for static fixtures; perceptual threshold only where justified and documented per case. Default grid diff: `24x14`, mean `<=2.5`, max cell `<=45`.
- **Failure policy.** Unreviewed diff fails CI once baselines exist. Missing baseline for required case is "not implemented", not "pass".
- **Accessibility visuals.** High-contrast/forced-colours/reduced-motion/zoom cases are tracked separately; unsupported browser capability is reported as gap, not pass.
- **Baseline dir.** `visual-regression/baselines/<case-id>/<variant-id>.png` + `<variant-id>.json` metadata. Only reviewed baselines are committed.

## Current status detail

Implemented now:

- This plan document and honest v2 §14 gap tracking.
- `scripts/check-visual-regression.mjs` validates doc sections/tables, manifest/harness presence, and honest status.
- `visual-regression/manifest.json` defines representative P0/P1 package cases, variants, and `not-captured` status.
- `scripts/visual-regression-harness.mjs` provides real capture/compare tooling (Playwright when available), `--dry-run`, `--json`, and `--update` baseline write path. No fake baselines are written automatically.
- `visual-regression/fixtures/` contains deterministic static fixtures for all manifest cases (no fake baselines).
- `visual-regression/README.md` documents commands, baseline dir policy, and gaps.

Not implemented:

- Human-reviewed package visual baselines. Auto-captured baselines exist in `visual-regression/baselines/` (29 variants, 10 cases, 2026-12-02, Playwright/chromium), but all are `reviewed: false` and pending human review.
- CI job gating visual diffs for required cases.
- Cross-browser visual matrix.

## Gaps

- v2 §14 baseline coverage is incomplete: fixtures and auto-captured baselines exist, but human review is pending; no fake baselines.
- No CI enforcement for visual regression.
- No documented human-review checklist artefact for visual diffs.
- Forced-colours/zoom capture support depends on browser capability; unsupported cases must be reported as gaps.

## Commands

```bash
# Validate doc + manifest + harness scaffold
node scripts/check-visual-regression.mjs

# Dry-run: list cases/variants, no capture, no fake baselines
node scripts/visual-regression-harness.mjs --dry-run

# Capture/compare against fixture server (Playwright required)
node scripts/visual-regression-harness.mjs --url http://127.0.0.1:3000

# Capture one case
node scripts/visual-regression-harness.mjs --url http://127.0.0.1:3000 --case data-table

# Update baselines after human review
node scripts/visual-regression-harness.mjs --url http://127.0.0.1:3000 --update

# Machine-readable report
node scripts/visual-regression-harness.mjs --dry-run --json
```

## Next steps

1. Serve `visual-regression/fixtures/` and capture reviewed baselines with `node scripts/visual-regression-harness.mjs --url <fixture-base-url> --update` (human review required).
2. Add human-review checklist artefact for visual diffs.
3. Add CI job gating visual diffs for required cases.
4. Extend to P1/accessibility/cross-browser matrix after P0 reviewed baselines are stable.
