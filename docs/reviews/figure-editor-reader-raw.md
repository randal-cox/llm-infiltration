# Figure editor reader-copy review — raw

Date: 2026-12-03. Role: reader-copy/coherence critic, independently sampled subagent. This is the unedited discovery report; no implementation changes were made.

## Scope and artifact identity

Inspected `editor/app.js` (Figure dialog, Figure toolbar button, Save/preview state and export wording), the relevant Figure rules in `editor/styles.css`, and `editor.html` (Save title and export choices). Read `docs/review-policy.md` as the governing review contract. Visually inspected only the supplied synthetic desktop and phone screenshots. No manuscript, workspace history, running workspace, personal screenshot, or current user browser was opened.

SHA-256 at inspection:

| Artifact | SHA-256 |
| --- | --- |
| `editor/app.js` | `f3b52f813defd868d271935c6b3a16dfd8c490513645fb4d86789baaaa34e8e7` |
| `editor/styles.css` | `22527ce1af89611b34f799dec78378a734397b13cca8b9e33e604c8f03bb034b` |
| `editor.html` | `fb9cfdcbe3da651ff0b247ec8f0568a944a553fc92fd971f3f44811333756671` |
| `test-results/editor-figures/chromium/figure-desktop.png` | `0ca315807d232042c530befbac2822adea3f51a5c09fb23b53fa295d5ca57d40` |
| `test-results/editor-figures/chromium/figure-phone.png` | `e124a7337acca63ab63fe27e42bfff8ad624dc36b255b74ce7548e97f90d9aed` |

## Findings

### RDR-01 — Reviewer export description does not explain the reader-visible transformation

- Severity: P2, reader clarity at a publication-related choice. Confidence: high.
- Evidence: `editor/app.js:358` gives both reviewer-letter choices the description `Paired reviewer wording and marked regions. Check before submission.` The corresponding choices are `Reviewer letter (.html)` and `Reviewer letter (.pdf)` in `editor.html:46`.
- Preconditions/actions: choose either reviewer-letter format in Export.
- Observed: “Paired” and “marked regions” name the authoring mechanism without telling the person downloading what will appear in the reviewer copy. In particular, the description does not say whether the marked regions are included, replaced, or omitted.
- Expected: describe the actual reviewer-copy transformation in ordinary reader language, with an explicit direction for any omission or replacement. Keep a review-before-submission caveat if needed, without claiming that all identifying prose has been detected or removed. The implementation owner should supply the exact wording from the actual transformation contract; this review did not inspect that renderer.
- Affected scope: only reviewer-letter HTML/PDF export descriptions.

### RDR-02 — PDF and bundle blockers are described as HTML export errors

- Severity: P3, minor format/coherence mismatch. Confidence: high.
- Evidence: `editor/app.js:359` classifies every non-Markdown format as `htmlKind`, including `pdf`, `reviewer-pdf`, and `bundle`. At line 365, a stale/error preview therefore displays `Correct the writing errors before exporting HTML. Markdown remains available.` for those formats too.
- Preconditions/actions: open Export with a preview error or stale preview and select a PDF or publication bundle format.
- Observed: the disabled action’s explanation refers to exporting HTML even when the selected download is a PDF or ZIP.
- Expected: use format-neutral wording such as “Correct the writing errors before exporting this format. Markdown remains available.”, or name the selected format.
- Affected scope: export error copy only. The underlying blocking behavior was not challenged.

## Positive observations and coverage limits

- No material Figure-dialog reader-copy finding. `Figure source` offers `Simulator chart` and `Embedded image`; `Source` is nested under `Provenance and layout` and its title explains origin. These make the two meanings distinguishable without developer narration.
- The one `Figure` toolbar button says it inserts or edits at the caret. Both source kinds share alt text, caption, credit, licence, provenance source and layout controls in the inspected construction.
- Reset is limited in code to chart and numeric settings, matching its tooltip. It preserves the label and figure text. The tooltip is specific enough to avoid a full-dialog reset promise.
- Apply says it applies the figure to the draft. Save says it creates a new version of both writings. The existing unsaved-change state supports that distinction without adding repeated coaching inside the dialog.
- The supplied desktop and phone screenshots show concise labels and visible Cancel/Apply actions. The phone form stacks naturally. The screenshots capture only one scroll position; this review does not close complete scrolling, keyboard, touch or assistive-technology reading coverage.
- Error messages for unsupported images, unreadable images and changed writing are actionable. The explicit image-data disclosure is an optional authoring control, not incidental implementation narration.
- The authorized task stated that `test/editor-figure-browser.mjs` passed Chromium including desktop/phone Axe. That evidence was reused; no browser suite was rerun and no tests were claimed as personally executed.
- Scientific accuracy of chart labels/tooltips, the renderer, exact settings round-trip, reviewer transformation/privacy completeness, file-size validation, dependency licensing and live activation remain outside this bounded reader review. No inference of release or submission acceptance is made.
