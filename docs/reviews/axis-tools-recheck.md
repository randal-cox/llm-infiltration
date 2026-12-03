# Axis tools recheck — bounded final delta

Read-only snapshot `temporary-review/llm-infiltration-review-5`, IDENTITY.json simulator.html SHA-256 `5e541e54915b8a67cabe379560491f0527929e9ac9e2e5b456b1606d07d61060`. Isolated ephemeral Playwright Chromium headless shell 1243, direct file URL. No candidate edits or other reviews read. This delta is **not accepted**: two actionable defects were reproduced.

## AXIS-1 — Y-axis reset does nothing after actual vertical drag zoom

Severity: high. Confidence: confirmed on contrast and negative probability charts, by pointer and keyboard respectively.

Reproduce after initial completion at 1360×1000:

1. Focus contrast chart and press `+` to narrow x coverage (labeled ticks 40%, 60%).
2. Vertically drag from chart-relative (160,60) to (170,170). Y ticks narrow from 0/20/40 pp to 10/20/30 pp, confirming actual y zoom.
3. Click the contrast y-axis ↺ button, normally through Playwright pointer action (not forced or DOM-dispatched). Wait 500ms.
4. Y ticks remain 10/20/30 pp; fitted 0/20/40 pp range is not restored. X ticks remain 40%,60%.
5. Repeat on negative probability chart: + first, vertical drag next; y ticks become 1%,2% instead of initial 0%,2%,4%. Focus its ↺ button and press Enter; wait 500ms. It remains vertically zoomed at 1%,2%.

Thus preserving x zoom was observed, but the required y refit failed. Earlier probe ordering (vertical drag then keyboard +) accidentally restored the y range before the reset and was inconclusive. The corrected ordering above isolates the actual reset behavior and reproduces the failure with a post-action wait.

Likely implementation cause, **inference**: src/ui.js:146 attaches listeners once to currently rendered `[data-fit-axis]` nodes. Dygraphs can replace generated ylabel markup during redraw; event delegation from a stable ancestor should avoid stale-node listeners. This cause was not proven by implementation instrumentation; the user-visible failure is independently reproduced.

Evidence: `temporary-review/ux-axis-repro-wait.log`; script `temporary-review/ux-axis-repro-wait.mjs`. Source: src/ui.js:146–149.

## AXIS-2 — P-value reset icon overlaps a tick label and center clicks are intercepted

Severity: medium. Confidence: confirmed.

On initial desktop, button box x=852,y=372.984,width=24,height=24. `elementFromPoint` at its center returns the `4.00e-4` y tick label rather than the button. Normal pointer click retries and times out after 1800ms, reporting that the y tick label intercepts pointer events. At 390px the same collision is plainly visible and center hit-testing also returns the tick label.

The reset icon sits immediately over/against `4.00e-4`; the y-axis title text also crowds the wider log tick labels. Other initial chart reset button centers hit their actual buttons. All four remain 24px square, including phone, which is the minimum small-target size; this finding concerns collision and interception, not target size alone.

Reserve enough independent axis-title space and stacking/hit area so the button and title cannot collide with numeric tick labels. Merely raising the icon above the text would restore clicking but leave the visible overlap.

Evidence: `temporary-review/ux-axis-desktop.png`, `temporary-review/ux-axis-phone-chart.png`; hit logs `temporary-review/ux-axis.log`, pointer failure `temporary-review/ux-axis-repro-wait.log`. Source: src/ui.js:60 (`yLabelWidth:32` and button in ylabel); src/styles.css:15.

## Observed working / preserved

- Actual full-page 1360px and 390px views inspected. No document horizontal overflow at phone (scrollWidth=390).
- Clunky Y-scale menus are removed. Reset icons are visually quiet and live in the actual rotated Dygraph y-axis titles. Contrast/probability placement is visually clean; p-value collision is noted above.
- Compact bordered global controls and exact subtitle remain intact. Buss direct provenance, assumed equal group sizes, and illustrative exogenous preset wording remain visible.
- Quiet Model button appears at upper-right of the gray chart workspace at desktop and phone. Clicking opens `#model`; `document.activeElement` is its `summary`, containing “Model and assumptions”. The left settings Model link is absent.
- No page errors during this delta inspection.

## Evidence / bounds

Screenshots: `temporary-review/ux-axis-desktop.png` (initial full page), `temporary-review/ux-axis-phone.png` (phone full page after interactions and model opened), `temporary-review/ux-axis-phone-chart.png` (native-width chart workspace including log-axis collision), `temporary-review/ux-axis-difference-after.png` and `temporary-review/ux-axis-negative-after.png` (earlier interaction probe, not evidence of successful y reset).

Attempted: 1360/390 visuals, generated button center hit placement, contrast pointer reset, negative-probability keyboard reset, vertical drag on both, x zoom preservation, p-value pointer interception, Model open/focus, source/global/subtitle preservation. Did not repeat unchanged numerical, export, anonymity, full responsiveness or citation acceptance; no assistive-technology session or real touch device. No broad approval inferred from this check.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
