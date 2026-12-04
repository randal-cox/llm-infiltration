# Figure rendering fixture

This public fixture checks shared Figure captions, labels and static publication output. See {ref fig:contrast} and {ref fig:rejection}.

{figure js:contamination | label:fig:contrast | alt:"The male minus female contrast decreases as infiltration rises; screening preserves more of the contrast." | caption:"Population contrast with equal exogenous response rates. Blue solid: no screening. Plum dashed: screening. The vertical guide marks 50% incoming infiltration." | align:centre | width:full | wrap:no | chart:difference | b0:0.6 | b1:0.17 | e0:0.5 | e1:0.5 | de:0.8 | db:0.95 | N:202 | share:0.5 | f:0.5 | alpha:0.05 | reps:500 | seed:1992}

{figure js:contamination | label:fig:rejection | alt:"Significant results in the original male greater than female direction become less frequent as infiltration rises." | caption:"Fraction of all simulated samples significant in the male greater than female direction at p below .05. Ribbons show pointwise 95% Wilson Monte Carlo intervals; 500 samples per infiltration level." | align:centre | width:full | wrap:no | chart:positive | b0:0.6 | b1:0.17 | e0:0.5 | e1:0.5 | de:0.8 | db:0.95 | N:202 | share:0.5 | f:0.5 | alpha:0.05 | reps:500 | seed:1992}
