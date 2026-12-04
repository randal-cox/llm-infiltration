# 0.1.0 release repairs — independent verification

Date: December 3, 2026. Fresh-context, independently sampled same-chat verifier. This is the raw bounded repair report, preserved before release adjudication. No source fixes, commits, push, deployment, author declaration or journal action were performed.

## Immutable identities and data boundary

Final packet: `[private temporary evidence]/contamination-010-review-3`, 159 listed files. `IDENTITY.json` SHA-256: `c804be93b22cf44d0cdf39ece3b48c5f5614da49e871e978c03f7c11522a586c`. All 159 file hashes matched before execution and again after the disposable-copy mutations were restored. The final packet itself was never mutated.

Earlier targeted evidence was collected against packet 2, 158 files, identity SHA-256 `2b47bba3e4cd3152ddcd4330debeb95aee29c0d481c3040777eaa16a8355debe`. All 158 hashes matched initially and finally in both the packet and disposable copy. Unchanged evidence was reused after comparing individual hashes with packet 3; changed Figure export and browser assertions received fresh checks below. External development dependencies were supplied by a `node_modules` symlink and are outside the packet identity.

Only the public/synthetic packets, named synthetic execution logs supplied by the coordinator, and new synthetic documents were read. Excluded and never read: actual manuscript, baseline, editorial history, selected public working-letter snapshot, supplied paper PDF, personal screenshots and current-document archives. The owning workspace's private document store and running desk were never operated. Temporary loopback servers in the executions served new synthetic workspaces only. The only owning-checkout write is this requested private report.

Private execution evidence: `[private temporary evidence]/contamination-release-repair-verifier/evidence/`. It retains probe source, unedited logs, nine mutation logs, JSON results, synthetic HTML/PDF/PNG output and `EVIDENCE-HASHES.json` for 75 evidence files. These are diagnostic/test artifacts, not publication material.

## Repair decisions

| Finding / obligation | Result and evidence |
|---|---|
| RRC-001: median statistic and ambiguous shading | **Closed for exercised paper output.** `editor/figures.mjs` now states that lines show median p-values, ribbons show 10th–90th sampling percentiles among testable samples, and background bands mark the .05/.01/.001 cutoffs. Independent rendered canonical captions, their reference descriptions, and actual native PDF caption sheet contain this wording. Removing either the median sentence or cutoff distinction fails the intended renderer assertion. |
| RRC-002: contradictory/duplicated public fixture legend | **Closed.** The shipped synthetic difference caption no longer names plum or repeats the automatic series key. Its positive-result caption retains its substantive sample/threshold description while Wilson interval prose appears once in the rendered canonical caption. The actual six-page native PDF prints the expected three captions once on its caption sheet, separately from artwork. Arbitrary user captions are not silently rewritten. |
| RC-01: silently censored extreme paper p-values | **Closed by the author's permitted graphical alternative.** A single p-value paper panel with values below the drawing floor now labels the lower axis `≤1e-12`; the display spans at least a decade and metadata records that actual display range. The independent extreme fixture retains raw p = `5.549373880925404e-60`; both curves lie at the marked lower edge, display range `[1e-12,1.1e-11]`, and raw Figure values are unchanged. This identifies censoring without restoring the separate disclaimer the author explicitly removed. Four-width screenshots and a real three-page native PDF were inspected. Removal of the marker and removal of the minimum span are independently caught. |
| RC-02: bookmark assertion can pass before 80ms alignment | **Closed for the corrected assertion and exercised Chromium workflow.** The final test samples every animation frame for 200ms after both passive Save and return to Letter. The full production workflow passes. Removing precisely `&&document.activeElement?.closest('.writing-panel')` makes the new assertion fail at the passive-save check with `Reading bookmark moved after the caret-alignment debounce.` The separate writing-panel passage-following assertion remains. The test diff adds the stability helper and replaces two immediate bookmark waits; it does not weaken export, conflict, recovery or stale-output assertions. |
| Native PDF: stable browser preference | **Verified locally and by deterministic selection test.** The explicit environment override remains first. Without it, installed stable Google Chrome precedes Chromium in the macOS and Linux candidate lists. The mocked Linux choice test passes and fails if `/usr/bin/chromium` is put first. Actual local direct PDF output used installed stable HeadlessChrome 158.0.0.0. This does not certify a Linux installation. |
| Native PDF: bounded cleanup and original error | **Verified within the tested contract.** `fs.rm` receives recursive/force, `maxRetries:3`, `retryDelay:100`. A deterministic subprocess failure plus mocked ENOTEMPTY cleanup keeps the original export cause and attaches `cleanupCause`; replacing it with the cleanup throw fails. Setting retries to zero fails the options assertion. Actual success and synthetic failure paths execute; an actual late-write ENOTEMPTY race was not reproduced. |
| Native PDF: internal diagnostics / HTTP redaction | **Verified for tested cases.** Failed subprocess causes retain command diagnostics; successful browser exit without output retains stdout/stderr. Dropping these fields fails the missing-output test. `editor/server.mjs` catches the provider error and emits the fixed reader-facing fallback; the full server suite's private-error sentinel remains absent from the 503 response. Raw native diagnostics are not added to ordinary UI responses. |
| RC-03: staged metadata/status drift | **Inspected, not release acceptance.** Packet 3 now consistently identifies 0.1.0 as the candidate while naming 0.0.0 as the last hosted release. Status describes the prose key, References and axis marker. Final release/status closure remains the coordinator's action after remote gates. |

No new actionable product finding was identified in this bounded repair verification. This is not blanket approval of the entire software or manuscript.

## Executed coverage ledger

| Obligation | Executed / observed result |
|---|---|
| Review contracts | Read `AGENTS.md`, `docs/review-policy.md`, raw `release-reader-discovery.md`, raw `release-code-discovery.md`, and prior `reading-repair-verification.md`. Assessed the repairs rather than accepting builder explanations. |
| Final targeted Node tests | `node --test test/figure-renderer.test.mjs test/js-figure.test.mjs test/editor-pdf.test.mjs`: **29 passed, 0 failed/skipped** on packet 3. Packet-2 figure/PDF subset was 13/13; it is historical, not added to the distinct final count. |
| Server/exports/error privacy | `node --test test/editor-server.test.mjs`: **16 passed** on packet 2; server, PDF and server-test hashes are identical in packet 3. This includes stale/current export guards, submission packaging, PDF fallback/redaction, shutdown, version/conflict and explicit-original endpoints. Only synthetic seed data entered these tests. |
| Final build freshness | `npm run build:check`: citation JSON and both standalone simulator distributions current. No generated artifact was rewritten by the check. |
| Full final editor workflow | Executed unmodified packet-3 `test/editor-browser.mjs` in Chromium **153.0.8010.12** using cached browser revision 1243. Passed active-caret following, both 200ms bookmark observations, save race, dual buffers, stale preview recovery, immutable restore/diff, Markdown/reviewer/native PDF exports, recovery, conflicts, print view, axe and four-width assertions. Actual native PDF export was enabled; no provider substitute was used for this workflow. |
| Real ordinary paper page, four widths | Independently rendered a p-value panel (N=20, reps=100, seed=1992) plus both shipped Figure fixtures. Operated at 390/768/1280/2560px. Document widths equal viewport widths. Focused reference description equals canonical caption, preview stays within viewport, Escape retains focus and Enter reaches the canonical figure. Eight ordinary Figure/focus screenshots were inspected, with an isolated wide replacement described below. No figure parameter/data/recompute controls were introduced. This packet-2 uncensored visual flow is reusable: packet 3 changes only the new below-floor branch of `figureSVG`, and these N=20 values do not enter it. |
| Accessibility and runtime, ordinary paper page | Four independent axe scans used WCAG 2/2.1/2.2 A/AA and best-practice tags, no exclusions: **0 violations** per width. Incompletes retained: color-contrast, 43/42/44/44 nodes; label-content-name-mismatch, 1 node per width. Zero page errors and attempted external HTTP(S) requests. These are bounded automated results, not actual speech reading. |
| Actual native paper output | Packet-2 ordinary synthetic source produced a **120111-byte, six-page**, tagged Letter PDF through installed stable Chrome 158.0.0.0. Poppler rasterized all pages; all six inspected: prose; centered bold References on its own page; caption sheet; then three separate artwork pages. White backgrounds, no clipped/overlapping text, no editor controls or repeated under-chart print legends. PDF inputs remained synthetic. |
| Final below-floor output | Fresh packet-3 probe at all four widths confirms `≤1e-12`, raw data equality, metadata range and curves at y=308 lower edge. All four views and isolated wide repeat inspected. Stable native Chrome generated a **62572-byte, three-page** Letter PDF; all pages rasterized and inspected, including the lower-axis marker. |
| Source inspection | Reviewed candidate order/override, 30s subprocess deadline, CSP/script stripping, static native output, catch/finally diagnostic flow, new floor branch and metadata, unchanged raw-data ownership, median triplet mapping, test changes and generic API failure handling. No numerical-engine or private-data boundary change was found in these deltas. |

## Deliberate-fault ledger

Mutations were confined to disposable execution copies, one at a time, and restored byte-for-byte in `finally`. All nonzero results were inspected for their intended assertion rather than treating launch failures as detection.

| ID | Seeded defect | Intended response |
|---|---|---|
| RRM-01 | Remove median sentence | Renderer suite fails missing `Lines show median p-values`. |
| RRM-02 | Remove background-cutoff distinction | Renderer suite fails missing cutoff sentence. |
| RRM-03 | Prefer Linux Chromium to stable Chrome | PDF test fails actual `/usr/bin/chromium` versus expected `/usr/bin/google-chrome`. |
| RRM-04 | Set cleanup retries to zero | PDF test fails exact removal-options comparison. |
| RRM-05 | Throw cleanup error over original export failure | PDF test fails because original `cause.code` is lost. |
| RRM-06 | Drop retained stdout/stderr after successful exit without PDF | PDF test fails expected synthetic stdout versus undefined. |
| RRM-07 | Omit censored-axis `≤` | Final recipe suite fails the `≤1e-12` assertion. |
| RRM-08 | Omit minimum decade span | Final recipe suite fails metadata upper range `>=1e-11`. |
| RRM-09 | Remove ready-message writing-panel focus guard | Final full editor workflow fails its new delayed-bookmark assertion at passive Save, before tab switching. |

These checks establish sensitivity to the repaired contracts only; they are not an exhaustive fault model.

## Reused independent/parallel evidence and limits

Unchanged RR-01/RR-02 behavior reuses the accepted `docs/reviews/reading-repair-verification.md` three-engine native caret/wheel and long-caption PageDown/End/Home evidence. `editor/app.js` and the source-sync harness hashes match that accepted identity. Current long-caption keyboard assertions received separate matrix replays after automatic caption wording changed.

The coordinator supplied named synthetic final-matrix receipts. I inspected their reported script outcomes and hashed the completed logs; I did not run those whole matrices myself:

| Receipt | SHA-256 / result |
|---|---|
| `[private temporary evidence]/contamination-010-core-final.log` | `8125b1aa90c3ac67bd5207c2bef4cc3e31e0f2c57173d160abdcc52ff8447948`: 112/112 tests, measured core 100% lines/functions and 99.31% branches; exact reference current. |
| `[private temporary evidence]/contamination-010-matrix.log` | `9921dee0652dcdcf7fb4d7ef1686a834729bc803b81a67f0b40fb81d7ba8acd6`: preserves initial Chromium missing-cache failures, seven Firefox script passes followed by stale-caption keyboard assertion failure, and all eight WebKit passes. Not described as an entirely green invocation. |
| `[private temporary evidence]/contamination-010-keyboard-firefox-repair.log` | `e553e869b9a981c1a25868200529893c0dc4028f0a18120c0336fb348da80d62`: corrected caption keyboard replay passed. |
| `.review-private/pdf-repair-evidence/chromium-full-matrix-1243.log` | `24182241dbeb5d778ab771155a74ad8e1e9b0afeb903467a600478370d979f11`: all eight Chromium scripts passed using installed revision 1243, including Figure editor, sync and caption keyboard. The later 200ms assertion is covered by my own final full Chromium run above. |
| `[private temporary evidence]/contamination-010-touch-cached.log` | `189102f332a1f9727070406ca433d450199b0f8887cb8c80918c06c1e7d9bb11`: four trusted-event phone/tablet profiles passed. Physical hardware is not inferred. |

The coordinator's final 200ms assertion replays in Firefox/WebKit and final remote CI were in progress when this bounded report was frozen. The older complete engine workflows and unchanged product hashes can be reused for their original claims; this report does not claim to have executed the new observation in those engines. A supplied earlier stable-Chrome WebKit Linux CI log was identified (`3859c4fbb9cc6e3715fe6a94628a64eaab559742159a22817764b682125711d5`), but this verifier did not operate Linux or certify its native PDF. Final remote editor/native-PDF acceptance remains separately owned.

Harness/visual limit: the initial sequential 2560px element captures partially omitted left-axis paint despite valid geometry. Isolated fresh wide-page captures with settled fonts showed the complete ordinary and censored axes; those replacements and the original captures are all retained. This was not silently counted as an original successful screenshot. The phone SVG scales its fine axis labels down; the earlier accepted zoom/legibility limitation remains. Neither no-overflow nor zero axe violations is universal legibility acceptance.

Not independently rerun: full numerical derivation, all licensing/dependency provenance, real manuscript coherence/contextual anonymity, native Safari, actual VoiceOver/screen-reader reading, physical touch, printer hardware, final remote CI/Pages state or release/submission actions. No new dependency or numerical engine changed in these repairs; existing accepted scientific, privacy/licensing and broader UI evidence is reused with its original limits.

**Bounded conclusion:** RRC-001/RRC-002 and affected RC-01/RC-02 repairs are implemented and independently verified for the frozen final packet within the ledger above. Local native PDF transport and minimal error/cleanup repair pass the exercised checks. No open critical product finding is introduced by this verifier. Integration is evidenced locally; hosting, final Linux/remote gates, milestone/release closure, actual device reading and author/coauthor/submission decisions are distinct and are not certified by this report.

## Appended test-only supplement — response-aware restore wait

Appended after the packet-3 report above was frozen; prior observations and failures remain unchanged. The composite identity is the same packet-3 production source plus only `test/editor-browser.mjs` SHA-256 `a3b2d9454e7aa7a09a3710c787180c69ec1c18fc4361149fec107c6fa90b1a14`. The coordinator explicitly authorized reading this one owning-checkout test file. It was read, hashed, diffed against packet 3, and retained as `evidence/editor-browser-restore-supplement.mjs`. No actual document or store was read.

The coordinator's subsequent full WebKit replay found an older test race: `saved()` could observe the pre-restore Saved status before the POST completed. This was not established as a production restore defect. The sole supplement registers a POST `/api/restore` response waiter before clicking Restore, requires status 200, and waits for the versions dialog to hide. It retains the strict newer-revision and exact seed-document equality checks, the 200ms bookmark observations, and all export/recovery/conflict checks. This strengthens the test's synchronization and does not change application behavior or weaken a semantic assertion. Production file hashes remain packet-3 hashes.

I inspected the supplied completed synthetic receipts. `[private temporary evidence]/contamination-010-editor-firefox-final.log` (SHA-256 `d25f506f350963d452a3a62292fb60b80bde82e27acdfd5493daaeae0ef0b3f8`) records the full packet-3 200ms workflow passing in Firefox. `[private temporary evidence]/contamination-010-editor-webkit-restore-repair.log` (SHA-256 `edfe81dc8eb752c8b4126c1959c9732e3fc50fd8cdc52a406a0fb3b5282b47cd`) records the full supplemented workflow passing in WebKit. These are coordinator executions, not newly performed by this verifier. The final Firefox/WebKit test-observation coverage previously recorded as pending is therefore supplied by these separate receipts. The old restore-race failure remains historical evidence and is not retroactively described as a passing invocation. No further full Chromium rerun was needed for this narrow wait-only delta after my passing packet-3 workflow and inspection of the supplement.

The bounded repair conclusion remains unchanged for this composite identity. Final remote CI/native Linux PDF and release/hosting decisions remain separate.

## Appended test-only supplement — iframe thumbnail receipt

The next composite identity retains every packet-3 production byte and the restore-wait supplement above, plus only `test/editor-figure-browser.mjs` SHA-256 `f980d8c272426c50fa11746ad28976b6af98df794bb6752b46c0b032eeb4ce70`. The coordinator explicitly authorized reading this one additional owning-checkout test. I read, hashed and diffed it against packet 3; its exact source is retained privately as `evidence/editor-figure-thumbnail-wait-supplement.mjs`.

The supplied synthetic CI log `[private temporary evidence]/contamination-010-chromium-ci-failure.log` (SHA-256 `2eb013bcb04aafbe1ae0cf32c2438ccb355815289200a3579d186f145c0f9a7a`) records the full Chromium writing-desk workflow passing, then the Figure workflow failing the immediate thumbnail visibility assertion at its former line 95: 0 visible versus 3 expected. The parent click posts an asynchronous authenticated preview command; the old assertion had no iframe-side receipt wait. The raw failure is preserved, and the log alone is not proof that an eventual production state was wrong.

The narrow test repair toggles the real parent control and waits for the preview's own `document.documentElement.dataset.figureThumbnails` to equal the explicit expected `on` or `off` value. Inspection of the unchanged packet runtime confirms that the preview setter supplies this value and the actual CSS consumes it. The test still requires exactly 3 visible thumbnails after enabling and 0 after disabling. The later two-toggle sequence now receives both on/off states before retaining the original exact recipe/data byte-equality assertions. No parameter, export, audience, focus, count, data-immutability or scientific assertion is removed or relaxed. No product source is changed. I found no new actionable finding in this synchronization-only delta.

The coordinator supplied three completed synthetic affected-workflow receipts; I read them and confirmed each records the full Figure workflow passing in its named engine. They are parallel coordinator executions, not an additional verifier-run campaign:

| Receipt | SHA-256 |
|---|---|
| `[private temporary evidence]/contamination-010-figures-chromium-repair.log` | `4e879233d8d33ee127feb0c22a88a90c4f4bb738415412181e4cf9b313841fa3` |
| `[private temporary evidence]/contamination-010-figures-firefox-repair.log` | `abb1229e80cdeb2e249a2ddc35e1175c07664e9a7f302d7f4beb6f251e7de4ab` |
| `[private temporary evidence]/contamination-010-figures-webkit-repair.log` | `ef058f36eadb9b6c1c1384b006b86b908757a138048aa42eb9774932982d68d5` |

The source inspection plus these three targeted replays supports the test-only repair for this composite identity. All original packet identities, raw failures and bounded repair decisions above remain intact. Final remote CI/Pages and release closure remain coordinator-owned gates; this supplement adds no claim of release, manuscript approval or native-device acceptance.
