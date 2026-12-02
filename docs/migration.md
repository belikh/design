# Migrating local UI upstream

When a project has a local workaround, migrate it upstream so every project benefits.

## Local CSS override
**Symptom**: app defines `--jp-*` or hard-codes colour/spacing/type.
**Fix**:
- Design decision? Add/change token in `packages/tokens/jupiter.tokens.json`.
- App layout only? Move to app-local `--app-*` variable or plain layout CSS using `var(--jp-*)`.
- Brand colour? Add a `data-brand` preset with `node scripts/add-brand.mjs`.

## Hand-rolled component
**Symptom**: app builds its own table/modal/editor/menu/toast.
**Fix**:
- Check `packages/ui/src/components.manifest.json` and `docs/recipes.md` first.
- If missing, scaffold: `node scripts/new-component.mjs --name MyWidget`.
- If promoting an experiment: `node scripts/promote-experiment.mjs --name MyWidget --source apps/my-app/src/...`.
- Add tests, manifest entry, docs, and skill notes if it becomes a common pattern.

## One-off token
**Symptom**: repeated magic number/value in multiple apps.
**Fix**: add token to `packages/tokens/jupiter.tokens.json`, regenerate, and consume via `var(--jp-*)`.

## Release flow
```bash
node scripts/bump-version.mjs X.Y.Z
npm run build
npm run lint
npm test
npm run check:consumer
npm run check:consumer-fixtures
git commit -am "Release X.Y.Z"
git tag -a vX.Y.Z -m "Release X.Y.Z"
git push origin main vX.Y.Z
```
Then in consuming project: `npm run update:design`. For full gate list see `docs/releases.md`.
