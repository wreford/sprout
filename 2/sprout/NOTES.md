# Sprout 2.0's core: notes and questions for the owner

`core.js` is the reference evaluator (the definition), `lib.sp` the standard library in Sprout, `tests.js` one small
program per rule (`node 2/sprout/tests.js`). It follows `docs/PROPOSAL-SPROUT-CORE.md` and the decisions made in
conversation after it (rebinding, `count`, `..`, lazy cells, effects as data). Below: every rule the code had to settle
that neither says, most important first. Each is a question; the code does what is written until the owner decides.

## Decided by the owner (04DEC2026)

- **Functions reach every binding around them.** A plain value sees only what is bound above it (its own name inside
  its value means the binding before it: `x : x .. [y : 5]`, and `x : [y : x]` gives the outer x). The body of a cell
  that takes input runs later, so it may use any binding of the cells around it, before or after it, its own included:
  functions can call each other, and the library's order no longer matters for them. A value that needs itself
  through a function is an error event naming both lines (`a on line 2 needs its own value here, on line 1: a loop`).
  With names bound again, a function gets the nearest binding above it, else the first below.
- **Extending a kind has its own word.** The kind cells are `literal-number`, `literal-text`, `literal-cell` and
  `literal-code`: `literal-text : literal-text .. [shout : [left .. "!"]]` extends texts made in that scope, and `text`
  is an ordinary name. `..` is one word for every value: a text joins whatever is on its right (`"a" .. "b"`), a cell
  merges or appends; a kind is a cell, so `literal-text .. […]` merges.
- **Indentation means the same inside brackets.** A line indented further than the line above opens a cell, the last
  term of that line, unless the line above ends with a comma, `[`, `(`, `|` or an operator: then the line carries on
  the item (`[1,` then `  2]` is a flat list; `1 + 2 +` then `  3` is 6). The same indent starts a new item; an indent
  that lines up with nothing stops the load. Each bracket keeps its own indents, and a line starting with a closing
  bracket ends them.
- **Canonical text** (`format.js`): Sprout text is the export format. `format` writes one item a line, a cell on one
  line when it fits in 100 characters, else indented under the line it ends (in brackets after an operator, or where a
  cell stands alone), match's pairs two a line, paths as written, fields in the order written (a `#` field stays where
  it was put). Reading the output gives the same cells; formatting it again changes nothing (tested on every page, the
  editor and the library).
- **No comment syntax; notes are data.** `--` means nothing special (it's a word like any other). A field whose name
  starts with `#` is metadata about the cell it's written in, by convention: `#type : "procedure"`, `#version`,
  `#author`, `#note : "…"`, or `#why-cache : "…"` written just above the line it explains. They're plain fields read
  with plain sends (`stair #type`). A run never works out a `#` field (it's only read when asked for), so wrapping code
  in one turns it off; it must still read as Sprout. Tools honour the convention: a code hash or a compiler's cache
  skips `#` fields (none is built yet), the formatter keeps them where they were written, and the editor's reading
  view shows them in place as notes. The library, the view words, the example pages and the editor carry their notes
  this way.

## Rules invented, most important first

4. **Methods.** A cell that is the whole value of a field and mentions `left` is a method (read from a value, `left` is
   that value; it runs at once unless it takes input). A cell mentioning `left` anywhere else is plain data, so
   `[1, left]` inside a method is a list. `left` inside a function inside a method counts; inside a field of a plain cell
   it doesn't (that field is its own method).
5. **A function has no kind.** `f count` always sends `count` to `f`, even though lists know `count`. A function can't
   be compared with `=` (a function is only equal to itself anyway).
6. **true and false.** The core's two cells pick a part (`true [a, b]` gives `a`) and are cells for everything else.
   A comparison answers with whatever `true` and `false` name where it is written; an error gives the `false` in scope.
   `not` is a word in front (`not done`); now that functions reach names below them it could also be a field.
7. **Text sent to a value.** `x "y"` reads field y when x has it. A text worked out (`left (~f name)`) also reads that
   field when x takes no input. A text joined with anything else shows it: `"n = " .. 5`.
8. **Unpacking.** Several input names take the cell sent by field name first, else the next part not yet taken. A
   default belongs to the last name before it (`[x y : 0 | …]`: y's). Defaults can't see the other inputs.
9. **`any`** is the cell `[anything : "any"]`; a key equal to it matches everything. **`match` with nothing matching**
    gives false.
10. **Units.** A quantity is an amount and a power of metres; sending a unit multiplies by it, which is what makes
    `3.6 m * 2.4 m` (read `(3.6 m * 2.4) m`) an area. Adding quantities of different powers gives a text saying so: the
    language has no way for Sprout code to raise an error event yet. Should it have one (`fail "…"`)?
11. **Equality and kinds.** `=` compares content and ignores kinds: `5` made in the library equals `5` made anywhere.
12. **Text escapes:** `\{`, `\}`, `\"`, `\\` and `\n`. A word is any run without spaces or punctuation, so `x-1` is one
    word and `5-3` is `5` sent `-3`: write `5 - 3`.
13. **Time budget.** A host runs a step within a budget (EVENT-LOOP rule 16); the core checks the clock every 1,024
    chains and stops the step as an error event. Going too deep (a recursion that never ends) is caught the same way.
14. **Errors inside the library** are reported at the library's line (`lib line 52: …`), not at the line of the page
    that called it. The editor shows them on the page's last line that ran.
15. **Effects.** `print` acts at once (the one effect in the core). Effects as data (`save` builds a work order) are host
    words: see `2/host/`.

## What the library does with only the core's words

The core's words are the operators, `count`, `has`, `@`, `..`, `=`, `floor`, `size`, `split`, `join` and `print`, and the
kinds `literal-number`, `literal-text`, `literal-cell`, `literal-code`; everything else is `lib.sp`: `and or not if match any`, `each keep fold times last take drop sort isn't is-empty`, `% mod max min`, text
`lines words`, and units. Lists are built by `spread`, which splits a range in halves so 3,000 parts are 12 calls deep,
not 3,000. `sort` is a merge sort whose merge still goes as deep as the list is long.

## Speed (Node, this machine; a phone is three to five times slower)

The library loads in about 6 ms. `fib 20` (21,891 calls) takes about 30 ms; 1,000 parts through `each` and `fold`,
about 35 ms; sorting 300 numbers, about 75 ms. No caching: answers are worked out every time.

## Rules the host and the editor settled (2/host, 2/editor)

16. **A page is a file of sections** (fields): title, kind, requires, start, about, update, draw, tests, and any
    helpers. A plain section sees only those above it, so `about`'s live values come after `start`; functions (update,
    draw, helpers) reach every section. Where each section runs is shown beside it (a simple version: everything runs in the worker).
17. **update's answer** is the new state, or a cell with a field `state` (and `do`, its work orders). A state that is
    itself a cell with a field called `state` would be read the second way.
18. **Work orders.** `save`, `read` and `swap` build `[effect, cell, line]`. A work order built during `update` and not
    in `do` is a note (`this save is never carried out: put it in do`). A work order whose effect the page doesn't
    list in `requires` isn't carried out. What only the world can answer (`read`, and a save's version number) comes
    back as the next event.
19. **The host's words** for pages: `check` (a source loaded and run, its draw given its start, its tests run: values,
    errors, sections) and `guard` (a function run with its errors kept apart, for running another page inside the
    editor). Both are pure, not effects.
20. **A view is worked out whole** when it's drawn, so a mistake anywhere in it counts as the draw's.
21. **The last good code.** The host keeps the code that last finished a step and a draw. When newer code fails at
    either, it goes back to that code, redoes the step and sends `swap-failed`. At start it runs the newest saved
    version of the editor that loads and draws, else an older one, else the shipped file (`?shipped` runs the
    shipped file).
22. **Shipped pages** are added as a version when the shipped file changes, unless the page has been edited in this
    browser since.
23. **A second tab** can't open the database file while the first has it (one connection to the file pool), so it
    works in memory and says so.

## The notebook (2/editor, 2/host; 04DEC2026)

24. **A cell is a top-level item** of a page: a binding, a part or a `#` note. Its text runs from its first line to the
    line before the next item; the blank lines after it belong to it (its gap), so the page's source is its cells' texts
    and gaps joined, and the editor edits, adds, deletes and moves cells as a list. A cell whose edit turns into two items
    becomes two cells.
25. **Reactive.** A cell's inputs are the page's names its code mentions (at any depth), its own included: in
    `x : x + 1` the `x` on the right is the field above, so editing `x : 1` reruns it (fixed 04DEC2026). A cell
    runs again when its text changed or any cell it uses (all the way up) ran again; any other cell keeps its value
    from the last check (the run is seeded with it). When the page's set of names changes (a cell added, removed or
    renamed), every cell runs again. `draw` given `start`, and the tests, run only when their cells do.
26. **Stale.** A cell is stale when a cell it uses (all the way up) has a mistake; it says which. While the worker works,
    the tab fades the cell being typed in and every cell downstream of it. When the page doesn't read at all (a bracket
    left open), every cell is stale and the editor keeps the last cells that read.
27. **Outputs** (described by the host, shown by the tab): a number, a true or false, or a quantity (an amount and a power
    of metres) plainly; text as text; a list of two or more cells with the same fields, and no parts, as a table; any
    other cell as a tree (open when it has six entries or fewer), three levels deep and 50 entries at most; a function
    as the names of its inputs. A cell that is only a literal shows no output (it says itself). An app page's preview
    runs in its `draw` cell.
28. **The phone's key bar** shows on touch screens while a cell is being edited: `[ ] ( ) : | .. { } "` and an indent,
    and up to six names that start with the word before the caret (the page's names and the library's).

## Runs, pausable by default (the owner, 04DEC2026; 2/host/loop.js)

**An experiment.** Rules 29 to 34 describe a prototype that does not follow section 2 of `docs/REVIEW-SPROUT-2.md`
(effects written where they happen, a turn all or nothing, a wait ends the turn). It is kept to measure pausing, not as
the design.

29. **Slicing.** The core opens a run (its cell, its inputs, its items, none worked out) and works its items in order
    while the host allows (`open`, `go`); everything else is the loop's, in `2/host/loop.js`. The loop checks the clock
    between a run's top-level items and pauses when the step's 16 ms are used; at least one item runs a step. An item is
    never split: what it calls runs to the end, and a long item makes a long step (the step can't be shorter than its
    longest item). Waiting for the world stays explicit.
30. **`at-once`** is a loop word: `stats : at-once [a : …, b : …]` works out the whole cell (every field and part, all
    the way down) within its item, so nothing in it waits for a later step; written as one item, it can't be divided.
    A whole run can be made at-once by the host (`r.atOnce`).
31. **Pinned reads.** `get key` reads the loop's store as of the version the run began on, and records which item read
    which key. Outside a run it reads the latest. The store is append-only (`memStore` in memory; `records` in the
    worker's SQLite, with a growing version), so the versions a run began on stay readable until it finishes
    (`oldestPin` says which, for a store that thins old versions one day).
32. **Effects at the end.** A run's work orders are the values of its items that are work orders (or lists of them),
    in item order; `put [key, value]` is one. They're carried out only when the run finishes and commits.
33. **Conflicts.** At the end, if a key the run read has changed since its pin, the items that read it and every item
    that uses them (by the names in their code, all the way down; functions reach names below them) are worked out again,
    with a new pin, sliced like the first pass; after two reworks, a third is done at once (nothing can change
    meanwhile), then the run commits. Known limit: a read made inside a lazy cell built by one item but first read by
    a later one is charged to the later item.
34. **Measured** in `2/perf.html` (linked from the 2.0 page), rows as /perf/ writes them; `?small` runs a tenth.

## Fixed after the review (04DEC2026)

- **`sort`** merges by splitting in halves (the first side's middle, and a binary search for where it goes in the
  second), so its depth grows with the log of the length: 2,000 numbers sort; equal ones keep their order.
- **One event is all or nothing** in the worker: the effects `update` asks for run inside one SQLite transaction, and the
  state moves, and the events they answer with are queued, only when every one of them succeeds. Otherwise nothing is
  kept, and a note says why.
- **The notebook after a rebinding**: see rule 25.
- **`emit` and its queue are gone** from `core.js` (5 lines): nothing in `2/` used them. Errors still go to `on.error`.
- **The test runner** in `tests.js` ran the tests added after its loop never; it now runs every test, and says so if any
  is skipped. The five run tests and the notebook test now run (one expectation was corrected: the rework also redoes
  the run's last line, which reads `e`).
