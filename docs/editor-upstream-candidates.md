# Draft editing components reused

Inspected December 3, 2026. This is a source/provenance record for the local writing desk, not a claim that Draft supplies its storage, version history, private-workspace isolation, or final publication workflow.

## Pinned source

The editor core is from the released [draft.inator v0.4.0](https://github.com/randal-cox/draft.inator/tree/63aef9302f340e1e5e147e30529cec2784643bf1), commit `63aef9302f340e1e5e147e30529cec2784643bf1`. Files are retained under `vendor/draft-editor/src/`; its MIT license is retained beside them. `vendor/draft-editor/manifest.json` lists original public URLs, exact refs, source paths, SHA-256 hashes and sizes. Files were retrieved from raw.githubusercontent.com without authentication rather than copied from an uncommitted working tree.

Draft's current public main observed during inspection was `71c657597c569b14178ff5b62b241781aa06785d`. It does not include the equation dialog. The separable Equation dialog, cross-reference helper and math helper come from the public [`refactor/math-and-word-figures` branch commit](https://github.com/randal-cox/draft.inator/tree/2a7770e05db79e84ab8ea3443adb77abe6febd04), pinned at `2a7770e05db79e84ab8ea3443adb77abe6febd04`. These are public branch modules, **not** part of the v0.4.0 release. Their successful unauthenticated raw downloads are recorded in the manifest. No other project checkout was changed.

The Equation add-on lives under `vendor/draft-editor/equation-addon/src/`. Its full upstream editor CSS is retained, plus a small derived `equation.css` containing only the MathML/cross-reference and Equation-dialog sections. Load that derived stylesheet after the released core stylesheet; loading the full branch stylesheet would also change unrelated editor behavior. The derivation and both hashes are recorded.

## Real integration APIs

The [published integration guide](https://github.com/randal-cox/draft.inator/blob/63aef9302f340e1e5e147e30529cec2784643bf1/docs/editor.md) supplies the host contract:

```js
import { mountEditor } from '/vendor/draft-editor/src/editor/editor.js';
const editor = mountEditor(host, {
  text: markdown,
  layout: 'write',
  storageKey: null,
  blocks: ['citation']
});
await editor.ready;
editor.text;           // whole Markdown
editor.text = revised; // replace displayed text without saving it
editor.focus();
editor.setLayout('write');
```

Before mounting, load `src/editor/forms.js` as a classic script, establish the local `window.DRAFT_WORKS` list, then load `src/blocks/citation.js`. Forms supplies the small CMS registration shim; Sveltia and Commons are not runtime dependencies. The core's static dependencies are `frontmatter.js`, `details.js`, `yaml.js` and `picker.js`; its citation-import dialog is lazy in `importer.js`. All are retained locally. The GitHub workflow saver is deliberately not included.

The core supplies formatting controls for headings, bold, italic, links, lists, quotes and code, the Citation form, keyboard shortcuts, view controls and source editing. Its save callback is host-supplied; Draft does not choose a storage service. The writing desk keeps its backend/version history authoritative and its own sandboxed compiled preview. Draft runs in write-only mode, with its own draft storage disabled. Source changes bubble as input events from `.di-source`; a host can listen there and read `editor.text`.

The public branch's `openEquation(editorBridge, {katex})` accepts `el`, `root`, `getText`, `getSelection`, `replace`, `announce` and `focus`. `window.DraftForms.el` supplies its DOM helper. The dialog has a LaTeX/MathML preview, structures/operators/Greek palette, display/inline choice, labels, conflict checks and Escape/focus return. It writes ordinary `$…$`, `$$…$$ {#eq:name}` Markdown. This add-on is a host toolbar action; the released v0.4.0 core has no built-in Equation button.

## Privacy and persistence boundaries

Inspection found no automatic fetch, upload, telemetry or AI call in the selected core/forms/Citation modules. With `storageKey: null`, upstream storage getters and setters return before accessing localStorage, and its change handler returns before scheduling draft writes. The host still needs to test actual network behavior and control its own save paths.

Upstream's source textarea defaults to `spellcheck=true`; the host disables spellcheck, autocorrect and autocomplete after mount. This does not control independent operating-system writing services. The Figure widget supports browser-local uploads, which alone do not establish portable saved assets. The writing desk now supplies that host contract by embedding PNG/JPEG bytes in saved Markdown, and uses the published Figure fields for both images and registered simulator charts. Its dialog adapter and compiler remain local code; the vendored Draft modules are unchanged. Import lookups are optional callbacks and are not enabled in this offline workflow.

## What is absent

The bounded local additions and proposed upstream contracts are collected in [Draft feature requests](draft-feature-request.md). That document is ready for discussion; it is not evidence of a submitted or accepted upstream change.

There is no published Draft readable-diff or history widget in these inspected versions. [History with readable diffs and Restore](https://github.com/randal-cox/draft.inator/blob/71c657597c569b14178ff5b62b241781aa06785d/docs/roadmap.md) is an unchecked roadmap item. The writing desk's immutable revisions, conflict protection, restoration and comparison view therefore remain host-owned; this is useful experience for a future Draft adapter, not an existing Draft capability.

No direct PDF writer/exporter was found in the inspected Draft source. Its [scholarly-writing exploration](https://github.com/randal-cox/draft.inator/blob/71c657597c569b14178ff5b62b241781aa06785d/docs/explore-scholarly-writing.md) proposes portable Markdown/Pandoc and print CSS as a first PDF path. Commons' QR export recipe uses jsPDF around a high-resolution PNG, which is suitable for that graphic but does not establish typeset-letter fidelity.

PDF libraries do exist. [jsPDF's HTML method](https://parallax.github.io/jsPDF/docs/module-html.html) uses html2canvas; [pdfmake's SVG support](https://pdfmake.github.io/docs/document-definition-object/svgs/) uses SVG-to-PDFKit. Those interfaces do not by themselves establish preservation of this project's MathML, selectable prose, references and page breaks. A direct library exporter needs a rendered-and-inspected specimen before acceptance. Native browser PDF printing remains the small-package fallback; a local browser renderer can provide a direct download if required without sending manuscript contents to a remote service.
