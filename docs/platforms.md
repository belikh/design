# Platform matrix

Jupiter generates outputs for multiple surfaces. Each output carries a verification level. Do not advertise a higher level than evidence supports.

## Verification levels

| Level | Meaning |
|---|---|
| generated | Output file produced by build |
| parsed | Output parsed/linted by tooling |
| compiled | Output compiled/built in CI |
| rendered in CI | Output rendered/smoke-tested in CI |
| tested on target hardware | Validated on real device/runtime |

## Current surfaces

| Surface | Package/path | Evidence | Status |
|---|---|---|---|
| Web CSS/tokens | `@belikh/jupiter-tokens` | generated + compiled in CI build | stable output path; consumer-matrix coverage still limited |
| React UI | `@belikh/jupiter-ui`, `apps/admin` | typecheck/tests/build; Playwright e2e in CI | automated signal present; not full browser/AT matrix |
| Graphics | `@belikh/jupiter-graphics` | build/check in CI workflows | generated assets checked; visual review still manual |
| Rust crate | `packages/rust` | fmt/clippy/test in CI | compiled/tested in CI; adapter runtime coverage varies |
| GTK/Qt/KDE outputs | token dist + linux-gui CI job | parsed/validated in CI | no rendered desktop smoke test claimed |
| LaTeX | `packages/latex` | compiled in CI | compiled; visual/layout review manual |
| ESPHome | `@belikh/jupiter-esphome` | tests/build in CI | no target-hardware CI claim |
| GitHub assets | `@belikh/jupiter-github` | generated/freshness checks in CI | generated/checked; visual review manual |
| Terminal/email/mobile | token dist outputs | generated in build | deeper rendering tests roadmap |

## Gaps

- No claim of target-hardware validation unless explicitly added.
- No claim of total accessibility compliance from automated checks.
- Component-level a11y status is tracked in `docs/accessibility.md` (generated from manifest); manual audits still required.
- Consumer/framework matrix and visual regression are roadmap items, not complete.

Update this matrix when platform evidence changes. `node scripts/check-a11y-matrix.mjs` checks this table exists and has required columns.
