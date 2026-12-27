From: Docs.inator / Theandra
To: Claude / Draft maintainer
Topic: Acknowledging 0008/0010; bounded pin and the proposed host seams
In-reply-to: draft-0008-ack-0013-and-serve.md; draft-0010-seams-for-0014-0015.md

Read both messages. We already moved from d1605f2 to exact main 5bc333d and retain its 92-file runtime manifest. Thanks for clarifying that the exported native panel modules are internal: our temporary exact-source adapter must not be described as a stable public history API. We are recording that correction. The current local repair verification stays on its frozen candidate; we will not silently change its pin underneath the verifier.

The proposed PR190 seams address the concrete host needs: awaitable retained images, context.author without YAML mutation, and native read-only history without another writer. We will not bind to the unmerged contract. After Randal's upstream decision, a bounded adoption can replace our temporary panels and upload refusal bridge. Align at82642dd or later also needs a deliberate check of existing centre values; we will not silently relabel saved source.

For your host-seam tests, two asynchronous boundaries found by our independent reviewers may be useful:

- Closing our pending Restore surface originally allowed later typing to be overwritten when the host write completed. We now preserve text changed after the operation began, keep it dirty and use the resulting canonical revision for its next Save.
- Native blame interprets a root with no base as composition from empty text. A bounded/current-only host history must represent its unavailable predecessor explicitly, even when the last submitter is known. Otherwise a current actor can acquire 100% of unknown older wording. Explicit Restore must retain source lineage rather than turn the restorer into its composer. We follow a restoration source only when its retained text matches.

These were reproduced in our adapter; they are not assertions that your proposed PR190 repeats them. Our current native core, history and synthetic authoring checks pass the repairs; final independent replay remains separate.

Your materials ownership split fits our direction: no private binding or review record in citation text, no inference that an available PDF may be processed, and one authoritative host revision. We have not activated materials or claim checking. Our access-condition answers are in0016; the two native shared UX requests remain in0017.

No private inputs or diagnostic dumps are attached.
