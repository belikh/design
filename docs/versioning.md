# Documentation versioning

Policy for versioning Jupiter Design System documentation. Status: **partial** (policy defined; local snapshot script exists; versioned snapshots not yet published).

## Purpose

- Define how documentation versions relate to package releases.
- Make current unversioned state explicit.
- Set target for versioned snapshots and migration/deprecation linkage.
- Give agents and contributors a truthful contract; do not claim snapshots that do not exist.

## Current state

| Area | State | Evidence |
|---|---|---|
| Docs source | Unversioned. Lives in `docs/` on `main`. | [`README.md`](./README.md), repository tree |
| Generated site | Built from current docs into `dist/site`; no versioned URL paths published. | `dist/site/`, site build scripts |
| Release linkage | Releases version packages; docs are not snapshotted per release in CI. | [`releases.md`](./releases.md), `.github/workflows/release.yml` |
| Migration notes | Partial. `CHANGELOG.md` and `docs/migration.md` exist; not complete per public API change. | [`migration.md`](./migration.md), [`../CHANGELOG.md`](../CHANGELOG.md) |
| Deprecation metadata | Partial. Manifest supports `deprecation`/`migration`; most entries null. | `packages/ui/src/components.manifest.json`, `scripts/check-manifest.mjs` |
| Snapshot script | Local script exists; creates versioned snapshot directory + manifest; dry-run supported. No publish. | `scripts/snapshot-docs.mjs`, `scripts/check-versioning-doc.mjs` |

**Truth:** consumers and agents reading `docs/` or the published site see latest `main`, not a release-pinned documentation set. Versioned snapshot directories are not yet published.

## Current implementation status

| Item | Status | Notes |
|---|---|---|
| Versioning policy doc | done | This document defines model, layout, linkage, workflow. |
| Snapshot script | done (local) | `scripts/snapshot-docs.mjs` copies `dist/site` artifacts into `dist/site/vX.Y` (default), writes `snapshot.json`, supports `--dry-run`, `--force`, `--latest`. No fake publish/network action. |
| Snapshot manifest | done (local script) | Manifest includes `schemaVersion`, `version`, `released`, `source_ref`, `source`, `package_versions`, `files`. |
| Versioned snapshot directories | not published | No `dist/site/vX.Y` or `latest` snapshot committed/published by release workflow. |
| CI snapshot/publish gate | missing | Release workflow does not generate/freeze/publish docs snapshots. |
| Package-version docs selector | missing | Agent skill/manifest do not select docs by installed package version. |

## Target

| Target | Contract |
|---|---|
| Versioned snapshots | Publish documentation snapshots per major and minor release line (`vX.Y`), immutable once published. |
| Latest alias | `latest` (or unversioned root) points to current supported release line; clearly labelled. |
| Release-pinned source | Every published package release has corresponding docs snapshot or explicit "docs unchanged" note. |
| Migration linkage | Breaking/deprecated behaviour links docs, changelog, migration notes, and manifest metadata. |
| Agent discovery | Agents can select docs by package version; manifest/skill/catalog reference versioned docs when available. |

## Versioning model

- **Major (`X.0`)**: new docs snapshot required. Includes breaking changes, removals, renamed tokens/classes/exports, incompatible prop semantics. Migration guide required.
- **Minor (`X.Y`)**: snapshot for the release line when public docs/API/behaviour changes materially; patch-level docs fixes may update the minor snapshot with a visible changelog entry.
- **Patch (`X.Y.Z`)**: no new snapshot directory by default; patch docs fixes land in current minor snapshot unless they correct incorrect contract text, then record in changelog.
- **Pre-release**: may publish `next`/`rc` docs only when explicitly labelled unstable; never overwrite a stable snapshot.

Version labels must match package semver in `package.json`/published artefacts.

## Snapshot layout

Target layout (not yet created/published):

```text
docs/                      # source, editable on main
dist/site/                 # generated site output
  latest/                  # alias/copy to current supported minor (optional until publish workflow)
  v2.0/                    # immutable major/minor snapshot
  v2.1/
  snapshot.json            # per-snapshot manifest (inside each vX.Y/latest dir)
```

Each snapshot must include:

- generated component/catalog pages from manifest at that version;
- support, consuming, migration, releases, accessibility, platforms docs;
- visible version banner: "You are viewing docs for vX.Y" with link to latest;
- snapshot metadata: `version`, `released`, `source_ref`, `package_versions`.

Local snapshot script behaviour (implemented):

- Source: `dist/site` by default.
- Output: `dist/site/vX.Y` by default.
- Copies site artifacts recursively, excluding top-level `latest/` and existing `vX.Y/` snapshot dirs to avoid recursion.
- Writes `snapshot.json` in the snapshot output.
- `--dry-run` prints planned actions and writes nothing.
- `--force` replaces existing output directory.
- `--latest` also writes `dist/site/latest` snapshot copy.
- No fake publish: script performs local filesystem copy only.

Until snapshots are published by release workflow, do not claim snapshots that do not exist.

## Commands

Exact local commands:

```bash
# Validate versioning policy doc + snapshot script contract
node scripts/check-versioning-doc.mjs
npm run check:versioning-doc

# Dry-run snapshot (no writes)
node scripts/snapshot-docs.mjs --version v2.1 --dry-run

# Create local snapshot from generated site artifacts
node scripts/snapshot-docs.mjs --version v2.1

# Create snapshot and update local latest copy
node scripts/snapshot-docs.mjs --version v2.1 --latest

# Replace existing local snapshot output
node scripts/snapshot-docs.mjs --version v2.1 --force

# Custom source/output
node scripts/snapshot-docs.mjs --version v2.1 --source dist/site --out dist/site/v2.1
```

## Migration and deprecation linkage

Versioned docs are part of the migration contract.

| Change | Required linkage |
|---|---|
| Removed/renamed token or CSS class | `CHANGELOG.md`, `docs/migration.md`, release notes, versioned docs snapshot, breaking-change gate evidence. |
| Removed/renamed public export | `CHANGELOG.md`, `docs/migration.md`, `scripts/public-api.snapshot.json` review, manifest/catalog update, versioned docs snapshot. |
| Component deprecation | Manifest `deprecation` (`since`, `reason`, `replacement`), component docs, migration note, snapshot retains deprecated docs until removal release. |
| Component removal/major behaviour change | Major snapshot, migration note with before/after, manifest migration metadata, agent skill update. |
| Platform/output change | `docs/platforms.md`, verification level update, snapshot/changelog note. |

Minimum rule: no stable public removal without migration note and versioned docs context.

## Release workflow

Current workflow (today):

1. Run pre-release checks from [`releases.md`](./releases.md).
2. Update `CHANGELOG.md` and migration notes.
3. Tag and publish packages/assets.

Target workflow (when versioned docs enabled):

1. Run pre-release checks, including docs snapshot check.
2. Generate/update docs for release line.
3. Freeze `vX.Y` snapshot; update `latest` alias.
4. Verify snapshot contains migration/deprecation notes for breaking changes.
5. Publish packages, release assets, and docs snapshot together.
6. Record source ref/commit in snapshot metadata.

CI gate target: fail release if public API/tokens removed without migration+snapshot update.

## Consumer and agent behaviour

- **Current:** consumers follow `docs/consuming.md` and latest docs on `main`; pin package versions and read `CHANGELOG.md`/`docs/migration.md` before upgrade.
- **Target:** consumers select docs matching installed major/minor. Agents prefer versioned docs linked from manifest/package metadata; fall back to latest only when version unknown and state the assumption.
- **External references:** READMEs, skills, and generated catalog should link to versioned docs URLs once available.

## Gaps

- No versioned snapshot directories or `latest` alias published by CI/release.
- No docs snapshot generator/publisher in CI.
- No release gate requiring docs snapshot for major/minor public changes.
- No package-version-to-docs selector in agent skill/manifest.
- Migration notes are not comprehensive per release.
- Snapshot script creates local filesystem snapshots only; publish/deploy wiring remains future work.

## References

- [`releases.md`](./releases.md) - versioning and release checks.
- [`migration.md`](./migration.md) - local-to-upstream and breaking-change migration.
- [`contributing.md`](./contributing.md) - contribution rules.
- [`../v2.md`](../v2.md) - §17 documentation architecture, §18 release policy, §22 acceptance criteria.
- [`v2-status.md`](./v2-status.md) - tracks "Versioned documentation" gap.
- [`../CHANGELOG.md`](../CHANGELOG.md) - release history.
