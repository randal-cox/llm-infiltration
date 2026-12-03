# Current status

December 3, 2026. **0.0.0 — Preview** is the coauthor-review candidate. **0.1.0 — Initial Exploration** waits for author prose edits and acceptance. This is not a journal submission or publication-ready manuscript.

## Implemented and locally integrated

- `letter.html`, standalone `simulator.html`, and programmatically derived `simulator-review.html`. The simulator never links to the letter. The reviewer copy removes direct author identifiers and the self-citation record while preserving calculations and controls.
- Four coordinated charts, source-specific human/exogenous response rates, imperfect screening, fixed incoming group counts, seeded paired simulations, probability-ordering two-sided Fisher tests, sampling percentiles, Wilson Monte Carlo intervals and explicit untestable samples.
- Fitted initial chart ranges, pointer/keyboard zoom, section resets, y-axis reset icons, complete scenario presets above the sliders (reversed human rates at startup), chart-area Link/Data/PNG/SVG/Fit/Model actions, explanatory button hovers and accessible names, percentage slider announcements, and a full-series chart-data table including interval endpoints. All interface text has an 11pt CSS minimum; sliders use explicitly blue tracks/thumbs. Table headings have explanatory hovers and accessible descriptions. The global Reset was removed because complete scenario selection restores example parameters. Software credits and licenses have their own disclosure.
- SVG exports preserve current chart windows and include settings, vector curves, intervals and provenance. PNG rasterizes the same SVG at 2880×2200. Standalone HTML saving was removed at the author’s request.
- Shared draft.inator formula rendering and cite.inator references, DOI metadata receipts and annotated bibliography, MIT license, both author ORCIDs in validated `CITATION.cff`, build freshness checks, independent numerical fixtures, CI/Pages workflows and bounded review policies.

## Accepted local evidence

- Nineteen numerical, chart-range and packaging tests pass. The independent exact-rational reference fixture is current. A statistical adversary independently compared 52,900 Fisher tables (maximum reported absolute discrepancy approximately 2.45e-14); this is bounded evidence, not proof for every possible table.
- Browser tests pass for detached/offline files and local HTTP, four populated charts, real horizontal/vertical drag and reset, keyboard zoom, isolated section resets, equations/citation panels, JSON export, SVG/PNG download and reopening, zoom/settings metadata, reviewer numerical parity and 390/768/1280/2560px widths. No automatic remote-resource requests or runtime errors were observed in the tested flows.
- CFF metadata validates against schema 1.2.0. Vendored bytes match the recorded provenance manifest. The original paper PDF, local environment, test images, downloads and private review originals remain ignored.
- Statistical, functional, contract/privacy/licensing, literature/coherence, UX/copy/accessibility and test-sensitivity reviews are preserved under `reviews/`. Six deliberate statistical mutations are now caught by the tests. Initial coverage omission of build/test files is recorded and was corrected in later review packets.

The final minor label-in-name finding (A11Y-EXPORT-3) was corrected to “Download data as JSON” and verified in source and the built page. All actionable reported findings were repaired and rechecked: off-grid settings, empty seed handling, local citation panels, blank alpha, duplicate/raw bibliography markup, moving hover help, unsafe settings serialization, missing notices, direction wording, chart reset persistence and pointer interception, readable interval alternatives and slider announcements. Public review copies redact local filesystem paths; unmodified originals are retained locally outside Git.

## Limits and next stage

Local browser evidence uses isolated Chromium headless shell 1243. Safari, Firefox and actual screen-reader use are unverified; no accessibility certification is claimed. Direct identifier removal cannot guarantee anonymity against context or source-code matching. Provide the detached reviewer HTML, not an identifying hosted URL.

The letter needs the authors’ rewrite, framing and figure selection, declarations and AI-use disclosure. Model scenarios do not estimate current LLM infiltration or detector calibration. The model excludes clustered/duplicated responses, unequal group infiltration and outcome-dependent screening.

The author has authorized publishing Preview to the supplied GitHub repository and serving the public simulator for coauthor review. Remote CI and deployment are separate checks; their current results are visible in GitHub Actions rather than inferred from local tests. The supplied paper PDF is not published. No journal submission, archive DOI or 0.1.0 milestone completion is claimed.
