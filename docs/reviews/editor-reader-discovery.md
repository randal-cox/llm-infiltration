# Writing desk reader, interface and accessibility discovery

Date: 2026-12-03. Reviewer: fresh-context reader/interface adversary (same-chat independent sampling). This is the preserved first discovery report; no source fixes were made and no other critic reports or builder defenses were read.

## Reviewed identity and boundary

The read-only `contamination-editor-review-1` packet was verified against all 78 entries in `IDENTITY.json`. The manifest SHA-256 was `87063158cfe83cd6688f2b150021a64ba85622d086af2540e13a61d5d6c0af9e`. Findings bind only to that identity, including `editor/app.js` SHA-256 `0e2aa176113805bae49dd7ec0e6bc26af209da308bcd8700b2a2291bc1c8ece5` and `editor.html` SHA-256 `a69875ce229e965e2336ea0518e3c9eb1fbe8d615130fac0ae6fa63c04d6044b`.

A separate temporary workspace was seeded only from the packet's public generic letter and public model seeds. The real local letter and editing history were not read. The packet was not modified. Review covered reader copy, actual responsive interface, keyboard interaction, accessibility and selected save/recovery/version/export transitions. It did not adjudicate scientific model correctness, confidentiality architecture, licensing, backend fault completeness or release acceptance.

## Findings

### ED-UX-001 — Equation palette has invalid naming attributes and visible-name mismatches

Severity: medium. Confidence: high for the automated violations; actual assistive-technology impact remains unmeasured.

Precondition/actions: open Letter, then Equation; run axe against the open dialog. The base page and Saved versions dialog scan clean, while the Equation dialog reports `aria-prohibited-attr` for `.di-eq-shown` and `label-content-name-mismatch` for the visible `a/b`, `xⁿ`, `xₙ`, `lim` and `text` controls.

Observed: the preview is a generic `div` with `aria-label="How it reads"`; named palette buttons replace their visible text with labels such as `Fraction`, `Superscript`, `Subscript`, `Limit` and `Words inside maths`. Source: `vendor/draft-editor/equation-addon/src/editor/equation.js:68` and `:89`–`:90`.

Expected: use a permitted accessible role/name for the preview and names that retain meaningful visible labels while describing their purpose. Validate the dialog, not only the base page. This is especially relevant for speech-control label matching. Preserve the vendor provenance if adapting the host or proposing an upstream repair.

Evidence: ignored `test-results/editor-reader-review/baseline.json`, `equation-desktop.png`, `equation-mobile.png`.

### ED-UX-002 — Companion link destroys the local preview while its status remains Current

Severity: medium. Confidence: high.

Precondition/actions: with a valid Letter preview showing Current, click `Open the sensitivity explorer` inside the preview.

Observed: `href="simulator.html"` resolves relative to the preview route as `/preview/simulator.html`. The server returns 404, its error response disallows framing, and Chromium replaces the iframe with a blank error document. The host continues to report Current. Runtime console records a 404 and a `frame-ancestors 'none'` violation. The same hard-coded relative link is inherited by exported letter HTML, while the publication bundle contains `simulation.html`, not `simulator.html`.

Source: `src/letter.template.html:3`, `editor/server.mjs:114`–`:121`, `:164`–`:167`. Export filename mismatch was inspected in source; preview failure was executed.

Expected: local writing previews should not expose navigation that cannot work. Removing preview-only navigation preserves the useful sandbox. A publication artifact's companion link, if retained, must resolve to the actual bundled filename; otherwise omit it. Preview Current must not describe an errored/away iframe as current writing.

Evidence: ignored `test-results/editor-reader-review/preview-links.json`, `broken-preview-link.png`.

### ED-UX-003 — Print within the letter preview is a nonworking visible control

Severity: medium. Confidence: high.

Precondition/actions: click the Print button inside the letter preview iframe.

Observed: no print action occurs. Chromium reports: `Ignored call to 'print()'. The document is sandboxed, and the 'allow-modals' keyword is not set.` The separate top-level Print / PDF action is available, making the embedded broken button unnecessary.

Source: `src/letter.template.html:3` and `editor.html` iframe sandbox. Expected: omit the redundant embedded print control from the writing preview while retaining the protected sandbox and working top-level print/export route.

Evidence: ignored `test-results/editor-reader-review/preview-links.json`.

### ED-UX-004 — Citation dialog exposes unavailable topics and promises search in a select

Severity: low. Confidence: high for the displayed copy; keyboard search limitations were inspected rather than exhaustively tested across engines.

Precondition/actions: open Citation on a 390px viewport.

Observed: an empty `Topics this citation is about` section displays `This site has no topics yet.` The writer has no topic-management action. The reference picker is a native select labeled `Work (search by author, year, or title)`, although no author/year/title search field is present. On the phone, the empty topics block consumes roughly another 90px before the primary action.

Source: `vendor/draft-editor/src/blocks/citation.js:154` and `:160`; actual dialog screenshot confirms the empty block.

Expected: omit unavailable topic controls in this writing desk, and label the picker according to its available selection/search behavior. Keep useful citation fields and concise purpose-oriented hints.

Evidence: ignored `test-results/editor-reader-review/citation-mobile.png`, `citation.json`.

## Executed coverage and observations

- Chromium headless shell build 1243, isolated browser context, local fixture server on loopback and an ephemeral port. Actual screenshots at 390, 768, 1280 and 2560px. No document horizontal overflow at any width. Main editor UI visible text was at least 11pt; source text used the available editor width. Preview paper content uses a narrower reading area at wide widths; this was observed, not treated as a defect in publication layout.
- Base page, saved versions, conflict and citation-dialog axe scans had no reported violations. Equation-dialog violations are retained above. Phone citation and history dialogs had no horizontal overflow. This is automated accessibility evidence, not screen-reader certification.
- Keyboard skip link focused the Letter textarea. ArrowRight on Letter selected and focused Model. Equation opened with focus in its LaTeX field; Escape dismissed it and returned focus to Equation. Native dialog contained backwards focus navigation. Full keyboard traversal of every palette item was not executed.
- Editing immediately changed statuses to Unsaved changes / Preview out of date, with the prior preview version identified. Successful autosave then displayed Saved / Current.
- Invalid LaTeX was saved while the last valid preview remained visibly out of date. Letter HTML download was disabled, and Markdown remained available. Error text identified the invalid command and prior preview version.
- A synthetic disk-full response retained the unsaved buffer and displayed Save failed with an actionable retry message. Retrying Save succeeded after the failure was removed. This is a browser-facing synthetic response check, not a real disk-exhaustion test.
- Version comparison was read-only and displayed +/- diff lines, added/removed counts and current unsaved-draft state. Restoring with an unsaved edit created a preservation revision and then a new restored revision; both writing buffers returned to the selected snapshot. The explicit notice says restoring replaces both writings and saved history remains.
- A second window's stale save produced a visible conflict without replacing its buffer; explicit Save this draft as a new version succeeded. A reload before autosave offered Restore/Discard draft, kept saved text distinct and locked editing until the choice. Restore recovered the tested unsaved edit.
- No browser pageerror was recorded during baseline rendering. Expected console errors for the broken preview navigation and embedded Print action are preserved instead of being suppressed.

## Unverified or outside this bounded review

Native Safari/Firefox, actual screen-reader speech, physical touch, voice control, real PDF output geometry, printer dialogs, process crash/power-loss recovery, external-file concurrent edits, all export bytes, reviewer anonymization, network/privacy guarantees, licensing, scientific claims and mutation-test sensitivity were not closed here. These require their owning evidence and any relevant independent verification. Base-page axe success does not cover unopened widgets; this review explicitly opened Equation, Citation and Saved versions.

No implementation was changed. ED-UX-001 through ED-UX-004 remain discovery findings for builder adjudication and a separately identified repair/recheck.
