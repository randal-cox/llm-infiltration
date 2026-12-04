# 0.1.0 cleanup — independent reader / visual discovery

Date: 2026-12-03. Fresh-context, independently sampled same-chat adversary. This is a raw discovery report preserved before builder adjudication. No source fixes were made. Covered roles: reader-copy/coherence, visual/accessibility and the affected paper-output contract. Statistical correctness, broad security/licensing and test-mutation sensitivity belong to other reviewers.

## Frozen artifact and data boundary

Reviewed only public source and synthetic fixtures in the supplied 156-file packet. Manifest SHA-256: `e6571bdf6bc4ebe44b715b5473a55c9cb3bbb623034f75271dc6c3e3567aa9d2`. All 156 file hashes matched both before and after execution. Node development dependencies were supplied via the packet's external node_modules symlink and are outside the source identity. Browser/runtime binaries and the bundled PDF tooling were used as execution dependencies, not as an additional product source.

Excluded and never read: actual local manuscript, baseline, editorial history, supplied paper PDF, actual-workspace screenshots and selected public `letter-preview.html`. No owning-repository source, live server or user browser was inspected or changed. All runtime writing occurred in a new synthetic temporary workspace; the only owning-repository write was this authorized raw report.

## Findings

### RRC-001 — P2 / medium: p-value paper legend leaves two shading meanings ambiguous and omits the line statistic

Confidence: high for the observed rendered content; medium for the resulting reader confusion. Affected scope: single p-value paper Figures in HTML and printed caption/artwork output. This is interpretation metadata, not an allegation that numerical values are wrong.

Preconditions/actions: render a supported `chart:pvalue` Figure with a brief caption that does not already explain every graphical encoding. The independent probe used N=20, 100 replications, seed 1992 and the caption “Explorer settings are as described in the text.” Inspect the actual chart and its generated prose legend.

Observed: the caption says “Shaded bands show the 10th–90th sampling percentiles among testable samples.” The plot simultaneously contains blue/red sampling ribbons and fixed horizontal yellow/blue/green p-value threshold shading. The latter is not a sampling interval. Neither the prose legend, title, axis nor single-figure SVG identifies the plotted blue/red lines as medians. Consequently a reader cannot establish the central statistic from the figure alone, and “Shaded bands” can describe the wrong visible shaded region.

Evidence: `editor/figures.mjs:20–24` generates the sole prose legend; `src/figure-export.js:21` suppresses the former median/log-scale explanation in single-Figure mode; `src/figure-export.js:25` draws the fixed threshold background bands; `src/figure-export.js:35–36` separately draws the sampling ribbons and central statistic. Actual panel screenshot `pvalue.png` and rasterized PDF page `pdf-5.png` visibly contain both shading encodings; `pdf-3.png` contains the sole printed caption. Probe and assets are retained in the private temporary evidence directory named below.

Expected: retain one concise prose legend while identifying the lines as median p-values and identifying the blue/red ribbons specifically as the sampling percentiles. Either explain the fixed threshold background separately in that same legend or omit that decoration in paper plots. No parameter/data/recompute UI or new legend header is needed.

### RRC-002 — P3 / low: shipped synthetic figure fixture retains contradictory and duplicated legacy legend prose

Confidence: high. Affected scope: public fixture and any screenshots/specimens generated from it, not proof of an actual private-manuscript defect.

Preconditions/actions: render the packet's `test/fixtures/figures.md` through the actual `renderDocuments` path. The probe did so without editing the fixture.

Observed: Figure 1's stored caption still says “Blue solid: no screening. Plum dashed: screening.” The new generated prose then says the dashed line is red, yielding two series legends with conflicting color names. Figure 2 states the Wilson interval explanation in its stored caption and receives the same explanation again from the new generated legend.

Evidence: `test/fixtures/figures.md:5` and `:7`; actual resulting captions are preserved in `result.json` under `shippedFixtureCaptions`. The renderer's unconditional generated suffix is `editor/figures.mjs:22–24`.

Expected: update the synthetic fixture's author-supplied captions to complement the newly generated legend, preserving the source-specific substantive caption and avoiding duplicated series/interval prose. Arbitrary user captions should not be silently rewritten. This is a narrow fixture-maintenance correction.

## Executed coverage ledger

| Obligation | Executed / inspected result |
|---|---|
| Packet identity | 156/156 source hashes matched before execution and after; manifest hash above. |
| Relevant automated tests | `node --test test/figure-renderer.test.mjs`: 9 passed, 0 failed. No fault injection in this reviewer scope. |
| Build freshness | `npm run build:check`: citation JSON and both standalone simulator distributions current; no generated file rewritten. |
| Actual reading HTML at 390 / 768 / 1280 / 2560px | Operated real generated synthetic page in headless Chromium 153.0.8010.12. No horizontal document overflow at any width; plot widths 350/648/760/760px. One visible prose series legend in each newly supplied short-caption Figure; no parameter/data/recompute controls, table, button or disclosure within the figures. Bold Figure number and italic title remain before artwork. All four synthetic panel screenshots visually inspected. |
| Actual editor integration at the same four widths | Started a separate temporary loopback editor with only the new synthetic documents. Preview generated identical legend text. Top-level and preview scroll widths equaled their viewport widths. Four screenshots visually inspected. Existing editor preview buttons/copy remained concise; no new developer narration in the affected captions. This did not replay the whole editor feature suite. |
| Pointer and focus Figure previews | At all four widths, actual pointer hover opens the p-value reference preview and Escape closes it. At all four widths, focus opens the first Figure preview, canonical caption is its accessible description, Escape closes it, and Enter reaches the canonical figure. All four focus-preview screenshots visually inspected. Preview rectangles stayed within the viewport. |
| References | Computed screen style is centered, weight 700. Print style is break-before:page. The actual PDF's page 2 begins with References; the heading is centered at x=305.99pt on a 612pt page and uses AvenirNext-Bold. |
| Print caption/end-figure contract | Actual Chromium print-CSS PDF generated from the synthetic HTML and rasterized. Six pages: prose, References, caption page, and three separate artwork pages. All six page images visually inspected; white backgrounds, no clipped/overlapping text, no editor controls, no embedded series header/settings/data/recompute. Canonical under-chart captions hidden in print; their exact text appears once on the dedicated caption page. |
| Automated accessibility | Four actual generated-page axe scans, WCAG 2/2.1/2.2 A/AA and best-practice tags, no rules or regions excluded: 0 reported violations at every width. Incomplete checks retained: color-contrast (40/42/41/41 nodes respectively) and label-content-name-mismatch (1 node at each width). Incomplete is not a pass. |
| Browser errors / networking | 0 pageerrors and 0 attempted external HTTP(S) requests. Four opaque-frame autofocus restriction console messages recorded during editor launches. No claim of zero console diagnostics. |
| Scientific / delivery contract inspection | Inspected single-Figure data/static SVG boundary, prose generation, print captions, references styling, detached renderer and tests. No new worker/recompute/settings UI was introduced into paper figures. Full standalone numerical/offline/anonymity contract was not independently rerun in this bounded reader review. |

## Reused evidence and limits

Reused the accepted `docs/reviews/reading-repair-verification.md` evidence for unchanged automatic source/preview alignment, long hover-caption PageDown/End/Home behavior, anonymous preview capability binding and exact original-wording comparison. Reused `docs/reviews/editor-reader-recheck.md` and `figure-repair-verification.md` for unchanged editor/dialog repairs and broader whole-interface integration. These are independently sampled prior receipts, not fresh executions by this reviewer. No reason was found to repeat their full campaigns for the compact-legend / References CSS delta.

The phone plot fits, but SVG labels scale with the complete artwork (15 SVG units become about 6.9 CSS px at 350px plot width); fine axis reading at that width benefits from browser zoom. This is retained as a visual limit rather than treating no-overflow as universal legibility or adding a new minimum-font requirement to the accepted compact layout.

Not executed here: Firefox/WebKit, native Safari, actual screen-reader speech, physical touch or printer hardware, full simulator matrix, broad dependency/license audit, empirical/scientific calibration, actual-manuscript prose/anonymity, remote CI/Pages, author approval, release or submission. The PDF is a real Chromium print-CSS specimen produced through Playwright's `page.pdf`, not a test of the product's separate `createPDF` subprocess/direct-download path. It does not close the already recorded intermittent native-PDF CI failure or certify PDF accessibility.

Private raw evidence: `[private synthetic reviewer evidence]` contains reviewer scripts, generated synthetic HTML/PDF, 4-width screenshots, six PDF raster pages, axe JSON, result/hover receipts and synthetic editor workspace. The report remains discovery, pending builder adjudication and affected independent verification.
