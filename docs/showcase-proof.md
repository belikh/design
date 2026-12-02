# Showcase separation / tarball install proof

**Date:** 2026-12-02  
**Scope:** Close showcase separation/install proof gap (`docs/showcase-separation.md`, `docs/showcase-external.md`)  
**Repos:** `/home/io/Projects/design-showcase` (canonical external showcase), `/home/io/Projects/design/jupiter-ds` (design system)

## Outcome

**Partial pass.** A tarball-based install mode was added to `design-showcase`, tarballs were packed from the local `jupiter-ds` checkout, dependencies were rewired to `file:./vendor/design-system/*.tgz`, and `vite build` succeeded against the packed packages. This proves the showcase can consume packed design-system artefacts, but it does **not** prove install from released/published registry artefacts.

## Changes made

### design-showcase

- Added `scripts/install-design-tarballs.mjs`: packs design-system packages via `jupiter-ds/scripts/pack-design-packages.mjs --include-fonts`, rewires `@belikh/jupiter-{tokens,graphics,ui,fonts}` dependencies to local tarballs, runs `npm install`, optional `--build`, optional `--restore-local`.
- Added npm scripts: `install:tarballs`, `install:local-design`, `build:tarballs`.
- Updated `.gitignore` to ignore `vendor/design-system` and `*.tgz`.
- Updated `README.md` with tarball install mode instructions.
- Fixed `src/App.tsx` import: `StatTile` is exported by `@belikh/jupiter-ui/Charts.tsx`, not `@belikh/jupiter-ui/kit.tsx`. The previous import failed during the tarball build.
- Updated `@vitejs/plugin-react` from `^4.4.0` to `^6.3.1` to resolve a peer dependency conflict with `vite@^8.0.0` encountered during tarball install.

### design-system

- Added this proof document: `docs/showcase-proof.md`.

## Commands run and real results

### 1. Tarball pack/install/build attempt

Command (from `/home/io/Projects/design-showcase`):

```bash
npm run build:tarballs -- --ds ../design/jupiter-ds
```

Observed result: tarball packing and dependency rewiring succeeded; `npm install` failed with an ERESOLVE peer dependency conflict.

Key output:

```text
$ node scripts/pack-design-packages.mjs --out "/home/io/Projects/design-showcase/vendor/design-system" --include-fonts
belikh-jupiter-tokens-1.10.4.tgz
belikh-jupiter-graphics-1.10.4.tgz
belikh-jupiter-ui-1.10.4.tgz
belikh-jupiter-esphome-1.10.4.tgz
belikh-jupiter-github-1.10.4.tgz
belikh-jupiter-fonts-1.10.4.tgz
Packed 6 packages into /home/io/Projects/design-showcase/vendor/design-system
Updated package.json dependencies to tarballs:
  @belikh/jupiter-tokens -> file:./vendor/design-system/belikh-jupiter-tokens-1.10.4.tgz
  @belikh/jupiter-graphics -> file:./vendor/design-system/belikh-jupiter-graphics-1.10.4.tgz
  @belikh/jupiter-ui -> file:./vendor/design-system/belikh-jupiter-ui-1.10.4.tgz
  @belikh/jupiter-fonts -> file:./vendor/design-system/belikh-jupiter-fonts-1.10.4.tgz
$ npm install
npm error ERESOLVE unable to resolve dependency tree
npm error Found: vite@8.4.1
npm error Could not resolve dependency:
npm error peer vite@"^4.2.0 || ^5.0.0 || ^6.0.0 || ^7.0.0" from @vitejs/plugin-react@4.7.0
```

### 2. Dependency fix and install

Change: `@vitejs/plugin-react` `^4.4.0` -> `^6.3.1` (latest at time of check; peer includes `vite@^8.0.0`).

Command:

```bash
npm install
```

Observed result: install succeeded.

Key output:

```text
added 31 packages, and audited 32 packages in 10s
found 0 vulnerabilities
npm warn install-scripts 1 package had install scripts blocked because they are not covered by allowScripts:
npm warn install-scripts   @belikh/jupiter-tokens@1.10.4 (prepare: npm run build)
```

Note: the tarball already contains `dist`, so the blocked prepare script did not prevent the build.

### 3. Build attempt against tarballs (failed, real API mismatch)

Command:

```bash
npm run build
```

Observed result: build failed because `StatTile` was imported from `@belikh/jupiter-ui/kit.tsx`.

Key output:

```text
[MISSING_EXPORT] "StatTile" is not exported by "node_modules/@belikh/jupiter-ui/src/kit.tsx".
   ╭─[ src/App.tsx:1:29 ]
   │
 1 │ import { Panel, PageHeader, StatTile, Btn, Badge, Alert } from "@belikh/jupiter-ui/kit.tsx";
   │                             ────┬───  
   │                                 ╰───── Missing export
```

### 4. Showcase import fix and successful build

Change: import `StatTile` from `@belikh/jupiter-ui/Charts.tsx`.

Command:

```bash
npm run build
```

Observed result: build succeeded.

Key output:

```text
vite v8.4.1 building client environment for production...
✓ 42 modules transformed.
dist/index.html                                     0.40 kB │ gzip:   0.27 kB
dist/assets/index-CaT0oF8C.css                    132.43 kB │ gzip:  16.41 kB
dist/assets/index-BwvxZ38V.js                     561.05 kB │ gzip: 187.30 kB
✓ built in 239ms
```

### 5. Design-system separation check

Command (from `/home/io/Projects/design/jupiter-ds`):

```bash
node scripts/check-showcase-separation.mjs
```

Observed result: pass.

```text
Note: in-repo showcase present: apps/admin
Note: minimal in-repo consumer fixture present: examples/consumer
Showcase separation check ok.
```

### 6. GitHub Packages registry install/build proof (2026-12-02)

Environment: temp copy of `design-showcase`, auth via `gh auth token` as `NODE_AUTH_TOKEN` for `npm.pkg.github.com`.

Dependencies tested:

- `@belikh/jupiter-tokens@1.10.4`
- `@belikh/jupiter-ui@1.10.4`
- `@belikh/jupiter-graphics@1.10.4`
- `@belikh/jupiter-fonts@1.2.3` (current published fonts version; differs from 1.10.4 package line)

Commands:

```bash
# .npmrc with @belikh registry + gh token
npm install --ignore-scripts
npm run build
```

Observed result: install and build succeeded.

Key output:

```text
added 31 packages, and audited 32 packages in 5s
found 0 vulnerabilities
...
✓ built in 256ms
```

## What this proves

- `design-showcase` has a repeatable tarball install mode/script.
- Packed tarballs from the local `jupiter-ds` checkout can be installed by the external showcase.
- The showcase builds successfully when consuming those packed tarballs, after fixing showcase-side compatibility issues.
- The showcase also installs and builds from real GitHub Packages registry versions (`@belikh/jupiter-tokens/ui/graphics@1.10.4`, `@belikh/jupiter-fonts@1.2.3`) in a clean temp directory.
- Proof is honest: registry install was done in a clean temp dir with GitHub Packages auth; no clean external CI workflow proof yet.

## Remaining gaps

- **No clean external CI proof.** No evidence here of showcase CI installing released artefacts in a clean environment on CI infra.
- **Public API boundary still wide.** Showcase imports include deep/source-style subpaths (`.tsx` paths); external consumers should prefer stable documented subpaths.
- **`apps/admin` still in-repo.** v2 §22 criterion 10 is not fully satisfied; showcase separation/migration remains incomplete.
- **Transient install warnings.** `@belikh/jupiter-tokens` prepare script was blocked by npm install-scripts policy during tarball install; harmless here because dist shipped in tarball, but worth tracking for consumer ergonomics.
- **Showcase package-lock not established as policy artefact.** Tarball proof was executed transiently; lockfile/reproducible install policy for the external showcase remains a separate decision.
