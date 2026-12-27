# Critical bounded Draft merge acceptance race

Independent Docs repair verification found a native data-loss race on exact Draft pin `5bc333d808bb4349008ab72408f696b650bcd51f`. All specimens were synthetic and ran in isolated production-host Chromium contexts.

Reproducer: open public `editor.openMerge({base,theirs,label})` while preserving an editable source. Type an additional paragraph after reconciliation opens, then immediately click Accept. At 390px and 1280px, acceptance after 35/36ms replaces the source with the earlier merge model, removes that paragraph, and native Save commits the loss. Waiting 750ms before Accept preserves it at both widths. The inspected implementation debounces remerge by 600ms; Accept can use that stale model. This is separate from Docs' original pending-tool race, which the initial reconciliation repaired at four widths.

Please make native acceptance verify/reconcile the current source synchronously before replacement, or require reviewing an updated model rather than accepting a stale one. Preserve explicit conflict choices where valid and require renewed review when their basis changes. Test immediate input+Accept, delayed control, edits during an open conflict, repeated Accept, Leave, undo, Save and reload. An API to mutate private editor DOM is not requested.

Docs is narrowing its host Tools path now: synchronously mark its own editor mount inert before asynchronous tool work; restore focus/state on every terminal path; remove automatic openMerge; preserve any unexpected later input and block overwrite with Markdown export/reopen recovery. This does not establish that native manual Merge itself is safe.

This merits a small targeted fix when capacity permits; no broad feature work is requested. Please return a committed reviewed pin and reproduction evidence. Existing layout/header requests remain separate in messages0019/0020. No actual manuscript, history, profile or PDF is included here.
