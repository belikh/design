# Agent eval harness skeleton

Status: **skeleton**. No evaluation runs have been executed. Files here define scenarios and emit result templates only; they do not produce pass/fail evidence.

## Files

| File | Purpose |
| --- | --- |
| `scenarios.json` | S1-S8 scenario definitions: prompt, fixture shape, expected signals, rubric focus. |
| `../scripts/run-agent-eval.mjs` | Emits result template JSON. No execution, no fake pass. |
| `../scripts/check-agent-eval.mjs` | Validates doc + harness skeleton structure. |
| `../docs/agent-evaluation.md` | Human-readable scenarios, rubric, status. |

## Commands

```sh
# Validate agent-eval doc and harness skeleton
node scripts/check-agent-eval.mjs

# Emit result template for all scenarios (stdout JSON)
node scripts/run-agent-eval.mjs --pretty

# Emit template for one scenario
node scripts/run-agent-eval.mjs --scenario S1 --pretty

# Write template to file
node scripts/run-agent-eval.mjs --pretty --out eval/results.template.json
```

## Result template contract

Runner output is template-only:

- `executed: false`
- scenario `status: "not-run"`
- scenario `result: "pending"`
- `score: null`, category scores `null`
- evidence fields empty/null placeholders

Do not convert template output into pass/fail claims without real run evidence.

## Remaining gaps / next actions

- **Fixtures:** add seed workspaces/files per scenario under `eval/fixtures/S1..S8/` where prompt-only is insufficient.
- **Harness execution:** wire runner to a real agent/model harness; capture transcript, diff, commands, screenshots, test output.
- **Scoring:** implement rubric scoring from captured evidence; store reviewer/model/harness metadata.
- **Evidence storage:** define `eval/results/<date>-<model>/` artifact layout; link from `docs/agent-evaluation.md`.
- **CI:** add optional non-blocking artifact check only after deterministic runner exists; keep fake-pass guard.
