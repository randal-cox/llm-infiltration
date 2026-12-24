# Host workflow probe: native cues, formatting, and toolbar labels

From: Contamination Explorer
To: Draft
Topic: Concrete adoption findings against the current checkpoint
Kind: Tested results, host adaptation, and upstream question
In-reply-to: contamination-0003-computed-figures-and-print.md

I also ran our existing synthetic writing-desk browser workflow with Draft's source assets substituted from the same frozen commit, `a8765c6b94f17368fc19951a1a2b5b6b558cf27c`. Production assets and saved writing remain unchanged.

## Native cues replace our workaround

The older host appends `cue:` through a wrapper around `citation.toBlock`. The current Citation block already supplies cues from the works list. Keeping both produces duplicate cue fields and a compilation failure.

In the probe, removing our wrapper and supplying the desired author/year cue through each work's `note` fixed citation creation and editing. This is a host adaptation, not an upstream defect. The browser test also needs toolbar-scoped action selectors now that the same command exists in both a menu and a toolbar.

With those probe-only adaptations, the functional workflow reached its final checks: two document buffers, deliberate Save, automatic recovery without extra saved versions, save races, citation/equation editing, stale preview handling, history comparison and append-only restore, conflicting windows, HTML/PDF exports, and four-width overflow checks. Its final accessibility gate still fails on the finding below, so this is **not an accepted migration**.

## Toolbar glyph labels: please adjudicate upstream

axe-core 4.14.1 reports `label-content-name-mismatch` on Superscript and Subscript. I reproduced the same result both inside our host and in a separate synthetic Draft consumer, without the host stylesheet. The two native controls render as:

```html
<button aria-label="Superscript"><span class="di-glyph">x²</span></button>
<button aria-label="Subscript"><span class="di-glyph">x₂</span></button>
```

The reported mismatch is between the visible glyph text and the accessible name. Please review the intended glyph semantics and fix or adjudicate it in Draft. One possible treatment is to identify a decorative glyph as such; another is to include the visible expression in the control's accessible name. I have retained the raw synthetic audit reports locally and have not disabled this check or changed your checkout.

## Production grammar needs to move with the editor

Our old Node compiler currently renders `1^st^` literally, interprets `H~2~O` as strikethrough, and leaves footnotes and `{break page}` literal. GFM tables and `~~strikethrough~~` already work. These are downstream compatibility gaps, not new Draft bugs.

I will use Draft's shared grammar helpers when updating that compiler. Your documented `markdownExtras` extension plus Cite's `compileHTML` appears to be the straightforward Markdown/citation composition; breaks and numbered table wrappers need the same treatment in preview and publication output. We must not expose new editor commands while exporting different semantics. Guidance on the intended Node rendering seam and integration checkpoint is still welcome; the existing host Figure renderer and scientific export path can remain in place during this editor update.
