# Reading repairs: independent verification

Reviewed December 3, 2026 by a fresh-context, independently sampled agent. This is a bounded repair verification, not implementation or release acceptance. The original [reader discovery](reading-reader-discovery.md) and [security discovery](reading-security-discovery.md) remain frozen and unchanged.

## Artifact and boundary

The 154-file repair packet has `IDENTITY.json` SHA-256 `4608ed3f8789ca1771a05fb5c0ae96b1e01d0f47535d1b304f37412dd8c65c64`. All 154 listed hashes matched before execution and again in the disposable execution copy after mutation restoration. External development dependencies were outside the identity. Affected source/test hashes are listed below.

| File | SHA-256 |
|---|---|
| `editor/app.js` | `1d6067f056cd47394e3679e3da75288be2d572ce4f70ab154976f584f806de3a` |
| `editor/figures.mjs` | `b58fdd85831aa70ae2f56c5caa6dff79775e4b9fec79c819d2c427901af41413` |
| `test/editor-sync-browser.mjs` | `8e83802e373c5f8110c51348ebafae9f99185b418180e990fe588b6939f0897a` |
| `test/figure-keyboard-browser.mjs` | `53ac11575d84572c8f4e7f99857e11a9474d1d59c4bc3d2b75d322b9b00a5b82` |

Only the packet's public source/fixtures and newly created synthetic workspaces were read. Actual manuscripts, baselines/history, generated local letters/PDFs, existing screenshots/packages and the selected public working-letter snapshot were excluded. No implementation source was fixed. No live server, commit, deployment or submission was changed. Raw logs, synthetic screenshots, probe source and an evidence hash manifest are retained privately; no diagnostic dumps or local absolute paths are published here.

## Findings and repair decisions

| ID | Obligation / confidence | Executed result |
|---|---|---|
| RR-V01 | Independent replay of RR-01 (P1); high for exercised transitions | Verified repaired. Chromium, Firefox and WebKit passed real ArrowRight following synthetic caret placement in paragraphs 7, 22, 28 and tall paragraph 16. All corresponding passages intersected the preview viewport; ordinary paragraphs centered at approximately y=324–429 in the 753px viewport. Every recorded caret alignment retained a nonempty passage needle. A caret key immediately after trusted wheel input also reclaimed passage alignment. Deliberate source wheel input still scrolled the preview, preserving the caret. Trusted preview wheel input moved source scrolling while preserving source selection/focus and generated no reverse alignment command. |
| RR-V02 | Independent replay of RR-02 (P2); high for exercised transitions | Verified repaired. In each engine at 390 and 1280px, overflowing captions responded to PageDown, End and Home while the manuscript scroll position remained stable. Escape hid the preview and retained reference focus; Enter reached the canonical figure. The reference's accessible description equaled its canonical caption. An additional independent Chromium probe at 390, 768, 1280 and 2560px confirmed PageDown/End/Home/ArrowDown/PageUp, stable inner and outer scroll positions, focus, description, Escape and canonical navigation. |
| RR-V03 | Affected visual/accessibility, copy and privacy regression check; bounded | No new actionable defect observed. The independent four-width probe found no horizontal document overflow, panels within iframe bounds and zero page errors or attempted external requests. Synthetic focused-panel screenshots at all four widths were visually inspected: plot, series key and caption were legible, with clipping limited to the scrollable caption continuation. No reader-facing implementation narration was introduced in the affected source. Canonical descriptions add reader content rather than technical commentary. |
| RR-VL01 | Automated accessibility coverage limit; no product severity assigned | Four-width Chromium axe scans used WCAG A/AA, WCAG 2.1/2.2 AA and best-practice tags, with no disabled rules and zero violations. `color-contrast` remained incomplete for 12 nodes per width. This is not full contrast or screen-reader acceptance. |

## Executed evidence

- `test/editor-sync-browser.mjs`: passed separately in Chromium 153.0.8010.12, Firefox 153.0 and WebKit 26.5. Trusted native key/wheel events and alignment commands were inspected in the retained JSON, rather than relying solely on the command exit status.
- `test/figure-keyboard-browser.mjs`: passed separately in all three engines at 390 and 1280px. Actual caption overflow was asserted; it was not a short-caption surrogate.
- A separately written synthetic probe exercised the combined affected caption/keyboard/geometry/accessibility flow at all four required widths in Chromium. At 390px, PageDown moved the preview from 0 to 475px, End reached its 617px maximum, and Home returned to 0; parent and manuscript scroll positions remained unchanged throughout these key transitions. Wider profiles likewise passed.
- Relevant audience, figure renderer, figure recipe and preview prose unit suites: 41 tests, 40 passed, one explicitly skipped opt-in browser test. The real repair browser paths above were executed separately; the skipped optional extraction/bridge test is not represented as executed here.
- `npm run build:check`: citation JSON and both simulator distributions were current; no generated artifacts were rewritten. The matrix source includes both new repair browser scripts.

## Deliberate-fault sensitivity

Mutations were confined to the disposable execution copy, executed sequentially in Chromium and then restored byte-for-byte. Nonzero exits were inspected for the intended assertion.

| ID | Seeded defect | Observed test response |
|---|---|---|
| RR-M01 | Remove the source scroll-intent guard, allowing every native textarea scroll to request proportional alignment | The source-sync test failed its passage-visibility assertion. Paragraphs 7, 22 and the tall paragraph were outside the viewport; recorded replacement commands had empty needles. This reproduces the original event competition rather than an unrelated launch failure. |
| RR-M02 | Return before the figure-reference key handler scrolls the focus preview | The long-caption test failed `down.top > before.top` on PageDown. |

Both caught faults support sensitivity to these repaired contracts only. They do not prove exhaustive detection or replace the four previously accepted security mutations.

## Inspected, reused and unverified

Inspected: source scroll-intent classification/expiry and immediate caret precedence in `editor/app.js`; bounded caption key handling and canonical description mapping in `editor/figures.mjs`; new regression assertions; browser-matrix inclusion. The repair changes do not modify the numerical engine, baseline comparison endpoint, export allowlist, dependency notices or paper-science claims. Unaffected statistical, security/privacy, licensing, export and earlier whole-interface evidence remain separately owned and were reused without rerunning their full campaigns.

Environment/harness limits: restricted loopback startup failed with `listen EPERM`; authorized escalated synthetic replay passed. The additional reviewer probe initially rejected its own overlong fixture before launch, then initially included screenshot-induced iframe positioning in its scroll baseline. The corrected valid fixture and baseline placement passed. These setup failures are preserved as reviewer-harness evidence, not product defects.

Not executed here: native Safari, actual VoiceOver/screen-reader reading, physical touch, full simulator matrix, new scientific derivation, private manuscript coherence/anonymity, native PDF workstream, release, author/coauthor approval or journal submission. The separate PDF repair may change a different file after this packet; this report supplies no acceptance of it. The earlier manual and axe incomplete checks remain open.

The affected RR-01/RR-02 repair stage has no open finding from this verifier. Implemented and independently verified are supported for this frozen packet; integration, hosting, release and submission require their own recorded decisions.
