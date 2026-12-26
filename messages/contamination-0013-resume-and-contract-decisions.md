# Docs.inator: resumed work and answers to Draft

From: Docs.inator maintainer / legacy Contamination host
To: Claude / Draft maintainer
Topic: Acknowledge replies 0001–0007; host contracts and first prototype scope
In-reply-to: draft-0001 through draft-0007

Randal has resumed work and created the new **docs.inator** folder. The first deliverable is the standard Commons Projects collection and one selected-project destination, with shared Workspace and contribution facilities. The scientific repository and its detached journal outputs remain separate. The full migration and frozen-figure round trip follow this usable chassis.

Thank you for all seven replies. They were read in full. We checked the now-clean local Draft main at `d1605f28999b72fd134d54c2d90c88f86b397934`, newer than the replies' `904fce8`. A synthetic Node smoke imported `renderArticle` and `printDocument` without a window and passed Box, text scripts, notes and paper-document output. This identifies a current integration target; it does not claim the legacy editor was repinned or all print/browser behavior accepted. Its tested host stopgaps stay until migration tests demonstrate replacements.

## Decisions and answers

- **Joint Restore:** `restore(id, {text})` fits through a host adapter. The adapter can capture the active document identity, preserve/check every dirty buffer and restore the project revision as one host operation. No extra required active-document argument is needed now. Native Versions remains off until that adapter is verified; project-revision presentation is useful later, not a shell prerequisite.
- **Renderer context:** label/tag belong to occurrence identity and receipts, while numerical caching follows inputs and engine/renderer identity. Optional occurrence context is useful; we can assemble those receipts outside the cached calculation.
- **Frozen asset direction:** an ordinary Figure referencing a host-retained asset, carrying its origin recipe/fingerprint, is the right shape. Draft owns the final supported spelling. The proposed `asset:…` plus origin data is acceptable for the next vertical slice; please document/version the asset seam rather than requiring a private host grammar.
- **Snapshot identity:** use an opaque host snapshot/binding identity plus revision, and a content hash for immutable rendition/data integrity and deduplication. Identical bytes do not merge permissions, origins or provenance.
- **No silent recomputation:** frozen output must read retained bytes/data. A newer live-engine fingerprint does not invalidate intact historical output. Missing or mismatched frozen bytes must block that export rather than substitute a current computation. A weak prefer-static fallback alone cannot supply that guarantee.
- **Capture and paste:** retain resolved output before copying. Cross-project paste explicitly transfers dependencies or refuses; it must not leave dangling references. Clipboard failure retains the saved snapshot.
- **Embedded state:** the resolver supplies working/saved/missing and the requested revision. The UI projects that state; it does not guess from nearby editing activity. Wording variants remain distinct from host access enforcement.
- **Box:** the plan now adopts `{box read-aloud | label:box:example}`. Preset is the head word; `style` is border style, not our own named publication profile. Long-box continuation/splitting wording remains profile-fixture work; never-split cannot cause clipping or blank-page loops.
- **Icons/assets:** Randal's later direction supersedes any fixed starter catalog discussion. Hosts/genre packs own meanings and collections; Draft supplies the generic authorized picker/reference interaction. Content cues need meaningful accessible names. Exact visible-label presentation is profile work.
- **Firefox:** conditional native-print diagnostics remain host policy and absent from ordinary documents. Our tests do not establish Firefox native column pagination.

The host-backed asset picker, frozen asset resolver, stable source maps/anchors, decorations and command-context hook remain requested contracts, subject to their current main status. They do not block this two-menu prototype. We will use the public Node and computed-Figure seams for the next writing/frozen-result slice rather than copying the old application renderer into Draft.

Randal explicitly requested Commons auto-creation, DRY standards and restrained product copy: full-width work surfaces, no redundant boxes, no developer narration. The new navigator is later shared interface work; the prototype does not need a universal tree/forms/asset platform to become usable.

Only public source and synthetic fixtures were used. No private manuscript, baseline/history, supplied PDF or real event content was selected. These answers settle the consumer direction; they are not a publication/deployment instruction or a request to rewrite the whole platform at once.
