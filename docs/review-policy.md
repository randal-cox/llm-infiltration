# Independent review policy

Adapted December 3, 2026 from Commons' `docs/standards/adversarial-development.md`, `agent-context-and-verification.md`, and the responsive-layout adversary in `page-layout.md`. These were inspected in the Commons checkout at Randal's request. This repository adopts their review discipline, not their runtime or component contracts.

## A bounded review cycle

1. Finish a coherent first implementation. Identify it by commit or a complete read-only snapshot plus file hashes. Include source, build tools, tests, fixtures, generated pages, and relevant contracts; explicitly record any omitted path.
2. Give fresh-context critics the original requirement, artifact identity, authoritative source paths, run instructions, authorized data, and a read-only scope. Withhold builder defenses, suspected defects, and other critics' conclusions until the first raw report is preserved.
3. Collect evidence-backed findings and a coverage ledger. Each report states what was executed, inspected, unverified, blocked, or outside scope. No findings is not blanket acceptance.
4. Freeze and preserve the discovery reports. The builder adjudicates findings and performs a separately identified remediation batch. Randal has authorized ordinary fixes and retests within this goal; critics do not silently repair what they judge.
5. Recheck affected behavior against the repaired identity. An independent verifier resolves disputed findings and replays important repairs. Reuse unaffected accepted evidence. Preserve prior failures; do not rewrite them into successes.

## Roles and obligations

| Role | Obligations |
|---|---|
| Contract archaeologist | User scope, filenames, standalone delivery, no simulator-to-letter links, authoring reuse, truthful claims |
| Statistical adversary | Mixture algebra, test definition, direction, attrition, boundary cases, uncertainty, independent numerical references |
| Functional breaker | Execute controls, transitions, cancellation, defaults, malformed settings, exports/replay, offline and hosted use |
| Visual/accessibility critic | Operate actual pages at 390, 768, 1280, and 2560px; check growth, overflow, keyboard/focus, charts and disclosures |
| Test critic | Seed bounded defects in disposable copies and check that suitable tests fail; assess gaps rather than test count |
| Security/privacy critic | Numeric input boundary, safe export serialization, no unintended network/data flow, dependency provenance |
| Commercial/licensing critic | Project and third-party licenses, author/citation metadata, accessibility and distribution claims; no invented certification |
| Reader-copy/coherence critic | Whole-interface copy including hovers/disclosures; manuscript non-sequiturs, inference overreach, citation-to-claim fit |
| Independent verifier | Replay important or disputed repairs without implementing them |

A critic may cover compatible roles, but the report must name each covered obligation. Statistical implementation and user-interface review must not be replaced by a generic code review. If a role is missing, record it as uncovered rather than implying acceptance. All relevant roles are required before a substantial deliverable closes.

## Findings and acceptance

Use stable finding IDs, severity, confidence, artifact identity, source/runtime evidence, preconditions/actions, observed versus expected behavior, and affected scope. Keep raw reports in `docs/reviews/`; use one current `docs/status.md` for adjudication and acceptance. A rejected suspicion needs a reason; “not reproduced” is not “false.” Test-created screenshots and downloads belong in ignored `test-results/` unless a small, reviewed artifact is deliberately retained.

Critical correctness, privacy, broken core interaction, and misleading scientific claims block acceptance. Lower-priority deferrals need a named owner, reason, and stated impact. Acceptance must distinguish implemented, verified, integrated, hosted, released, and submitted. Same-chat subagents are independently sampled, not fully institutionally independent. Before journal submission, authors must review scientific claims and obtain appropriate external or coauthor review; automated adversaries cannot supply author approval.

Every ~90 minutes of active goal work, and before a substantial prerequisite, check usable outputs, remaining work, scope growth, and the shortest proportionate route. After two checkpoints without a usable result or a material scope overrun, seek a fresh bounded review that may recommend narrowing or stopping. Tool stalls are recorded separately from progress.

## Executable gates and remaining manual evidence

Substantial interface changes must retain the three-engine UI/export/offline checks, same-row equation geometry, axe WCAG A/AA and best-practice scans without silent rule exclusions, keyboard focus/scroll/dismissal checks, and supported trusted touch profiles. Keep incomplete automated results visible. Core coverage gates are 95% lines, 95% functions and 90% branches, scoped only to the measured numerical/range modules; report changes in denominator and runtime. A high percentage does not replace independent statistical references or deliberate-fault evidence.

Native Safari, actual screen-reader reading and physical touch claims require a named application/device, tested artifact, task and observed result. An enabled screen-reader preference or emulated device cannot close a reading/hardware task. Preserve the open checklist in manual-acceptance.md until those sessions occur. Preview deployment may retain explicit coverage limits; accepting Initial Exploration must assess those open tasks alongside author review.

An explicitly selected static coauthor preview is separate from releasing the local editor. The optional Pages `static_preview` path retains core numerical/reference/build/coverage gates, the static browser, equation and accessibility workflows in all three engines, and trusted touch checks. It publishes only the already selected HTML snapshot and standalone simulator. Local-editor save, comparison and native-PDF tests remain in normal CI and the default full Pages path; their failures are not represented as passes or as acceptance of the editor release. This bounded preview path was introduced at the author's request to prioritize the coauthor's readable HTML letter while a native PDF-export failure is investigated.
