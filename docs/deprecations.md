# Deprecations

Registry for deprecated or removed public surfaces in the Jupiter design system. This document is the source of truth for migration and removal timing.

## Policy

- Every deprecated public surface MUST have a registry entry before release.
- Deprecation entries MUST include a replacement or migration path, unless the surface is removed with no supported equivalent; in that case `Replacement` MUST be `none` and `Migration` MUST explain the consequence.
- `Remove in` MUST name a target major version (`vX.0.0`) or `TBD` with a tracking note in `Migration`. `TBD` is not allowed for `stable` surfaces.
- A deprecated surface MUST NOT be silently removed. Removal requires a major release, changelog entry, and migration note.
- Manifest component deprecations (`packages/ui/src/components.manifest.json`, `deprecation` object) MUST be represented here.
- Status values: `active` (deprecated, still present), `removed` (removed in a major release), `cancelled` (deprecation withdrawn).

## Required fields

| Field | Description |
| --- | --- |
| `ID` | Stable identifier, `DEP-NNN`. |
| `Scope` | One of `component`, `token`, `class`, `export`, `package`, `platform`, `other`. |
| `Item` | Canonical item name. Components use `@belikh/jupiter-ui/<Name>`. Tokens use `--jp-*`. Classes use `.jp-*` or `.adm-*` only when public. Exports use package subpath. |
| `Reason` | Why deprecated. |
| `Since` | Version when deprecation started, `vX.Y.Z`. |
| `Remove in` | Target removal major version, `vX.0.0`, or `TBD` only where policy allows. |
| `Replacement` | Replacement item, or `none`. |
| `Migration` | Concrete migration action or note. |
| `Status` | `active`, `removed`, or `cancelled`. |

## Timeline

| Stage | Requirement |
| --- | --- |
| Deprecate | Add registry row, add manifest `deprecation` object for components, document replacement/migration, keep surface working. |
| Warn window | At least one minor release before removal for stable public surfaces, unless a security issue requires faster removal; exceptions MUST be recorded in `Migration` and release notes. |
| Remove | Major release only. Update registry status to `removed`, record actual removal version in `Migration` if different, update changelog/migration docs. |

## Registry

| ID | Scope | Item | Reason | Since | Remove in | Replacement | Migration | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| - | - | None | No active deprecations recorded. | - | - | - | - | - |
