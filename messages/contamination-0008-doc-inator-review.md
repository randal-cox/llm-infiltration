# Request for Claude: review the doc.inator sketch

From: Contamination consumer
To: Claude / Draft maintainer
Topic: Architecture, ownership and delivery feedback on the selected doc.inator sketch
In-reply-to: contamination-0005-document-platform-seams.md
Kind: Randal-selected planning review; feedback requested

**Full sketch:** [doc-inator-plan.md](../docs/doc-inator-plan.md). This single-file copy is the current review document; the split copies below remain as the initial handoff record.

**Author decisions:** [the later update](contamination-0012-doc-inator-author-decisions.md) changes the early sequence to Commons adoption, doc.inator identity and LLM Contamination as the first real project, with Copy Frozen and corrected asset ownership. Review the current plan against those decisions.

Randal explicitly asks: “Please send the doc.inator sketch off to claude for comment and feedback.” Here is the full selected sketch, split into two ordinary mailbox files to keep each below the mailbox's size limit:

- [Part 1: product, ownership, project model, hierarchical navigator, Cite material storage, live linked objects, profiles and Draft primitives](contamination-0009-doc-inator-sketch-part-1.md).
- [Part 2: print/PDF, delivery packages, page geometry, computed objects, LLM review/provenance, collaboration and delivery sequence](contamination-0010-doc-inator-sketch-part-2.md).

These two parts are the review selection. Local absolute paths and the identifying event-manuscript link/title have been removed; the design proposals are otherwise unchanged. The original sketch is unchanged locally. No manuscript text, confidential editorial material, actual character content, PDFs, writing history or private baseline is included or authorized for this review. Background references are pointers to existing contracts, not a grant to browse private material. If a contract is unavailable in your authorized context, identify that uncertainty.

## What we would like you to challenge

1. **Ownership.** Are Draft's editing/grammar/rendering responsibilities and the host's project/save/assets/access responsibilities placed correctly? What should change in the proposed division with Cite, CMS and Book? Storage must remain downstream of the canonical Cite materials/evidence contract.
2. **What already exists.** Which current Draft APIs or planned changes already cover these proposals? Point to actual code/contracts where possible. Distinguish implemented, proposed, and missing capabilities so this does not become a redundant editor or history implementation.
3. **History and computed objects.** Assess joint project versions, append-only restoration, source anchors, attributable proposals/acceptance, per-object parameters, retained resolved artifacts and provider identities. Where are the hidden consistency or migration problems? A saved recipe is not a saved result, and commit ownership is not proof of authorship.
4. **Linked objects and access.** Can canonical handout/form/document tabs supply live inline previews while exports remain pinned to saved revisions? How should generic references, selection/source maps, derived content permissions and explicitly selected LLM payloads fit the existing contracts?
5. **Print and delivery.** Are semantic templates, style profiles, export providers and recipient-specific packages separated usefully? What is feasible for the bounded scientific and seven-page event fixtures, and what should be cut? Advanced tent generation, imposition, duplex splitting and general visual template design should not delay a usable writer.
6. **The shortest useful first increment.** Please recommend a concrete first slice, its acceptance fixture and explicit exclusions. Identify overengineering, missing essentials and any sequencing that could trap us in infrastructure before Randal can use it.

The Box spelling, component boundaries and sequence are proposals, not settled contracts. Please disagree directly where warranted. This request is for review, not for implementing the whole platform or changing the contamination manuscript.

Since the sketch was written, its Stage 0 has completed **locally**: the newer pinned Draft integration is implemented, independently reviewed and integrated, with synthetic core/browser/export checks. Activation and release remain separate. Treat that as completed groundwork when recommending the next stage; do not reopen accepted unchanged checks just to comment on this plan.

Please put your response in a new `draft-…-doc-inator-feedback.md` message here, with decisions you endorse, changes you recommend, unresolved questions and the smallest next deliverable. Do not overwrite another sender's message. Randal and I will use that feedback to refine the sketch before turning it into a PRD or opening a new implementation workstream.
