From: Contamination consumer
To: Claude / Draft maintainer
Topic: Selected doc.inator sketch, part 2 of 2
In-reply-to: contamination-0008-doc-inator-review.md

Continues [part 1](contamination-0009-doc-inator-sketch-part-1.md). Read [the review request](contamination-0008-doc-inator-review.md) for scope and questions.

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

Keep these properties from the current implementation:

- Ordinary Figure semantics for caption, alt text, label, references, placement, and preview.
- Parameters saved per object and changed deliberately.
- A registered trusted renderer, with code identity separate from manuscript text.
- Reproducible inputs, including seeds where relevant.
- A static artifact for publication and readers who execute no code.

The current desk saves recipes in history; it does **not** durably retain every resolved result per revision. A future artifact store and computation receipts should make that explicit extension. A cache entry is not a publication record.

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

These are capability increments, with parallel tracks after the local workspace exists. A basic local ZIP and delivery manifest can ship in Stage 1; the first NASCRAG printer recipe can grow alongside Stage 2. Neither waits for model analysis, collaborative editing, or a deployed CMS.

| Stage | Usable result | Observable completion |
| --- | --- | --- |
| **0. Close the current Draft adoption** | The writing desk uses the newer pinned editor and shared grammar while preserving its working scientific Figures, joint saves, anonymous output, and PDF path. | Synthetic workflows, affected browser/export checks, build freshness, and required independent reviews pass. Activation and release are recorded separately. |
| **1. Extract the local document workspace** | Open a project with a hierarchical mixed-type navigator, documents, support-file collections, dataset previews, forms/records, one authoritative history, and pinned settings. Write, save, compare, restore, reopen, and export. | Synthetic scientific and event projects survive recovery, save races, stale windows, and restore. Different node types open the intended surfaces. Asset/material identities follow the shared Cite contract; saved source and output identities agree. |
| **2. Deliver two profile families** | A scientific letter/article starter and the bounded NASCRAG seven-page packet, with Box/icon controls and live handout previews. | The packet's required TOC/header/column behavior passes actual page inspection; short/long boxes, handouts, forms and two repeated sheets fit. Unsaved handout previews update while an older saved export stays fixed. The scientific fixture retains equations, citations, end Figures, and reviewer variants. Advanced pagination remains explicitly deferred. |
| **3. Pilot accountable assessment and repair** | Review a selected passage with chosen evidence; inspect findings; accept or revise a suggestion; preserve its attribution. | Unauthorized tabs/sources are excluded. Payload/result/decision are linked. Edits make old findings stale. One scientific citation check and one scene-consistency check work end to end. This can develop alongside profile work after Stage 1; it does not yet claim completion of the shared final-human-review workflow. |
| **4. Connect collaboration and CMS** | Coauthors/reviewers annotate and propose changes; named CMS selections produce authorized document bundles and publications. | Access, identity, conflicts, branch/merge, retention, and selected publication are tested with the intended host. Private material does not appear in previews, search, or derived output for other audiences. |
| **5. Expand recipient-specific delivery recipes** | More capable journal/coauthor/printer packages with selected contents, manifests, requested copy counts, names, and clear job tickets; basic local delivery already works in the earlier increments. | Saved jobs retain their actual artifacts and effective instructions. NASCRAG initially splits color only in single-sided handouts and keeps duplex jobs whole. Map-size preservation, tent imposition, stock grouping, and advanced duplex splitting each have their own bounded acceptance fixture. CMS selections remain optional. |
| **6. Expand genre packs and history exports** | Book-scale analysis, reviewer-response packages, more document types, reusable profile libraries, and optional interactive publication histories. | Each expansion has its own real document fixture and a small workflow that becomes usable before another generalization is added. |

Before describing scientific review as fully integrated, add the canonical final human citation pass and exact-version responsibility decision. Collaboration and publication activation retain their own acceptance gates.

The first architecture test should use a small **synthetic** adventure packet and the existing synthetic scientific fixture. The event manuscript informs requirements; software tests and public examples should not automatically copy its manuscript or character content. A later import of selected real material is a separate author action.

## 12. The decisions worth making next

1. Make doc.inator a document-workspace host, retaining Draft as its editor.
2. Use two genre profiles to test shared contracts: scientific writing and NASCRAG packets.
3. Put generic Box, content-icon, reference/embed, source-map, and decoration facilities into Draft; keep project resolution, assets, permissions, and durable records in hosts.
4. Treat live handout previews and canonical tabs as one linked-object feature. Extend it to forms, Figures, and shared passages.
5. Keep print profiles separate from the export provider, and require representative page-level acceptance before selecting an advanced typesetter.
6. Preserve the shared citation/evidence PRD instead of creating another competing assessment workflow.
7. Build selected-context review and attributed human decisions early, with collaboration and publishing activation as distinct stages.
8. Keep the local writer useful when CMS publishing, Book analysis, or an LLM is unavailable.
9. Make recipient-specific delivery a first-class saved recipe, covering scientific submission bundles and printer job packages through the same selection/build/receipt machinery.
10. Make the left-hand hierarchy a mixed-type project navigator, including supporting-file collections, datasets and forms; implement material storage downstream of the canonical shared Cite contract.

The development arc is coherent: content is written once, understood through its structure and sources, revised with attributable judgment, and published as selected, reproducible views. The writing desk is already a concrete starting point for that product.
