# Two-source, two-group binary model

The outcome is choosing sexual rather than emotional infidelity as more distressing. Cite Buss et al. (1992), DOI `10.1111/j.1467-9280.1992.tb00038.x`, for `r_b0=.60`, `r_b1=.17`, and total N=202. Randal explicitly clarified this attribution on December 3, 2026. Equal group allocation—101 each—is our planning assumption, also used in Cox and Sagarin (p. 10), not a split reported in Buss. The Cox–Sagarin jealousy analyses use Fisher's exact tests (p. 13); the G*Power calculation is separate.

`r_e0` and `r_e1` are **exogenous** rates, as confirmed by Randal. They may take any values in [0,1]. No empirical LLM preset is inferred from graph pixels.

## Assumptions and equations

The initial model fixes incoming group counts `N0` and `N1` (sum N). Each incoming record independently has probability f of being exogenous, equal in both groups. Screening flags exogenous records with probability d_e and retains human records with probability d_b. Flagged records are excluded. Conditional on source, screening does not depend on outcome or group. Records are independent; source counts and retained counts are random.

For either group g:

```
k = (1 − f)d_b + f(1 − d_e)              retained fraction
c = f(1 − d_e)/k                        exogenous fraction among retained
q_g = [(1 − f)d_b r_bg + f(1 − d_e)r_eg]/k
    = (1 − c)r_bg + c r_eg              retained outcome probability
E[M_g] = N_g k
Δ = q_0 − q_1 = (1 − c)Δ_b + c Δ_e
OR = [q_0/(1 − q_0)]/[q_1/(1 − q_1)]
```

No retained records means q, c, and OR are undefined. Odds ratios at boundaries can be zero, infinite, or undefined. They must not silently receive continuity corrections.

No screening is `d_e=0, d_b=1`, giving c=f. If exogenous records have no group difference, Δ=(1−c)Δ_b. If they have an opposing difference, cancellation occurs at `c*=Δ_b/(Δ_b−Δ_e)` when this is inside [0,1]. Beyond it, the sign reverses. Faithful exogenous rates preserve Δ even though provenance changes. At fixed incoming N, a perfect detector still loses the exogenous portion of the budget.

A possible fast exploratory approximation is a two-sided pooled two-proportion test at expected retained counts. Set `pbar=(M0 q0+M1 q1)/(M0+M1)`, `s0²=pbar(1−pbar)(1/M0+1/M1)`, `s1²=q0(1−q0)/M0+q1(1−q1)/M1`, and `t=z_(1−α/2)s0`. Approximate rejection probability is `Φ((−t−Δ)/s1) + 1−Φ((t−Δ)/s1)`. This is **not** exact Fisher power, not G*Power reproduction, and not a predicted p-value. It is unreliable with sparse/extreme cells and does not integrate random retained counts. It has not been implemented; exact-test simulation is the intended basis for the requested p-value and directional-rejection plots.

For publication, use exact-test rejection probabilities, preferably from a seeded simulation that draws source, outcome, and screening for each record; applies the specified two-sided Fisher test; and reports rejection frequency, Monte Carlo uncertainty, and significant results in each direction. Test the human-null case separately: a significant retained-mixture difference may be manufactured rather than a correctly detected human effect. Do not call all significant outcomes “power to detect the human effect.”

## Scope of generality

The four substantive response rates cover all source-specific Bernoulli probabilities for two groups. That is a broad scenario family. Current equal infiltration and source-only screening assumptions do not cover different group compositions by source, outcome-dependent screening, duplicate/clustered records, uncertainty in detector calibration, or adaptive attackers. Extensions can index f and detection by group and outcome. None is required merely to explain the first model.

Changing f at fixed total N replaces human observations; adding exogenous records to a fixed human sample is a different design. The demo uses the former. f is a fraction, not a rate per calendar time. A time-to-loss forecast additionally needs an arrival process f(t), N(t), and possibly changing detector performance.
