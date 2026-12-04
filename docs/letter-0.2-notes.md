# 0.2.0 — Brad Strikes Back

Author-requested letter updates for the next revision. These notes do not change the accepted 0.1.0 prose or declare a journal-ready manuscript.

## Add the p-value figure

Include the explorer’s Fisher p-value plot alongside the group contrast and directional significant-result plots. It makes the practical benefit of imperfect screening visible: a useful detector can preserve the original statistical signal across substantially more incoming infiltration. The figure should explain both loss of the original signal and significance in the reversed direction at high infiltration.

The author’s example uses reversed exogenous human rates. Saved settings:

```json
{"b0":0.6,"b1":0.17,"e0":0.17,"e1":0.6,"de":0.8,"db":0.95,"N":202,"share":0.5,"f":0.26,"alpha":0.05,"reps":500,"seed":1992}
```

`f=.26` sets the inspection marker; the horizontal sweep still covers 0–100%. The blue line is the median without screening; the dashed line is the median with the hypothetical detector. Ribbons are 10th–90th sampling percentiles among testable samples, not confidence intervals on the median.

Recomputed with the shared model on its existing two-percentage-point grid:

| Median p-value first rises above | No screening | With screening |
| --- | --- | --- |
| .001 | 22–24% infiltration | 46–48% |
| .01 | 28–30% | 56–58% |
| .05 | 32–34% | 62–64% |

These are brackets from the saved seeded simulation, not exact universal thresholds or interpolated estimates. The author’s “about 20%” observation corresponds most closely to the .001 cutoff; at .05 the first crossing is about one-third, compared with nearly two-thirds under screening. The author’s second “without a filtering technique” is understood here as **with** filtering, consistent with the stated conclusion.

At high infiltration, significance returns with the opposite contrast: the unscreened median falls below .05 again between 66–68%, and the screened median between 96–98%. Pair this figure with directional results so renewed significance is not mistaken for recovery of the human finding. Median crossings do not say that every sample loses or regains significance there. As the author emphasized, this is significant **and wrong about the direction of the human finding**: increasing infiltration can make the reversed result look increasingly convincing.

## Detector efficacy as a research priority

We do not know which screening methods will work in each survey setting. Measuring their false-positive rate on human responses and false-negative rate on exogenous responses is a high priority for practical use of the explorer. Translate those rates into the controls explicitly: `d_b = 1 − FP` and `d_e = 1 − FN`. Study the consequences of realistic detector performance together with source-specific response patterns and retained sample size.

The useful conclusion is concrete: when screening works, it can move the point at which the original statistical signal becomes hard to detect. This demonstration uses an imagined detector; the next letter revision should identify it as such and explain which observed detector measurements would make the scenario useful in a real study.

## Author/coauthor pass

- Select whether this is an additional figure or replaces one of the two current figures.
- Choose the significance cutoff used in the prose and increase simulation samples for the final saved Figure.
- Keep the legend concise and define the sampling ribbon separately from Monte Carlo uncertainty on directional frequencies.
- Incorporate Brad’s scientific and writing feedback, with declarations and journal formatting handled in the subsequent manuscript pass.

## Connection to the motivating LLM paper

The author wants this framed as a quantitative consequence of the risk raised in Cox and Sagarin (2026). In the reversed-response scenario, 20% incoming infiltration reduces the population contrast from .43 to .258, a 40% reduction, because the unscreened contrast is $(1-2f_e)\Delta_b$. This is a substantial loss of an initially strong contrast; the median remains below .001 at exactly 20% under the saved settings. Specify the cutoff when describing later loss of significance.

Treat one exogenous record in five as an informative threat scenario. Describing 20% as an expected or measured field rate requires supporting empirical evidence; the present model does not estimate that rate. The future letter can say that the explorer quantifies how consequential the previously identified risk can be, without claiming a universal infiltration prevalence or a universal failure threshold. The particularly forceful result is that a highly significant contaminated result can point to the wrong direction for humans.
