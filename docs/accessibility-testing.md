# Accessibility testing

`test/accessibility.mjs` runs axe-core plus keyboard and semantic-structure checks against the detached public simulator, reviewer simulator and working letter. The dependency is development-only; axe and Playwright are not embedded in the journal HTML.

Run `node test/accessibility.mjs` after building. `BROWSER_ENGINE` selects `chromium`, `firefox` or `webkit`; `BROWSER_EXECUTABLE` optionally supplies that engine's executable. Each engine needs its matching Playwright browser installed. On macOS WebKit, the suite uses the native Option+Tab shortcut to include hyperlinks; ordinary Tab skips them under the default browser preference. This is recorded in each summary. Run the suite in an isolated browser, without personal browser profiles or private participant data.

## Automated scope

- Axe tags: WCAG 2 A/AA, WCAG 2.1 A/AA, WCAG 2.2 AA, and best practices. No rules or page regions are excluded. Axe version is pinned by the development dependency.
- Ten rendered states: public simulator initial, model/data disclosure, invalid seed, desktop citation, mobile citation, mobile page, reviewer initial, reviewer model/data, letter initial and letter citation.
- Keyboard entry through the skip link; named landmarks, sliders and export controls; slider increment and spoken-value markup; reset activation; Model focus transfer; full chart-data alternative and explanatory table headings.
- Citation panels have accessible names, open by keyboard, dismiss with Escape and return focus to their trigger. At narrow widths, the native modal makes background controls inert. Tab/Shift+Tab may reach browser chrome; they must not reach underlying page controls.
- Supplementary computed foreground/background contrast checks cover controls that axe cannot infer because of decorative select chevrons or symbol-only reset glyphs.
- Offline execution (HTTP interception for WebKit because its offline flag rejects local file navigation), unexpected network requests and browser runtime errors are checked in the exercised flows.

Full axe receipts, including `incomplete` results, are written under ignored `test-results/accessibility/<engine>/`. `summary.json` records artifact SHA-256 hashes, engine/version, executed checks, violations and incomplete counts. A nonzero violation count or failed structural/keyboard check fails the command. An incomplete axe result remains an incomplete result; the receipt does not silently convert it to a pass.

## Preserved discovery

The first Chromium discovery found repairable best-practice failures:

| Finding | Observation | Required repair |
|---|---|---|
| A11Y-EXP-001 | The letter's article lacked a main landmark; axe reported `landmark-one-main` and `region` | Supply a main landmark around its reading content |
| A11Y-EXP-002 | The citation shadow dialog's native header introduced a second banner when a simulator citation opened; axe reported `landmark-no-duplicate-banner` and `landmark-unique` | Give that internal panel header neutral semantics while retaining its styling |
| A11Y-EXP-003 | The letter citation’s internal native footer introduced a second contentinfo landmark; axe reported `landmark-no-duplicate-contentinfo` and `landmark-unique` | Give the internal panel actions neutral semantics while retaining styling |
| A11Y-EXP-004 | Root’s touch test found the citation Dismiss button visually clipped until keyboard focus | Keep the existing dismissal visibly available to pointer/touch users |
| A11Y-EXP-005 | Narrow opened model exposed an overflowing KaTeX region without keyboard focus; Chromium and Firefox flagged `scrollable-region-focusable` | Focus the actual scroll region and verify ArrowRight scrolling |

Unmodified discovery reports are preserved locally outside Git. The build's pinned vendor bytes should remain unchanged when adapting generated markup. Current acceptance belongs in [status.md](status.md); the discovery history is not rewritten after a repair.

## Verified repair recheck

The independent [repair recheck](reviews/accessibility-expansion-recheck.md) closes all five reported findings. Chromium153.0.8010.12, Firefox153.0 and WebKit26.5 each passed all ten rendered states with zero axe violations, plus keyboard/structural checks including actual equation scrolling and visible citation dismissal. The report identifies the exact standalone artifacts and the evidence retained.

## Limits

Axe detects a subset of accessibility failures. Its incomplete results include symbol-only glyphs, MathML tokens, icon labels and decorative background images. Computed color pairs and explicit names address selected cases; they do not certify every rendered pixel or every assistive-technology interpretation. Canvas ribbon contrast, mathematical pronunciation and the complete reading experience still require human judgment.

DOM roles, ARIA snapshots, keyboard tests and touch emulation are not actual screen-reader or physical-device sessions. This suite does not claim VoiceOver, NVDA, JAWS, real touch hardware, Safari-the-application, or WCAG certification. Evidence for any such sessions must name the real application/device, task, observation and limitations separately.
