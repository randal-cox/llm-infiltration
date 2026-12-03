# Accessibility/export review — source discovery

Read-only source review of src/simulator.template.html, src/ui.js and src/styles.css during the compact export implementation. No implementation edits. Existing statistical and unchanged visual reviews are not repeated. Browser/axis repair verification awaits the builder's ready artifact; the export implementation was not yet present in the source inspected. This is a discovery report, not final acceptance.

Source read identity (SHA-256): template `967f6b398e8ef29e4658f9a3923416420771e425ea756c761452c0a50e3e7b84`; UI `00f556453b69a5be0fc070ef3e7db89354ac525888eb54a9103663abaaea3edb`; styles `0a1d52dc240b968bff8c4342f57057d9df3862643c16a6305d88db069dc5e954`. Source may change during the builder's work; these observations do not identify a final generated artifact.

## A11Y-EXPORT-1 — Ribbons lack a readable text equivalent

Severity: medium. Confidence: confirmed by source structure.

All four chart containers are named groups with keyboard controls, and selected-level semantic table rows expose contamination, expected N, contrast, median p and directional frequencies. This is useful partial coverage. However, the plotted p-value 10th/90th percentile endpoints and directional confidence interval endpoints are not exposed in that table or another browser-readable equivalent. The generic group names and axis ticks do not describe the evolving series or their uncertainty. A reader who cannot see the canvas cannot retrieve the information conveyed by the ribbons from this interface. JSON download contains the raw data, but requires interpreting a data file outside the interface.

Recommendation: an accessible Chart data disclosure with 51-level table(s), semantic headers, both analyses and the plotted interval endpoints. This provides actual equivalent values without generating unsupported trend narration. The same text table can support the new PNG export's in-page alternative. Ensure scrolling regions can be keyboard focused and have a meaningful label if needed.

Source: src/simulator.template.html chart group markup and selected table container; src/ui.js renderSelection, which renders median p and central directional rates only.

## A11Y-EXPORT-2 — Sliders expose raw probabilities rather than displayed percentages

Severity: low. Confidence: confirmed by source; actual assistive-technology announcement unverified.

Rate, detection, retention, allocation and infiltration sliders range 0–1. Their visible outputs show 60.0%, 17.0%, etc., but no aria-valuetext is set, so the accessible native value remains e.g. 0.6. This is interpretable as a probability but inconsistent with the reader's visible unit and may be announced as an unhelpful fraction. N is already an integer count and needs no percent wording.

Recommendation: set aria-valuetext from the same formatter used by visible output for probability sliders, on initial synchronization and change. Preserve native min/max/value behavior and the visible labels.

Source: src/simulator.template.html range inputs; src/ui.js syncControls and changed.

## Existing accessibility observations

- All existing form controls have associated labels; fieldsets distinguish human/exogenous Men and Women labels. Reset icons have specific action names and concise matching titles. Axis reset buttons have chart-specific names rather than a bare glyph. Model uses a visible label and transfers focus to the opened summary.
- Charts are now role=group rather than role=img, so their nested reset buttons can remain exposed. Keyboard +/−/0 instructions are linked via aria-describedby. Native summaries, selects, buttons and sliders provide keyboard semantics.
- Helpful input descriptions are referenced by aria-describedby. The desktop help is focus/hover available and has Escape dismissal logic. No new unnecessary developer narration was identified in this bounded source sweep.
- For new export controls, each actual button should have action-and-format accessible naming; decorative icon children should be aria-hidden. Link/Data/PNG/SVG visible abbreviations can remain compact. Native title may supplement but must not supply the sole accessible name. SVG export should include title/description and appropriate image semantics; in-page chart data should remain the readable equivalent for raster output.

## Pending / not attempted

Awaiting current built identity before actual top export bar, tooltip/focus, disabled-state, export SVG semantics, axis repair and desktop/phone checks. No screen reader session, real touch hardware, full WCAG audit, new statistical assessment, external citation check, anonymity/privacy acceptance or release acceptance.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
