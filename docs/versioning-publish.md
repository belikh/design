# Versioned docs publish flow

Local helper for the docs snapshot publish flow. Status: **helper script exists; CI publish/deploy wiring still missing**.

## Purpose

Close the gap between local snapshot creation and a repeatable publish flow. The script orchestrates build, checks, and snapshot with explicit commands. It is dry-run by default and performs **no network publish**.

## Script

- `scripts/publish-docs-snapshot.mjs`

## Workflow

1. Build site artifacts (packages + admin build) unless skipped.
2. Run versioning/manifest checks unless skipped.
3. Create versioned snapshot from `dist/site` into `dist/site/vX.Y`.
4. Optionally copy `latest`.
5. Publish/deploy is external: upload/copy `dist/site/vX.Y` (and `latest` if used) with release infrastructure.

## Commands

```bash
# Dry-run (default): print plan, execute nothing, write nothing
node scripts/publish-docs-snapshot.mjs --version v2.1

# Execute local build/check/snapshot
node scripts/publish-docs-snapshot.mjs --version v2.1 --execute

# Execute and update local latest copy
node scripts/publish-docs-snapshot.mjs --version v2.1 --execute --latest

# Replace existing snapshot output
node scripts/publish-docs-snapshot.mjs --version v2.1 --execute --force

# Skip build or checks when artifacts/checks already done
node scripts/publish-docs-snapshot.mjs --version v2.1 --execute --skip-build
node scripts/publish-docs-snapshot.mjs --version v2.1 --execute --skip-check

# Custom source/output/build/check commands
node scripts/publish-docs-snapshot.mjs --version v2.1 --execute \
  --source dist/site --out dist/site/v2.1 \
  --build-cmd "npm run build:packages && npm run build -w @belikh/jupiter-admin" \
  --check-cmd "npm run check:versioning-doc && npm run check:manifest"
```

## Dry-run contract

- Default mode is dry-run.
- Dry-run prints planned commands and exits without executing them.
- `--execute` performs local commands only.
- No network publish, no remote deploy, no CI mutation.

## Checks

Recommended before publish:

```bash
node scripts/check-versioning-doc.mjs
node scripts/check-manifest.mjs
```

The helper's default check step runs both.

## Remaining gaps

- No CI/release workflow wiring to run this helper and publish artifacts.
- No remote deploy/publish target configuration in-repo.
- No immutable remote snapshot verification.
- No package-version-to-docs selector in manifest/agent skill.
- `docs/versioning.md` still tracks publish gaps as not-yet-published; update it when CI publish is real.

## References

- [`versioning.md`](./versioning.md) - versioning policy and target model.
- [`releases.md`](./releases.md) - release checks.
- `scripts/snapshot-docs.mjs` - local snapshot implementation.
- `scripts/publish-docs-snapshot.mjs` - local publish-flow helper.
