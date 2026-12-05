#note : "Sprout's standard library, written in Sprout on the core's few words. A page runs inside this file's cell, so it sees every name here. A kind's words are extended by making its cell again: literal-number : literal-number .. [ … ]; inside a kind's word, the value itself goes by the kind's name (number, text, boolean, cell)."

#if-branches : "if gives its test, and true picks the first field of the cell sent to it, false the second; only that one is worked out: if (n < 2) [1, n * 2]"
if : [x | x]

#match-pairs : "value match [key, result, key, result, …] gives the result after the first key equal to the value; any matches everything; only that result is worked out. No match without any, or an odd number of items, is an error."
any : [#any : true]
match-in : [v ~pairs |
  n : pairs #count
  if (n / 2 floor * 2 != n) [fail "match takes keys and results in pairs: this has {n} items", 0]
  go : [i | if (i > n) [fail "nothing matched {v}, and there is no any", (k : pairs i, if (k = any or (k = v)) [pairs (i + 1), go (i + 2)])]]
  go 1
]

#booleans : "and, or: the right side is held, worked out only when it decides the result"
literal-boolean : literal-boolean .. [
  and : [~b | if (boolean) [b, false]]
  or : [~b | if (boolean) [true, b]]
  match : [~pairs | match-in [boolean, ~pairs]]
]

#spread-in-halves : "spread [a, b, f]: the cells f gives for each number from a to b, joined; split in halves, so a long cell never goes deep"
spread : [a b f | mid : (a + b) / 2 floor, if (a > b) [[], if (a = b) [f a, (spread [a, mid, f]) .. (spread [mid + 1, b, f])]]]

literal-cell : literal-cell .. [
  match : [~pairs | match-in [cell, ~pairs]]
  each : [f | spread [1, cell #count, [i | [f (cell i)]]]]
  keep : [f | spread [1, cell #count, [i | v : cell i, if (f v) [[v], []]]]]
  fold : [start f |
    go : [acc a b | mid : (a + b) / 2 floor, if (a > b) [acc, if (a = b) [f [acc, cell a], go [go [acc, a, mid], mid + 1, b]]]]
    go [start, 1, cell #count]
  ]
  ~last : cell (cell #count)
  ~is-empty : cell #count = 0
  #fields-by-name : "On the core's pairs and from-pairs, a cell's fields named by texts: has, fields, without, group. A text names a field only through these."
  has : [name | cell pairs keep [k v | k = name] #count > 0]
  ~fields : cell pairs each [k v | k]
  without : [name | cell pairs keep [k v | k != name] from-pairs]
  #group-once : "group f: f is sent each item once, in order; one field per key, in the order keys first appear, holding the items with that key"
  group : [f |
    ks : cell each f
    ids : ks fold [[], [seen k | if (seen keep [s | s = k] #count > 0) [seen, seen .. [k]]]]
    ids each [k | [k, spread [1, cell #count, [i | if (ks i = k) [[cell i], []]]]]] from-pairs
  ]
  take : [n | spread [1, n, [i | [cell i]]]]
  drop : [n | spread [n + 1, cell #count, [i | [cell i]]]]
  #sort-is-stable : "sort [a b | a < b]: a merge sort; equal ones keep their order; its merge splits in halves, so a long cell never goes deep"
  sort : [less |
    #before : "how many of xs (sorted) come before m: those less than m; an equal one keeps its place after m"
    before : [xs m | go : [lo hi | mid : (lo + hi) / 2 floor, if (lo >= hi) [lo, if (less [xs (mid + 1), m]) [go [mid + 1, hi], go [lo, mid]]]], go [0, xs #count]]
    #split : "a's middle m, with what comes before it from both sides merged, then what comes after"
    split : [a b |
      half : (a #count + 1) / 2 floor
      m : a half
      j : before [b, m]
      (merge [a take (half - 1), b take j]) .. [m] .. (merge [a drop half, b drop j])
    ]
    merge : [a b | if (a #count = 0) [b, split [a, b]]]
    go : [xs | half : xs #count / 2 floor, if (xs #count < 2) [xs, merge [go (xs take half), go (xs drop half)]]]
    go cell
  ]
]

#units : "A small example of units (after Frink): a quantity is an amount in metres and its power (1 a length, 2 an area). Sending a unit multiplies by it, so 3.6 m * 2.4 m (read left to right: (3.6 m * 2.4) m) is an area. Adding different powers is an error."
measure : [amount power |
  [
    #kind : "quantity"
    amount : amount
    power : power
    ~m : measure [amount, power + 1]
    ~cm : measure [amount / 100, power + 1]
    ~mm : measure [amount / 1000, power + 1]
    * : [b | measure [amount * (b amount), power + (b power)]]
    + : [b | if (b power = power) [measure [amount + (b amount), power], fail "can't add {b amount} (power {b power}) to {amount} (power {power})"]]
  ]
]
quantity : [number scale | measure [number * scale, 1]]

#number-words : "% is a number's percent; mod is the remainder (its sign follows the divisor); n times f is [f 1, …, f n]; units make quantities"
literal-number : literal-number .. [
  match : [~pairs | match-in [number, ~pairs]]
  ~% : number / 100
  mod : [n | number - (n * (number / n floor))]
  times : [f | spread [1, number, [i | [f i]]]]
  max : [n | if (number > n) [number, n]]
  min : [n | if (number < n) [number, n]]
  ~amount : number
  power : 0
  ~m : quantity [number, 1]
  ~cm : quantity [number, 0.01]
  ~mm : quantity [number, 0.001]
]

literal-text : literal-text .. [
  match : [~pairs | match-in [text, ~pairs]]
  ~lines : text split "\n"
  ~words : text split " " keep [w | w != ""]
  ~is-empty : text size = 0
]
