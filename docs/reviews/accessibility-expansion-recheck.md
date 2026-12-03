# Accessibility expansion — independent repair recheck

December3,2026. Read-only product review. This reviewer implemented the accessibility test harness, discovered the landmark/equation issues, and did not implement product repairs. Root supplied the initial clipped-dismissal discovery. Current standalone artifact identities:

- `simulator.html`: `fbdce20ce5c26b605e507ff6b263e9de501bc861e9d5c0fc14b4a16bbb72594c`
- `simulator-review.html`: `b84393cd5202f85a93ee3a6a326a1f685b141084eeef33c260e681a1dbe1813b`
- `letter.html`: `a24e3d30ca3622afee2075b0000a628d231f9a8e0855ab8de5071bceaba32d44`
- `src/math-keyboard.js`: `f3cf09a5416ef2189e796fc7fc8cc6be0224761e255618b1b255babbb9537adc`
- `tools/build.mjs`: `6ead68601dc9c772c6142e70cf0bbf995347ceb800481cd57891bd7181865757`

## Executed acceptance

| Engine | Version | Axe states | Violations | Workflow checkpoints | Native link traversal |
|---|---|---:|---:|---:|---|
| chromium | 153.0.8010.12 | 10 | 0 | 13 | Tab |
| firefox | 153.0 | 10 | 0 | 13 | Tab |
| webkit | 26.5 | 10 | 0 | 13 | Alt+Tab |

All three engines passed against the same generated simulator bytes. Chromium/Firefox passing evidence was reused after the WebKit-only second-step traversal correction; their Tab route and all product files were unchanged. Ten states per engine include public/reviewer variants, expanded model/data, invalid input, mobile and desktop citations, and the letter. Full JSON includes incomplete axe checks and lives in ignored test-results/accessibility/<engine>/. No rule or region was excluded.

## Finding closure

| Finding | Closure evidence |
|---|---|
| A11Y-EXP-001 | Letter has one main landmark; letter and citation-expanded scans pass |
| A11Y-EXP-002 | Citation panel header has neutral generated semantics; expanded desktop/mobile scans have no duplicate banner |
| A11Y-EXP-003 | Citation actions have neutral generated semantics; letter-citation scan has no duplicate contentinfo |
| A11Y-EXP-004 | Narrow citation Dismiss is visibly larger than24×24CSSpx, its center hits the actual button, a real pointer click closes the panel and restores citation focus |
| A11Y-EXP-005 | Actual overflowing formula region accepts keyboard focus and ArrowRight changes its scrollLeft in every engine; generated focusability plus the shared keyboard fallback repair the WebKit native limitation |

The keyboard fallback is scoped to the focused overflowing block formula and, by code inspection, ignores Control/Option/Command/Shift modifiers. Its shared build inclusion covers both letter and simulator. Pinned upstream source bytes remain unchanged.

## Harness adjudications

A native dialog may yield keyboard focus to browser chrome, represented by body focus; underlying page controls remain inert. The harness tests that distinction and Escape/focus return. A viewport change intentionally dismisses citation panels via a media listener; two animation frames synchronize that transition before a new opening. Native macOS WebKit uses Option+Tab to include hyperlinks; the harness uses that shortcut consistently for both skip-link entry and subsequent traversal rather than forcing DOM focus. These changes did not relax the required user outcomes.

## Limits

Axe incomplete checks remain recorded for MathML/symbols, icon labels and decorative backgrounds. Supplementary computed contrast checks and explicit names cover selected cases, not every pixel. These are browser-engine, DOM and keyboard checks, not actual screen-reader output, Safari-the-application, physical touch hardware, or WCAG certification. Root separately owns any native assistive-technology or hardware evidence. No publication/author approval is inferred.
