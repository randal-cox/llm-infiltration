# Reviewer artifact — independent anonymity and parity inspection

December 3, 2026. Candidate: immutable `temporary-review/llm-infiltration-review-4`, identified by `IDENTITY.json`. Every listed hash matched. No candidate file was edited, no executable attack payload was constructed, and no browser security test was run. Scope was the newly generated `simulator-review.html`, its build derivation, structural saved-copy behavior, and the small `aria-invalid` repair. Prior CS-001–004 acceptance is reused; unchanged security/library matters were not broadly re-audited.

## Result

**No blocking finding within this bounded scope.** The reviewer artifact removes the requested direct author identifiers and the motivating paper record while preserving the public simulator's calculation/UI implementation. This supports a detached reviewer copy; it is not a guarantee that a motivated reader cannot infer authorship from public context.

## Executed checks

- Rehashed every `IDENTITY.json` entry: no mismatches.
- Ran `node tools/build.mjs --check`: public simulator, letter, reviewer simulator and citation cache are current, without rewriting.
- Ran `node --test test/packaging.test.mjs`: **3 passed, 0 failed**.
- Independently parsed both simulators' generated HTML and compared controls, styles and embedded script blocks rather than relying only on the packaging assertions.
- Parsed the reviewer's actual inline citation cache using a JSON decoder; searched full raw/HTML-decoded bytes and decoded embedded citation CSS for author identifiers; inspected links and embedded license texts.

## Evidence ledger

| Obligation | Evidence and conclusion |
|---|---|
| Separate generated artifact | `tools/build.mjs:61–66` builds `simulator-review` from the same simulator template. It removes the explicitly marked own-paper prose before citation compilation, rather than hiding rendered text with CSS. The output has an anonymous review-mode marker. |
| Names, ORCIDs, username and own DOI | No case-insensitive match for Randal, Sagarin, the whole word Cox, the identifying own-DOI suffix, or either supplied ORCID in the complete raw or HTML-decoded reviewer artifact. This covers comments, visible markup, scripts, metadata, cache and notices. The embedded base64 citation CSS was decoded and checked as well. Omission-marker comments do not remain. |
| Whole own-paper record removed | `tools/build.mjs:63` filters the motivating paper record by DOI before compiling citations and before serializing the inline cache. The generated reviewer cache parses as 10 records and contains no own-paper title, authors, identifier or provenance record. This is deletion from the data supplied to citation inspection, not merely omission from the reference list. |
| References and links | Parsed reviewer anchors comprise local fragments and cited third-party DOI URLs. No link to letter, author profile, project repository, public simulator, own paper or author-owned served-page address was present in anchor attributes. Buss attribution remains. Source details retain the necessary third-party metadata/provenance. |
| Public/reviewer calculation and UI parity | Both outputs contain five script blocks. The saved-settings block, simulation-worker block, Dygraphs block and combined model/chart-range/UI block are byte-identical between them. Controls (including their attribute values and order) and style blocks are also identical. Only the final citation-inspector module/cache differs among script blocks. Build source inserts the same inspector implementation with a page-specific cache. Meta review-mode, citation namespace, source prose/reference contents and root copyright attribution are deliberate differences. |
| Root copyright request | `tools/build.mjs:71` changes only the author-identifying root copyright line in the reviewer artifact to “The authors (identities withheld for peer review)”. The full root license with that single substitution is present. MIT permission and warranty language remains. This is the author's expressly requested artifact adaptation; it is not a general claim that a distributor may remove someone else's attribution. |
| Third-party notices | HTML-decoded reviewer output contains every supplied third-party license text byte-for-byte: Dygraphs, draft, KaTeX, cite and cite's third-party notice file. Contributor organization names remain intentionally, as requested. The reviewer artifact has no hidden substitution of those notices. |
| Saved-copy behavior, structural | `src/ui.js:17` reads review mode from the meta element. `src/ui.js:162–169` clones the current document, embeds only numeric validated settings with HTML-safe JSON escaping, clears chart/results presentation, and chooses `simulator-review.html` as download filename in reviewer mode. Cloning preserves the anonymous marker, already filtered cache and adapted notices. No code path reloads the public artifact or reintroduces the excluded citation. This is source/structure evidence, not an observed browser reopen. |
| Small accessibility repair | `src/ui.js:137–138` now sets the explicit value `aria-invalid="true"` for nonfinite edited input and removes it on valid finite input. Reset/sync removes the attribute. `test/browser.mjs:77–80` asserts the explicit true value and reset removal; that runtime test was inspected, not rerun here. This closes the requested empty-value semantic repair, without claiming a fresh whole-accessibility review. |

## Anonymity limits and delivery boundaries

- **Share the detached reviewer HTML, not this repository packet.** The source tree, public pages, README, root LICENSE, citation receipts and CITATION file intentionally identify the authors. This report also includes local review paths and is not part of the anonymous reviewer artifact.
- **Origin can identify an otherwise anonymous file.** “Copy settings link” copies `location.href`; serving the reviewer file under an author-owned account or sharing a local path can reveal identity through the URL. The generated content does not turn its hosting address into an anonymous address. Sending the detached file through the journal's review system avoids depending on an author-named hosting URL.
- Third-party authoring-library credits remain. A reader could investigate those projects, search matching prose, recognize the research scenario, or compare the public counterpart. Removing direct identifiers is useful but does not prevent contextual reidentification. No stronger anonymity promise should be made.
- Saved-copy serialization preserves artifact content structurally. Browser export/reopen and screenshot/network metadata were not executed or inspected by this reviewer; the dedicated functional critic's relevant evidence is still needed for that runtime obligation.
- Private PDFs, personal browser profiles and external records were not accessed for this task. No push, publication, journal upload or release was performed or accepted.

The identified reviewer artifact meets the requested direct-content anonymization and shared-code boundaries on inspected evidence. Broader blind-review suitability depends on how the authors package and deliver it, and remains distinct from author approval or submission acceptance.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
