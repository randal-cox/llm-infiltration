# Contract, coherence, security and licensing — independent first pass

Review date: December 3, 2026. Candidate: `temporary-review/llm-infiltration-review-1`; identity: `IDENTITY.json` (all listed SHA-256 values matched). No candidate files were changed. This report was prepared without reading another critic's report. Findings are bounded to this first implementation, not claims about completed policies, tests, publication or deployment.

## Findings

### CS-001 — P1 / high confidence — Save-to-HTML does not safely serialize untrusted settings

**Exact locations:** `src/ui.js:6–9`, `src/ui.js:128–133`; `src/model.mjs:4–15`; corresponding embedded code in `simulator.html`.

**Observation:** URL hash JSON is merged wholesale into settings. Validation checks known numeric fields but does not discard unknown properties. These extra properties survive the object spread into `params`. Saving assigns `JSON.stringify(params)` to a script element's text content, then serializes the complete document via `outerHTML`. JSON serialization does not escape HTML parser script-closing tokens. DOM text assignment itself is safe; serialization and reopening the resulting HTML creates the trust boundary.

**Code-level reproduction/inspection:** Trace an otherwise valid settings object containing an extra text-valued property through merge, validation, clone text assignment and HTML serialization. Text containing an HTML script termination sequence remains unescaped in the serialized JSON script body. No executable payload or successful exploit execution is required to establish the unsafe data path; this is a source-level finding. A preliminary browser launch did not run because the configured Playwright Chromium executable is absent, and no further active security tests were performed.

**Impact:** A reader who follows an externally supplied settings link and saves the simulator can produce an HTML file whose contents acquire attacker-controlled markup on reopening. The shared offline artifact should not gain behavior from arbitrary URL settings.

**Expected:** Build a new canonical settings object from an explicit allowed-key schema, rejecting or stripping unknown keys. Serialize all embedded script JSON with HTML-safe escaping (at minimum `<` as a JSON Unicode escape). Preserve numeric settings round trips. Validate the serializer with inert boundary strings and parser-level assertions.

### CS-002 — P2 / high confidence — Standalone letter drops bundled MIT permission/copyright notice

**Exact locations:** `letter.html:37` through the embedded citation-inspector module; `src/letter.template.html:22`; `vendor/cite/LICENSE:3–13`.

**Observation:** `letter.html` includes the substantial cite.inator inspector JavaScript bundle. Its leading banner says “MIT | See LICENSE,” but the standalone file contains neither the cite.inator copyright notice nor the permission notice. A complete-text search finds zero instances of “Permission is hereby granted” in the letter. The simulator, by contrast, embeds the supplied license texts. Source-repository preservation alone does not put those notices in a separately shared standalone letter.

**Reproduction:** Inspect or distribute `letter.html` alone and search its source for the cite.inator copyright and MIT permission notice. Both are absent. Compare with `vendor/cite/LICENSE` and the simulator's embedded notices.

**Expected:** Include the relevant license text in the letter artifact, such as an HTML comment or concise license disclosure. The confirmed omission concerns the runtime inspector; whether build-only renderer/compiler output creates further notice obligations was not independently determined. No external legal conclusion beyond the supplied license's stated inclusion requirement is asserted.

### CS-003 — P2 / high confidence — Valid off-grid settings combine different infiltration levels in one table row

**Exact locations:** `src/model.mjs:5–6`; `src/ui.js:72–76` (`Math.round(params.f*50)` followed by `mixture(params,params.f,...)`); `src/simulator.template.html:36` (infiltration range step `.02`).

**Observation:** Validation permits every finite `f` in `[0,1]`. Hash and embedded saved settings therefore accept, for example, `f=.51`. Selection renders exact mixture quantities at `.51`, but takes simulated p-values and rejection frequencies from `points[Math.round(.51*50)]`, namely `.52`. The row title identifies `.51`, without disclosing the different simulation level. Native range coercion can also make the handle position disagree with the original internal value, since assigning a value to an input is not read back into `params`.

**Reproduction:** By source trace, load otherwise-default settings with `f=.51`; after completion, compare the table's mixture columns against `.51` and its simulation columns against grid point 26 (`.52`). This is a deterministic interpretation of the code, not a browser-observed result.

**Expected:** Either restrict/snap accepted `f` values to the chart grid and use that canonical value everywhere, explicitly label the grid approximation, or simulate the selected off-grid point. Share/save settings should faithfully describe displayed results. Related accepted ranges also exceed visible controls (`N=4` versus slider minimum 20; `reps=100` versus select options starting at 500), so the canonical settings/schema sweep should cover all controls.

### CS-004 — P3 / high confidence — Current documentation contradicts implemented state

**Exact locations:** `docs/authoring.md:21` (“neither page has been implemented yet”); `docs/letter-plan.md:26` (“No exploratory UI or simulation results exist yet”).

**Observation:** These statements coexist with generated simulator/letter artifacts and implemented simulation source in the identified packet. They are not marked as dated historical checkpoints.

**Reproduction:** Read these lines alongside the top-level entry files and `src/model.mjs`.

**Expected:** Keep the proposal/history separately identified, or update the single current status to implemented/unverified/integrated/released distinctions. Do not imply validation just because implementation now exists.

## Coverage ledger

| Area | Evidence and outcome | Limit |
|---|---|---|
| Packet identity | Every entry in `IDENTITY.json` rehashed successfully; manifest SHA-256 entries also match actual vendored files. | Matching hashes prove packet identity, not provenance authenticity or behavior. |
| Standalone/offline contract | No external script/style import observed in generated HTML; simulator embeds worker/model/UI/Dygraphs, equations and citation cache. Four chart containers present. Simulator template has no link to the letter. | Browser offline execution and saved-copy rendering not verified by this reviewer. |
| Build integration | Generated math is MathML; equations/cross-references use draft notation and cite markers compile into citation markup. Public authoring libraries rather than Commons runtime appear in packet. | `tools/` is missing although package scripts invoke `tools/build.mjs`; test sources also absent. Cannot reproduce or accept build/test behavior from this packet. Parent confirmed accidental packet omission and requested it remain unchanged. |
| Settings/trust boundary | Read hash ingestion, validation, display, worker messages, exports and serializer. CS-001 and CS-003 above. | No successful browser security execution. No security scanning service run. |
| Privacy/network | App source has no upload, telemetry, fetch or network API. Cite inspector's optional fetch is for a configured same-origin `data-cache`; pages contain no such attribute and initialize an inline cache. Source-link navigation is user initiated. Inspector uses localStorage for its library-access profile. | Static analysis, not captured network traffic. “No data are uploaded” is consistent with normal source paths, not a guarantee against arbitrary extensions or altered HTML. |
| Private supplied paper | No PDF file occurs in packet identity or file inventory; source refers to published DOI and bibliographic metadata. No supplied paper text/PDF is embedded as a distributed document. | Did not compare every prose phrase against the private PDF or inspect Git history/public-host contents. |
| Licenses | Root MIT license, vendor notices and checksummed provenance present. Simulator embeds copyright/permission texts. Letter runtime-notice omission is CS-002. | Did not independently authenticate upstream commits or perform a full transitive dependency/license audit. |
| Dependency provenance | Cite version/commit recorded; draft checkout head and exact file hash recorded with explicit working-tree caveat; KaTeX/Dygraphs versions and hashes recorded. This appropriately avoids claiming draft helper as a release. | Snapshot does not establish upstream origin by itself; local license files treated as packet evidence. |
| Scientific framing | Letter and simulator explicitly bound outputs to hypothetical rates; no observed claim of empirical LLM detector calibration. Incoming versus retained contamination, attrition, direction, conditional source-screening independence, independent records and excluded extensions are distinguished. | Statistical correctness receives a separate adversary; this review does not accept numerical engine accuracy from narrative agreement alone. |
| Literature credit and DOI checking | Closest carelessness/simulation antecedents credited; existing interactive simulator named. Annotated bibliography distinguishes reading depth, abstract-only sources, DOI match and claim support; JSON DOI receipts are retained. Novelty explicitly not established. | Did not browse/recheck Crossref or inspect all original papers. Receipts support a recorded metadata check, not independent claim verification. |
| Manuscript coherence/reproducibility | Letter is clearly draft, includes hypothetical examples and link to simulator, avoids presenting robust human-target inference as guaranteed from a naive mixture test. | Selected publication figure(s), reproducible scenario deep links/seed alongside figures, archival record and author declarations remain draft acceptance work; absence is not treated as a falsely completed release. |
| Repository respectability | Package defines build/test/browser-check commands. | No policy/test completeness claimed or assessed; snapshot lacks executable build/tests. |

## Assessment

The main contract and scientific boundaries are thoughtfully expressed. This packet should not be accepted as a finished distributable until the settings-to-HTML trust boundary and standalone letter notices are corrected. The selected-level discrepancy affects validity of shared settings and should be resolved before relying on exported tables. Missing build/test sources prevent a reproducible packet-level integration judgment; they are a review coverage limitation, not inferred proof of a broken application.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
