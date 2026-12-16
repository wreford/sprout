#note : "Sprout's standard library (ring 1), written in Sprout on the core's few words. Ring 2 (ext.sp) runs inside this file's cell, and pages inside the top ring's, so they see every name here. A kind's words are extended by making its cell again: literal-number : literal-number .. [ … ]; inside a kind's word, the value itself goes by the kind's name (number, text, boolean, cell). Each word's #note ends with an example and what it gives, and the suite runs every one."
#human-first : "Words that read as English in a sentence (round 32, 10DEC2026), each the long way it replaces written once: is-in and has-any for keep … count > 0, else for if (v = none), find and place-of for (keep …) 1, sort-by and reversed for a hand-written comparison, total-of for fold [0, …] (not a bare total, which pages use as a name for their own: xs total would take the word), take-until for a take that stops at a test. Kept together so the next round can find them."

#if : "if gives its test, and true picks the first field of the cell sent to it, false the second; only that one is worked out. Example: if (2 < 3) [10, 20] gives 10"
if : [x | x]

#match : "value match [key, result, key, result, …] gives the result after the first key equal to the value; any matches everything; only that result is worked out. No match without any, or an odd number of items, is an error. Example: 2 match [1, 10, 2, 20] gives 20"
#any : "the key in match that matches everything. Example: 7 match [1, 10, any, 20] gives 20"
any : [#any : true]
#none : "what a word gives where there is nothing to give (get on a field that isn't there); test for it with = none. Example: [a : 1] get \"b\" = none gives true"
none : [#none : true]
#when : "when (test) [value]: the value when the test is true, else none (an if with nothing to give otherwise: problem 9); the value is worked out only when it is given. Example: [when (2 < 3) [10] else 0, when (2 > 3) [10] else 0] gives [10, 0]"
when : [t | if (t) [[~v | v 1], [~v | none]]]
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
  #is-in : "x is-in xs on true or false. Example: true is-in [false] gives false"
  is-in : [xs | xs has-any [x | x = boolean]]
  #else : "true or false is never none, so else gives it. Example: false else true gives false"
  else : [~d | boolean]
]

#spread : "spread [a, b, f]: the cells f gives for each number from a to b, joined; split in halves, so a long cell never goes deep. Example: spread [1, 3, [i | [i * 10]]] gives [10, 20, 30]"
spread : [a b f | mid : ((a + b) / 2 floor), if (a > b) [[], if (a = b) [f a, (spread [a, mid, f]) .. (spread [mid + 1, b, f])]]]

literal-cell : literal-cell .. [
  match : [~pairs | match-in [cell, ~pairs]]
  #each : "each f: f sent each item in order, the results in a cell. Example: [1, 2, 3] each [x | x * 2] gives [2, 4, 6]"
  each : [f | spread [1, cell #count, [i | v : f (cell i), [v]]]]
  #keep : "keep f: the items f says true to, in order. Example: [1, 2, 3, 4] keep [x | x > 2] gives [3, 4]"
  keep : [f | spread [1, cell #count, [i | v : cell i, if (f v) [[v], []]]]]
  #fold : "fold [start, f]: f sent [so-far, item] for each item in order, starting from start. Example: [1, 2, 3, 4] fold [0, [a b | a + b]] gives 10"
  fold : [start f |
    go : [acc a b | mid : ((a + b) / 2 floor), if (a > b) [acc, if (a = b) [f [acc, cell a], go [go [acc, a, mid], mid + 1, b]]]]
    go [start, 1, cell #count]
  ]
  #scan : "scan [start, f]: fold's running totals, every so-far after each item (fold gives only the last). Example: [1, 2, 3, 4] scan [0, [a b | a + b]] gives [1, 3, 6, 10]"
  scan : [start f | cell fold [[start], [acc x | acc .. [f [acc (acc #count), x]]]] drop 1]
  #count-word : "how many numbered items, from 1 to the first gap; the core's #count is underneath (so this note is #count-word). Named fields aren't items, so a cell of only named fields (as from-pairs gives) counts 0: count its fields with pairs count (problem 4). Example: [[4, 5, 6] count, [a : 1, b : 2] count, [a : 1, b : 2] pairs count] gives [3, 0, 2]"
  count : cell #count
  #last : "the last numbered item. Example: [1, 2, 3] last gives 3"
  last : cell (cell #count)
  #is-empty : "true when there are no numbered items. Example: [[] is-empty, [1] is-empty] gives [true, false]"
  is-empty : (cell #count = 0)
  #fields-by-name : "On the core's pairs and from-pairs, a cell's fields named by texts: has, fields, without, group. A text names a field only through these."
  #has : "has name: true when the cell has a field of that name. Example: [a : 1] has \"a\" gives true"
  has : [name | cell pairs keep [k v | k = name] #count > 0]
  #fields : "the names of the cell's fields: numbered ones in order, then the rest by name. Example: [a : 1, b : 2] fields gives [\"a\", \"b\"]"
  fields : (cell pairs each [k v | k])
  #without : "without name: a copy without that field. Example: [a : 1, b : 2] without \"a\" gives [b : 2]"
  without : [name | cell pairs keep [k v | k != name] from-pairs]
  #with : "with [name, value]: a copy with that field changed, or added when there is none (for a field named by a text, as an event's part: write a field you can name as cell .. [name := value]). Example: [[a : 1, b : 2] with [\"a\", 5], [a : 1] with [\"c\", 3]] gives [[a : 5, b : 2], [a : 1, c : 3]]"
  with : [name value | if (cell has name) [cell pairs each [k v | [k, if (k = name) [value, v]]] from-pairs, cell .. ([[name, value]] from-pairs)]]
  #get : "get name: the field of that name (a text, or a number for a numbered one), or none when there is no such field (rule 6: forgiving at the edges). Example: [[a : 1] get \"a\", [4, 5] get 2, [a : 1] get \"b\"] gives [1, 5, [#none : true]]"
  get : [name | found : (cell pairs keep [k v | k = name]), if (found #count > 0) [found 1 2, none]]
  #unique : "each item once, in the order first seen. Example: [1, 2, 1, 3, 2] unique gives [1, 2, 3]"
  unique : (cell fold [[], [seen x | if (seen keep [s | s = x] #count > 0) [seen, seen .. [x]]]])
  #keyed : "index-by, count-by and sum-by give one field per key, in the order keys first appear; a key is a text that reads as a name, or a whole number from 1 (as from-pairs takes)"
  #index-by : "index-by f: one field per key f gives, holding the item with that key (the last, if there are several). Example: [[id : \"a\", n : 1], [id : \"b\", n : 2]] index-by [r | r id] b n gives 2"
  index-by : [f | ks : (cell each f), ks unique each [k | [k, (spread [1, cell #count, [i | if (ks i = k) [[cell i], []]]]) last]] from-pairs]
  #count-by : "count-by f: one field per key f gives, holding how many items have it. Example: [1, 2, 3, 4, 5] count-by [x | x mod 2 match [0, \"even\", any, \"odd\"]] gives [odd : 3, even : 2]"
  count-by : [f | ks : (cell each f), ks unique each [k | [k, ks keep [x | x = k] #count]] from-pairs]
  #sum-by : "sum-by [key, amount]: one field per key, holding the total of amount over the items with that key. Example: [[t : \"a\", n : 2], [t : \"b\", n : 1], [t : \"a\", n : 3]] sum-by [[r | r t], [r | r n]] gives [a : 5, b : 1]"
  sum-by : [key amount | ks : (cell each key), ks unique each [k | [k, spread [1, cell #count, [i | if (ks i = k) [[amount (cell i)], []]]] fold [0, [a b | a + b]]]] from-pairs]
  #take : "take n: the first n items, or all of them when there are fewer (rule 6: forgiving at the edges). Example: [1, 2, 3] take 5 gives [1, 2, 3]"
  take : [n | spread [1, n min (cell #count), [i | [cell i]]]]
  #drop : "drop n: the items after the first n. Example: [1, 2, 3] drop 2 gives [3]"
  drop : [n | spread [n + 1, cell #count, [i | [cell i]]]]
  #sort : "sort [a b | a < b]: a merge sort; equal ones keep their order; its merge splits in halves, so a long cell never goes deep. Example: [3, 1, 2] sort [a b | a < b] gives [1, 2, 3]"
  sort : [less |
    #before : "how many of xs (sorted) come before m: those less than m; an equal one keeps its place after m"
    before : [xs m | go : [lo hi | mid : ((lo + hi) / 2 floor), if (lo >= hi) [lo, if (less [xs (mid + 1), m]) [go [mid + 1, hi], go [lo, mid]]]], go [0, xs #count]]
    #split : "a's middle m, with what comes before it from both sides merged, then what comes after"
    split : [a b |
      half : ((a #count + 1) / 2 floor)
      m : a half
      j : before [b, m]
      (merge [a take (half - 1), b take j]) .. [m] .. (merge [a drop half, b drop j])
    ]
    merge : [a b | if (a #count = 0) [b, split [a, b]]]
    go : [xs | half : (xs #count / 2 floor), if (xs #count < 2) [xs, merge [go (xs take half), go (xs drop half)]]]
    go cell
  ]
  #place-of : "place-of f: the place (1, 2, …) of the first item f says true to, or none when no item passes; it stops looking once one passes. Example: [[\"a\", \"b\", \"c\"] place-of [x | x = \"b\"], [1, 2] place-of [x | x > 5]] gives [2, [#none : true]]"
  place-of : [f |
    go : [a b | mid : ((a + b) / 2 floor), if (a > b) [0, if (a = b) [if (f (cell a)) [a, 0], (l : go [a, mid], if (l > 0) [l, go [mid + 1, b]])]]]
    p : go [1, cell #count]
    if (p = 0) [none, p]
  ]
  #find : "find f: the first item f says true to, or none when no item passes (write else after it for something to use instead). Example: [[3, 8, 12] find [x | x > 5], [3] find [x | x > 5] else 0] gives [8, 0]"
  find : [f | p : (cell place-of f), if (p = none) [none, cell p]]
  #has-any : "has-any f: true when f says true to at least one item. Example: [[3, 8] has-any [x | x > 5], [3] has-any [x | x > 5]] gives [true, false]"
  has-any : [f | cell place-of f != none]
  #take-until : "take-until f: the items before the first one f says true to (all of them when none does). Example: [1, 2, 7, 3] take-until [x | x > 5] gives [1, 2]"
  take-until : [f | p : (cell place-of f), if (p = none) [cell, cell take (p - 1)]]
  #total-of : "total-of f: the sum of what f gives for each item (a cost, a duration). Example: [[cost : 1200], [cost : 350]] total-of [r | r cost] gives 1550"
  total-of : [f | cell fold [0, [a x | a + (f x)]]]
  #reversed : "the items in the other order (newest first, after a sort-by on the date). Example: [1, 2, 3] reversed gives [3, 2, 1]"
  reversed : (n : cell #count, spread [1, n, [i | [cell (n - i + 1)]]])
  #sort-by : "sort-by f: the items in order of the key f gives each (a date, a name, a number), least first; equal keys keep their order. For several keys, f gives them in a cell, the first deciding and the next only among equals: [r | [r rank, r due]]. For most first, add reversed after. f is sent each item once. Example: [[[n : \"b\", d : 2], [n : \"a\", d : 2], [n : \"c\", d : 1]] sort-by [r | r d] each [r | r n], [[2, \"x\"], [1, \"y\"], [1, \"a\"]] sort-by [p | [p 1, p 2]]] gives [[\"c\", \"b\", \"a\"], [[1, \"a\"], [1, \"y\"], [2, \"x\"]]]"
  sort-by : [f | cell each [x | [f x, x]] sort [a b | a 1 is-before (b 1)] each [p | p 2]]
  #is-before : "is-before other: true when this comes first in order: numbers by size, texts (and dates kept as 2026-12-05) as a dictionary orders them, cells item by item (the first that differs decides, a shorter one first when they agree). Example: [3 is-before 5, \"b\" is-before \"a\", [1, \"b\"] is-before [1, \"c\"], [1] is-before [1, 0]] gives [true, false, true, true]"
  is-before : [other |
    n : (cell #count min (other #count))
    go : [i | if (i > n) [cell #count < (other #count), if (cell i = (other i)) [go (i + 1), cell i is-before (other i)]]]
    go 1
  ]
  #is-in : "x is-in xs: true when one of xs's items equals x (on every kind). Example: [\"Closed\" is-in [\"Open\", \"Closed\"], 4 is-in [1, 2], [1] is-in [[1], [2]]] gives [true, false, true]"
  is-in : [xs | xs has-any [x | x = cell]]
  #else : "v else d: d when v is none (a field get didn't find), otherwise v; d is only worked out when it's used. Example: [[a : 1] get \"b\" else 0, [a : 1] get \"a\" else 0] gives [0, 1]"
  else : [~d | if (cell = none) [d, cell]]
  #map-values : "map-values f: a copy with each field's value changed by f, its name kept (a gene's numbers scaled). Example: [w : 2, h : 3] map-values [v | v * 10] gives [h : 30, w : 20]"
  map-values : [f | cell pairs each [p | [p 1, f (p 2)]] from-pairs]
  #each-field : "each-field f: f sent each field's name and value, the results in a cell. Example: [w : 2, h : 3] each-field [name value | name .. \" \" .. value] gives [\"h 3\", \"w 2\"]"
  each-field : [f | cell pairs each [p | f [p 1, p 2]]]
]

literal-number : literal-number .. [
  match : [~pairs | match-in [number, ~pairs]]
  #% : "a number's percent. Example: 15 % gives 0.15"
  % : (number / 100)
  #mod : "mod n: the remainder; its sign follows the divisor; mod 0 is an error, as dividing by zero is. Example: [17 mod 5, -1 mod 5] gives [2, 4]"
  mod : [n | if (n = 0) [fail "{number} mod 0: dividing by zero has no answer. Check the divisor first: if (n = 0) [none, x mod n]", number - (n * (number / n floor))]]
  #times : "n times f: [f 1, …, f n]. Example: 3 times [i | i * i] gives [1, 4, 9]"
  times : [f | spread [1, number, [i | v : f i, [v]]]]
  #max : "the larger of the two. Example: 3 max 5 gives 5"
  max : [n | if (number > n) [number, n]]
  #min : "the smaller of the two. Example: 3 min 5 gives 3"
  min : [n | if (number < n) [number, n]]
  #is-in : "x is-in xs on a number. Example: 4 is-in [1, 4] gives true"
  is-in : [xs | xs has-any [x | x = number]]
  #else : "a number is never none, so else gives the number. Example: 3 else 0 gives 3"
  else : [~d | number]
  #is-before : "a number comes first when it is smaller. Example: 3 is-before 5 gives true"
  is-before : [other | number < other]
]

literal-text : literal-text .. [
  match : [~pairs | match-in [text, ~pairs]]
  #lines : "the text split at each new line. Example: \"a\\nb\" lines gives [\"a\", \"b\"]"
  lines : (text split "\n")
  #words : "the text split at spaces, blanks dropped. Example: \" a  b \" words gives [\"a\", \"b\"]"
  words : (text split " " keep [w | w != ""])
  #is-empty : "true for the text with nothing in it. Example: [\"\" is-empty, \"a\" is-empty] gives [true, false]"
  is-empty : (text count = 0)
  #number : "the number the text spells: digits, with a minus sign first and one decimal point allowed (a head count, a temperature, a price typed into a box); a text that isn't a number gives none; more than 308 digits is an error. Example: \"-4.5\" number gives -4.5"
  number : (
    cs : (text split "")
    neg : (cs #count > 0 and (cs 1 = "-"))
    b : (if (neg) [spread [2, cs #count, [i | [cs i]]], cs])
    ds : (b keep [c | c != "."] each [c | c match ["0", 0, "1", 1, "2", 2, "3", 3, "4", 4, "5", 5, "6", 6, "7", 7, "8", 8, "9", 9, any, -1]])
    after : (b fold [[false, 0], [s c | if (c = ".") [[true, s 2], [s 1, s 2 + (if (s 1) [1, 0])]]]] 2)
    n : (if (ds #count > 308) [fail "a text of {ds #count} digits is too big to hold as a number (the largest is about 10^308). Check its length first: if (t count > 300) [none, t number]", ds fold [0, [a d | a * 10 + d]] / (after times [i | 10] fold [1, [a x | a * x]])])
    if (ds #count = 0 or (b keep [c | c = "."] #count > 1) or (ds keep [d | d < 0] #count > 0)) [none, if (neg) [0 - n, n]]
  )
  #is-in : "x is-in xs on a text. Example: \"Closed\" is-in [\"Open\", \"Closed\"] gives true"
  is-in : [xs | xs has-any [x | x = text]]
  #else : "a text is never none, so else gives the text (an empty one too). Example: \"a\" else \"x\" gives a"
  else : [~d | text]
  #is-before : "a text comes first as a dictionary orders it (so dates kept as 2026-12-05 too). Example: \"2026-12-05\" is-before \"2027-01-02\" gives true"
  is-before : [other | text < other]
]

#cases : "cases [pattern, step, pattern, step, …]: one word made from several shapes (Elixir's), for records: a record sent to it goes to the step after the first pattern whose fields it all has, equal (a pattern [status : \"Open\"] matches any record whose status is Open); any matches every record. No pattern matching is an error that names the record. Example: (ball : cases [[status : \"Open\"], [r | r trade], [status : \"Done\"], [r | \"us\"], any, [r | \"\"]], [ball [status : \"Open\", trade : \"Drywall\"], ball [status : \"Done\"], ball [status : \"Void\"]]) gives [\"Drywall\", \"us\", \"\"]"
cases : [ps |
  n : ps #count
  if (n / 2 floor * 2 != n) [fail "cases takes patterns and steps in pairs: this has {n} items. Write cases [[status : \"Open\"], [r | r trade], any, [r | \"\"]]", 0]
  fits : [p r | p = any or (p pairs keep [kv | r get (kv 1) != (kv 2)] #count = 0)]
  [r | go : [i | if (i > n) [fail "no case fits {r}: add a pattern for it, or end the cases with any, [r | …]", if (fits [ps i, r]) [ps (i + 1) r, go (i + 2)]]], go 1]
]
#allowed : "allowed texts: a field's allowed texts said once (Gleam's exhaustive cases), so a status can't be misspelt: is-allowed asks, every-case makes a word from a result for each text and stops at once when a text has no result (the writer's line, the missing text named), and the word it makes stops on a text that isn't allowed. Example: (statuses : allowed [\"Draft\", \"Open\", \"Closed\"], rank : (statuses every-case [\"Open\", 1, \"Draft\", 2, \"Closed\", 3]), [rank \"Draft\", statuses is-allowed \"Aproved\"]) gives [2, false]"
allowed : [texts | [
  texts : texts
  #is-allowed : "is-allowed t: true when t is one of the allowed texts"
  is-allowed : [t | t is-in texts]
  #every-case : "every-case [text, result, …]: a word giving each allowed text's result; every allowed text must have one"
  every-case : [ps |
    n : ps #count
    keys : ((n / 2 floor) times [i | ps (i * 2 - 1)])
    missing : (texts keep [t | t is-in keys = false])
    extra : (keys keep [k | k is-in texts = false])
    if (n / 2 floor * 2 != n) [fail "every-case takes texts and results in pairs: this has {n} items", if (missing count > 0) [fail "every-case has no result for {missing join ", "}: add \"{missing 1}\", and its result", if (extra count > 0) [fail "every-case has a result for {extra join ", "}, which isn't one of the allowed texts ({texts join ", "}): a misspelling?", [t | if (t is-in texts) [t match ps, fail "{t} isn't one of the allowed texts ({texts join ", "})"]]]]]
  ]
]]
