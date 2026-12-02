# Eval fixtures

Status: **seed fixtures**. No evaluation runs executed. Fixtures are inputs only, not results.

## Layout

| Path | Purpose |
| --- | --- |
| `sample-app/` | Minimal Jupiter DS app stub. Shared base for scenarios needing workspace context. |
| `S1/`..`S8/` | Per-scenario fixture: `prompt.md`, `context.md`, `expected-checklist.md`, optional `seed/`. |

## Scenario map

| ID | Dir | Seed workspace |
| --- | --- | --- |
| S1 | `S1/` | uses `sample-app/`; prompt-only form task |
| S2 | `S2/` | uses `sample-app/`; prompt-only table task |
| S3 | `S3/` | uses `sample-app/`; prompt-only dashboard task |
| S4 | `S4/` | uses `sample-app/`; prompt-only destructive action task |
| S5 | `S5/` | uses `sample-app/`; prompt-only page states task |
| S6 | `S6/` | uses `sample-app/`; prompt-only kiosk task |
| S7 | `S7/` | `S7/seed/` contains existing page; agent must reuse existing chart |
| S8 | `S8/` | prompt-only gap/promotion task; no app stub required |

## Honesty

- Fixtures do not contain run transcripts, scores, pass/fail claims, or fabricated evidence.
- `sample-app/` is a minimal stub for evaluation setup; it is not a full installed/runnable workspace unless dependencies are installed in a real harness.
- Scenario prompts mirror `eval/scenarios.json` intent; expected checklists are review aids, not results.

## Use

1. Copy `sample-app/` (and scenario `seed/` overlay if present) into a clean workspace.
2. Give agent `prompt.md` + `context.md`.
3. Score with `docs/agent-evaluation.md` rubric and `expected-checklist.md`.
4. Record real evidence separately; do not write fake results back here.
