# Short manual acceptance for Initial Exploration

Current evidence: actual VoiceOver reading and physical touch hardware remain **not verified**. The author accepted the 0.1.0 prose on December 3, 2026 and authorized release after software cleanup/checks. These unobserved device tasks remain explicit coverage limits for Initial Exploration; no critical reported failure is accepted or concealed. Revisit them in a later real-device session.

Record the tested commit, date, observer, OS, browser version, screen reader/device, each task result and any limitation. A failure is a finding to fix, not a box to tick.

## Safari and VoiceOver

Use a fresh test window at the public simulator URL. Preserve existing settings and restore VoiceOver afterward.

1. Start VoiceOver. Navigate by headings/landmarks to the title, controls, chart section and chart-data disclosure. Confirm the charts have meaningful names and the numerical table is discoverable.
2. On a response slider, confirm group/context and a percentage are spoken. Adjust it, hear the new value, and activate its section reset.
3. Change screening. Confirm Scenario becomes Custom; choosing Reversed human rates restores the complete example.
4. Open Model and Chart data. Read a mathematical expression and a table row with its column context. Read the Untestable explanation and the distinction between sampling percentiles and Monte Carlo intervals.
5. Open a citation, navigate its contents, dismiss it and confirm focus returns to the citation. On a narrow window confirm background controls are unavailable while the citation is modal.
6. Enter an invalid seed. Confirm the error is conveyed and stale downloads cannot be activated. Restore the Simulation section.

Result: **not run to acceptance**. Native accessibility-tree inspection and an enabled VoiceOver switch do not constitute successful spoken-output observation.

Apple's [VoiceOver commands](https://support.apple.com/guide/voiceover/cpvokys01/mac) and [caption-panel guide](https://support.apple.com/guide/voiceover/unac078/mac) describe the native controls. A caption transcript can supplement listening; it should contain only the test page, never unrelated private screen contents.

## Physical phone or tablet

1. Record device/OS/browser. Open the clean public URL; confirm startup is Reversed human rates and text remains readable with no page-wide horizontal overflow.
2. Drag a slider, then use its section reset. Change examples. Open both help controls by touch.
3. Pinch a chart and use Fit all charts. Scroll the page past a chart; check that touch navigation has a usable route. Pan a long formula and a wide data table horizontally.
4. Open a citation and tap the visible Dismiss button. Confirm normal page interaction resumes.
5. Save PNG, SVG and data using the device's normal download/share flow. Reopen the image and compare its scenario, ranges, labels and settings with the screen.

Result: **not run on physical hardware**. Automated phone/tablet profiles already exercise the corresponding supported trusted-event paths and preserve their engine limitations.

Before accepting 0.1.0, resolve any critical interaction, misleading output, inaccessible core task or privacy failure. Keep narrower untested platform claims explicitly bounded.
