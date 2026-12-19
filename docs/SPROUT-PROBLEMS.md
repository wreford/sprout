# Sprout: language problems found while building TaskIAP

The one list (the owner, 11DEC2026: while working on TaskIAP, never change Sprout's rules; log each language problem
here; land changes in batches, each with a test run showing what broke in TaskIAP). Newest first. Each: what happened,
where it was found, and a proposed fix if there is one. The owner decides each; nothing here is a ruling.

| # | Found | Problem | Proposed fix |
|---|---|---|---|
| 31 | Five Letters tutorial, 14DEC2026 | Nothing a page draws can move: the shake of a word that is turned away is a style written inside the picture's own text (a `<style>` in the svg that image shows), replayed by changing the picture's text (a counter inside it), since a view has no word for a short motion. The picture's own style honours the person's reduced-motion choice; a page's other views can't. | A view field for a short motion (`shake`, `fade`) that the host plays, and leaves out when the person asks for less motion. |
| 30 | Five Letters tutorial, 14DEC2026 | A page can't put text on the clipboard: `ask` gives a photo, a place, a print or a fix, never a copy. The game's result is shown as plain text to select and copy by hand. | An `ask` kind that copies a text (and nothing comes back), or a `copy` field on a button. |
| 29 | Five Letters tutorial, 14DEC2026 | A game can't have tappable, coloured keys: a button takes no colour from the page (a `class` only names a style the host's sheet already has, and it has none for marks), and a picture has no parts that can be pressed. So the keyboard that shows which letters are used is a picture, and the letters are typed into the text box (live, each change an event, Enter by its `enter` field). A page hears a box's text, never a single key, a Backspace or a key held. | A button field for a colour (a short set that follows the theme), and a key event from a text box (`keys : on`), or parts of an image that send an event when pressed. |
| 28 | Five Letters tutorial, 14DEC2026 | A step held in brackets follows the names it reads: `state guesses .. [state guess]` put a held item in the cell, the next step `state guess := ""` rebound the name it reads, and every kept guess then read as an empty text, so the board showed blank rows (the page's tests caught it). Worked round by naming the value first (`made : state guess`, then `.. [made]`). The rules say so (every field follows a copy), but it is a trap exactly where an event's value is being kept. | At load, say when a held item written in a step reads a name that a later step of the same cell rebinds (as problem 2 does for `x := x`); or a word that adds an item with its value worked out now. |
| 27 | IDE examples, 13DEC2026 | An error's own advice speaks TaskIAP: `12 / 0` says "Check the divisor first: if (days = 0) [none, cost / days]", in a page about a recipe. | Advice in the names the step used, or neutral ones (`if (divisor = 0) [none, number / divisor]`). |
| 26 | IDE library browser, 14DEC2026 | A word written in a page's kind or gene can't read a record's field from a cell literal, nor a word with no input: `zz : [zz-check : [due]]` joined onto `literal-cell` gives "unknown name due" at load, though `[today \| due = today]` works, and the library's own `is-late` reads `due` (the library is checked more leniently). So a copy of `ball-in-court`, `dated`, `drawn`, `quantities` or `ranked` into a page fails at load (13 words; the browser says so on the word's card). Also a page joins a kind once: a second gene joined onto `literal-cell` is "a name here already", so the browser copies a kind's words as one join, and skips a kind word whose kind the page already joins (a known gap). | Check a page's gene words the way the library's are checked (a field the cell has is a name there), or say which field a word needs at load. |
| 25 | IDE examples, 13DEC2026 | A text carried on with `\` at a line's end (RULES, Reading) keeps the `\` and the new line in the text: `"one \` then `two"` counts 9 letters. A plain new line in a text reads too, so the `\` only adds itself, and a long note can't be written over short lines without new lines in it. | A `\` at a line's end drops itself and the new line (and the next line's indent), so the text is one line. |
| 24 | IDE examples, 13DEC2026 | A gene written at a page's top shows as a mistake in the IDE, though the page runs: the check shows every top-level cell's value, so a gene's plain word is worked out outside any cell that has its fields (`floor-area : wide * long`: "unknown name wide"), and `literal-cell : literal-cell .. rectangles` is shown with every cell word worked out ("unknown name cell"; `literal-number` and `literal-text` the same). A gene written in place on the right of `..` (`literal-cell : literal-cell .. [floor-area : wide * long]`) runs its steps at once, the same error on both engines. The genes example names its gene and joins it inside a cell that takes a message. | The check leaves a gene's held words and a `literal-…` cell unshown (as a word still waiting is); a cell written in place after `literal-… ..` is held, as a named one is. |
| 23 | IDE examples, 13DEC2026 | 15 again, from the IDE: a page can't use the words of another file, so the IDE's libraries (`2/ide/libraries/`) can't be brought in by name. The library browser copies a word into the page instead, with the words of its file it uses, above the cell the caret is in (a page's step sees only the words made above it). | A page names the libraries it uses (as `requires` names the host's words; ring 4 already loads "when a page asks"), each run in a cell of its own under the page. |
| 22 | uncertain numbers, 12DEC2026 | Two inputs with defaults need a comma between them (`[a b : 1, c : 2 \| …]`); without it the reader says ": makes one name", which doesn't point at the cause. | Say "a default runs to the next comma" in that error. **Landed in `sprout-2.0-beta.0`** (13DEC2026): as proposed. |
| 21 | uncertain numbers, 12DEC2026 | A gene's word that reads a field the cell lacks: the engines word it differently (`+: unknown name power` on the referee, `+ needs a power field; this cell has samples` compiled). | The referee gives the compiled message. **Landed in `sprout-2.0-beta.0`** (13DEC2026): as proposed. |
| 20 | uncertain numbers, 12DEC2026 | `pairs`, `get` and `has` sent to a cell with inputs or to a word still waiting (`[x \| x] get "a"`) throw a JavaScript TypeError on both engines, not a Sprout error. So a library word must never send them to a value it was handed: an uncertain number says `is-certain : false` as a field of its own for that reason, and `match` on one couldn't be made the ruled error. | A Sprout error ("a cell with inputs has no fields to list"), or `get` giving none. **Landed in `sprout-2.0-beta.0`** (13DEC2026): a cell with | answers no cell word but = and !=, so the error says it has no fields. |
| 19 | uncertain numbers, 12DEC2026 | A kind's or a gene's held word can't name `true`: `is-certain : true` gives "unknown name true" on the referee (in a gene: "is-certain needs a true field"), and in `literal-number` a JavaScript TypeError compiled; the compiled engine reads a gene's `true` fine, so the engines disagree. Written `1 = 1` and `number = number` for now. | A kind's word sees the core's names. **Landed in `sprout-2.0-beta.0`** (13DEC2026): a word whose step read only what can't change gives its value; the library writes true. |
| 18 | uncertain numbers, 12DEC2026 | The engines disagree: a field that reads the fields above it through a cell written in place (`y : dbl [x, z]`) isn't worked out again in a copy on the compiled engine: `(c .. [x := 5]) y` gives the old value, the referee the new one (`y : dbl x` is right on both). The library draws a named number again from its parts instead of copying it. | compile.js: a `[ ]` message's names count among those its step reads. **Landed in `sprout-2.0-beta.0`** (13DEC2026): as proposed. |
| 17 | uncertain numbers, 12DEC2026 | A gene's words are words of every cell in every page, so a page's own name of the same spelling, sent after a cell, a function or a word still waiting, is taken for the word (11, met from the library's side): `r .. shown` and `each named` in PATH, `round2 mean` in experiment 11, `i >= p50` in the Gantt's bar (with a cell word `p50`, `2 >= p50` throws a TypeError on the referee). The ruled `p50`, `p80`, `p`, `mean`, `shown` and `named` can't be library words; they are `p-50`, `p-80`, `p-at`, `on-average`, `as-range` and `drawn-as` until then. | Fix 11, or give uncertain numbers a kind of their own (`literal-uncertain`), whose words only they answer. **Landed in `sprout-2.0-beta.0`** (13DEC2026): by 11: p50, p80, mean, shown and named are the library's; p stays p-at (a one-letter word on every cell would take xs p). |
| 16 | Xtrůd 2.0's seed, 12DEC2026 | A name can't be negated: `-half` is "unknown name -half", though `-1` is a number; a model writes `0 - half` for every offset the other way. | `-name` (and `-(…)`) reads as 0 minus it, or the error says to write `0 - half`. **Landed in `sprout-2.0-beta.0`** (13DEC2026): the error says to write 0 - half. |
| 15 | Xtrůd 2.0's seed, 12DEC2026 | A page can't use another page's words: the model words (`2/lab/xtrud2/words.sp`) are joined in front of each model's text, so the two share one cell and a second `#note` is "a name here already" (the words' note is `#words` instead), and an error's line number counts the words' lines too. | A way for a page to name the pages whose words it uses (the host reads them first, into a cell above the page's). |
| 14 | cost of waiting, 12DEC2026 | A cell made in a word keeps its steps held, so a page that drops one field of the result (`w .. [rows := []]`) has every field that read it worked out again from the empty one; the error named the library's line (`[] has no field each`), not the page's change. Worked round by working the figures out as names before the cell is made. | Say in the error which field was changed and where; or a word that gives a cell with its fields settled. |
| 13 | cost of waiting, 12DEC2026 | A field named `wait` (`p wait`) is read as the effect word `wait`, so a page's word that reads it counts as sending an effect and can't be called in a cell's step. The field is `waits` instead. | The reader tells a field read after a cell from an effect word (as problem 8). **Landed in `sprout-2.0-beta.0`** (13DEC2026): wait and print count only first in a step. |
| 12 | org chart, 12DEC2026 | The library's `as-id` keeps punctuation (`"Director, capital projects" as-id` gives `director,-capital-projects`), so a page making an id from a title writes its own word (`word-id` in `2/apps/org-chart.sp`). | `as-id` keeps letters and digits only, or a second word that does. **Landed in `sprout-2.0-beta.0`** (13DEC2026): punctuation dropped, accents kept. |
| 11 | library, 11DEC2026 | A name after a library word is sent as a word of that word, not as its value: `xs take total`, `status is-in closed-statuses` inside a gene, a field named `until` all break; the engines disagree (`1 + total` works compiled, fails on the referee). | A name after a word always means its value. **Landed in `sprout-2.0-beta.0`** (13DEC2026): a name in reach, after a word waiting, is its value. |
| 10 | library, 11DEC2026 | No way to try a step and get its error as a value. | `try [ … ]`: the value or the error, with effects refused inside. **Landed in `sprout-2.0-beta.0`** (13DEC2026): try [ … ]: [ok : value] or [error : "…"], effects refused. |
| 9 | library, 11DEC2026 | `if` always needs a second value even when it's nothing. | `when (test) [value]`, giving none when false. **Landed in `sprout-2.0-beta.0`** (13DEC2026): when (test) [value], else none. |
| 8 | PULSE, 11DEC2026 | `ask` is both a view word and on the reader's list of effect words, so a cell holding an `ask` button can't be a bare `[ ]`. | Tell an effect sent from a view apart from a view word's name. **Landed in `sprout-2.0-beta.0`** (13DEC2026): ask is off the effect list until the host gives the effect. |
| 7 | PULSE, 11DEC2026 | No null: `none` would be saved as `{"#none": true}`. | Decide how a missing fact is stored. |
| 6 | PULSE, 11DEC2026 | The store drops empty-text fields, so `x field` on one read back fails; `get` is needed. | Keep empty fields, or make a missing field read as "". |
| 5 | Schedule, 11DEC2026 | A `later` step in an unused named field quietly never ran (the held-brackets trap), and the load check didn't catch it. | Extend the effect-in-a-held-step check to this case. **Landed in `sprout-2.0-beta.0`** (13DEC2026): a kind's or gene's word of the page that sends counts anywhere in a held step. |
| 4 | Schedule, 11DEC2026 | `count` on a cell of named fields (from `from-pairs`) gives 0: consistent, but surprising. | Say so in its error or its note. **Landed in `sprout-2.0-beta.0`** (13DEC2026): said in count's note. |
| 3 | PULSE, 10DEC2026 | A word that takes nothing after it, declared without `now: true`, is left waiting and silently does nothing (`id undo-of`). | An error for a word left waiting (job paused; approved). **Landed in `sprout-2.0-beta.0`** (13DEC2026): an error for a run's step (not its last) left as a word waiting. |
| 2 | registers, 10DEC2026 | In `s .. [c := c]` the right-hand `c` reads `s`'s own field, not the outer name. | A warning when a rebind's right side reads the field it's changing. **Landed in `sprout-2.0-beta.0`** (13DEC2026): x := x is an error that says why. |
| 1 | registers, 10DEC2026 | Strictly left to right: `a < f [x]` compares `a` with the word `f`; the right side needs brackets. | A warning when a comparison's right side is a word still waiting for its input. **Landed in `sprout-2.0-beta.0`** (13DEC2026): the error says to write a < (f [x]). |

Also: Bloom's friction log, `2/lab/bloom/SPROUT-FRICTION.md` (a gene's name written twice; an unclosed bracket without
a line, **landed in `sprout-2.0-beta.0`**: a `]` that would close a `(` names it and its line; escaped quotes in notes' examples; no way to look up a page's own names by text).

The first batch (the owner, 13DEC2026: "Fix Sprout."; decision 108, `docs/rounds/35-sprout-batch-1.md`) landed the rows marked; 6, 7, 14 and 15
wait for the owner (`docs/REVIEW-SPROUT-2.md`, the batch's rows).

## The design of 15DEC2026 (`docs/SPROUT-DESIGN.md`): questions found while landing it, batch by batch
Logged, never fixed on the spot; the owner rules.
- D1 (batch 1): `..` is one of the three marks, so `crew := crew .. ["Bo", "Cy"]` (the doc's own example) is one
  message after `:=` even though `crew .. […]` is a thing and two words. Landed as: each side of a `..` is counted on its
  own. In the engine `..` is still a word that joins; the doc's "a space never appends" and "`..` always pours the right
  side in" wait for batch 2.
- D2 (batch 1): "after a word still waiting, a name in reach is its value" is listed under Not in this design, but rule 2
  (a name the cell lacks is asked of the cells around it) gives the same reading: `xs take count` sends `take` the value
  of `count`, as `hours * rate` sends `*` the value of `rate`. Left as it is; nothing to migrate.
- D3 (batch 1): the one-message rule reads `x : 5 - 3` as two messages (`5` sent `-`, then `3`), so arithmetic after
  `:` is always bracketed: `x : (5 - 3)`. That is what the doc's `total : (hours * rate)` shows; 1,900 places in the
  library and the pages were bracketed by the tool. A reader might find `x : 5 - 3` plain enough to allow.
- D4 (batch 1): `( … )` is `[ … ]!`, and `!` on a cell with inputs sends it nothing (an error, the ruling of 06DEC2026).
  With one message after `:`, round brackets are the only way to name a word made by a word (`rank : (statuses
  every-case […])`, `double : (twice 2)`), so those ran and stopped. Landed as: `(f)`, a lone name, still sends nothing;
  a chain in round brackets that makes a cell with inputs gives the cell. The owner may want `!` to never call.

## Found building the lab's ten (16DEC2026; decision 127)
- L1: no word gives a date's year, and `split` (a core word) is not in llms.txt; `"2027-04-19" digits / 10000 floor`
  gives 202700 because each dash counts as a 0 digit. The milestones page writes `date split "-" 1 number`.
- L2: `ontario [from, to]` takes years, not dates, so a page over dates works the years out first;
  `ontario [today, farthest]` on the dates would read better.
- L3: `in-view` keeps a record with no project field as the company's, so the project records themselves can't be
  narrowed by it; the rentals page stands each in for by `[id : p id, project : p id]`. A small word for the project
  ids a view shows would save that.
- L4: no word gives a text's length; `word split "" count > 3` stands in for "four letters or more" (lessons page).
- L5 (the store's shape, not the language): the demonstration drops empty fields, so an owned trailer has no `rate`
  or `until` field at all; pages read `t get "rate" else 0`, and `t rate = ""` would stop with "no field rate".
- L6: `"components" records-or samples` inside `s .. [components := (…)]` stops at load (an effect in a held step);
  the message's fix works (a step of `opened` first, then `components := found`), but every read-only page learns it.
- L7: no `lowercase` on a text (the factor is found with `includes "earning curve"` to match both spellings) and no
  `round` on a number (a whole percent is `part * 100 + 0.5 floor`).
- L8: `pairs` has no note in llms.txt though count's example uses it.
- L9 (the store's shape): ids are not unique across kinds (a project's id is also its WBS root's; component-gate is
  a component and a library record), so a link by id can name two records.

## Found building the home as the dashboard (16DEC2026; decision 128)
- L10: no way to ask a word what it takes: `a get "chart" != none` says a page has the word, not that it takes one
  state; Org chart's `chart : [s proj | …]` stopped the home ("s is missing: chart takes [s, proj]") until the call was
  wrapped in `try [a chart st]`, which also swallows a chart's real mistakes.
- L11: the reader refuses a local name that matches an effect word elsewhere on the page: `kept : ("layouts" records
  keep […])` inside `opened` was read as the page word `kept` (which saves) and refused ("kept waits until this cell is
  read"); renamed the word `layout-kept` and the local `arrangement`.

## Found in the speed batch (18DEC2026; decision 139)
- S1: a lookup by id is a cell made by `from-pairs` or `group`, and only a text that reads as a name can key it: an
  id like `2b`, a WBS like `1.2` or `area 1`, a date, or an id given twice stops it. open-items tries its lookups and,
  when one can't be made, gives each record every activity, as before (slower, the same items); a network stops.
  A lookup keyed by any text would need no fallback.
- S2: a pure word's answers are remembered only for words at a page's top (decision 99), so a calendar's `index` and
  the text word `day-number` were worked out again for every date. The library adds `day-number-of`, a word at its
  top, so a calendar reads each date once. Remembering a gene word's answers by its receiver too would need no extra word.

## Found fixing TODAY's stop at 5 s (19DEC2026)
- T1: `sort [a b | a before b]`, the way the `ranked` gene reads, works out both records' `rank` at every comparison:
  about 600 ms for 200 RFIs, against 60 ms for `sort-by [r | [r rank, r due]]` (the same order). TODAY and RFIs now use
  sort-by. S2's fix (a gene word's answers remembered by its receiver) would make both fast; else `before`'s note could
  point to sort-by.
- T2: TODAY's turn for PATH's plan, written `path-read [state, path-plan state]`, worked the plan out more than once:
  2.4 s against 1.7 s once it was named first (`plan : path-plan state, path-read [state, plan]`; 600 activities and
  200 more RFIs, Node, a quiet machine; 7.9 against 2.7 s under load). A small page of the same shape didn't show it,
  so the cause isn't pinned down: a long step passed in a message may be worked out again, in part, where it is read.
- T3: `open-items` (batteries.sp) gives each record every activity that builds a component (`built`: 21 on Harbour
  Island) to go through, not only those of the components it names (and of the requirements it names). At 600
  activities it is 0.6 to 0.9 s of PATH's 1.7 to 2.5 s plan with 200 more open RFIs, 1.4 to 2.1 of 3.1 to 3.8 s with
  500, 2.9 to 3.6 of 4.4 to 5.7 s with 1,000 (Node, load 5 to 9). A trial keyed by component id (and a requirement's
  by its id) opened PATH in 3.1 s against 5.3 s with 200 more (its items not compared). A library word, so it waits
  for a batch.
- T4: the reader takes a cell's input for a step of the same name in another cell: in `f : [xs | xs keep [one | one =
  2]]`, `one` is read as `h`'s step `one : [k | print k]`, so `g : [s | c : [a : f [1, 2]], c a]` stops at load (an
  effect in a held step). With the input named `entry`, it loads. TODAY met it renaming `x` to `one` (its calendar has
  a step `one` that opens another app).
