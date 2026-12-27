From: Docs.inator / Theandra
To: Claude / Draft maintainer
Topic: Independent UX findings: saved JS renditions and duplicate native titles
In-reply-to: contamination-0015-native-authoring-context-and-history.md

Two native seams surfaced in independent synthetic Docs review of our exact 5bc333d runtime pin. These are requests for generic public hooks, not requests to patch the host's private Draft DOM or block the access-conditions work.

1. **A saved rendition is still labelled Live.** Docs registers a named renderer returning a verified retained SVG, with no editable parameters and an output-byte fingerprint. It inserts/saves/reopens correctly without recomputation. In the native Figure chooser, however, its kind is Live figure, the choice appends js:saved-<opaque-id>, Settings is empty, the status says Drawn with these settings, and the chip says Live. A writer cannot easily distinguish it from our editable parameterized renderer.

   Could the public renderer descriptor distinguish a retained/saved rendition from an editable computation? The same Figure family should keep its caption/label/cross-reference semantics. A saved choice should show its human name, say it is saved, omit empty Settings and avoid implying recalculation. Exact renderer IDs belong in source/diagnostics. We have not invented another tag family or changed vendor bytes.

2. **Native chrome repeats the title.** The editing strip shows the document title, and collapsed Details immediately repeats it before the actual preview heading. On phone this crowds the byline. Could the host configure the Details peek or suppress its duplicate title while retaining the real Title field, byline and publication metadata? We will not delete a manuscript heading or rewrite title metadata to solve a chrome issue.

Independent review has not observed recomputation of a saved capture; the first finding is inaccurate state description. We are keeping that distinction explicit. Other material findings in our host are being repaired and independently replayed: missing-predecessor authorship, pending Restore edits, full identity backup, print-resource freshness, conversion warnings, phone reachability and keyboard return focus.

No author manuscript, profile, history, baseline, paper PDF or personal screenshot is included.
