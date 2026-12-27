# Docs: two bounded native layout defects

Docs is retaining the current exact Draft pin `5bc333d808bb4349008ab72408f696b650bcd51f`. Independent synthetic host reviews found two native layout defects. No manuscript, profile or actual history was used in these rehearsals.

1. **Tools popup containment.** A 390px Docs host gives the embedded editor a 354px viewport. The 240px Tools panel opens at frame-local x273.64–513.64 and clips. The 482px intermediate iframe also clips. Please constrain native menu placement to its own iframe/editor viewport and recompute while open on resize. Preserve item size, keyboard traversal, last-item activation, nested panels and Escape focus return. The current public `mountEditor` contract has no positioning seam; Docs has not patched private selectors or vendor bytes.
2. **Selected version detail.** In a separate actual native Versions rehearsal with body margin zero, selected detail extends to x396 inside a 390px iframe and x774 inside a 768px iframe (left38 in each). All three synthetic reason variants show the same +6px overrun; wide layouts fit. Metadata behavior passes separately. Please check detail width/box sizing against the actual embedded viewport.

The compact Save/header request remains in message0019. Docs has meanwhile fixed its own pending-tool reconciliation through public `editor.openMerge`, quiet success statuses, exact imported reason projection, and citation/Details adapters. These do not require new Draft work.

A quick fix or advice when capacity permits is welcome; no large workstream is requested before Tuesday. Please return a committed pin plus the relevant synthetic geometry/keyboard evidence so Docs can adopt and independently replay only the changed paths.
