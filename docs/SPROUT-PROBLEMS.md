# Sprout: language problems found while building TaskIAP

The one list (the owner, 11DEC2026: while working on TaskIAP, never change Sprout's rules; log each language problem
here; land changes in batches, each with a test run showing what broke in TaskIAP). Newest first. Each: what happened,
where it was found, and a proposed fix if there is one. The owner decides each; nothing here is a ruling.

| # | Found | Problem | Proposed fix |
|---|---|---|---|
| 18 | uncertain numbers, 12DEC2026 | Two inputs with defaults need a comma between them (`[a b : 1, c : 2 \| …]`); without it the reader says ": makes one name", which doesn't point at the cause. | Say "a default runs to the next comma" in that error. |
| 17 | uncertain numbers, 12DEC2026 | A gene's word that reads a field the cell lacks: the engines word it differently (`+: unknown name power` on the referee, `+ needs a power field; this cell has samples` compiled). | The referee gives the compiled message. |
| 16 | uncertain numbers, 12DEC2026 | `pairs`, `get` and `has` sent to a cell with inputs or to a word still waiting (`[x \| x] get "a"`) throw a JavaScript TypeError on both engines, not a Sprout error. So a library word must never send them to a value it was handed: an uncertain number says `is-certain : false` as a field of its own for that reason, and `match` on one couldn't be made the ruled error. | A Sprout error ("a cell with inputs has no fields to list"), or `get` giving none. |
| 15 | uncertain numbers, 12DEC2026 | A kind's or a gene's held word can't name `true`: `is-certain : true` gives "unknown name true" on the referee (in a gene: "is-certain needs a true field"), and in `literal-number` a JavaScript TypeError compiled; the compiled engine reads a gene's `true` fine, so the engines disagree. Written `1 = 1` and `number = number` for now. | A kind's word sees the core's names. |
| 14 | uncertain numbers, 12DEC2026 | The engines disagree: a field that reads the fields above it through a cell written in place (`y : dbl [x, z]`) isn't worked out again in a copy on the compiled engine: `(c .. [x := 5]) y` gives the old value, the referee the new one (`y : dbl x` is right on both). The library draws a named number again from its parts instead of copying it. | compile.js: a `[ ]` message's names count among those its step reads. |
| 13 | uncertain numbers, 12DEC2026 | A gene's words are words of every cell in every page, so a page's own name of the same spelling, sent after a cell, a function or a word still waiting, is taken for the word (11, met from the library's side): `r .. shown` and `each named` in PATH, `round2 mean` in experiment 11, `i >= p50` in the Gantt's bar (with a cell word `p50`, `2 >= p50` throws a TypeError on the referee). The ruled `p50`, `p80`, `p`, `mean`, `shown` and `named` can't be library words; they are `p-50`, `p-80`, `p-at`, `on-average`, `as-range` and `drawn-as` until then. | Fix 11, or give uncertain numbers a kind of their own (`literal-uncertain`), whose words only they answer. |
| 12 | org chart, 12DEC2026 | The library's `as-id` keeps punctuation (`"Director, capital projects" as-id` gives `director,-capital-projects`), so a page making an id from a title writes its own word (`word-id` in `2/apps/org-chart.sp`). | `as-id` keeps letters and digits only, or a second word that does. |
| 11 | library, 11DEC2026 | A name after a library word is sent as a word of that word, not as its value: `xs take total`, `status is-in closed-statuses` inside a gene, a field named `until` all break; the engines disagree (`1 + total` works compiled, fails on the referee). | A name after a word always means its value. |
| 10 | library, 11DEC2026 | No way to try a step and get its error as a value. | `try [ … ]`: the value or the error, with effects refused inside. |
| 9 | library, 11DEC2026 | `if` always needs a second value even when it's nothing. | `when (test) [value]`, giving none when false. |
| 8 | PULSE, 11DEC2026 | `ask` is both a view word and on the reader's list of effect words, so a cell holding an `ask` button can't be a bare `[ ]`. | Tell an effect sent from a view apart from a view word's name. |
| 7 | PULSE, 11DEC2026 | No null: `none` would be saved as `{"#none": true}`. | Decide how a missing fact is stored. |
| 6 | PULSE, 11DEC2026 | The store drops empty-text fields, so `x field` on one read back fails; `get` is needed. | Keep empty fields, or make a missing field read as "". |
| 5 | Schedule, 11DEC2026 | A `later` step in an unused named field quietly never ran (the held-brackets trap), and the load check didn't catch it. | Extend the effect-in-a-held-step check to this case. |
| 4 | Schedule, 11DEC2026 | `count` on a cell of named fields (from `from-pairs`) gives 0: consistent, but surprising. | Say so in its error or its note. |
| 3 | PULSE, 10DEC2026 | A word that takes nothing after it, declared without `now: true`, is left waiting and silently does nothing (`id undo-of`). | An error for a word left waiting (job paused; approved). |
| 2 | registers, 10DEC2026 | In `s .. [c := c]` the right-hand `c` reads `s`'s own field, not the outer name. | A warning when a rebind's right side reads the field it's changing. |
| 1 | registers, 10DEC2026 | Strictly left to right: `a < f [x]` compares `a` with the word `f`; the right side needs brackets. | A warning when a comparison's right side is a word still waiting for its input. |

Also: Bloom's friction log, `2/lab/bloom/SPROUT-FRICTION.md` (a gene's name written twice; an unclosed bracket without
a line; escaped quotes in notes' examples; no way to look up a page's own names by text).
