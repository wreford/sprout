# Sprout: language problems found while building TaskIAP

The one list (the owner, 11DEC2026: while working on TaskIAP, never change Sprout's rules; log each language problem
here; land changes in batches, each with a test run showing what broke in TaskIAP). Newest first. Each: what happened,
where it was found, and a proposed fix if there is one. The owner decides each; nothing here is a ruling.

| # | Found | Problem | Proposed fix |
|---|---|---|---|
| 16 | Xtrůd 2.0's seed, 12DEC2026 | A name can't be negated: `-half` is "unknown name -half", though `-1` is a number; a model writes `0 - half` for every offset the other way. | `-name` (and `-(…)`) reads as 0 minus it, or the error says to write `0 - half`. |
| 15 | Xtrůd 2.0's seed, 12DEC2026 | A page can't use another page's words: the model words (`2/lab/xtrud2/words.sp`) are joined in front of each model's text, so the two share one cell and a second `#note` is "a name here already" (the words' note is `#words` instead), and an error's line number counts the words' lines too. | A way for a page to name the pages whose words it uses (the host reads them first, into a cell above the page's). |
| 14 | cost of waiting, 12DEC2026 | A cell made in a word keeps its steps held, so a page that drops one field of the result (`w .. [rows := []]`) has every field that read it worked out again from the empty one; the error named the library's line (`[] has no field each`), not the page's change. Worked round by working the figures out as names before the cell is made. | Say in the error which field was changed and where; or a word that gives a cell with its fields settled. |
| 13 | cost of waiting, 12DEC2026 | A field named `wait` (`p wait`) is read as the effect word `wait`, so a page's word that reads it counts as sending an effect and can't be called in a cell's step. The field is `waits` instead. | The reader tells a field read after a cell from an effect word (as problem 8). |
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
