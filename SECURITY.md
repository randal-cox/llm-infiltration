# Security and privacy

The simulator runs locally in a browser. It accepts numeric model settings, generates synthetic samples, and can export results and chart images. It has no server, credentials, analytics, respondent-data intake, or automatic external network requests. Opening an external reference is an explicit browser navigation. Hosting providers receive ordinary page requests when the tool is served online.

Settings are kept in the URL fragment and included in downloaded results. URL fragments normally stay client-side, but copying a settings link shares those settings. Citation tools may retain reader-access preferences in browser storage. No private dataset belongs in the settings, source tree, screenshots, tests, or issue tracker.

Treat imported URL/saved settings as untrusted: accept only named numeric parameters, validate bounds and types, and serialize safely into HTML. Do not evaluate imported code or formulas. Rendering uses draft.inator's existing safe math path, with trusted TeX commands disabled. Bundled dependencies are pinned; changes require license/provenance checks and standalone browser verification.

For a security concern, use GitHub's private vulnerability reporting if the repository exposes it. Otherwise contact the maintainer through their GitHub profile before posting sensitive details publicly. Do not place secrets or an executable attack example in a public issue. This document does not claim that private reporting is enabled or that a formal security audit has occurred.

The current release candidate is 0.1.0 (Initial Exploration). There is no separately maintained older release line yet. Tests and independent reviews provide bounded evidence; neither is a guarantee that every browser or future dependency version is safe.

The optional local writing desk runs a session-protected Node server on loopback. It saves Markdown, immutable versions and requested exports locally. Those files and browser recovery are not encrypted. The tool does not isolate readable files from an agent or another program with access to the same environment. See [writing-desk instructions](docs/editor.md) for the portable workflow and confidential-writing boundary.
