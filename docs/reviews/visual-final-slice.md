# Visual and reader-copy review — final UI slice

Read-only review of immutable `temporary-review/llm-infiltration-review-4`, using its IDENTITY.json. Reviewed simulator.html SHA-256 `ae93ba31acad59c0b74a8e0b849644c8701a9def5082c9a58176fdcee0258303`. No implementation edits and no other reviewers' reports read.

Scope: the section resets, subtitle/provenance copy, compact global controls, chart fitting/full-range choices, and chart zoom interactions. The accepted numerical mechanism was not reassessed. Reviewer identity/privacy variant was outside this assignment.

## Result

No new actionable visual, copy, or interaction defects found in this bounded slice. The requested changes are visible and usable at the tested desktop and phone widths. This is not a claim of complete accessibility, statistical or release acceptance.

## Attempted and observed

- Opened simulator.html directly by file URL in isolated Playwright Chromium headless shell 1243, ephemeral browser profile. No page errors observed.
- Inspected actual full-page renders at 1360×1000 and 390×1000 CSS pixels, plus the phone's first viewport at native width. Page scrollWidth equaled viewport width at both sizes. The phone global box is x=18, y=74, width=354, height=117; its selector and both buttons remain inside its border. The desktop box is compact and visibly groups the preset, Reset and Fit all charts controls.
- Exact subtitle observed: “Detecting contamination with imperfect screening.”
- Reset icons appear quietly to the left of all six section headings, with specific accessible names and matching titles. On phone, headings wrap naturally without overlap. Icons are 35px high on phone and 25px on desktop.
- Changed human rate, exogenous rate, screening sensitivity, incoming N, selected infiltration and seed to nondefault values. Clicked each corresponding section reset in turn, recording all control values after every action. Each restored its own section to defaults while preserving the outstanding changes in other sections. The selected-infiltration reset updated the table without restarting the simulation. Default alpha is visibly .05.
- Initial contrast uses useful plot height: ticks are 0, 20 and 40 pp with the 43 pp signal near the top, rather than occupying an unused −100 to +100 range. The rare reversed-result plot fits approximately 0–4%, exposing its 0–2% estimated frequencies and interval shape. The two directional charts visibly carry different y scales, each clearly labeled. This is appropriate for exploring rare signals; full-range options remain available for common-scale comparison.
- All four Y scale selectors were changed to their full-range options. Contrast displayed −100 to +100 pp ticks; both directional plots displayed 0–100% ticks; p-value displayed the full log range. Fit all charts returned all four selectors to Fit results and restored full x coverage.
- Dragged across the contrast chart. X tick coverage narrowed from 0–80% labeled ticks to approximately 10–40%; double-click restored the original coverage. This tests the common Dygraphs interaction path on one chart, rather than claiming four distinct drag tests.
- Focused each of the four chart containers in turn. `+` narrowed visible x tick coverage to the middle range; `0` restored the original coverage on every chart after its own zoom. `-` expanded the contrast chart after `+`. Focus styling and the concise visible keyboard instructions are present. Keyboard zoom changes x coverage; fitting/full-range selectors control y coverage.
- Source inspection confirms one `plotRange` helper feeds all chart types through `fittedRange` and createGraph. Presentation bounds do not modify simulated values. This was an implementation-route check, not a new numerical audit.
- New default provenance text cites Buss et al. directly, distinguishes assumed equal group sizes, and describes exogenous presets as illustrative. The model disclosure further calls 101/101 a planning assumption rather than a reported Buss group split. It retains the Cox–Sagarin attribution only as additional contextual provenance in the ordinary simulator. No new developer narration or self-justifying copy was introduced by this slice.

## Screenshot and probe evidence

- `temporary-review/ux-slice-desktop.png` — initial full-page 1360px view.
- `temporary-review/ux-slice-phone.png` — 390px full page after section-reset/scale/fit interactions returned the defaults.
- `temporary-review/ux-slice-phone-top.png` — native-width phone first viewport with the compact global box and section icons.
- `temporary-review/ux-slice-zoom.png` — contrast drag zoom in the desktop viewport.
- `temporary-review/ux-slice.log` — initial DOM state, six section-reset state snapshots, drag/double-click, full selectors and Fit all results, page errors.
- `temporary-review/ux-slice-keyboard.log` — independently zoomed and reset each of the four charts through keyboard + then 0; phone box geometry.

## Not attempted

Intermediate/wide widths were not repeated for this bounded slice; the assignment requested desktop and 390px. No real touch device, screen reader, Safari/Firefox, high contrast, browser zoom, print or export reopening. No new model/statistical review, DOI verification, reviewer anonymity/privacy audit, release or journal-submission acceptance. Drag/double-click was exercised on the contrast chart only; all four received keyboard +/0 and full-range selector checks.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
