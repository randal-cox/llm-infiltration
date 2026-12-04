# Release candidate: independent code and test discovery

Date: 2026-12-03. Fresh-context, independently sampled same-chat critic. This is a read-only discovery report, preserved before builder adjudication. It is not release, manuscript, coauthor or journal acceptance.

## Artifact and boundary

Reviewed the supplied 156-file public/synthetic packet. `IDENTITY.json` SHA-256: `e6571bdf6bc4ebe44b715b5473a55c9cb3bbb623034f75271dc6c3e3567aa9d2`. All 156 listed file hashes matched initially. Executions and mutations used a disposable packet copy; all 156 hashes matched again after restoration. External development dependencies and browser executables are outside this identity. Runtime: Node.js v26.13.1, installed Chromium testing binary revision 1243.

The actual local manuscript, baseline, history, selected public working-letter snapshot, actual manuscript PDFs and personal screenshots were neither present in the reviewed packet nor opened. No owning-checkout source was consulted. The packet's existing independent statistical, reading-security and repair reports were read and unaffected accepted evidence reused. No implementation source was fixed, no original/live desk was operated, and no commit, push, deployment or submission was performed.

## Findings

### RC-01 — P2, high confidence: single p-value figures omit the central statistic and silently floor extreme values

Affected: `editor/figures.mjs:19–24`, `src/figure-export.js:12,18–21,35–36`, `src/chart-ranges.mjs:7–12`; paper chart HTML, caption sheets and print/PDF. This is a narrow scientific presentation finding; underlying p-values remain correct.

The new automatic p-value caption correctly identifies 10th–90th **sampling percentiles**, but it does not identify the central curve as the median. Single-panel SVGs explicitly suppress the earlier explanatory captions, and their description adds only the color/dash key. They also retain the `Math.max(1e-12,v)` drawing floor without any reader-visible floor disclosure. The default generic alt text does not supply either fact. The complete figure therefore describes the groups and ribbons while omitting what the plotted line represents and when its ordinate is censored.

Executed a valid synthetic p-value figure with `b0=1,b1=0,e0=1,e1=0,db=1,de=0,reps=100` and remaining defaults. At every infiltration level both modes' actual 10th/median/90th values were `5.549373880925404e-60`. The recorded values remained exact to the model output, while the fitted y-range was `[9.09090909090909e-13,1.1000000000000002e-12]` and the whole blue path was drawn at y=162, the ordinate for 1e-12. Its full generated caption was: “Solid blue line is no screening for exogenous answers, dashed red line is with screening. Shaded bands show the 10th–90th sampling percentiles among testable samples.” Neither the median nor the floor was identified. The visible curve is approximately 48 orders of magnitude above the retained p-value in this valid case. The four-panel export retains a floor note, although its “lower edge” wording is approximate under fitted padding; the single-panel output has no such note at all.

Expected: keep the requested prose series legend and a concise p-value-specific explanation of median, sampling ribbon and drawing floor. For example, identify that p-values below 1e-12 are drawn at 1e-12; do not call this an exact probability or a confidence interval. Preserve raw recipe/data precision. No numerical-engine change is needed. The selected manuscript may supply some context, but it was excluded and supplies no evidence to close this generic renderer issue.

Test sensitivity: current figure tests detect swapping the sampling-band description for a Wilson interval and removing the band description. They do **not** detect adding the false statement “Curves show mean p-values.” All nine renderer tests still passed with that deliberate defect (RC-M06). Add a focused central-statistic/floor presentation check as part of this repair. This is a scientific-label acceptance issue under the project's stated policy.

### RC-02 — P2, high confidence: the changed bookmark test can pass before a delayed wrong alignment runs

Affected: `test/editor-browser.mjs:91–103`; source behavior exercised at `editor/app.js:29–38,54`. Current production behavior passed an independent delayed observation; this is a test-sensitivity defect, not a reproduced current product failure.

The test waits until a restored preview first equals scrollY=500, then immediately switches documents. Production caret alignment is delayed 80ms. In a disposable copy I removed only `&&document.activeElement?.closest('.writing-panel')` from the ready-message condition, causing source alignment after saving from outside the writing panel. The **unchanged shipped browser test still passed**, including its claimed scroll-retention check (RC-M05).

To distinguish an equivalent mutation from a real missed regression, I added a reviewer-only 200ms observation before the same bookmark assertion. With that source mutant it failed immediately: scrollY=1102 versus expected 500. With identified production source and the same delayed observation, the complete workflow passed. The early successful restore was therefore masking a real subsequent bookmark jump; the immediate tab change cancels/replaces the pending work.

Expected: the regression should observe bookmark stability after the relevant delayed work, or after an explicit observable alignment/idle condition, before switching tabs. Keep the separate writing-panel passage-following assertion. This is a bounded test-only repair; it does not require revisiting the accepted synchronization design.

### RC-03 — P3, high confidence: release metadata and the authoritative status still describe different stages

Affected: `package.json`, `CITATION.cff`, `CHANGELOG.md`, `SECURITY.md:11`, `docs/status.md:3,40,68,74–76`, `docs/manual-acceptance.md:3`.

The package, exported metadata and CFF identify 0.1.0, and CFF has `date-released: 2026-12-03`; the new changelog entry calls itself “This release.” Security still calls 0.0.0 the current development version. The authoritative status and manual checklist say Preview remains 0.0.0 and 0.1.0 awaits author acceptance. Status also says a compact HTML series key exists and References styling is deferred, while current code/tests replace the key with prose and implement the References print rule.

This can be normal staging during work, but it must be reconciled before a release claim is made. Update the one authoritative status to the actual final scope/decision, retain unresolved manual/native-PDF limits, and make security/version text consistent. Do not turn a staged version/date into evidence that author acceptance or native-device tasks occurred.

## Executed checks

| ID | Executed obligation | Observed result |
|---|---|---|
| RC-E01 | Packet identity, initial and restored disposable copy | 156/156 hashes matched both times. |
| RC-E02 | `npm run build:check` | Citation JSON and both generated simulator pages current; no writes to generated source artifacts. |
| RC-E03 | Figure renderer, recipe/direct-model, packaging, portable package and PDF-diagnostic suites | 33 distinct tests: initial restricted run 32 passed/1 failed at portable server startup. Authorized synthetic loopback replay passed the three package tests, including extracted operation without checkout/node_modules. All 33 distinct tests consequently passed; the restricted failure is retained. |
| RC-E04 | Changed `test/editor-browser.mjs`, Chromium, identified source | Passed synthetic save/recovery/conflict/export/scroll-retention workflow and 390/768/1280/2560px overflow assertions. Direct local PDF download occurred because capability was available; only its filename and PDF magic were asserted. |
| RC-E05 | `test/browser.mjs`, Chromium | Passed detached/offline and temporary local-hosted use, controls, null/untestable transitions, source panel, JSON/SVG/PNG exports and reopening, metadata/replay, direct-identifier removal and numerical public/reviewer parity, four widths. No external requests or page errors were observed by its assertions. |
| RC-E06 | Independent extreme p-value figure probe | Raw values remained 5.549373880925404e-60; path clamped at 1e-12; no median/floor caption disclosure. See RC-01. |
| RC-E07 | Reviewer-only delayed bookmark probe on identified source | Complete synthetic Chromium workflow passed after a 200ms stability observation. See RC-02 for deliberate fault contrast. |

The editor workflow's three axe states had zero violations with no disabled rules. Incompletes remain: `label-content-name-mismatch` (3 nodes in ordinary/citation states; 31 in equation state) and `color-contrast` (11 nodes in equation state). These are not automated passes. Width assertions and saved screenshots were executed, but this critic did not visually inspect those images; visual acceptance remains independently owned.

## Deliberate-fault ledger

All mutations were sequential, bounded and restored byte-for-byte. Failure output was inspected for the intended assertion.

| ID | Seeded defect | Response |
|---|---|---|
| RC-M01 | Describe p-value sampling ribbons as Wilson Monte Carlo intervals | Targeted prose-legend test failed on the intended sampling-percentile assertion. |
| RC-M02 | Draw the single-panel dashed screening path in blue while describing red | Targeted paper-plot test failed on expected red dashed stroke. |
| RC-M03 | Omit automatic shading descriptions | Targeted prose-legend test failed on missing percentile explanation. |
| RC-M04 | Remove only References' `break-before:page` | All nine figure-renderer tests passed. Newly implemented References pagination has no automated semantic regression assertion in that suite. Actual print/page-layout evidence is still required from the visual owner. This is a coverage limit, not a reproduced current layout failure. |
| RC-M05 | Align to the source on ready even when saving outside writing panel | Shipped complete browser workflow passed. Reviewer-only 200ms observation then failed at scrollY=1102; production source with that observation passed. RC-02. |
| RC-M06 | Add false “Curves show mean p-values” to p-value caption | All nine renderer tests passed. RC-01. |

Raw mutation logs and synthetic generated artifacts are retained in the disposable review run's `test-results/reviewer-code/`; the original supplied packet was never mutated. This report intentionally does not copy diagnostic dumps into public documentation.

## Inspected and reused coverage ledger

| Obligation | Disposition and limits |
|---|---|
| Statistical/code | Inspected new captions/colors/static drawing, retained-mixture/direct-model mapping, null segmentation, sampling triplets versus Wilson triplets, and raw/drawing separation. Executed current direct-model/recipe/tail/null tests and public/reviewer identical worker/UI checks. Reused accepted Fisher, mixture, seeded sampling and independent-reference audit; did not duplicate the full statistical campaign. No numerical implementation change was proposed here. |
| Functional/test sensitivity | Executed the affected editor browser workflow, independent delayed probe, standalone offline/hosted/export/parity workflow, package operation and six bounded mutations. RC-02 remains a test defect. Firefox/WebKit replay is owned by the main matrix/other review and was not repeated here. |
| Privacy/security | Inspected data-only known/finite/bounded figure settings, escaping, script-safe recipes, static paper output with no scientific worker, explicit package allowlist/default starters/current-document and baseline selection, public build seed selection and unchanged selected-snapshot packaging path. Current tests confirm inert figure text, vendor hashes, baseline hash rejection and history exclusion. Read `editor/server.mjs` PDF catch boundary: diagnostic causes remain internal; HTTP errors use generic fallback. Browser assertions observed zero external requests. No original private material was read; no claim of OS isolation is made. |
| Licensing/distribution | Current packaging tests retain project MIT, Draft, KaTeX and citation permissions and pinned vendor hashes; inspected dependency manifests and allowlist inclusion. Nonvisual HTML notices remain. No new dependency was added by the reviewed changes. This is notice/provenance inspection, not a legal opinion, permission to redistribute outside papers/images, or author/coauthor approval. |
| Reader/document coherence | Draft request, paper.inator PRD inputs and related-work documents clearly label future Blocks/templates/pagination/proofreading/Git collaboration/permissions/ledger as proposed rather than implemented. They correctly separate metadata resolution from claim verification and explicitly require renewed private-text selection. They do not claim the local editor or ignored files isolate readable content from an authorized agent/OS user. Their external-reference claims were not independently web-verified under the packet-only scope. Current authoritative release/status drift is RC-03. |
| Visual/accessibility/print | Source inspected and browser overflow/axe assertions executed. No screenshot/PDF visual reading, native Safari, actual screen-reader reading or physical touch testing was supplied by this critic. RC-M04 records the References test gap. The separate visual critic must own current print geometry. |
| Native PDF | Synthetic failure/cause/stdout/stderr diagnostic tests passed and current local native transport worked in the browser replay. This does not resolve the documented intermittent Linux CI failure, prove root cause, validate all native PDF geometry/tag reading, or turn an editor-release gate into a pass. Existing open limits remain. |
| Manuscript/release | Actual manuscript, selected public snapshot, declarations, contextual anonymity, source claim fit, author/coauthor consent, live Pages state and journal submission were outside scope. No conclusion about their acceptance follows from this report. |

## Bounded recommendation

Fix the scientific p-value caption disclosure and the narrow bookmark-test race, then independently replay those repairs. Reconcile staged release/status text when the owner records the actual acceptance decision. Keep References print verification with the visual owner and Linux PDF diagnosis separately bounded; neither a new platform nor another full statistical assurance campaign is needed to resolve these findings. No blanket acceptance is supplied while RC-01/RC-02 remain open.
