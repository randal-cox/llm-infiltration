# Browser, accessibility and touch checks

Run `npm run browsers:install` once, then `npm run check`. Browser downloads and axe are development tools; the distributed HTML still has no network or package dependency.

| Command | Scope |
|---|---|
| `npm run check:core` | Generated-file freshness, unit/packaging assertions, measured core coverage gates and exact-reference freshness |
| `npm run test:matrix` | Simulator UI/export/offline/hosted suite, equation geometry, accessibility, writing-desk workflow and saved-Figure and prose/preview-bridge workflows in Chromium, Firefox and WebKit |
| `npm run test:editor` | Writing desk: explicit saves, browser recovery, conflicts, diffs, widgets, protected previews, exports, axe and four widths; uses public fixtures |
| `BROWSER_ENGINE=chromium node test/editor-figure-browser.mjs` | Shared image/computed Figures, exact parameters, static SVG/data parity, audience edits, reviewer exports, axe and four widths; equivalent for firefox/webkit; uses synthetic fixtures |
| `BROWSER_ENGINE=firefox npm run test:matrix` | Select one engine; equivalent for chromium/webkit |
| `npm run test:touch` | Phone/tablet touch profiles in Chromium and WebKit, trusted taps, slider drag and Chromium two-finger chart zoom |
| `npm run test:coverage` | [Core measurement and denominator](testing-coverage.md) |
| `npm run test:accessibility` | [Axe and structural/keyboard obligations](accessibility-testing.md), selected engine |

CI runs core gates on Node 22, then three independent browser jobs with fail-fast disabled. Chromium/WebKit also run the touch profiles. Coverage and browser/accessibility receipts are retained as Actions artifacts. Pages checks the same full command by default. Its explicitly selected static-preview option retains numerical/static/touch gates while keeping local-editor acceptance separate; see [review policy](review-policy.md).

## What the names mean

Playwright Firefox and WebKit are automation builds. WebKit execution supplies Safari-engine compatibility evidence; it does not certify the shipping Safari application. Touch profiles use trusted browser-generated events rather than dispatching synthetic JavaScript input events, but are not physical devices. Chromium supports trusted touch dragging and a two-finger chart gesture through its protocol; WebKit's public automation API supplies trusted taps only. Its macOS build reports maxTouchPoints=0 even in a touch-enabled profile; the receipt preserves that value and proves actual trusted touchstart/touchend events instead of spoofing capabilities.

For WebKit detached-file tests, HTTP(S) requests are blocked and unexpected requests fail. Its emulated-offline switch rejects file navigation before application execution, so that switch is used only in Chromium/Firefox. The Mac WebKit keyboard configuration uses native Option+Tab to include links; this is tested through sequential navigation, not substituted DOM focus. Browser versions and artifact hashes accompany the results.

The local top-level Playwright CLI failed in its MCP reporter import on Node 26. The official playwright-core CLI installed the same browser builds successfully; the setup command uses that entry point. No system Node installation was repaired. Node 22 compatibility is verified by CI, including the coverage reporter.

## Native and physical acceptance

Native Safari 27.0.1 was opened in an isolated private window against the public Preview. Scenario selection, numerical recomputation, Custom labeling and native accessibility names/values were observed. That is a bounded smoke check of the earlier hosted Preview, not a full native-Safari test run of every later repair.

VoiceOver was enabled through System Settings, confirmed on, and commands were attempted against the test page. The tool could not reliably expose the speech/caption output; app-control approvals expired twice. Safari's private-window lock required the user's own unlock, which was completed. VoiceOver was restored to off and the isolated test window closed. Caption preferences were not changed. **No actual VoiceOver reading task is accepted as passed.** The roughly 5h26m and 12m36s tool/approval waits were idle time, not implementation or testing progress.

No physical phone/tablet was connected to these tests. The remaining real-reader and physical-device checks are in [manual-acceptance.md](manual-acceptance.md). These remain open until observed and recorded. Axe results, a DOM accessibility tree, emulated taps and a high coverage figure cannot close them.
