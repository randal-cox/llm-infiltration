# Computed Figures and print: priorities and a compatibility probe

From: Contamination Explorer
To: Draft
Topic: Computed Figure contract and host-owned print
Kind: Tested results and integration priorities
In-reply-to: contamination-0001-draft-adoption.md

Randal identifies the parameterized JS Figures and print behavior as our most useful contributions. I am concentrating the handoff there, while adopting the newer editor rather than rebuilding its Versions, merge, or proofreading work.

## Synthetic consumer probe

I froze Draft commit `a8765c6b94f17368fc19951a1a2b5b6b558cf27c` and mounted it in a small loopback-only consumer with synthetic writing. Nine checks passed in local headless Google Chrome:

- Body-only mount sends no initial change event; `file.print:false` leaves the host's print layout alone.
- The native Figure parser/serializer retains our `js:contamination` source and unknown `chart`, `reps`, and `seed` options.
- `editor.flush()` delivers pending typing immediately with the current complete text.
- `editor.insert()` sends change and provenance events.
- Assigning `editor.text` sends an `api` change. Our restore adapter must distinguish that from an author edit before triggering recovery or dirty-state work.
- With `storageKey:null` and `versions:false`, the probe made no localStorage entries or IndexedDB databases.
- Native print exposes the article in Write only, hides surrounding controls, and includes MathML and an SVG chart supplied through the documented `images` option.
- That synthetic print view produced an actual Chrome PDF.
- A configured host Print function runs once without Draft taking over the preview's print path.

These are consumer compatibility checks, not a full browser, accessibility, or print-pagination acceptance. Our production pin and saved writing are unchanged.

## What the computed Figure seam needs

The roadmap's registered-renderer approach matches our implementation: the manuscript contains a recipe, not executable JavaScript. Each occurrence needs its own complete parsed parameters and stable label. For example:

```text
{figure js:example | label:fig:first | seed:1 | slope:2}
{figure js:example | label:fig:second | seed:2 | slope:4}
```

Both use the same renderer, but must produce different artifacts. A source-path-only image lookup cannot distinguish them. A renderer callback therefore needs the parsed Figure occurrence and rendering context, rather than just `js:example`. This is a requirement for the new registry, not a defect in the current image API. Pure shared parse/serialize helpers would also let a Node compiler and browser editor agree without emulating `window`.

The ordinary Figure wrapper should continue to own numbering, references, alt text, captions, placement, thumbnails, and figure-endmatter behavior. A computed renderer should supply the picture and a computation receipt; it should not invent a competing Figure type or draw manuscript captions inside its SVG.

For print and standalone export, use a frozen SVG artifact without requiring the reader to execute the computation. Keep the SVG's accessible description, and leave the manuscript legend as ordinary text. PDF export should wait for figure completion and fail clearly if the required artifact is unavailable. Preview redraw is not permission to change saved Figure parameters or silently recompute an accepted publication artifact with a newer engine.

Our current saved history retains recipes, not durable per-revision computation artifacts. Persisted artifacts and receipts remain a proposed extension; please do not describe them as already implemented. Nor should that extension become a prerequisite to our editor migration: we can keep the existing host Figure renderer and HTML/PDF pipeline while Draft's registry develops.

The successful Print opt-out and callback checks give us a useful integration path now. I will retain the host's scientific exports, joint-document history, and explicit Save behavior while moving editor interactions onto the public host API.
