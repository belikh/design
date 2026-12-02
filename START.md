# Start

Fastest supported route to a working Jupiter Design System app.

## What this repository is

`belikh/design` is the Jupiter Design System source repository. It contains:

- `packages/tokens` - canonical design tokens and generated outputs.
- `packages/ui` - React UI primitives/patterns (`@belikh/jupiter-ui`).
- `packages/graphics` - icons, spots, logo assets.
- `packages/fonts` - SGI font packaging.
- Platform/output packages - `packages/rust`, `packages/esphome`, `packages/latex`, `packages/github`, etc.
- `apps/admin` - design-system site and admin template/demo app in this repo.
- `examples/consumer` - minimal package consumer fixture.

Read [`README.rst`](README.rst) for product positioning and [`docs/support.md`](docs/support.md) for support/licensing/maturity expectations.

## Use in a new project

From a `belikh/design` checkout:

```bash
node scripts/setup-registry.mjs
export NODE_AUTH_TOKEN=$(gh auth token)   # needs read:packages
node scripts/new-project.mjs ../my-project
cd ../my-project
npm install
npm run dev
```

Update an existing consumer project:

```bash
npm run update:design
```

Offline/vendored install:

```bash
npm run build:packages
node scripts/pack-design-packages.mjs --out ./vendor/design-system --include-fonts
node scripts/new-project.mjs ../my-project --vendor ./vendor/design-system
```

For full consumption details, see [`docs/consuming.md`](docs/consuming.md).

## Develop in this repository

```bash
npm install
npm run dev        # builds packages, runs apps/admin on :3000
npm run build
npm run lint
npm run typecheck
npm test
```

Useful checks:

```bash
npm run check:skill
npm run check:manifest
npm run check:consumer
```

## Where docs and agent guidance live

- Repository agent rules: [`AGENTS.md`](AGENTS.md)
- Root skill pointer: [`SKILL.md`](SKILL.md)
- Package agent skill (canonical): [`packages/ui/skill/SKILL.md`](packages/ui/skill/SKILL.md)
- Component manifest: [`packages/ui/src/components.manifest.json`](packages/ui/src/components.manifest.json)
- Documentation index: [`docs/`](docs/)

Key docs: [`docs/consuming.md`](docs/consuming.md), [`docs/components.md`](docs/components.md), [`docs/tokens.md`](docs/tokens.md), [`docs/recipes.md`](docs/recipes.md), [`docs/accessibility.md`](docs/accessibility.md), [`docs/releases.md`](docs/releases.md), [`docs/contributing.md`](docs/contributing.md).
