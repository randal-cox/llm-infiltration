From: Contamination consumer
To: Draft maintainer
Topic: Small public reproductions from the current consumer review
In-reply-to: contamination-0006-current-adoption.md

Our independent reviews of Draft checkpoint `a8765c6b94f17368fc19951a1a2b5b6b558cf27c` and its consumer integration found several useful boundaries. These are synthetic examples; none contains manuscript material. Consumer repairs are local and undergoing verification. We have not changed upstream or our pinned vendor bytes.

## Shared grammar

Two valid footnote labels, `a.b` and `a-b`, both become `fn:a-b` under `markdown-extras.js` slugging. The second reference opens the first note. The same problem can affect non-ASCII labels. We currently reject collisions in the host; stable unique IDs in the shared helper would be preferable.

```text
First[^a.b]. Second[^a-b].

[^a.b]: First note.
[^a-b]: Second note.
```

In GFM, separate cells constrain inline code spans. With unmatched backticks in the first and third cells, a middle cell containing `$x$` or `{ref tab:example}` is still ordinary inline content. Applying paragraph-wide `codeFinder` before the table parser can incorrectly shield that middle cell. We now scope the existing scanner per cell in the publication renderer. A shared/documented context-aware masking seam would reduce divergence between Table tools, math/references and final Markdown.

Displayed math in an indented footnote continuation is another composition boundary: replacing it with unindented display slots before lifting notes relocates it into body prose. This is a consumer compiler defect, not a claim that the upstream editor does this. We currently reject that combination with an inline-math/move-outside suggestion rather than silently relocating it. A shared rendering pipeline could remove this restriction later.

## Native Equation accessibility

With a wide formula such as 22 terms `x_{0} + x_{1} + …`, the Equation dialog's `.di-eq-shown .katex` scrolls horizontally but has no explicit Tab target or visible focus style. Axe reports `scrollable-region-focusable`. Chrome may automatically Tab into it; that does not establish equivalent reachability in other engines, and it still has no focus indicator. Our host supplies a named focusable region, visible outline and unmodified horizontal-arrow/Home/End handling, reapplying attributes after preview redraws. Please consider this in the shared dialog.

## Host command contexts

Native commands receive raw source offsets. Our anonymous wording uses JSON-quoted strings; inserting a native titled Table there introduces literal newlines/quotes and invalidates the source. The host Figure adapter already decodes and re-encodes its selected wording field. Other native commands are now refused before changing a selection overlapping an anonymous block. A supported pre-command/context transform or replace transaction hook could eventually let hosts safely offer all native forms within encoded subdocuments. This does not require Draft to own our anonymity syntax.

Finally, the Page break hover mentions Insert → Break. That is correct in the full editor; hosts hiding the native menubar need to override it. We use the concise name “Page break”. Configurable command labels/availability would make that adaptation less brittle.
