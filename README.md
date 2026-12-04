# LLM infiltration

In our paper, *Can LLMs Take Psychological Surveys?*, DeepSeek responses sometimes reproduced human findings and sometimes differed substantially. Mixing those responses with human records raises a further question: how do different levels of infiltration, different response patterns, and imperfect screening change the conclusions we would draw?

The explorer lets you vary those assumptions and examine their consequences for group differences, p-values, and significant findings in either direction.

- [Open the simulator](https://randal-cox.github.io/llm-infiltration/simulator.html)
- [Read the working letter](https://randal-cox.github.io/llm-infiltration/letter.html)

Cox, R., & Sagarin, B. J. (2026). *Can LLMs take psychological surveys? A case study using DeepSeek models on studies of jealousy and consent.* Archives of Sexual Behavior. Advance online publication. [https://doi.org/10.1007/s10508-026-03580-5](https://doi.org/10.1007/s10508-026-03580-5)

The repository also includes a local writing desk for the follow-up letter and the simulator's model disclosure. With Node.js 22 or newer, run `npm run editor`, then open [the local editor](http://127.0.0.1:47831/editor.html). It needs no npm install to write or compile; development tests use `npm ci`.

Typing keeps a browser recovery copy. **Save** creates a version; **Versions** compares and restores earlier text. Exports include Markdown, letter HTML/PDF, the standalone simulator, and its reviewer version. [Writing-desk instructions](docs/editor.md) explain backups, portable packaging and the handoff to an isolated environment.

`manuscripts/model.md` is the public model source. The linked letter is an explicitly selected working-draft snapshot for coauthor review. Its editable source (`manuscripts/letter.md`), local HTML/PDF and editorial history remain ignored. Saving local edits does not update the public snapshot. The snapshot can be withdrawn from Pages; earlier public commits retain their contents.

`npm run build:public` builds the public simulator and its generated reviewer counterpart. `npm run build` also builds the local letter. The reviewer simulator omits known direct author identifiers and marked source regions; authors must check its prose before submission. The public simulator never links to the letter.

Tests, scientific assumptions, dependency provenance and independent-review policies are in [CONTRIBUTING.md](CONTRIBUTING.md), [docs/testing-coverage.md](docs/testing-coverage.md) and [docs/review-policy.md](docs/review-policy.md). Software is MIT licensed; third-party notices are retained.
