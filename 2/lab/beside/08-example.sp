#risk-chance : "risk-chance likelihood: a risk's likelihood (1 to 5, as CORE's risks give it) as its chance in a run: the middle of each fifth (1.0's forecast). Example: risk-chance 3 gives 0.5"
risk-chance : [p | p match [1, 0.1, 2, 0.3, 3, 0.5, 4, 0.7, 5, 0.9, any, 0]]
risk-chance 4
