# Bounded literature and reader-copy recheck

December 3, 2026. Read-only candidate: snapshot `llm-infiltration-review-4`, `IDENTITY.json`. SHA-256 identity was independently matched for both templates, bibliography, and all three generated pages.

- Letter template: `655ad67e87d7ce3e3fb72b89190d502978e791db12347e04747528e9e0b4040c`.
- Simulator template: `4933ccde46aab10dcd5cbb9dce1022dd8b45c74c78a9fe75d25893c2eaf50eb9`.
- Generated letter: `5cd952c94cd6fc5e3430398397a2bc0c2e77ecd91d9cbb69873d2b2257295004`.
- Generated simulator: `ae93ba31acad59c0b74a8e0b849644c8701a9def5082c9a58176fdcee0258303`.
- Generated reviewer simulator: `e5a86cfe8b719228d27c8d3fdddb6e42ec0bbb421d7a93a68b5d8fd38d3db765`.

This recheck preserves the original raw findings in [literature-coherence.md](literature-coherence.md). It assesses the repairs and corrected Buss attribution; it is not a fresh full-interface or publication review.

## Closure

| Finding | Disposition | Evidence |
|---|---|---|
| LIT-001, unconditional negative-value/reversal caption | Closed | Simulator template line 53 now defines negative values as women having the higher response rate. This remains correct for positive, negative, and zero human contrasts. The revised caption is present in both generated simulators. |
| LIT-002, retained-mixture domain | Closed at exposition level | Letter template line 11 introduces the retained response probability with `k > 0`; the adjacent mixture contrast inherits that qualification. The generated letter contains it. Simulator template lines 65–67 separately and explicitly qualify both retained contamination and retained response probability. |
| LIT-003, undefined contrast symbols | Closed | Simulator template line 69 defines both `Δ_b = r_b0 − r_b1` and `Δ_e = r_e0 − r_e1`; both generated simulators contain these definitions. |
| LIT-004, developer-facing library inventory | Closed | Simulator template line 85 replaces library/version narration with the reader's reproduction/export information and a software credits/license disclosure. The generated pages contain this wording. This closure does not audit the license inventory itself or substantiate data-flow claims. |

## Corrected numerical attribution

Letter template line 14 now attributes `.60`, `.17`, and total `N=202` directly to Buss et al., DOI `10.1111/j.1467-9280.1992.tb00038.x`. It identifies equal allocation as the authors' planning assumption. Simulator template lines 45 and 78 do the same; both generated simulators resolve the citation to Buss et al. (1992). The regular simulator separately retains a Cox–Sagarin citation for their use of the equal-allocation planning assumption; the reviewer simulator omits that identifying clause without changing the stated assumption.

The bibliography now has a distinct Buss entry separating numerical attribution from assumed group sizes. It explicitly states that the original Buss full text was not independently inspected and identifies the user's correction and supplied manuscript as the numerical-attribution evidence. That provenance statement is proportionate: direct citation placement has been corrected, while no new independent source verification is claimed. I did not retrieve or read original Buss full text during this recheck.

## Literature evidence reused

The strongest four prior-literature claims in the letter and simulator remain substantively unchanged. Reuse the primary-source checks for Maniaci–Rogge, Stosic and colleagues, Chen and colleagues, and Castorena and colleagues preserved in the original report. No repeated browsing was necessary for these unchanged claims. Citation-curation JSON still describes Cox–Sagarin as advance online publication without final pagination.

## Limits and outcome

Inspected the current letter and simulator templates, changed bibliography attribution, citation-curation JSON, and relevant compiled text in `letter.html`, `simulator.html`, and `simulator-review.html`; matched their snapshot identities. This was a source/generated-text inspection, not browser operation, visual QA, numerical execution, or build-freshness certification. Other code, chart interaction changes, anonymous packaging, and privacy/licensing behavior are outside this bounded recheck.

All four LIT findings are closed for the reviewed identity. No new blocker emerged within this bounded scope. No journal submission, release, author approval, original-Buss independent verification, or final publication readiness is inferred.

---
Local filesystem paths were redacted for the public repository. Findings and conclusions are unchanged; unmodified originals are retained locally outside Git.
