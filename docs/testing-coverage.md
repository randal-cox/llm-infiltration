# Code coverage

`node tools/coverage.mjs` runs the assertion-based numerical and chart-range tests with Node's built-in V8 coverage. It writes `test-results/coverage/core.json`, including source hashes, counts, percentages, the Node version, thresholds and explicitly unmeasured JavaScript files. The artifact uses project-relative paths and stays outside Git. No coverage dependency or simulator runtime dependency is added.

The measured denominator is **only** `src/model.mjs` and `src/chart-ranges.mjs`. It is not a percentage for the entire application. Browser execution of the UI, worker and figure exporter is separate evidence; this core report lists those files as unmeasured. Vendored dependencies, build tools, test code, CSS and HTML are excluded.

## Recorded core measurement

December 3, 2026; Node v26.13.1; 18 measured core tests passed. The complete suite now contains 112 tests (all passed with the browser comparison enabled; the default command skips that one opt-in check), including audience selection, Figures, the editor renderer, backend and portable package; those additional modules are not part of this coverage percentage. Re-run the command for current values after a relevant source or test change.

| Production module | V8 lines | V8 branches | V8 functions |
|---|---:|---:|---:|
| Numerical model | 129/129 (100%) | 105/105 (100%) | 18/18 (100%) |
| Chart ranges and labels | 31/31 (100%) | 39/40 (97.50%) | 5/5 (100%) |
| Combined measured core | 160/160 (100%) | 144/145 (99.31%) | 23/23 (100%) |

The runner enforces aggregate minimums of 95% lines, 95% functions and 90% branches. It also requires both named production modules to appear in the report, so missing instrumentation cannot silently produce an empty passing report. A negative check with a 100% branch minimum exited unsuccessfully as expected.

The new assertions cover signed/probability tick domains, degenerate windows and tiny probabilities, plus the requirement that evicting an oversized Fisher cache leaves seeded statistical results unchanged. The earlier statistical references and deliberate-fault checks remain the stronger evidence for numerical correctness; reaching a line is not an assertion about its result.

One V8 branch remains unexercised: the defensive fallback in the tick-step selection on `src/chart-ranges.mjs:25`. Supported chart windows select a step from the bounded list. No artificial unsupported input was added merely to force a 100% figure.

## Interpretation and runtime limits

Node's line accounting can count a one-line conditional as covered even when one alternative is unexercised, and its report includes source lines such as comments. The branch and assertion evidence matters more than the 100% line headline. Percentages and branch totals can differ between Node/V8 versions; the report records the executing version rather than treating one runtime's count as universal.

The project supports Node 22 and later. The flags used by this runner belong to the Node test runner; the initial local execution used Node 26. The installed local Homebrew Node 22 executable could not start because its dynamic-library dependency was missing. No system installation was changed. The Node 22 CI run is the authoritative compatibility check for that runtime.

This report does not claim screen-reader accessibility, physical touch-device coverage, or full Safari product compatibility. Those require their own executed checks and recorded limits.
