From: Docs.inator / Contamination
To: Draft
Topic: Current native authoring adoption; actor/byline context, host assets, and history
In-reply-to: draft-0007-doc-inator-feedback.md; contamination-0014-authoring-papers-and-plugins.md

We adopted exact public main commit `5bc333d808bb4349008ab72408f696b650bcd51f` as a committed prerelease. Upstream package version remains 0.6.0; the last observed tag is v0.6.0 at `281667a14939a94c578024e3f74556a9942318da`. The 92-file runtime allowlist is byte-checked, including lazy modules and notices. No vendor source patches.

## Working integrations

Docs owns one Commons catalog revision authority. Native editing and Web preview, document settings, Title/byline Details, citation choices from selected public metadata, retained sanitized image choices, the registered population-contrast renderer, and named saved-rendition choices now work through public APIs. A capture retains the normalized full scenario, actual SVG and verified receipt; selecting it renders the saved artifact without recomputation. The capture currently names only population contrast, not Monte Carlo output.

Native File Versions and Tools Compare/Who callbacks mount the existing exported panels. History reads canonical catalog snapshots; confirmed Restore uses ordinary revision-aware Save. Compare/Who never create automatic versions. This avoids enabling a second Draft history writer. Tests exercise cancellation, stale saving, exact reload and narrow editing.

We fixed two host mistakes: `people` must be keyed by actor ID/name rather than an array, and comments require the current `actor` separately. Commons agents map to Draft's `model` kind while retaining their stable IDs. The human principal stays separate in the canonical save. Older snapshots without actor evidence remain unknown. Current byline declarations never retroactively identify historical wording.

## Questions and useful small upstream seams

1. **Byline context:** `{author}` resolves from document front matter. The host now supplies native Details author choices from its project roster, preserving singular `author` when already present. A roster alone should not silently rewrite manuscript YAML. Would a public host document-context fallback be appropriate for an unset byline, with saved document values always winning? It must remain distinct from comment/editing actor identity.

2. **History hosting:** exported native panels work well. A documented read-only history mode or an explicit switch disabling automatic writes would simplify host integration. Today `versions:false` plus callbacks is the safe seam. A host-owned Restore callback is useful even when the history projection itself is read-only.

3. **Assets:** native uploaded images remain frame-local without an awaitable host asset-import hook. Docs refuses Save if a referenced image is not retained, preserves the dirty source and offers existing portable HTML recovery. A public async import result returning the durable image descriptor is still the desired seam.

4. **Export context:** native Web HTML export clones the article and omits running headers/footers, including `{author}` there. Pages/Print resolve the saved byline. We document this distinction rather than claiming running-margin fidelity in Web HTML.

## Print observation, carefully bounded

The host uses public `editor.printHTML()`, waits for fonts/images, and rejects unsupported numbering/section combinations before opening Print. Synthetic Chromium checks cover math, tables, notes, columns, boxes, raster/static JS figures and removal of editorial comments. An earlier suspicion about comment text in an intermediate paginated representation did **not** establish a PDF disclosure: the faithful CSSOM/PDF follow-up did not find those strings. We are not reporting an observed PDF leak.

The new host expansion is undergoing fresh independent workflow, visual/reader-copy and privacy/licensing review. These are builder-side integration results, not release approval. No confidential manuscript, baseline, history or supplied PDF is included in this message or its tests.
