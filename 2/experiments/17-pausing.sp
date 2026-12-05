#about : "Pausing: a long run in many steps (a rolling 52-week cost forecast, one step a week), run alone and run paused before every step, interleaved with another run; 17-pausing.js compares the results"
rate : [w | 120000 + (w * 3700 mod 41000)]
forecast : []
week : 0
spent : 0
#one-week : "a step per week, so the loop may pause between weeks; each step is a change, kept by its name"
step : [w s | s + (rate w)]
forecast := forecast .. [step [1, spent]]
forecast := forecast .. [step [2, forecast last]]
forecast := forecast .. [step [3, forecast last]]
forecast := forecast .. [step [4, forecast last]]
#the-rest : "the other 48 weeks in one step: the compiled loop can't pause inside it (slicing is one level deep)"
forecast := forecast .. (48 times [k | k + 4] fold [[], [acc w | acc .. [step [w, if (acc #count = 0) [forecast last, acc last]]]]])
#a-big-step : "one step that takes a while: 200,000 draws summed; nothing can pause inside it"
check : 200000 times [i | i mod 7] fold [0, [a b | a + b]]
[weeks : forecast #count, last : forecast last, check : check]
