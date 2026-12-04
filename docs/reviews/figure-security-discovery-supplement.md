# Figures security/statistical discovery — frozen-packet supplement

Date: 2026-12-03. Same independent reviewer and unchanged packet-3 artifact identity as `figure-security-discovery.md`. The first raw report was preserved before remediation and remains unmodified. No other critic's conclusions were read. No production source or other checkout was changed. Disposable regression copies were removed after use.

## FIG-SEC-002 — Tail-probability test misses corruption of plotted/exported p-values

Severity: medium test-sensitivity gap; current production calculation is correct. Confidence: high, disposable mutation executed. Affected tests: `test/js-figure.test.mjs`, tests named `raw tail p-values remain available below the logarithmic drawing floor` and `all three inferential figure types reproduce direct seeded model results`.

Mutation in a disposable copy of `src/js-figure.mjs` only:

```js
// Original:
spec.chart==='pvalue'?result.p:result[spec.chart]
// Seeded defect:
spec.chart==='pvalue'?result.p.map(value=>value===null?null:Math.max(1e-12,value)):result[spec.chart]
```

Ran the two named tests with `node --test --test-name-pattern='raw tail|all three inferential' test/js-figure.test.mjs`. Observed: exit 0, 2/2 pass. The inferred small-N parity fixture produces no sufficiently small tails, while the raw-tail test checks `output.points`, not `output.plot.data`. The seeded defect changes the plot values and the source of the reader-facing chart-data table, while leaving the tested raw internal points unchanged. Expected: the raw-tail test rejects this flooring. Recommended bounded repair: assert plot-data tail values remain raw and agree with the independently retained point values; a rendered table assertion should preserve scientific export behavior as well.

Positive sensitivity control: a separate disposable mutation changed `delta*100` to `delta*50`. Running `difference figures use|opposing contrasts` produced exit 1: the direct model parity test failed with 21.5615 versus 43.123. The suite does catch incorrect contrast scaling. Neither mutation entered the frozen packet or working source.

## FIG-SEC-003 — Figure toolbar parses mutually exclusive audience branches together

Severity: medium functional integration gap. Confidence: high on source/parser/renderer evidence; real toolbar interaction not separately replayed for this exact dual-branch case. Affected source: `editor/app.js:openFigure` and `parseFigureBlocks` interaction with raw audience source.

Exact synthetic fixture:

```js
const publicText='{figure js:contamination | label:fig:one | N:4 | reps:100 | credit:PUBLIC_CREATOR}';
const reviewText='{figure js:contamination | label:fig:one | N:4 | reps:100}';
const source='{anonymous public:'+JSON.stringify(publicText)+' | review:'+JSON.stringify(reviewText)+'}';
```

Executed real `renderDocuments`: public HTML contains `PUBLIC_CREATOR`, reviewer letter HTML does not. Executed `parseFigureBlocks(source)`: throws `Each Figure needs a unique label: fig:one.` The toolbar's `openFigure` calls `parseFigureBlocks(original)` before locating/opening a Figure, so the two mutually exclusive branches prevent opening a Figure dialog anywhere in this valid rendered document. Shared natural labels are needed for audience-specific figure attribution or captions without changing cross references.

Expected: distinguish audience alternatives when enumerating editable Figure blocks, or provide a bounded explicit supported workflow that preserves metadata and does not silently combine exclusive branches. If full audience-specific Figure editing is outside the intended deliverable, a documented limitation and usable raw-Markdown workflow may be proportionate; do not imply that the Figure toolbar supports it. This is separate from the exported privacy leak in FIG-SEC-001.

## Completed evidence ledger

Executed on frozen packet:

- All 131 `IDENTITY.json` hashes verified.
- Figure/audience/renderer/model suite: 40/40 passed. Includes shared precision, metadata and grammar round trips, active-expression rejection, source/count/work bounds, mixed image/JS numbering, cache determinism, null retained groups, seeded numeric parity, independent exact Fisher fixed-margin enumeration, exact small-N rejection/attrition references, and Wilson reference endpoints.
- Editor server and portable package suite with loopback allowed: 18/18 passed. Includes uncredentialed/wrong-origin protection, stale exports, concurrent saves, source-free ZIP receipts, reviewer-letter selection/fallbacks, extracted portable startup/save/export, generic allowlist packaging and explicitly selected synthetic baseline integrity. Initial restricted-loopback startup failure was environmental and passed on authorized rerun; it is not counted as an implementation defect.
- Actual Chromium Figures workflow passed. It covers form fields and exact numeric precision, explicit Apply/Save and cancel/reset, mixed images/JS, shared labels/references, deterministic local-worker recomputation, invalid Figure behavior, reviewer HTML/PDF transport and reviewer-PDF fallback, four widths (390/768/1280/2560), axe scan, and no external HTTP requests. Direct PDF transport uses an injected synthetic provider; this does not validate actual native PDF layout.
- Public freshness check passed for citations and both simulator outputs. Python exact reference generator check passed.
- A read-file guard forbidding local manuscript letter/history/baselines allowed public freshness build and generic portable package to complete, with 66 package entries. No actual private source was read.
- Two disposable sensitivity probes: contrast-scale corruption caught, raw-tail plot-data corruption survived as FIG-SEC-002.
- Exact audience leakage/export probe from FIG-SEC-001 and dual-branch Figure enumeration probe from FIG-SEC-003.

Inspected:

- Finite numeric validation, probability-ordering Fisher use and absent-group semantics, fixed incoming N, source-only screening, no Monte Carlo frequency asserted as exact, raw p-value drawing floor separation, and shared statistical calculations.
- Caption/alt/provenance escaping, recipe JSON safety, engine hash and worker boundary. Manuscript JS is not evaluated: only the fixed registered renderer is accepted; bundled worker code comes from identified public implementation files. Recompute is local, finite and timed out; outside images are rejected and sources are embedded PNG/JPEG only.
- Public build seed selection; runtime packaging allowlist and selected-baseline opt-in/hash checks. Selection packages the supplied baseline manifest as data; it is not an assertion of author approval or an OS isolation boundary.
- Project and bundled license files, dependency provenance inventories and hashes. Image credit/licence/source remain author-provided claims, not rights verification. No external rights certification performed.

Unverified/outside this role: whole-interface visual/reader-copy adjudication beyond the executed script; Firefox/WebKit for this exact figure-specific workflow; real native PDF rendering; native Safari; actual screen-reader reading and physical touch; actual manuscript or selected private baseline contents; publication, release, submission, coauthor or author approval. These limits must remain visible and can reuse appropriate unaffected independent evidence. Privacy/core acceptance remains blocked by FIG-SEC-001 pending separate remediation identity and independent replay. No new infrastructure or expanded review framework is recommended.
