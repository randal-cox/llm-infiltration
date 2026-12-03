# Independent statistical adversary — discovery run 1

Reviewed immutable snapshot `temporary-review/llm-infiltration-review-1`. All files listed in `IDENTITY.json` matched their SHA-256 hashes before review. No candidate source files were edited. No other critic reports were read. This report concerns statistical implementation and mathematical interpretation; it is not a release approval.

## Findings

### STAT-001 — A valid off-grid infiltration setting mixes different populations in the selected-results table

- Severity: **P2 / medium**. Confidence: **high**, reproduced directly from the implementation.
- Locations: `src/model.mjs:5-6` accepts every finite `f` in [0,1]; `src/ui.js:6-7` loads and validates saved/hash settings; `src/ui.js:73` rounds selected `f` to an existing simulated point; `src/ui.js:75-76` combines population quantities calculated at the original `f` with simulation summaries at that rounded point. Related wording: `src/simulator.template.html:36` says the selected level updates the table.
- Reproduction: load valid saved/hash settings equivalent to `{...DEFAULTS, f:0.99, de:1, db:0.95, N:2000, reps:5000}`. This is accepted by `validate`. The selection title is 99.0% incoming infiltration. The population calculation is at f=.99: retained contamination 0%, expected retained records 19.0, human contrast +43 percentage points. But `Math.round(.99*50)` selects index 50, whose worker simulation is at f=1. Under that simulation perfect sensitivity excludes every incoming record, producing no median p-value, zero directional rejections, and 100% untestable samples.
- Independent comparison: simulation at the labeled f=.99, using the candidate's seed 1992, gives screened p-value quantiles `[0.004662004662004666, 0.1007889169653878, 0.6424148606811171]`, positive significant frequency .3808, and untestable frequency .0004 over 5,000 trials. Independent probability of an absent retained group is `2*(1-.0095)^1000-(1-.0095)^2000 = .00014305213296933968`; 100% untestable is therefore a population mismatch, not Monte Carlo error.
- Expected behavior: the selected table must describe one infiltration level consistently. Either calculate a simulation at the exact selected f, or explicitly constrain/normalize selected f to the 51-point grid before using it anywhere, including imported settings, labels, markers, population calculations, and exports. Merely relying on the slider's `.02` step does not cover accepted saved/hash input.
- Scope: the normal slider produces grid-aligned values, so ordinary dragging does not trigger this example. The accepted settings format does.

## Attempted falsification and evidence without findings

1. **Independent exact Fisher reference:** generated 52,900 tables with n0,n1 each 1–20 and every possible binary success count. Python integer combinations calculated exact probability-ordering numerators, compared integers to decide inclusion, then used `fractions.Fraction` for the final probability. Candidate Fisher results had zero absolute discrepancies over 1e-10; maximum absolute discrepancy was 2.4424906541753444e-14. This checks probability ordering, symmetric ties, and constant-response tables independently of candidate log-factorial calculations. It does not prove numerical accuracy for all N up to 2,000.
2. **Independent finite-sample enumeration:** built per-group retained-success/retained-failure/deleted count distributions by dynamic programming, then combined group distributions and used the independently computed Fisher reference. Compared exact directional rejection and empty-group probabilities with 5,000 candidate trials for four cases, both analyses each:
   - N20, f=.4, human .9/.1, exogenous .1/.9, de=.5, db=.8: exact screened positive rejection .134652897919237; simulated .1378.
   - N12, split 4/8, f=.8, human .5/.5, exogenous .95/.05, de=.9, db=.2: exact screened untestable probability .7436587289838485; simulated .7446. This checks that empty comparisons count in rejection denominators.
   - N20, f=0, human .5/.5, db=1: exact positive and negative rejection each .006389617919921875; candidate .0066 and .007. Screened and unscreened outputs were identical when every record is retained.
   - N20, f=1, exogenous 0/1, de=1: unscreened negative rejection 1, screened untestable probability 1, both reproduced exactly.
   All nondegenerate discrepancies in these bounded checks were below one binomial Monte Carlo standard error. The first enumeration produced a negligible ~5.7e-160 empty probability where the mathematical value is zero due to floating-point category-sum rounding in the independent script; this was not treated as a candidate defect.
3. **Population arithmetic:** at default rates and f=.5, screened k=.575, c=.17391304347826084, contrast .3552173913043478, and expected retained total 116.15. These support the rounded numerical claims in `src/letter.template.html:15`. At f=0, retained c=0 and contrast .43; at f=1 under default detector settings, retained c=1 and contrast zero. Unscreened equal exogenous rates give .215 at f=.5, and reversed .17/.60 rates cancel the .43 human contrast at f=.5, as stated in letter line 14.
4. **Empty and deterministic cases:** examined de=1/db=0, deterministic opposing group responses, and all-zero outcomes. The implementation returns null p-quantiles for no testable comparisons, treats empty trials as no rejection, produces p=1 for constant responses with both groups present, and does not infer a human effect merely from a mixture effect. The theoretical mixture helper returns null population quantities when k=0.
5. **Simulation structure:** read the worker and model record-generation logic. Source is Bernoulli(f) independently in each fixed incoming group; response and retention are conditionally source-specific; screened and unscreened analyses share incoming samples; resetting the seed at each grid point implements the disclosed common random numbers. The cross-f correlation is compatible with the displayed per-point Monte Carlo intervals; these intervals are not simultaneous bands.
6. **Scientific language:** read all model disclosure and letter mathematical/scientific claims. They distinguish source provenance, mixture contrast, human contrast, sample-size loss, sampling percentiles, and Monte Carlo error. The letter acknowledges contamination-modeling and related simulator precedent and does not claim novelty or calibrate present-day LLM prevalence. No additional statistical blocker was found in those passages. Formulae involving c or q require k>0; the code handles the excluded k=0 case, although adding that mathematical domain explicitly would improve the prose.

## Not attempted / limits

- Did not independently verify the original papers, source-specific empirical rates, DOI metadata, or whether each citation faithfully summarizes its source. Scientific literature accuracy requires source inspection and belongs in a separate evidence review.
- Did not execute an actual browser navigation for STAT-001; it follows directly from accepted settings and table-selection expressions and was reproduced with those exact expressions plus candidate simulations. Native range-control sanitization can also make its displayed slider value differ from the stored off-grid parameter; that does not correct `params.f` or the table.
- Did not exhaustively test Fisher numerical tails at N2,000, validate the random generator statistically, prove Wilson coverage, or assess simultaneous/multiple-comparison inference. Standard Wilson intervals are approximate nominal per-point Monte Carlo intervals.
- Did not audit rendering, standalone resource packaging, accessibility, export integrity beyond the mismatched selected parameter, performance, or publication readiness.
- Temporary reproduction artifacts: `temporary-review/stat-reference.py`, `temporary-review/stat-fisher-reference.json`, `temporary-review/stat-mc-check.mjs`. These are independent review scripts, not changes to the candidate.

## Overall statistical assessment

One reproducible selected-results mismatch requires remediation. The bounded independent checks support the implemented population mixture and two-sided Fisher Monte Carlo mechanism under the stated independence and screening assumptions. They do not establish empirical calibration or complete scientific validation.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
