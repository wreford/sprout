# Sprout 2.0: the rules, on one page (tag `sprout-2.0-beta.0`, 13DEC2026; batch 1 of the design of 15DEC2026 on top)

Read this before any task that writes Sprout. TaskIAP builds against the tag above; the rules change only in batches
(CLAUDE.md). The reasons are in `docs/REVIEW-SPROUT-2.md`, the details and open questions in `2/sprout/NOTES.md`, the
words in `2/sprout/llms.txt`. Language problems found while building go in `docs/SPROUT-PROBLEMS.md`, never fixed on the spot.

## Reading
- Strictly left to right; no precedence: `2 + 3 * 4` is 20. Put a right side in round brackets: `a < (f [x])`.
- There are no operators: `+`, `<`, `..`, `=` are ordinary words. `-half` is one unknown name: write `0 - half`.
- A line carries on only after a comma, an open bracket or `|`. A deeper indent opens a cell; the same indent is a new step.
- `--` followed by a space starts a comment, to the end of the line; a line that is only a comment is blank.
- A text: `"…{step}…"`; `\{` writes a brace; a line ending in `\` inside a text carries on.

## Names
- `x : v` makes a name (an error if it is one here already); `x := v` makes a new version (an error if there is none).
  Both give the value. Each takes one message: a thing and at most one message after it (`total : (hours * rate)`,
  `n : crew count`); more is an error that shows the brackets to write. Each side of a `..` counts on its own
  (`x : a .. [b : 2] .. c`). A default is the same: `[a b : 1, c : 2 | …]`. `rfi status := "Closed"` rebinds `rfi`,
  giving its new whole value.
- A field hides an outer name of the same name for the fields after it. In `s .. [c := …]` the right side sees `s`'s
  fields: `c := c` is an error; give the outer one another name first.
- `1` and `"1"` are different names; a text never names a field (`r "status"` is an error). `#` fields are notes,
  real fields; `#count` is the core's, 1 to the first gap.

## Sending
- `x y`: x's own field y; else the word y of x's kind (`literal-number`, `-text`, `-boolean`, `-cell`, with the genes
  joined on, found where it is used); else y's value sent to x. `x (y)` always sends the value.
- After a word still waiting for its message (a cell with `|`, a method, a word sent to a value), a name in reach is
  its value: `xs take count`, `r .. shown`. A cell with `|` has no fields and answers no cell word but `=` and `!=`.
- Every cell takes one message. Several input names unpack one cell, by name or position; a missing one with no
  default is an error. `[~b | …]` takes its input held.
- `true` and `false` pick the first or second field of the cell sent: `if (t) [a, b]`, only that one worked out.
  `when (t) [v]` gives v or `none`. `match [k, r, …, any, r]`; no match and no `any` is an error.

## Holding and running
- Square brackets hold, round brackets run: `( … )` is exactly `[ … ]!`. `(f)` sends a cell with inputs nothing, an
  error; a chain in round brackets that makes such a cell gives it (`double : (twice 2)`, `rank : (statuses every-case […])`). A cell's steps are worked out when read,
  each in the cell asked, so every field follows a copy (`order .. [quantity := 50]` gives the copy's cost).
- A cell with `|` runs when sent a message and gives its last step's value. A cell without `|` that changes a name it
  doesn't make is a method: it runs inside the cell that got it, and the changed cell goes back to the name it came through.
- A change never travels out of a cell that takes a message to a name made outside it; a step in `[ ]` never changes a
  name outside its cell.
- A step of a run (not the last) whose value is a word still waiting for its message is an error: it would do nothing.

## Effects and errors
- Effects (`save`, `notify`, `later`, `wait`, `print`, …) are words the cells around give; a turn is all or nothing.
- An effect in a held step of a cell is an error: at load when the reader sees it (a host's effect, a page word that
  sends one called first in its chain, a page's kind or gene word that sends one anywhere), else when first reached.
- `try [ … ]` gives `[ok : value]` or `[error : "line …: …"]`, every effect inside refused. `fail "…"` stops a run.
- No Infinity or NaN by any path: dividing by 0, too big, a negative `sqrt`, `ln` of 0 or less are errors with a fix.
- Asking for a field that isn't there is an error; a run more than 100 calls deep is an error.

## Kinds and genes
- A gene is a plain cell of words joined onto the words cells answer: `literal-cell : literal-cell .. dated`. Its
  words see the cell's fields as names, then the cells' words, then `cell`; a missing field says which it needs.
- A word written in a kind's own cell sees the value by the kind's name (`number`, `text`, `boolean`, `cell`).
- Two genes giving one word in a scope is "a name here already", at load.

## Uncertain numbers (the owner's rulings, 12DEC2026)
- `tri`, `pert`, `±`, `normal` give a number with 500 samples, drawn from the page's seed (`page-seed`, the host's;
  `seeded n`, `named "pour"`). `+ - * / max min` sample by sample, a plain number on either side.
- Read with `p50`, `p80`, `p-at n`, `mean`, `odds-under x`, `odds-over x`, `shown`. In a text or a view it shows its
  range, P50 to P80, never one figure.
- Comparing one (either side), `=` against a number, `if` and `match` are errors that point to its odds.

## House style (the owner)
- A change is a rebind on the name or path (`rfi status := "Closed"`); `..` joins cells (lists, genes).
- Library words read as English after the thing they're about (`r is-late today`); each has a `#` note ending
  "Example: … gives …", which the suite runs on both engines.
