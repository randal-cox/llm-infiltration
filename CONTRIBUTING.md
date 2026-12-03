# Contributing

Use Node.js 22 or later and Python 3.10 or later. Opening `simulator.html` needs only a modern browser. Node and Python are development tools, not simulator dependencies.

```sh
npm ci
npx playwright install chromium
npm run check
python3 tools/reference.py --check
```

On Linux, use `npx playwright install --with-deps chromium` if browser system libraries are missing. `BROWSER_EXECUTABLE=/absolute/path/to/chromium npm run test:browser` selects an existing isolated test browser. Never use a personal browser profile for automated tests.

Edit `src/`, then run `npm run build`. Commit the regenerated `letter.html`, `simulator.html`, and `data/citations.json` with the source change. A build requires no network access: third-party browser libraries and reviewed citation metadata are vendored. Do not edit the generated HTML directly.

The README stays a short paper-based introduction with links to the hosted pages. Technical documentation belongs in `docs/`. The simulator must work as one detached HTML file and must not link to the letter. Use draft.inator's math helper and cite.inator's citation compiler/inspector rather than reimplementing them.

Changes to statistics require an independent reference or meaningful invariant, plus a brief explanation of which assumptions change. Tests must execute behavior. A screenshot, source search, or passing syntax check alone is not evidence of correct calculations or working controls.

Report reproducible bugs with the settings or downloaded result JSON, expected and observed behavior, browser version, and relevant screenshot. The tool accepts synthetic parameters; do not attach private respondent data or unpublished manuscripts to issues.

Before a substantial change is considered complete, follow the bounded independent review process in [review-policy.md](docs/review-policy.md). Keep scientific findings distinct from empirical claims about current LLM behavior. Coauthor approval, journal submission, releases, and live deployment are separate decisions.

Project code is MIT licensed. Preserve third-party attribution, and do not redistribute a reference paper merely because the code repository is MIT licensed.
