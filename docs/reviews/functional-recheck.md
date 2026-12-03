# Functional recheck — finalized candidate review-3

2026-12-03. Independent read-only recheck, no candidate edits. Identity: complete review-3 `IDENTITY.json`; simulator SHA-256 `11adcae78ef2e8e66dda50f0c3ec0092cae97e7b1b51fb922b0bfa889dfdc89b`; UI SHA-256 `46016f98787bdd63e8df9ada12491cf6ad3d01a41926ac85538ab2640bdc5e01`. Prior raw discovery report remains unchanged. This report is separate evidence, not a replacement for earlier results.

## FUNC-01 closure

Core defect repaired. On `file://`, clearing Random seed and tabbing now reports “Seed must be an unsigned 32-bit integer.” Results download is disabled, HTML save produces no download and repeats the useful error, and Copy settings link reports the same error. The last valid settings fragment remains unchanged with seed1992; no silent seed0 appears. Global Reset restores visible seed1992 and completion. Simulation-section reset independently recovers visible seed1992 and completion. Both clear the validation attribute. These are observed runtime results, not inferred solely from code.

## New finding: FUNC-02 — P3, high confidence — invalid seed ARIA token is empty

The invalid field has `aria-invalid=""`, not `aria-invalid="true"`. Source `src/ui.js`, changed(), uses `toggleAttribute('aria-invalid', !Number.isFinite(params[key]))`; this API toggles presence, which is unsuitable for an enumerated ARIA state. The empty token does not explicitly communicate invalidity to assistive technology. Expected: set `aria-invalid="true"` for invalid values and remove/set false on recovery. The visible error and blocked exports work. This is an accessibility refinement, not a recurrence of silent seed coercion. Raw DOM observation after clearing and blurring: seed value empty, aria-invalid empty string, results disabled true, unsigned-integer error visible. No screen reader used to claim a specific announcement.

## New behavior verified

- All six quiet section-reset buttons are native buttons, tabindex0, have meaningful accessible names, accept keyboard focus and execute using Enter. Each was tested from the same nondefault configuration: b0=.1,b1=.9,e0=.2,e1=.8,de=.1,db=.2,N22,share=.1,f=.74,alpha=.001,reps2000,seed7. Before every reset, a fresh page load established that configuration. Each restored exactly its own declared keys and preserved every other numeric setting. Tested groups: b0/b1; e0/e1; de/db; N/share; f; alpha/reps/seed. All six complete-setting comparisons matched expected objects. Buttons remained present at all four widths. No candidate modifications or synthetic dispatch of click events were used for these activation checks.
- Default alpha control has selected text `.05`, actual value `0.05`, and positive measured width59px. Simulation reset restores it to `.05` along with reps500 and seed1992.
- Fresh import f=.99 canonicalizes to f=1: slider value1, output100.0%, heading “At 100.0% incoming infiltration,” and a visible rounding notice. Export settings f=1 and selected point50 f=1. Table p summaries .573/.713 match exported medians .5733315781353879/.7128154189159289; unscreened202 expected records and screened40.4 agree with that endpoint. Saved HTML embeds numeric f1, not original .99.
- Fresh imports with unknown numeric key, text seed, and text f were rejected with the invalid-settings/defaults notice. Numeric-schema inspection confirms only named finite numeric fields survive imports. HTML save first validates; uses JSON serialization into the application/json settings node with less-than escaping. Downloaded settings payload parsed as a plain numeric object. No active exploit or executable payload was used. This is bounded defensive inspection, not a penetration-test certification.
- For b0=.1,b1=.9, positive title says “men > women (reversed)” and negative says “women > men (human direction).” For b0=b1=.5 neither title claims a human/reversed direction; selected note explicitly states human contrast zero and either significant direction misrepresents the human null.
- Expanded Model disclosure renders Δb=rb0−rb1 and Δe=re0−re1 definitions immediately after the contrast equation. Source and rendered text agree. First simulator citation targets Buss DOI10.1111/j.1467-9280.1992.tb00038.x. The default annotation and expanded explanation identify equal group sizes as a planning assumption, rather than an observed Buss split. Historical source verification is not independently repeated here.
- With the Model disclosure open, settled document scrollWidth equals viewport width at390,768,1280,2560. There were six reset icons at every width. No page-wide horizontal overflow reproduced. Temporary chart-resize frames were allowed350ms to settle.
- Across these runs, HTTP(S) page request list and page-error list remained empty. Browser used an isolated headless profile; no personal profiles, private participant material, external publication or live service used.

## Scope and limits

Executed against immutable review-3 using fresh local navigations. Reused unaffected earlier acceptance of core algorithms, existing offline popup and ordinary export/reopen paths; repeated only changed seed/serialization/selection paths and new controls. No blanket acceptance or release/author approval. Native keyboard focus/Enter were tested; exhaustive Tab-order walkthrough, screen-reader announcements, other browser engines, hosted behavior and full visual review are outside this recheck. FUNC-02 needs a small ARIA-value repair or explicit adjudication. No mathematical algorithm changes were assessed beyond relevant selected-point consistency.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
