# Contract, security, privacy and licensing — independent repair recheck

December 3, 2026. Immutable candidate: `temporary-review/llm-infiltration-review-3`, identified by its `IDENTITY.json`. All recorded file hashes matched; all vendored-manifest hashes matched. Candidate files were not edited. This recheck follows my preserved first report and does not rely on other critics' reports. It is a bounded defensive inspection, without executable attack payloads or active exploitation.

## Repair disposition

| Finding | Disposition | Evidence |
|---|---|---|
| CS-001 unsafe settings-to-HTML boundary | **Closed by source inspection and schema tests.** Browser attack execution was neither needed nor performed. | `src/model.mjs:6–18` rejects non-object/array inputs, unknown own keys, nonnumeric and nonfinite values; produces a canonical settings object. `src/ui.js:6–14` normalizes saved and fragment settings before merging, then normalizes the merge. `src/ui.js:147` escapes every less-than character in serialized JSON, preventing an HTML script-termination token from occurring in the embedded settings body. `tools/build.mjs:19` applies the same protection to citation-cache JSON. Unit schema checks at `test/model.test.mjs:66–72` pass. |
| CS-002 missing standalone letter notices | **Closed by generated-artifact inspection.** | `src/letter.template.html:20` now contains a software-license disclosure. `tools/build.mjs:60–61` collects root and third-party notices for both artifacts. Both generated files contain the cite.inator copyright and full MIT permission notice; each contains ten permission-notice occurrences across bundled notices. No separately distributed LICENSE file is needed to recover those notices from the letter. |
| CS-003 off-grid selection mixes infiltration values | **Closed by source inspection and normalization tests.** | `src/model.mjs:11–17` rounds rates/allocation to hundredths, infiltration to the two-percent chart grid and N to even values, then checks the UI-supported bounds/options. `src/ui.js:7–13` assigns only the normalized merged settings to initial state; charts, selection and persistence use that state. Adjustments are disclosed to the reader. Existing unit assertions cover an off-grid fraction, rate and odd N; all pass. `test/browser.mjs:88–93` adds runtime checks for imported `.99` infiltration, but that browser suite was not rerun by this reviewer. |
| CS-004 current documents claim pages are unimplemented | **Closed by direct comparison.** | `docs/authoring.md:21` and `docs/letter-plan.md:26` now explicitly identify the pages as implemented and defer acceptance/publication status to the authoritative status document. The latter is intentionally excluded from this packet, so its current assertions were not assessed. |

No additional blocking contract/privacy/licensing defect was identified in this bounded recheck.

## Executed evidence

- Rehashed every entry in `IDENTITY.json`: no mismatches.
- Rehashed every SHA-256 entry in `vendor/manifest.json`: no mismatches.
- Ran `node tools/build.mjs --check` against this packet: simulator, letter and citation cache are current; no generated file was rewritten.
- Ran `node --test test/model.test.mjs`: **12 passed, 0 failed**. Includes numeric schema, normalization and statistical invariants/reference comparisons. These are passing executions, not a replacement for the separate statistical adversary.
- Parsed the included DOI receipts and compared the own-paper author entries to `CITATION.cff`.
- Inspected source, generated entry files, build integration, tests, workflows, metadata, privacy/security/contribution documentation and vendored provenance.

## Metadata, licensing and repository preparation

`CITATION.cff:6–11` lists Randal Cox with `https://orcid.org/0009-0002-3427-7190` and Brad J. Sagarin with `https://orcid.org/0000-0002-1419-9335`. The own-paper record in `data/doi-checks.json` contains exactly those author names and ORCID URLs, in that order. The article reference in the CFF repeats them consistently. The Crossref receipt marks these ORCIDs as unauthenticated: this review confirms consistency with the supplied metadata, not independent identity authentication or coauthor approval. The record still distinguishes advance online publication from final print pagination.

Project licensing remains MIT. Vendor notices and pinned hashes are retained, including the explicit caveat that draft's helper comes from a local working tree rather than an asserted released package. The build's small cite file-origin adapter is commented in source and leaves vendored originals unchanged; this change supports detached use without claiming the upstream release itself contains the adaptation. Generated letter and simulator retain the bundled notices. Exact-byte consistency does not independently authenticate an upstream commit or supply a full transitive legal audit.

The README remains brief, motivates the work solely from the Cox–Sagarin paper, and links directly to the served simulator and letter URLs. This inspection does not establish that those URLs are currently live.

CI and Pages workflows are present and use commit-pinned actions, bounded job durations and limited permissions. CI prepares Node/Python/Chromium, installs the citation validator, validates the CFF and runs the integrated check. The manually dispatched Pages workflow runs checks before packaging only `simulator.html`, `letter.html`, a simulator `index.html` and `.nojekyll`; it does not package the source tree or local reference directory. Deployment write/token permissions are limited to the deploy job, with the GitHub Pages environment specified. These are prepared workflows, not observed successful remote runs. No push, dispatch, deployment, release or journal action occurred in this review.

## Privacy and coherence coverage

The generated HTML has no external script `src` dependency and contains no actual `local-home/` path. No PDF file is in the packet. `.gitignore` excludes `data/*.pdf`, test artifacts and local private review material. Public artifacts link bibliographic DOI records rather than including the supplied paper. This does not establish that an ignored file was never previously tracked; Git history is outside this immutable source packet.

Normal simulator execution uses synthetic numeric settings, a local worker and in-file libraries/cache. The citation inspector's optional cache fetch requires a configured same-origin `data-cache`; the entry pages use the inline cache instead. Its reader-access preferences may use localStorage, which `SECURITY.md` explicitly discloses. External source links are reader-triggered navigation. No upload, analytics or respondent-data intake path was found in inspected application code. No runtime network trace was captured by this reviewer.

The manuscript and simulator retain the central scientific boundaries: hypothetical source rates, fixed incoming N, attrition, source-only screening, independent records, conditional p-value summaries, Monte Carlo directional frequencies, and distinction between human and mixture contrasts. Existing carelessness/simulation precedents are credited. The DOI receipts record metadata checks and the bibliography distinguishes those from scientific-claim verification. I did not independently reread each cited original paper or re-query Crossref; receipt consistency is the accepted scope here.

## Uncovered obligations and acceptance limits

- Actual browser replay, source-panel interactions, saved-file reopening, responsive visual inspection, keyboard/accessibility and runtime network monitoring remain with the functional/visual reviewers. Browser test source was inspected, not executed here.
- This recheck does not certify test sensitivity under mutation; that belongs to the separate test critic.
- Action commit authenticity, package registry availability and successful GitHub CI/Pages execution were not independently verified. Workflow preparation is distinct from live activation.
- Journal figures and scenario links, archival record, final manuscript claims, author declarations, external scientific review and Brad's approval remain author/publication work; software review cannot supply them.
- Repository history, Git tracking state and any eventual publication/package inventory require their own release-time evidence. The packet and Pages allowlist support current privacy boundaries but do not prove history is clean.

The four first-pass issues are closed within the stated evidence. This is acceptance of the inspected repairs and preparation boundaries, not blanket acceptance of all software, hosting, release or submission obligations.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
