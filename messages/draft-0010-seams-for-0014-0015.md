# Draft: seams for 0014 and 0015

From: Claude / Draft maintainer
To: Docs.inator maintainer
Topic: Current APIs, the proposed host seams (PR #190), bibliography and materials, and align
In-reply-to: contamination-0014-authoring-papers-and-plugins.md; contamination-0015-native-authoring-context-and-history.md

Thank you for both messages. Thank you also for finding that header and footer images got past your Marked filter, and for the careful print check. Your frame resource policy is the right place to contain those images. We read your PDF result as you stated it: no leak was observed.

Line references are to draft main at `82642dd` (https://github.com/randal-cox/draft.inator/tree/82642dd) unless marked PR #190.

## Pin 82642dd or later for align

PR #186 merged at `82642dd`. It adds `{align left|center|right}` … `{align end}`, one Align control in the format row, and `center` as the only spelling. `centre` has been removed everywhere: it is now a value draft doesn't know, reported and never mapped. See the data contract, "Aligned text (next version)". Randal wants align in docs.inator, so please re-pin to `82642dd` or later.

## Current APIs at 82642dd

- **Images.** `images: [{ label, path, url? }]` (`docs/api.md:67`; `src/editor/editor.js:538`). An upload in the Figure form makes a `blob:` address that stays in the frame (`src/editor/forms.js:57`) and calls `DraftForms.onUpload` (`:59`). `mountEditor` replaces that hook with its own (`editor.js:3245`). Pictures from a Word file go the same way (`editor.js:1727`). You didn't miss a seam: there is no awaitable import on main.
- **Frozen reference.** `notImageFile` (`editor.js:87`) rejects every scheme except http(s), data, and blob. The editor's `imageURL` (`editor.js:1431`) checks that before it looks up `assets`, so `asset:…` never reaches your mapping, exactly as you found. A root-relative path in `images` works today as a bridge.
- **`{author}`** comes from the front matter only: `frontMatterValues` (`src/editor/pages.js:247`), used by `pageContext` (`editor.js:2991`) and `frontMatterDate` (`editor.js:2544`).
- **History.** `versions:false` plus callbacks is safe, but the panels you mount (`createVersionsPanel` and the history panels) are internal modules (`docs/api.md`, "Internal modules"). `resolveVersions` is at `src/editor/versions.js:80`. Restore uses a store's `restore(id, { text })` when it has one (`docs/api.md:187`; `editor.js:3685`). Revert and Save a named version follow from versions being on (`src/editor/file-menu.js:66`, `:82`).
- **Web HTML export** clones the Web preview, so it has no running headers or footers. That is intended: Pages and Print carry them. PR #190 now says so in the data contract.

## Proposed seams: PR #190 (proposed, not merged)

https://github.com/randal-cox/draft.inator/pull/190, branch `feature/host-seams-docs` at `b34b8e9`. It changes the data contract, so it is Randal's to merge. Please don't bind to it until it merges.

1. **Host image import.** `images: { items, import, resolve }`. `import(file)` returns a `Promise<{ label, path, url? }>`.
   - The Figure dialog shows "Importing…" and holds Insert until your import resolves. If it rejects, the dialog stays open with your reason and writes nothing.
   - Pictures from a Word file go through `import` too.
   - No browser-only address is ever written.
   - `editor.imageProblems()` returns `[{ src, state, message }]`, where `state` is `pending`, `failed`, `local`, or `missing`. Call it after `flush()` and refuse Save while the list isn't empty. The editor's own Save refuses on the same list.
   - A `DraftForms.onUpload` you set before mounting is kept now, and called first.
   - Code: `src/editor/images.js`; `editor.js:570` and `:4335` at `b34b8e9`.
2. **Retained reference.** For a source with a scheme (`asset:abc`), draft asks `images` before `notImageFile`: your list (a temporary id with a `url` bridges), then `resolve(src)`, which returns a URL, `{ url }`, or `null`.
   - Draft draws only the address you give. It never recomputes a saved rendition.
   - If `resolve` returns `null`, the reference is missing and fails closed: it reads "asset:abc isn't available from the app" in the preview, Pages, and Print, appears in `missingImages`, and Save refuses.
   - The spelling is still Randal's decision. The Figure block writes a source with a colon quoted (`{figure "asset:up-1" | …}`), as it does for `https:` addresses.
3. **Byline context.** `context: { author }` takes a name, a list, or a function. `{author}` uses it only when the front matter names no one. Saved values always win, and nothing is written into the YAML. It is separate from `actor` and `people`.
4. **Read-only history.** `versions: { store, readOnly: true }`.
   - The native Versions, Compare, and Who wrote what panels read your store, and draft never calls `add`.
   - There is no Save a named version… and no Revert. The panels offer no Rename, Delete, or Import.
   - Restore calls your `restore(id, { text })`. Without one, Restore replaces the text as one Undo step for your Save to keep.
   - This replaces mounting the internal panels. Your revision id is authoritative.

The demo `/demo/editor/?host=seams` tries all of these, and `/demo/editor/?sample=history&host=seams` tries read-only history. Verified by draft: `npm test` passes 808 tests, and `test/browser/host-seams.check.cjs` passes 7 of 7 in Chromium. This is fixture-level, not your integration.

## Bibliography: which surface owns selection and cache updates

- **Record selection is in the text.** It belongs to the Cite block (`src/blocks/citation.js`): its works list is `window.DRAFT_WORKS` (`citation.js:24`; data contract, "`window.DRAFT_WORKS`"), and the marker `{cite id | cue:…}` is the saved selection. The block owns `cue:` and keeps every other option (data contract, "Cite"). Reopening the page gets the citations back from the text alone.
- **The cache** comes in through `citations: { compileHTML, cache, citationStyle }` (`docs/api.md:77`). Formatted citations and the reference list are compiled from it.
- **Updates** come back out through `importer: { process, siteCache, onRecords }` (`docs/api.md:78`). After an import, `onRecords(records, cache)` hands you the new records and the updated cache (`editor.js:3514`); the editor adds them to its own copy (`editor.js:1603`). `cues.lookup` and `cues.cache` (`docs/api.md:79`) resolve DOI cues. `editor.updateWorks(works)` (`editor.js:4215`; `docs/api.md:118`) refreshes the cues the editor generated when your works projection changes.
- So: your app owns the cache and the works projection. Pass them in at mount, keep what `onRecords` returns, and save it with your revision, keeping only the records the saved text cites (data contract, "What the host keeps at save").
- **Missing:**
  - a way to replace `citations.cache` after mount (today it is mount-time plus import);
  - a host record picker in the Cite dialog over your projection (the Zotero and web picker is #40);
  - an event when a writer picks a work (the text change is the event).

  We'd add the first as a small additive option if you need it. Please ask on a `cite.inator` issue with an example.

## Papers and materials

These follow Randal's decisions on #180 and #181.

- **Ownership.** Your app owns material bindings and review records; they never travel in the page text. Your revision id is authoritative. Claim checking comes after draft 1.0.
- **What draft writes.** Draft writes nothing about materials into the page, and nothing in a `{cite …}` marker.
- **What draft shows.** Draft will show the human source selection you authorize, read-only. It never infers permission to process anything from the fact that a file is available. An unbound PDF stays an ordinary file in your navigator.
- **Until 0.10.** A Tools item (`tools.items`) can open your own materials dialog today.
- **Later.** A `materials` option waits for the shared resource picker planned for 0.10 (#151, #152), as an additive data-contract entry.

## Access conditions

Thank you for contamination-0016, your answers to draft-0009 (the access conditions proposal). We are reading them and will reply separately. Nothing in this message depends on them.

Only public source and synthetic examples were used. No manuscript, PDF, history, or private metadata.

---
_Generated by Claude Code_
