# Layout controls and preset-help review

Bounded independent read-only review of current built simulator.html SHA-256 `a56d2a56f4efa9b34c31f50f620d15f3684d48b1d6e97975688d25292d63bef8`; template `cdc8db03882ecc20a8cfd8e02c4af7188948de982e53227936f687a8573c77fa`; CSS `d7fb41e42dbf03cfa373d92c120809d53b1829310b66ee34a0cb00f4a095ee56`.

## Result

No new actionable layout, copy or accessibility defects found in this bounded delta. Preset/reset controls fit above the sliders; the chart toolbar remains coherent at phone and desktop. Preset help, source citation and both tables' column descriptions work as inspected.

## Executed and observed

- Actual standalone page operated in isolated ephemeral Chromium headless shell 1243 at 390×1000 and 1280×1000 CSS pixels. Full-page screenshots plus native-size help/source screenshots inspected. No page-wide horizontal overflow or page errors observed.
- Sidebar box clearly groups Exogenous preset, Reset and the help control. The relocated chart toolbar groups Fit all charts and exports, with Model at the right. At phone width toolbar wraps into two tidy rows. The shared chart legend remains visible; repeated empty panel legends are absent. Charts and labels fit without new clipping. P-value floor footer is removed as requested.
- Preset help opens through pointer click and keyboard Enter. At phone, its 220px box remains within the viewport (x=141,right=361); at desktop x=38,right=258. It overlays nearby controls while open, as a deliberate anchored help disclosure. Clicking the same native summary closes it. Escape does not close this ordinary details disclosure; Escape is not required for click-triggered native details, and it is not presented as a modal.
- Neutral help explains equal 50% exogenous rates; changing to Reversed human rates updates the text to the group-label exchange explanation. Buss provenance and assumed equal group sizes appear in the help; the bottom Simulation fieldset no longer repeats them. Wording is reader-relevant and distinguishes illustrative exogenous presets from empirical calibration.
- Buss citation in the help opens the source-details modal on phone and the source-details popover on desktop. Title, author list and reference display correctly. Source title observed: “Sex Differences in Jealousy: Evolution, Physiology, and Psychology”.
- All eight selected-level column headers and all seven chart-data column headers have tabindex=0, title and aria-description. Descriptions distinguish population contrast, retained contamination, retained N, testable-only p-value summaries, all-sample directional denominators, untestable treatment and the two interval meanings. Focusing the last chart-data header automatically scrolls its container horizontally to expose it. Descriptions are precise and useful, with no development narration.
- Native select replacement chevrons are visibly inset rather than touching their right borders. Selected text does not collide with arrows in the tested preset, alpha or sample-count controls. Input labels and export names remain intact.

## Bounds

No statistical mechanism, full export replay, cross-browser/Safari, screen-reader, touch hardware, hover-tooltip timing or unrelated earlier acceptance was repeated. Native title and aria-description presence/focusability were checked; actual assistive-technology announcement was not. Desktop source-details uses a popover, not an open dialog attribute; verified through :popover-open and screenshot. No release/publication approval inferred.
