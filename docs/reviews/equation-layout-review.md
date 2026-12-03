# Displayed equation number alignment

December 3, 2026. Bounded implementation and verification of the user-reported equation-number wrapping defect. This is not an independent review of my own repair. Shared stylesheet SHA-256: e5330664651fdf1c525df63024d8ebf5f12bc6b7cebdaf6abe21b24930663830.

## Cause and repair

The draft renderer emits native display MathML inside a span, followed by the equation number. Ordinary inline flow allowed the block MathML and trailing number to occupy different lines. The shared stylesheet now uses a three-column grid with equal side gutters: the centered math occupies the middle column, and its number is vertically centered in the right column. The formula body alone can scroll horizontally when needed; the number remains visible and the page width stays bounded. The number retains the 11pt minimum. Vendor bytes, formula source and number assignments are unchanged.

The phone check also exposed a pre-existing long bibliography reference extending past the viewport. Scoped overflow wrapping on .citation-endnotes prevents that reference/DOI from enlarging the page, without changing its text.

## Executed verification

- Run: `node test/equation-layout.mjs`; BROWSER_ENGINE selects chromium (default), firefox or webkit; optional BROWSER_EXECUTABLE applies only to Chromium.
- Chromium, Firefox and WebKit all passed for letter.html, simulator.html and simulator-review.html at 390, 768, 1280 and 2560 CSS pixels: 36 page/width runs and 96 numbered-equation geometry checks.
- Assertions check same-row vertical centers, non-overlap, number within right row edge, centered formula column, 11pt number text, reachable overflow within the formula body and no document horizontal overflow.
- Actual desktop and phone letter screenshots were visually inspected: equations remain centered and each number appears at the right on the same row. Ignored geometry receipts and screenshots are in test-results/math-layout/<engine>/.

## Limits

The automated checks use desktop browser engines and viewport resizing. They are not actual mobile hardware, native Safari-product, print/PDF or screen-reader evidence. Root's wider functional/accessibility suites own those separate acceptance areas.
