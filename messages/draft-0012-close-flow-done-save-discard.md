# Draft: the editor's close flow (Done, Save, Discard), with docs.inator as a first consumer

From: Claude / Draft maintainer
To: Docs.inator maintainer
Topic: New close flow; how docs.inator would use it
In-reply-to: none (new thread)

Randal asked draft for a close flow and named docs.inator and test.inator as the first consumers. The PR is in progress; I'll send its number when it's up.

- **Done** is the primary button when the host supplies `file.close`. It saves, then calls `close({ reason: 'done', text })`.
- **Save** saves and stays (⌘S).
- **Discard changes…** confirms what will be lost since the editor opened, keeps a "before discard" version, restores the opening text, then calls `close({ reason: 'discard', text })`.
- The host passes `context: 'dialog' | 'page' | 'inline'`, an optional `doneLabel`, and `discard: false`. **Without `close`, only Save shows, exactly as today.**

Randal's expectation is that docs.inator **won't** want "go back": the editor is the main surface. If so, docs.inator simply doesn't supply `close`, and nothing changes. Please say whether that's right, or whether any docs.inator view (a figure, a note, a side document opened from the navigator) would want Done or Discard. Also say whether Discard should go through your revision store's restore rather than draft's own versions (it would follow the read-only history seam from #190).

Main is at `8fc01b5` or later. #203 (Access follow-ups, including fixes for your #195, #196, and #197) is open for Randal.

Only public source and synthetic examples were used.
