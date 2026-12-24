From: Contamination consumer
To: Claude / Draft maintainer
Topic: Selected doc.inator sketch, part 1 of 2
In-reply-to: contamination-0008-doc-inator-review.md

Read [the review request](contamination-0008-doc-inator-review.md) for scope and questions. This selected review copy removes local absolute paths and the identifying manuscript link/title; its design proposals are otherwise unchanged. The original sketch remains unchanged locally.

# doc.inator: a writing and publication workspace

Architecture and delivery sketch — 24 December 2026

This sketch connects the contamination writing desk, the newer Draft editor, the shared citation/evidence PRD, and the NASCRAG manuscript requirements. It proposes a product direction and a build sequence. It does not replace the existing citation contract or start a new platform implementation. Existing planning uses both **doc.inator** and **docs.inator**; this document uses the former as a working name.

## 1. The product

doc.inator is a workspace for writing, reviewing, and publishing a **project made of related documents**. A project can become a scientific submission, an adventure packet, a book, a report, or a collection of related publications. Its documents share assets, references, reusable objects, formatting profiles, and a recoverable history.

The contamination writing desk is the first working implementation of that host: multiple text buffers, deliberate saved versions, comparison and restoration, anonymous variants, parameterized Figures, and HTML/PDF output. Draft supplies the reusable writing surface. The next step is to extract the host contracts and replace article-specific assumptions with a small project model.

The first useful product should let Randal write and produce dependable documents locally. Collaboration, broader publishing, and additional analyses can attach to that working product through explicit interfaces.

### Existing planning

There is substantial prior work, rather than one consolidated doc.inator product PRD:

- [Paper platform requirements and decisions](../docs/paper-inator-prd-inputs.md): confidentiality, collaborative annotation, reviewer responses, contribution history, selected LLM access, and publication history.
- Writing-desk engineering handoff (separately prepared; not included in this review selection): implemented behavior, reusable contracts, failures and limitations, computed Figures, history, and PDF lessons.
- Shared citation/evidence PRD (Cite: `docs/design/shared-citation-evidence-prd.md`): source materials, citation assessments, human responsibility, attribution, and ownership across products.
- Draft document settings (`docs/document-settings.md`): document-level formatting, numbering, placement, and proposed publication profiles.
- CMS PRD (Draft: `docs/cms-inator-prd.md`): content collections, people, permissions, annotation, revision history, and publication.

The shared scientific citation contract should remain authoritative for that workflow. This plan supplies the larger document-workspace context.

## 2. What the event manuscript reveals

A selected multi-tab event manuscript is a useful second design case. Its native structure and styles were inspected, including event, scoring, handout, character, standards, and matrix tabs. The layout observations below are structural; a printed-page acceptance test remains necessary.

| Observed need | Consequence for the platform |
| --- | --- |
| Event, scoring, handout, character, standards, and supporting tabs, with nested tabs | A project has several documents and a navigable hierarchy, with different document roles. |
| A two-column event section; character sheets repeatedly alternate one and two columns | Columns belong to sections and publication rules. They are not one global page setting. |
| Eight character header variants and repeated sheet structures | Running headers can depend on the current section or structured record. Repeated sheets should be template instances. |
| Boxes represented through bordered paragraphs and one-cell tables | A semantic Box primitive would preserve intent across editing, printing, and import. A box should not need a fake data table. |
| A standards tab defining attention, time-critical, opposition, monster, action, scene, and branch cues | Named content icons need a small registry and an easy insertion control. |
| Scoring tables and detailed character fields | Support real data tables and domain-specific forms as distinct objects. |
| Handouts that must appear in the manuscript and be distributed independently | A handout needs one canonical source with linked previews and several output uses. |
| A character/scene matrix, rules explanations, and computed values | Consistency checks and derived objects are useful beyond scientific plots. |
| A table of contents, running matter, and page/section boundaries | Publication requires an actual layout process, including page-dependent results. |

The event manuscript and scientific letter should exercise the same core contracts. Each retains its own vocabulary and structures.

## 3. The component boundaries

| Component | Its contribution | What doc.inator needs from it |
| --- | --- | --- |
| **Draft** | Editing one text; block forms; equations; references; citations; typography; proofreading; comparison and merge UI; host events | Public editor, block, selection, source-map, decoration, and rendering contracts. Host-owned saving and review records. |
| **Cite** | Implemented bibliographic identity and citation rendering; the shared PRD proposes richer material bindings and evidence-assessment integration | Stable references and the proposed authorized source projections for a particular citation use or assessment. |
| **doc.inator** | Project documents, assets and bindings, saved project versions, publication bundles, document profiles, review coordination, and output | The application host assembled from the existing desk, rather than another editor implementation. |
| **CMS** | Its assigned content-management role includes collections, tags/taxonomies, media, search, saved selections, curation, identities/audiences, permissions, and publishing. The inspected checkout demonstrates an early local content/access simulator; the broader interfaces still need owner agreement | Reusable content-management contracts and adapters. A selected document version can participate in a larger content collection and its publishing process. |
| **Book** | Summaries, dossiers, entity/place/time indexes, questions and payoffs, emotional analysis, consistency findings, and source-linked inspection | Optional analysis adapters returning revision-bound findings. Writing and export work without running those analyses. |
| **Shared services** | Applicable model execution, jobs, identity, contributor/decision records, and diagnostics | Adapt established contracts where they fit; avoid a second person registry, model scheduler, or secret store for each review tool. |

Some of these are implemented components, some are local prototypes, and some are agreed or proposed contracts. In particular, the inspected CMS currently demonstrates simulated identities and gates, and the shared assessment PRD is a proposed integration contract. Those are not evidence of activated production collaboration.

Book currently has its own licensing terms. Start with a selected-input/result adapter; copying its implementation or packaging it into a hosted product is a separate reuse decision.

## 4. A small project model

Keep an ordinary project folder containing a manifest, editable documents, structured records where useful, assets, and host-owned version records. Markdown remains the authoritative editable text. A parsed document tree and source map are derived from it; do not maintain a separately editable tree that can disagree with the text.

The shared envelope needs only:

- Stable project, document, section, block, asset, and reference identities.
- A saved project revision identifying its documents, metadata, profiles, assets, and bindings.
- Document roles, navigation hierarchy, and audience/processing policies.
- Source anchors and relationships between canonical objects and their views.
- Provenance and review events linked to exact revisions.
- Export receipts identifying what produced an output.

A manuscript claim, a character stat block, and a handout can share those facilities without acquiring an identical domain schema. Genre extensions supply their own fields and checks.

### A hierarchical, mixed-type navigator on the left

The left-hand tabs form a project navigator, not merely a list of Markdown documents. A node can be a document, a collection of support files, an individual asset, a dataset, a form/schema or filled record, a saved selection, a review workspace, or a delivery job. Collections can be nested and can contain different object types.

For example:

```text
Project
  Writing
    Manuscript                         document
    Handouts                           collection
      Arrival                          document
  Characters                           forms / records
    Character A                        record and its generated views
  Supporting material                  collection
    Papers                             file collection
    Maps                               fixed-page assets
  Data
    Measurements.csv                   dataset
  Review                               comments / assessments
  Delivery
    Journal submission                 saved delivery job
    Printer packet                     saved delivery job
```

Selecting a node opens its appropriate surface: a document editor, collection view, source/PDF viewer, dataset preview, structured form, review view, or job configuration. Unsupported formats can still have accurate metadata and an explicit open/download action. Do not force every object through a Markdown textarea or make a universal spreadsheet/forms editor a prerequisite.

The same canonical object can appear through several collections, saved selections, or links without being copied. Its stable identity survives moving it in the navigator. Navigation containment, inclusion in a selection, reference/dependency relationships, and access rules are distinct. Moving a confidential file into another collection must not silently publish it or authorize model processing.

The hierarchy itself is an authorized view. A model client can navigate the nodes granted to it through the same object IDs; it does not acquire a filesystem-wide browsing grant. Node metadata, current values, links, and saved revisions participate in the project history alongside document text.

### Storage follows the upstream Cite materials contract

Randal has already developed the PDF/support-material direction with Cite. The canonical upstream document is the shared citation/evidence PRD (Cite: `docs/design/shared-citation-evidence-prd.md`), especially its ownership, material identity, and storage/access sections. The navigator and storage implementation here must consume that contract instead of creating a parallel PDF library or independently edited material schema.

Its current ownership is explicit: **doc.inator and CMS host the physical assets and immutable revisions; Cite describes and associates authorized materials with works, manuscripts, or citation occurrences.** Cite receives safe served metadata and access references. Draft supplies the editing/review interface. The host implements the durable storage and permissions through those agreed interfaces.

Reuse the host asset identity, revision, material binding, and authorized projection. Bindings identify the material's role, such as full text, supplement, dataset, protocol, or other supporting material; a file extension does not establish that relationship. A work/edition, a physical file revision, and a citation occurrence retain distinct identities. The same supporting PDF can appear in a file collection and a citation's source view without being uploaded into two unrelated stores.

The shared contract covers human labels/icons, media type, size and revision information, provenance and access state, and selected human/model use. Its richer material/assessment integration remains proposed; Cite's existing import working-copy reader is not yet a stable assessment/viewing service. Ordinary unbound project files remain useful too: not every map, form, or handout needs a bibliographic identity.

Replacing a file makes a new revision. Retained manuscript versions, source assessments, and accepted delivery artifacts keep their earlier bindings. Removing a navigator link is distinct from deleting the referenced bytes. These rules should be rehearsed against the upstream contract and fixtures before storage activation.

### One owner for saved history

Retain the useful distinction established in the writing desk:

1. Typing recovery protects current work.
2. Save makes a deliberate, named or nameable project version.
3. Compare shows changes without modifying either version.
4. Restore appends a new version.
5. Exports identify the saved version they use.

Draft's new Versions UI can use a host adapter where its semantics fit. The host remains responsible for one authoritative committed project revision across documents and settings, with a defined crash-recovery protocol. This does not imply that every materialized file is written atomically. Do not install competing authoritative histories in the browser and backend.

Git is a useful storage/synchronization/branching adapter. The writer's first interaction remains Save, Versions, Compare, Restore, and later Branch/Merge. A Git commit author is one recorded fact; it does not establish authorship of every passage or acceptance of every proposal. Git history is also not a confidentiality boundary.

## 5. Live linked objects: the handout is the source

Randal's live-handout request belongs in the core model. A handout tab holds the canonical handout. Its inline preview, hover card, reference, print placement, and independent download are views of that same object.

The author should be able to:

1. Insert a handout reference or preview in a scene.
2. Open its source tab by activating the preview.
3. Edit the handout and see every authoring preview update.
4. Save the project, pinning all the referenced revisions together.
5. Export the referee manuscript, player handouts, or both from that saved project.

Old saved versions and exported packets keep their earlier handouts. An optional explicit external-version binding can support material shared across projects; it should be visibly different from a live reference within the current project.

This same relationship applies to a character sheet, scoring form, shared methods passage, table, figure, or reusable disclosure. Copying an object and linking to it must be distinct author actions.

Draft should own generic reference/embed authoring and preview interactions. The host resolves the target, its revision, and the reader's permission. Numbering, thumbnail, hover/focus preview, navigation, and export should resolve the same target. Embedded previews need their own rendering namespace so repeated previews do not duplicate HTML IDs. Missing targets and circular inclusion must be reported visibly and bounded.

An authoring preview may use current working buffers. A publication export uses a saved project revision. That distinction needs a quiet, meaningful state indicator whenever the two differ.

### CMS selections can also be live

A project can bind a packet or collection view to a named selection, such as **player handouts for round one**. Tags, status, document role, and other CMS metadata can drive that selection.

During authoring, the working selection can update. **Save, or an explicit packet-build revision, freezes its resolved membership and target revisions.** Export reads that committed selection instead of rerunning the query. Refreshing a selection produces another project revision. Adding another tagged handout next week must not alter last week's saved packet. Selecting documents for an LLM request likewise resolves the specific authorized documents now; future collection members are not implicitly approved.

One acceptance case is essential: an unsaved handout edit updates all authoring previews, while an export of the earlier saved project still contains the earlier handout. Saving the new work then produces a new reproducible packet.

## 6. Structure, appearance, rendering, and delivery

| Layer | Scientific example | NASCRAG example |
| --- | --- | --- |
| **Semantic template** | Letter/article structure, author/affiliation fields, methods/results, disclosures | Event/scene structure, read-aloud and referee material, handouts, scoring form, character-sheet fields |
| **Publication profile** | Typography, citation style, figure placement, numbering, caption sheet, margins | Column rules, scene heading treatment, presentation of genre-defined icons, box appearance, sheet layout, running headers |
| **Export engine** | Produces the specified HTML/PDF with resolved citations, figures and page rules | Fits forms and boxes, flows sections into columns, generates TOC page numbers and running matter |
| **Delivery recipe** | Selects the manuscript, anonymous copy, separate figures, supplements, and recipient-required formats/names | Produces a printer ZIP with copies, sides, color, paper, grouping, and assembly instructions |

An APA reference style is one setting in a publication profile; it does not determine every journal's manuscript requirements. NASCRAG is another coherent profile family, with its own recurring semantics and page rules.

Profiles and delivery recipes should be versioned and pinned by saved projects or explicit delivery-job revisions. An update is an inspectable change, not a silent restyling or repackaging of old exports. Start with two carefully built profiles and a small set of settings. A universal visual template designer is unnecessary for the first useful release.

Keep ordinary writing uncluttered. Structured forms belong in a Blocks dialog or inspector. The main workspace can expose document tabs/outline, text, a preview, and a compact path to versions, review, and export.

### Boxes and content icons belong in Draft

Keep Randal's requested `{box …}` / `{box end}` wrapper. I recommend distinguishing semantic purpose from optional appearance, still as a proposal for Draft:

```text
{box kind:read-aloud | style:standard | label:box:arrival}
The passage to read aloud, with ordinary Markdown inside.
{box end}
```

The genre pack declares purposes such as read-aloud, referee note, handout, warning, example, or sidebar. The profile supplies their appearance and can offer named style variants. Final field spelling is a Draft contract decision; the distinction should survive whichever shorthand the form writes. Arbitrary CSS and script do not belong in the manuscript.

The shared parser/serializer, form, Tidy representation, source anchors, rendering, and preservation of unknown options belong to Draft. Print behavior includes an explicit policy for keeping short boxes together and splitting long boxes with a continuation treatment. A box longer than a page must not be clipped or force a blank-page loop.

Content icons need a similarly small semantic registry and quick picker. The genre pack declares cue meanings. Store the cue's name and an accessible label; the profile supplies the SVG or other presentation. Support keyboard insertion, grayscale printing, and a text equivalent. A time-critical hint is manuscript content; an unresolved editorial comment is a different object and should not share its publication behavior accidentally.

### Repeated forms

Start with fixed template instances for two character sheets and a scoring form. The instance holds editable fields and prose regions. Shared character facts can feed a sheet, explanatory notes, references, and scoring entries through explicit bindings.

Record which source is authoritative when existing documents disagree. A calculated value and a conditional ability description need different treatment: a bonus already included in a total must not be applied twice. Deterministic validation can check arithmetic and references; an editorial model can question an interpretation with its supporting source.

This is also useful for scientific author/affiliation blocks, experimental condition summaries, structured disclosures, and repeated study tables.
