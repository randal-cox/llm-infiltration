# Figures security/statistical discovery — raw report

Date: 2026-12-03. Independent same-chat subagent; discovery against frozen public packet 3. This first raw report is preserved before any other reviewer's conclusions or remediation. No implementation source was edited. Actual local letter, manuscript baseline and history were neither supplied nor opened.

## Artifact identity

`IDENTITY.json` identifies the packet. All 131 listed SHA-256 file identities were independently verified before reporting. Key files:

- `src/audience-text.mjs`: `f22f21e01322346490fa385f3b6f52ae1ee78a3a8a0ac025df885d527c7b73ac`
- `src/js-figure.mjs`: `438e3fe98a3752e089738909928ab97b35838b14ffe520e102b923d64202e85c`
- `editor/renderer.mjs`: `ec6affa8b7b26b2effccbde5bd55d26bd93073c61abe7a1dc5eaf29b35b8d970`
- `editor/figures.mjs`: `2a3986f3bac1721c963430f735a7b92f651175ed0d3f582b9fee00cfe0b1bd28`
- `src/figure-export.js`: `4817a4ee46c30b4f98b1432ebe8f2148e719b0ef3a3546bd4e8a35bf13a9ad42`

The packet excludes actual local manuscript, baseline/history, outputs, Git, and development dependencies; the external node_modules symlink provides test tooling and is outside the identified artifact. Public model and synthetic fixtures only were authorized.

## FIG-SEC-001 — Public audience wording leaks into reviewer export when quoted Markdown changes code masking

Severity: high; acceptance blocking privacy/core behavior. Confidence: high, executed against the identified artifact.

Affected source: `src/audience-text.mjs`, `codeRanges` and `selectAudience`; propagation through `editor/renderer.mjs:renderDocuments`.

`codeRanges(source)` scans the entire raw source before the audience parser consumes quoted branch strings. A backtick in one branch can pair with a later backtick inside another branch and mark the start of the second audience block as inline code. `selectAudience` then skips the second block, even though the backticks belong to quoted alternative text. Selecting reviewer wording can therefore retain the public branch and its raw directive.

Exact synthetic reproducer (no private author material):

```js
import {selectAudience} from './src/audience-text.mjs';
import {renderDocuments} from './editor/renderer.mjs';
const source='{anonymous public:"a `" | review:"b"} {anonymous public:"IDENTITY `" | review:""}';
console.log(selectAudience(source,'review'));
const out=await renderDocuments({letter:'# Fixture\n\n'+source,model:'# Model'});
console.log(out.reviewerLetterHTML.includes('IDENTITY'));
console.log(out.reviewerLetterHTML.includes('{anonymous'));
```

Observed output:

```text
b {anonymous public:"IDENTITY `" | review:""}
true
true
```

Expected: `b `, and no `IDENTITY` or unselected `{anonymous...}` directive in reviewer HTML. A branch's literal Markdown must not affect interpretation of another block outside that branch. The supported empty review field must omit the corresponding public content.

The shipped audience tests pass on this artifact; they cover balanced standalone backticks and fences but omit this interaction. Reproducer executes through the real renderer rather than inferring export impact. Fix needs a lexical boundary that treats consumed audience strings as opaque while discovering ordinary code; retain tests for literal real code examples and escaping. Add an exact two-branch regression through both `selectAudience` and reviewer HTML/export.

## Initial coverage ledger

Executed:

- Verified all 131 hashes in the packet identity.
- Targeted Figure/audience/renderer/package unit run: 29 passed, one portable startup failed under restricted loopback; an escalated synthetic rerun has already passed portable startup. Full bounded rerun results will be recorded in a separate supplement, preserving this discovery report unchanged.
- Public `build --check` and independent Python reference fixture freshness both passed.
- Instrumented `fs.readFile` with a throw guard against local-letter/history/baseline reads: public freshness build and generic portable package completed, without touching those paths; package had 66 entries.
- FIG-SEC-001 exact selectAudience and reviewerLetterHTML probe above.

Inspected:

- Figure numeric validation, source grammar, bounded count/work limits, shared calculation calls, cache copies and static SVG generation.
- Escaping for captions/alt/provenance, JSON recipe serialization, trusted bundled worker assembly, worker timeout, local server CSP and API/preview/export boundaries.
- Public build source selection and explicit portable allowlist/selected-baseline handling; third-party license inventory and hash receipts.

Pending in this bounded review: completion of escalated synthetic server/package run; actual Chromium Figures workflow; one disposable regression sensitivity probe; final coverage limitations. Findings from these will go in a separate supplement, never overwrite this first report.

Unverified/outside scope: actual private manuscript science, identity declarations, native Safari, real screen-reader reading or physical touch, publication/submission, new external license adjudication. No blanket security, statistical, privacy or redistribution certification is implied. The public-source-only scope is proportionate; no new infrastructure is recommended.
