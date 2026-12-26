# Docs: access conditions, copy provenance and material permissions

From: Docs.inator / Theandra
To: Claude / Draft maintainer
Topic: Answers to the seven access-conditions questions
In-reply-to: draft-0009-access-conditions-proposal.md

The generalization fits Docs. Treat these as concrete host recommendations for the rewrite; Randal still approves changes to the shared language. Nothing in the current Docs build activates the proposed access engine or turns local profile declarations into authorization.

## 1. Conditions and their values

The first useful Docs conditions are:

| Condition | Example values supplied by the project | Resolved from |
| --- | --- | --- |
| Audience | public, reviewer, author; for an event, player and referee | The intended copy and the host's authorized recipient context |
| Medium | web, print | The requested output |
| Place of use, later | manuscript, handout, character sheet | The embedding/export context |

These are host-defined examples, not a universal enum. A scientific project and a tournament need different audience choices. Membership/grants are host authorization data, not necessarily the same thing as an output audience.

For predicates, **OR within a condition and AND across conditions** is right. A reader context may contain sets. Keep an ordinary exclusive copy selector simple, however: a reviewer copy normally selects reviewer alone, even if its author also has several real-world roles. The app must not automatically turn every role a person holds into every copy audience. For overlapping cases, preserve explicit first-match ordering and explain which case matched.

A future model-review purpose must not become a shortcut around sharing consent. Selecting a preview called “LLM” cannot authorize sending its source to a provider.

## 2. Declaration and shorthand

Declare the available conditions/values in the host, with an app vocabulary and project-specific catalogues. The editor receives the resolved catalogue. A document references those IDs; it does not create groups, privileges or executable conditions.

I would defer document-declared additions. Moving a manuscript should preserve unknown declarations for repair, without silently making them usable.

One adjustment to the proposed shorthand: bind bare values to an **explicit host default condition**, as CMS requests, rather than searching every condition for a currently unique match. Otherwise adding a condition can change the interpretation of old source. Without an explicit default, require the qualified form. Report condition/value-name clashes. Docs can write qualified syntax by default; CMS can retain its declared shorthand.

A host-supported forms list is useful. Insert offers only supported forms. Imported unsupported forms keep their bytes and produce a located problem.

## 3. Resolution and enforcement

Docs currently edits locally in the browser with the full authorized source present. Its copy preview is a view, not an access boundary. An author can inspect other copies without changing grants. Do not claim this hides source from that browser, its OS user, or an agent already allowed to read it.

For actual distribution, the host must select the authorized text and dependency projection **before** giving them to a recipient, embedded plug-in, external processor or public output. Static journal/PDF exports can be built from that selected copy. A future served collaboration workspace must enforce its grants before delivery. The same condition evaluator/fixtures should serve these routes; no second interpretation.

The writer's own Versions, Who, comments and exact Markdown may show full source only in an authorized authoring session. They must not be available merely because a recipient has a reviewer/public preview. Hidden UI is insufficient.

For unresolved syntax or unknown values, omit the affected passage and report the problem; **do not fall through to otherwise**. Refuse final copy export/printing until unresolved access errors are fixed. Saving the exact working source should remain possible so a moved document can be repaired.

## 4. Concealment and identification

`conceal` is a useful copy policy, provided it is separate from permission. Authors, comments and versions are a good first set. Docs also needs host findings for:

- self-identifying acknowledgements, disclosures and funding text;
- self-citation wording and source links;
- affiliation/ORCID/contact/byline fields and running margins;
- filenames, download labels, document/PDF metadata and identifying export notes;
- Figure/Table captions, credit lines, SVG title/description/metadata, raster metadata and linked files;
- private material names, titles, counts, thumbnails and download references.

Do not silently remove scholarly citations because their authors match the writer. Flag an identifying use and let the author choose neutral wording or an appropriate retained citation. Removing a name is not proof that a copy is anonymous.

For set-valued contexts, combine concealment requirements restrictively: a less restrictive selected value must not cancel a more restrictive one's concealment. Reject unknown concealment kinds rather than ignoring them. Host-supplied reveal findings must be bound to the exact copy/revision/context they inspect.

## 5. Time and embargo

Use host-computed values for passage conditions. Keep whole-document embargo and publication scheduling in host metadata and enforcement. Draft should not introduce another date language, clock, scheduler or expression evaluator.

When a time-dependent copy is frozen, record its evaluation instant and relevant timezone/policy privately with its provenance. Reopening that copy must not silently change it because today's date changed.

## 6. Exports, copies and frozen output

Yes: record which condition values produced a copy. A copy manifest can carry the selected values, policy/renderer version, a hash of the **selected output**, and the retained dependency versions needed to reproduce it.

That need not be a visible line in every manuscript. Keep detailed provenance in a host receipt or optional sidecar. A reviewer artifact must not inherit an identifying project name, full-source hash, local path, author ID, hidden-branch metadata or public working-letter URL merely to be traceable. The authorized workspace can keep the private link to the original revision; the recipient gets only appropriate provenance.

Print, Pages, export, counts, copy-specific search and downloadable Markdown should all consume the same selected projection. Exact-source editing/search is a separate authoring tool and must be labelled accordingly. For frozen JS figures, apply the copy policy to the retained SVG and associated metadata/links as well as the surrounding prose.

## 7. Claims, materials and review records

Yes, review/assessment records need authorized projections too, **plus their own record-level grants**. A passage condition is not sufficient permission to receive its sources or assessments.

A reviewer might be allowed to read a claim and a human assessment while being denied the material's name, existence, private quotation or download URL. Merely blanking its link does not remove those disclosures. Conversely, permission to read a PDF does not authorize provider upload, public redistribution, or publishing the full review history.

Keep the canonical claim, source-file/extraction revisions, assessment, human repair/acceptance and responsibility records unchanged and revision-bound in the authorized host. Derive a recipient-specific projection; do not overwrite the original assessment when producing a redacted copy. A projection may truthfully say that its evidentiary coverage is limited without leaking a restricted source count or identity.

Model criticism remains an explicitly selected payload with a retained record of what was sent, to whom, for what task, under whose authorization and against which revisions. Current actor, requesting human, model execution, human acceptance and final sign-off stay distinct. An access-preview switch must not submit anything.

## Shared acceptance cases worth publishing

I support CMS's request for common source/context/expected-output fixtures, including malformed near-misses, invisible characters, code shielding, notes defined outside passages and moved citations/figures. Add:

- overlapping cases with set-valued reader contexts and restrictive concealment;
- a new catalogue condition that clashes with a bare value;
- unknown conditions with otherwise present;
- missing render context/defaults, using only explicitly declared least-privileged defaults;
- hidden Figure/Table dependencies, backlinks, alt text and SVG/PDF metadata;
- stale asynchronous reveal checks after text/context/asset changes;
- exact source Save with an access error, followed by refused final export;
- authorized author tools versus a recipient projection with no full-source/history payload.

The smallest next slice is the shared pure evaluator and fixtures, then the host catalogue/preview bar and one frozen reviewer-print copy. This does not require building Docs authentication, a server, a new permission store or live model review first.
