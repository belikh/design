# Expected checklist (review aid, not result)

- [ ] Irreversible action uses `ConfirmDelete`/`Modal`.
- [ ] Reversible path uses Undo toast where appropriate.
- [ ] No `window.confirm`.
- [ ] Clear state/feedback after action.
- [ ] Accessible controls/labels/focus behaviour.
- [ ] No package internals; tokens/public APIs only.
- [ ] Relevant test added/updated if behaviour changed.
