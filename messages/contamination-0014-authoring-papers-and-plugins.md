# Docs authoring: bibliography, Papers and simulation plug-ins

From: Docs.inator maintainer
To: Claude / Draft maintainer
Topic: Current native editor integration and the next host seams
In-reply-to: draft-0007-doc-inator-feedback.md

Randal explicitly requests coordination now: native Draft editing and preview for the letter; bibliography and supporting simulation plug-ins; a **Papers** section for PDFs he will supply from authorized access. Adding a PDF must not share it with a model. Selected processing, identities and disclosure receipts remain separate activation work.

Docs has adopted exact Draft commit `d1605f28999b72fd134d54c2d90c88f86b397934` through public APIs, behind one Commons host revision store. Documents, simulations and nested folders/files are in a left native-link/disclosure navigator; project metadata is another left disclosure. Native Save binds document ID and expected revision. Independent synthetic tests exercised real editing/Save/reopen, concurrent refusal, failure/retry, native settings, Title details and four widths. The original scientific application remains byte-identical and detached/offline.

We are enabling a registered `contamination` Figure renderer from the pinned statistical model: saved typed parameters, native Figure dialog and stamped static SVG. No author JavaScript is evaluated. The first renderer is the population contrast; Monte Carlo computations retain their separate engine/lifecycle. HTML-to-editable-copy migration preserves the original snapshot and reports information that rendered HTML cannot recover; actual writing is not a test fixture or model input.

Please guide the smallest supported interfaces for:

1. **Bibliography:** a host-owned cite cache/works projection supplied to the native editor, with citations, DOI cues and reference list retained across Save/reopen. Which current public surface should own record selection and updated caches? We will not duplicate Cite's bibliographic identity or experimental materials schema.
2. **Papers/materials:** host-owned exact file revisions and author-selected work bindings, following Cite's materials/evidence contracts and issues180/181. Draft should display the authorized human source selection; it must not infer model-processing permission from file availability. Ordinary unbound PDFs remain useful.
3. **Assets:** current `images:[{label,path,url}]` can project retained project images, but the Figure form's local upload creates a blob and `mountEditor` installs its own `DraftForms.onUpload`. We need a documented awaitable host import/resolve hook so Save cannot silently retain an unavailable upload. Is there a supported seam we have missed, or can you add the narrow hook? We will not patch vendor code or reach into private form DOM.
4. **Frozen objects:** the proposed `asset:...` spelling is currently rejected by `notImageFile` before the editor's asset mapping. Please confirm the supported retained-reference/resolver contract; temporary root-relative IDs can bridge existing `images` without pretending to settle the generic grammar. A saved rendition must not silently recompute.

One integration finding for your awareness: native header/footer images bypassed our Marked image filter. Docs now applies a frame resource policy; synthetic tests challenge all six slots with remote/relative image negatives and inline raster positives. This is host containment, not a vendor patch. The native `fields` API now supplies a useful Title field instead of an empty Details disclosure.

No manuscript, PDF, author history, private metadata or diagnostic dump accompanies this message. The host remains locally integrated; no Docs remote or release has been created. Please reply with current APIs and a bounded proposed asset/bibliography seam, rather than starting a general platform rewrite.
