#about : "Critical path, forward and backward pass, on 2,000 synthetic activities. Ids are numbers 1 to n, so an activity's id is its place; every predecessor comes earlier."
n : 2000
activities : (n times [i |
  [id : i, dur : (i * 7 mod 10 + 1), preds : ([i - 5, i - 11 - (i mod 7), i - 2 - (i * 7 mod 13)] keep [p | p > 0])]
])
#max-of : "the largest of a cell's numbers, or start when it has none"
max-of : [xs start | xs fold [start, [a b | a max b]]]
min-of : [xs start | xs fold [start, [a b | a min b]]]
#forward : "early finish of each activity, built a field at a time: each predecessor's early finish is read by its number"
ef : (activities fold [[], [acc a | acc .. [(max-of [a preds each [p | acc p], 0]) + (a dur)]]])
finish : max-of [ef, 0]
#successors : "the cell has no successors, so the edges are sorted by where they start and searched (no word finds a run in a sorted cell)"
edges : (activities fold [[], [acc a | acc .. (a preds each [p | [from : p, to : a id]])]] sort [x y | x from < (y from)])
first-from : [k | go : [lo hi | mid : ((lo + hi) / 2 floor), if (lo >= hi) [lo, if (edges (mid + 1) from < k) [go [mid + 1, hi], go [lo, mid]]]], go [0, edges count]]
succs : [k | lo : first-from k, hi : first-from (k + 1), (edges take hi drop lo) each [e | e to]]
#backward : "late start of each activity, from the last back to the first; rev holds them in reverse, so activity i is rev (n + 1 - i)"
rev : ((n times [i | n + 1 - i]) fold [[], [acc i |
  a : activities i
  lf : min-of [succs i each [s | acc (n + 1 - s)], finish]
  acc .. [lf - (a dur)]
]])
ls : [i | rev (n + 1 - i)]
float : (activities each [a | ls (a id) - ((ef (a id)) - (a dur))])
critical : (activities keep [a | float (a id) = 0])
[finish, edges count, critical count, critical take 5 each [a | a id], float fold [0, [a b | a max b]]]
