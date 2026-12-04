For group $g\in\{0,1\}$, let $r_{bg}$ and $r_{eg}$ be the probabilities of the selected binary response in human and exogenous records. An incoming record is exogenous with probability $f_e$. Screening detects an exogenous record with sensitivity $d_e$, and retains a human record with specificity $d_b$.


The retained fraction $k$, contamination among retained records $c$, and retained response probability $q_g$ are given below. The latter two are defined only when $k>0$.


$$k=(1-f_e)d_b+f_e(1-d_e).$$ {#eq:retention}
$$c=\frac{f_e(1-d_e)}{k},\qquad q_g=(1-c)r_{bg}+cr_{eg}. $$ {#eq:mixture}
$$\Delta=q_0-q_1=(1-c)\Delta_b+c\Delta_e. $$ {#eq:contrast}
Here $\Delta_b=r_{b0}-r_{b1}$ and $\Delta_e=r_{e0}-r_{e1}$. When exogenous responses have no group difference, $\Delta=(1-c)\Delta_b$. An opposing difference can cancel and then reverse the contrast. Human-like exogenous responses can preserve the contrast despite contaminated provenance. The mixture follows established contamination modeling {cite doi:10.1214/16-EJS1216}; screening sensitivity and specificity are distinct from the fraction of positive flags {cite doi:10.1093/oxfordjournals.aje.a112510}.


### What is held fixed



- Total incoming sample size and the two group counts are fixed. Infiltration replaces human records; it does not add records to a fixed human sample.
- Infiltration is equally probable in both groups. Conditional on source, screening does not depend on group or response.
- Records are independent. This model does not include duplicates, clustered LLM responses, adaptive attackers, or uncertainty in detector calibration.
- The illustrative labels are men and women, and the response is choosing sexual rather than emotional infidelity as more distressing. Other two-group binary comparisons use the same mathematics.


### How the charts are computed


The group-difference chart shows the exact population mixture contrast. At each of 51 infiltration levels, the other charts generate independent incoming records, their source-specific responses, and screening decisions. Both analyses use the same incoming samples. A seeded generator uses the same random numbers across infiltration levels to make comparisons less noisy.


Each analyzable 2×2 table receives a two-sided Fisher exact p-value, summing all fixed-margin table probabilities no larger than the observed table probability. Statistical significance means $p<\alpha$. P-value ribbons are 10th–90th sampling percentiles, not confidence intervals. Rejection-probability ribbons are nominal 95% per-point Wilson intervals for Monte Carlo error, not simultaneous bands or uncertainty about the real-world assumptions.


A sample with no retained records in either group cannot be tested. Such samples are omitted from p-value percentiles, counted as no rejection in directional probabilities, and reported in the table. If both groups remain but responses are constant, Fisher's p-value is 1.


“Power” is appropriate for rejecting a specified false null. A significant mixture contrast can instead be reversed or manufactured relative to the human population. The two directional charts keep those outcomes separate. With equal human rates, both directions describe spurious human-group findings.


### The Buss illustration


The defaults use human rates .60 and .17 and total $N=202$ from Buss et al. {cite doi:10.1111/j.1467-9280.1992.tb00038.x}. Equal group allocation—101 men and 101 women—is a planning assumption{anonymous public:", also used by Cox and Sagarin {cite doi:10.1007/s10508-026-03580-5 | cue:\"Cox & Sagarin, 2026\"}" | review:""}, rather than a reported group split from Buss. The exogenous presets and detector settings are hypothetical, not empirical estimates of a particular LLM or detector.
