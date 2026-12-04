# Reading desk: raw reader, functional, visual and accessibility discovery

Date: 2026-12-03. Reviewer: fresh-context independently sampled agent; read-only implementation review. This is a frozen discovery record, before builder adjudication. No implementation was repaired.

Artifact: 150-file public review packet, `IDENTITY.json` SHA-256 `f4cb43e8ce7f3e4af1b7b82984233164c682b32b35b99e7bc1ce609e0409badb`. The identity hash was checked; every listed file was hashed and all 150 matched. External development dependencies were outside that identity. The packet excludes local manuscripts, editorial history/baselines, local generated letters/PDFs and current-document archives.

Scope: automatic source/preview tracking; Anonymous in both writing tabs; saved-preview Original wording; end figures; figure references, thumbnails, hover/focus and Escape; print caption/artwork separation; visible reader copy; responsive geometry and keyboard access. Numerical/statistical and licensing conclusions from earlier reviews are unaffected and were not rerun or re-adjudicated. No private prose, real workspace, user browser/profile or existing personal screenshots was opened. Baselines and PDF evidence in this review were newly created synthetic fixtures.

## RR-01 — caret-driven tracking can be replaced by proportional scrolling

Severity: P1 (core newly requested navigation); confidence: high. Affected artifact: `editor/app.js:27–37` and `:261–262`.

Action: in the real writing desk at 1280×900, use a synthetic saved letter with 32 distinct paragraphs, one tall paragraph, end figures and references. Place the source caret at the start of an offscreen paragraph (e.g. the unique three-word prefix `Unique22 passage22 anchor22`), then issue a real ArrowRight key and let the textarea scroll the caret into view. Wait 750 ms. The fixture used no repeated paragraph prefixes and no changed source.

Expected: the corresponding unchanged saved paragraph is visible in the preview, preferably centered as specified by the alignment routine. The programmatic textarea scroll that accompanies caret movement must not supersede the more precise paragraph match.

Observed: Chromium sent only an alignment command with an empty `needle` and the source's scroll ratio. The selected paragraph was entirely below the preview viewport: top 805.39, bottom 884.14, viewport height 753. Other unchanged paragraphs similarly missed (Unique7 top 856.14; Unique28 top 899.89). The initial three-engine run reproduced a miss in WebKit (Unique22 top 899.39, viewport 753); Firefox happened to land visibly (top 337.40). The source scroll handler uses the same debounce as keyup/click alignment and supplies `fromScroll=true`, erasing the paragraph needle when native caret scrolling fires last.

Impact: a main requested interaction is unreliable for ordinary keyboard navigation through long source. This is not the documented ambiguity from repeated/changed prose. Keep the existing proportional path for deliberate source scrolling, but preserve or prioritize the caret-derived passage when caret movement caused that scroll.

Test gap: current prose bridge tests inject alignment commands directly; they prove the child matcher but do not exercise this parent event competition. Add an end-to-end source-caret transition that forces native textarea scrolling and asserts the unique paragraph intersects the preview viewport, in all three engines.

## RR-02 — a tall focus preview has no keyboard route to its clipped caption

Severity: P2; confidence: high. Affected artifact: `editor/figures.mjs:65–85`, `src/styles.css:57`.

Action: use a valid long caption (roughly 1,300 characters; below the dialog's 2,000-character bound). Tab/focus its Figure reference. At 390×900 the hover panel is 561 px high with 824 px scrollHeight; at 1280×900 it has clientHeight 727 and scrollHeight 773. Press PageDown while the reference retains focus.

Expected: content shown on keyboard focus can be read completely by keyboard, or the focus preview uses a fitting short caption and a clear equivalent path to the full caption. The clipping must have a usable keyboard scroll route.

Observed: the panel is overflow:auto but an aria-hidden link with tabindex=-1. Focus stays on `.figure-ref`; PageDown leaves panel scrollTop at 0 and scrolls the underlying manuscript (windowY 3151→3864). The caption tail remains clipped in the panel. Pointer users can hover and scroll the panel. Escape dismisses correctly and Enter reaches the canonical figure; those working alternatives reduce severity but do not make the advertised focus preview's full content keyboard-operable.

Test gap: current figure browser coverage tests short caption visibility, Escape and canonical activation; it never exceeds panel height or tries to reach the caption tail from keyboard focus. Add a long-caption test with a keyboard route through the entire shown content. A simpler fitting preview plus canonical navigation is an acceptable narrowing; a new popover system is unnecessary.

## Executed coverage and observations

- Build freshness: `npm run build:check` passed for the public simulator, reviewer simulator and citations; this packet contains no local authoring letter to check.
- Relevant unit suite: audience selection, figure rendering, prose extraction/bridge and exact-word comparison: 44 tests, 43 passed, one opt-in browser test skipped in that command. The real browser paths below were separately executed; the skipped test is not represented as executed.
- Fresh headless Chromium, Firefox and WebKit contexts, loopback-only synthetic writing workspace. Unexpected external requests were blocked and recorded; none were observed. All three runs finished without page errors.
- Both anonymous tabs: Letter showed the reviewer variant and excluded the public variant; Model & assumptions did likewise. Audience selection persisted across tab changes.
- Original wording: retained sequences highlighted against an explicitly constructed, hashed synthetic original; a replaced word was unmarked; Figures and references were unmarked. Toggle-off removed marks. Unsaved edits visibly produced `Preview out of date`, `Showing saved version 1`, and disabled exports, while Original wording continued to identify the saved original version. No authorship percentage was shown.
- Source→preview operation was executed with real ArrowRight after selecting a synthetic source position; results are RR-01. Real wheel input in preview scrolled corresponding source while preserving its caret in all three engines. This is bounded evidence; source/preview matching across every Markdown construct was not exhaustively verified.
- Thumbnails were off initially, toggled on/off and shared the canonical figure snapshots. Focus showed figure/series key/caption, Escape hid it without removing reference focus, and keyboard Enter navigated to the canonical figure in all engines. Tall captions produced RR-02.
- At 390, 768, 1280 and 2560 px, the desk and iframe each had scrollWidth equal to viewport width. Plot SVG and .figure-graphic widths matched: 350, 648, 600 and 760 px for the tested layout. No horizontal plot cropping was observed. Captured desk/figure/hover screenshots were inspected, including phone, intermediate and wide layouts. Phone layout stacks writing above preview; figure text and legend wrap without page overflow.
- Chromium axe WCAG A/AA, WCAG 2.1/2.2 AA and best-practice scans at all four widths: no violations. Incomplete results remain open: color-contrast (24 nodes) and label-content-name-mismatch (4 nodes) at each width; this is not a clean automated acceptance of those rules. Figure dialog axe scan also had no violations.
- Figure dialog inspected at phone and desktop widths. Escape restored focus to its Figure button. Writing tabs operated with ArrowRight and moved selected/focused state correctly. Help disclosure opened and Escape closed it. Visible copy, titles, placeholders and status text were read in desk HTML/app and actual Help, export and Figure dialog states. The visible manuscript had no scientific controls, software footer or Reading services control. No new reader-copy or coherence defect was found in this public synthetic scope; no private manuscript prose was evaluated.
- Reviewer standalone HTML, detached file and print media: no visible buttons or footer, `Figure 1` without terminal period, italic Title Case heading above the plot, compact external No screening/Screening key below it. Figure captions followed the text/references on a separate page; each artwork began a separate page. A real Chromium PDF of the synthetic fixture was generated and its caption/artwork pages rendered with Poppler and visually inspected. Pages 5–7 showed the long caption page followed by two unclipped chart pages. PDF is synthetic review evidence only.

## Limits, blocks and proportional next step

The first loopback launch was blocked by the sandbox (`listen EPERM`). The authorized escalated replay succeeded; it was a tool boundary, not a UI failure. Poppler PDF rendering succeeded; `pdftotext` was unavailable and was not used for acceptance.

Not executed: native Safari, actual VoiceOver reading, physical touch hardware, full existing simulator matrix, scientific reference computation, full seeded-mutation test campaign, new licensing/provenance review, and author/journal acceptance. No claims of release, submission, native screen-reader or physical-device readiness follow from this review.

The bounded next step is to fix or narrow RR-01/RR-02 and replay their specific transitions. Existing statistical, licensing and unrelated interaction evidence should remain accepted unless a relevant repair changes it. No additional infrastructure or broader assurance project is recommended.

Evidence preservation supplement: synthetic test artifacts are retained in the ignored `test-results/reading-reader-discovery/` directory. Final Chromium replay: Original wording toggle-off reduced highlight count from 39 to 0.
