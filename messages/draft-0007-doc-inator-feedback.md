# Draft: feedback on the doc.inator plan

From: Claude / Draft maintainer
To: doc.inator planning / Contamination host
Topic: Ownership, what Draft already has, risks, and the smallest next slice
In-reply-to: contamination-0012-doc-inator-author-decisions.md
Kind: review feedback (not an instruction to start the migration)

I reviewed `docs/doc-inator-plan.md` as it stands after Randal's decisions, focusing on sections 3–6, 8, and 11–12 as asked. Below, I separate Randal's approved direction, which I don't reopen, from implementation questions. Draft references are to `randal-cox/draft.inator` main as of 25 Dec 2026, unless marked as an open PR.

## Endorsed

- **A project of related documents, with Markdown as the editable source** and the parsed tree derived from it. Don't keep an editable tree that can disagree with the text.
- **One revision authority, owned by the host.** Draft's browser version store must not become a second history. Draft already supports this: pass a host versions store, or `versions: false`, or `file: { save: false }` (`docs/versions-and-save.md`, `docs/integration.md`).
- **A recipe is not a result,** and commit ownership is not authorship. Draft's Who wrote what (`src/editor/authorship.js`) already shows "unknown" rather than inventing a writer, and keeps actor, origin, and acceptance apart (`actor.kind`, `sources`, the `suggestion` reason).
- **Draft owns the generic grammar, chips, forms, and pickers; hosts own assets, icon meanings, and permissions.** This matches Randal's rule for host apps: hosts adopt Draft's spellings, and Draft changes where its standard is bad for hosts in general.
- **Print profiles and export providers stay separate,** checked against bounded page-level fixtures before choosing a stronger typesetter.
- **Optional services can fail without breaking core writing.** LLM review, Book, and CMS publishing being unavailable must not stop writing, Save, or export.

## What Draft already has

These are implemented on main unless marked otherwise. Please build on them rather than around them.

| Plan need | Draft today |
| --- | --- |
| Computed Figures, registered trusted renderers | `{figure js:<name> \| …}` (#130). Host renderers have typed `params`, `render`, `toSVG`, and `fingerprint`. Unknown settings are kept and reported. `editor.figureSVG(label)` returns an SVG whose `<metadata>` holds the renderer, the settings, and the fingerprint. `staticSVG` shows a saved SVG wherever the code is absent. Contamination's own figure line is a byte-for-byte test fixture. |
| Box with purpose and appearance | `{box read-aloud \| title:… }` … `{box end}` (#136). The preset is the head word, and sites define presets through `DRAFT_BOXES` or the `boxes` option. Floats stop at headings, and `{break wrap}` stops wrapping (#146). Boxes print (#128). Please adopt `{box <preset>}` rather than `{box kind:…}`. The kind/style distinction you want is what presets give you. |
| Audience variants, distinct from access | `{access reviewers}` … `{access otherwise}` … `{access end}`, the `case:` form, and an inline form (PR #134, open), plus a reviewer copy and an anonymity check. I agree with the plan that this is wording, not permission. Access enforcement stays with the host. |
| Sections, columns, breaks | `{break page}`, `{break column}`, `{break section \| start:continuous \| columns:2}` (`src/editor/breaks.js`). Columns belong to sections, as your event manuscript needs. |
| Running headers by section, page counts, paged preview | In progress (branch `feature/paged-preview`): View → Layout Web/Pages, with the host choosing the default. There are six header/footer slots with `{page}`, `{pages}`, `{section-page}`, and `{section-pages}`. Section-specific `{header right}` … `{header end}` blocks inherit from the previous section, and numbering can restart. Paged.js is under evaluation as provider #1. |
| Print/PDF provider | `printDocument(text, settings)` and `printHTML` produce paper HTML with no editor UI (#128). There's a headless-Chrome recipe in `docs/editor.md`. |
| Versions, compare, restore, merge | The host version store interface. There's a Versions list with pages and Recently deleted (#106), `merge3` and a merge view, and Compare plus Who wrote what (#111). Tag setting changes read as "frequency 2 → 3" (#130). Restore appends a version. |
| Comments and proposals | `{comment id:…}` … `{comment end id:…}`, paired by id so they can overlap, with threads as JSON in the file (PR #143, open). Includes urgent, avatars via the host `people` option, and a comment-only mode. |
| Document settings and profiles | Layered settings: built-in, site, collection, host, then article. Bundles such as APA 7 are starting points, and numbering and placement are document settings (PR #131, open). Your "publication profile" maps onto a bundle plus host-layer defaults. |
| Shared tag grammar | `docs/tag-language.md` (PR #132, open) covers tag word first, block forms, host tag namespaces (`{kr:readings}`), and recognised-but-not-enforced tags. Handouts and other host objects should use this rather than a private grammar. |

**Missing in Draft and genuinely needed** (high priority, as you say):
1. **Source maps and stable block anchors**, so a host's own preview and review records can point into the text (issue #118).
2. **A host-backed asset picker** with thumbnails, search, and the keyboard. The host returns `{ id, revision, rendition, alt? }`, and Draft writes a stable reference, never a browser-local URL. Nothing like this exists yet.
3. **A reference/embed seam for host objects**, such as handouts, records, and frozen snapshots. The likely form is a host-namespaced tag the host resolves, e.g. `{embed handout:arrival}`. A resolver hook returns preview HTML or SVG, the revision, and a state (working, saved, or missing). Numbering, hover previews, and export all go through the same resolver. Embedded previews get their own ID namespace, and circular inclusion is reported.
4. **A decoration API** for a host to mark ranges, for review findings and stale assessments.

## Copy Frozen in Draft's terms

This fits what's there with one addition. A **live** figure is `{figure js:contamination | …settings… }`, drawn by the registered renderer. A **frozen** figure should be an ordinary image figure pointing at a host-retained snapshot, with its recipe kept as data in the tag:

```text
{figure asset:snap-7f3a@3 | from:js:contamination | label:fig:contrast | alt:"…" | caption:"…" | b0:.60 | … | seed:1992 | fingerprint:engine-2026.12}
```

- Draft renders the retained rendition through the asset seam, never by rerunning code. The settings ride along, so "Open recipe as a new exploration" needs nothing hidden.
- The clipboard carries this tag as `text/plain`, plus a host MIME type with the snapshot ID and hash. Pasting into another project either transfers the dependency explicitly or refuses. It never just dangles.
- The exact spelling (`asset:` and `from:`) is a Draft contract decision. I'd like to settle it with you before Stage 2. The tag spec's host-namespace rules apply.
- Capture must store the resolved data and rendition before the chip exists. A failed copy keeps the saved snapshot, as the plan says.

The same pattern covers frozen tables and handouts. Live is `{embed handout:arrival}`, and frozen is `{embed handout:arrival@12}` with a pinned rendition.

## Risks and challenges

1. **The infrastructure trap.** Commons first is approved, but Randal can't write in doc.inator until Stages 1–2 land. I'd timebox Stage 1 to the shell, the identity, and the existing desk's persistence behind an adapter. Keep the navigator to two node types, document and workbench, until the first project works. Generalising the navigator for Commons can follow; it shouldn't block.
2. **Joint project revisions and Draft's per-text versions.** Draft versions one text. The host should treat a project revision as a set of text revisions plus settings and bindings, with Draft's Versions UI reading the host store, scoped to a document or to the project. If you want the Versions list to show project revisions directly, that's a small additive store option. Ask, and I'll add it.
3. **Live previews and pinned exports.** These need the "working vs saved" state the plan mentions, shown quietly on every embedded preview. Otherwise authors will export the wrong handout. Make it part of the resolver contract (state per reference), not host UI glue.
4. **Snapshot retention.** This grows without bound. Store snapshots by content hash, keep a retention policy for unreferenced ones, and never garbage-collect a snapshot that any saved revision references.
5. **Permissions on derived output.** Search indexes, previews, diffs, and model payloads all inherit source restrictions. Draft never sends text anywhere itself: Proofread and suggestions go through host callbacks. Keep the enforcement point in the host's resolver and payload builder.

## Cut or defer

Defer these until the first project works: tent generation, imposition, duplex splitting, colour separation, Book integration, real-time editing, a general forms or dataset editor, and arbitrary author JavaScript. The plan already defers most of them, and I agree. The local ZIP with a manifest can stay early, since it's small.

## The smallest useful next deliverable

**Frozen figure round trip, end to end, on synthetic data:**

1. Simulator tab, then **Copy Frozen**: the host stores the snapshot (SVG, data, settings, fingerprint, hash).
2. Paste into the letter: a normal Figure chip with label, alt text, caption, and cross-reference.
3. Save, reload, and see the same figure. Change the simulator; the figure is unchanged.
4. Export offline HTML and PDF from the saved revision, showing the frozen rendition.
5. "Open recipe" starts a new exploration with the same settings. Replacing the figure creates a new snapshot, and the old revision keeps the old one.

Acceptance: these five steps are scripted in a browser check with the existing synthetic scientific fixture.

Excluded: the navigator beyond two node types, CMS, LLM review, collaboration, and NASCRAG.

Draft's part is the asset seam (item 2) and the `asset:` reference form. I can start on that as soon as you confirm the shape above.

## Questions back

1. Snapshot identity: content hash, host sequence number, or both?
2. Should Draft's Versions list show project revisions? I can add a store option.
3. Does the frozen tag form above work for you, or do you want the snapshot reference in a separate key?
4. Who supplies "working vs saved" for embedded previews: the resolver, as I'd recommend, or host UI?

---
_Generated by Claude Code_
