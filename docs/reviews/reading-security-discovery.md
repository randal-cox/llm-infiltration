# Reading-desk independent security discovery

First raw report, preserved before builder adjudication. Reviewed December 3, 2026. Compatible obligations: security/privacy, statistical data-flow, delivery contract/licensing, and deliberate-fault test sensitivity. This is a bounded independently sampled same-chat review, not institutional certification.

## Findings

No actionable defect was observed in this review's executed and inspected scope. No finding is being waived or silently repaired. This does not close uncovered roles, other browsers, native accessibility/hardware checks, author anonymity review, or manuscript scientific review.

| ID | Classification / severity | Confidence | Outcome and evidence |
|---|---|---|---|
| RS-C01 | Security/privacy check; no defect observed | High for exercised paths | `/api/original` rejected missing/wrong API token, invalid document/audience/revision and baseline hash tampering. The ordinary state/history/HTML export paths opened zero baseline files in the instrumented synthetic run. All four Letter/Model × public/review comparisons returned selected current prose plus bounded ranges/metadata, never the baseline-only sentinel. |
| RS-C02 | Bridge/range check; no defect observed | High for exercised Chromium fixture | Source-window/document/nonce checks, malformed/reversed/overlapping/out-of-bounds/split-surrogate range rejection, current-prose equality, reversible marks, figure/prose alignment and gesture-bound reverse synchronization passed the real synthetic bridge test. |
| RS-C03 | Numerical data-flow check; no defect observed | High for inspected path and tail fixture | Saved Figure settings retain numeric precision; static output retains recipe/engine identity and raw tail probabilities below the SVG drawing floor. No change to the probability engine or an independent manuscript-science claim was authorized or performed. |
| RS-C04 | Packaging/notices check; no defect observed | High for generated fixture/package | Runtime allowlist, generic starter default, explicit selected documents/baseline, baseline hash checks, history exclusion, manifest hashes, detached portable startup/exports and nonvisual bundled-code permission notices passed the relevant tests. |
| RS-L01 | Environment limitation; no product severity assigned | High | Initial unsandboxed Chromium attempt could not find default Playwright headless shell 1234. Installed system Chrome then fatally crashed in the synthetic `srcdoc` fixture. Cached Chrome for Testing 1243, always with a fresh temporary profile, passed the same bridge checks. Failures remain preserved; this does not establish system Chrome support. |

## Artifact and authorized boundary

- Packet: `[local review packet]`, identified by `IDENTITY.json` SHA-256 `f4cb43e8ce7f3e4af1b7b82984233164c682b32b35b99e7bc1ce609e0409badb`.
- Independently recomputed all 150 identity file hashes: 150 matched, zero mismatches. The `node_modules` symlink is external test tooling, excluded from that artifact identity.
- Disposable execution/mutation copy: `[disposable review copy]`.
- Only packet public source, public fixtures and newly created synthetic workspaces were read. The original checkout's ignored manuscripts, baselines, history, local letter HTML/PDF, current packages and personal browser/profile/screenshots were not inspected. No actual manuscript-science review occurred.
- Packet files were not changed. Four bounded defects were inserted only in the disposable copy and each source file restored afterward. Final packet identity verification remained 150/150.
- Raw logs and synthetic probe source are retained at `[private evidence directory]`; `EVIDENCE-SHA256.json` identifies those files. No diagnostic dump or private manuscript is included in the public report.

## Executed evidence

| Evidence ID | Command / probe | Observed result |
|---|---|---|
| RS-E01 | `npm test`, disposable copy | 107 tests: 106 passed, 0 failed, 1 explicitly skipped optional browser test. Initial sandbox-only run failed to bind loopback; rerun with authorized loopback capability passed. The original failed log remains retained. |
| RS-E02 | `npm run build:check` | Citation JSON and both simulator distributions were current. No build artifacts were rewritten. |
| RS-E03 | `security-probe.mjs`, actual renderer and fresh synthetic server workspace | Zero baseline reads on startup and state/history/ordinary exports; four selected audience/document comparisons passed; API and preview capabilities are distinct; rejected auth/audience/revisions did not open the baseline; altered baseline model file caused 409 even for a Letter comparison. Baseline-only sentinel never entered a comparison response or ordinary HTML export. |
| RS-E04 | 2,000 deterministic randomized pure word comparisons | Sorted disjoint current-only UTF-16 ranges; every returned normalized substring occurred in the prior synthetic text; work never exceeded the selected 1,000-step budget. Repository tests also exercised moved/duplicate paragraphs, Unicode/NFC/astral boundaries, atomic numeric words, punctuation and character/word/work limits. This is bounded property evidence, not an exhaustive equivalence proof. |
| RS-E05 | `PREVIEW_BROWSER_TESTS=1` with Chrome for Testing 1243, `node --test test/preview-prose.test.mjs` | 5 passed, 0 failed, 0 skipped. Browser extraction agreed with server extraction for both handcrafted and production-rendered fixtures. Authenticated reversible highlighting and trusted-wheel/expiry/no-loop commands operated as asserted. |
| RS-E06 | Build freshness and full tests under a reviewer-added filesystem read guard | The guard denied reads/stats/opens of the disposable checkout's local Letter source, baseline/history directories and local Letter HTML/PDF. Build freshness passed; tests again passed 106/107 with only the optional browser test skipped. Synthetic per-test workspace reads remained authorized. A first relative-preload harness attempt failed when a package child changed its cwd; correcting the harness to an absolute preload path passed. That reviewer-harness failure is retained, not attributed to the product. |
| RS-E07 | `network-probe.mjs`, fresh synthetic UI context | Editor startup, rendered Letter preview, anonymous audience switch and citation focus generated 21 requests, all to its temporary loopback origin. Zero external request attempts were observed; any attempted external route would have been recorded and aborted. |
| RS-E08 | Relevant existing renderer/figure/package tests, included in RS-E01 | Raw HTML/active URLs/external image rejection; audience/omission parsing; recipe/metadata escape safety; no scientific worker or Recompute/data/parameters UI in the static paper; exact settings; tail values; series key below SVG; snapshots/notices/ZIP contents and portable startup passed. |

## Deliberate-fault sensitivity

Each mutation was sequential, bounded and confined to the disposable copy. The unchanged public packet was not edited. A nonzero exit was examined for the intended assertion, rather than merely counting an unrelated failure.

| Mutation ID | Seeded defect | Suitable existing test response |
|---|---|---|
| RS-M01 | Disabled baseline content-hash rejection in `editor/server.mjs` | `original wording is an authenticated on-demand comparison and returns current ranges without baseline prose` failed its expected 409 tamper rejection. |
| RS-M02 | Added baseline `before` prose to `/api/original` JSON | The same API test failed its baseline-only sentinel exclusion. |
| RS-M03 | Clamped recorded Figure p-values to `1e-12` before serialization | `rendered Figure values retain tail probabilities instead of the logarithmic drawing floor` failed. |
| RS-M04 | Accepted one-word matches instead of the configured minimum | Word-comparison empty/short-run, raised-threshold and deterministic repeated-word stress tests failed. |

These four caught faults support sensitivity for those contracts only; they do not establish that all implementation defects are detected.

## Inspected evidence and interpretation

- `editor/server.mjs:135–161`: comparison is authenticated, validates document/revision/audience before baseline reads, bounds manifest/source sizes, verifies both fixed baseline files against hashes, renders the selected audience server-side, and serializes current text/ranges/metadata only. Baseline rendering errors are replaced by a generic actionable error. The manifest hash is an integrity check, not proof of external provenance or authorship.
- `editor/word-comparison.mjs`: 500,000-character, 100,000-word and 2,000,000-work limits; conservative partial results; default three-word minimum; case-sensitive NFC comparison; punctuation-aware ranges and one-to-one paragraph consumption. No input prose is included by this pure module's return value.
- `editor/preview-prose.mjs` and `editor/preview-bridge.mjs`: canonical prose implementation is embedded unchanged into the transient preview; generated equations/citations/figures/references are excluded. Mark insertion uses DOM text nodes; baseline prose is not present. Message source, document and nonce checks bind one logical child. Range bounds and surrogate boundaries are checked before DOM changes. A changed current prose snapshot fails closed.
- `editor.html:34`, `editor/app.js:50–70`, `editor/server.mjs:14–18,98–118`: script-only iframe sandbox, separate API/preview capabilities, host/origin checks, same-origin save requirement, no-store/no-referrer responses and preview CSP restrict the exercised browser boundary. This does not isolate files from an already-authorized OS user or agent.
- `editor/store.mjs`: explicit immutable snapshot versions, source hashes, atomic pointer/materialization updates, optimistic conflicts, external-change recovery and lock/close sequencing were inspected and exercised by the test suite. Browser recovery is local unencrypted additional protection, correctly distinguished from a durable saved version and backups in `docs/editor.md`.
- `editor/renderer.mjs`, `editor/figures.mjs`, `src/js-figure.mjs:103–123`, `src/figure-export.js`: one registered numeric scientific recipe, known finite settings, figure-count/work/source bounds, static rendering, escaped caption/alt/recipe serialization, separate draw-floor treatment and retained raw data. Source authoring is not arbitrary JavaScript execution.
- `tools/package-editor.mjs:9–61,73–95`: explicit runtime allowlist; public seed defaults; selected current/baseline inclusion; no recursive workspace copying; exact vendor hash checks. `test/editor-package.test.mjs` exercised package inventory and operation without checkout/node_modules.
- `tools/build.mjs` and guarded checks: public/CI selection uses the generic Letter seed and intentionally public Model source. No actual ignored Letter/history/baseline was needed or read. Tests use public fixtures and fresh synthetic workspaces.
- `tools/build-lib.mjs:46–50,88–93`, vendor manifests/licenses and packaging assertions: applicable bundled permissions/attributions remain in distributed HTML as nonvisual JSON notices; the Letter contains no reader-facing software-credit footer. Required third-party notices remain intact. The project owner's copyright name is withheld in reviewer output as requested. This is artifact/license-text inspection, not a legal opinion or redistribution clearance for external papers/images.
- `vendor/cite/citation-inspector.mjs:2188–2218`: cache fetching is same-origin and conditional; generated pages initialize the supplied inline cache. Existing cited links remain explicit reader navigation. The synthetic network trace found no automatic external attempt.

## Unverified, excluded and limits

- This review did not operate native Safari, Firefox, WebKit, actual screen readers or physical touch hardware. The Chrome for Testing bridge fixture is not a substitute for the required complete three-engine/four-width UI/export/offline/accessibility gates owned by the other reviews.
- The system Chrome synthetic `srcdoc` crash remains a named environment result; the successful testing binary does not erase it.
- Direct real PDF creation, all print geometry and journal acceptance were not independently executed here. API tests used an injected PDF provider; source inspection confirmed script removal and restrictive print CSP. Other visual/PDF evidence must remain separately identified.
- Numerical data-flow and raw-tail preservation were reviewed; the full scientific model, motivating paper claims, figure interpretation and manuscript argument were not independently rederived here. No empirical LLM calibration, exact Monte Carlo probability or author/coauthor approval is inferred.
- No personal manuscript or selected original was examined. Consequently no claim is made that the author's current public/review prose is anonymous or scientifically coherent. Selected audience authoring and integrity checks cannot guarantee absence of indirect identifiers or identifying image metadata.
- No upload, deployment, release, submission, coauthor approval, external-network penetration test or OS isolation claim is supplied.
- Tests ran under Node.js 26.13.1; the declared Node >=22 floor was inspected, not retested on every supported version. External development dependency bytes are outside the packet's 150-file runtime/source identity.

The reviewed security/privacy, static-data-flow, package/notices and targeted test-sensitivity stage has no open finding from this critic. Overall acceptance remains with the project owner after the other required coverage and any independent verification/adjudication.
