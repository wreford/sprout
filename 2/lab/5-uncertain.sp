#note : "Experiment 5 (idea 1), second round. Uncertain numbers are in the library now (ring 2's gene uncertain; ring 3's tri, pert, ± and normal; decision 106), so this page is their proof on a real schedule: Riverside Tower site offices, each activity's working days written as an uncertain number, the critical path summed, then every path merged with the numbers' own + and max, beside PATH's P50 and P80 for the same project. 5-uncertain.js reads the store, asks PATH for its network and its runs, and runs proof."

#whole : "whole x: an uncertain number of working days rounded to whole days in every sample, 1 at least, as the schedule counts an activity's days (ring 3's length)"
whole : [x | sampled (x samples each [d | d + 0.5 floor max 1])]

#days : "days [net, seed, round]: each activity's working days, from the network as ring 3 keeps it (low, likely, high, the share of it left, the days it has run): an uncertain number drawn from its three guesses under its own id (PERT's curve when the activity asks for it), whole days when round says; a plain number where there is nothing to draw (done, a milestone, the three guesses the same)"
days : [net seed round | net acts count times [k |
  a : net acts k
  if (a likely = 0 or (a low = (a high))) [length [a, a likely, 0], (
    guess : (if (a shape count > 0) [pert [a low, a likely, a high], tri [a low, a likely, a high]]) drawn-as (net ids k) seeded seed * (a left)
    (if (round) [whole guess, guess]) + (a begun)
  )]
]]

#critical-sum : "critical-sum [sch, ds]: the critical path summed: from the first critical activity's start, each critical activity's days, to its last working day (one chain here; two critical chains side by side would need merged)"
critical-sum : [sch ds | ks : ds count times [k | k] keep [k | sch activities k critical], ks fold [sch activities (ks 1) at certain, [t k | t + (ds k)]] - 1]

#merged : "merged [net, ds]: every path merged: the schedule's forward pass (ring 3's early-starts and finish-of) written with the uncertain numbers' own + and max: an activity starts no sooner than its start, nor than what it waits for allows; the finish is the last working day any of them works"
merged : [net ds |
  es : net acts fold [[], [ss a | ss .. [a pred count times [j | q : a pred j, ss q + (ds q * (a pred-fs j)) + (a pred-lag j)] fold [a start certain, [m x | m max x]]]]]
  ds count times [k | es k + (ds k) - 1] fold [es 1 + (ds 1) - 1, [m x | m max x]]
]

#said : "what an uncertain finish (a working-day number) says: its P50 and P80 as day numbers and dates, and its range"
said : [net x | day : [n | net calendar date-at (n + 0.5 floor)], [p50 : x p-50, p80 : x p-80, p50-date : day (x p-50), p80-date : day (x p-80), range : x as-range]]

#proof : "proof [net, sch, seed]: the critical path's activities and its sum; every path merged, in whole days; and ring 3's Monte Carlo over the same network at the same draws (each activity's own stream), to check the merged finish run by run"
proof : [net sch seed |
  ns : net ids each [i | stream-of i], d : draws seed
  runs : monte-carlo [net acts, [], sample-count, [r k | d [r, ns k]]]
  every : merged [net, days [net, seed, true]]
  [
    critical : net ids count times [k | k] keep [k | sch activities k critical] each [k | net ids k]
    sum : said [net, critical-sum [sch, days [net, seed, false]]]
    all : said [net, every]
    same : every samples = runs
    differ : sample-count times [r | r] keep [r | every samples r != (runs r)] count
  ]
]
