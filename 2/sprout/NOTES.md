# Sprout 2.0's core: notes and questions for the owner

`core.js` is the reference evaluator (the definition), `lib.sp` the standard library in Sprout, `tests.js` one small
program per rule (`node 2/sprout/tests.js`). It follows `docs/PROPOSAL-SPROUT-CORE.md` and the decisions made in
conversation after it (rebinding, `count`, `..`, lazy cells, effects as data). Below: every rule the code had to settle
that neither says, most important first. Each is a question; the code does what is written until the owner decides.

## Rules invented, most important first

1. **Where a binding's own name points.** Names can be bound again, and each use sees the nearest binding above. Inside
   a binding's own value, its name means the binding before it (`x : x .. [y : 5]`, and `x : [y : x]` gives the outer
   x), except inside a cell that takes input: a function body runs later, so from there every binding above is in
   reach, its own included (recursion; a list word in `cell : cell .. [each : …]` makes lists of the new `cell`). A
   function sees only what is bound above it, so there is no mutual recursion, and the library's order matters.
2. **A kind's own fields answer its values.** `text .. [lines : …]` would call text's join on the kind cell itself, so the
   core's text `..` passes a left side that isn't text on to the cell merge. Extending a kind works, but a kind whose
   values answer `..` (or any word) differently from cells shadows that word for the kind itself. Is that acceptable, or
   should extending a kind have its own word?
3. **A kind is a cell.** Looking up a kind for a value being made passes over a binding of that name that isn't a cell,
   so an input called `text` doesn't change what kind `"…"` makes. Without this a page that names a field `text` breaks
   every text after it.
4. **Methods.** A cell that is the whole value of a field and mentions `left` is a method (read from a value, `left` is
   that value; it runs at once unless it takes input). A cell mentioning `left` anywhere else is plain data, so
   `[1, left]` inside a method is a list. `left` inside a function inside a method counts; inside a field of a plain cell
   it doesn't (that field is its own method).
5. **A function has no kind.** `f count` always sends `count` to `f`, even though lists know `count`. A function can't
   be compared with `=` (a function is only equal to itself anyway).
6. **true and false.** The core's two cells pick a part (`true [a, b]` gives `a`) and are cells for everything else.
   A comparison answers with whatever `true` and `false` name where it is written; an error gives the `false` in scope.
   `not` is a word in front (`not done`): `true` can't name `false` before `false` exists, and both are made in one
   order.
7. **Indentation inside brackets means nothing** (as the proposal says), so `[x | x match` followed by indented pairs
   is `x match` with no input, then loose parts: a quiet trap. Functions with indented bodies are written
   `f :` then `  x |` on its own line. Should `|` at the end of a line open an indented body?
8. **Text sent to a value.** `x "y"` reads field y when x has it. A text worked out (`left (~f name)`) also reads that
   field when x takes no input. A text joined with anything else shows it: `"n = " .. 5`.
9. **Unpacking.** Several input names take the cell sent by field name first, else the next part not yet taken. A
   default belongs to the last name before it (`[x y : 0 | …]`: y's). Defaults can't see the other inputs.
10. **`any`** is the cell `[anything : "any"]`; a key equal to it matches everything. **`match` with nothing matching**
    gives false.
11. **Units.** A quantity is an amount and a power of metres; sending a unit multiplies by it, which is what makes
    `3.6 m * 2.4 m` (read `(3.6 m * 2.4) m`) an area. Adding quantities of different powers gives a text saying so: the
    language has no way for Sprout code to raise an error event yet. Should it have one (`fail "…"`)?
12. **Equality and kinds.** `=` compares content and ignores kinds: `5` made in the library equals `5` made anywhere.
13. **Text escapes:** `\{`, `\}`, `\"`, `\\` and `\n`. A word is any run without spaces or punctuation, so `x-1` is one
    word and `5-3` is `5` sent `-3`: write `5 - 3`.
14. **Time budget.** A host runs a step within a budget (EVENT-LOOP rule 16); the core checks the clock every 1,024
    chains and stops the step as an error event. Going too deep (a recursion that never ends) is caught the same way.
15. **Errors inside the library** are reported at the library's line (`lib line 52: …`), not at the line of the page
    that called it. The editor shows them on the page's last line that ran.
16. **Effects.** `print` acts at once (the one effect in the core). Effects as data (`save` builds a work order) are host
    words: see `2/host/`.

## What the library does with only the core's words

The core's words are the operators, `count`, `has`, `@`, `..`, `=`, `floor`, `size`, `split`, `join` and `print`; everything else
is `lib.sp`: `and or not if match any`, `each keep fold times last take drop sort isn't is-empty`, `% mod max min`, text
`lines words`, and units. Lists are built by `spread`, which splits a range in halves so 3,000 parts are 12 calls deep,
not 3,000. `sort` is a merge sort whose merge still goes as deep as the list is long.

## Speed (Node, this machine; a phone is three to five times slower)

The library loads in about 6 ms. `fib 20` (21,891 calls) takes about 30 ms; 1,000 parts through `each` and `fold`,
about 35 ms; sorting 300 numbers, about 75 ms. No caching: answers are worked out every time.

## Rules the host and the editor settled (2/host, 2/editor)

17. **A page is a file of sections** (fields): title, kind, requires, start, about, update, draw, tests, and any
    helpers. Each section sees only those above it, so `about`'s live values come after `start`, and helpers come
    before `update`. Where each section runs is shown beside it (a simple version: everything runs in the worker).
18. **update's answer** is the new state, or a cell with a field `state` (and `do`, its work orders). A state that is
    itself a cell with a field called `state` would be read the second way.
19. **Work orders.** `save`, `read` and `swap` build `[effect, cell, line]`. A work order built during `update` and not
    in `do` is a note (`this save is never carried out: put it in do`). A work order whose effect the page doesn't
    list in `requires` isn't carried out. What only the world can answer (`read`, and a save's version number) comes
    back as the next event.
20. **The host's words** for pages: `check` (a source loaded and run, its draw given its start, its tests run: values,
    errors, sections) and `guard` (a function run with its errors kept apart, for running another page inside the
    editor). Both are pure, not effects.
21. **A view is worked out whole** when it's drawn, so a mistake anywhere in it counts as the draw's.
22. **The last good code.** The host keeps the code that last finished a step and a draw. When newer code fails at
    either, it goes back to that code, redoes the step and sends `swap-failed`. At start it runs the newest saved
    version of the editor that loads and draws, else an older one, else the shipped file (`?shipped` runs the
    shipped file).
23. **Shipped pages** are added as a version when the shipped file changes, unless the page has been edited in this
    browser since.
24. **A second tab** can't open the database file while the first has it (one connection to the file pool), so it
    works in memory and says so.
