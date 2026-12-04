# Figure repairs — independent verification

Date: 2026-12-03. Independent same-chat verifier, separately sampled from the implementation. Bounded repair verification against frozen public packet 4. No implementation source was edited. Only public code and synthetic fixtures were read; actual local manuscript, selected private baseline, editorial history, private outputs and the user's browser were excluded. The earlier discovery report and supplement remain unchanged.

## Identified artifact

All 134 `IDENTITY.json` file hashes matched both before execution and after verification. Identity manifest SHA-256: `aa6f35fc46bccef019ba690dc4a5b5d85535c6fa04aa5b2f5e81e5fbf8cd125e`. Development dependencies were supplied by an external node_modules symlink and are outside that identity.

Key SHA-256 identities:

| File | SHA-256 |
| --- | --- |
| src/audience-text.mjs | e8e1b80285b6f38a58ca15ab24301103316ded547b6d4e63d96bda9516e25832 |
| src/js-figure.mjs | ee2e7591045450b9ebff50f8b1428e93fa97acf4d8a7f94ddd016c2320f4141c |
| editor/app.js | 3985ecbd5e487a6021ee4de756cea8abf9fd4d54502bed3d9c97e6eba545cbbc |
| editor/renderer.mjs | e3b384326909c7b90b5b4872cf5ade10396f716219b16c3f636b58598f89c24c |
| editor/figures.mjs | 7b699dea115e78fbe85822f84e7c80871dc2daf878e08ba8bb5aa0adcc7951ee |
| test/editor-figure-browser.mjs | ab97293514c82eb92d185cf69980a7db6e87a7d780317131c25f25b50bfbc807 |

## Repair findings

### FIG-SEC-001 — Repair verified

Severity of original finding: high/privacy blocking. Confidence in bounded verification: high; executed and inspected. The original two-branch backtick leakage reproducer now selects only reviewer wording, and real reviewer HTML excludes the identity sentinel and raw directive. Supported authoring tags, valid TeX and comments are opaque to surrounding code recognition. An unescaped active audience block inside those opaque constructs rejects with an actionable message; actual code examples remain literal. Legacy reviewer omissions are removed before audience selection in the renderer. Figure enumeration and audience field enumeration use the shared lexer.

Executed shipped regressions plus 43 additional independent synthetic composition probes: four backtick-run lengths across all five Figure text metadata fields, citation/ref quoted fields, real Figure rendering and reviewer-model rendering, valid inline/display TeX, comments, legacy omissions and active directives within opaque constructs. All passed. No unselected sentinel was observed in reviewer outputs in these probes. This does not infer anonymity against contextual recognition or source matching.

### FIG-SEC-002 — Repair verified; deliberate defect detected

Severity of original finding: medium/test sensitivity. Confidence: high; executed. Correct production data remains raw below 1e-12 in numerical plot data, embedded `data-figure-values` JSON and the reader's chart-data table. The logarithmic SVG drawing floor does not mutate the recorded values.

In a disposable copy of the 134 identified files, replaced the p-value plot mapping with `result.p.map(value=>value===null?null:Math.max(1e-12,value))`. Ran `node --test --test-name-pattern='raw tail|rendered Figure values' test/js-figure.test.mjs test/figure-renderer.test.mjs`. Both tests failed, exit 1: numerical plot assertion “Plot data must retain tail probabilities below the drawing floor,” and rendered JSON assertion requiring values below 1e-12. The same corruption survived the original report's tests; it is now detected at both affected layers. The disposable copy was removed. Frozen and working implementation sources were never mutated.

### FIG-SEC-003 — Repair verified

Severity of original finding: medium/core editing. Confidence: high; actual Chromium workflow executed. Public/reviewer alternatives can contain same-label Figures. The dialog edits the selected decoded JSON field, exposes one set of Figure controls, and replaces only that JSON literal. The workflow verified reversed field order, a UTF-16 escape, emoji and quoting, sibling literal byte preservation, preservation of the outer Figure and metadata, independent parameter/caption changes in both variants, insertion in a selected variant, both-audience duplicate-label validation, generated-label avoidance and rejection when the caret is in audience syntax rather than a field. Save and reviewer download preserved the selected changes and omitted public-only creator/caption text.

No new acceptance-blocking finding was discovered in this bounded repair verification. Recommendation: accept these three software repairs against this identified packet; the owner retains stage/release adjudication.

## Executed evidence

- Relevant Node suites: audience-text, js-figure, figure-renderer, editor-renderer and editor-package. First restricted run: 39 passed, one extracted-portable startup failed because loopback was unavailable. With loopback authorized, editor-package passed 3/3, including actual extracted runtime without checkout/node_modules, save and exports. All 40 distinct tests therefore passed after the environmental retry; the original failure is retained here rather than recast as a successful first run.
- Actual headless Chromium 153.0.8010.12 Figure workflow passed after the lexer unification. Includes exact numeric precision, explicit Apply/Save, cancel/reset and focus return, mixed embedded image/computed Figures, references and numbering, deterministic local-worker recomputation, bounded errors, audience edits and reviewer HTML/PDF transport/fallback. PDF transport uses an injected synthetic provider and does not validate native PDF layout.
- Browser intercepted all external HTTP requests; none occurred. No page errors were recorded. A four-times DevTools CPU throttle retained the static chart while computing and allowed input/save; this is not old-hardware evidence.
- Dialog ran at 390, 768, 1280 and 2560px. Screenshots from those synthetic sessions were visually inspected: no dialog horizontal overflow, readable labels and visible persistent Apply/Cancel controls. Axe WCAG A/AA and best-practice scans had zero violations, with no silent rule exclusions. Incomplete results remain: label-content-name-mismatch in all four scan states; color-contrast in desktop Figure, image and rendered-Figure states. These are incomplete automated checks, not passes.
- Public `node tools/build.mjs --check` passed for citations and both simulator pages. A separate instrumented fs.readFile run rejected excluded manuscript-letter/history/baseline/private-review paths if requested; public freshness and generic portable packaging completed through 564 guarded reads, with zero excluded-path requests and 66 package entries.
- Generic/explicit selected-baseline allowlist tests passed: baseline absent by default, synthetic selected baseline included only on supplied selection, hash mismatch rejected and history excluded. Explicit current-document selection remains separate from generic packaging.
- Independently reconstructed the five-file source hash and compared the actual rendered recipe and embedded worker prefix. Engine SHA-256: `1c47105bf7f9f62305ad216b893e95738c35a3e907216a845816f073cd6d1c3a`. Actual worker source has the exact generated implementation prefix and fixed handler; no eval, Function, fetch, XHR or WebSocket calls. Existing renderer test executed that actual embedded worker and reproduced a saved specification. Image Figures without supplied alt text render empty alt text.

## Inspected and retained limits

Inspected numeric/data-only Figure boundary, finite/work/count limits, registered renderer selection, escaped metadata/JSON, source hash/runtime assembly, local finite timed worker, static drawing/data separation, public-source build choice, runtime allowlist, explicit baseline integrity, license-file/hash retention and package instructions. Package inventory hashes are not signatures or rights attestations. Local editor, ignored paths and folders are not OS isolation or protection from an agent/user permitted to read them.

This recheck covers affected statistical data flow, deliberate-fault sensitivity, privacy and functional integration, with a bounded visual/accessibility replay. It reuses unaffected prior independent evidence rather than repeating the full three-engine matrix or whole-interface/licensing review. Firefox/WebKit were not rerun for this last lexer identity. Actual native PDF layout, native Safari, screen-reader reading and physical touch hardware were not tested here; the existing manual-acceptance checklist keeps those limits open. No private manuscript science, baseline content, author declarations, coauthor approval, release, publication or journal submission was inspected or authorized by this result. No blanket statistical/security/accessibility/licensing certification is implied.
