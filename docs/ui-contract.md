# UI source-vs-dist contract

Status: v2 gap `ui source-vs-dist contract` tracked (v2 §4/§5, see `docs/export-map.md`). This document records current contract; it does not by itself change publish behaviour.

Owner: `@belikh/jupiter-ui` maintainers.  
Scope: `packages/ui/package.json`, `packages/ui/tsconfig.build.json`, `packages/ui/src/*`, `packages/ui/dist/*`, consumer expectations.

## Current contract (source-first)

`@belikh/jupiter-ui` is source-first today.

| Signal | Current value | Meaning |
|---|---|---|
| `exports` | Targets `./src/*.ts`, `./src/*.tsx`, `./src/*.css`, manifest, package.json | Public runtime/style entrypoints resolve to source files. |
| `typesVersions["*"]` | Targets `src/*` | Type resolution maps to source, not `dist`. |
| Root `main`/`module`/`types` | Absent | No legacy root entrypoint; subpath exports are contract. |
| `exports` type conditions | None | No `types`/`import`/`default` dist conditions. |
| `files` | `dist`, `src`, `skill`, `README.md` | Package publishes source and dist declarations. |
| `scripts.build` | `rm -rf dist && tsc -p tsconfig.build.json` | Build exists, but see dist expectations. |
| `tsconfig.build.json` | `declaration: true`, `emitDeclarationOnly: true`, `outDir: dist`, `rootDir: src` | Build emits declarations only. |

Contract summary: bundler consumers import TSX/TS/CSS from `src` through explicit exports. `dist` is not the public runtime contract.

## Dist/build expectations

Current build output is declaration-only.

- `npm run build -w @belikh/jupiter-ui` / `tsc -p tsconfig.build.json` emits `.d.ts` into `dist/`.
- Build does **not** emit JS.
- Build does **not** copy CSS/assets into `dist/`.
- `dist/` currently contains declaration files only; no `dist/styles/` tree.
- Because exports and `typesVersions` point at `src`, `dist` declarations are not the primary consumer resolution path.

Expected until migration: keep build green, keep `dist` present if published, do not claim dist as runtime export target. Any change that makes `dist` public requires migration plan and consumer verification.

## Risks

- **Bundler requirement:** source-first requires consumer bundler to handle TS/TSX/CSS from package. Non-bundler or constrained consumers may fail.
- **Contract ambiguity:** description/files include dist declarations, but exports/typesVersions resolve to src. Tooling may observe different signals.
- **Drift:** `dist` declarations can drift from `src` or from export map if build/checks not run.
- **Incomplete dist artifact:** declaration-only dist cannot replace source exports; missing JS/CSS makes dist-only publish unsafe.
- **Breaking migration:** moving exports to `dist` affects deep imports, type resolution, CSS paths, bundler assumptions, and package semantics.
- **Compat debt:** many explicit/compat aliases increase migration surface; removals need deprecation policy.

## Migration path to dist exports

Migrate only with explicit major/minor plan and consumer proof. No silent switch.

1. **Define artifact shape.** Decide JS format (ESM), declaration strategy, CSS asset copying, sourcemaps, and whether `src` remains published.
2. **Build real dist.** Emit JS + `.d.ts` (+ maps if chosen) and copy/export CSS/assets. Ensure `dist/styles/*`, `dataTable.css`, `editable.css`, manifest, and package metadata are present.
3. **Add export conditions.** Move subpath targets to `dist/*` with explicit `types`/`import`/`default` (or equivalent) conditions; keep compat aliases during window.
4. **Align types.** Point `typesVersions`/type conditions at `dist/*.d.ts` (or generated equivalent). Remove stale src type mapping only after verification.
5. **Consumer verification.** Test clean install, bundler consumers, TypeScript resolution, CSS imports, and deep/compat paths. Use consumer fixtures/matrix; add dist-specific fixture before flip.
6. **Deprecate source-path assumptions.** Document migration in changelog/releases/migration docs; keep temporary aliases where feasible; remove only on announced schedule.
7. **Gate in CI.** Add checks for export-dist consistency, file presence, type resolution, and no accidental src-only contract regressions.

## Verification

```bash
node scripts/check-ui-contract.mjs
node scripts/check-manifest.mjs
```

`check-ui-contract.mjs` validates required doc sections and checks `packages/ui/package.json` build/dist consistency signals.
