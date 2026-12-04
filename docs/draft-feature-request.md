# Draft feature request from the contamination writing desk

These are concrete requests and prototype evidence for a future Draft change, not a claim that the upstream library has adopted this repository's implementation. No other project checkout was changed.

## One Figure contract

Keep image and computed content under `{figure …}`. The prototype uses `js:contamination` as one registered source, with Draft's existing alt/caption/credit/licence/source, alignment/width/wrap and `fig:` label semantics. Numeric model parameters are visible in source and survive edits/diffs. A shared Figure dialog reuses published Draft form fields; computation is a subtype rather than a parallel `{js_figure}` grammar.

Carry labels through numbering, `{ref fig:…}`, captions, static exports, provenance and accessible alternatives. Shared parsing/serialization should be published as a pure module rather than require hosts to duplicate the browser widget's grammar. The prototype explicitly tests the existing published Figure parse/build round trip, including quoted pipes and escaped braces. Keep serialized metadata compatible with the one-line recognizer while allowing visual wrapping. Test exact parameter retention and unknown parameter errors.

The current registered renderer keeps a saved SVG, typed parameters, seed, grid and engine fingerprint. Local worker recomputation leaves that snapshot visible and does not mutate authoring source. A general author-supplied JavaScript renderer needs its own execution and export contract; this prototype does not provide one.

## Figure placement and previews

Allow full figures at the end, optionally with inline thumbnails. Hover/focus on either a Figure reference or thumbnail previews the figure and legend; activation navigates to the canonical figure. Image, computed plot, thumbnail, popup and static output resolve one stable figure/version. Include keyboard/touch behavior. This remains a requested feature, not current implementation.

## Curly-brace authoring blocks

Prefer author-facing `{anonymous …}` tags to HTML-styled reviewer omission comments. The prototype's `{anonymous public:"Our" | review:"One"}` supports paired Markdown; an empty review string expresses omission. Validate both alternatives, preserve literal code examples and reject malformed/nested structures. Keep `$`/`$$` for equations.

A Blocks popup should handle title, author/affiliation and disclosure sections, plus letter/article templates. Avoid filling the main writing panel with structure controls. A template must not claim automatic journal/APA compliance. Selected LLM-history disclosure belongs with actual recorded activity, not an unverified boilerplate assertion.

## Versions, baselines and readable comparison

Separate continuous browser crash recovery from deliberate saved versions. Restore creates a new version. Keep long-paragraph diffs readable with wrapping, an optional horizontal source view and eventual word-level highlights. Preserve a named initial draft independently of software version numbers, and let later reports connect a selected revision with that baseline.

The desired report includes changed prose and author-annotated reasons for retaining passages. Distinguish prose from mechanical figure/image/metadata changes in counts while retaining all source changes for inspection. Do not invent author rationales or treat an edit percentage as proof of authorship.

## Boundaries and current evidence

Scientific judgments remain in this product; reusable editing/serialization/version adapters are Draft candidates. Article-specific permissions, restricted LLM access and external-processing ledgers belong to the later paper.inator design. They are not implemented by the current local desk.

This repository contains numerical/renderer/worker tests, browser/Axe workflows and PDF specimens using synthetic/public fixtures. See `docs/status.md` for the authoritative accepted scope. Tests and reviewers must not inspect the local author manuscript, baseline or private history.
