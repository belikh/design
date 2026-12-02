# Templates and starting points

Use an existing template before inventing a new page shape.

## Web app templates

| Need | Start here | Notes |
| --- | --- | --- |
| New web project | `node scripts/new-project.mjs <dir>` | Creates a consumer project with registry config, AGENTS, and skill link. |
| Admin app inside this repo | `apps/admin` | Full reference app; use for patterns, not copy-paste. |
| Minimal consumer | `examples/consumer` | Smallest dependency check. |
| List page | `docs/recipes.md` | DataTable, filters, row actions. |
| Detail page | `docs/recipes.md` | Header, tabs/panels, editable fields. |
| Form page | `docs/recipes.md` | useFieldErrors, useDraft, useAutosave. |
| Dashboard | `docs/recipes.md` | StatTile + charts + panels. |
| Kiosk/touch | `docs/recipes.md` + `jupiter-kiosk.css` | Large targets, simple flow. |

## Non-web templates

| Target | Start here |
| --- | --- |
| Static HTML | `jupiter.css` or `jupiter-tokens.css` + `jupiter-components.css` |
| Tailwind v4 | `jupiter-tailwind.css` |
| Email | `jupiter-email.html` |
| Terminal/SSH | `jupiter-terminal.sh`, `jupiter.Xresources` |
| Go TUI | `jupiter_theme.go` |
| Rust | `jupiter-theme-rust.tgz` / `packages/rust` |
| Slint | `jupiter.slint` / `examples/slint` |
| GTK4/libadwaita | `jupiter-gtk-*.css` / `examples/gtk` |
| Qt/KDE | `jupiter-qt.tgz`, `JupiterLight.colors`, `JupiterDark.colors` |
| ESPHome | `jupiter-esphome.yaml`, `@belikh/jupiter-esphome` |
| LaTeX | `jupiter-latex.tgz` / `packages/latex/templates` |
| GitHub/share cards | `jupiter-github.tgz` / `@belikh/jupiter-github` |

## Agent workflow

1. Read `packages/ui/skill/SKILL.md`.
2. Read `docs/extensions.md` for approved customisation and `docs/adapters.md` for proven-primitive wrappers.
3. Pick a recipe/template from `docs/recipes.md`.
4. Use `components.manifest.json` before building a component.
5. If missing, promote upstream instead of patching locally; see `docs/migration.md`.
