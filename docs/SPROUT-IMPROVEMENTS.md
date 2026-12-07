# Sprout 2.0: fifteen more language improvements (06DEC2026)

The owner asked for more language improvements. These come from reading the real Sprout written so far (the ten apps
in `2/apps/`, `2/editor/editor.sp`, `2/host/view.sp`, and rings 1 to 3: `lib.sp`, `ext.sp`, `batteries.sp`, about
3,800 lines), the review's rulings (`docs/REVIEW-SPROUT-2.md`), `2/sprout/NOTES.md`, the twenty experiments
(`2/experiments/REPORT.md`) and every round's Reflection in `docs/ROUNDS.md`. Every snippet marked "runs today" or
"gives" was run on both engines (compiled and the referee) through `2/experiments/run.js --one`; nothing in the repo
was changed.

Most valuable first. Each says what kind of change it is:

- **Library only**: a word in a ring, with its note and example. No rule changes. 7 of the 15 (numbers 1, 2, 5, 6, 7, 9 and 14).
- **Error or check only**: a better message, or a check that runs before the page does. No rule changes. 5 of the 15 (numbers 4, 8, 10, 13 and 15).
- **Compiler only**: how a cell is laid out in memory. Nothing a writer sees changes. 1 of the 15 (number 11).
- **Rule change**: the owner decides, one at a time. 2 of the 15 (numbers 3 and 12).

Nothing here brings back what the review rejected: no `not` or negative words, no precedence, no operators as special
syntax, no `self`, `left` or `@`, no text as a field name outside `pairs` and `from-pairs`, and no change travelling
out of a cell that takes a message.

## Two findings first

1. **`:=` doesn't appear once in the 3,800 lines of real Sprout.** Every change is written as a changed copy:
   `.. [` appears 387 times. The reason is shape. An update case is one step that must give a value, and `:=` isn't
   an expression. `(state view project := event is, state)` works today, but nobody writes it (number 3).
2. **About one line in every fifteen is spent on six missing words**: whether an item is in a cell (52 times), a
   default for a field that may be missing (68 `= none` checks), the first item that passes a test (21), a total
   (6), joining a cell of cells into one (7) and sorting by two keys (4 apps). Numbers 1, 2, 5, 6 and 9 add them.

---

## 1. `is-in` and `has-any`: is an item in a cell? (library only)

**The problem.** Asking whether something is in a cell takes four words and a cell with `|`, written 52 times, in
two forms that are easy to mix up (`count > 0` against `count = 0`).

**Evidence.**
- `ends keep [e | e = (r status)] count = 0` (`batteries.sp:4`, is-late).
- `ids keep [i | i = x] count > 0` (`path.sp:31`); `late keep [x | x = (i id)] count > 0` (`path.sp:43`).
- `firms keep [f | f = (c org)] count > 0` (`rfi.sp:20`); `personal keep [p | p = c] count > 0 and (may-see keep [m | m = role] count = 0)` (`pulse.sp:163`).
- `event on match ["open", true, "new", true, "version", true, any, false]` (`editor.sp:113`, and `:53` with six
  pairs): a `match` used as a set.
- Round 12's Reflection asked for `one-of [x, list]` ("the editor wrote a six-way `match`"). Round 15 asked again:
  "ring 3's `one-of` (still) would shorten the editor's update".

**The change.** Two question words (rule 3: a question starts with `is-` or `has-`):
- `x is-in xs`, on every kind: true when one of xs's numbered items `=` x.
- `xs has-any f`, on cells: true when f says true to at least one item.

Both are positive words. The "isn't in" case is the boolean picking its second field, as the review rules.

**Before and after.**
```
ends keep [e | e = (r status)] count = 0          →  if (r status is-in ends) [false, true]
state : if (event on match ["open", true, "new", true, "version", true, any, false]) [drafting …, before]
                                                   →  state : if (event on is-in ["open", "new", "version"]) [drafting …, before]
s answerers keep [n | n = name] count > 0          →  s answerers has-any [n | n = name]
```
A three-line version of both runs today in a page (`literal-cell : literal-cell .. [is-in : [xs | xs keep [x | x = cell] count > 0], …]`).

**Cost.** Library: four lines across ring 1's four kinds, two notes with examples, and a faster version underneath
held to the Sprout one by the random test (rule 8). Compiler and referee: none. Editor: none.
Text's existing `includes` (a text holds a part) keeps its meaning. On a cell, `is-in` asks the other way round,
from the item, so the two never collide (rule 2).

---

## 2. `else`: a default for a field that may not be there (library only)

**The problem.** A field read with `get` gives `none` when it isn't there. Turning that into a usable value takes
`if (v = none) [default, v]`, written 68 times. Six files define their own helper for it, each under a different
name. This is the clearest case in the code of one thing written three ways.

**Evidence.**
- `text-of : [v | if (v = none) ["", "{v}"]]` (`pulse.sp:28`).
- `num : [v | if (v = "" or (v = none)) [0, v]], text : [v | if (v = none) ["", v]]` (`batteries.sp:258`, defined
  again at `:251`).
- `f : [k | v : r get k, if (v = none) ["", "{v}"]]` (`batteries.sp:225`); `said` (`view.sp:63`); `id-of`
  (`pulse.sp:64`); `label-of` (`pulse.sp:126`); `forms-of` (`pulse.sp:130`).
- `who : if (v get "logged-by" = none) ["", v get "logged-by"]` (`batteries.sp:285`) reads the field twice.
- `text : if (typed = none) ["", typed]` (`rfi.sp:147`, `submittals.sp:120`, `:121`).
- Round 12's Reflection: "a field read from an event that may lack it fails, so the host had to send `again : false`
  on every first begin; an optional field (`event again or false`) would help". `pulse.sp:54` writes
  `e get "again" = true`. Rounds 8 and 9: "a record missing a field fails on `r answer`".
- `x get "b" or 0` stops ("none has no field or"): the obvious spelling doesn't work.

**The change.** `v else d`, on every kind: d when v is `none`, otherwise v. And `v is-blank`, on every kind: true for
`none`, `""` and `[]`. CORE stores empty fields as `""`, and every `num` helper above treats `""` like `none`, so that
case needs a word too. The owner's rule that asking for a missing field is an error stands: `else` only shortens what
comes after `get`.

**Before and after.**
```
v : r get "status", s : if (v = none) ["", "{v}"]        →  s : r get "status" else ""
who : if (v get "logged-by" = none) ["", v get "logged-by"]  →  who : v get "logged-by" else ""
if (e get "again" = true and (s thread != "")) …          →  if (e get "again" else false and (s thread != "")) …
num (p get "budget")   (with num defined locally)         →  p get "budget" else 0
```
`else` runs today as a page-level extension (one line on each kind).

**Cost.** Library: one word on each of the four kinds, plus `is-blank`. Six local helpers are deleted, and that deletion
is the "no cruft" count. Compiler, referee and editor: none. Watch for: a record with its own field called `else`
wins over the word, as a record's own `count` already does.

---

## 3. Round brackets that end in a change give the changed name (rule change: the owner decides)

**On trial since 06DEC2026, wider than proposed here** (the owner: "We should try to make : and := an expression"): every
change gives the name's new value and every `:` its value, not only a change at the end of round brackets. The review's
section 1 has the meaning; the RFI and punch list apps use it.

**The problem.** An update case has to be one step that gives a value, so `:=` (not an expression, by the owner's
ruling) can't be used there. Every app writes the change by hand as a copy instead. That is the very form the review
replaced with `rfi status := "closed"` ("Readable").

**Evidence.**
- Zero `:=` in `2/apps/*.sp`, `editor.sp`, `view.sp`, `lib.sp`, `ext.sp`, `batteries.sp`; `.. [` 387 times.
- `"project", state .. [view : state view .. [project : event is]]` in 9 update cases (rfi, punch, change-orders,
  daily, minutes, submittals, toolbox-talks, path, pulse). One level deeper it is
  `p .. [priced : p priced .. […]]` inside `s .. [plan : …]` (`path.sp:82`).
- Pulse's `s1 :`, `s2 :`, `s3 :` chains (`pulse.sp:53–56`, `:209`, `:215–221`): a new name per change, because the
  writer didn't reach for `:=`.
- `(x a := 1)` stops: "this cell gives no value" (experiment 12 found it too).
- `(state view project := event is, state)` already works: the changes stay inside the round brackets and the last
  step gives the value. It's just long enough that nobody uses it.

**The change.** When the last step inside round brackets is a change (`name path := value`, or a method that changes,
like `rfi close`), the round brackets give that name's new value. `:=` is still not an expression anywhere else.
This extends NOTES 8 ("a run's value ... unless it's a method that changed the cell that got it (then the changed
cell)") from methods to round brackets.

**Before and after.**
```
"project", state .. [view : state view .. [project : event is]]
                                     →  "project", (state view project := event is)
s .. [plan : p .. [priced : p priced .. [[id : i id, …]]]]
                                     →  (s plan priced := s plan priced .. [[id : i id, …]])
s1 : s .. [today : e today, …]
s2 : if (…) [s1, s1 .. [thread : channel s1]]        →  s := s .. [today : e today, …]   (already allowed on an input)
```

**Cost.** Compiler and referee: a few lines each (the value of a round bracket whose last step is a change). Editor:
none. Docs: the `:=` manual page the review asked for gains one paragraph.

**If the owner says no**, there is a library-only alternative: `with`, a merge that goes one level down into named
records, so `state with [view : [project : event is]]` keeps the view's other fields. It's weaker, because a path
chosen at run time (`s plan rows k odds`) still needs a copy at each level.

---

## 4. `and` and `or` that fail only for some data (check only)

**The problem.** With no precedence, `a = 1 and r status = "Open"` runs as `((a = 1) and r) status = "Open"`. When the
left side is true, this happens to give the right answer. When it's false, it stops with a message that doesn't
mention brackets. So a test can pass while the same line fails on site.

**Evidence.**
- `r : [status : "Closed", due : 3]`, `r status = "Open" and r due < 5` stops with "false has no field due". With
  status "Open" the same line gives `true`. `a = 1 or r status = "Open"` stops with "true has no field status".
- The experiments' "Smaller things": "`and`/`or` with comparisons need brackets on every right side; the spot most
  likely to go wrong". Rounds 1 to 8 Reflection: "`and` and `or` need brackets on their right side". Experiment 16:
  "`b start < (a start) or (… and (…))` hard to read".
- The review (section 4, item 8) already put the fix in the right place: "With no operators this cannot be a core rule;
  it would be an editor or formatter check on the maths names."
- Every one of the real files gets it right (`and (…)` everywhere). The cost is in what an LLM or a newcomer writes first.

**The change.** No new rule. Two checks:
- At check time, when `and` or `or` is followed by a bare name and then more words in the same step, say so before the
  page runs: "line 4: `and` takes only `r`; the rest (`status = "Open"`) is then sent to what and gives. Write
  `and (r status = "Open")`." The editor offers the brackets as a fix.
- In the library, `and` and `or` check that their held right side gave `true` or `false`
  (`and : [~b | if (boolean) [b must-be-boolean, false]]`). Then the true branch fails too, with the same plain message,
  instead of quietly giving an answer.

**Before and after.**
```
r status = "Open" and r due < 5       today: right when Open, "false has no field due" when Closed
                                      after: at check time, "and takes only r; write and (r due < 5)"
```

**Cost.** Check: a small scan of each step's words in the reader (`read.js`), shared by both engines. Library: two
lines. Editor: one quick fix. No rule change.

---

## 5. `find`, `place-of` and `places`: the item, or its number, that passes a test (library only)

**The problem.** Finding one record by id is `(xs keep [x | x id = id]) 1` (21 times). It fails with a library message
when there is none, and it scans the whole cell. Finding *where* an item is, so that `:=` can change it, is
`xs count times [i | i] keep [i | …]` (9 times). Without its number, the owner's 05DEC2026 rule (`:=` along a path
follows a name's number) can't be used to change an activity by id.

**Evidence.**
- `r : f ((s rfis keep [x | x id = id]) 1)` (`rfi.sp:49`), the same in `change-orders.sp:211`, `punch.sp:285`,
  `path.sp:106`, `pulse.sp:226`, `editor.sp:61`.
- `r : s records keep [x | x id = t], if (r count = 0) [t, …r 1…]` (`pulse.sp:45`, `:174`, `:262`;
  `batteries.sp:271`).
- `quoted : qs count times [i | i] keep [i | i mod 2 = 0] each [i | qs i]` (`pulse.sp:85–86`); `at : [x | p : ws count
  times [i | i] keep [i | ws i = x], if (p count = 0) [0, p 1]]` (`pulse.sp:143`).
- `r .. [crews : r crews each [c | if (c trade = trade) [c .. [heads : heads], c]]]` (`daily.sp:53`): the whole cell
  rebuilt to change one crew.
- Experiment 19: "Nothing can change a place chosen at run time … except a method on the element or rebuilding with
  `each`". The owner fixed the rule. The word that gives the place is still missing.

**The change.** Three words on cells (rule 6: forgiving at the edges):
- `xs find f`: the first item f says true to, or `none`.
- `xs place-of f`: its number, or 0.
- `xs places f`: the numbers of every item f says true to.

**Before and after.**
```
r : (s rfis keep [x | x id = id]) 1                   →  r : s rfis find [x | x id = id]
r .. [crews : r crews each [c | if (c trade = trade) [c .. [heads : heads], c]]]
                                                      →  (k : r crews place-of [c | c trade = trade], r crews k heads := heads, r)
qs count times [i | i] keep [i | i mod 2 = 0] each [i | qs i]   →  qs places [q | …]   (or: qs keep-at [i | i mod 2 = 0])
```
All three run today as page-level extensions.

**Cost.** Library: three words, three examples. A faster version can stop at the first match. Compiler and referee:
none. The catalogue's text `find` should then mean the same thing on a text (the first place a part is found), to keep
rule 2.

---

## 6. `sort-by` and `reversed`: sort by keys, not by a hand-written comparison (library only)

**The problem.** Sorting by a rank and then a date is a comparison that has to be written exactly right. The same one
appears in four apps. Sorting newest first means flipping `<` to `>`, which is easy to get backwards.

**Evidence.**
- `in-order : [rfis | rfis sort [a b | rank a < (rank b) or (rank a = (rank b) and (a due < (b due)))]]`: the same
  line in `rfi.sp:122`, `punch.sp:46`, `submittals.sp:68` and `change-orders.sp:74` (by id).
- 13 single-key sorts written as `sort [a b | a start < (b start)]`; newest first as `sort [a b | a on > (b on)]`
  (`minutes.sp:116`, `toolbox-talks.sp:79`, `daily.sp:149`).
- `text-of (a get by) < (text-of (b get by))` (`pulse.sp:166`): the key read twice.
- Experiment 16: "Ordering test … hard to read".

**The change.** `xs sort-by keys`: keys is a cell of cells with `|`, each giving a key. It sorts by the first key, then
by the next among equals, and is stable. `xs reversed`: the items in the other order. `sort [a b | …]` stays for
orders that aren't keys.

**Before and after.**
```
rfis sort [a b | rank a < (rank b) or (rank a = (rank b) and (a due < (b due)))]
                                         →  rfis sort-by [rank, [r | r due]]
mine sort [a b | a on > (b on)]          →  mine sort-by [[t | t on]] reversed
```
`sort-by` runs today in eight lines of Sprout on top of `sort`.

**Cost.** Library: two words. A faster `sort-by` works each key out once per item instead of once per comparison
(the referee's sort is the slow word now: NOTES, Speed). Compiler, referee and editor: none.

---

## 7. `put`: one field, named by a text, changed in a copy (library only)

**The problem.** A text box sends the field it's for as a text (`part : "title"`), and the owner rules that a text names
a field only through `pairs` and `from-pairs`. So every form writes `([[event part, event text]] from-pairs)`
(16 times). The "draft" and "pick" update cases are still duplicated in four apps, even though `said` (round 13)
was made to remove them.

**Evidence.**
- `"draft", state .. [draft : state draft .. ([[event part, event text]] from-pairs)]` and
  `"pick", state .. [draft : state draft .. ([[event part, event is]] from-pairs)]` (`punch.sp:53–54`,
  `change-orders.sp:61–62`, `submittals.sp:75–76`, `toolbox-talks.sp:45–46`). The same shape with `event id` in
  `rfi.sp:105` and `submittals.sp:80`, and on a record in `daily.sp:86–87` and `rfi.sp:64`.
- Round 11's Reflection: "a text box sends `text` and a choice sends `is`, so two update cases … do one thing … would
  remove a whole class of mistake."

**The change.** `cell put [name, value]`: a copy with the field named by the text (or number) name set to value. It's
written on `from-pairs`, so it stays inside the owner's ruling. It is a verb that gives a changed copy (rule 3).

**Before and after.**
```
"draft", state .. [draft : state draft .. ([[event part, event text]] from-pairs)]
"pick",  state .. [draft : state draft .. ([[event part, event is]] from-pairs)]
                       →  "draft", state .. [draft : state draft put [event part, said event]]
                          (one case; the forms send on : "draft" from both text boxes and choices)
```
With number 3: `(state draft := state draft put [event part, said event])`.

**Cost.** Library: one line. Four apps lose a case each (no cruft). Compiler and referee: none.

---

## 8. A failing test says what it got (error only)

**The problem.** A test step that ends in `=` fails with "this test gives false". It doesn't show what the left side
was. A person, or an LLM fixing the page, has to run the step again by hand to find out.

**Evidence.**
- `2/host/worker.js:136`: ``new S.Fail(`this test gives ${S.show(…)}`)``.
- Almost every test in the apps is `… = expected`. Many compare a whole cell, so "false" says nothing about which
  field is off: `history-of [log-for-tests, labels] each [h | [h when, h who, h what]] = [[…], […]]` (`rfi.sp:239`),
  pulse's five-step report tests (`pulse.sp:326–330`).
- The experiment 20 table scores messages for "a language model": this is the case where the model has nothing to go
  on.

**The change.** When a test step's last message is `=`, keep both sides and say them, and say where they first differ:
"line 239: gives [["12APR2027 10:05", "Luc Gagnon", […]], …], expected …: they differ at 1 2 ("Luc Gagnon" against
"Luc Gagon")". Since `=` is an ordinary name, the check only needs to remember the value that `=` was sent to.

**Cost.** Host and editor: the tests' runner, plus a "where they differ" walk over two cells (about 20 lines of
JavaScript, the same for both engines). Language and library: none.

---

## 9. `total`, `total-of`, `largest`, `smallest`, `flat` (library only)

**The problem.** The library's own catalogue promises `total` (rule 3's example of a noun), but it isn't built. Sums,
largest and smallest, and joining a cell of cells are each written out with `fold`, whose two inputs experiment 20
found people give the wrong way round.

**Evidence.**
- Sums: `fold [0, [a b | a + b]]` and `fold [0, [s x | s + x]]` (6, e.g. `batteries.sp:180`, `:188`, `:201`;
  `pulse.sp:306`). Change orders makes its own `total : [cs | cs fold [0, [t c | t + (if (c value = "") [0, c value])]]]`
  (`change-orders.sp:24`). `on-site` in `daily.sp:42` does the same over head counts.
- Joining: `fold [[], [a b | a .. b]]` (7: `batteries.sp:62`, `:72`, `:247`; `rfi.sp:69`; `pulse.sp:59`; `view.sp:65`).
- Largest and smallest: `fold [0, [m x | m max x]]`, `fold [es 1 + …, [m x | m max x]]`, `fold [sch end, [m r | m min (r at)]]`
  (`batteries.sp:109`, `:112`, `:119`; `path.sp:89`); `acts fold ["", [m a | if (a finish > m) [a finish, m]]]`
  (`batteries.sp:261`) for the latest date.
- Experiment 20: "fold inputs swapped → 'fold: 0 takes no message'". Round 14's Reflection asked for statistics words.

**The change.** On cells: `~total`, `total-of f`, `~largest`, `~smallest` (by `<`, so dates as texts work too;
`none` on an empty cell), and `~flat` (the cell's items, each a cell, joined with `..`).

**Before and after.**
```
a risks fold [0, [s j | s + (f j)]]          →  a risks total-of [j | f j]
… fold [[], [a x | a .. x]]                  →  … flat
acts fold ["", [m a | if (a finish > m) [a finish, m]]]   →  acts each [a | a finish] largest
```

**Cost.** Library: five words, each a line on `fold`. The numbers strategy (wasm) already runs sums, so `total` of
numbers can go to it directly. Compiler and referee: none.

---

## 10. `if` and `match` shapes checked before the page runs (check only)

**The problem.** Three mistakes in `if` and `match` show up only when the data takes the branch that's wrong. A long
chain of `if`s in the "else" field ends in a run of closing brackets nobody can count.

**Evidence.**
- Experiment 20: `if (x > 1) ["big"]` stops only when x is 1 or less ("false picks field 2, and this cell has 1").
  `status match ["open", 1, "closed", 2, "void"]` (an odd count) is found only when the match runs.
  `r status match ["Closed", 1, "Done", 2]` with no `any` stops only for an Open record.
- `pulse.sp:149–157`: nine nested `if`s in `follow`, the last line ending `none]]]]]]]]]`.
- `true match` already does this job in one flat cell (`editor.sp:19`, `:158`), but pulse didn't reach for it.

**The change.**
- At check time, when `if`'s cell is written in place with one field, or `match`'s with an odd count, say so with the
  line: "this `if` has only a true field: add the false one, or `nothing`".
- A `match` written in place with no `any` gets a quiet warning: "Open matches nothing here".
- The formatter offers to turn an `if` whose false field is another `if`, three deep or more, into `true match`.

**Before and after.**
```
if (at "less" > 0) [rep .. […],
if (at "more" > 0) [rep .. […],
… none]]]]]]]]]
           →  true match
                at "less" > 0, rep .. […]
                at "more" > 0, rep .. […]
                …
                any, none
```

**Cost.** Check: `read.js` already knows a cell written in place and its field count (it counts `match` pairs at run
time in `lib.sp:14`). Formatter: one rewrite. No rule change.

---

## 11. Records of numbers kept as fast as a flat cell (compiler only)

**The problem.** To stay fast (round 16: "numbers in a flat cell are less readable but stay fast"), ring 3 keeps risks
as four numbers each and odds as 65 numbers per activity, and reads them by hand-worked place numbers. This is the most
error-prone Sprout in the repository, and none of it is checked by name.

**Evidence.**
- `fired : [rs n r draw | rs count / 4 times [j | if (draw [r, n + j] < (rs (j * 4 - 3))) [rs (j * 4 - 2), 0]]]`
  (`batteries.sp:176`); `rs (j * 4 - 1)` (`:188`); `if (rs (j * 4) < 1)` (`:180`).
- `k : i - 1 / 65 floor + 1, b : i - 1 mod 65` (`batteries.sp:194`); `h (o + 1 + b)` (`:201–202`).
- Round 16's Reflection: "one record handed in, or one `=`, sends a whole word back to JavaScript, 18 to 270 times
  slower".
- The owner's ruling (review, section 2): "in memory the runtime may keep it however is fastest (typed arrays,
  objects, plain arrays, combinations), invisible to Sprout".

**The change.** No change to the language. The compiler keeps a cell whose items are records with the same number
fields as one typed array per field (a column each), so `r chance` costs what `rs (j * 4 - 3)` costs now, and the
numbers strategy (wasm) can take it. Ring 3 then writes risks as `[chance, days, cost, on]` records again.

**Before and after.**
```
rs count / 4 times [j | if (draw [r, n + j] < (rs (j * 4 - 3))) [rs (j * 4 - 2), 0]]
          →  rs count times [j | k : rs j, if (draw [r, n + j] < (k chance)) [k days, 0]]
```

**Cost.** Compiler: a layout and its guards (the largest item here; the harness's strategies and the random test hold
it to the referee). Referee, library and editor: none, apart from ring 3 rewritten to use names.

---

## 12. Long texts written over several lines (rule change: the owner decides)

**The problem.** A text can't be wrapped in the source without putting new lines into it. So every app's `about` and
many notes are one line of 600 to 1,159 characters. On a phone that is a sideways scroll, and in a diff it's one
changed line.

**Evidence.**
- Lines over 200 characters: pulse 48 (longest 1,159), batteries 53 (979), path 29 (1,072), rfi 21 (882), daily 15
  (814).
- Experiment 10: "long text can't be wrapped in the source". Round 15's Reflection: "long lines on a phone scroll
  sideways and there is no find". Round 11: "finding a word in a long line on a phone".
- `editor.sp:3–5` uses a text with real new lines on purpose (paragraphs), so "fold every new line" can't be the
  rule.

**The change.** Inside a text, a `\` at the end of a line joins it to the next, dropping the new line and the next
line's indent, as `\n` and `\{` already are escapes (`read.js:39`). A text without `\` keeps its new lines. Canonical
text and hashes see the joined text, so wrapping never changes a value.

**Before and after.**
```
about : "The RFIs of the project in view, CORE's own (one store, decision 80): raise one, send it to the person … made up."
   →
about : "The RFIs of the project in view, CORE's own (one store, decision 80): raise one, \
  send it to the person who can answer it, record the answer, close it. \
  …"
```

**Cost.** Reader: a few lines in `read.js`'s text scanner (both engines share it). Formatter: wrap notes and `about`
at a width. Editor: none. It's a reader rule, so the owner decides.

---

## 13. A field's allowed texts declared once, and checked (check only, with a note convention)

**The problem.** Statuses, causes and kinds are texts compared with `=` all over each app. A typo such as `"Aproved"`
gives `false` and no error: the most silent mistake left in the language.

**Evidence.**
- `is-late` lists ten statuses by hand (`batteries.sp:4`). `holds-work` compares about twenty status texts
  (`batteries.sp:233–239`).
- `rank : [c | c status match ["Draft", 1, "Priced", 2, "Pending", 3, "Approved", 4, any, 5]]` (`change-orders.sp:73`).
  The choices row offers `["all", "pending", "Approved", "Rejected"]` (`:88`), and `pending` and `"pending"` are
  told apart only by case.
- `answer`'s `"many"`, `"count"`, `"number"` (`pulse.sp:200`): plain words, rightly. The check below must not touch
  those.

**The change.** A page states a field's texts in a note that is data, as the review wants notes to be:
`#status-is : ["Draft", "Priced", "Pending", "Approved", "Rejected"]`. When it's there, the check flags any text
literal compared with `=`, `!=`, `match` or `is-in` against that field (`c status = "Aproved"`) that isn't one of
them. LLMs read the same note when they write a step.

**Before and after.**
```
c status = "Aproved"        today: false, every time, silently
                            after: "line 42: Aproved isn't one of status's texts (#status-is): Approved?"
```

**Cost.** Check: a pass over steps of the form `x field = "…"`, together with number 4's scan. Library: none. No rule
change: `#` notes already are fields.

---

## 14. `until` and `first-where`: the loops written by hand (library only)

**The problem.** Two shapes of recursion are written again and again: "repeat until nothing changes" and "search a
sorted range by halves". Each copy is a place to get an end condition wrong, and none of them can pause (experiment
17: compiled code pauses only between top-level steps).

**Evidence.**
- By halves: sort's `before` (`lib.sp:72`) and `pert-table`'s `find` (`batteries.sp:144`), the same search with
  different names.
- Until nothing changes: network's `level` (`batteries.sp:76`), the calendar's `date-at` `go` (`:53`), `ln`'s `up`
  (`ext.sp:47`).
- Experiment 03: "no loop word, so 'nth working day' makes a run of days and keeps the working ones". Experiment 02:
  "Search in a sorted cell?" Experiment 17: "Should a long `fold` be a place a turn can end?"

**The change.**
- `start until [step, done]`: step sent the value again and again, until done says true. It stops with a plain error
  after the depth limit.
- `[lo, hi] first-where f`: the first whole number from lo to hi that f says true to, by halves, when f is false and
  then true along the range.

Both are written in Sprout, with faster versions underneath, and can become places a long run pauses.

**Before and after.**
```
level : [lv tries | next : levels-pass [ps, lv], if (next = lv) [lv, if (tries > n) [fail "…", level [next, tries + 1]]]]
       →  lv : (n times [i | 0]) until [[v | levels-pass [ps, v]], [a b | a = b]]
find : [u a b | mid : a + b / 2 floor, if (a >= b) [a, if (cum (mid + 1) / total < u) [find […], find […]]]]
       →  [1, g] first-where [i | cum (i + 1) / total >= u]
```

**Cost.** Library: two words. Compiler: optional, a loop with a pause point in place of the recursion. Referee: none.

---

## 15. Three messages the owner has already ruled on or that the code asks for (error only)

**The problem.** Three mistakes still give messages that name the symptom, not the cause.

**Evidence and change.**
1. **A field made above hides an outer name.** The owner ruled on 06DEC2026 that the error should say so in plain
   words. It doesn't yet: `spent : [100, 200]`, `k : 2`, `[spent : spent k, over : spent k > 150]` still stops with
   "200 has no field k". The message should be: "spent here is the field just made above, not the outer spent". Round
   17 lost a bug to the same thing (`[cols : cols each label, rows : … cols …]`).
2. **A quantity after a number.** `1.05 * (2 m)` stops with "* takes a number, not [#kind : "quantity", amount : 2,
   power : 1, ~m : measure [a…" (experiment 13). That shows the whole quantity cell and doesn't give the fix. It
   should say: "* on a number takes a number; a quantity goes first: write 2 m * 1.05". Showing a quantity as
   `2 m` in every message (experiment 13 asked for `756.1 m3`) would help everywhere.
3. **A text that doesn't join on its right.** `2026 .. ""` stops with "2026 has no field .." (experiment 8), while
   `"" .. 2026` works. It should say: "a number doesn't join with ..; write "{2026}" or put the text first".

**Cost.** Errors only: the first is in both engines' name lookup (where the field being made is known). The second and
third are the kinds' own `fail` texts in `ext.sp` and the core. No rule changes.

---

## Considered and left out
- **Turning code off** (NOTES 13: "`#` notes run … How should code be turned off now?"). `~` already does it:
  `~old : nosuch + 1` is never worked out (tried: the page runs). The editor could offer "turn off" as adding `~`.
  This is an editor action, not a language change, so it isn't counted among the fifteen.
- **Optional pieces of a text** (`{if (c submitted = "") ["", ", sent {…}"]}`, 19 times). This is real, but every
  proposal tried read worse than what's there.
- **The save-and-hold helper** (`change` in rfi, change-orders, daily, punch). This is an app pattern for ring 3 or
  the host, not a language change.
- **The depth limit differing between the engines** (experiment finding 2) is a defect to fix, not an improvement.

---

# Every error Sprout and the host give today (the owner: the best error messages ever)

This covers every `fail` in `2/sprout/read.js`, `compile.js`, `core.js` (the referee, which has the same messages as
`compile.js` word for word), `rings.js`, `lib.sp`, `ext.sp`, `batteries.sp`, `2/host/loop.js` and `2/host/worker.js`.
Each message below was produced by a small program on the compiled engine, unless marked "(from the code)".

Each one is rated for a person on site (P) and for a language model (L):
- **clear**: says what to do.
- **fair**: says what happened, not what to do.
- **unclear**: names the symptom, not the cause.
- **poor**: misleading, or no way forward.

The worst come first.

Two things apply to every message today, and the standard below fixes both:
- **Only the line is given.** The reader knows each word's column (`read.js:57`, `col`), but the message drops it.
  The editor strips even "line N:" (`worker.js:84`, `plain`). Nobody is shown the step with the spot marked.
- **Values are shown cut off at 60 characters** (`compile.js:442`, `brief`), from the front. A record shows as
  `[a : 1, b : [c : [d : [1, 2, 3, …]]], e …`, which hides the fields that matter.

## Worst first

| # | When | Message today | P | L | Rewrite |
|---|---|---|---|---|---|
| 1 | A tail call that never ends (`go : [n \| go (n + 1)]`, compiled) | Fixed in round 29 (decision 96): a tail call counts, so it stops after 100 calls with the line and a case that stops as the fix. Before: none: it runs until the host's clock stops it (`worker.js:76`, "this ran for … s without finishing (a run that never ends?), so it was stopped"); in a plain run it never stops. The referee says "deeper than 400 calls" (experiment finding 2) | poor | poor | "line 1: go sends itself again and again (n is 1, 2, 3, … 10,000 now) and never stops: give it a step where it gives a value without sending go, as in if (n > 10) [n, go (n + 1)]". Both engines count tail sends against a limit for the message, though not for depth |
| 2 | `and`/`or` with an unbracketed right side, the false branch (`r status = "Open" and r due < 5`) | "false has no field due" | poor | unclear | Number 4 above, at check time: "line 3: and takes only r here, then due is sent to what and gives. Bracket the right side: … and (r due < 5)" |
| 3 | The same, the true branch of `or` | "true has no field status" | poor | unclear | As 2 |
| 4 | A field made above hides an outer name (`[spent : spent k, over : spent k > 150]`) | "200 has no field k" | poor | poor | "line 3: spent here is the field just made above ([100, 200] 2 is 200), not the outer spent [100, 200]. Name the field something else, as in [spent-now : spent k, …]". The owner ruled on this on 06DEC2026 and it isn't built |
| 5 | A `{` never closed inside a text (`"{a"`) | "a \" is never closed" | poor | poor | "line 1, column 6: a { in this text is never closed: close it with }, or write \\{ for a { itself". Round 15 hit this while typing |
| 6 | `if` sent something not true or false (`if (3) [1, 2]`) | "3 takes no message" | poor | unclear | "line 1: if needs true or false, and got 3. Compare first, as in if (n > 3) […]" |
| 7 | A number sent a cell (`5 [1]`), usually a step missing a comma | "5 takes no message" | unclear | fair | "line 1: 5 is followed by [1], so [1] is sent to 5, and a number takes no message there. Did you mean a comma between them: 5, [1]?" |
| 8 | A cell sent a cell (`x [1]`) | "a cell is sent a number, to give that field; [a : 1] was sent [1]" | unclear | fair | "line 2: x was sent [1]; a cell takes a field's name or number. Did you mean x 1, or a comma between them?" |
| 9 | Several inputs sent one value (`f 5`, f takes a and b) | "this takes a, b: send it a cell" | unclear | fair | "line 2: f takes [a, b] and was sent 5 alone: send both, as in f [5, 2]". Name the cell, not "this" |
| 10 | Unknown symbol (`3 $ 4`) | "3 has no field $" | unclear | fair | "line 1: $ isn't a word Sprout knows: a number's words are +, -, *, /, <, … (did you mean *?)" |
| 11 | A long record has no field | "[a : 1, b : [c : [d : [1, 2, … ]]], e … has no field zz" | unclear | fair | "line 2: x has no field zz. Its fields: a, b, e." List the field names, not the cut-off value; keep "did you mean" (`read.js:23`) |
| 12 | `x := 3`, then `(x a := 2)` | "3 has no field a to change" | fair | fair | "line 3: x is 3 now (changed on line 2), so it has no field a to change" |
| 13 | `:=` through a field of a number (`y z := 2`) | "1 has no field z to change" | fair | fair | As 12, naming y |
| 14 | A host word used where there's no host (`"x" save [a : 1]` in a check or the referee) | "\"x\" has no field save" | poor | unclear | "line 1: save is the host's word, and this runs without one (a page's tests run without the loop): test the cell you would save instead". Round 15 reflection: "a host word can't be tested in a page's tests cell" |
| 15 | A failing test | "this test gives false" (`worker.js:136`) | poor | poor | Number 8 above: "line 239: gives …, expected …; they differ at 1 2 (\"Luc Gagnon\" against \"Luc Gagon\")" |
| 16 | A held input named in a body that isn't held (`[x \| ~y]`) | "unknown name y" (`~y: y isn't a held input` in the code for a known name) | fair | fair | "line 1: ~y passes y on still held, but this cell has no input y (its input is x)" |
| 17 | A loop in the schedule | "network: these activities wait on each other in a loop" (`batteries.sp:76`) | fair | fair | Name them: "activity-wash waits for activity-power, which waits for activity-wash: take one of the links off" |
| 18 | Units of different powers (`2 m + (3 m * (4 m))`) | "+: can't add 12 (power 2) to 2 (power 1)" | unclear | clear | "line 1: can't add 12 m2 (an area) to 2 m (a length)". Show quantities as `12 m2` |
| 19 | A quantity after a number (`1.05 * (2 m)`) | "* takes a number, not [#kind : \"quantity\", amount : 2, power : 1, ~m : …" | poor | unclear | Number 15 above: "a quantity goes first: write 2 m * 1.05" |
| 20 | A number joined to a text (`2026 .. ""`) | "2026 has no field .." | unclear | fair | "a number doesn't join with ..; write \"{2026}\", or put the text first" |
| 21 | Comparing a text with a number (`"a" < 5`) | "< takes a text, not 5" | fair | clear | "line 1: \"a\" < 5 compares a text with a number. If \"a\" came from a text box, read it with number first: t number < 5" |
| 22 | A number plus a text (`5 + "a"`) | "+ takes a number, not \"a\"" | fair | clear | Add, as `read.js:23` does for `"40" + 5`: "\"a\" is a text; if it came from a text box, read it with \"a\" number" |
| 23 | A method read but not sent (from the code, `compile.js:266`) | "a method runs when it is sent to its cell: write cell method" | unclear | fair | "line N: close is rfi's method: send it, as in rfi close, rather than reading it" |
| 24 | A change kept by nothing (`compile.js:300`) | "this change is never kept: send the message through a name" | unclear | fair | "line N: (make-rfi 1) close changes a cell that no name holds, so the change is lost. Name it first: r : make-rfi 1, then r close" |
| 25 | A run that gives no value (`(x a := 1)`, a body of only `:`) | "this cell gives no value" / "this gives no value" | unclear | fair | "line 2: these round brackets end with a change, so they give nothing. Add the value you want last: (x a := 1, x)". With number 3, the case goes away |
| 26 | A change outside the cell (experiment 20's 11) | "close changes rfi, which is made outside this cell: a cell that takes a message never changes a name made outside it, so change rfi where it is made" | fair | clear | Shorter, with the fix shown: "line 2: close changes rfi, made outside close-it. Give the changed rfi back instead: close-it : [note \| rfi close] then rfi := close-it \"done\"" |
| 27 | `if` with one field, false (`if (x > 1) ["big"]`) | "false picks field 2, and this cell has 1: give it [when true, when false]" | fair | clear | Number 10 above, at check time: "this if has only a true field: add the false one, or nothing" |
| 28 | `match` with nothing matching | "match: nothing matched Open, and there is no any" | fair | clear | Add the keys: "Open is none of Closed, Done: add it, or any, as in […, any, 0]" |
| 29 | `match` with an odd count | "match takes keys and results in pairs: this has 5 items" | fair | clear | Point at the one alone: "the last key, \"void\", has no result after it" |
| 30 | fold's inputs the wrong way round | "fold: 0 takes no message (as in [1, 2, 3, 4] fold [0, [a b \| a + b]])" | unclear | fair | "fold takes [start, step]: here the step came first. Swap them: fold [0, [a b \| a + b]]". Detect the cell with `\|` in the first place |
| 31 | `from-pairs` with a bad key | "from-pairs: \"a b\" can't name a field (a text that reads as a name, or a whole number from 1)" | fair | clear | "… a field's name has no spaces: \"a-b\"?" |
| 32 | `from-pairs` with a key twice | "from-pairs: … is there twice" | fair | clear | Say both places |
| 33 | `ln` of 0 or less | "ln of -1: only of a number above 0" | fair | clear | Rewritten as 49 (07DEC2026) |
| 34 | `#count` set (`x #count : 3`) | ": makes one name: to change a field, write cell field := …" | poor | unclear | "#count is worked out from the numbered fields; it can't be set" (the code has this message at `read.js:110`, but this path never reaches it) |
| 35 | A save without an id or kind (`worker.js:238–239`) | "a record is saved with its id: \"rfis\" save [id : …]" | fair | clear | Keep; add the field names the record has |
| 36 | A wait whose rerun took another way (`loop.js:132`) | "after the wait this run sent save … where it had sent notify: what it read now took it another way" | poor | fair | "line N: this run waited, and when it ran again the records had changed, so it went another way (save instead of notify). Nothing was done twice; it will run again from the top" |
| 37 | A cascade (`loop.js:105`) | "a cascade of events went more than 3 deep (EVENT-LOOP.md rule 6)" | poor | fair | Name the chain (`causes(id)` has it): "saving rfi-002 caused a change to action-01, which caused …: a change can set off at most 3 more" |
| 38 | An effect that doesn't exist (`loop.js:135`) | "there is no effect called x" | fair | fair | "… the effects are save, notify, wait, later: did you mean save?" |
| 39 | No loop (`compile.js:489`) | "save: there is no loop here to carry out effects" | unclear | fair | As 14 |
| 40 | The host itself failed (`worker.js:275`, `:286`; `tab.js:174`) | "the host failed: …" / "This page could not start: …" with a JavaScript message | poor | poor | "Something in TaskIAP itself went wrong, not in your page (…). Your work is kept; reload to try again." Never show a JavaScript message |
| 41 | A page that doesn't run (`worker.js:357`) | "version 3 of rfi doesn't run (…), so an older one runs" | fair | clear | Keep; add the line |
| 42 | A ring naming a higher ring (`rings.js:26`) | "lib.sp names x, a word of batteries.sp (ring 3): a ring uses only what is below and beside it" | fair | clear | Keep (library writers only) |
| 43 | Reading: `can't read ~`, `this ] matches nothing`, `a [ is never closed`, `a cell has one \|`, `! goes after a value`, `~ goes before a name`, `nothing after :=`, `only names may stand before :`, `this indent lines up with no line above`, `put one step inside { } in a text`, `#count is worked out by the core` (`read.js:44–132`) | as listed | fair | clear | Add the column and the line shown with a mark. For "never closed", say where it opened and where the reader expected it to close |
| 44 | A misspelt field or name (with "did you mean") | "has no field stauts: did you mean status?" | clear | clear | Keep (the model for the rest) |
| 45 | `n-1`, `"40" + 5`, `rfi "status"`, a name made twice, `:=` to a name that isn't there, `(double)`, a missing input | experiment 20's rewrites, now built | clear | clear | Keep. Add the column and the mark, and a one-tap fix where there is one |
| 46 | Dividing by zero (`cost : 120`, `days : 0`, then `cost / days`; also `0 / 0`, `17 mod 0`). Added 07DEC2026 (the owner's ruling, round 30); the mistake is in `2/sprout/tests.js`, run on both engines, every strategy set and in WebAssembly | "line 3: 120 / 0: dividing by zero has no answer. Check the divisor first: if (days = 0) [none, cost / days]"; for mod: "line 2: 17 mod 0: dividing by zero has no answer. Check the divisor first: if (n = 0) [none, x mod n]". Before: Infinity or NaN, silently | clear | clear | Keep. Name the divisor's own name in the fix when it is a name |
| 47 | A number too big to hold, from `*`, `+`, `-` or `/` (`f : [x \| x * x]`, then `f n` with n 10^200), from `exp` past 709.78 or `raised-to`, or written past 10^308. Added 07DEC2026 (the owner's ruling, round 30) | "line 2: 1e+200 * 1e+200: the answer, about 10^400, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first"; written: "line 2: this number, 321 digits long, is too big to hold (the largest is about 10^308). Count in a bigger unit (thousands of dollars, kilometres) so the numbers stay small, or check the size first". Before: Infinity, silently | clear | clear | Keep. Show the numbers in full once they read back (K15) |
| 48 | A square root of a negative number (`xs each [x \| x sqrt]` with -9 in xs). Added 07DEC2026 | "line 3: -9 sqrt: a negative number has no square root here. Check it first: if (x < 0) [none, x sqrt]". Before: NaN, silently | clear | clear | Keep |
| 49 | A logarithm of 0 or less (`0 ln`), and `raised-to` with no answer (`0 raised-to -1`, `-8 raised-to 0.5`). Added 07DEC2026 | "line 1: 0 ln: only a number above 0 has a logarithm. Check it first: if (x <= 0) [none, x ln]"; "0 raised-to -1: zero to a power below 0 is dividing by zero, which has no answer. Check it first: …"; "-8 raised-to 0.5: a negative number to a power that isn't whole has no answer here. Check it first: …". Before: `ln` said "ln of 0: only of a number above 0"; `0 raised-to -1` gave 0 and `-2 raised-to 3` failed in ln | clear | clear | Keep |
| 50 | A text of more than 308 digits read with `number`. Added 07DEC2026 | "line 1: number: a text of 320 digits is too big to hold as a number (the largest is about 10^308). Check its length first: if (t count > 300) [none, t number]" | clear | clear | Keep |

In the error tests, "function", "argument", "operator", "undefined", "null", "NaN", "stack" and "exception" never
appear in a Sprout message. They can leak in two places: the host's own failures (40), which pass JavaScript's
message on, and `undefined` as a run's shown value (`3 : 4` printed "undefined" in the experiments' runner).

## The standard every message meets

Every message has these, in this order (after Elm and Rust):

1. **What went wrong**, in one sentence of plain words, naming the writer's own names: "f takes [a, b] and was sent
   5 alone".
2. **Where**: the page, the line and the column. The step is shown with the spot marked, in the editor (the line,
   and a caret under the word), and as text for a model:
   ```
   rfi line 49:  r : f ((s rfis keep [x | x id = id]) 1)
                                                     ^ s rfis has no item 1: no RFI has id rfi-099
   ```
   A step inside the library is always reported at the writer's line (rule 6), with the library word named.
3. **Why**, when the rule isn't obvious: one clause pointing at the rule ("a text never names a field", "no
   precedence: and takes only the word after it").
4. **The values involved, in short**: a record by its id and kind and the fields that matter, never cut at 60
   characters; a quantity as `2 m`; a date as `19APR2027`; a long cell as its count and first items.
5. **A fix**, at least one of these:
   - "did you mean …": a near name, near field, or near text from a field's allowed texts;
   - an example that works, from the word's own note;
   - a one-tap fix in the editor (add brackets, add `any`, swap fold's inputs, insert a comma), stated as the
     exact new text of the step.

**Words.** Use the owner's words: cell, field, method, message, step, input, name, value, text, number. Never use
function, argument, parameter, operator, undefined, null, NaN, stack, exception, throw, type error, or JavaScript's
own messages. Use Canadian spelling and no exclamation marks.

**Length.** The first sentence stands alone, at under 120 characters, for a phone's error line. The rest is shown
when the error is opened.

**Both forms.** Every error is also a cell, for models and tools (see the next section):
```
[kind : "no-field", page : "rfi", line : 49, column : 52, step : "…", found : "…", expected : "…", why : "…",
 fixes : [[text : "…", replaces : [line : 49, from : 40, to : 58]]], example : "…"]
```
The sentence is made from the cell, so the two never disagree.

## How a test holds every message to the standard

- **One catalogue.** `2/sprout/errors.sp` (or a table in `read.js`) holds every error kind once: its sentence with
  holes, its why, and its fixes. `fail` takes a kind and values, not free text. A `fail` with a raw string fails the
  suite. A grep in `tests.js` finds `fail(` with a string literal outside the catalogue; Sprout's own
  `fail "…"` in rings 1 to 3 counts as a kind called "library", which must carry an example.
- **Every kind has a mistake that makes it.** The catalogue's note for each kind is a mistaken program, as experiment
  20 does (`#---- …` blocks), and the suite runs it on both engines. It checks that:
  1. both engines give the same kind, line and column;
  2. the sentence has no forbidden word (a word list, checked in lower case);
  3. it names a line and a column inside the writer's page, never `lib.sp`;
  4. no value shown is cut off mid-name, and none is longer than the limit;
  5. it has a fix: a "did you mean", an example that itself runs without error, or a one-tap fix. The suite
     applies the one-tap fix and checks the mistake is gone (the page reads, and that error no longer comes);
  6. the first sentence is under 120 characters.
- **Coverage.** A test counts the kinds the catalogue has against the kinds the mistakes made. A new `fail` without a
  mistake program fails the suite.
- **Ratings stay honest.** Experiment 20's two columns (P and L) become part of each kind's note. Once a release,
  a model is given each mistake and its message and asked to fix the page. The kinds it can't fix are listed in the
  rounds' Reflection.

---

# What makes Sprout hard for a language model to write correctly today (the owner's aim: easy for models and people)

A model trained mostly on JavaScript and Python brings habits that are wrong in Sprout. These are the places it goes
wrong, with evidence, worst first. Each is marked **tool** (no rule changes) or **rule change** (the owner's call).

| Where a model goes wrong | Evidence | Proposal | Kind |
|---|---|---|---|
| **Precedence.** It writes `a < b and c < d`, `n - 1 * 7`, `x * (y + 1)` the usual way. Sprout runs left to right, and `and` takes one word | `r status = "Open" and r due < 5` breaks only for some data (number 4). `monday : … + (k - 1 * 7)` (`batteries.sp:34`) means `(k - 1) * 7`, the opposite of what a reader trained on precedence sees. `1.05 * (2 m)` fails, `2 m * 1.05` works | The check in number 4. A formatter that shows the order a step runs in (faint brackets in the editor; in text, an "as read" line in the reference). The reference opens with ten worked lines of left to right | tool |
| **`:` against `:=`.** It writes `x = …` or `x := …` to make a name, or `x : …` twice to change one | Experiment 20's 2 and 3 (now clear messages). Zero `:=` in real code (finding 1): even the house style avoids it, so a model has no examples | Number 3 (round brackets ending in a change give the changed name) and examples of `:=` in the reference. Keep the two clear messages | rule change (3) and tool |
| **Square against round brackets.** It writes `f(x)`, `(f)`, or `[ … ]` where it means to run something | `(double)` (experiment 20's 7). `f (tags area)` (experiment 4). `if (3) [1, 2]` says "3 takes no message" | The reference's first rule: square holds, round runs. Messages 6 to 9 in the table above. A check that flags `name(` with no space, which never means anything in Sprout | tool |
| **No `not`.** It writes `not x`, `!x`, `x != true`, `isn't` | 32 `= false` in real code; `(has-any [...]) = false` (`batteries.sp:236`) | The reference lists the positive words per kind (`answered`, `open`, `is-in`) and the `if (x) [false, true]` form. Unknown name `not` gets its own message: "Sprout has no not: use the case's own word, or if (x) [false, true]" | tool |
| **Texts never name fields.** It writes `r["status"]`, `r "status"`, `r get(field)`, or `r f` with `f : "status"` | Experiment 20's 12 (clear now). 16 `[[part, text]] from-pairs` workarounds | `put` and `get` (numbers 7 and 2); the reference shows `pairs`, `get`, `put` together | tool |
| **`#` notes are data.** It treats `#` as a comment: comments code out, writes notes in the middle of a step, or expects a note not to count in `=` | NOTES 13 ("wrapping code in a `#` field no longer turns it off"). The review: "a note is behaviour" | The reference says it in its first five lines. `~` as "turned off" (considered above). A check: a `#` field holding a step that would run says "this note runs: did you mean ~ to turn it off?" | tool |
| **Methods see the receiver's fields, never the receiver.** It writes `self`, `this`, or a method that takes the whole record | The review's decisions on `self` and `left`. Experiment 1: "every RFI carries its methods' code" | The reference's section on methods, with `close : [status := "closed"]` and `close-with-note` | tool |
| **One message per cell.** It writes `f(a, b)` as `f a b` | `f 5` with f taking a and b: "this takes a, b: send it a cell" (9 in the table) | The message with the cell's name and an example. The reference: "every cell takes exactly one message; several inputs come in one cell" | tool |
| **Changes don't leave a cell that takes a message.** It writes a helper that changes `state` from inside | Experiment 20's 11; NOTES 1 | Keep the message, plus the rewrite in 26 above | tool |
| **Ring rules.** It names a word from ring 3 inside ring 2, or a page-level word inside the library | `rings.js:26` | Generated reference per ring, so a model writing ring 2 is given only rings 1 and 2 | tool |
| **Effects.** It writes `save(r)`, `r.save()`, `save "rfis" r`, or saves without `kind` and `id`; or expects a save in a test to happen | `"rfis" save r` (the text first). Round 8: "a word with two inputs on a text must not be marked `now`, or `\"rfis\" save r` sends r to the result". Effects in a check give `true` (NOTES 18) | The reference lists every host word with its exact shape and an example. A host word in a tests cell gets message 14 | tool |
| **Record kinds' fields aren't written down in Sprout.** A model guessing an RFI's fields guesses wrong (`answered`, `due_date`); a missing field is an error | Fields live in JavaScript: `worker.js:38` (`FIELDS` from `APPS`). Rounds 8 and 9: "a record missing a field fails on `r answer`". Every app copies an `examples` cell to show them | Every kind's fields as data: a `kinds` page with `rfis : [id : "", title : "", due : "", …]` (empty values as defaults, `#` notes for meanings, allowed texts for number 13). The host reads it instead of `FIELDS`; `defaults .. r` fills a record; the reference includes it | tool (a page, not a rule) |
| **Indentation and carrying on.** It breaks a long step after `and` or `..`, or starts a line with `=` | Round 16: "a line after `[x \|` must be the whole body, and a continued line can't start with `=`". `read.js:54`: a line carries on only after a comma, an open bracket or `\|` | The reference states the rule with three examples. The message "this indent lines up with no line above" names the rule | tool |
| **Lazy and eager.** It expects `cost : qty * rate` to follow a copy's new qty | The review's `~cost` example | The reference, with the copy example | tool |
| **Hidden outer names.** It writes `[spent : spent k, …]` or `[cols : cols each …, rows : … cols …]` | Experiment 7; round 17 | Message 4 (owner-ruled, not built) | tool |

## Proposals for models (all tools; none changes a rule)

1. **One compact reference, generated, always true: `sprout.txt`** (an llms.txt for Sprout).
   - It is made by a script from three sources, never written by hand:
     - the rules (a short fixed text: the twenty-odd rulings from `REVIEW-SPROUT-2.md` as one line each, with an
       example each);
     - every library word's `#` note and example, by ring and kind, from `lib.sp`, `ext.sp` and `batteries.sp`;
     - the host's words, the view words (`view.sp`), and every record kind's fields.
   - Every example in it is a test (rule 7 already runs every note's example on both engines), so the reference
     can't drift from the code.
   - About 30 KB: small enough to put in front of every model call that writes Sprout.
   - It is regenerated on publish by `tools/publish/vp.sh` with the other generated files, and checked for size.
   - Sections in order: the ten things that differ from JavaScript and Python (the table above), the rules, the
     words, the kinds' fields, five small whole pages.
2. **Every record kind's fields as data** (the `kinds` page in the table above): one place, read by the host, the
   apps, the reference and the check.
3. **Errors as cells as well as sentences** (the standard's last part): `[kind, page, line, column, step, found,
   expected, why, fixes : [[text, replaces]]]`. A model can apply a fix without parsing English, and the editor's
   one-tap fix is the same cell.
4. **A gate every model proposal goes through before a person sees it.** A proposal (decision 59's assistant queue,
   the editor's "holes the assistant fills", PULSE's `?`) is a new version of a page or a step. Before it is shown:
   1. it reads and checks (the reader, number 4's and number 10's checks, the ring rule);
   2. the page's own tests run, compiled;
   3. the same tests run through the referee, and the two must agree;
   4. its effects are listed, not carried out (the console already does this: `run-step` with `real : false`);
   5. the error cells go back to the model, up to three tries.

   Only a proposal that passes is shown, with what it changes in sentences (`changes-to`). The host has every part
   of this already (`check`, `guard`, `run-step`, the referee); what's new is the order and the retry.
5. **Examples near every word, in context.** The editor's completion already shows a word's example. A model gets the
   same: with a step to write, give it the words whose names are near the names in the page, with their notes and
   examples (a few KB, not the whole reference).
6. **A house style the formatter enforces.** One spelling for each thing that has several today: `else` for
   defaults, `is-in` for "one of", `find` for by-id, `sort-by` for orders, `true match` for three or more cases,
   `:=` for changes. Then the code a model learns from (the apps) shows one way. "Things written three ways" is as
   bad for a model as for a person.
7. **Model-written mistakes become tests.** Each time a model's proposal fails the gate, the mistake and its
   message are kept: a record of kind `mistakes`, no client data. The worst ten each month become experiment 20's
   next rows and improve the message or the reference.

## Which need the owner

- **Rule changes (the owner decides, one at a time):** number 3 (round brackets ending in a change give the changed
  name) and number 12 (`\` joins a long text across lines).
- **Everything else** in the 15, the error catalogue, the standard, its tests and the proposals for models is
  library, check, editor, host or compiler work inside the rules as they stand. The owner has already ruled on the
  shadowing message (error 4); it is only waiting to be built.
