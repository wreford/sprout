#note : "Experiment 5 (idea 1): uncertain numbers. A number written 12 ± 3, or tri [10, 12, 20], is a spread: low, likely and high. uncertain draws each spread run by run (a triangle, ring 3's triangular, at its own draws), and the result carries its runs: +, -, * and max work run by run, so a total's spread comes out of plain arithmetic, and p80 reads it. A plain number is certain: the same in every run. 5-uncertain.js runs it and checks it against ring 3's Monte Carlo."

#runs : "how many runs every uncertain number carries, and the draws: seeded, so the same every time"
runs : 2000
draw : draws 2026

#alphabet : "the letters a name can have, for stream"
alphabet : "abcdefghijklmnopqrstuvwxyz0123456789-"
#stream : "stream name: the number that keeps a name's draws its own (its letters hashed), so adding an input never changes another's draws. Example: stream \"dig\" = (stream \"dig\") gives true"
stream : [name | name split "" fold [17, [h c | h * 31 + ((alphabet split c) 1 count) + 1 mod 67108859]]]

literal-number : literal-number .. [
  #± : "± spread: the number as the likeliest, as far either side as spread. Example: (12 ± 3) high gives 15"
  ± : [s | [low : number - s, likely : number, high : number + s]]
  #samples : "a plain number in every run: it's certain, so it mixes with uncertain ones (on the right). Example: 4 samples count gives 2000"
  samples : runs times [r | number]
]
#tri : "tri [low, likely, high]: a spread that isn't the same either side. Example: tri [10, 12, 20] high gives 20"
tri : [lo m hi | [low : lo, likely : m, high : hi]]

#uncertain : "uncertain inputs: a cell of named spreads, each drawn run by run from its triangle at its own draws (stream of its name). Example: (uncertain [d : 12 ± 3]) d p50 > 11 gives true"
uncertain : [c | c fields each [k | v : c get k, n : stream k, [k, spread-of (runs times [r | triangular [v low, v likely, v high, draw [r, n]]])]] from-pairs]

#spread-of : "spread-of runs: a number that is one value a run; arithmetic run by run, and what the runs say"
spread-of : [xs | [
  #kind : "uncertain"
  samples : xs
  + : [b | spread-of (runs times [i | xs i + (b samples i)])]
  - : [b | spread-of (runs times [i | xs i - (b samples i)])]
  * : [b | spread-of (runs times [i | xs i * (b samples i)])]
  max : [b | spread-of (runs times [i | xs i max (b samples i)])]
  p : [q | xs percentile q]
]]
#uncertainty : "what an uncertain number answers (a gene on this page's cells, so a spread stays plain data that shows whole): whole, each run rounded to whole days, 1 at least (as the schedule counts an activity's days); its P50 and P80"
uncertainty : [whole : spread-of (samples each [x | x + 0.5 floor max 1]), p50 : samples percentile 0.5, p80 : samples percentile 0.8]
literal-cell : literal-cell .. uncertainty

#the-example : "a small slab: dig, then forms and services side by side, then the pour; the crew and equipment cost a day, and the concrete. Days and cost are uncertain because their inputs are"
example : [go |
  in : uncertain [dig : 12 ± 3, forms : tri [8, 10, 15], services : tri [10, 14, 22], pour : 3 ± 1, rate : tri [4200, 4800, 6000], concrete : tri [52000, 55000, 64000]]
  days : in dig + (in forms max (in services)) + (in pour)
  cost : days * (in rate) + (in concrete)
  whole : in dig whole + (in forms whole max (in services whole)) + (in pour whole)
  [days : days, cost : cost, whole : whole]
]

#ring-3 : "the same four as a network for ring 3's Monte Carlo, each activity drawn at its input's draws; a run's working days from the first day to the finish"
ring-3 : [go |
  net : network [[
    [id : "dig", start : "2027-05-03", days : 12, low : 9, high : 15]
    [id : "forms", start : "2027-05-03", days : 10, low : 8, high : 15, after : ["dig"]]
    [id : "services", start : "2027-05-03", days : 14, low : 10, high : 22, after : ["dig"]]
    [id : "pour", start : "2027-05-03", days : 3, low : 2, high : 4, after : ["forms", "services"]]
  ], weekdays, "2027-05-03"]
  ns : net ids each [i | stream i]
  monte-carlo [net acts, [], runs, [r k | draw [r, ns k]]] each [f | f - (net acts 1 start) + 1]
]
