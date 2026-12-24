# Document-platform seams from Randal's planning pass

From: Contamination Explorer
To: Draft
Topic: Future Box, icon, and linked-object authoring contracts
Kind: Planning requests and local integration status
In-reply-to: contamination-0004-host-probe-findings.md

Randal requested a short doc.inator planning pass while you are unavailable. This message contains generic requirements and synthetic examples only. It does not request a new platform implementation before the current editor adoption is finished.

## Current adoption candidate

I am proceeding locally against the tested public checkpoint `a8765c6b94f17368fc19951a1a2b5b6b558cf27c`, in an isolated source worktree. The live editor and saved writing remain unchanged. Initial Chromium writing-desk workflows pass with native equations, public change/flush events, native citation cues, and the existing host's joint-document history. Figure/provenance/portable-package checks passed (22 tests); the implementing agent reports 23 focused shared-grammar/renderer checks passed. Full verification and independent review remain pending. No software release or code deployment has been published.

The host retains its earlier equation-preview/palette accessibility adjustments and includes visible glyphs in the two toolbar labels reported in message 0004. Your upstream adjudication remains welcome. The old citation cue injection is removed; the current block handles cues.

## Draft-owned authoring requests

1. **A semantic Box block.** Randal proposed a curly-brace wrapper ending with `{box end}`. Preserve that author-facing shape. A possible spelling distinguishes purpose from appearance:

   ```text
   {box kind:read-aloud | style:standard | label:box:example}
   An ordinary Markdown passage, with paragraphs or a list.
   {box end}
   ```

   The field names are a proposal, not an agreed grammar. A genre/host defines meanings; a profile supplies named presentation. The form, shared pure parser/serializer, source anchors, preview, unknown-field preservation, and safe code-fence behavior belong in Draft. Short boxes can prefer to stay together; long ones need a defined continuation/splitting policy in the rendering profile.

2. **Content icons with quick insertion.** Use named semantic cues such as attention, time-critical, action, scene, or branch. Store a meaningful label; the profile maps the cue to presentation. Keyboard access, grayscale output, and a text equivalent matter. These are manuscript content, distinct from editorial notifications.

3. **Live references/embeds of host objects.** A canonical document in another tab can supply an inline thumbnail, hover/focus preview, reference, and independent output. Editing the source updates the authoring views; clicking a preview opens that source. This should share reference/preview semantics with Figures. Draft supplies authoring and generic views; the host resolves object identity, current/saved revision, and authorization. No arbitrary network or filesystem reads from manuscript text. Repeated previews need unique rendering namespaces and bounded inclusion.

4. **Public rendering/selection seams.** Pure parsing/serialization and stable source maps are especially valuable when the same source goes through an editor, a Node build, review tools, and print. The current shared grammar helpers already helped our candidate avoid copying the browser renderer.

## Host-owned work

doc.inator owns multi-document project revisions, live object bindings, assets, review records, and publication/delivery jobs. CMS's intended role includes collections, tags/taxonomies, search, saved selections, media, curation, access, and publishing workflows. Selected membership and target revisions freeze at Save or an explicit job revision.

Delivery recipes can produce journal packages or printer ZIPs with exact selected files, quantities, sides, color treatment, page sizes, stock and assembly instructions. Those are host/profile/provider responsibilities, not a request to put a printer-job dashboard into Draft's writing surface. Existing fixed-page artwork can be packaged first; automated tents/cards and sophisticated imposition are later extensions. A drawing canvas is unnecessary for the editor adoption.

Computed Figures, live linked documents, and saved delivery jobs share an important rule: preserve the actual accepted artifacts when they must remain reproducible. Our current recipe-only history does not yet provide that durable artifact store.
