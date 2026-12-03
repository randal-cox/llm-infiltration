# Writing desk reader and accessibility repair recheck

Date:2026-12-03. Reviewer: independent same-chat reader/interface verifier. **No remaining actionable findings in this bounded slice.** This accepts the inspected Preview repairs, not author/publication acceptance. No implementation source was edited.

## Artifact and privacy boundary

All122entries in frozen public packet `contamination-editor-review-2` matched `IDENTITY.json`; manifest SHA-256 `f4a74f0f39a84362616666c8edf5fac6c31cde134e1c92a6e53102c925acd42a`. The packet contains public code and synthetic fixtures, not the author’s local letter or editorial history. Review runtime used an independent temporary workspace seeded with synthetic public text. The ignored author manuscript/history were never read or used as model inputs. Selected source hashes:

- `editor/app.js`: `1df078a755088c45ea8479e98f627c323d6047346e1004ca46b3cc152f884879`
- `editor/server.mjs`: `139f49f7acd967e98bccbd2bfe33c97d3dc2b74c686d540abf2a2037ab1692ed`
- `editor/styles.css`: `5e3d070bc7bbd3f05bb1094913decbb21b62a281e476c75a59523783ebdba4a8`
- `editor.html`: `f9ed26fea0ca8e0e1a14bade7480812764b7930543c9837880a3da630409a747`
- `tools/package-editor.mjs`: `8b43c256e544a52566657ae6977c5de5837f21185a0f296b7e69f5e6001c0ce9`

The only later product delta identified by the builder is the print-media root background changing to white. That is separately checked against the explicitly supplied synthetic accepted PDF image; it is not silently treated as part of the frozen identity. Builder three-engine editor passes and the separate security recheck are reused for their scopes, rather than represented as independently rerun here.

## Findings closed

| Finding | Independently observed repair |
|---|---|
| ED-UX-001 | Equation reading preview has permitted `role=group`; every snippet button’s accessible name retains its visible face. Desktop and390px Equation dialogs have zero axe violations. Escape returns focus to Equation. |
| ED-UX-002 | Embedded letter preview removes standalone navigation and makes companion links plain text while preserving equation anchors. Open explorer uses a protected new tab with `noopener noreferrer`, has no opener and leaves the writing preview unchanged. An intentionally unavailable synthetic frame route changes status to Unavailable; Reload returns it to Current. Bundle source rewrites `simulator.html` links to bundled `simulation.html`. |
| ED-UX-003 | Embedded Print control is absent. Top-level Print/PDF opens a protected reading view; print media hides companion controls and the software footer. Public synthetic PDF pages show legible equations/references without editor controls; the final accepted second page is white. No real printer-dialog operation is claimed. |
| ED-UX-004 | Citation form says Work (required), without the unavailable topics block or nonexistent author/year/title search promise. A newly inserted Buss citation receives its author-year cue; editing its page locator preserves that cue. |

## Executed checks

Chromium headless shell1243 in an isolated context. **11 reader/workflow checkpoints and 6 axe states passed** against the frozen packet. Axe tags included WCAG2/2.1/2.2 A/AA and best practices; no rules or page regions were excluded. States: base, Saved versions, Citation, Equation desktop, Equation mobile and final main page. All had zero reported violations; incomplete checks remain in the raw JSON.

- Keyboard skip reaches the active source editor
- Continuous browser recovery preserves unsaved source without versions; explicit Save creates version2
- Wrapped long-paragraph diff readable; optional horizontal native-key scroll; comparison creates no saved version
- Invalid saved TeX retains last valid preview and identifies it as stale
- Citation dialog omits unavailable topics/search claim and preserves author-year cue through edit
- Equation group name and palette visible-name matching pass axe desktop/mobile; Escape returns focus
- Preview removes embedded navigation/Print and protected top-level explorer opens without replacing writing preview
- Away/error iframe is marked Unavailable and Reload preview restores saved writing
- Print / PDF opens protected top-level view; print media hides companion controls and software footer
- Main editor no horizontal overflow and no visible main/header text below11pt at four widths
- Actual allowlisted generic package starts with Node alone, no node_modules or old history; conditional PDF wording matches capability

The portable check actually assembled the explicit63-file generic entry set into an isolated directory and loaded its complete writing UI. No node_modules or old history was included, no npm install was used, and no external request occurred. This is runtime/README conformance of the generic package, not selection or inspection of current private documents. This runtime probe used the local Node installation. A separate Node22 execution was not performed by this reviewer; that compatibility gate belongs to the owning CI evidence.

Screenshots at390/768/1280/2560px show no document horizontal overflow or main/header text below11pt. Long-paragraph comparison wraps by default; turning wrapping off exposes keyboard-scrollable horizontal content without mutating history or diff text. Typing/recovery and explicit Save were tested separately: typing and reload recovery created no immutable version; Save then created version2. Invalid TeX remained saved with a visibly stale prior preview.

## Diagnostics and limits

No browser pageerror or external HTTP(S) request was recorded. Console diagnostics were retained: seven opaque-frame autofocus restrictions, six axe-time CSP denials involving a data stylesheet, and the expected404/frame-policy pair from the deliberately unavailable route. These were not silently discarded or presented as zero console messages. Successful workflow/visual checks and incomplete axe receipts bound the conclusion.

This recheck did not repeat scientific/statistical validation, the full backend fault/mutation suite, privacy/security auditing, every export-byte comparison, actual assistive-technology speech, physical touch or native Safari. It did not read private writing or judge its prose. Those obligations retain their own evidence and acceptance gates. No new blocker to Preview emerged, and this review adds no prerequisite to the separate paper-tool planning task.
