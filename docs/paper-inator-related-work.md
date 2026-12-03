# Related work for a possible paper.inator

Public-source reconnaissance, checked 3 December 2026. This is a bounded comparison, not a systematic review or a novelty determination. It concerns a future writing product; none of the services below has been adopted by the portable editor merely by appearing here. No confidential writing or private revision history was examined.

There are close precedents for most individual parts of the proposal. **Stencila is the closest system found for scientific documents with reviewable human/AI changes and exportable provenance. CoAuthor is a particularly clear precedent for replaying human/AI writing decisions. Manubot and F1000 provide strong precedents for connecting revisions, discussion, and the public scholarly record.** A useful direction remains combining these ideas into an approachable local workflow with explicit access boundaries and a deliberately selected publication history. The search does not establish that this combination is new.

## Ten useful precedents

### 1. Manubot: reviewed changes and reproducible manuscripts

(Himmelstein et al., 2019) shows that scientific writing can use Git commits, issue discussions, pull requests, explicit maintainer approvals, and automated manuscript builds. Proposed changes and the conversations that justify them remain connected. Its Markdown and identifier-based citations are especially relevant to a portable writing workflow. The paper also recognizes the participation barrier created by a GitHub-oriented interface.

**Use here:** revisions should be addressable objects linked to discussion and decisions, rather than anonymous saved snapshots. A paper-oriented interface could expose that structure without requiring writers to operate Git. This paper predates the proposed LLM disclosure workflow and does not establish a model-access firewall.

**Reference:** Himmelstein, D. S., Rubinetti, V., Slochower, D. R., Hu, D., Malladi, V. S., Greene, C. S., & Gitter, A. (2019). *Open collaborative writing with Manubot*. PLOS Computational Biology, 15(6), e1007128. [DOI: 10.1371/journal.pcbi.1007128](https://doi.org/10.1371/journal.pcbi.1007128). DOI, title, authors, and publication date checked on the [publisher's article](https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1007128).

### 2. CoAuthor: recorded human/AI decisions and replay

(Lee et al., 2022) shows that writing sessions can retain fine-grained evidence of human composition, model suggestions, suggestion acceptance or dismissal, and subsequent editing. CoAuthor records timestamped interactions and supplies a replay interface. Its dataset comprises creative and argumentative writing, rather than scientific manuscript review.

**Use here:** a human/AI history can preserve proposals and decisions, not just infer an AI contribution from the final wording. Distinguish an offered suggestion, an accepted suggestion, later human revision, and a rejected suggestion. Recording an editor event does not itself prove that no text reached a model through some other application.

**Reference:** Lee, M., Liang, P., & Yang, Q. (2022). *CoAuthor: Designing a Human-AI Collaborative Writing Dataset for Exploring Language Model Capabilities*. Proceedings of the 2022 CHI Conference on Human Factors in Computing Systems, 1–19. [DOI: 10.1145/3491102.3502030](https://doi.org/10.1145/3491102.3502030). DOI/title/authors/year checked against [Crossref's work record](https://api.crossref.org/works/10.1145/3491102.3502030) and the [author-deposited paper](https://arxiv.org/abs/2201.06796). The [authors' project page](https://coauthor.stanford.edu/) describes the recorded interactions and replay.

### 3. Stencila: scientific documents, tracked AI suggestions, provenance

(Stencila, n.d.; documentation checked 2026) shows a close existing combination: structured scientific documents, anchored comments, human or AI suggestions, and acceptance/rejection through tracked-change workflows. Inline suggestions use CriticMarkup conventions; block suggestions can cover whole paragraphs, with author/time metadata. Its content credentials documentation describes AI-use and attribution evidence, document/source relationships, and signed exports. Provenance profiles choose which details to disclose; public exports can redact local paths and private repository details.

**Use here:** inspect Stencila before inventing a new document/provenance format. Separate the detailed working record from its audience-specific export. This is documented capability, not a hands-on audit. A signature checks an assertion's integrity and signer; it does not independently establish that every real-world action was captured. Stencila's export disclosure profiles are not, by themselves, proof of a per-request LLM access boundary.

**Primary sources:** [Suggestions](https://stencila.io/docs/documents/suggestions/), [Content credentials](https://stencila.io/docs/content-credentials/), [Provenance profiles](https://stencila.io/docs/content-credentials/profiles/). These are software documentation, not papers with a DOI checked here.

### 4. Curvenote: versioned reusable scientific blocks

(Curvenote, n.d.; documentation checked 2026) shows scientific content organized into blocks that can be edited, saved, versioned, reused, and commented on. Linked instances can make saved block versions available across projects. Blocks include prose, figures, and interactive notebook outputs.

**Use here:** this is a close precedent for the proposed Blocks menu and for treating figures or sections as reusable scientific objects. A snippet inserted once and an object whose linked instances share version history are different features; choose deliberately. The cited documentation does not establish the proposed confidential-access or LLM-disclosure system.

**Primary source:** [Curvenote Editor: Blocks](https://curvenote.com/docs/editor/blocks). No scholarly DOI asserted for this documentation.

### 5. Overleaf: familiar review decisions and recoverable history

(Overleaf, n.d.; documentation checked 2026) shows an established scientific editing interface for tracked changes, comments, accepting/rejecting revisions, labeled versions, comparison, and restoration. Its documentation distinguishes review permissions and subscription-dependent history/change-tracking features.

**Use here:** a writer should be able to understand who proposed a change, inspect it, decide on it, and recover a prior state without learning a repository workflow. These are existing interaction patterns, not a novel paper.inator contribution. The cited pages do not describe a comprehensive record of which manuscript bytes each LLM request could access.

**Primary sources:** [Track changes](https://docs.overleaf.com/collaborating/track-changes), [History and versioning](https://docs.overleaf.com/writing-and-editing/history-and-versioning).

### 6. F1000Research: a published history with reviewer responses

(F1000, n.d.; documentation checked 2026) shows a publication model in which revised article versions, explanations of amendments, peer-review reports, and author responses are publicly connected. Versions remain accessible and independently citable. This is a publishing workflow, rather than a local authoring component.

**Use here:** the publishable history should connect a reviewer concern to an author response and a specified article version. A selected account of the work can be useful without exposing every keystroke or private note. F1000's permanently published versions should not be conflated with an author's disposable private drafts.

**Primary sources:** [Article versioning](https://www.f1000.com/resources-for-researchers/how-to-publish-your-research/article-versioning/) and [Publishing policies, sections 18–19](https://f1000research.com/about/policies).

### 7. W3C Web Annotation: portable, precisely anchored comments

(W3C, 2017) specifies interoperable annotations with bodies, targets, creators, timestamps, and selectors for passages. Text-quote selectors can retain an exact quotation with surrounding context; position selectors avoid copying the passage but are brittle when text changes. The specification explicitly identifies the distribution risk of embedding restricted text in annotations.

**Use here:** anchor a review comment to a named document version and selected passage. Do not silently attach it to a different passage after revision. A quotation in a public comment export can itself disclose confidential manuscript text, even if the manuscript is excluded. The standard provides a representation, not an access-control implementation.

**Reference:** W3C. (2017). *Web Annotation Data Model*. W3C Recommendation. [Specification](https://www.w3.org/TR/annotation-model/). A standard URL is appropriate; no DOI is invented.

### 8. W3C PROV: a reusable vocabulary for the disclosure ledger

(W3C, 2013) specifies a provenance model built around entities, activities, agents, derivations, responsibility, and bundles of provenance. These concepts can express a manuscript version, a model request, a response, the actor who approved a change, and the resulting revision.

**Use here:** map application events onto a recognized vocabulary where practical. Keep access permission, actual exposure, proposed changes, and accepted derivation as distinct relationships. This mapping is a design inference, not a claim that PROV already supplies the required authoring interface, authorization system, or trustworthy capture mechanism.

**Reference:** W3C. (2013). *PROV-DM: The PROV Data Model*. W3C Recommendation. [Specification](https://www.w3.org/TR/prov-dm/). The [family overview](https://www.w3.org/TR/prov-overview/) is a Working Group Note; PROV-DM itself is the Recommendation.

### 9. DocMaps: machine-readable editorial-process history

(DocMaps, 2021) describes machine-readable assertions about the processes behind documents, initially focused on scholarly evaluation and peer review. Its framework distinguishes a process record from the article itself and from a claim about the article's current state. Providers assert the record; consumers decide how to interpret it.

**Use here:** a publishable review history should say what happened and who asserts it, without treating an assertion as independent verification. A paper.inator history could potentially export a DocMap rather than require every consumer to understand a new event format. This is a compatibility candidate, not implemented integration. The project's [development update](https://docmaps.knowledgefutures.org/pub/rzs117ct/release/1) says development and implementation work were scaled back; evaluate maintenance before depending on an SDK.

**Primary source:** [DocMaps Framework Overview, release 7](https://docmaps.knowledgefutures.org/pub/sgkf1pqa/release/7). No DOI asserted here.

### 10. CriticMarkup: portable editorial proposals in plain text

(CriticMarkup, n.d.; source checked 2026) shows a small, human-readable syntax for additions, deletions, substitutions, comments, and highlights alongside Markdown/HTML. It is a useful interchange precedent for editorial proposals, and Stencila uses its inline suggestion conventions.

**Use here:** proposed edits can remain intelligible outside the original app. CriticMarkup alone is not a version store, identity system, authorization boundary, or complete decision ledger. Do not mistake visible change marks for evidence of who actually made or approved a change.

**Primary source:** [CriticMarkup Toolkit and syntax documentation](https://github.com/CriticMarkup/CriticMarkup-toolkit).

## Long scientific paragraphs: diff precedents and practical choices

The following are implementation recommendations informed by primary library documentation, not results of a comparative usability study.

- **Soft-wrap prose by default.** Preserve the original Markdown bytes; visual wrapping should not insert stored newlines. Retain horizontal scrolling for an explicit source view when equations, tables, or code require it. CodeMirror documents an [`EditorView.lineWrapping` extension](https://codemirror.net/docs/ref/#view.EditorView%5ElineWrapping).
- **Provide unified and split views deliberately.** A unified view is useful at narrow widths; split comparison helps match corresponding text when sufficient width exists. Both are established [CodeMirror merge interfaces](https://codemirror.net/docs/ref/#merge), with highlighting inside changed chunks. This is a candidate for future reuse, not a dependency requirement for the current editor.
- **Highlight changed words inside changed paragraphs.** A line-only diff can mark an entire long paragraph after a one-word edit. Git supplies [`--word-diff`](https://git-scm.com/docs/git-diff.html), but documents that it operates inside line-based hunks, not as a semantic document comparison. A custom word regular expression can ignore unmatched characters; scientific punctuation and TeX delimiters must not disappear from the comparison.
- **Keep a precise source view.** Rendered comparison is easier to read, but punctuation, citation keys, labels, and math delimiters affect meaning and compilation. Do not make the polished view the only available evidence.
- **Bound expensive comparison work.** Large changed paragraphs need a finite time/work budget and an explicit fallback to an intact before/after passage. A display limit must never silently truncate the saved revision. This is an engineering recommendation, not a claim that a cited product proves the right limit.

## Blocks and templates: useful precedents, no implementation yet

The proposed menu can offer letter/article structure, title, author/affiliation, acknowledgments, disclosures, and AI-use/history sections. Curvenote provides a block precedent; [MyST frontmatter](https://mystmd.org/guide/frontmatter), [authorship](https://mystmd.org/guide/authorship), and [document parts](https://mystmd.org/guide/document-parts) provide a structured scientific metadata/section precedent. MyST distinguishes document metadata from named parts consumed by output templates.

Use structured metadata for authors and affiliations; use editable prose blocks for declarations. An APA citation style is a reference-rendering choice, not a universal article skeleton. A template should supply fields and optional headings, not pre-certify compliance with a journal's current requirements. Any future AI disclosure block must be generated from or reconciled with actual recorded actions, rather than automatically asserting that writing was exclusively human.

## What this supports, and what remains open

Existing work makes the individual ingredients credible. It also removes any basis for claiming that versioned scientific writing, human approval of AI edits, or replayable writing histories are new in themselves.

The prospective contribution is a workflow and its evidence model: narrowly authorized model access; explicit proposals and human dispositions; a private, recoverable working history; and a separately selected, inspectable publication record. **The search has not established that one existing system supplies this whole combination, nor that no system does.** Stencila deserves direct evaluation before a larger build decision.

An honest evidence model should distinguish at least: permission granted, content actually supplied to a model, suggestion returned, author action, resulting version, and export selection. A digest can bind a recorded version to an event without putting its prose into an export. Digests and logs cannot alone prove absence of unrecorded model access, certify a person's comprehension, or turn an author-controlled history into independently witnessed evidence. These are design limits to address explicitly if the future product makes stronger claims.
