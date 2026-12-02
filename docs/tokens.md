# Tokens

`packages/tokens/jupiter.tokens.json` is the canonical design source. Do not hand-edit generated outputs.

**Source of truth:** `jupiter.tokens.json` → `packages/tokens/src/generate.ts` → `packages/tokens/dist/*` (including `jupiter-tokens.css`, `jupiter-components.css`, `jupiter.mobile.json`, terminal, GTK, Qt, LaTeX, ESPHome, GitHub, and other outputs). Types and defaults are defined in `packages/tokens/src/tokens.ts`.

## Categories

The current repository has structured token groups. V2 §6 targets an explicit taxonomy: primitive, semantic, component, platform mapping, and brand. This table describes the current state honestly.

| Category | Current source keys / CSS examples | Status |
|---|---|---|
| Colour (semantic roles) | `color.light/dark`: `bg`, `surface`, `surfaceRaised`, `border`, `text`, `textMuted`, `accent`, `onAccent`, `ok`, `okBg`, `warn`, `warnBg`, `danger`, `dangerBg`, `info`, `infoBg` → `--jp-bg`, `--jp-text-muted`, etc. | Present |
| Type | `font.sans/mono`, `type.scale[6]`, `type.lineHeightBody/Heading` → `--jp-font-*`, `--jp-fs-{xs,sm,md,lg,xl,2xl}`, `--jp-lh-*` | Present |
| Space | `space[8]` → `--jp-space-1..8` | Present |
| Radius | `radius.sm/md` | Present in source; check generated outputs before relying on a CSS var |
| Elevation | `elevation.sm/md/lg/up` → `--jp-shadow-*` | Present |
| Z-index | `z.*` → `--jp-z-*` | Present |
| Motion | `motion.fast/base/slow/easing` → `--jp-dur-*`, `--jp-ease` (see `generate.ts`) | Present |
| Breakpoints/layout | `layout.readingMeasure/columns/gutter/breakpoints` | Present in source; CSS exposure depends on generator output |
| Component/chrome/density | `control.height`, `chrome.*`, `density.comfortable/compact`, `kiosk.*` → `--jp-control-h`, `--jp-toggle-h`, `--jp-size-*`, `--jp-cell-py`, `--jp-pad` | Present, but not yet the full V2 component-token taxonomy |
| Brand | `brand.<id>.label/palette/light/dark` → `[data-brand="..."]` overrides colour roles and `--jp-brand-*` | Present |

**V2 gaps (not fully implemented):** per-token purpose/format/default/mode/platform metadata, deprecation/replacement/migration-key metadata, JSON Schema validation in `packages/tokens`, and complete semantic/completeness/removal/brand-contrast validation. Do not document these as existing capabilities.

## Naming rules

- CSS custom properties use the `--jp-*` prefix and are produced by token generation.
- Colour roles follow `tokens.ts` `ROLE_LABELS`/`cssVarName`, for example `--jp-text-muted`, `--jp-ok-bg`.
- Type sizes: `--jp-fs-xs|sm|md|lg|xl|2xl` (`TYPE_NAMES`).
- Spacing: `--jp-space-1..8`, indexed from `space[]`.
- Elevation: `--jp-shadow-sm|md|lg|up`.
- Z-index: `--jp-z-sticky|nav|bar|menu|banner|overlay|drawer|toast|popover|tooltip|top`.
- Chrome sizes: `--jp-size-*`, generated from camelCase `chrome` keys.
- Control/density: `--jp-control-h`, `--jp-toggle-h`, `--jp-cell-py`, `--jp-pad`.
- Brand palette vars: `--jp-brand-1..n`.
- New token: add to `jupiter.tokens.json`, then update `Tokens` types, `withDefaults`, `generate.ts`, tests/docs as needed. Do not invent ad-hoc CSS variables first.

## Theme, density, and brand behaviour

- **Theme:** `:root`/`[data-theme="light"]` provide light defaults; `prefers-color-scheme: dark` and `[data-theme="dark"]` override. Components should consume `--jp-*`, not hard-code light/dark colours.
- **Density:** `density.comfortable/compact` exists in source; `data-density="compact"` behaviour is implemented by generated CSS/components. Density changes must be checked against tables, forms, and touch targets.
- **Brand:** Brand presets override colour roles and expose palette vars via `data-brand="<id>"`. Brands are data-driven and validated by token build/scripts. Red/green remain status semantics only, not decorative series colours.

## Change contract

Follow `docs/releases.md`:

| Change | Examples | Version |
|---|---|---|
| Major | Remove public token/CSS variable/export; rename without compatible migration; incompatible semantic change | major |
| Minor | Backwards-compatible new token, mode, platform output, or brand preset | minor |
| Patch | Bug fix, performance fix, documentation correction with no contract change | patch |

Any change to public `--jp-*` names, token keys, brand IDs, or output formats is a contract change and needs migration/release treatment.

## Migration guidance

1. Edit `packages/tokens/jupiter.tokens.json` (and types/generator when required).
2. Regenerate outputs: `npm run build` or `npm run build:tokens`.
3. Run checks: `npm run lint && npm test`; at minimum `npm run check:versions`.
4. For breaking/renamed tokens: record impact in `docs/migration.md` and `CHANGELOG.md`/release notes; provide replacement and deprecation period. V2 target: add migration keys to token metadata.
5. Consumers update through the normal package/release flow (`npm run update:design` where applicable). Do not copy generated files into projects.

## Agent rules

- Use `var(--jp-*)` in app/component CSS; never define or override `--jp-*`.
- Do not use hex colours or pixel font sizes for design decisions; use tokens or existing `--jp-*` variables.
- Red/green are status-only (`ok/danger/warn` semantics).
- Before adding visual decisions, check tokens/components/recipes. Reusable gaps go upstream to `packages/tokens` or `packages/ui`, not private page patches.
- Before/after token changes, run build and checks. Never hand-edit `packages/tokens/dist/*`.

## Validation

```bash
npm run build:tokens
npm run check:versions
npm run build
npm run lint
npm test
```

Before release, also follow `docs/releases.md` (manifest, skill, public API, consumer checks as applicable).