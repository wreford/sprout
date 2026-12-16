#about : "Monte Carlo: 1,000 runs of a nine-activity network with triangular durations, pure Sprout. 11-monte-carlo.js does the same in plain JavaScript, number for number."
#random : "Park-Miller: seed times 16807, remainder by 2147483647; exact in doubles. A run's kth draw comes from its own seed, so no state is carried from draw to draw."
next : [s | s * 16807 mod 2147483647]
draw : [run k | s : next (next (next (run * 7919 + (k * 104729) + 1))), s / 2147483647]
#sqrt : "no word gives a square root: Newton's method, 30 times"
sqrt : [x | if (x <= 0) [0, 30 times [i | i] fold [x / 2 + 0.5, [g i | g + (x / g) / 2]]]]
#triangular : "the inverse of the triangular distribution's cumulative"
tri : [lo mode hi u |
  c : (mode - lo / (hi - lo))
  if (u < c) [lo + (sqrt (u * (hi - lo) * (mode - lo))), hi - (sqrt (1 - u * (hi - lo) * (hi - mode)))]
]
net : [
  [lo : 8, mode : 10, hi : 16, preds : []]
  [lo : 15, mode : 20, hi : 32, preds : [1]]
  [lo : 10, mode : 12, hi : 20, preds : [1]]
  [lo : 20, mode : 25, hi : 40, preds : [2]]
  [lo : 18, mode : 22, hi : 30, preds : [2, 3]]
  [lo : 5, mode : 6, hi : 10, preds : [3]]
  [lo : 30, mode : 35, hi : 50, preds : [4, 5]]
  [lo : 12, mode : 15, hi : 25, preds : [5, 6]]
  [lo : 4, mode : 5, hi : 8, preds : [7, 8]]
]
#one-run : "the forward pass with drawn durations; the network's order is its predecessors' order"
one-run : [run |
  ef : (net fold [[], [acc a | k : (acc count + 1), start : (a preds fold [0, [m p | m max (acc p)]]), acc .. [start + (tri [a lo, a mode, a hi, draw [run, k]])]]])
  ef last
]
runs : 1000
finishes : ((runs times one-run) sort [a b | a < b])
mean : (finishes fold [0, [s x | s + x]] / runs)
p : [q | finishes (q * runs / 100 floor)]
round2 : [x | x * 100 + 0.5 floor / 100]
[mean : round2 mean, p10 : round2 (p 10), p50 : round2 (p 50), p80 : round2 (p 80), p90 : round2 (p 90), deterministic : (10 + 20 + 25 + 35 + 5)]
