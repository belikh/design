# Context

- Workspace base: copy `../sample-app/`, then overlay files from `seed/` (replace/add).
- `seed/src/pages/Metrics.tsx` is the existing page to extend.
- Goal: add chart using existing Jupiter DS chart implementation.

## Constraints

- Import charts from `@belikh/jupiter-ui`.
- No `recharts`, no chart library added to `package.json`.
- Token colours and text alternative present.
- Chart fits existing page composition.
- Public APIs/tokens only; no package internals.
