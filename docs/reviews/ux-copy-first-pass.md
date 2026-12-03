# Independent UX, visual, accessibility and reader-copy review — discovery run 1

Reviewed immutable `temporary-review/llm-infiltration-review-1`, identified by its IDENTITY.json. Simulator SHA-256: `13f02a059b12b2b738571c232a5ef004c442d2eb0484a7d3fe83ee885464aad7`; letter: `0d49b1ab170809f1ebd4f744ddb6ee28d4673cfeb46e74d0ad814175ff93e68f`.

Read-only candidate review; no other critics read. Browser: isolated Playwright Chromium headless shell 1243, ephemeral profile, direct file URLs. This is discovery evidence, not test acceptance.

## Findings

### UX-1 — Significance threshold is blank on initial load and reset

Severity: high. Confidence: confirmed.

Open simulator.html directly; inspect Significance α. It has no visible selection, despite calculations using alpha=.05. DOM confirms value `''`, selectedIndex `-1`, and every option unselected. Observed at 390, 800, 1360 and 1920. This conceals a consequential scientific setting. `syncControls()` assigns numeric settings to control values; alpha becomes string `0.05`, but the implicit option value is `.05`. The same mismatch affects every supplied alpha and Reset/preset synchronization. Give options explicit values matching numeric string conversion, while retaining desired display labels.

Sources: src/simulator.template.html:39; src/ui.js:18-19. Screenshots: temporary-review/ux-sim-1360.png, temporary-review/ux-sim-390.png. Probe: temporary-review/ux-interact.log.

### UX-2 — Local standalone source-details inspector fails during initialization

Severity: high. Confidence: confirmed.

Every direct file load of simulator and letter emits uncaught `Supply an HTTP(S) siteOrigin.`. Clicking the default Cox & Sagarin citation does not open Source details; it navigates to the bibliography instead. Browser scrolls down and opens the containing references disclosure; screenshot confirms no panel. Citation inspector's shadow tree remains only its unpopulated shell. Bibliography remains readable, so references are not lost, but the promised interactive source context does not function in the primary standalone delivery mode.

Source: vendor/cite/citation-inspector.mjs:1839 passes `ownerDocument.location.origin` to prepareReferences; :596 rejects the file origin. Screenshot: temporary-review/ux-citation.png; logs: temporary-review/ux-interact.log and temporary-review/ux-review.log. Reproduce in direct file URL by clicking the citation in the controls. Support local origin explicitly or omit siteOrigin when it is not HTTP(S); preserve plain bibliography fallback.

### UX-3 — Letter bibliography heading appears twice

Severity: low. Confidence: confirmed.

Scroll letter.html to bibliography. Two consecutive References headings appear, separated by an empty gap. Template supplies one and compiled endnotes supply another. Remove the redundant template heading.

Source: src/letter.template.html:19-20. Screenshots: temporary-review/ux-letter-1360.png and temporary-review/ux-letter-390.png.

### UX-4 — Literal math syntax leaks into Chen reference

Severity: low. Confidence: confirmed.

Both simulator references and letter references show `Huber’s $\epsilon$-contamination model` verbatim, including dollar signs and backslash command. Other math in body text and equations renders correctly. Normalize this title to Unicode ε for bibliography plain text, or use a supported title-math path.

Source: generated Chen bibliography text/data-ci-bibliography; screenshot temporary-review/ux-citation.png; src metadata is data/citations.json. The issue is visible reader-facing markup rather than a mathematical claim review.

### UX-5 — Hovering controls reflows the control stack

Severity: low. Confidence: confirmed.

At desktop 1360, move pointer onto the Men human-rate slider. Its help paragraph appears in normal flow and moves the Women slider down by 38.78 CSS pixels (y=263.375 to y=302.15625). Similar hidden helper paragraphs exist for all controls; focus also reveals them. This makes adjacent slider targets move as the reader moves between them. Keep required concise context stable, or use a layout that reserves the help space rather than moving the controls.

Source: src/styles.css `.control-help` and `.control:focus-within .control-help,.control:hover .control-help`. Screenshot: temporary-review/ux-hover.png. This is lower priority than missing scientific state or broken local sources.

## Observed coverage and positive evidence

- Simulation completed at all four requested widths: 390, 800, 1360 and 1920, 1000 CSS-pixel viewport height. Four populated charts each had two canvases. Document scrollWidth equaled viewport width; mobile results table has intentional internal horizontal scrolling.
- Read all four full-page simulator screenshots. Plain utilitarian styling is coherent; native sliders are visible, desktop chart pairs align and mobile charts stack. At 800 the sidebar remains alongside a single chart column; at 390 controls become two columns then charts follow. No overlap or clipped page-wide content observed.
- Slider keyboard ArrowRight changed human rate .60 to .61 and displayed 61.0%. Home/End on infiltration selected 0%/100% and updated the table heading. Native model summary opens/closes, and the control-area Model and assumptions link opens the target and scrolls to it. One immediate attribute read in an earlier probe was inconclusive; the fresh repeated probe confirmed normal opening.
- Expanded model and references disclosures; equations display, and the model contains 15 MathML math elements. This is structural accessibility evidence, not assistive-technology validation.
- Table includes semantic row and column headers, expected retained counts, contamination, difference, median p and directional rates. The selected-level table offers a text alternative to chart points; chart role=img names are generic rather than descriptions of the evolving trends.
- Simulator contains no link to letter. Letter links to simulator. No Inator application runtime observed; the named helper libraries occur in the reproducibility disclosure.
- Read letter screenshots at 1360 and 390. Body and equation layout fit both widths with no document horizontal overflow. Draft/author-review material is clearly separated at end of letter; it is author-facing document content, not simulator interface coaching.
- Simulator copy is largely concise and reader-relevant. Assumptions and sampling definitions in disclosure are useful scientific context. “Software and reproducibility” includes implementation/library details; these are not needed for primary controls, but version, local calculations, export reproducibility and licenses are appropriate there. No broad copy rewrite is indicated by this pass.

## Unverified

No screen reader session, operating-system high contrast, browser zoom/reflow at 200–400%, touch hardware, color-vision simulation, external DOI destination verification, clipboard permission flow, downloaded-file reopening, print output, model numerical correctness or long/high-rep performance acceptance. Headless browser may differ from Safari/Firefox and real devices. No claims of full WCAG compliance or publication readiness.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
