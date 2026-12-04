#note : "Sprout's standard library, written in Sprout on the core's few words. A program runs inside this file's cell, so it sees every name here. Functions reach every name in the file, so their order doesn't matter; a plain value sees only what is bound above it. A kind is extended by binding it again: literal-number : literal-number .. [ … ]. Fields whose names start with # are notes about the cell they are in: never read unless asked for."

#booleans : "The core's true and false pick a part of a cell sent to them (true the first, false the second). and, or: the right side is lazy, worked out only when it decides the answer."
true : true .. [and : [~b | b], or : [~b | left], match : [pairs | match-in [pairs, left]]]
false : false .. [and : [~b | left], or : [~b | b], match : [pairs | match-in [pairs, left]]]
not : [x | x [false, true]]

#if-branches : "if gives its test, and the boolean picks a branch: if (n < 2) [1, n * 2], or the two branches on indented lines."
if : [x | x]

any : [anything : "any"]
match-in : [pairs v |
  go : [i | if (i > (pairs count)) [false, if (pairs @ i = any or (pairs @ i = v)) [pairs @ (i + 1), go (i + 2)]]]
  go 1
]
#match-pairs : "value match [key, result, key, result, …] gives the result after the first key equal to the value; any matches everything. Only that result is worked out; false when nothing matches. true match takes conditions as keys."
match : [pairs | match-in [pairs, left]]

#spread-in-halves : "spread [a, b, f]: the lists f gives for each number from a to b, appended; split in halves, so a long list never goes deep."
spread : [a b f |
  mid : (a + b) / 2 floor
  if (a > b) [[], if (a = b) [[] .. (f a), (spread [a, mid, f]) .. (spread [mid + 1, b, f])]]
]
literal-cell : literal-cell .. [
  match : match
  each : [f | spread [1, left count, [i | [f (left @ i)]]]]
  keep : [f | spread [1, left count, [i | v : left @ i, if (f v) [[v], []]]]]
  fold : [start f |
    xs : left
    go : [acc a b | mid : (a + b) / 2 floor, if (a > b) [acc, if (a = b) [f [acc, xs @ a], go [go [acc, a, mid], mid + 1, b]]]]
    go [start, 1, xs count]
  ]
  last : [left @ (left count)]
  take : [n | xs : left, spread [1, n, [i | [xs @ i]]]]
  drop : [n | xs : left, spread [n + 1, xs count, [i | [xs @ i]]]]
  #sort-is-stable : "sort [a b | a < b]: a merge sort (stable)"
  sort : [less |
    merge : [a b |
      go : [i j | if (i > (a count)) [b drop (j - 1), if (j > (b count)) [a drop (i - 1),
        if (less [b @ j, a @ i]) [[b @ j] .. (go [i, j + 1]), [a @ i] .. (go [i + 1, j])]]]]
      go [1, 1]
    ]
    go : [xs | half : xs count / 2 floor, if (xs count < 2) [xs, merge [go (xs take half), go (xs drop half)]]]
    go left
  ]
  isn't : [~f | not (left (~f name))]
  is-empty : [left count = 0]
]

#units : "A small example of units (after Frink): a quantity is an amount and its power of metres; sending a unit multiplies by it, so 3.6 m * 2.4 m (read left to right: (3.6 m * 2.4) m) is an area."
quantity : [v p |
  [
    amount : v, power : p
    * : [r | quantity [v * (r amount), p + (r power)]]
    + : [r | if (r power = p) [quantity [v + (r amount), p], "can't add {r amount} to {v}: their units differ"]]
    m : quantity [v, p + 1]
    cm : quantity [v / 100, p + 1]
    mm : quantity [v / 1000, p + 1]
  ]
]
#number-words : "% is a number's percent; mod is the remainder (its sign follows the divisor); n times f is the list [f 1, …, f n]."
literal-number : literal-number .. [
  match : match
  % : [left / 100]
  mod : [n | left - (n * (left / n floor))]
  times : [f | spread [1, left, [i | [f i]]]]
  amount : [left], power : 0
  m : [quantity [left, 1]], cm : [quantity [left / 100, 1]], mm : [quantity [left / 1000, 1]]
  max : [n | if (left > n) [left, n]]
  min : [n | if (left < n) [left, n]]
]

literal-text : literal-text .. [
  match : match
  lines : [left split "\n"]
  words : [left split " " keep [w | w != ""]]
  is-empty : [left size = 0]
]
