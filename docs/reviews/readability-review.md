# Readability and slider review

Bounded independent read-only review of the built simulator. Final identity: simulator.html SHA-256 `6eefd027309d0185acf72e553502d1f84d6a7b47e8ca1213f9d2b20b145cc26d`; src/styles.css SHA-256 `d901cc429c533a5c1e5e911779dff564eedbec5c4d1ac0bca1b12a5ffdce47e8`.

## Result

No remaining actionable readability or layout defects found in this slice. The larger labels fit the chart gutters and captions at 390, 1280 and 1360 CSS pixels. Blue slider tracks and thumbs are consistent, with pointer and keyboard behavior retained. The four lower disclosures align with Chart data at every tested width.

## Observed evidence

- Isolated ephemeral Chromium headless shell 1243, direct standalone file, default browser scale; actual full-page renders at 390/1280/1360 and final native-size chart/disclosure viewport screenshots inspected.
- Document scroll width equals viewport width at all three sizes. Tables retain intentional internal horizontal scrolling. At 1280, the selected-level table requires horizontal scrolling to reveal its final column; its larger text remains readable.
- Enlarged percentage/log tick labels, x/y titles, reference annotations, legends, chart captions, controls, status and disclosure summaries fit without new overlap. The shorter x-axis title fits phone charts. Wide numeric y labels remain separate from the vertical axis title and reset control.
- Initial discovery found automatically reduced MathML script text below 11pt. Builder added a MathML descendant floor. Final recheck with Model open found no MathML descendant below 14.66 CSS pixels (11pt is approximately 14.667px). Ordinary UI uses the same floor; canvas reference annotations are 15px. This is DOM/source evidence, not a measurement of physical print size.
- Visible sliders have blue filled tracks and circular blue thumbs with pale remaining tracks. ArrowRight changed human rate to 61.0%, preserving its visible/accessibility value and fill. Pointer click changed exogenous rate to 28.0%, with corresponding fill update. Native range input semantics remain intact.
- PNG download after control changes was inspected: four charts, labels, figure captions and three-line footer fit, including the longer settings line. The export source uses 15px base/footer text. No clipping found in the downloaded figure.
- Disclosure alignment measured: at 390 all five rows start x=10 with width=370; at 1280 x=312,width=946; at 1360 x=312,width=1026. The layout is visually coherent with the chart workspace.
- Software-license source heading is “Contamination Explorer — MIT”. Last sidebar fieldset has no bottom border or trailing margin/padding in the inspected final CSS.

## Coverage limits

Safari itself was not operated; Chromium visuals and explicit WebKit slider CSS were inspected. Actual Safari default-zoom appearance therefore remains unverified by this reviewer. No real touch hardware, assistive-technology session, print-size evaluation or new scientific/numerical review. Citation-inspector shadow UI was not independently exercised in this bounded slice; prior accepted behavior and the builder's adapter checks were not repeated. No publication or submission approval inferred.

One inspection script stopped at its final license disclosure click because the selector matched nested summaries; all requested screenshots, slider tests and figure download had already completed. This was a review-script selector issue, not a product defect. License heading and final border rule were checked directly in source.
