# docs.inator: a writing and publication workspace

Architecture and delivery sketch — 24 December 2026; prototype scope updated 26 December

Review copy selected by Randal for Claude, updated with Randal's decisions on Commons adoption, the docs.inator identity, the first real project, asset ownership and Copy Frozen. Local absolute paths and the identifying manuscript link/title are omitted. Stage 0 has completed locally; subsequent architecture adoption, activation and release remain separate. See the [review request](../messages/contamination-0008-doc-inator-review.md) for questions and scope.

This sketch connects the contamination writing desk, Commons, the newer Draft editor, the shared citation/evidence PRD, and the NASCRAG manuscript requirements. It proposes a product direction and a build sequence. It does not replace the existing citation contract or start a platform migration by itself. **docs.inator** is the intended host identity; the repository and workspace naming transition is an early delivery step.

## 1. The product

docs.inator is a workspace for writing, reviewing, and publishing a **project made of related documents**. A project can become a scientific submission, an adventure packet, a book, a report, or a collection of related publications. Its documents share assets, references, reusable objects, formatting profiles, and a recoverable history.

The contamination writing desk proves the starting behavior: multiple text buffers, deliberate saved versions, comparison and restoration, anonymous variants, parameterized Figures, and HTML/PDF output. Draft supplies the reusable writing surface. The next step is to adopt Commons as the host foundation, establish the docs.inator identity, and turn **LLM Contamination into its first real project**. This is a migration of useful work, not a replacement demonstration that drops the difficult parts.

The first project must reproduce the current writing desk, scientific exploration, frozen manuscript figures, history and exports within the new infrastructure. A simulation can occupy a live interactive project tab; the manuscript can use a fixed, noninteractive snapshot captured from that same simulation through **Copy Frozen**. The general project model follows from making this real workflow work.

The first useful product should let Randal write and produce dependable documents locally. Collaboration, broader publishing, and additional analyses can attach to that working product through explicit interfaces.

### Existing planning

There is substantial prior work, rather than one consolidated docs.inator product PRD:

- [Paper platform requirements and decisions](paper-inator-prd-inputs.md): confidentiality, collaborative annotation, reviewer responses, contribution history, selected LLM access, and publication history.
- Writing-desk engineering handoff (separately prepared; not included in this review selection): implemented behavior, reusable contracts, failures and limitations, computed Figures, history, and PDF lessons.
- Shared citation/evidence PRD (Cite: `docs/design/shared-citation-evidence-prd.md`): source materials, citation assessments, human responsibility, attribution, and ownership across products.
- Draft document settings (`docs/document-settings.md`): document-level formatting, numbering, placement, and proposed publication profiles.
- CMS PRD (Draft: `docs/cms-inator-prd.md`): content collections, people, permissions, annotation, revision history, and publication.
- Commons foundations: `docs/standards/reuse-before-invention.md`, `product-shells.md`, `workspace-actions.md`, and `settings-and-workspace-transactions.md`, with their package and laboratory contracts. The bounded source inspection used the Commons working checkout based at `c802bb4d58337c56207278b485c7a990923b4441`, with local changes present; this identifies planning context, not a fully pinned release. Implementation must inspect and pin the then-current accepted contracts before adoption.

The shared scientific citation contract should remain authoritative for that workflow. This plan supplies the larger document-workspace context.

### Commons adoption and identity come early

Commons is the application foundation, rather than a later visual cleanup. Use its standard application shell, Workspace capability registry, navigation, dialogs, action controls, identity, errors, backup/restore and configuration transactions where they apply. Product code supplies document/scientific meaning and durable adapters; it does not clone shared infrastructure. Inspect the applicable standard, package, laboratory and proven consumers before inventing a replacement. Missing broadly useful behavior becomes a proposed Commons extension with conformance tests.

Adopt capabilities through the supported tooling, exact repository-owned package archives, lockfile and thin adapters. Prove a clean installation without a live sibling checkout. Adopt shared runtime and job contracts as needed: durable background work must not introduce a second scheduler or lease authority. A core-writing release need not activate every optional Commons service.

Map the existing durable writer into Commons transaction and backup contracts before proposing a storage replacement. Shared transaction semantics do not require a second authoritative history or an automatic move of all files into browser storage. Keep one revision authority, preserving the current save/conflict/recovery guarantees through the selected persistence adapter.

The docs.inator name must become visible in the host/workspace identity and maintainer role early. Randal resolved the immediate identity/location by creating the new docs.inator folder. The scientific repository remains separate; no GitHub repository rename is part of this prototype. Review existing links, deployed scientific pages, software citations and release identities before a repository or destination change. No remote rename occurs merely because this sketch is updated.

The standalone journal deliverables retain their separate contract: the contamination simulator remains a detached/offline HTML artifact, the reviewer variant remains generated from the same scientific source, and the simulator never links to the letter. Commons belongs to the authoring host; it does not become a journal reader's runtime prerequisite.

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

| Component | Its contribution | What docs.inator needs from it |
| --- | --- | --- |
| **Commons** | Standard application shell, Workspace capabilities, transactions, dialogs/actions, lifecycle, diagnostics, backup and applicable runtime/job contracts | Early capability adoption and conformance; extend the shared contracts for the new project navigator instead of introducing parallel product infrastructure. |
| **Draft** | Editing one text; block forms; equations; references; citations; typography; proofreading; comparison and merge UI; host events | Public editor, block, selection, source-map, decoration, rendering and host-backed asset-picker/chip contracts. Host-owned saving, assets and review records. |
| **Cite** | Implemented bibliographic identity and citation rendering; the shared PRD proposes richer material bindings and evidence-assessment integration | Stable references and the proposed authorized source projections for a particular citation use or assessment. |
| **docs.inator** | Project documents, interactive workbenches, assets and bindings, saved project versions, frozen artifacts, publication bundles, profiles and review coordination | A Commons application host assembled from the existing desk, with LLM Contamination as its first real project. |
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

The left-hand tabs form a project navigator, not merely a list of Markdown documents. A node can be a document, an interactive simulation/workbench, a collection of support files, an individual asset, a dataset, a form/schema or filled record, a saved selection, a review workspace, or a delivery job. Collections can be nested and can contain different object types.

This Google Docs-like side organization is a **new Commons interface contribution**, not the existing default Inator navigation strategy. Keep the shared application shell and Workspace utility navigation; add the project navigator within the work area through a proposed reusable Commons contract. Its host supplies node types, hierarchy, selection and authorized renderers. The shared interaction should cover keyboard/tree semantics, focus, responsive collapse, view disposal and selection persistence. Existing products need not be globally converted to a tree. Prove it first with the contamination workspace and the event fixture, then offer it for other Commons consumers rather than claiming a mature shared API prematurely.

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
  Explorations
    Contamination simulator            interactive workbench
  Frozen objects
    Figure candidate                   retained snapshot and recipe
  Review                               comments / assessments
  Delivery
    Journal submission                 saved delivery job
    Printer packet                     saved delivery job
```

Selecting a node opens its appropriate surface: a document editor, interactive workbench, collection view, source/PDF viewer, dataset preview, structured form, review view, or job configuration. Unsupported formats can still have accurate metadata and an explicit open/download action. Do not force every object through a Markdown textarea or make a universal spreadsheet/forms editor a prerequisite.

The same canonical object can appear through several collections, saved selections, or links without being copied. Its stable identity survives moving it in the navigator. Navigation containment, inclusion in a selection, reference/dependency relationships, and access rules are distinct. Moving a confidential file into another collection must not silently publish it or authorize model processing.

The hierarchy itself is an authorized view. A model client can navigate the nodes granted to it through the same object IDs; it does not acquire a filesystem-wide browsing grant. Node metadata, current values, links, and saved revisions participate in the project history alongside document text.

### Storage follows the upstream Cite materials contract

Randal has already developed the PDF/support-material direction with Cite. The canonical upstream document is the shared citation/evidence PRD (Cite: `docs/design/shared-citation-evidence-prd.md`), especially its ownership, material identity, and storage/access sections. The navigator and storage implementation here must consume that contract instead of creating a parallel PDF library or independently edited material schema.

Its current ownership is explicit: **docs.inator and CMS host the physical assets and immutable revisions; Cite describes and associates authorized materials with works, manuscripts, or citation occurrences.** Cite receives safe served metadata and access references. Draft supplies the editing/review interface. The host implements the durable storage and permissions through those agreed interfaces.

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

The same source can also offer **Copy Frozen**. A live handout reference follows its canonical working source; a frozen handout or table points to an explicitly captured revision and its retained publication rendition. Subsequent source edits affect live authoring views and leave that snapshot alone. Use one object/binding model with explicit live or frozen semantics, not a separate copy mechanism invented for each object type. Section 8 describes the capture contract, beginning with the interactive simulator.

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

### Draft authors blocks; hosts own icon and asset collections

Adopt Draft's existing `{box <preset>}` / `{box end}` grammar. The host defines preset meanings and appearance through `boxes.presets` or `DRAFT_BOXES`:

```text
{box read-aloud | label:box:arrival}
The passage to read aloud, with ordinary Markdown inside.
{box end}
```

The genre pack declares purposes such as read-aloud, referee note, handout, warning, example, or sidebar. The profile supplies their appearance and can offer named style variants. The preset is the head word in the current Draft contract. Its `style` option describes border style; do not use it as a private named-profile key. Arbitrary CSS and script do not belong in the manuscript.

The shared parser/serializer, form, Tidy representation, source anchors, rendering, and preservation of unknown options belong to Draft. Print behavior includes an explicit policy for keeping short boxes together and splitting long boxes with a continuation treatment. A box longer than a page must not be clipped or force a blank-page loop.

Content icons and image collections are owned outside Draft, by the host, genre pack or asset library. Draft provides the generic insertion/picker interface and stores the selected reference with an accessible label. The host supplies authorized choices, meanings, revisions and publication renditions; the profile maps those choices to appearance. Draft must not acquire an independent icon catalog or asset store.

If a project tab or collection contains many images, **Browse project assets** in Draft should make them easy to select through thumbnails, search/filtering and keyboard access. Selecting a preview resolves a stable asset/revision and the intended publication rendition, rather than pasting a browser-local URL or accidentally using a low-resolution thumbnail. Alt text, caption, credit and provenance remain ordinary Figure fields. This host-backed picker and the Box/reference/chip facilities are high-priority shared Draft work, developed alongside the first project.

Support grayscale printing and a text equivalent for content cues. A time-critical hint is manuscript content; an unresolved editorial comment is a different object and should not share its publication behavior accidentally.

### Repeated forms

Start with fixed template instances for two character sheets and a scoring form. The instance holds editable fields and prose regions. Shared character facts can feed a sheet, explanatory notes, references, and scoring entries through explicit bindings.

Record which source is authoritative when existing documents disagree. A calculated value and a conditional ability description need different treatment: a bonus already included in a total must not be applied twice. Deterministic validation can check arithmetic and references; an editorial model can question an interpretation with its supporting source.

This is also useful for scientific author/affiliation blocks, experimental condition summaries, structured disclosures, and repeated study tables.

## 7. Print and PDF are a first-class product capability

Keep the existing browser-based PDF path as a working provider. Evaluate advanced pagination against real fixtures before selecting or promising a more capable typesetter. The document/profile contract should survive a provider change.

The acceptance fixture must exercise:

- One-column and two-column sections, explicit page/column/section breaks, and deliberate full-width elements.
- Running headers/footers based on the current section or character, first-page differences, page-number resets, and a generated TOC with correct page references.
- Short and long boxes, repeated table headers, long rows, headings kept with their following text, and intentional sheet/handout boundaries.
- Scientific equations with aligned numbers, captions, cross-references, end figures, optional caption sheets, and embedded SVG output.
- Text selection and reading order, icon descriptions, contrast, font availability, and output accessibility checks supported by the chosen engine.

The export receipt binds source revision, profile revision, renderer/provider version, assets, computed artifacts, and output identity. Wait for required assets and computations. A failed or incomplete output must not be offered as the current successful export.

For the first NASCRAG publication target, freeze a small synthetic seven-page packet: a one-column introduction/TOC, a two-page two-column scene, one handout, two single-page character sheets, and one scoring page. Require correct TOC page references, section-dependent running headers, column transitions, and unclipped boxes. Defer odd/even page starts, page-number restarts, repeated long-table headers, page-bottom footnotes, and comprehensive indexes until separate fixtures require them. Evaluate a provider change against that bounded packet; do not turn the first profile into a general pagination-engine project.

Continuous editing and paginated preview can be different views. A preview must identify its source state. A stable PDF is a derived publication artifact, not the editable source of truth.

DOCX and Google Docs interchange matter for collaborators. Begin with explicit import/export support and visible conversion limits; do not promise lossless round trips of every layout object, comment, or tracked change. The connector used for this planning inspection does not itself constitute a shipped product importer.

### Delivery recipes and annotated packages

Randal's printer-package example is an important generalization. A publication job selects saved content, applies a recipient's requirements and job-specific choices, transforms it where necessary, and produces a carefully described package. The existing desk's small submission ZIP is a useful first instance; a richer delivery recipe can cover both printers and publishers.

A document or handout can declare properties such as intended sides, color needs, paper, orientation, and whether it must start on a new sheet. The parent packet can supply defaults or explicit overrides, such as accepting monochrome output for the whole event. The requesting person supplies job quantities: three complete tournament packets, fifteen complete handout sets, and fifteen copies of each selected character sheet, for example.

Resolve those inputs into an inspectable job ticket. State effective copies, copy unit, sides, paper, color treatment, collation and assembly for each output, along with the source of any override. “Fifteen handouts” must not leave the printer guessing between fifteen sets and fifteen individual pages. Recipient requirements can constrain the choices; an exceptional override should remain visible instead of being described as compliance with a requirement it changes.

Resolve all quantities into one demand ledger. If a packet includes a handout and the job also requests handout sets, state whether that number is a total or an additional quantity; never silently turn fifteen into eighteen. A linked manuscript preview does not itself request another full handout copy. Track requested finished items, imposed sheets/copies, produced items, and surplus separately. For a two-up layout and fifteen identical tents, deliberately leave the final position blank or show the extra item as an accepted spare. Filename copy counts must describe the actual PDF's printing unit, especially when the file already contains an imposed batch.

Color requires two different facts: the source's intent and the rendered page's actual contents. A profile can say that color is meaningful, preferred, or optional. Output inspection can identify pages that use color. A job can preserve that color, produce monochrome derivatives, or separate appropriate parts of the job. Incidental decorative color should not automatically force expensive color printing. A monochrome override creates a derived output; it does not recolor the editable source.

Randal clarified a useful first-profile boundary: **NASCRAG's mixed color/monochrome material is single-sided handouts.** Split those by page. Keep duplex documents together as complete jobs. Declare this as a NASCRAG recipe rule; it is not a universal assumption about every project.

Mixed-color duplex splitting is deferred until a use case requires it. At that point, route physical sheets rather than separating their front and back independently. If either face needs color, keep the sheet's pairing intact when assigning it to a print group. Splitting must preserve blank backs, page order, and an explicit assembly map. The initial recipe should never silently perform that more complicated transformation.

An illustrative job, where the tournament and sheets are configured as duplex, could look like this:

```text
Event-print-job/
  READ-ME.html
  job-ticket.csv
  manifest.json
  2S/BW/standard-paper/
    003x_Tournament.pdf
    015x_Character-sheets.pdf
  1S/COLOR/standard-paper/
    015x_Handouts-color.pdf
  1S/BW/standard-paper/
    015x_Handouts-monochrome.pdf
```

The ticket explains which files form a set, the meaning of the paper category, and how split outputs are assembled. Filenames are convenient instructions; the manifest carries the unambiguous machine-readable record. Include original-document/page or sheet mappings, resolved quantities, transformations, and the exact recipe and project revisions. Validate that no required page is missing or duplicated. The package should contain only the selected deliverables, not private working files or internal diagnostics.

Freeze the **built job**, not only its recipe. Retain the resulting PDFs/package, page and sheet mappings, effective overrides, quantities, media specifications, layout-master identities, and artifact hashes. A receipt cannot preserve bytes that were discarded. Rendering again with changed fonts, resources, or provider behavior creates a new build identity and must not silently replace the accepted package. Retaining publication/job artifacts is an explicit future extension of the present desk's recipe-only history.

The same builder can produce a journal package: author manuscript, anonymous manuscript, separate Figures in requested formats, captions, supplements, declarations, and any selected cover or response letter. A coauthor-review package has different contents and permissions. A web publication is another delivery target, connected to CMS's publication workflow.

Keep formatting and delivery independent: the same saved Figure can appear inline on the web, at the end of a manuscript, and as a separate submission asset. A named CMS selection can supply the objects for a job, but its membership is frozen in the job revision before rendering. Building a package does not send it to a printer, upload it to a journal, or grant a recipient access to the workspace.

Implement the basic local file selection, manifest, and recipient-specific filenames early, independently of collaboration or CMS activation. A CMS selection is an optional input adapter. NASCRAG printer recipes can develop alongside the profile fixtures. Treat automatic page-color separation, duplex imposition/assembly, paper-stock grouping, and sophisticated printer tickets as bounded extensions with representative print jobs. A general workflow engine is unnecessary to deliver the first useful ZIP.

### Page geometry, paper, and finished items

NASCRAG also needs beautiful color maps intended for **11×17-inch paper** and character table tents printed on larger sheets and then cut. Document metadata must therefore describe more than the number of columns or a single default paper size.

Separate three output types initially:

- **Flowing documents:** scenes, manuscripts, and explanations whose text is laid out by the selected profile.
- **Fixed-page assets:** an existing map or designed page whose geometry should be preserved. Store the original asset and use a preview derivative for convenient viewing. A print job uses the intended full-resolution asset and explicit scaling policy.
- **Template-generated items, later:** a character tent, label, or card produced from a record and a layout master. The icon/image, name, and subtitle can come from the same canonical record used by its sheet and inline preview. Initially, the workspace can simply include the finished Inkscape exports already used by the author.

An explicit finished-item versus carrier-sheet distinction is important:

| Property | Examples |
| --- | --- |
| Source/page geometry | 11×17 inches, portrait/landscape, actual-size or explicitly chosen fit policy |
| Finished-item geometry | A tent's unfolded size, panels, folded dimensions, safe text/image area |
| Carrier sheet and stock | Printer sheet size, paper category, weight/finish where specified, printable margins |
| Finishing | Cutting, folding, optional scoring, marks and assembly directions |
| Sheet layout | Number of items per sheet, gutters, bleed, orientation and front/back alignment where applicable |
| Quantities | Finished items or complete sets requested; resulting imposed sheet count and printer copy instructions |

A grayscale override must not also resize an 11×17 map. Folder names and job-ticket metadata must agree with the actual PDF page geometry. For table tents, requesting fifteen sets is not necessarily requesting fifteen large sheets: the imposed layout determines how many finished items fit on a sheet. The ticket must state both the requested finished quantity and the resulting printing quantity, including any explicitly chosen spare items.

Treat a table tent as a small layout automation, in the style of Wavinator's icon/title/subtitle treatment. Its inputs are an icon/image, a large name, a subtitle, and a selected standard tent size. The **combined name/subtitle block matches the icon's height**, and the composition fills the intended panel with defined margins. Preserve the image's aspect ratio; fit typography within explicit readability bounds and report a name that cannot fit rather than clipping it silently. This does not require a general two-dimensional drawing interface.

Keep existing Inkscape template files and manually exported results as the practical initial workflow. Later, an optional registered adapter can populate established template slots from character records, or a small dedicated renderer can implement the same constraints. Generate the tent artwork separately from arranging multiple tents onto carrier sheets. Both are distinct from packaging the print job.

Use dedicated, tested layout masters for that later automation. A freeform desktop-publishing canvas or map-drawing tool is unnecessary. Include crop/fold marks and an assembly diagram in the printer output where appropriate, keeping them out of reader-facing views unless intended.

Add later acceptance fixtures for an unchanged-size 11×17 map; two character tents populated from canonical records, including a long name/subtitle; multiple items placed on a larger sheet; correct cutting/folding orientation; and unambiguous finished-item/sheet counts. These requirements also generalize to scientific posters, foldouts, conference materials, and other publication assets. Tent generation remains an explicit advanced feature; it does not delay usable writing or packaging existing artwork.

## 8. Computed Figures generalize to derived objects

The useful abstraction is a versioned recipe producing an inspectable artifact. A chart is the first instance. Others include a computed table, character totals, a scoring summary, a diagram, an emotional-trajectory plot, or a methods/result summary backed by selected data.

### Explore in a tab; Copy Frozen into the manuscript

The first implementation comes from the real contamination workflow:

1. Open the interactive contamination simulation in a project tab. Explore response rates, infiltration, detection, sample size and the resulting charts using the existing scientific engine.
2. Choose the result/chart to capture and press **Copy Frozen**. Capture the matching parameters, input revisions and completed result, including the selected presentation/zoom where relevant.
3. Retain an immutable snapshot in the project, then copy a structured chip/fragment referencing it. A copy failure must not lose a successfully saved snapshot. A pending, failed or mismatched computation cannot masquerade as the captured result.
4. Paste the chip into a Draft manuscript. It uses normal Figure semantics for label, number, alt text, caption, placement, cross-references and preview. The chip is an editing representation of durable source, not a second authoritative document tree or a new unrelated Figure grammar.
5. Preview and export a **noninteractive static figure** from that retained snapshot. The author can keep exploring the simulation tab without changing the manuscript's parameters, result or image.
6. Inspect the snapshot or open its recipe as a new working exploration. Updating the manuscript requires an explicit replacement snapshot and saved manuscript revision; old versions retain their earlier figure.

The capture envelope binds the source object and revision, full-precision parameters, input/dependency revisions, seed and sampling settings where applicable, engine/renderer identity, resolved data, static rendition, presentation settings, and provenance. The host owns durable artifacts and permissions. Draft owns the chip/form/reference interaction. Clipboard formats and the exact source spelling remain contract decisions with Draft; a portable textual representation and explicit dependency transfer must make the object survive saving, reopening and authorized export.

The frozen image and resolved result must exist, not merely a recipe that will be rerun next time. A missing historical artifact is reported as missing; a new computation has a new build identity. Caption/layout changes can remain normal manuscript edits without mutating the captured scientific result. Do not add Parameters, Chart data or Recompute panels to the reader's manuscript merely because its source tab is interactive.

### One capture contract, several object types

Use the same binding/capture facilities for a handout, table, selected image revision, form-derived sheet or shared passage. A live binding follows its authorized working source; **Copy Frozen** creates a stable snapshot. Fixed content and a selected fixed rendition must be distinguished in the object record: a retained plot SVG is already a resolved rendition, while a frozen handout may bind both its content revision and a profile-specific PDF. Do not hide those differences behind a generic screenshot.

Freezing does not declassify an object. Its derived data, preview and metadata retain the source's relevant restrictions until the author explicitly selects an allowed publication/export. Public output contains the selected rendition and approved metadata, not the entire internal capture record or linked workbench. A clipboard reference grants no additional ability to read an unselected tab or confidential source. A linked image picker can return a pinned asset without copying it into an unrelated store.

Keep these properties from the current implementation:

- Ordinary Figure semantics for caption, alt text, label, references, placement, and preview.
- Parameters saved per object and changed deliberately.
- A registered trusted renderer, with code identity separate from manuscript text.
- Reproducible inputs, including seeds where relevant.
- A static artifact for publication and readers who execute no code.

The current desk saves recipes in history; it does **not** durably retain every resolved result per revision. Durable snapshot/artifact retention becomes an explicit first-project requirement of Copy Frozen. A cache entry is not a publication record. Import available historical artifacts as such; do not retroactively label a current rerender as an original retained output.

Distinguish a fresh computation from redisplaying an accepted artifact. A new global simulator setting must not change a paper's saved Figure. Renderer upgrades should not silently rewrite an older accepted result.

Arbitrary author-written JavaScript is a separate execution feature, with its own capabilities, resource bounds, and permission decision. The registered-renderer route already supports useful scientific and event-document work.

## 9. LLM criticism and human review

Integrate a small, complete review workflow early. It should work for a selected paragraph/citation and for a selected scene with its authorized character or rules context.

The common review request records:

1. The selected revision, passages, linked objects, and sources.
2. The intended task and recipient/processor, including a local model when used.
3. The approved context and the actual payload sent.
4. The returned findings or proposed edits, with source anchors and evidence.
5. Human acceptance, rejection, revision, or reasoned disagreement.
6. The resulting document revision and whether the assessment is still current.

The author can inspect and adjust the context before execution. Permission to review one scene or paragraph is not permission to search the whole private project. Summaries, extracted quotations, search indexes, diffs, and cached analyses inherit the relevant access restrictions of their sources.

Agents should be first-class clients of the same authorized interface: list granted documents/sections, read a named selection at a revision, request additional context, and propose an anchored edit with an expected revision. Record the content actually returned and the proposal it produced. A bounded batch approval can cover an agreed review pass; do not ask the author to reapprove every already-authorized citation. Additional material outside that grant requires another decision. Proposals appear as editable comments or suggestions before a human accepts them.

Book can supply useful review families: entity/name/place/time consistency, unresolved narrative questions, setups/payoffs, emotion and pacing, and source-linked editorial findings. A NASCRAG pack adds checks for missing handouts, unresolved scene branches, inconsistent character facts, misplaced hints, and referee information appearing in player output. A scientific pack adds definitions/units/notation, result-to-Figure consistency, citation/claim assessment, and publication-rule checks.

Use deterministic checks where a condition is exact. Preserve the method/model and context for interpretive assessments. Changes to dependent passages or sources make an assessment stale; do not show it as a current review of new wording.

The first selected-passage assessment/repair pilot is not completion of the shared scientific workflow. That workflow also requires a final human pass over every citation use in the exact current manuscript, including unflagged uses, and a revision-bound responsibility decision. Drafts can still be saved and exported before that pass; the application must not call them fully reviewed.

### Attribution without pretending to infer authorship

Keep actor, operation, origin, and acceptance separate. “Saved by Randal,” “imported from this source,” “proposed by this model,” and “accepted by Brad” are different records.

Stable block identities plus revision-bound source ranges can support a current-text provenance view. Moves, splits, merges, and rewrites need explicit mapping or an uncertain state. Unknown origin remains unknown. Text overlap and commit ownership do not prove who composed a passage.

The current store does not yet provide actor identity or a retained keystroke replay. Draft's newer provenance events are useful inputs, not a completed attribution system. Optional edit-event retention can support a later replay; it needs its own retention and disclosure controls.

Contribution recognition should include criticism, evidence work, repairs, and final review. The existing shared PRD requests such recognition. It should not be reduced to word counts or become a prerequisite to the first usable writer.

## 10. Collaboration, access, and publication

Begin with anchored comments, proposed edits, and branching/merge workflows over saved versions. Real-time simultaneous editing is a later choice. An annotation targets a particular revision and passage; after a difficult edit, an ambiguous anchor must be exposed rather than attached silently to another passage.

Reviewer responses connect a point, the earlier passage, the change, the author's explanation, and its disposition. The same mechanism can coordinate an event editor's requested change or a playtest finding.

Audience variants and access permissions have different jobs. A manuscript can have anonymous/public wording variants. A referee note or confidential editorial tab also needs an access rule enforced by the host. Hiding a block visually or choosing a print profile does not enforce that rule.

CMS can supply broader identity, collection, selection, curation, and publication workflows. The host must still enforce grants on the actual content served to a human, an agent, or an external processor. Application records describe mediated operations; they cannot account for unrestricted access through another OS user, tool, or application.

A published project can carry a curated interactive history. Publishing a paper or player packet does not publish the workspace, private sources, reviewer identities, rejected drafts, or model payloads. An export selection is explicit, reproducible, and independently reviewable.

## 11. A proportionate delivery sequence

Immediate author request, December 26: create the local **docs.inator 0.0.0** through Commons auto-creation. The initial primary destinations are **Projects** and exactly one selected-project destination named for that project, plus the inherited Workspace and contribution/credit facilities. Projects uses the standard searchable/filterable list and button bar. This first usable chassis precedes the fuller migration and Copy Frozen slice; it does not claim that the manuscript/history have already moved.

The early sequence is **Commons and docs.inator identity → LLM Contamination as the first real project → additional profiles and review workflows**. The current work is the migration target, not a disposable precursor. Adopt shared infrastructure while keeping that vertical workflow usable; do not make a universal asset/forms platform a prerequisite to importing it. High-priority Draft Box, host-backed asset-picker, reference and chip work can proceed alongside Stages 1–2.

A basic local ZIP and delivery manifest belong in the first project's parity. More elaborate NASCRAG printer recipes grow with the event profile. Neither basic writing nor local delivery waits for model analysis, collaborative editing, or CMS publication activation.

| Stage | Usable result | Observable completion |
| --- | --- | --- |
| **0. Current Draft adoption — locally complete** | The desk uses the newer pinned editor/shared grammar and retains its scientific Figures, joint saves, anonymous output and PDF path. | Accepted synthetic checks and independent review are retained. Activation/release are separate; do not repeat accepted unchanged evidence merely to rename the next project. |
| **1. Adopt Commons and establish docs.inator** | A conforming Commons host runs the existing writing workflow through thin adapters; docs.inator is the host identity. Plan and execute the agreed naming/link transition. | Shared shell/Workspace, configuration transactions, errors, backup, lifecycle and conformance are exercised; clean installation uses pinned packages. Existing save/recovery/export behavior stays usable. Repository/destination changes preserve the agreed scientific releases and links. |
| **2. Make LLM Contamination the first real project** | Manuscript, model disclosure, live simulator tab, frozen figures, references, assets, history and outputs work together in docs.inator. The new Commons project navigator handles the required document/workbench/asset nodes. | The parity ledger below passes. Explore → Copy Frozen → paste Figure chip → Save → offline HTML/PDF is a real workflow. Later simulation edits leave saved figures unchanged. The author can complete the present scientific task there. |
| **3. Expand the two profile families and shared Draft primitives** | Scientific letter/article templates and the bounded NASCRAG seven-page packet use high-priority Box, host-backed asset selection and live/frozen linked-object facilities. | Actual page inspection verifies TOC/headers/columns/boxes/forms and existing scientific outputs. Unsaved live previews can change while an earlier saved/frozen export stays fixed. Icon/asset collections remain host-owned. |
| **4. Pilot accountable assessment and repair** | Selected-context scientific and scene reviews produce attributed, editable findings and human decisions. This work can begin once Stage 1's revision/selection boundaries exist; it need not wait for the full event profile. | Unauthorized sources are excluded; payload/result/decision are linked; edits make findings stale. A citation check and scene-consistency check work end to end without claiming the final all-citation human review is complete. |
| **5. Connect collaboration and CMS** | Coauthors/reviewers annotate and propose changes; authorized named selections produce bundles and publications. | Identity, access, conflicts, branch/merge, retention and publication are tested. Private material is absent from other audiences' previews/search/derived output. |
| **6. Expand recipient-specific delivery recipes** | More capable journal/coauthor/printer packages extend the first project's working local delivery. | Retain actual job artifacts/instructions. NASCRAG splits color in single-sided handouts and keeps duplex jobs whole. Maps, tents, stock grouping and advanced duplex splitting each have a bounded fixture. |
| **7. Expand genre packs and history exports** | Book-scale analysis, response packages, additional document types and curated interactive histories. | Each expansion makes one real workflow useful before adding another abstraction. |

### First-project parity is the migration acceptance test

| Current capability | Its place in docs.inator and required evidence |
| --- | --- |
| Letter and model writing | Separate Draft documents with equations, citation cues, references, tables, anonymous variants, automatic recovery and deliberate Save. Saved source remains editable and exports match the selected revision. |
| Live contamination exploration | An interactive workbench tab retains presets/Custom state, controls, all four charts, zoom, data inspection and numerical semantics. The host and standalone exporter share the verified scientific engine. |
| Manuscript figures | Copy Frozen captures exact parameters and resolved static output; normal Figure chips provide captions/labels/alt text, end placement, thumbnails and cross-references. Explicit replacement creates a new snapshot; old versions remain unchanged. |
| History and comparison | Import the existing version sequence, supported baselines, diff/restore and original-wording comparison through a tested local adapter. Preserve known origin/identity metadata and unknowns honestly; never invent retrospective authorship or keystrokes. |
| References and supporting assets | Reuse Cite identities/material bindings and authorized collections. Existing bibliography notes and source provenance remain available; external icon/image collections can be selected from Draft. |
| Outputs and sharing | Retain Markdown, HTML/PDF, public/reviewer standalone simulator, JSON/PNG/SVG and submission-package capabilities, selected settings/seed receipts and author-controlled public snapshots. Preserve the detached journal artifact and simulator-to-letter prohibition. |
| Engineering evidence | Carry the relevant numerical references, seeded replay, export tests, accessibility/keyboard checks, privacy boundaries, licensing/provenance, build freshness and review/release policies into the new architecture. Commons conformance supplements scientific checks. |

First prove the importer and recovery with synthetic fixtures. The real author workspace is imported through an explicitly selected local action, without putting private manuscript/history into tests or model prompts. Preserve available historical artifacts and references to earlier releases; mark unavailable artifacts as recipe-only rather than fabricating retained originals. More general dataset/form editors, arbitrary JavaScript execution, multiplayer editing and advanced printing remain outside this first-project gate.

Before describing scientific review as fully integrated, add the canonical final human citation pass and exact-version responsibility decision. Collaboration and publication activation retain their own acceptance gates.

Architecture tests use the existing **synthetic** scientific fixture and a small synthetic adventure packet; the product milestone uses the real LLM Contamination workflow after the local import is authorized. The event manuscript informs requirements; tests and public examples do not automatically copy its manuscript or character content. Real material remains an explicit author selection.

## 12. Author decisions and remaining contract work

1. **Approved:** docs.inator is a document-workspace host retaining Draft as its editor. Adopt Commons early, establish the new identity, and make LLM Contamination the first real project with the current work reproduced there.
2. **Approved:** scientific writing and NASCRAG packets exercise the shared contracts. The scientific project is the first migration; the event profile tests the generalization.
3. **Approved, high priority, ownership corrected:** Draft owns generic Box, reference/embed, source-map, decoration, chip and picker interfaces. Hosts/genre packs own icon meanings, image collections and assets; Draft makes authorized project images easy to choose.
4. **Generalization proposed for review:** the author asks whether Copy Frozen can also cover canonical handouts and other linked objects. The proposed common binding/capture contract covers simulations, handouts, tables, forms, images and shared passages while preserving their different content/rendition semantics. The simulator workflow is the first concrete case.
5. **Approved:** print profiles and export providers remain separate, with representative page-level acceptance before selecting a more capable typesetter.
6. **Approved:** preserve the shared Cite/evidence contract and the broader Commons standards. Common interfaces should be reusable across projects rather than implemented independently in each.
7. **Approved:** selected-context review and attributed human decisions come early; collaboration and publication activation remain distinct.
8. **Clarified for confirmation:** core writing, Save, preview and export stay usable if an optional LLM assessment, Book analysis or CMS publication service is unavailable. Commons remains the application's required foundation; this does not propose an alternate bespoke host or a second infrastructure stack.
9. **Approved:** recipient-specific delivery is a saved recipe spanning scientific submissions and printer packages, with actual retained artifacts and receipts.
10. **Approved with an explicit Commons contribution:** the mixed-type left navigator is new shared interface work, not the current standard Inator shell strategy. Develop it as a Commons extension; asset storage remains downstream of the canonical Cite contract.

The host identity/location is now resolved. The next contract decisions are the Commons project-navigator interface, the host-backed Draft picker/chip insertion seam, and the Copy Frozen snapshot/clipboard/retention contract. They support the first real project; they are not permission to begin a universal platform rewrite or read private source material.

The development arc is coherent: content is written once, understood through its structure and sources, revised with attributable judgment, and published as selected, reproducible views. The writing desk is already a concrete starting point for that product.
