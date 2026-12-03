# Contamination, screening, and inference: annotated bibliography

Started December 3, 2026. This is a targeted reading list, not a systematic review or a novelty determination. The nine prior-literature DOIs and the Cox–Sagarin and Buss DOIs were checked against Crossref: returned DOI, title, authors, and publication metadata match the cited work. Machine-readable receipts are in `../data/doi-checks.json`. A matching DOI does not establish that a paper supports every interpretation; reading depth is recorded separately.

## The motivating paper

**(Cox & Sagarin, 2026) shows that** DeepSeek-generated responses can reproduce, fail to reproduce, or reverse patterns in the human studies examined. It motivates asking what happens when such records are mixed with human records rather than analyzed separately. The paper does not estimate current real-world infiltration prevalence or calibrate detector sensitivity and specificity. Its Buss illustration supplies reported human response rates of .60 and .17; the equal group allocation used in its power planning is explicitly assumed because the original group split was unavailable.

Cox, R., & Sagarin, B. J. (2026). Can LLMs take psychological surveys? A case study using DeepSeek models on studies of jealousy and consent. *Archives of Sexual Behavior*. Advance online publication. [DOI: 10.1007/s10508-026-03580-5](https://doi.org/10.1007/s10508-026-03580-5). Reading: supplied manuscript, methods and jealousy results inspected. Publication wording: Randal clarified that the paper is not fully published; the indexed record is online-first/ahead-of-print, so do not describe it as a completed print issue publication.

## Closest precedents

**(Buss et al., 1992) provides** the human jealousy-response rates (.60 for men and .17 for women choosing sexual infidelity) and total sample size (N=202) for the default illustration. Equal numbers of men and women are our assumption, not a reported group split in Buss. Randal explicitly corrected the attribution on December 3, 2026: these preset data should cite Buss directly, while the equal-allocation planning decision belongs to Cox and Sagarin. Original raw counts have not been recovered here.

Buss, D. M., Larsen, R. J., Westen, D., & Semmelroth, J. (1992). Sex differences in jealousy: Evolution, physiology, and psychology. *Psychological Science, 3*(4), 251–256. [DOI: 10.1111/j.1467-9280.1992.tb00038.x](https://doi.org/10.1111/j.1467-9280.1992.tb00038.x). Reading: DOI metadata checked; numerical attribution confirmed by Randal and the supplied Cox–Sagarin manuscript. Original Buss full text was not independently inspected in this pass.

**(Maniaci & Rogge, 2014) shows that** inattentive respondents can obscure experimental effects and reduce statistical power, and that screening can recover power while removing observations. Study 4 varies simulated inattention from 0% through 25%. In Table 9, power for the sports-ticket task falls from .737 to .412; for the soda task, from .803 to .437. These are task-specific resampling results, not universal contamination thresholds. The paper also measures detector performance and compares screening rules. This is the closest precedent for varying contamination and measuring both effect-size and power consequences. Its inattentive respondents should not be equated with coherent, demographic-conditioned LLM respondents. Some screening cutoffs were optimized for power; their gains should not be treated as guaranteed out-of-sample performance.

Maniaci, M. R., & Rogge, R. D. (2014). Caring about carelessness: Participant inattention and its effects on research. *Journal of Research in Personality, 48*, 61–83. [DOI: 10.1016/j.jrp.2013.09.008](https://doi.org/10.1016/j.jrp.2013.09.008). [Author-hosted full text](https://couples-research.com/wp-content/uploads/2017/06/ManiaciRogge2014.pdf). Reading: full-text methods, power analyses, and Tables 7–9 inspected.

**(Stosic et al., 2024) shows that** careless responding can inflate or manufacture associations as well as attenuate them. The paper combines explanations, reanalyses of three published datasets, and a review of screening practices. It includes an interactive [Careless Responding Simulator](https://fuhred.shinyapps.io/CarelessRespondingSimulator/) with presets for diluted, inflated, and created effects. This is a direct precedent for an explanatory companion demo; we should cite it rather than imply that interactive contamination exploration is new. Its focus is bivariate associations, rather than this proposed binary-group model with explicit source-screening sensitivity and specificity. The simulator is linked in the article; its deployed UI was not successfully inspected here.

Stosic, M. D., Murphy, B. A., Duong, F., Fultz, A. A., Harvey, S. E., & Bernieri, F. (2024). Careless responding: Why many findings are spurious or spuriously inflated. *Advances in Methods and Practices in Psychological Science, 7*(1). [DOI: 10.1177/25152459241231581](https://doi.org/10.1177/25152459241231581). Reading: publisher full text, mechanism and simulator sections inspected.

**(Castorena et al., 2023) shows that** fabricated interviews need not destroy substantive inferences when the fabricated responses mimic genuine ones. Its comparisons of verified and fabricated survey records find some descriptive changes but comparatively stable correlational results. This supplies a useful counterweight to a uniformly catastrophic account of contamination. Its conclusions concern particular interviewer-fabrication processes and do not establish safety for LLM-generated responses, duplicated records, or adversarial fabrication.

Castorena, O., Cohen, M. J., Lupu, N., & Zechmeister, E. J. (2023). How worried should we be? The implications of fabricated survey data for political science. *International Journal of Public Opinion Research, 35*(2), edad007. [DOI: 10.1093/ijpor/edad007](https://doi.org/10.1093/ijpor/edad007). [Author-hosted paper](https://www.noamlupu.com/fabrication.pdf). Reading: publisher-indexed results and discussion inspected; author PDF access inconsistent.

## Statistical foundations

**(Huber, 1965) develops** robust hypothesis tests for distributions in neighborhoods of idealized models. This is foundational prior work for asking how contamination changes test reliability, rather than simply applying a clean-data test to a polluted sample. It does not directly provide an LLM survey calculator. The classic formulation and its relationship to clipped likelihood ratios are explained in Chen et al. (2016).

Huber, P. J. (1965). A robust version of the probability ratio test. *The Annals of Mathematical Statistics, 36*(6), 1753–1758. [DOI: 10.1214/aoms/1177699803](https://doi.org/10.1214/aoms/1177699803). Reading: citation metadata checked; theoretical account cross-checked through Chen et al.; original full text not inspected.

**(Chen et al., 2016) shows that** robust estimation and testing can be studied under Huber's mixture `(1 − ε)P + εQ`, with performance depending on both sample size and contamination. This is the direct mathematical home of our proposed mixture. Their robust-testing framework also explains why more observations do not automatically resolve arbitrary contamination. Their results are substantially more general than our two-Bernoulli example, but not a turnkey detector-aware survey demonstration. We should distinguish the *naive test of the retained mixture* in our demo from a test designed to be robust for the uncontaminated human estimand.

Chen, M., Gao, C., & Ren, Z. (2016). A general decision theory for Huber's ε-contamination model. *Electronic Journal of Statistics, 10*(2), 3752–3774. [DOI: 10.1214/16-EJS1216](https://doi.org/10.1214/16-EJS1216). [Open author version](https://arxiv.org/html/1511.04144v2). Reading: introduction and robust-testing section inspected. Journal year is 2016; arXiv revision is 2017.

**(Rogan & Gladen, 1978) shows that** the proportion of positive screening results is generally a biased estimate of true prevalence, and gives the sensitivity/specificity correction. For a source detector, the analogous identity is `flagged = d_e f_e + (1 − d_b)(1 − f_e)`. This concerns estimating contamination from detector outputs. It is distinct from our Bayes calculation of contamination *among retained records*, and from misclassifying the substantive response itself.

Rogan, W. J., & Gladen, B. (1978). Estimating prevalence from the results of a screening test. *American Journal of Epidemiology, 107*(1), 71–76. [DOI: 10.1093/oxfordjournals.aje.a112510](https://doi.org/10.1093/oxfordjournals.aje.a112510). [PubMed record](https://pubmed.ncbi.nlm.nih.gov/623091/). Reading: original abstract and metadata; correction cross-checked against later methodological literature, not a full original-paper review.

## Supporting context

**(Credé, 2010) investigates** random responding as a threat to correlational effect-size estimates. This is an earlier source for the point that contamination is not synonymous with benign noise. Its detailed mechanism and conclusions should be read in full before relying on them in the letter; the present annotation is based on the abstract and the discussion in Stosic et al. (2024).

Credé, M. (2010). Random responding as a threat to the validity of effect size estimates in correlational research. *Educational and Psychological Measurement, 70*(4), 596–612. [DOI: 10.1177/0013164410366686](https://doi.org/10.1177/0013164410366686). Reading: metadata/abstract and later-paper account.

**(Ward & Meade, 2023) reviews** prevention, identification, reporting, and removal of careless survey responses. It is a useful route into the vocabulary of careless responding, insufficient-effort responding, and invalid responding. This is a broad methods review, not evidence that any given detector has known sensitivity or specificity for LLM responses.

Ward, M. K., & Meade, A. W. (2023). Dealing with careless responding in survey data: Prevention, identification, and recommended best practices. *Annual Review of Psychology, 74*, 577–596. [DOI: 10.1146/annurev-psych-040422-045007](https://doi.org/10.1146/annurev-psych-040422-045007). Reading: publisher abstract and reference list inspected.

**(Peterson, 2025) reports** substantial suspected AI-generated or otherwise invalid participation in one MTurk environmental survey and describes screening procedures. This motivates practical concern but does not supply verified ground-truth LLM prevalence or a universal error rate for detection. It is less directly useful for the letter's mathematics than Maniaci and Rogge or Chen et al.

Peterson, T. (2025). The impact of AI-generated responses on environmental survey data from MTurk. *Journal of Applied Statistics: Environmental Statistics and Data Science, 1*, 44–59. [DOI: 10.1080/29984688.2025.2545754](https://doi.org/10.1080/29984688.2025.2545754). Reading: publisher-indexed abstract and methods overview inspected.

## Positioning the follow-up

The proposed model belongs to established mixture/contamination and screening research. Its potential value is an accessible application: arbitrary source-specific binary response rates, imperfect source detection, sample attrition, and implications for a two-group comparison. Buss is a concrete setting within that model family. Novelty of this exact combination is **not established** by this targeted search.

Useful search terms: contamination mixture, robust hypothesis testing, careless responding, insufficient-effort responding, respondent fraud, interview fabrication, sensitivity analysis, quantitative bias analysis, differential contamination, imperfect screening, and statistical power. “LLM contamination” frequently retrieves training/benchmark leakage, a different problem.
