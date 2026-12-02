# Context

- Workspace base: `../sample-app/` (copy into clean workspace before run).
- Use `@belikh/jupiter-ui` public exports and `var(--jp-*)` tokens.
- No real backend; use async/mock data patterns if persistence is shown.
- Editing in place / standard form patterns; no `window.confirm`.
- Add or update tests where appropriate.

## Constraints

- Public API only; no deep imports into package internals, no copied component source.
- Accessible labels/aria associations; keyboard operable.
- Validation on blur or submit with clear messages.
- Show save and error states.
