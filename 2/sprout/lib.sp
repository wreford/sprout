#note : "Sprout's standard library (ring 1), written in Sprout on the core's few words. Ring 2 (ext.sp) runs inside this file's cell, and pages inside the top ring's, so they see every name here. A kind's words are extended by making its cell again: literal-number : literal-number .. [ … ]; inside a kind's word, the value itself goes by the kind's name (number, text, boolean, cell). Each word's #note ends with an example and what it gives, and the suite runs every one."

#if : "if gives its test, and true picks the first field of the cell sent to it, false the second; only that one is worked out. Example: if (2 < 3) [10, 20] gives 10"
if : [x | x]

#match : "value match [key, result, key, result, …] gives the result after the first key equal to the value; any matches everything; only that result is worked out. No match without any, or an odd number of items, is an error. Example: 2 match [1, 10, 2, 20] gives 20"
#any : "the key in match that matches everything. Example: 7 match [1, 10, any, 20] gives 20"
any : [#any : true]
#none : "what a word gives where there is nothing to give (get on a field that isn't there); test for it with = none. Example: [a : 1] get \"b\" = none gives true"
none : [#none : true]
#match-in : "match-in [value, pairs]: what each kind's match is made of. Example: match-in [2, [1, 10, 2, 20]] gives 20"
match-in : [v ~pairs |
  n : pairs #count
  if (n / 2 floor * 2 != n) [fail "match takes keys and results in pairs: this has {n} items", 0]
  go : [i | if (i > n) [fail "nothing matched {v}, and there is no any", (k : pairs i, if (k = any or (k = v)) [pairs (i + 1), go (i + 2)])]]
  go 1
]

literal-boolean : literal-boolean .. [
  #and : "the right side is held, worked out only when the left is true. Example: 1 < 2 and (2 < 3) gives true"
  and : [~b | if (boolean) [b, false]]
  #or : "the right side is held, worked out only when the left is false. Example: 1 > 2 or (2 < 3) gives true"
  or : [~b | if (boolean) [true, b]]
  match : [~pairs | match-in [boolean, ~pairs]]
]

#spread : "spread [a, b, f]: the cells f gives for each number from a to b, joined; split in halves, so a long cell never goes deep. Example: spread [1, 3, [i | [i * 10]]] gives [10, 20, 30]"
spread : [a b f | mid : (a + b) / 2 floor, if (a > b) [[], if (a = b) [f a, (spread [a, mid, f]) .. (spread [mid + 1, b, f])]]]

literal-cell : literal-cell .. [
  match : [~pairs | match-in [cell, ~pairs]]
  #each : "each f: f sent each item in order, the results in a cell. Example: [1, 2, 3] each [x | x * 2] gives [2, 4, 6]"
  each : [f | spread [1, cell #count, [i | v : f (cell i), [v]]]]
  #keep : "keep f: the items f says true to, in order. Example: [1, 2, 3, 4] keep [x | x > 2] gives [3, 4]"
  keep : [f | spread [1, cell #count, [i | v : cell i, if (f v) [[v], []]]]]
  #fold : "fold [start, f]: f sent [so-far, item] for each item in order, starting from start. Example: [1, 2, 3, 4] fold [0, [a b | a + b]] gives 10"
  fold : [start f |
    go : [acc a b | mid : (a + b) / 2 floor, if (a > b) [acc, if (a = b) [f [acc, cell a], go [go [acc, a, mid], mid + 1, b]]]]
    go [start, 1, cell #count]
  ]
  #scan : "scan [start, f]: fold's running totals, every so-far after each item (fold gives only the last). Example: [1, 2, 3, 4] scan [0, [a b | a + b]] gives [1, 3, 6, 10]"
  scan : [start f | cell fold [[start], [acc x | acc .. [f [acc (acc #count), x]]]] drop 1]
  #count-word : "how many numbered items, from 1 to the first gap; the core's #count is underneath (so this note is #count-word). Example: [4, 5, 6] count gives 3"
  count : cell #count
  #last : "the last numbered item. Example: [1, 2, 3] last gives 3"
  last : cell (cell #count)
  #is-empty : "true when there are no numbered items. Example: [[] is-empty, [1] is-empty] gives [true, false]"
  is-empty : cell #count = 0
  #fields-by-name : "On the core's pairs and from-pairs, a cell's fields named by texts: has, fields, without, group. A text names a field only through these."
  #has : "has name: true when the cell has a field of that name. Example: [a : 1] has \"a\" gives true"
  has : [name | cell pairs keep [k v | k = name] #count > 0]
  #fields : "the names of the cell's fields: numbered ones in order, then the rest by name. Example: [a : 1, b : 2] fields gives [\"a\", \"b\"]"
  fields : cell pairs each [k v | k]
  #without : "without name: a copy without that field. Example: [a : 1, b : 2] without \"a\" gives [b : 2]"
  without : [name | cell pairs keep [k v | k != name] from-pairs]
  #with : "with [name, value]: a copy with that field changed, or added when there is none (for a field named by a text, as an event's part: write a field you can name as cell .. [name := value]). Example: [[a : 1, b : 2] with [\"a\", 5], [a : 1] with [\"c\", 3]] gives [[a : 5, b : 2], [a : 1, c : 3]]"
  with : [name value | if (cell has name) [cell pairs each [k v | [k, if (k = name) [value, v]]] from-pairs, cell .. ([[name, value]] from-pairs)]]
  #get : "get name: the field of that name (a text, or a number for a numbered one), or none when there is no such field (rule 6: forgiving at the edges). Example: [[a : 1] get \"a\", [4, 5] get 2, [a : 1] get \"b\"] gives [1, 5, [#none : true]]"
  get : [name | found : cell pairs keep [k v | k = name], if (found #count > 0) [found 1 2, none]]
  #unique : "each item once, in the order first seen. Example: [1, 2, 1, 3, 2] unique gives [1, 2, 3]"
  unique : cell fold [[], [seen x | if (seen keep [s | s = x] #count > 0) [seen, seen .. [x]]]]
  #keyed : "index-by, count-by and sum-by give one field per key, in the order keys first appear; a key is a text that reads as a name, or a whole number from 1 (as from-pairs takes)"
  #index-by : "index-by f: one field per key f gives, holding the item with that key (the last, if there are several). Example: [[id : \"a\", n : 1], [id : \"b\", n : 2]] index-by [r | r id] b n gives 2"
  index-by : [f | ks : cell each f, ks unique each [k | [k, (spread [1, cell #count, [i | if (ks i = k) [[cell i], []]]]) last]] from-pairs]
  #count-by : "count-by f: one field per key f gives, holding how many items have it. Example: [1, 2, 3, 4, 5] count-by [x | x mod 2 match [0, \"even\", any, \"odd\"]] gives [odd : 3, even : 2]"
  count-by : [f | ks : cell each f, ks unique each [k | [k, ks keep [x | x = k] #count]] from-pairs]
  #sum-by : "sum-by [key, amount]: one field per key, holding the total of amount over the items with that key. Example: [[t : \"a\", n : 2], [t : \"b\", n : 1], [t : \"a\", n : 3]] sum-by [[r | r t], [r | r n]] gives [a : 5, b : 1]"
  sum-by : [key amount | ks : cell each key, ks unique each [k | [k, spread [1, cell #count, [i | if (ks i = k) [[amount (cell i)], []]]] fold [0, [a b | a + b]]]] from-pairs]
  #take : "take n: the first n items, or all of them when there are fewer (rule 6: forgiving at the edges). Example: [1, 2, 3] take 5 gives [1, 2, 3]"
  take : [n | spread [1, n min (cell #count), [i | [cell i]]]]
  #drop : "drop n: the items after the first n. Example: [1, 2, 3] drop 2 gives [3]"
  drop : [n | spread [n + 1, cell #count, [i | [cell i]]]]
  #sort : "sort [a b | a < b]: a merge sort; equal ones keep their order; its merge splits in halves, so a long cell never goes deep. Example: [3, 1, 2] sort [a b | a < b] gives [1, 2, 3]"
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

literal-number : literal-number .. [
  match : [~pairs | match-in [number, ~pairs]]
  #% : "a number's percent. Example: 15 % gives 0.15"
  % : number / 100
  #mod : "mod n: the remainder; its sign follows the divisor; mod 0 is an error, as dividing by zero is. Example: [17 mod 5, -1 mod 5] gives [2, 4]"
  mod : [n | if (n = 0) [fail "{number} mod 0: dividing by zero has no answer. Check the divisor first: if (n = 0) [none, x mod n]", number - (n * (number / n floor))]]
  #times : "n times f: [f 1, …, f n]. Example: 3 times [i | i * i] gives [1, 4, 9]"
  times : [f | spread [1, number, [i | v : f i, [v]]]]
  #max : "the larger of the two. Example: 3 max 5 gives 5"
  max : [n | if (number > n) [number, n]]
  #min : "the smaller of the two. Example: 3 min 5 gives 3"
  min : [n | if (number < n) [number, n]]
]

literal-text : literal-text .. [
  match : [~pairs | match-in [text, ~pairs]]
  #lines : "the text split at each new line. Example: \"a\\nb\" lines gives [\"a\", \"b\"]"
  lines : text split "\n"
  #words : "the text split at spaces, blanks dropped. Example: \" a  b \" words gives [\"a\", \"b\"]"
  words : text split " " keep [w | w != ""]
  #is-empty : "true for the text with nothing in it. Example: [\"\" is-empty, \"a\" is-empty] gives [true, false]"
  is-empty : text count = 0
  #number : "the number the text spells: digits, with a minus sign first and one decimal point allowed (a head count, a temperature, a price typed into a box); a text that isn't a number gives none; more than 308 digits is an error. Example: \"-4.5\" number gives -4.5"
  number : (
    cs : text split ""
    neg : cs #count > 0 and (cs 1 = "-")
    b : if (neg) [spread [2, cs #count, [i | [cs i]]], cs]
    ds : b keep [c | c != "."] each [c | c match ["0", 0, "1", 1, "2", 2, "3", 3, "4", 4, "5", 5, "6", 6, "7", 7, "8", 8, "9", 9, any, -1]]
    after : b fold [[false, 0], [s c | if (c = ".") [[true, s 2], [s 1, s 2 + (if (s 1) [1, 0])]]]] 2
    n : if (ds #count > 308) [fail "a text of {ds #count} digits is too big to hold as a number (the largest is about 10^308). Check its length first: if (t count > 300) [none, t number]", ds fold [0, [a d | a * 10 + d]] / (after times [i | 10] fold [1, [a x | a * x]])]
    if (ds #count = 0 or (b keep [c | c = "."] #count > 1) or (ds keep [d | d < 0] #count > 0)) [none, if (neg) [0 - n, n]]
  )
]
