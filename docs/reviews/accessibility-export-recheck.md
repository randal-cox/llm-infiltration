# Accessibility/export and axis repair recheck

Read-only bounded recheck. Main frozen candidate: `temporary-review/llm-infiltration-review-6`, IDENTITY.json simulator.html SHA-256 `0bce1bd0102b8c7bb677d21742be82c16767f745f5b802e2b0032305af803bcf`. AXIS-2 needed a subsequent CSS repair; it was rechecked separately against current built simulator SHA-256 `e75c1cf8e18e1e7bd4e1bb1f77c400fa0315c71ed13d417252c4bb5d4b947ad5`, CSS SHA-256 `7c457b35c32fcc94008e4fcdf4603d93ee04aee527efb165b076add7bd210d04`. Candidate files not edited. Isolated ephemeral Playwright Chromium headless shell 1243, direct file URL.

## Rechecked findings

- **A11Y-EXPORT-1 closed in review-6.** Expanded Chart data, observed 102 body rows (51 levels × two analyses), semantic caption and row/column headers. Table includes lower/central/upper p-value and directional interval triplets, population contrast, analysis and untestable fractions. Example first row after rate edit: 0% no screening, 44pp, p=1.95e-14 / 2.26e-10 / 1.88e-7, positive=99.2% / 100% / 100%, negative=0% / 0% / 0.8%. This supplies the missing browser-readable ribbon values. No screen reader session claimed.
- **A11Y-EXPORT-2 closed in review-6.** All probability sliders expose percentage aria-valuetext; N exposes its integer. ArrowRight on b0 changes 60.0% to 61.0% in aria-valuetext. Visible output agrees.
- **AXIS-1 closed in review-6.** Correct isolation sequence replayed: keyboard + to x zoom, actual vertical drag, then axis reset. Contrast pointer reset restores 10/20/30pp y ticks to 0/20/40pp while retaining 40%/60% x ticks. Negative-probability keyboard Enter reset restores 1%/2% y ticks to 0%/2%/4%, retaining x ticks. Waited 500ms after reset.
- **AXIS-2 closed only after subsequent CSS repair.** In review-6, inner tick text had pointer-events:none but its positioned parent wrapper still intercepted pointer clicks (normal pointer click timed out; phone center hit returned wrapper). Builder then added `.chart div:has(>.dygraph-axis-label){pointer-events:none}`. At current built identity above, normal pointer center hits actual p-value button at both 1360px and 390px; normal click succeeds. Actual vertical drag narrows log y range, reset restores full fitted range, horizontal zoom is preserved at both widths. This supersedes neither earlier failed evidence nor its identity.

## Export/UI observations

- New compact bordered export group at top shows Link, Data, PNG, SVG; at 390px it wraps as a complete second box below global controls, without overflow. Native focus outline is visible. Decorative glyphs are aria-hidden; buttons have action-specific aria-label and title attributes. Save simulator control is absent.
- PNG and SVG buttons activated by keyboard Enter both produce successful downloads (download.failure null). Downloaded PNG inspected visually: legible four-chart scientific figure, current individual zoom ranges, source and settings footer, no interface tool buttons. SVG source includes role=img with aria-labelledby title/description, describing four charts, settings, no-screening/screening styles and current zoom.
- Separate source credits disclosure and concise reproduction/export disclosure observed. Full-page 1360 and first-viewport 390 screenshots inspected. No phone document overflow (scrollWidth 390).

## New small finding: A11Y-EXPORT-3 — visible Data label omitted from accessible name

Severity: low. Confidence: source and DOM confirmed in review-6.

Visible export label is “Data”, while aria-label is “Download results as JSON”. Unlike Link/PNG/SVG names, this omits the visible token. Voice-control users targeting the visible word may have difficulty. Change to “Download data as JSON” (or another name containing Data). Reported to builder; any later repair is not claimed by this report.

## Evidence and coverage bounds

- `temporary-review/ux-export-recheck.log`: AXIS-1 successful before/after, review-6 AXIS-2 wrapper failure, slider values,102-row table, export names/title attributes, keyboard downloads.
- `temporary-review/ux-export-desktop.png`, `temporary-review/ux-export-phone.png`: actual new toolbar views.
- `temporary-review/ux-export.png`: inspected downloaded raster; `temporary-review/ux-export.svg`: inspected SVG source.
- `temporary-review/ux-axis-final.log`, `temporary-review/ux-axis-fixed-1360.png`, `temporary-review/ux-axis-fixed-390.png`: post-wrapper-fix successful pointer hits/refit and preserved x zoom.

SVG browser reopening was attempted, but screenshot timed out after 30s despite font readiness; not repeated. SVG's graphical appearance is therefore not independently verified by its own browser screenshot; PNG was inspected and shared SVG content/source structure read. Link clipboard and Data JSON activation were not repeated because earlier accepted behavior was unchanged; names were inspected. No full screen-reader, touch-device, cross-browser, contrast, broad responsiveness, statistical, privacy/anonymity or release acceptance. Existing numerical/source provenance acceptance reused.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
