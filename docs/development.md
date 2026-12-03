# Development and reproduction

The README is the short reader entry point. This page holds setup, architecture, and reproduction details.

## Use or rebuild

Open `simulator.html` in a current browser. It is self-contained; moving that one file to an empty folder does not remove formulas, references, or simulation code. `simulator-review.html` is the programmatically derived reviewer copy. The local-only letter is built from ignored `manuscripts/letter.md`; it is not deployed. See [editor.md](editor.md) for the writing desk, portable handoff and manuscript boundary.

For a full source rebuild, use Node 22+ and Python 3.10+:

```sh
npm ci
npm run browsers:install
npm run check
python3 tools/reference.py --check
```

The browser install downloads the test browsers. The build, numerical tests, reference check, and runtime simulator do not call the network. Browser tests use isolated contexts and a temporary loopback HTTP server, and also open a detached file offline. `BROWSER_EXECUTABLE` can select an already installed compatible Chromium. Browser installation and its system dependencies are environment setup, not product requirements.

| Input / command | Output |
|---|---|
| `src/model.mjs` | Pure model, Fisher test, and seeded sampling functions; imported by numerical tests |
| `src/worker.js` | Simulation sweep, combined with the model inside the standalone file |
| `src/ui.js`, `src/styles.css`, `src/chart-ranges.mjs` | Controls, shared chart fitting, zoom, inspection and export behavior |
| Public model Markdown, generic letter seed, templates, `npm run build:public` | `simulator.html`, `simulator-review.html`, `data/citations.json`; never reads the local letter |
| Saved local Markdown, `npm run build` | Both simulator variants plus local `letter.html` |
| `npm run editor` | Local writing desk; Node only, no npm runtime installation |
| `npm run editor:package` | Portable ZIP with generic starters; current documents require explicit `--include-current` |
| `data/doi-checks.json` | Retained raw Crossref metadata used by the citation build |
| `tools/reference.py` | `test/reference.json`, an independent exact small-sample reference; `--check` validates without rewriting |
| `npm test` | Numerical/invariant and packaging checks |
| `npm run test:browser` | Executed UI assertions, screenshots and downloads in ignored `test-results/` |

## Statistical reproducibility

The default is 500 samples at each of 51 infiltration levels; increase samples per point for a less noisy exploratory curve. Every run records a seed, alpha, response rates, detector parameters, N, group allocation, and selected infiltration. Downloaded JSON includes all grid results. P-value ribbons show 10th/90th sampling percentiles. Directional intervals are nominal 95% per-point Wilson intervals for Monte Carlo error. They are not simultaneous confidence bands or uncertainty in the model assumptions.

`tools/reference.py` uses exact integer combinations and rational multinomial probabilities, independently of the JavaScript log-factorial test. Numerical tests compare Fisher results and small-N unconditional attrition/directional probabilities to that reference. Do not regenerate the fixture to make a failing implementation pass. Review a changed fixture's mathematical reason first.

## Dependencies and licensing

`vendor/manifest.json` pins exact source hashes and provenance. Cite is pinned to released 0.5.1. Draft's separable math helper is copied from its local working tree with exact bytes recorded, not misrepresented as a released package. KaTeX produces MathML through draft's safe renderer; no font downloads are needed. Dygraphs and citation browser support are embedded by the build. Preserve all license notices when changing dependencies.

The supplied `data/LLM Paper.pdf` is ignored and is not required to build or test. Public pages cite its DOI. Original paper rights and third-party article text are not relicensed by this repository's MIT license.

## Reviewer copy and chart behavior

`npm run build` generates both simulator variants in the same pass. The reviewer variant uses the same template, model, worker, controls, plotting code, formulas and settings. It omits the marked self-citation context and removes the Cox–Sagarin record from its embedded citation cache. Direct names, author ORCIDs, repository username and the motivating-paper DOI are forbidden by build and packaging checks. The author's project copyright name is withheld in the reviewer copy at the author's request; the permission and warranty text remains. All third-party copyright notices remain unchanged.

This is direct-identifier removal, not a guarantee against identification by context, public code matching, or recognizable upstream library names. Supply the detached reviewer HTML to the journal rather than an identifying GitHub URL. The public Pages workflow packages only the simulator (also as the index), not the local letter or reviewer copy. Browser tests compare the reviewer’s exported numerical results against the public simulator.

All four charts use `src/chart-ranges.mjs` to fit actual curves and uncertainty bounds with modest padding. Relevant zero lines remain visible in linear charts. Probability tick labels stay inside [0,1]; padded drawing space is not an assertion of negative or greater-than-one probability. Logarithmic p-value display clamps only drawing values below 10⁻¹²; exported calculations retain their original precision. Each y-axis label carries a quiet reset button that refits that chart’s vertical range. Dragging zooms, double-click resets, and keyboard +/−/0 gives an alternative. Fit all charts restores fitted vertical bounds and the full infiltration range.

Each section's reset affects only its listed controls. Imported settings are canonicalized to the available slider steps before any labels, population values, simulated-point selection, URL persistence, or export. Clearing the seed blocks calculations and exports until corrected; it does not silently select zero.

## Documentation and project guidance

The reading-page style borrows cite.inator's documentation vocabulary: Avenir/system sans-serif text, white surfaces, pale blue-gray background, restrained teal links, comfortable prose, and simple disclosure rows. The simulator retains blue/plum comparison curves and chart-focused space.

Guidance consulted: [GitHub citation-file documentation](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-citation-files), the [reproducible-repo skill](https://github.com/drarunmitra/research-skills/blob/main/reproducible-repo/SKILL.md), and the [design-tool research](authoring.md). This project selectively uses their practical ideas. Randal's short-README instruction takes priority over a skill's prescribed long README; no archive DOI, release, contributor credit, or reproducibility badge is invented.

## Figure exports and accessibility

The chart-area share/download box offers Link (URL-fragment settings), Data (JSON), PNG, and SVG. Standalone HTML saving was removed at the author’s request. Settings fragments do not reach an HTTP server. Local file links require the same path and are unsuitable for sharing between computers.

`src/figure-export.js` builds a vector figure from the same chart data and public Dygraphs axis ranges. PNG rasterizes those SVG bytes at 2880×2200. Both formats show the four current zoom windows, line styles, intervals, thresholds, settings, assumptions and Buss provenance. SVG includes title/description and metadata. No Commons code or runtime is imported. The recipe follows the Commons performance-timing explorer harvest: preserve displayed view and semantics, export normalized product data, and reopen actual files; its code is independently implemented here. Browser tests reopen/decode both downloaded formats.

The Chart data disclosure supplies all 51 levels and both analyses, including ribbon endpoints and untestable proportions. Native sliders announce percentage values, chart groups have accessible names and keyboard zoom, and buttons have visible labels or explicit accessible names plus explanatory hovers. This is bounded browser/manual evidence, not a WCAG certification or a screen-reader audit.

## Preview interface refinements

All interface text has an 11pt CSS floor, including chart labels, MathML indices and citation panels. Build-time CSS adapters apply the same floor to bundled citation/Dygraphs styles while preserving reviewed vendor source bytes. Range tracks/thumbs are explicitly blue, and their fill follows the current value. Lower disclosures align with Chart data; the final controls section has no trailing divider.

The Scenario menu lives above the sliders. Reversed human rates is the startup example. Selecting any example restores its complete parameters; any departure from those parameters is labeled Custom. There is no redundant global Reset. Each section retains its own quiet reset. Preset help carries the Buss citation and equal-allocation assumption. Chart actions live above the charts. A single global legend replaces repeated idle panel legends, while hover values remain available. Both numerical tables explain every column through focusable headings with native hovers and accessible descriptions.

The page header carries a compact run-status badge and an embedded SVG icon/favicon. Chart interaction instructions live in the ? Help disclosure beside the single chart legend; its hover title exposes the same instructions. The icon is product-owned vector artwork in src/icon.svg; it adds no runtime dependency.

## Expanded acceptance

See [testing-matrix.md](testing-matrix.md), [testing-coverage.md](testing-coverage.md), and [accessibility-testing.md](accessibility-testing.md). `npm run check` includes measured core coverage, all three browser engines, equation geometry, axe/keyboard checks and touch profiles. GitHub CI splits these into independent engine jobs. Distribution remains standalone.

The build adapts citation-panel header/footer semantics and visible modal dismissal without altering pinned vendor bytes. Displayed formulas use a centered grid with right-hand numbers; only the formula body scrolls, with unmodified keyboard-arrow/Home/End support across engines. Modified assistive-navigation keystrokes are left untouched. [manual-acceptance.md](manual-acceptance.md) records the remaining native-reader and physical-device tasks.
