# Authoring and simulator boundaries

Confirmed December 3, 2026 against the public repositories supplied by Randal:

- [draft.inator](https://github.com/randal-cox/draft.inator): scholarly writing, existing formula support, figures, equation labels and cross-references. Its [writer guide](https://github.com/randal-cox/draft.inator/blob/main/docs/writers.md) documents `$…$`, `$$…$$ {#eq:name}`, and `{ref eq:name}`.
- [cite.inator](https://github.com/randal-cox/cite.inator): DOI-based citation markers, metadata resolution, APA references, and optional source inspection. Its README documents a copied-file browser workflow as well as build-side compilation. The README identifies 0.5.1 as released. Use a pinned, reviewed version; do not silently adopt local development changes.

Use these tools for the letter and explanatory material. The simulator remains plain HTML, CSS, and JavaScript, with Dygraphs for plots. It does not require Commons, an Inator app shell, a scheduler, or a product installation. Using the small public authoring libraries is explicitly within the requested scope. Do not implement a competing equation editor, TeX parser, citation formatter, or bibliography manager here.

## Two entry pages

Randal selected these names on December 3, 2026:

- `letter.html`: the written follow-up, with equations, citations, references, and the selected figures.
- `simulator.html`: the interactive parameter explorer, with relevant equations and citations available alongside controls and results.

Both pages should use the same reviewed reference records, TeX expressions, notation, and equation-rendering helpers. The simulator also uses draft.inator's existing formula support and cite.inator's citation support; these are not restricted to the letter. Keep the statistical engine separate from presentation so formulas and plotted calculations can be checked together.

Short parameter definitions may appear on hover and keyboard focus. Equations and source details must also be available by click or tap, remain open long enough to read or follow a citation, and dismiss with Escape while returning focus to the trigger. Use cite.inator's existing source inspection where it fits. Native `title` tooltips are not suitable for typeset formulas or interactive references. Important assumptions, selected test, significance threshold, and the meaning of shaded intervals belong in visible labels or nearby explanatory material rather than only in hovers.

The letter should link to simulator settings that reproduce its figures. Preserve those settings with exported figure data and a stated simulation seed when applicable. Both pages are now implemented. The simulator is independently readable, includes its own scholarly context, and must never link back to `letter.html`. Current verification and publication state live only in [status.md](status.md).

The local draft checkout has a separable `src/math/` module, a vendored KaTeX renderer, and a `draft-inator check` command for formula parsing and cross-reference integrity. These were inspected locally; the public main writer guide confirms the equation notation, but local checkout features must not all be assumed released. A syntax check does not establish mathematical correctness or browser presentation quality.

Keep TeX expressions in the manuscript source and use draft's existing rendering path. Keep citation identifiers and reviewed metadata with the document. Preserve the annotated reading notes and DOI-check receipts separately from the formatted bibliography: matching metadata is not verification of a scientific claim.

## Design guidance

Randal's brief: plain, utilitarian, and comfortable to use. The plots and controls carry the interface. Prefer native controls, readable system typography, restrained chart colors, clear axis labels, and pale cutoff bands. Avoid decorative dashboards and unnecessary prose. Scientific uncertainty, parameter definitions, and actionable errors remain visible where they affect interpretation.

The quick search found:

- [Google DESIGN.md](https://github.com/google-labs-code/design.md): a portable format combining design tokens with rationale. Useful for recording this modest visual contract without a runtime dependency.
- [Google Stitch skills](https://github.com/google-labs-code/stitch-skills): many target Stitch-service workflows or framework generation. The format is a better fit here than adopting the service workflow.
- [Impeccable](https://github.com/pbakaus/impeccable): interface critique, simplification, typography, and polish guidance. Use only where consistent with the plain research-tool brief.
- [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines): practical keyboard, focus, form, responsive-layout, and chart-accessibility guidance. Its brand-specific preferences are not universal requirements.

The Commons checkout was searched read-only for design skills and references to these tools. No matching additional skill was found in the searched documentation and skill locations. Its component-reuse rules apply to its own products; they do not override this project's explicit independence. No Commons code was imported or changed. No additional design skills have been installed.
