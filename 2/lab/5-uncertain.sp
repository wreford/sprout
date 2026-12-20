#note : "Experiment 5 (idea 1), second round. Uncertain numbers are in the library now (ring 2's gene uncertain; ring 3's tri, pert, ± and normal; decision 107), so this page is their proof on a real schedule: Harbour Island, each activity's working days written as an uncertain number, the critical path summed, then every path merged with the numbers' own + and max, beside PATH's P50 and P80 for the same project. 5-uncertain.js reads the store, asks PATH for its network and its runs, runs proof, and draws where the merged finish lands."

#whole : "whole x: an uncertain number of working days rounded to whole days in every sample, 1 at least, as the schedule counts an activity's days (ring 3's length)"
whole : [x | sampled (x samples each [d | d + 0.5 floor max 1])]

#days : "days [net, seed, round]: each activity's working days, from the network as ring 3 keeps it (low, likely, high, the share of it left, the days it has run): an uncertain number drawn from its three guesses under its own id (PERT's curve when the activity asks for it), whole days when round says; a plain number where there is nothing to draw (done, a milestone, the three guesses the same)"
days : [net seed round | net acts count times [k |
  a : (net acts k)
  if (a likely = 0 or (a low = (a high))) [length [a, a likely, 0], (
    guess : ((if (a shape count > 0) [pert [a low, a likely, a high], tri [a low, a likely, a high]]) named (net ids k) seeded seed * (a left))
    (if (round) [whole guess, guess]) + (a begun)
  )]
]]

#critical-sum : "critical-sum [sch, ds]: the critical path summed: from the first critical activity's start, each critical activity's days, to its last working day (one chain here; two critical chains side by side would need merged)"
critical-sum : [sch ds | ks : (ds count times [k | k] keep [k | sch activities k critical]), ks fold [sch activities (ks 1) at certain, [t k | t + (ds k)]] - (if (sch activities (ks last) days = 0) [0, 1])]

#merged : "merged [network, durations]: every path merged: the schedule's forward pass (ring 3's early-starts and finish-of) written with the uncertain numbers' own + and max: an activity starts no sooner than its start, nor than what it waits for allows; the finish is the last working day of any activity or the date of a zero-duration milestone"
merged : [network durations |
  earliest-starts : (network acts fold [[], [starts activity | starts .. [
    activity pred count times [link |
      predecessor : (activity pred link)
      starts predecessor + (durations predecessor * (activity pred-fs link)) + (activity pred-lag link)
    ] fold [activity start certain, [latest next | latest max next]]
  ]]])
  durations count times [index | earliest-starts index + (durations index - 1 max 0)] fold [earliest-starts 1 + (durations 1 - 1 max 0), [latest next | latest max next]]
]

#date-of : "date-of [net, n]: working day n of the network's calendar as a date, n rounded to a whole day"
date-of : [net n | net calendar date-at (n + 0.5 floor)]

#said : "what an uncertain finish (a working-day number) says: its P50 and P80 as day numbers and dates"
said : [net x | [p50 : x p50, p80 : x p80, p50-date : date-of [net, x p50], p80-date : date-of [net, x p80]]]

#proof : "proof [net, sch, seed]: the critical path alone, summed; every path merged, in whole days; and the merged finish's 500 samples, for the chart of where it lands"
proof : [net sch seed |
  every : merged [net, days [net, seed, true]]
  [sum : said [net, critical-sum [sch, days [net, seed, false]]], all : said [net, every], samples : every samples]
]
