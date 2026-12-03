# Raw independent test-sensitivity review

Date: 2026-12-03. Role: test critic. Candidate: immutable `temporary-review/llm-infiltration-review-2`, identified by its `IDENTITY.json`; 43 recorded files independently SHA-256 checked, zero mismatches. In particular `src/model.mjs` is `eac9a62cd082fd191e4fb7b0f9e4484e10aad767703f049eea040f9c3d6a0c83` and `test/model.test.mjs` is `ccb1349c82f64602fdde1c4a7a45e52b4067b97d9df9967bb39cc21031915b19`.

This is a fresh-context independently sampled same-chat critic, not external institutional review. Candidate was read only. No other critics' reports or builder rationales were read. Mutants were standalone disposable model files under `temporary-review/contamination-test-mutations`; candidate fixtures/tests were unchanged. The findings below concern demonstrable test sensitivity gaps, not evidence that those seeded defects occur in candidate code.

## Baseline and reference design

Executed `npm test`: 10/10 pass; `npm run build:check`: simulator 411,736 bytes and letter 249,112 bytes current; `python3 tools/reference.py --check`: exact fixture current. Identity checked after these read-only operations.

Inspected model, all model tests, browser tests, build tool, independent Python generator, and review policy. The reference generator does not import JS or scientific packages. Fisher enumeration uses exact integer binomial weights and includes every feasible table for group sizes 1–6, plus four larger/rare asymmetric cases. Its <= weight ordering is the specified probability-ordering two-sided definition. Sampling uses rational multinomial integration of retained successes and counts, including all outcomes and missing groups. Source-only retention makes its conditional retained-response binomial formulation mathematically appropriate to the candidate contract. Total incoming group sizes remain fixed. Python rounding `int(N*share+.5)` and JS rounding agree for the positive control domain used here. Fixture serialization is checked, never rewritten by --check.

Limitations: every sampling scenario has N=12/share=.5; reference stores directional rejection and untestable probabilities, not p-distribution summaries or Monte Carlo intervals. The JS stochastic comparisons use 5000 reps, fixed seed 814, and `5*sqrt(p*(1-p)/reps)+.002` tolerance; these establish selected finite-sample behavior, not exactness of Monte Carlo output or broad calibration.

## Findings

### TEST-001 — P2, high confidence: p-distribution quantiles lack nonempty numerical or ordering checks

Evidence: replace `p:[.1,.5,.9].map(q=>quantile(item.ps,q))` with `p:[.1,.5,.9].map(q=>quantile(item.ps,1-q))`. All 10 tests pass. At DEFAULTS with N=20, reps=1000, share=.2, f=.4, baseline unscreened p summary is `[.060887512899896926,.5492260061919505,1]`; mutant produces `[1,.5492260061919505,.060887512899896926]`. This reverses the reported 10th/90th percentiles while leaving rejection rates intact. Current tests only exercise all-null p quantiles and equality/replay. Expected: tests should reject reversed quantiles and verify a deterministic known distribution/quantile interpolation, including exclusion of missing-group samples. Affected scope: p-distribution summaries/plot band regression protection.

### TEST-002 — P2, high confidence: simulation group-allocation control can be ignored undetected

Evidence: within simulatePoint replace `n0=Math.round(p.N*p.share), sizes=[n0,p.N-n0]` with `n0=Math.round(p.N*.5), sizes=[n0,p.N-n0]`. All 10 tests pass because sampling references and replay cases are balanced. For the same N=20/share=.2 example, screened positive rate changes from .12 to .16 and untestable from .013 to 0; incoming groups silently become 10/10 instead of 4/16. Expected: add at least one asymmetric allocation exact sampling reference, preferably one whose rounding is exercised; ensure fixed allocation is used by simulation as well as theoretical mixture. Affected scope: allocation control and attrition/rejection regression protection.

### TEST-003 — P2, high confidence: Wilson interval endpoints are untested

Evidence: replace `const half=z*Math.sqrt` with `const half=0*Math.sqrt`. All 10 tests pass; references compare only the center (`[1]`) of positive/negative arrays. For the same example, unscreened positive `[.07834523457904741,.095,.11475443979425223]` becomes `[.09654983718664982,.095,.09654983718664982]`, even excluding its own estimate. Expected: check independently calculated Wilson intervals for zero, intermediate and all-success counts, plus bounds/ordering; a tolerance-based center check does not establish interval correctness. Affected scope: uncertainty presentation regression protection.

## Mutation outcomes

Each command was `MODEL_UNDER_TEST=temporary-review/contamination-test-mutations/NAME.mjs node --test test/model.test.mjs` from candidate snapshot. Six separate one-replacement mutants were run against unchanged tests, not cumulative mutations.

| Mutant | Seeded defect | Exit / outcome |
|---|---|---|
| direction | Reverse observed rate-contrast sign | 1; killed by exact unconditional rejection comparison |
| denominator | Divide rejection counts by testable samples instead of all reps | 1; killed by unconditional comparison and all-rejected test |
| screen_source | Use external retention de instead of 1-de | 1; killed by unconditional, all-rejected and retain-everyone tests |
| p_quantile | Reverse 10th and 90th percentiles | 0; survived, TEST-001 |
| group_allocation | Ignore share and force equal incoming groups | 0; survived, TEST-002 |
| wilson_width | Collapse interval half-width to zero | 0; survived, TEST-003 |

## Coverage ledger

Executed: model baseline, generated-build freshness, exact-reference freshness, SHA-256 identity check, six numerical/semantic mutations, and baseline-versus-mutant output probes. Inspected: independent reference design, probability ordering, unconditional denominator, fixed group sizes, source-only screening, model boundaries, browser automation assertions, and detached bundling strategy.

Not attempted: actual browser execution or visual/accessibility inspection, UI mutations, hosted runtime, worker cancellation, security/privacy/licensing assurance, large-N external statistical library comparison, exhaustive RNG distribution testing, live publication or author acceptance. Browser code includes actual offline file opening, export/replay, keyboard, remote-request recording and four widths, but inspection is not execution. Other roles must supply their own evidence. No candidate defect was repaired by this critic. Green baseline tests are not blanket acceptance.

## Raw mutation test output

### direction

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (1.9955ms)
✔ Fisher invariances: swap groups or complement outcomes (0.20925ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.228625ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.143584ms)
✔ empty-retention and odds boundaries stay explicit (0.092292ms)
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (12.811791ms)
✔ all-rejected trials are excluded from p quantiles but included as non-rejections (1.286917ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (1.085416ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.217167ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.294625ms)
ℹ tests 10
ℹ suites 0
ℹ pass 9
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 156.675667

✖ failing tests:

test at test/model.test.mjs:43:1
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (12.811791ms)
  AssertionError [ERR_ASSERTION]: 0 differs from 0.04704382568455325
      at close (temporary-review/llm-infiltration-review-2/test/model.test.mjs:8:37)
      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-2/test/model.test.mjs:49:7)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: false,
    expected: true,
    operator: '==',
    diff: 'simple'
  }
```

### denominator

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (2.057708ms)
✔ Fisher invariances: swap groups or complement outcomes (0.330959ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.261333ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.163916ms)
✔ empty-retention and odds boundaries stay explicit (0.088042ms)
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (46.725125ms)
✖ all-rejected trials are excluded from p quantiles but included as non-rejections (0.921542ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (0.748042ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.325083ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.301209ms)
ℹ tests 10
ℹ suites 0
ℹ pass 8
ℹ fail 2
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 188.905084

✖ failing tests:

test at test/model.test.mjs:43:1
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (46.725125ms)
  AssertionError [ERR_ASSERTION]: NaN differs from 0
      at close (temporary-review/llm-infiltration-review-2/test/model.test.mjs:8:37)
      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-2/test/model.test.mjs:49:7)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: false,
    expected: true,
    operator: '==',
    diff: 'simple'
  }

test at test/model.test.mjs:53:1
✖ all-rejected trials are excluded from p quantiles but included as non-rejections (0.921542ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  NaN !== 0

      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-2/test/model.test.mjs:55:78)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: NaN,
    expected: 0,
    operator: 'strictEqual',
    diff: 'simple'
  }
```

### screen_source

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (2.047333ms)
✔ Fisher invariances: swap groups or complement outcomes (0.2295ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.284125ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.147833ms)
✔ empty-retention and odds boundaries stay explicit (0.098083ms)
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (11.835042ms)
✖ all-rejected trials are excluded from p quantiles but included as non-rejections (1.909875ms)
✖ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (1.718875ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.165334ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.270625ms)
ℹ tests 10
ℹ suites 0
ℹ pass 7
ℹ fail 3
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 153.637458

✖ failing tests:

test at test/model.test.mjs:43:1
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (11.835042ms)
  AssertionError [ERR_ASSERTION]: 0.0712 differs from 0.1170157958366968
      at close (temporary-review/llm-infiltration-review-2/test/model.test.mjs:8:37)
      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-2/test/model.test.mjs:49:7)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: false,
    code: 'ERR_ASSERTION',
    actual: false,
    expected: true,
    operator: '==',
    diff: 'simple'
  }

test at test/model.test.mjs:53:1
✖ all-rejected trials are excluded from p quantiles but included as non-rejections (1.909875ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

    [
  +   0.16190476190476163,
  +   0.5757575757575755,
  +   0.9999999999999996
  -   null,
  -   null,
  -   null
    ]

      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-2/test/model.test.mjs:55:10)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: [ 0.16190476190476163, 0.5757575757575755, 0.9999999999999996 ],
    expected: [ null, null, null ],
    operator: 'deepStrictEqual',
    diff: 'simple'
  }

test at test/model.test.mjs:57:1
✖ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (1.718875ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

    {
      negative: [
  +     0.0017674320641406505,
  +     0.01,
  +     0.054486196178705315
  -     3.469446951953614e-18,
  -     0,
  -     0.03699349820698568
      ],
      p: [
  +     0.06852822100500161,
  +     0.6052631578947409,
  +     1
  -     0.0255011655011655,
  -     0.3001998001998001,
  -     0.9999999999999993
      ],
      positive: [
  +     0.041093461484380624,
  +     0.08,
  +     0.14998107700948735
  -     0.10095288488804782,
  -     0.16,
  -     0.24420269389270244
      ],
      untestable: 0
    }

      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-2/test/model.test.mjs:60:32)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: { p: [ 0.06852822100500161, 0.6052631578947409, 1 ], positive: [ 0.041093461484380624, 0.08, 0.14998107700948735 ], negative: [ 0.0017674320641406505, 0.01, 0.054486196178705315 ], untestable: 0 },
    expected: { p: [ 0.0255011655011655, 0.3001998001998001, 0.9999999999999993 ], positive: [ 0.10095288488804782, 0.16, 0.24420269389270244 ], negative: [ 3.469446951953614e-18, 0, 0.03699349820698568 ], untestable: 0 },
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
```

### p_quantile

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (2.0655ms)
✔ Fisher invariances: swap groups or complement outcomes (0.218958ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.224833ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.126667ms)
✔ empty-retention and odds boundaries stay explicit (0.083917ms)
✔ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (56.182125ms)
✔ all-rejected trials are excluded from p quantiles but included as non-rejections (1.068042ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (0.720916ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.197417ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.4655ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 199.466542
```

### group_allocation

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (2.079625ms)
✔ Fisher invariances: swap groups or complement outcomes (0.220125ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.279333ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.159709ms)
✔ empty-retention and odds boundaries stay explicit (0.094417ms)
✔ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (55.33325ms)
✔ all-rejected trials are excluded from p quantiles but included as non-rejections (0.640542ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (0.7545ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.170584ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.294292ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 198.314458
```

### wilson_width

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (1.949167ms)
✔ Fisher invariances: swap groups or complement outcomes (0.220083ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.237959ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.14125ms)
✔ empty-retention and odds boundaries stay explicit (0.083917ms)
✔ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (53.458208ms)
✔ all-rejected trials are excluded from p quantiles but included as non-rejections (0.711917ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (0.632875ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.179791ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.29125ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 191.089208
```

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
