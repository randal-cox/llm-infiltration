# Independent test-sensitivity recheck

Date: 2026-12-03. Role: independent test critic re-assaying its own raw findings; no implementation performed. Artifact: immutable `temporary-review/llm-infiltration-review-3`, 51 files checked against IDENTITY.json with zero SHA-256 mismatches. Model SHA-256 `48756f3ffc507bd1152eba050ab514e360d4da70fcd2e0fae749c62d409ceedc`; test SHA-256 `33d5795b92aee9886ecd22c916932a41ba4ec5e59c5143440a870ceea28af759`.

Earlier raw report remains preserved in `test-sensitivity.md`. This report closes only the three bounded test-sensitivity findings, not all scientific/software acceptance.

## Executed baseline

- `npm test`: 12/12 pass.
- `npm run build:check`: simulator.html 417,972 bytes and letter.html 251,280 bytes current.
- `python3 tools/reference.py --check`: exact fixture current.
- Six independent mutations from the original re-assay regenerated using candidate-3 model, in disposable `temporary-review/contamination-test-mutations-recheck` files, each run with unchanged candidate tests using MODEL_UNDER_TEST. All six now exit 1.

Model comparison to reviewed candidate-2 shows only explicit Wilson 0-success lower endpoint and all-success upper endpoint handling changed. Fisher, sampling, mixture and quantile implementation are unchanged, so the previous independent reference-design inspection remains applicable. Reference generator only adds unequal-allocation and small-group-attrition sampling scenarios; it retains exact integer/Fraction integration. N=13/share=1/3 exercises rounded 4/9 allocation; N=15/share=.2 exercises 3/12 allocation with substantial missing-group risk.

## Finding closure

| Finding | Disposition | Observed independent evidence |
|---|---|---|
| TEST-001 | Closed for reported gap | Original reversed-percentile mutation now fails `p-value quantiles preserve ordered sampling bounds and known interpolation`. Test covers empty arrays, fixed interpolation (.3 median and .03 tenth percentile), nonempty simulated ordering and bounds under unequal allocation and low retention. |
| TEST-002 | Closed for reported gap | Original hardcoded 50/50 allocation mutation now fails exact unconditional small-sample comparison. Two asymmetric reference cases are independently regenerated/current. |
| TEST-003 | Closed for reported gap | Original zero-half-width mutation now fails `Wilson uncertainty agrees with fixed reference endpoints and narrows with sample count`. Endpoint references cover 0/100, 50/100, 100/100, ordering and width reduction. Independent Python standard-library NormalDist(.975) calculation agrees with these constants to floating-point precision; exact boundary clipping in the candidate prevents estimate-excluding rounding at zero/all successes. |

Additional preserved mutations still detected: reversed contrast direction (unconditional comparison), testable-only rejection denominator (unconditional comparison and all-rejected behavior), inverted external-screen retention (unconditional comparison, all-rejected behavior and retain-everyone parity). No previously killed mutation regressed.

## Limits and remaining coverage

This closes the exact demonstrated blind spots. It does not prove all conceivable numerical defects detectable. Nonempty simulated p quantiles have ordering assertions rather than a full independent exact-distribution oracle; an ordered but numerically biased p-distribution summary might still evade these checks. This is a limit, not a new acceptance prerequisite or evidence of a present defect. The model's unchanged quantile implementation and direct interpolation tests give bounded evidence relevant to TEST-001.

No browser/visual/accessibility, worker/UI mutation, network/privacy/licensing, live publication or scientific author acceptance was performed in this recheck. All mutations were syntactically valid, failed assertions as expected, and left the read-only candidate unchanged. Green tests and killed mutants are bounded evidence, not blanket acceptance.

## Raw mutation output

### direction

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (1.955833ms)
✔ Fisher invariances: swap groups or complement outcomes (0.21525ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.245375ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.133416ms)
✔ empty-retention and odds boundaries stay explicit (0.10025ms)
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (12.388167ms)
✔ all-rejected trials are excluded from p quantiles but included as non-rejections (1.298958ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (1.062459ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.183958ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.27875ms)
✔ p-value quantiles preserve ordered sampling bounds and known interpolation (6.438167ms)
✔ Wilson uncertainty agrees with fixed reference endpoints and narrows with sample count (0.126084ms)
ℹ tests 12
ℹ suites 0
ℹ pass 11
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 155.752958

✖ failing tests:

test at test/model.test.mjs:43:1
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (12.388167ms)
  AssertionError [ERR_ASSERTION]: 0 differs from 0.04704382568455325
      at close (temporary-review/llm-infiltration-review-3/test/model.test.mjs:8:37)
      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-3/test/model.test.mjs:49:7)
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
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (1.697291ms)
✔ Fisher invariances: swap groups or complement outcomes (0.215416ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.228042ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.123833ms)
✔ empty-retention and odds boundaries stay explicit (0.083833ms)
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (43.823583ms)
✖ all-rejected trials are excluded from p quantiles but included as non-rejections (0.803167ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (0.677292ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.159083ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.285459ms)
✔ p-value quantiles preserve ordered sampling bounds and known interpolation (6.728167ms)
✔ Wilson uncertainty agrees with fixed reference endpoints and narrows with sample count (0.118041ms)
ℹ tests 12
ℹ suites 0
ℹ pass 10
ℹ fail 2
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 184.616833

✖ failing tests:

test at test/model.test.mjs:43:1
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (43.823583ms)
  AssertionError [ERR_ASSERTION]: NaN differs from 0
      at close (temporary-review/llm-infiltration-review-3/test/model.test.mjs:8:37)
      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-3/test/model.test.mjs:49:7)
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
✖ all-rejected trials are excluded from p quantiles but included as non-rejections (0.803167ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

  NaN !== 0

      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-3/test/model.test.mjs:55:78)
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
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (1.77775ms)
✔ Fisher invariances: swap groups or complement outcomes (0.210958ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.239166ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.141458ms)
✔ empty-retention and odds boundaries stay explicit (0.087708ms)
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (11.044208ms)
✖ all-rejected trials are excluded from p quantiles but included as non-rejections (1.5965ms)
✖ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (1.578541ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.182875ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.281667ms)
✔ p-value quantiles preserve ordered sampling bounds and known interpolation (6.948334ms)
✔ Wilson uncertainty agrees with fixed reference endpoints and narrows with sample count (0.127959ms)
ℹ tests 12
ℹ suites 0
ℹ pass 9
ℹ fail 3
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 155.362959

✖ failing tests:

test at test/model.test.mjs:43:1
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (11.044208ms)
  AssertionError [ERR_ASSERTION]: 0.0712 differs from 0.1170157958366968
      at close (temporary-review/llm-infiltration-review-3/test/model.test.mjs:8:37)
      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-3/test/model.test.mjs:49:7)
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
✖ all-rejected trials are excluded from p quantiles but included as non-rejections (1.5965ms)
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

      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-3/test/model.test.mjs:55:10)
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
✖ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (1.578541ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected

    {
      negative: [
  +     0.0017674320641406505,
  +     0.01,
  +     0.054486196178705315
  -     0,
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

      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-3/test/model.test.mjs:60:32)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: { p: [ 0.06852822100500161, 0.6052631578947409, 1 ], positive: [ 0.041093461484380624, 0.08, 0.14998107700948735 ], negative: [ 0.0017674320641406505, 0.01, 0.054486196178705315 ], untestable: 0 },
    expected: { p: [ 0.0255011655011655, 0.3001998001998001, 0.9999999999999993 ], positive: [ 0.10095288488804782, 0.16, 0.24420269389270244 ], negative: [ 0, 0, 0.03699349820698568 ], untestable: 0 },
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
```

### p_quantile

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (1.873625ms)
✔ Fisher invariances: swap groups or complement outcomes (0.209417ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.235875ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.130125ms)
✔ empty-retention and odds boundaries stay explicit (0.087917ms)
✔ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (70.4455ms)
✔ all-rejected trials are excluded from p quantiles but included as non-rejections (0.861625ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (0.988708ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.202375ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.287417ms)
✖ p-value quantiles preserve ordered sampling bounds and known interpolation (6.503792ms)
✔ Wilson uncertainty agrees with fixed reference endpoints and narrows with sample count (0.090042ms)
ℹ tests 12
ℹ suites 0
ℹ pass 11
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 214.189791

✖ failing tests:

test at test/model.test.mjs:75:1
✖ p-value quantiles preserve ordered sampling bounds and known interpolation (6.503792ms)
  AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value:

    assert.ok(lo!==null&&0<=lo&&lo<=mid&&mid<=hi&&hi<=1)

      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-3/test/model.test.mjs:82:14)
      at Test.runInAsyncScope (node:async_hooks:226:14)
      at Test.run (node:internal/test_runner/test:1402:25)
      at Test.processPendingSubtests (node:internal/test_runner/test:974:18)
      at Test.postRun (node:internal/test_runner/test:1542:19)
      at Test.run (node:internal/test_runner/test:1467:12)
      at async Test.processPendingSubtests (node:internal/test_runner/test:974:7) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: false,
    expected: true,
    operator: '==',
    diff: 'simple'
  }
```

### group_allocation

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (1.967541ms)
✔ Fisher invariances: swap groups or complement outcomes (0.259833ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.239084ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.13525ms)
✔ empty-retention and odds boundaries stay explicit (0.090042ms)
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (63.06125ms)
✔ all-rejected trials are excluded from p quantiles but included as non-rejections (0.834417ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (0.749792ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.202542ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.331542ms)
✔ p-value quantiles preserve ordered sampling bounds and known interpolation (6.712417ms)
✔ Wilson uncertainty agrees with fixed reference endpoints and narrows with sample count (0.0895ms)
ℹ tests 12
ℹ suites 0
ℹ pass 11
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 204.261958

✖ failing tests:

test at test/model.test.mjs:43:1
✖ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (63.06125ms)
  AssertionError [ERR_ASSERTION]: 0.3086 differs from 0.19976510866303257
      at close (temporary-review/llm-infiltration-review-3/test/model.test.mjs:8:37)
      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-3/test/model.test.mjs:49:7)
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

### wilson_width

```text
✔ Fisher agrees with independent exact integer enumeration, including asymmetric and rare tables (1.987541ms)
✔ Fisher invariances: swap groups or complement outcomes (0.273834ms)
✔ absent groups are untestable; constant outcomes with two groups have p=1 (0.238041ms)
✔ closed-form purity, sample retention, attenuation, cancellation, and preserved contrast (0.135292ms)
✔ empty-retention and odds boundaries stay explicit (0.089084ms)
✔ Monte Carlo matches exact unconditional small-sample rejection/attrition probabilities (72.64025ms)
✔ all-rejected trials are excluded from p quantiles but included as non-rejections (0.885334ms)
✔ seeded calculations replay exactly; no-screen analysis matches screened analysis when detector retains everyone (0.952041ms)
✔ validation rejects nonfinite, impossible group allocation, and invalid sample controls (0.184334ms)
✔ imported controls normalize onto one grid and accept only numeric named fields (0.277667ms)
✔ p-value quantiles preserve ordered sampling bounds and known interpolation (6.705875ms)
✖ Wilson uncertainty agrees with fixed reference endpoints and narrows with sample count (0.523666ms)
ℹ tests 12
ℹ suites 0
ℹ pass 11
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 219.314333

✖ failing tests:

test at test/model.test.mjs:86:1
✖ Wilson uncertainty agrees with fixed reference endpoints and narrows with sample count (0.523666ms)
  AssertionError [ERR_ASSERTION]: 0.01849674910349284 differs from 0.03699349820698568
      at close (temporary-review/llm-infiltration-review-3/test/model.test.mjs:8:37)
      at TestContext.<anonymous> (temporary-review/llm-infiltration-review-3/test/model.test.mjs:88:55)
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

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
