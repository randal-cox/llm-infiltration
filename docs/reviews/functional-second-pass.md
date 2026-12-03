# Functional, privacy and keyboard review — second candidate

Date: 2026-12-03. Fresh-context read-only reviewer. Candidate: immutable review-2 snapshot, identified by its complete `IDENTITY.json`; simulator SHA-256 `75b94c8efc990fd124d0c5867359cbc9ee4492466100fa86ac1e205913aac425`, UI SHA-256 `e0cf76509a88bcd053f4bc1b1e619dfd42034ac9bf76dc97c872738cf3f154a3`. No candidate edits and no other review reports read. Raw discovery report; findings have not been adjudicated or repaired by this reviewer.

## Findings

### FUNC-01 — P2: Empty seed silently becomes 0 while its control stays blank

Confidence: high. Affects reproducibility/control-state honesty, not an observed numerical algorithm error.

Precondition: open simulator normally. Clear the Random seed number field and press Tab. Observed: the run completes; the seed input remains the empty string, is not `:invalid`, and settings in the URL use `seed:0`. Thus the visible seed does not reflect the seed actually used. Source: `src/ui.js:119–120` converts input using `Number(value)`, and `Number('')` is 0. The numeric field has no `required` constraint. Expected: either reject the empty seed with a useful error or visibly fill the actual normalized seed. Do not leave an empty control while reporting a reproducible completed run using an undisclosed numeric seed.

Raw runtime observation: `{"value":"","status":"500 samples × 51 levels. Complete.","seedInHash":0,"invalid":false}`.

No other confirmed functional/privacy defect found in the bounded probes below. This is not blanket acceptance.

## Executed evidence and coverage

Browser: Playwright Chromium headless-shell, new isolated profile; `file://` snapshot. Browser launch required a sandbox escalation because macOS denied the Chromium bootstrap process. No personal browser profiles used. Test downloads/screenshots stayed in temporary storage. No active exploit payloads or external publication.

- **FUNC-E01: Standalone/offline.** Default page completed 500 samples × 51 levels with four chart containers/eight rendering canvases. Across simulator initial load, interactive changes, saved HTML reopen, citation opening, and letter opening, recorded HTTP(S) request list was empty and page-error list was empty. No simulator anchor targeted letter. This establishes local execution without automatic page network traffic in this browser, not all-browser certification.
- **FUNC-E02: Unusual valid settings.** Imported `{b0:.13,b1:.87,e0:.99,e1:.01,de:.97,db:.03,N:22,share:.11,f:.74,alpha:.001,reps:500,seed:4294967295}` on fresh navigation. All visible controls matched imported settings; scenario label was Custom. At f=.74, unscreened table was 74.0% contamination, 22.0 expected records, 53.3 pp, median p=.156; screened was 74.0%, .7 records, 53.3 pp, median p=1, 98.4% untestable. This deliberately tests severe attrition and asymmetric allocation.
- **FUNC-E03: Results export and exact selected grid.** Downloaded valid JSON with exact settings and 51 points. Selected index 37 had f=.74; unscreened median p=.15584415584415545; screened median p=1 and untestable=.984, agreeing with rounded table values. All three p quantiles and directional Wilson intervals were included. Settings and results remain separately identified in the export.
- **FUNC-E04: HTML export/reopen.** Saved the unusual-settings simulator; opened the downloaded standalone copy on a different local filename. It completed with identical controls and identical selected table, with no external requests or page errors. Inspecting serializer and numeric validation found no route for strings/extra keys to enter the embedded settings via supported imports. HTML save validates current settings and escapes `<`; scripts are trusted bundled source, not user formulas.
- **FUNC-E05: Keyboard/preset consistency.** ArrowRight on b0 changed .13 to .14 and reran. Same-as-humans preset set e0=.14/e1=.87 and labeled itself faithfully. Another human-rate edit left exogenous values fixed and correctly changed selector to Custom. Presets describe values, rather than silently binding exogenous controls to future human edits.
- **FUNC-E06: Cancellation/reset.** Changed reps to 5000, then immediately Reset while the replacement run was pending/in progress. Final run reported 500 samples, seed 1992, b0=.6, neutral preset, and completion. Old run did not visibly overwrite the reset controls/status. Source inspection confirms workers are terminated and old points cleared before replacement.
- **FUNC-E07: Imported normalization/boundaries.** Fresh navigation with `{f:.271,N:21,b0:.611}` visibly yielded f=.28,N=22,b0=.61 and explicit rounding notice. Fresh imports of `{N:4}`, `{share:.09}`, `{reps:501}`, negative or above-uint32 seed, string-valued seed, unknown key, null, array, and unsupported alpha .02 all reverted to defaults with an invalid-settings notice. This verifies supported controls align with imported settings rather than silently retaining out-of-control values.
- **FUNC-E08: Direct invalid numeric seed.** Entered 1.5 then blurred. Status said seed must be an unsigned 32-bit integer; results download remained disabled. Clicking Save simulator produced no download and a useful seed error. Empty seed is the exception documented as FUNC-01.
- **FUNC-E09: Entire retained groups absent.** Imported db=0,de=1,f=1,N=20,share=.1. Screened table showed contamination —, expected records 0.0, difference —, median p —, both significance frequencies 0%, and untestable 100%. Unscreened showed 20 records, contrast 0, p=1. Missing groups were not reported as p=0/p=1.
- **FUNC-E10: Citation keyboard and Escape.** Seven simulator citation occurrences. Focused first citation and pressed Enter; source dialog/popover opened, focus moved to panel heading. Escape closed it and restored focus to the citation. At 390×844 the opened modal remained within viewport (x=8,right=382,y≈388,bottom=836) and Escape closed it. No automatic external request on open.
- **FUNC-E11: Responsive/alternative data.** Examined real page at 390,768,1280,2560 widths. After allowing graph resize to settle, document scrollWidth equaled viewport width at all four. Selected-results table scrolls within its own region at narrow widths; plot containers remain nonzero. A transient immediately-after-resize width was not reproducible after settling and is not filed as a persistent defect. Viewed full-page 390px screenshot; controls/charts/disclosures remained legible. Chart images have accessible labels; selected settings have a real table; complete simulated chart data with quantiles/intervals is downloadable JSON. Full assistive-technology experience and whether JSON is sufficient as an accessible alternative remain outside this execution evidence.
- **FUNC-E12: Letter tool reuse.** Local letter opened with 19 rendered KaTeX elements, seven citation occurrences and no page errors/network requests. Inspected authoring source/build arrangement uses vendored draft math and cite compiler/inspector; simulator is self-contained and contains no link back to letter.
- **FUNC-E13: Privacy/provenance inspection.** Inspected SECURITY.md, numeric normalizer, serializer, worker lifecycle, pinned vendor manifest and license-file inventory. Settings are named finite numeric fields; unknown fields rejected. No respondent intake/server/credentials/analytics identified. Cite inspector uses reader-preference storage, disclosed by SECURITY.md. Bundled library notices exist and are embedded by the build. This is defensive inspection, not a legal opinion or penetration test.

## Unverified / outside scope

Hosted HTTP behavior, real screen-reader use, other browser engines/OSes, clipboard permission behavior, exhaustive keyboard order, visual quality at every expanded disclosure, mathematical Fisher/reference correctness, test-mutation sensitivity and comprehensive legal license compatibility were not independently executed here. No claim of author approval, deployment, release, submission, or publication. Numerical test files were not needed for these independent UI probes.

## Probe-method correction preserved

An initial navigation harness used repeated same-document hash navigations, which do not initialize new settings because initialization occurs on page load. Those settings observations were discarded. Every imported-settings observation above was rerun after navigating through a blank page. This is a harness correction, not evidence of defective initial settings import. Responsive measurements likewise use settled graph resize, not the first synchronous frame.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
