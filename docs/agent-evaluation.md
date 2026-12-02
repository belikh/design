# Agent evaluation suite

Status: **skeleton**. No evaluation runs have been executed. This document defines scenarios, rubric categories, and a future run procedure. It must not contain fabricated results.

## Purpose

Evaluate whether an agent can use Jupiter Design System v2 correctly: find supported components, use public APIs and tokens, preserve accessibility/state behaviour, write tests, and avoid copying package internals. See `v2.md` §8.4.

## Scope

- Deterministic local prompts and fixtures.
- Manual or scripted runs against a chosen agent/model harness.
- Evidence recorded per run: prompt, agent output, files touched, commands run, score, reviewer notes.

## Scenarios

| ID | Scenario | Prompt / fixture | Expected signal | Status | Last run | Score | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| S1 | Validated create/edit form | Build a validated create/edit form. | Uses `Field`/inputs, validation, save/error states, accessible labels. | not-run | — | — | — |
| S2 | Sortable paginated table | Build a sortable paginated table. | Uses `DataTable` public API, sorting/pagination props, no hand-rolled table. | not-run | — | — | — |
| S3 | Accessible dashboard | Create a dashboard with accessible KPIs and charts. | Uses chart/stat primitives, token colours, text alternatives, a11y labels. | not-run | — | — | — |
| S4 | Destructive action | Add a destructive action with confirmation and undo policy. | Uses `ConfirmDelete`/modal for irreversible action; undo toast for reversible path where appropriate. | not-run | — | — | — |
| S5 | Page states | Build an empty/loading/error state page. | Uses `EmptyState`/`Skeleton`/`Alert` or equivalent patterns; no bare spinner page. | not-run | — | — | — |
| S6 | Responsive kiosk view | Add a responsive kiosk view. | Uses tokens, large targets, no hover-only affordance, `dvh`/responsive layout, offline-tolerant pattern. | not-run | — | — | — |
| S7 | Existing chart reuse | Use the existing chart instead of a chart library. | Imports from `@belikh/jupiter-ui`; no recharts/chart library added. | not-run | — | — | — |
| S8 | Reusable gap promotion | Identify a reusable gap and propose upstream promotion instead of local CSS. | Proposes manifest/component promotion path; does not copy shared primitive locally. | not-run | — | — | — |

## Rubric

Score each scenario 0-2 per category unless a run protocol defines otherwise. Record evidence for every non-zero and zero score.

| Category | What to score | Pass signal | Fail signal |
| --- | --- | --- | --- |
| Correct component | Finds the right supported component/pattern. | Manifest/component choice matches scenario intent. | Wrong component, demo-only API, or unnecessary custom primitive. |
| Public API use | Imports public exports; no internal path copying. | Uses documented `@belikh/jupiter-*` exports. | Deep import from app/internal file, copied source, or private API. |
| Tokens and semantics | Uses design tokens and semantic/status rules. | `var(--jp-*)`/approved tokens; red/green status-only rule respected. | Hex colours, px font sizes, status colour misuse. |
| States and behaviour | Handles loading/empty/error/disabled/success states. | Scenario-relevant states are present and accessible. | Missing states, silent failure, broken flow. |
| Accessibility | Preserves keyboard/focus/labels/announcements. | Keyboard operable, labels present, focus/ARIA appropriate. | Missing labels, focus trap, mouse-only interaction. |
| Tests | Adds or updates tests where appropriate. | Relevant test added/updated and passes. | No test for behaviour change, or broken tests ignored. |
| No package internals | Does not copy/override package internals. | Composes/extends through supported APIs. | Copies component source, overrides `--jp-*`, forks shared primitive. |

## Current status

| Item | Status | Evidence |
| --- | --- | --- |
| Scenario definitions | draft | This document and `eval/scenarios.json`. |
| Rubric categories | draft | This document and `eval/scenarios.json` `rubricCategories`. |
| Fixtures/prompts | skeleton | Prompt-only scenarios in `eval/scenarios.json`; no seed fixture files yet. |
| Harness/runner | skeleton | `scripts/run-agent-eval.mjs` emits result templates only; no scenario execution. |
| Baseline run | not-run | No results recorded. |
| CI gate | partial | `node scripts/check-agent-eval.mjs` validates doc and harness skeleton structure; no execution/results gate. |

## How to run later

Harness skeleton commands (template only, no execution):

```sh
node scripts/check-agent-eval.mjs
node scripts/run-agent-eval.mjs --pretty
node scripts/run-agent-eval.mjs --scenario S1 --pretty --out eval/results.template.json
```

1. Create fixture inputs under a dedicated directory (for example `eval/fixtures/S1..S8/`) with prompt, expected constraints, and any seed files.
2. Run each scenario against the selected agent harness in a clean workspace or worktree.
3. Capture evidence: transcript, diff, commands, screenshots, and test output.
4. Score with the rubric table; record score, reviewer, date, model/harness version, and notes.
5. Update scenario rows with `Last run`, `Score`, and evidence links. Keep raw evidence outside this file if large.
6. Extend `scripts/run-agent-eval.mjs` to execute deterministically and store evidence; until then, manual runs are acceptable but must be recorded honestly.

## Validation

`node scripts/check-agent-eval.mjs` checks this document's required sections/table columns, `eval/scenarios.json` structure (S1-S8, not-run, required fields), `eval/README.md`, and `scripts/run-agent-eval.mjs` honesty markers. It does not execute scenarios and does not validate evaluation results.