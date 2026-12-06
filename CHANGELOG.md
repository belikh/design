# Changelog

## Unreleased

## 2.6.0
- Publishable design system visual craft (`tokens`, `ui`, `graphics`) inherited by all consumers:
  - Restore `.adm-brand__mark:empty` banded-planet SVG mask in `@belikh/jupiter-ui/styles/shell.css` so consumers using `<span class="adm-brand__mark"></span>` render the brand mark
  - Refine sidebar (`color-mix` surface separation), active nav indicator, raised search stage, and card media gradient stage (`adm-card__media`) + hover lift (`adm-card:has(a):hover`)
  - Upgrade `COMPONENTS_CSS` typography (`text-wrap: balance/pretty`, `-0.035em` `.jp-display` tracking, `.jp-eyebrow` accent rule, OKLCH `::selection` tint), tactile `.jp-btn` highlights, layered `elevation` shadows, and `cubic-bezier(0.22, 1, 0.36, 1)` motion easing

## 2.5.0
- Colour science and contrast (`color-expert`): replace sRGB channel clamping in `oklchToRgb` with chroma bisection to preserve hue on out-of-gamut OKLCH colours, and switch `mix()` to OKLab interpolation
- Enforce WCAG AA 4.5:1 contrast across `bg`, `surface`, and `surfaceRaised` for all 33 `data-brand` presets in `deriveBrandColors` and validate every derived theme in light and dark modes
- Emit native hex and RGBA colour syntax across non-CSS token outputs (ESPHome, Slint, GTK4, Qt/QML, Go, email HTML, terminal, Xresources, and Rust `ANSI16`), update `color-mix()` to `in oklch`, and update `Editor.tsx` `ColorRow` to accept OKLCH, RGB, and `#rrggbb` values cleanly
- Fix OKLCH/OKLab parsing and contrast checks in `apps/admin/scripts-palette.mjs` and make `--adm-c4` to `--adm-c6` chart series mixes scheme-safe in `base.css`
- Logo, favicon, and graphics (`logo-design`, `illustration-ink-sketch`): generate `logo.py` colours from `jupiter.tokens.json` with 2-decimal rounding, refine `favicon.svg` (`viewBox="0 0 128 128"`, `stroke-width="6"`, centred planet), replace the legacy favicon in `apps/admin/public/favicon.svg` and gradient mark in `Shell.tsx`, make GitHub `logo()` theme-aware, and clip `renderTile` status bars inside rounded cards
- Ground floating state spots in `packages/graphics/src/drawings/states.ts`, add the `conflict` state spot (including GitHub kit assets), and add `jp-line--<tier>` and `pathLength={1}` to React `<Graphic>`, `<Spot>`, and `<Rule>` components
- UI craft, accessibility, and consumer fixtures (`impeccable`, `gemini-frontend-design`): replace hard-coded `box-shadow` literals in UI stylesheets with `--jp-shadow-*` elevation tokens (burning down `lint-baseline.json`), add `caret-color` and `scrollbar-color` surface defaults, convert `COMPONENTS_CSS` directional rules to logical CSS properties, change `BrandPicker` container role to `group`, add pointer/touch drag-to-zoom to `LineChart`, fix `@belikh/jupiter-esphome` hatch pattern IDs, update `States.tsx` copy to 2.5, and fix token/class names in `plain-html`, `astro-static`, `next-client`, and `check-clean-install-matrix.mjs`
- Release sync: bump workspace packages, `jupiter.tokens.json`, `Cargo.toml`, and `Cargo.lock` to `2.5.0`, regenerate `docs/accessibility.md` and `docs/components.md`, and rebuild downstream LaTeX, Rust, GitHub, and staged font outputs

## 2.0.0
- v2 foundations: manifest v2 validation/catalog, public API snapshot/export-map checks, docs index/tokens contract/consumer matrix/a11y matrix gates, deprecation registry, versioning policy, showcase separation plan, agent-eval/perf/visual regression scaffolds and checks
- Add `check-all-gates.mjs` aggregator and wire gates into `npm run lint` and CI; add compat-aliases and ui-contract checks
- Add consumer fixtures (react-vite, next-client, astro-static, plain-html, node-ssr-import), clean install matrix script, a11y static/evidence scripts, perf measurement/baseline evidence, visual regression harness/fixtures and auto-captured baselines (pending human review)
- UI package: add group subpath barrels (`./core`, `./overlays`, `./navigation`, `./feedback`, `./preferences`, `./patterns`), remove `./*` wildcard export, keep explicit compat aliases documented
- Add versioned-docs snapshot/publish helper scripts, build-evidence capture, showcase proof, and external `design-showcase` registry/tarball install proof
- Docs: add v2 status/completion audit, gates/contracts/evidence docs, and update consuming/migration/support/release guidance

## 1.10.4
- Add approved extension-point docs (`docs/extensions.md`), templates (`docs/templates.md`), migration guide (`docs/migration.md`), and adapter/wrapper guidance (`docs/adapters.md`)
- Add scaffolds: `scripts/add-brand.mjs`, `scripts/new-component.mjs`, `scripts/promote-experiment.mjs`
- Improve install ergonomics: `scripts/setup-registry.mjs`, `scripts/pack-design-packages.mjs`, `new-project --vendor`, and `scripts/check-install-paths.mjs` (wired into CI)
- Keep agent skill and consuming docs current for brands, app-local `--app-*` escape hatches, offline/vendor installs, and upstream promotion flow

## 1.10.1
- Sync ESPHome embedded theme with OKLCH tokens and make hatch pattern IDs safe for non-hex colours
- Stabilise camera zone keyboard test waits

## 1.10.0
- Add `data-brand` colour themes with 33 presets and full OKLCH palettes (`--jp-brand-1..n`), overriding accent/onAccent per brand
- `PrefsProvider`/`usePrefs` support `brand` and `setBrand(...)`; sets `<html data-brand="...">` (`default` removes attribute)

## 1.9.3
- Build colour palettes in OKLCH and use alpha borders (`rgb(0 0 0 / 0.12)`, `rgb(255 255 255 / 0.12)`) so borders blend into any background
- Add `in oklch` to colour-interpolating gradients across tokens, UI, and admin styles to avoid grey midpoints
- Match icon stroke width to adjacent text weight; add `.jp-icon-swap` utility with outgoing blur (`filter: blur(4px)`)
- Fade carousel edges with `mask-image: linear-gradient(90deg in oklch, transparent, black 15% 85%, transparent)`
- Dark mode: show depth with lighter raised surfaces; token contrast parser now handles hex/rgb/oklch and alpha compositing

## 1.6.0
- Planner in @belikh/jupiter-ui (`Planner.tsx`): a plan as a grid, a row per person or resource against days or time slots with one block per cell, for rosters, lane rotations and bookings. Sticky headers, arrow-key movement, summary rows, a compact mode; `PlanChip` and `PlanLegend` show a block and the key on their own
- TabBar in @belikh/jupiter-ui (`TabBar.tsx`): bottom navigation for phones, placed last in `.adm-shell`
- A side Drawer is never taller than the screen: a long body scrolls inside it and the footer buttons stay in reach (they were pushed below the viewport)
- Touch mode ships in @belikh/jupiter-ui: `styles/touch.css` (44px targets under `data-touch="true"`) and `touch.ts` (`initTouchMode` turns it on for a phone or a tablet unless the person chose otherwise)

## 1.9.2
- Fix runtime edge cases in `@belikh/jupiter-ui`: validate `PrefsProvider` URL/storage preferences with safe fallbacks, clear toast timers on unmount, guard `Funnel` and `Scatter` against empty or zero inputs, and fix `Heatmap` ARIA table structure
- Fix client-side navigation in the admin shell user menu and resolve 12 ineffective dynamic imports so route chunks code-split cleanly
- Fix React duplicate-key, unkeyed-fragment, and invalid DOM-nesting warnings across `Charts`, `EmptyState`, and admin pages
- Export `./email-letter.html` from `@belikh/jupiter-tokens` and include `jupiter-email-letter.html` in release assets
- Harden `publish-packages.mjs`, `e2e.mjs`, and `visual.mjs` (fail-fast auth, temp cleanup, server cleanup on error); enable shared Vitest worker mode and burn down style and a11y baselines

## 1.5.7
- The shell's main area contains its absolutely placed children, so hidden screen-reader text in a long page no longer makes the page behind it scroll into blank space on phones

## 1.5.6
- Terrain fits a phone: in a container narrower than 40rem it lays the map out again as a tall, narrow one (`narrowWidth`, `narrowHeight`) instead of scrolling sideways

## 1.5.5
- @belikh/jupiter-graphics: seven logistics icons, `truck`, `trailer`, `forklift`, `pallet`, `dock`, `gate` and `seal`, for dock-scheduling screens
- Spotlight, SettingsSection and SettingsRail in @belikh/jupiter-ui/kit.tsx; StatTile takes size="lg". A page can lead with its one important item and lay out admin settings as title and explanation beside the controls

## 1.5.0
- Terrain in @belikh/jupiter-ui: a contour map of linked items (hills, dotted link trails), placed by links or by meaning, rendered as plain SVG with real links

## 1.4.0
- The github-readme skill moved to belikh/docs (skill-readme/SKILL.md, shipped in @belikh/jupiter-docs); @belikh/jupiter-ui no longer carries skill-readme
- 1.3.3: the documentation system moved to belikh/docs (docs.jupiter.au); the release carries jupiter-fonts.tgz (SGI Text, SGI Alt and JetBrains Mono woff2 with fonts.css)
- 1.3.1: the small-screen and high-contrast/print stylesheets ship in @belikh/jupiter-ui (styles/responsive.css, styles/a11y.css); .adm-hide-sm hides in the top bar on phones
- 1.3.0: the shell and docs-look stylesheets ship in @belikh/jupiter-ui (styles/shell.css, styles/docs.css) so sites can use the same sidebar, top bar and status bar as the demo
- 1.3.0: plant(seed, stage, links) in @belikh/jupiter-graphics (plant.ts), one-stroke plants for garden notes; icons sprout, bud and evergreen; logo/favicon.svg
- 1.3.0: closed dialog.adm-modal and dialog.adm-drawer stay hidden outside React
- Edit in place for table cells and detail fields, with a commit-on-blur or Save/Cancel preference
- Bulk edit: Mixed placeholder, live preview, relative changes, one undo, retry for failed rows
- Spreadsheet keys: type to replace, Tab and Enter navigation, paste a block, Ctrl/Cmd+D fill down
- Autosave, restored drafts and an unsaved-changes guard
- Native dialogs and popover menus; cascade layers; view transitions
- Command palette: recent and pinned pages, actions for the checked rows

## 1.0.0
- First release of the Jupiter design system: tokens, graphics, ESPHome widgets, LaTeX, Rust, and the admin template
