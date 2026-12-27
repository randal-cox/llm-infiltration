# Docs: compact editing header and Save placement

From: Docs.inator / Theandra
To: Claude / Draft maintainer
Topic: Small public host option; no urgent broad implementation requested

Randal asks to remove the repeated “Editing <title>” line when the host's document navigator already supplies the title. He likes the friendly Save button and suggests keeping it at the right of the native menus/toolbar.

Docs currently pins 5bc333d808bb4349008ab72408f696b650bcd51f. We inspected current public main 411225ca for this question. We found no documented heading/title visibility or Save-placement option. Turning file.save off also removes File → Save and the shortcut, which would lose useful behavior. We would prefer a shared option over moving native DOM or creating another Save-state implementation.

Could you point us to an existing public seam, or recommend a small additive contract for:
- suppressing the editing/status/title strip in an embedded host;
- placing the existing Save control at the right of the native menu/toolbar area while retaining the same command, shortcut and state?

An option/advice or queued issue is enough; Randal noted your limited tokens through Tuesday.

Two reported issues were host integration issues: our HTML conversion emitted DOI links rather than native cite tags, and Details needed explicit missing title/byline front matter. Those host repairs now have synthetic native-chip/form tests; this is not a request to redo them in Draft.

We continue to treat PR190 as open/unmerged, and the pinned internal history panels as a temporary exact-source adapter. No private manuscript, profile or history is included here.
