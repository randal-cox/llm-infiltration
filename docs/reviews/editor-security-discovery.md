# Editor security, privacy and backend discovery review

Date: 2026-12-03. Reviewer: fresh-context child agent `editor_security_review`.

This is the first discovery report, written before builder adjudication or other critic reports were read. No implementation source was edited. All executed text was public or synthetic. The actual manuscript, workspace history, and other project checkouts were not read.

## Artifact identity

Frozen snapshot ID: `contamination-editor-review-1`.

`IDENTITY.json` SHA-256: `87063158cfe83cd6688f2b150021a64ba85622d086af2540e13a61d5d6c0af9e`.
All 78 listed file hashes matched. Its scope states: “Public fixtures and code only. Local manuscript/history and node_modules excluded.” Review used the frozen implementation, not mutable editor files in the development checkout.

Key hashes:

- `editor/server.mjs`: `9b6db7812a10dff1f1713e5e1e4bc236e901ccd198353584606502797a8a17de`
- `editor/store.mjs`: `2e2f84f247c19984e4efb4fcbc32c3df47a6111adb92a3ca1f40990b5da99e6b`
- `editor/renderer.mjs`: `9f94fe1afde3ed7ca4ff58b4b54dcc66c0b6823d190a1cc69d965c5aefeacc53`
- `test/editor-server.test.mjs`: `b108fe024e6ebcb19319e139d08b10f30f4216ff00706e2ff6a9be2424f2fbea`

## Findings

### SEC-01 — malformed reviewer omission regions leak marked material

Severity: high; acceptance blocker for the reviewer-export claim. Confidence: confirmed execution.

Location: `editor/renderer.mjs:12–15`.

`reviewerSource` compares only the number of start/end markers. Equal-count reversed or nested markers are accepted, and the regular-expression deletion leaves identifying material in the reviewer artifact.

Reproduction with the real renderer (synthetic data only):

```js
const reversed = '<!-- reviewer:omit:end -->PRIVATE_FIXTURE<!-- reviewer:omit:start -->';
const nested = '<!-- reviewer:omit:start -->outer<!-- reviewer:omit:start -->inside<!-- reviewer:omit:end -->PRIVATE_FIXTURE<!-- reviewer:omit:end -->';
for (const model of [reversed, nested]) {
  const output = await renderDocuments({letter: '# Public fixture', model: '# Model\n\n' + model});
  console.log(output.reviewerHTML.includes('PRIVATE_FIXTURE')); // true for both
}
```

A correctly ordered nonnested region removed the same fixture. Known author-name scanning does not catch arbitrary new identifiers. Expected: reject structurally invalid regions before any reviewer export, or parse balanced regions with an explicit nesting policy. Add real-renderer regression cases; equal counts are insufficient.

### SEC-02 — racing stale-lock recovery can produce two workspace owners

Severity: moderate; acceptance blocker for the claimed exclusive-writer guarantee. Confidence: confirmed under a controlled scheduling interleaving.

Location: `editor/store.mjs:56–59`.

Both processes can read the same dead lock. The first removes it and acquires a new live lock; the second then executes its previously decided `unlink(lockPath)` and removes that live lock, after which it also acquires the workspace. There is no revalidation of the lock instance or atomic comparison/removal.

Executed against the original store with a disposable initialized workspace and stale lock `{pid:99999999,instance:'dead-fixture'}`. A temporary wrapper around the shared Node `fs/promises.unlink` delayed only the two stale-lock removals: it waited until both callers reached the removal, then delayed the second removal 120ms. Both `openStore` promises fulfilled. The source was unchanged. This is a scheduling probe, not evidence that every simultaneous start reproduces the race.

Expected: at most one caller becomes an owner. Immutable history-file creation and optimistic revision checks reduce subsequent overwrite risk, so this report does not claim demonstrated document loss. A stale-lock reclamation strategy must preserve exclusive ownership; a fail-closed/manual recovery path would also be proportionate for this small local editor.

### SEC-03 — backend tests cannot detect removal of production Markdown escaping

Severity: moderate test gap. Confidence: confirmed mutation survival.

Locations: `test/editor-server.test.mjs:21–30` and `editor/renderer.mjs:38`.

Every backend server fixture injects a fake renderer. Replacing `compileMarkdown(esc(masked),` with `compileMarkdown(masked,` in a disposable copy left all 11 backend tests passing. The mutated production `renderDocuments` emitted the literal `<script>window.SECURITY_PROBE=1</script>` in letter HTML. The production renderer is currently escaping this input correctly; this finding concerns regression detection, not a present injection exploit.

Expected: meaningful production-renderer tests covering raw HTML, event handlers, protocol/entity variants, external images, omission structures, and artifact omission. The browser test was inspected but not fully rerun here; its public happy-path fixture does not contain a raw-HTML injection assertion.

## Executed evidence

- All 78 snapshot identity hashes matched.
- `node --test test/editor-server.test.mjs`: 11 passed, 0 failed after loopback permission. Initial sandbox-only run passed five nonnetwork tests and failed six only because listening was denied (`EPERM`); it was not counted as a product defect.
- Real renderer: raw `<img onerror>`/`<script>` escaped; JavaScript and entity-obfuscated JavaScript Markdown links rejected; remote images rejected; explicit HTTPS link rendered; KaTeX's untrusted JavaScript href did not create a live anchor.
- Real renderer: good reviewer region removed; reversed and nested equal-count regions leaked synthetic fixture (SEC-01).
- Real loopback server: API state/history/version/source-export reads without token rejected; preview token could not authorize API, API token could not authorize preview; workspace/history/source paths returned 404; valid omission absent from exported reviewer HTML.
- Installed local Google Chrome via Playwright: synthetic raw script did not execute; parent access to opaque preview document threw `SecurityError`; preview `fetch` to the same owned server was blocked by CSP before the request reached the server. No outside service was attacked or contacted by these probes.
- All 16 bundled Draft-editor manifest entries matched their local SHA-256 values; MIT license text present. Public upstream availability/source equality was not independently fetched in this review.
- Controlled stale-lock scheduling reproduced two owners (SEC-02).

## Disposable mutation results

| Mutation | Suite | Result |
|---|---|---|
| Disable stale base-revision rejection | 11 backend tests | Detected: external-edit overwrite and concurrent-save tests failed (9 pass, 2 fail) |
| Disable write Origin rejection | 11 backend tests | Detected: origin/security test failed (10 pass, 1 fail) |
| Remove production raw-Markdown HTML escaping | 11 backend tests | Survived: 11 pass; real renderer then emitted the injected script (SEC-03) |

Disposable copies and probe workspaces were outside the frozen packet. They contained only synthetic/public fixtures. The original packet was not edited.

## Coverage and limits

Covered compatible policy roles: security/privacy; backend concurrency/recovery inspection and targeted execution; test sensitivity; narrow licensing/provenance inspection. AGENTS and review policy were read. This report does not replace statistical, visual/accessibility, reader-copy, or independent repair-verifier roles.

Inspected: exact loopback Host/origin guards, per-session constant-time tokens, readonly preview capability, frame sandbox/CSP, private source-path allowlist, immutable snapshot ordering, external Markdown recovery, restore-as-new-version, current-version/stale-render export guards, ZIP source omission, optional local PDF path, dependency manifests/license retention.

Unverified/outside scope: full three-engine browser suite, actual screen reader/touch, power-loss durability, full malicious same-OS-user resistance, hostile filesystem races beyond the controlled lock recovery, direct PDF rendering in this review, independent upstream license/legal analysis, eventual anonymization of unknown future names and prose. Author review remains necessary for reviewer exports. Browser recovery drafts are retained in the browser profile until saved/discarded, and local workspace files are unencrypted; this tool is not an isolation boundary against an OS user or an agent already permitted to read that storage.

All findings remain raw discovery findings pending builder adjudication and separately identified repair verification. No release/publication approval is supplied.
