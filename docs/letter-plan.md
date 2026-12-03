# A short follow-up for Archives of Sexual Behavior

Working title: **How LLM Survey Contamination Can Change Group Comparisons: A Sensitivity Analysis**

The contribution is an accessible sensitivity analysis grounded in prior work, with a concrete Buss illustration and a standalone interactive companion. It is not a claim to have invented mixture modeling or to have measured current LLM infiltration prevalence.

## Proposed shape

Aim for about 900–1,200 words, one figure, and roughly 6–8 references. This is an editorial target, not a journal limit. The [current journal guidelines](https://link.springer.com/journal/10508/submission-guidelines), checked December 3, 2026, explicitly state that Letters to the Editor have no word limit.

1. Connect the published Cox and Sagarin paper to the next question: what happens when synthetic and human records are intermingled?
2. Credit mixture/robust-testing research and the survey-carelessness literature, including existing simulations and the Stosic et al. interactive simulator.
3. Give the retained-mixture equation and explain source-screening sensitivity/specificity. Separate contamination among incoming records from contamination among retained records.
4. Use the Buss-reported rates and explicitly assumed equal allocation. Show contrasting exogenous scenarios: equal rates, an opposing contrast, and a faithful contrast. Use exact-test-based simulation for any numerical publication claims.
5. Make one practical recommendation: report how conclusions change across plausible contamination and screening assumptions, including both directions of significant results. Link the demo and an archived, versioned copy of code and scenario settings.

The general parameterized model spans arbitrary source-specific response probabilities in a two-group binary dataset. Buss illustrates it; it does not exhaust it. The key distinction is breadth of scenarios versus empirical knowledge of which scenarios occur.

## Strongest editorial message

Detection accuracy alone does not determine inferential safety. Its consequences depend on how contaminating responses differ between groups, what screening removes, and sample size. A contaminant can attenuate, cancel, reverse, preserve, or create an observed contrast. More records can make a biased contrast more confidently significant.

## Before a submission-ready draft

- Finish reading the closest original methods papers; metadata verification is already recorded separately.
- The Fisher-based explorer and letter draft are implemented; current acceptance and remaining publication checks are recorded in [status.md](status.md). Publication figures should use saved scenario settings and a deliberately chosen Monte Carlo sample count.
- Select one small, reproducible figure from stated scenarios. Do not use p-values computed from fractional expected cell counts.
- Confirm raw Buss group counts if obtainable; otherwise preserve the explicit equal-allocation assumption.
- Choose an archival home for the companion. A live website alone is not the reproducibility record.

No editor or coauthor has been contacted, and nothing has been submitted or published from this workspace.
