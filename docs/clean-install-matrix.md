# Clean install matrix

Status: evidence for clean external install proof (v2 P0/§22 #1, #11, #13 gap). Honest; no fake green.

## What this proves

- `@belikh/jupiter-tokens`, `@belikh/jupiter-graphics`, `@belikh/jupiter-ui` pack into tarballs.
- Clean temporary consumer projects install from those packed tarballs (not repo `file:` paths).
- React + Vite clean consumer installs and runs production `vite build`.
- Plain HTML / tokens clean consumer installs and passes a CSS/file reference check.

## What this does not prove

- Public npm/GitHub Packages registry install/auth.
- Next.js, Astro React island, Node/SSR import sanity, or Tailwind consumer builds.
- Font package external delivery.
- Full CI consumer matrix integration.
- Update/migration path across versions.
- Every `@belikh/jupiter-ui` export boundary in external bundlers.

## Command

```bash
node scripts/check-clean-install-matrix.mjs
# optional JSON report:
node scripts/check-clean-install-matrix.mjs --report /tmp/clean-install-matrix.json
```

Script: `scripts/check-clean-install-matrix.mjs`.

## Latest recorded run

- Date: 2026-12-02
- Result: PASS (3/3 packages packed, 2/2 consumers passed)
- Temp workspace: created by script and removed unless `--keep`

| Package | Tarball | Result |
|---|---|---|
| `@belikh/jupiter-tokens` | `belikh-jupiter-tokens-1.10.4.tgz` | pass |
| `@belikh/jupiter-graphics` | `belikh-jupiter-graphics-1.10.4.tgz` | pass |
| `@belikh/jupiter-ui` | `belikh-jupiter-ui-1.10.4.tgz` | pass |

| Consumer | Install | Build/Check | Result |
|---|---|---|---|
| `react-vite-clean` | `npm install --no-audit --no-fund` (added 31 packages) | `npm run build` (`vite build`, 48 modules, built 1.27s) | pass |
| `plain-html-clean` | `npm install --no-audit --no-fund` (added 1 package) | `npm run check` (CSS refs/files present) | pass |

## Consumer shapes

### React + Vite (clean temp project)

- Deps: packed tarballs for tokens, graphics, ui; React 19.2.8, react-dom 19.2.8, react-router-dom 7.18.4.
- Dev deps: Vite 8.1.5, @vitejs/plugin-react 6.0.4, TypeScript 7.0.2.
- Imports: `@belikh/jupiter-tokens/tokens.css`, `@belikh/jupiter-tokens/components.css`, `@belikh/jupiter-ui/store`, `@belikh/jupiter-ui/kit`, `@belikh/jupiter-ui/DataTable`.
- Build: `vite build`.

### Plain HTML / tokens (clean temp project)

- Dep: packed tarball for `@belikh/jupiter-tokens`.
- Static files reference `node_modules/@belikh/jupiter-tokens/dist/jupiter-tokens.css` and `jupiter-components.css`.
- Check: verifies referenced files exist.

## Gaps / next steps

- Add this script to CI consumer-matrix job when network/install policy allows.
- Add Next.js client and Astro clean tarball installs.
- Add Node/SSR import sanity from packed tarballs.
- Add registry-install and auth path checks (GitHub Packages/public npm) as separate evidence.
- Consider fonts package in clean install matrix.
- Record results as machine artifact in CI (JSON upload) for traceability.
