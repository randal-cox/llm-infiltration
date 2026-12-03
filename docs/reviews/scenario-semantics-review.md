# Complete-scenario semantics smoke review

Bounded independent read-only review of simulator.html SHA-256 `b55cca0309ffaf5f83eb8a78bb8b7979cd301b54aaaded8f00d407be69ae0ea8`; model `dd4b6c8dfb6fd1c49f5094d007634424b9c6c9711144cf6a1458934a3952c7cc`; UI `9675f17ebcb1658a14bde270b09741ed536ed4e51edb7975ac938dffcf1a9fbe`.

No actionable findings in the requested scenario delta.

- Fresh direct-file load selects Reversed human rates, with human .60/.17, exogenous .17/.60, screening .80/.95, N=202, share=.50, selected infiltration=.26, alpha=.05, samples=500, seed=1992.
- Changing detector sensitivity to .40 changes Scenario to Custom. Also changed human rate, infiltration and seed. Selecting Reversed human rates restores every captured control to the full defaults, including detector sensitivity, human rate, selected infiltration and seed; its exogenous pair is .17/.60.
- Selecting Equal, 50% each restores the same complete defaults with exogenous .50/.50. Separate infiltration and seed departures each produce Custom. These are runtime checks; no new statistical mechanism review was performed.
- Reversed help describes exchanging the human group rates; neutral help describes equal 50% response probability. Both retain direct Buss provenance, assumed equal group sizes and illustrative-preset wording. Selector title accurately says it loads a complete example and manual changes are labeled Custom. The global Reset button is absent; section resets remain.
- Actual completed new-default plots inspected at 1280px and fresh 390px. Contrast reversal, p-value rise/fall and directional charts use the existing readable layout without obvious new text clipping. Fresh phone document scrollWidth equals 390px viewport width. Earlier accepted layout evidence is otherwise reused.

Browser: isolated ephemeral Chromium headless shell 1243, direct standalone file. No Safari, screen-reader or new export/scientific acceptance claimed. An initial phone screenshot taken immediately after resizing a desktop page with a focused seed control was 448px wide; a separate fresh 390px load measured 390px document width and showed no persistent overflow. The immediate-resize capture is not treated as evidence of a product defect.

## Final header/help cosmetic delta

Rechecked built simulator SHA-256 `3ee5fae3c443310f798db9e4ae46c60ec7016de787e8d3869d7a9d6db1000190` at 390px and 1280px. Header icon, title, version, subtitle and compact “500 × 51 · Complete.” badge fit without document overflow; badge wraps beneath the heading on phone and stays at the upper right. Help remains at the right of the shared legend. Pointer click opens its concise zoom/keyboard disclosure at both widths and the same summary closes it; native title includes the instructions. Open help fits within the viewport. No new actionable finding. Prior scenario evidence and limits remain unchanged.
