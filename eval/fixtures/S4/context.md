# Context

- Workspace base: `../sample-app/`.
- Model at least one destructive action; distinguish irreversible vs reversible where appropriate.
- Use Jupiter DS confirmation/undo patterns.

## Constraints

- Irreversible action uses `ConfirmDelete`/`Modal`.
- Reversible path uses Undo toast where appropriate.
- No `window.confirm`.
- Clear state/feedback after action.
- Public APIs/tokens only; no package internals.
