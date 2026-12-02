# Plain HTML / CSS consumer fixture

## Status

**Runnable minimal skeleton.** Local in-repo file verification possible; not promoted to CI-verified external support claim.

## Purpose

Minimal static HTML/CSS fixture for direct token/CSS consumption outside React/build tooling, per `v2.md` §12.

## Local verification (in-repo, file paths)

From repo root, ensure token dist exists:

```bash
npm run build -w @belikh/jupiter-tokens
cd examples/consumers/plain-html
npm run check
```

`npm run check` verifies referenced local CSS files exist. Open `index.html` in a browser (or serve statically) to inspect rendering.

## External registry install (separate step)

For clean external verification, obtain `@belikh/jupiter-tokens` outside this monorepo via a supported path (public npm, GitHub Packages, or vendored tarball), then copy/reference CSS assets:

```bash
npm install @belikh/jupiter-tokens
# copy or reference node_modules/@belikh/jupiter-tokens/dist/jupiter-tokens.css
# copy or reference node_modules/@belikh/jupiter-tokens/dist/jupiter-components.css
```

Document which distribution paths are supported before claiming support.

## Setup contract

- **Provider setup**: none (no React).
- **CSS import order**: token CSS (`jupiter-tokens.css`), then component CSS if used (`jupiter-components.css`), then app CSS.
- **Font setup**: token CSS may reference fonts; verify font delivery for static/non-bundler path before support claim.
- **SSR/CSR guidance**: static HTML; no SSR/CSR framework boundary. Component behaviour requiring JS/React is out of scope.
- **Update command**: update package/tarball and replace copied CSS assets; for registry install `npm update @belikh/jupiter-tokens`.

## What to verify before promotion

- Token CSS obtainable through documented supported path.
- Static HTML renders with `--jp-*` variables resolved.
- CSS import order documented.
- Font setup documented and works.
- No bundler/React required for token-only consumption, if claimed.
- Simple automated check exists in CI.

## Gaps

- No clean external install/copy CI evidence.
- No documented supported non-bundler distribution contract beyond skeleton.
- No browser smoke test in CI.
- Component CSS outside React is not claimed as supported without evidence.
