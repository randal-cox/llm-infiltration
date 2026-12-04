# Local writing desk

The two writings are **Letter** and **Model & assumptions**. The editor reuses pinned public Draft formatting, citation and equation widgets. Source is Markdown with TeX equations and identifier-based citations; the simulator's calculations remain separate from its editable disclosure.

## Write, save and recover

Run `npm run editor` with Node.js 22 or newer, then open `http://127.0.0.1:47831/editor.html`. No npm installation is required for this local runtime. Keep the terminal running; Ctrl+C stops it. Another editor may connect to the same server, but a second server cannot own its workspace.

Typing updates a browser recovery slot for that window. **Save** or Cmd/Ctrl+S creates a durable version of both writings, including whitespace edits. It does not save on every typing pause. Switching tabs preserves each buffer. Preview and HTML/PDF exports use saved text; the interface identifies unsaved or invalid text rather than presenting an old preview as current. Exports require saving a changed draft first.

**Versions** compares a selected saved version with the current writing, including unsaved edits. Long paragraphs wrap by default; turn off **Wrap lines** for horizontal scrolling. Restoring requires saving those edits first, creates a new version and retains all preceding versions. Changes made in another window produce a conflict instead of overwriting either text.

The canonical saved files are `manuscripts/letter.md` and `manuscripts/model.md`. The same directory holds `history/` immutable snapshots, a workspace identity and small current/materialization receipts. Back up this entire directory. Browser recovery is additional crash protection, not a replacement for saved files or backups. Recovery drafts remain in the browser profile until saved or discarded.

Interrupted lock recovery fails closed. If an error identifies a recovery marker to remove, first close every writing-desk process for that workspace and confirm the owner is no longer running. Remove only that named stale marker, keep all manuscript/history files, and start again. Do not remove a live writer's lock.

## Source and exports

Equations use `$...$` inline or `$$...$$` for display; `{#eq:name}` labels a displayed equation and `{ref eq:name}` refers to it. The Equation dialog inserts or edits this source. Citation source can include a work-recognition cue:

```text
{cite doi:10.1007/s10508-026-03580-5 | cue:"Cox & Sagarin, 2026"}
```

The cue helps the writer identify the work; resolved reader citations use bibliographic metadata. The Citation dialog selects from the bundled reference list and preserves cues when editing. This portable version does not fetch new works. Source links open only when followed explicitly.

The preview follows the passage being edited automatically. Deliberate scrolling in the preview follows the corresponding source passage without moving its caret; double-clicking a paragraph selects its source position. Paragraph matching takes precedence over a proportional prose-position fallback. Long changed passages and repeated text can make this approximate. There is no Sync button.

**Anonymous** switches the saved preview between public and reviewer wording in either tab. **Original wording** highlights exact matching word sequences against the separately preserved original draft, for the selected audience. It excludes equations, citations, figures, references and software-generated controls. The comparison is case-sensitive, NFC-normalized, ignores whitespace differences, and requires a run of at least three matching words; changed punctuation can split a run into shorter visual spans. Moved unchanged paragraphs can match. The button identifies the original version, and reports a partial comparison if its fixed work limit is reached. It compares the saved preview, not an unsaved buffer, and does not establish authorship.

The original is opened only when that comparison is requested. Its manifest hashes are checked; only current-preview text, match ranges and metadata are returned. Original prose is not sent to the iframe or included in ordinary HTML/PDF exports. A workspace without a selected baseline reports that it is unavailable. Highlighting changes neither writing nor saved versions.

Exports are:

- Markdown: both sources, or either source separately.
- Letter HTML and PDF: the authored manuscript. **Print / PDF** uses the browser print dialog; direct PDF download requires an existing local Chrome/Chromium executable. `WRITING_DESK_CHROMIUM` can supply its path.
- Reviewer letter HTML/PDF: the same source with reviewer wording selected and omitted passages removed. Ordinary third-party references remain. If direct reviewer PDF fails, download the reviewer HTML and print that copy. The top-level Print action uses the current preview audience.
- Simulator HTML: the public standalone explorer with the saved model disclosure.
- Reviewer simulator: the same simulator compiled without known direct author identifiers and explicitly omitted source regions, downloaded as `simulation.html`.
- Submission files: `letter.html`, `simulation.html` and a receipt with source/artifact hashes. It excludes raw Markdown and revision history. The letter is an authored manuscript, not an automatically anonymized manuscript.

`npm run build` compiles the local letter and both simulator variants from saved Markdown. `npm run build:public` and CI never read the local letter; they compile the simulator using its public model source and a generic letter fixture. Neither saving, building nor exporting publishes anything.

For paired wording, use a curly-brace tag with two quoted Markdown strings:

```text
{anonymous public:"Our" | review:"One"} recent study…
{anonymous public:"Available on [GitHub](https://example.org/)." | review:"Supplied with the supplementary material."}
{anonymous public:"Author names and affiliations" | review:""}
```

An empty review string omits that passage. Both fields are required, strings use JSON quoting, and nested audience tags are rejected. Code examples remain literal. Older `reviewer:omit` HTML comments remain supported for historical versions, but new source uses `{anonymous …}`. Authors still need to review indirect self-identification. The general Blocks/template popup remains a future feature.

## Figures

**Figure** opens one dialog for an embedded image or a simulator chart. Both use Draft's Figure fields: alt text, caption, credit, licence, provenance source, alignment, width, wrap and a `fig:` label. Chart parameters are saved with that particular figure. **Apply** changes the draft; **Save** records the revision and rebuilds its preview. Reset in this dialog restores chart/settings while retaining figure text and label.

```text
{figure js:contamination | label:fig:contrast | alt:"Group difference across infiltration levels." | caption:"With and without screening." | align:centre | width:full | wrap:no | chart:difference | b0:.60 | b1:.17 | e0:.50 | e1:.50 | de:.80 | db:.95 | N:202 | share:.50 | f:.50 | alpha:.05 | reps:500 | seed:1992}

See {ref fig:contrast}.
```

This is a registered source type within `{figure …}`, not a second `{js_figure}` syntax. Image and computed figures share one numbering sequence; unlabelled images receive generated anchors. Figure text uses Draft's backslash escaping; the serializer escapes quotes, backslashes and braces so the published editor can recognize it. Metadata is stored on one line, with visual wrapping in the editor. Empty optional text fields are omitted. Every numeric setting remains explicit so future app defaults cannot alter an existing recipe.

Charts share the explorer's exact model and SVG drawing code. Choose `difference`, `pvalue`, `positive` or `negative`. The block carries all numeric settings without slider rounding. The guide `f` marks one infiltration level; every chart still spans 0–100%. Parameters remain editable in the Figure dialog; its comparison with explorer defaults helps identify changes. Hidden recipes retain resolved settings, seed, grid and engine-source fingerprint, and hidden raw data retain tail p-values below the drawing floor.

The manuscript displays static SVGs compiled from saved recipes. It has no Parameters, Chart data or Recompute controls, no scientific browser worker, no software-credit footer and no Reading services preference control. Required bundled-code notices remain nonvisual in HTML and do not enter PDF. No manuscript JavaScript is evaluated; general code authoring is a separate design discussion.

The prototype permits four Figure blocks per document and at most 100 million incoming simulated records per chart (`N × samples × 51`). Invalid parameters or larger requests produce an explicit error, not silently altered calculations. Embedded PNG/JPEG data is limited to 400,000 source characters within the document's 500,000-character compilation limit. Image bytes are part of the saved Markdown and portable exports; no browser-local asset reference is required.

Full figures follow the references. **Thumbnails** optionally shows small linked images beside Figure references; hover or keyboard focus previews the image and caption, Escape dismisses it, and activation goes to the canonical figure. Thumbnails share static snapshots rather than extra recipes, SVG IDs or workers. Print/PDF omits thumbnails, collects the same saved captions on a separate page, and starts each full figure on its own page. This follows the current [ASEB placement instructions](https://link.springer.com/journal/10508/submission-guidelines); number/title styling follows [APA Figure setup](https://apastyle.apa.org/style-grammar-guidelines/tables-figures/figures). It is not a claim of complete journal formatting. A general Table authoring contract remains a future Draft feature.

## Portable handoff before confidential writing

`npm run editor:package` creates an ignored `dist/writing-desk-starter.zip` using an explicit runtime-file allowlist and generic public starter documents. It excludes `.git`, `node_modules`, tests, manuscript PDFs, local letters and editorial history.

To deliberately include the two current saved writings, use `npm run editor:package -- --include-current`. `--workspace FOLDER` selects another saved workspace. Add `--include-baseline` to explicitly carry the separately preserved initial assistant draft for a later comparison report. The baseline's two fixed source files are checked against their manifest hashes; no other history is copied. This creates `dist/writing-desk-current-documents.zip`. Keep that archive private when selected writings are private. The archive contains a file/hash inventory, licenses and its own small package manifest. Extract it into the intended environment and run `npm start`; it requires Node, with no npm install or network access for writing/building.

Move the tool into the chosen isolated environment **before** confidential writing. A different folder and `.gitignore` do not isolate files from an agent or OS user already permitted to read them. The tool is local, uses a loopback listener and does not automatically send writing to an external service; files and browser recovery are unencrypted. An installed PDF browser has its own operating-system permissions. Select and export only the material you later intend to share back.

## Public repository boundary

The letter source, generated letter HTML/PDF and local history are ignored. Pages packages only the public simulator; no letter is deployed. Earlier public commits still contain the previously public letter draft. Removing the current file from Git does not remove that history.

The public model Markdown is intentionally tracked. Do not put private writing in it in a checkout intended for publication. In the portable copy, both writings and history are local. Bringing revised model text back into the repository is a deliberate declassification/publication step, not an automatic synchronization.

Automated checks use synthetic/public fixtures and must never load the author's local letter or history. See the independent discovery and repair records linked from `docs/status.md`. Optional native-device checks remain distinct from browser automation.
