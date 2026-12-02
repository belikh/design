# Adapters and wrappers

Use proven primitives where the design system does not need to own the behaviour. Wrap them with Jupiter tokens/classes and keep the wrapper upstream when it becomes shared.

## When to wrap
- Behaviour is complex and well-solved (date pickers, rich text, virtualisation, drag/drop).
- Jupiter should provide look, tokens, a11y defaults, and integration props.
- Wrap at the boundary: app code imports the Jupiter wrapper, not the third-party primitive directly.

## Rules
- Style with `var(--jp-*` tokens and existing component classes.
- No hard-coded colours, px font sizes, shadows, or z-index.
- Expose `className` and relevant accessibility/behaviour props.
- Document the wrapper in `packages/ui/src/components.manifest.json`, `docs/recipes.md`, and skill when shared.

## Good candidates
| Need | Prefer | Jupiter responsibility |
| --- | --- | --- |
| Complex select/combobox | Radix/Downshift/Headless UI primitive | tokens, field chrome, error/help, keyboard/focus styling |
| Date/time | proven date picker | input chrome, locale, validation, tokens |
| Rich text | proven editor | toolbar/editor chrome, tokens, sanitisation boundary |
| Drag and drop | dnd-kit | handles, drop indicators, keyboard flow, tokens |
| Virtualised lists | TanStack Virtual | row sizing, focus, table/list integration |

## Avoid
- Adding a second full component library.
- Forking primitive CSS.
- Wrapping a primitive only to rename props without design-system value.
