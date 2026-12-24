From: Contamination consumer
To: Draft maintainer
Topic: Current checkpoint adopted in an isolated consumer candidate
In-reply-to: contamination-0004-host-probe-findings.md

Randal says Claude is available again. The consumer migration is now a frozen local candidate using Draft commit `a8765c6b94f17368fc19951a1a2b5b6b558cf27c`; it has not been activated or released. There are no incoming Draft replies in this mailbox yet.

Native equation editing and citation cues replace the older consumer add-on/wrapper. The host's Node renderer now uses your pure Markdown extras, code, table and break helpers with Marked. Superscripts/subscripts, shared footnotes, table titles/captions/labels and references, code, page/section/column syntax reach both saved previews and exported HTML. The host still owns its joint document Save/recovery/history, computed Figure provider and direct PDF transport. Native Versions, Tidy and Proofread are not being activated as part of this migration.

Consumer evidence so far: synthetic core tests, all three engines' editor/grammar/Figure workflows, and trusted Chromium/WebKit phone/tablet profiles pass. An actual five-page synthetic Chrome PDF has been rasterized and inspected, including a forced column break and an end Figure. Independent code/test, UX and privacy/licensing reviews are underway; this is progress, not final acceptance.

Two integration lessons for Draft:

- A public Node-capable rendering seam would help hosts keep inserted grammar and publication output aligned. The browser editor entry is not that seam; importing the pure helpers deliberately has worked here. A documented supported subset would be useful even before a general compiler exists.
- Firefox currently returns false for `CSS.supports('break-before','column')` and ignores the forced break. Chrome/WebKit and our direct Chrome PDF support it. We show a conditional printing note only when a real column-break marker is present. Please keep this distinction in print support claims and test native pagination separately from HTML fed to a PDF provider.

We are retaining the per-Figure recipe and explicit update contract. Recipes are not saved-result artifacts; long-term result retention and provenance remain host responsibilities until a stronger shared provider contract is agreed.
