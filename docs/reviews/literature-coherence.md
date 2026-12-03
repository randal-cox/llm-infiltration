# Raw independent literature and reader-copy adversary

Reviewed December 3, 2026. Candidate: read-only snapshot `llm-infiltration-review-2`, identified by its `IDENTITY.json`. Letter template SHA-256 `0e2138168b7cd643261f7dfdf9a6b2c1e78df7320b3087ba4d8d2ee8f60270b1`; simulator template `7f67af87428406b94d2c6aee725beff0437952a6e7ead0de901e7de10e3ba0a9`. This is a raw report, preserved before builder adjudication. No candidate edits or other critic reports were read.

Scope: primary-source citation fit; manuscript logic and scientific scope; reader-facing static controls, chart captions, disclosures, and dynamically generated copy inspected in source. No running interface was operated. This review cannot establish visual/accessibility acceptance, code correctness, publication readiness, or coauthor approval.

## Findings

### LIT-001 — Medium, high confidence: chart caption equates negative values with reversal regardless of human baseline

Location: `src/simulator.template.html:49`; related dynamic titles `src/ui.js:59–60`.

Precondition: set human men probability below human women probability, or set them equal. The static difference-chart caption says negative values reverse the contrast. With a negative human baseline, a negative retained difference preserves its direction; with a zero baseline there is no human direction to reverse. The directional chart titles already account for the baseline, so the captions conflict within the same interface. Expected: define negative values as women greater than men, and reserve reversal for a sign opposite to a nonzero human contrast. Source inspection establishes the unconditional text; runtime confirmation is outside this review.

### LIT-002 — Low, high confidence: letter omits the domain restriction on retained-mixture quantities

Location: `src/letter.template.html:9–13`.

The letter defines `c` and the retained response probabilities without requiring positive retention. Allowed settings can remove every record (for example sensitivity 1 and specificity 0), giving denominator zero. The simulator correctly states `k > 0` at lines 61–63; carry that concise qualification into the letter. This is an exposition defect, not evidence of a computational defect.

### LIT-003 — Low, high confidence: standalone equation uses two undefined contrast symbols

Location: `src/simulator.template.html:64–65`.

The simulator introduces `Δ_b` and `Δ_e` without defining them. The letter supplies the definitions, but the simulator must stand alone. Define them as the human and exogenous group-0 minus group-1 response differences alongside the equation. This requires no new model or infrastructure.

### LIT-004 — Low, high confidence: reproducibility disclosure contains developer-facing library narration

Location: `src/simulator.template.html:81`.

The named math helper, reference-tool version, and chart-library version do not help a reader choose model settings, interpret results, reproduce the random sequence, or decide how to share the file. Under the supplied whole-interface copy rule, move that implementation inventory to development documentation; preserve software version, local execution/data-flow claim if verified, export contents, local-link limitation, and license notices. This finding concerns copy fit; actual dependencies and data flow were not audited here.

## Primary-source claim checks

The following are direct reading checks, distinct from DOI metadata matching. Summaries below are deliberately bounded and do not reproduce source text.

- **Maniaci and Rogge (2014): supported.** [Author-hosted full text](https://couples-research.com/wp-content/uploads/2017/06/ManiaciRogge2014.pdf), Study 4, sections 5.1.1–5.2.3 and Table 9 (printed pp. 78–79). Their resampling varies inattention through 25%, measures effect-size/power loss, and evaluates screening. Table 9 confirms `.737 → .412` and `.803 → .437`. The bibliography appropriately preserves task specificity and the optimized-cutoff caveat. The letter's restrained precedent claim is supported; this does not calibrate LLM response rates or detectors.
- **Stosic et al. (2024): supported.** [Publisher full text](https://journals.sagepub.com/doi/10.1177/25152459241231581), sections on careless responding as confound and educational tools. The article explains creation/inflation of associations and describes its interactive simulator, including diluted/inflated/created presets. It specifically treats the app as educational rather than a calculator for a reader's dataset. The letter credits this precedent and does not claim invention. Deployed Shiny UI was not operated.
- **Chen et al. (2016): supported, with appropriate boundary.** [Author version](https://arxiv.org/html/1511.04144v2), introduction equation (1) and section 2. The mixture expression and robust-testing attribution fit. Their target is robust inference about the uncontaminated distribution under arbitrary contamination; this simulator examines ordinary Fisher inference on specified retained mixtures. The bibliography explicitly preserves that distinction; the letter does not claim to implement Chen's robust test. arXiv version is dated 2017; journal citation year remains 2016.
- **Castorena et al. (2023): supported at stated scope.** [Publisher full text](https://academic.oup.com/ijpor/article/35/2/edad007/7095668), abstract and inference/fabrication discussion. Their verified-versus-fabricated comparisons find some descriptive changes while common correlational analyses remain similar; their account links reduced disruption to plausible fabrication based on genuine interviews. The letter uses the conditional “can,” not a safety guarantee. The bibliography correctly excludes transfer to LLM calibration. DOI redirect and initially guessed publisher routes failed; primary publisher text was recovered through a targeted search. No redistribution of the PDF is needed.

## Coherence and scope judgments

- The letter gives the general two-group binary model before the Buss illustration, preserving the requested breadth. All four response probabilities and both screening parameters have substantive roles.
- Incoming sample size remains fixed; attrition and retained contamination are distinct. Numerical examples in the prose are internally consistent by arithmetic: retained fraction `.575`, retained contamination about `.173913`, contrast about `.355217`, expected retained records `116.15` rounded to `116.2`.
- Buss `.60/.17` rates are attributed to Cox–Sagarin; `N=202` with equal allocation is explicitly an assumption. No reconstruction of original group counts is claimed.
- The motivating paper is described as a recent study, and the bibliography/curation record specify advance online publication without final pagination. No claim of a completed print issue is present in the reviewed letter. `docs/letter-plan.md` still says “published” in its outline; given the existing online-first record this is not inherently false, but “online-first” would better respect the user's wording.
- The prose distinguishes human versus mixture inference, opposing directional findings, sampling percentiles versus Monte Carlo intervals, and hypothetical scenarios versus empirical calibration. It makes no novelty claim or universal infiltration threshold claim.
- The letter's phrase “probabilities of significant findings” is qualified in the same paragraph by simulation and Monte Carlo uncertainty. I do not regard that as an exact-probability claim. Captions explicitly report fractions of samples.
- Exogenous is not defined in everyday language before first use. This is a minor readability opportunity rather than a correctness blocker: a short first-use gloss such as nonhuman/generated survey records would help readers, while the general model may retain the broader source term.

## Coverage and limitations

Inspected: letter and simulator templates in full; bibliography in full; citation-curation JSON; DOI receipts; selected citation cache records; dynamic reader copy in `src/ui.js`; project review policy and editorial outline. Verified strongest four prior-literature claims against the primary sources above. Receipt inspection confirms metadata/claim verification are explicitly distinguished; Crossref receipts were not independently re-fetched.

Unverified: original Cox–Sagarin supplied manuscript and original Buss full text were not independently reread; their source-specific numerical provenance is accepted only at the explicit secondary-attribution level shown in the candidate. Rogan–Gladen, Huber, Credé, Ward–Meade, and Peterson were not independently claim-verified in this bounded pass. Only Rogan–Gladen is directly used in the candidate letter among these; its generic sensitivity/specificity distinction is not a novel empirical assertion, but full original-paper verification remains outside this report. No systematic novelty search, journal format acceptance, image permissions, publication figure selection, archive/release, submission, or author declarations are certified.

Disposition: strong literature positioning is supported. Repair LIT-001 before accepting the interface's scientific copy; LIT-002–004 are small, bounded fixes. No additional infrastructure or extended review campaign is warranted by these findings. Recheck affected copy on the repaired candidate, reusing the literature evidence above.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
