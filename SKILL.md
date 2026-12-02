---
name: jupiter-design-system-root
description: Root pointer for Jupiter Design System agent guidance. Use when working in belikh/design or any project consuming @belikh/jupiter-* packages; read the canonical package skill before writing UI, tokens, or platform outputs.
---

# Jupiter Design System - Root Skill

Canonical skill: [`packages/ui/skill/SKILL.md`](packages/ui/skill/SKILL.md). Read it before UI, CSS, tokens, charts, tables, forms, or component code.

## Key rules

- **Depend, do not copy.** Use `@belikh/jupiter-*` packages and generated release assets; never fork/copy design-system source into projects.
- **Tokens only.** Use `var(--jp-*)` and approved component APIs. No hex colours, pixel font sizes, ad hoc shadows/z-index/chrome values.
- **Find before inventing.** Check [`packages/ui/src/components.manifest.json`](packages/ui/src/components.manifest.json), then use/compose existing components. Reusable gap goes upstream.
- **Respect maturity.** `stable|beta|experimental|demo` in manifest; do not present demo/showcase code as stable package API.
- **Verify.** Run relevant lint/typecheck/tests/a11y checks and capture representative evidence.

## Where to read next

- Repo rules: [`AGENTS.md`](AGENTS.md)
- Quick start: [`START.md`](START.md)
- Consumption: [`docs/consuming.md`](docs/consuming.md)
- Components/recipes: [`docs/components.md`](docs/components.md), [`docs/recipes.md`](docs/recipes.md)
- Support/releases: [`docs/support.md`](docs/support.md), [`docs/releases.md`](docs/releases.md)
