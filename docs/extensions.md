# Extending the design system

Jupiter projects should depend on the system, not fork it. Extension points exist for cases where a project needs controlled variation.

## Approved customisation

### Brand/theme presets
Use `data-brand` for per-app main colour themes. Brand presets override accent/onAccent and expose full palette vars `--jp-brand-1..n`.

```html
<html data-brand="ocean">
```

```tsx
import { PrefsProvider, usePrefs } from "@belikh/jupiter-ui/store.tsx";

const { brand, setBrand } = usePrefs();
setBrand("pink-raisin");
```

Available presets live in `packages/tokens/jupiter.tokens.json` under `brand`. Current slugs include: `pink-raisin`, `red-seafoam-jade-violet`, `cmyk-pop`, `mustard-black`, `magenta-goldenrod-turquoise-brick`, `pink-brown`, `gold-charcoal-grey`, `navy-almond-redorange-mango`, `tan-deep-turquoise-black`, `navy-ochre-burnt-sienna`, `mauve-sapphire-powder`, `blue-maroon-indigo`, `raspberry-blues`, `deep-pine-orange-peach`, `seafoam-salmon-navy`, `rouge-green-magenta`, `teal-coral-turquoise-grey`, `fuchsia-sepia-hotpink-violet`, `light-pink-sage-sky-grape`, `beige-blackbrown-tan`, `sepia-teal-beige-sage`, `yellowgreen-olive-forest`, `fuchsia-yellow-magenta`, `mustard-sage-forest`, `beige-slate-khaki`, `turquoise-violet`, `lightpink-green-seafoam`, `scarlet-olive-teal`, `red-yellow-cyan-purple`, `olive-beige-tan`, `blues-greens`, `turquoise-mustard-black`, `peach-salmon-teal`.

To add a brand upstream:

```bash
node scripts/add-brand.mjs --slug ocean --label "Ocean" --colors "#1e3d59,#f5f0e1,#ff6e40,#ffc13b"
npm run build
```

### User preferences
Use `PrefsProvider` for supported runtime preferences:
- `data-theme`: `light` / `dark` / auto (no attribute)
- `data-density`: `compact` or comfortable (no attribute)
- `data-contrast`: `high` or normal (no attribute)
- `data-brand`: named brand preset

### Component composition
Prefer composition and documented props before custom CSS. Use component `className`, layout wrappers, slots/children, and variant props where provided. Keep app-specific layout in app CSS; keep design decisions in tokens/components.

### App-local CSS variables
If an app needs a local semantic value that is not a design-system decision, define an app variable and use it in app layout CSS:

```css
.app-shell { --app-sidebar-note-width: 18rem; }
.app-shell__note { inline-size: var(--app-sidebar-note-width); }
```

Do not define or override `--jp-*`. Do not hard-code hex, px font sizes, z-index, or shadows for design decisions.

## When to promote upstream

Promote an experiment when it is reused, represents a design decision, or fixes a gap others will hit.

1. Add token in `packages/tokens/jupiter.tokens.json` or component in `packages/ui`.
2. Update `packages/ui/src/components.manifest.json` and skill/docs if needed.
3. Run `npm run build && npm run lint && npm test`.
4. Bump version, commit, push, release.
5. Update consuming projects with `npm run update:design`.

Use `node scripts/promote-experiment.mjs --name MyComponent --source apps/admin/src/...` to create a starter component skeleton in `packages/ui/src`.
