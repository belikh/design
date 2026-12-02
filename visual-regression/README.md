# Visual regression harness

Scaffold ji bo v2 §14. Baselinesên sexte tune. Hemû case niha `not-captured` in heta fixtures û reviewed baselines hebin.

## Çi heye

- `visual-regression/manifest.json`: matrixa case/variant. P0/P1 ji `docs/visual-regression.md`.
- `scripts/visual-regression-harness.mjs`: capture/compare/dry-run.
- `visual-regression/baselines/`: tenê baselinesên reviewed, bi mebest hatine commit kirin. `.gitkeep` tune; baseline tenê piştî review tê zêdekirin.
- `scripts/check-visual-regression.mjs`: doc + manifest + harness heye kontrol dike.

## Ferman

```bash
# doc + manifest + harness kontrol
node scripts/check-visual-regression.mjs

# manifest/harness status, bê capture
node scripts/visual-regression-harness.mjs --dry-run

# capture/compare (fixture server lazim)
node scripts/visual-regression-harness.mjs --url http://127.0.0.1:3000

# tenê caseyek
node scripts/visual-regression-harness.mjs --url http://127.0.0.1:3000 --case data-table

# baseline nû binivîse (tenê piştî review)
node scripts/visual-regression-harness.mjs --url http://127.0.0.1:3000 --update

# JSON report
node scripts/visual-regression-harness.mjs --dry-run --json
```

## Policy baseline

- **No fake baselines.** Baseline tenê dema fixture deterministic e, hat review kirin, û bi mebest hat commit kirin.
- **Status honest.** `not-captured` = tooling/manifest heye, screenshot/baseline tune. Ev fail nîne; "pass" jî nîne.
- **Determinism.** Time, locale, fonts, random seed/mock data, viewport, theme, density, reduced motion, network divê sabît bin.
- **Human review.** Her diff/baseline update PR review lazim e; sedem + before/after.
- **No silent CI update.** `--update` di CI de nayê xebitandin.
- **Scope label.** Her case `scope=package|demo`, `maturity=stable|beta|experimental|demo` heye.

## Layout baseline

```text
visual-regression/baselines/
  <case-id>/
    <variant-id>.png
    <variant-id>.json   # grid/hash metadata
```

`variant-id` ji viewport/theme/contrast/reducedMotion/zoom tê çêkirin.

## Gaps niha

- Fixtures ji bo P0/P1 cases hîn tune.
- Baselinesên reviewed tune.
- CI gate tune.
- High-contrast/forced-colours/zoom capture dikare bi browser capability ve girêdayî be; gap wek gap rapor bike.
- Admin `apps/admin/scripts/visual.mjs` demo route baseline ye; evidenceya package-release nîne.