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

Exports are:

- Markdown: both sources, or either source separately.
- Letter HTML and PDF: the authored manuscript. **Print / PDF** uses the browser print dialog; direct PDF download requires an existing local Chrome/Chromium executable. `WRITING_DESK_CHROMIUM` can supply its path.
- Simulator HTML: the public standalone explorer with the saved model disclosure.
- Reviewer simulator: the same simulator compiled without known direct author identifiers and explicitly omitted source regions, downloaded as `simulation.html`.
- Submission files: `letter.html`, `simulation.html` and a receipt with source/artifact hashes. It excludes raw Markdown and revision history. The letter is an authored manuscript, not an automatically anonymized manuscript.

`npm run build` compiles the local letter and both simulator variants from saved Markdown. `npm run build:public` and CI never read the local letter; they compile the simulator using its public model source and a generic letter fixture. Neither saving, building nor exporting publishes anything.

For omission-only anonymity control, use exact nonnested markers:

```text
<!-- reviewer:omit:start -->
Identifying simulator prose omitted from the reviewer copy.
<!-- reviewer:omit:end -->
```

Reversed, nested, malformed or unmatched markers block compilation. This is not semantic anonymization: authors still need to review indirect self-identification. Paired identified/anonymous prose and structured author/disclosure blocks are proposed future features, not implemented notation.

## Portable handoff before confidential writing

`npm run editor:package` creates an ignored `dist/writing-desk-starter.zip` using an explicit runtime-file allowlist and generic public starter documents. It excludes `.git`, `node_modules`, tests, manuscript PDFs, local letters and editorial history.

To deliberately include the two current saved writings, use `npm run editor:package -- --include-current`. `--workspace FOLDER` selects another saved workspace. This creates `dist/writing-desk-current-documents.zip`; it includes those documents but no earlier versions. Keep that archive private when the selected writings are private. The archive contains a file/hash inventory, licenses and its own small package manifest. Extract it into the intended environment and run `npm start`; it requires Node, with no npm install or network access for writing/building.

Move the tool into the chosen isolated environment **before** confidential writing. A different folder and `.gitignore` do not isolate files from an agent or OS user already permitted to read them. The tool is local, uses a loopback listener and does not automatically send writing to an external service; files and browser recovery are unencrypted. An installed PDF browser has its own operating-system permissions. Select and export only the material you later intend to share back.

## Public repository boundary

The letter source, generated letter HTML/PDF and local history are ignored. Pages packages only the public simulator; no letter is deployed. Earlier public commits still contain the previously public letter draft. Removing the current file from Git does not remove that history.

The public model Markdown is intentionally tracked. Do not put private writing in it in a checkout intended for publication. In the portable copy, both writings and history are local. Bringing revised model text back into the repository is a deliberate declassification/publication step, not an automatic synchronization.

Automated checks use synthetic/public fixtures and must never load the author's local letter or history. See the independent discovery and repair records linked from `docs/status.md`. Optional native-device checks remain distinct from browser automation.
