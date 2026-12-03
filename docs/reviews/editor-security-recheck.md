# Local writing desk: independent security repair verification

Date: December 3, 2026. Frozen packet: `contamination-editor-review-2`. Identity-file SHA-256: `f4a74f0f39a84362616666c8edf5fac6c31cde134e1c92a6e53102c925acd42a`; all **122 file hashes matched**. Its development-dependency symlink is outside that identity and was not required for the executed Node-only tests.

This report verifies SEC-01–03 from [the preserved discovery report](editor-security-discovery.md), plus the requested shutdown, capability and portable-runtime boundaries. No implementation was edited. Only packet code and public/synthetic fixtures were read or executed. No ignored local manuscript or editorial history was read. Raw observations and original execution logs were preserved before this report in ignored private review storage; they are not part of the distributable evidence.

## Disposition

**No remaining blocker found within this repair-verification scope.** SEC-01, SEC-02 and SEC-03 are closed on the following evidence; this does not supply author, release or submission approval.

| Finding | Repair verification |
|---|---|
| **SEC-01: omission marker ordering leaked marked text** | `editor/renderer.mjs:12–25` now parses an explicitly nonnested sequence, rejecting an end outside a region, a start inside one, an unfinished region and malformed marker residue. Both public and reviewer generation pass through this validation. Independent calls to the real `renderDocuments` rejected reversed, nested, incomplete and malformed cases. A properly paired synthetic region remained in the public simulator and was absent from the compiled reviewer artifact. |
| **SEC-02: two stale-lock recoverers could remove a new owner's lock** | `editor/store.mjs:59–71` takes an exclusive recovery claim for the observed instance, rereads and checks instance/PID/liveness before removal, then acquires ownership. The controlled delayed-removal regression test passes: the second caller returns 409 without reaching a second stale-lock unlink. The interrupted-recovery test fails closed and preserves the stale lock. Independently, five rounds of 16 concurrent callers each produced exactly one owner, with every other caller returning 409. This is bounded interleaving and contention evidence, not a proof against a hostile filesystem owner. |
| **SEC-03: tests survived removal of production escaping** | Five production-renderer tests now execute the actual Markdown/math/citation/build path, including raw HTML, active URL variants, external images and malformed reviewer regions. All pass. In disposable copies, removing `esc(masked)` killed the raw-HTML regression test; reverting omission handling to equal-count/regex logic killed both the direct parser test and the compiled-artifact test. The frozen packet was not mutated. |

## Executed checks and fault sensitivity

`node --test test/editor-renderer.test.mjs test/editor-server.test.mjs test/editor-package.test.mjs` passed **22/22** with permitted loopback access: 5 production-renderer, 15 backend and 2 portable-package tests. The initial sandbox run passed 14 and failed 8 at the denied listener/portable startup; those failures remain recorded as environment restrictions, not product failures or overwritten successes.

| Disposable mutation | Observed result |
|---|---|
| Remove production raw-Markdown escaping | Renderer suite: **4 pass, 1 fail**. The raw-HTML test fails because the unescaped outside image is rejected. This demonstrates regression detection; it is not a script-only mutation assertion. A separate inert-markup probe confirmed that the original renderer emits escaped text rather than a live element. |
| Replace ordered omission parser with count-only/regex deletion | Renderer suite: **3 pass, 2 fail**. Direct malformed-region validation and real compiled-reviewer rejection assertions both fail. |

The shutdown tests execute the production server with a partially delivered accepted JSON save: close begins while the body is incomplete, workspace ownership remains held, the rest of the body arrives, the client receives HTTP 200/revision 2, close finishes, and reopening recovers the saved documents. Close is idempotent. The store separately drains already accepted writes and rejects later writes with 503. These observations cover orderly shutdown, not power loss or indefinite hostile clients.

## Readonly preview and portable package

An additional independent probe used the actual **63-file starter ZIP**, extracted through a ZIP reader into a new temporary directory. There was no `node_modules` directory, no npm installation and no package dependency resolution supplied by `NODE_PATH`. Running the extracted production server with Node succeeded; its real renderer prepared the initial documents, a synthetic save advanced to revision 2, all three HTML export kinds returned 200, and the extracted workspace Markdown contained the saved text.

Within that extracted runtime:

- The preview token returned **403** for state, history, version and Markdown-export API reads, and for a save attempt.
- The API token returned **403** on the preview route.
- The preview token could read its preview (**200**) but could not POST to that route (**405**). The preview response retained `connect-src 'none'`.

`tools/package-editor.mjs` uses named runtime paths plus the pinned dependency manifest, not a recursive checkout/workspace copy. The starter uses public seeds; current documents require the explicit current-document action. Package tests verify generic defaults, supplied synthetic document selection, dependency hashes and exclusion of source history, PDF and development dependencies. The actual extracted archive contained neither history nor `node_modules`. No current private-document package was built or read by this reviewer.

Public/check builds select the public seed letter instead of the ignored local letter. The public model source remains an intentionally tracked input. This review did not run a local manuscript build or invoke the current-document CLI against the author's workspace.

## Limits retained

The tool and package instructions correctly describe a local workflow, not isolation from an agent or OS user already permitted to read its storage. Different folders, ignore rules, loopback capabilities and an unsigned package inventory do not create that isolation. Files/browser recovery remain unencrypted. The public repository may contain earlier public drafts in history; this verification does not erase or re-audit that history.

This bounded pass does not repeat unchanged scientific/UI evidence or certify full browser, screen-reader, touch, PDF-engine, power-loss, upstream provenance or adversarial same-user filesystem behavior. Unknown future identifiers/prose still require author review before reviewer exports. The tested portable editor stage is usable on the stated evidence; broader product work or paper.inator planning need not be prerequisites for closing these repairs.
