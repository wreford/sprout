# Sprout 2.0: notes and questions for the owner

`core.js` is the reference evaluator (the definition), `lib.sp` the standard library in Sprout, `format.js` the
canonical text, `tests.js` one small program per decision (`node 2/sprout/tests.js`; it counts what ran). Since
04DEC2026 they follow `docs/REVIEW-SPROUT-2.md`: its Owner decisions and the ones decided on his delegation. Nothing
still Proposed or left open there is built. Values stay canonical Sprout text (`show`, with named fields in order) until
values as bytes are taken up.

Every rule below is one the code had to settle that the review doesn't. **Each is a question**, not a decision; the code
does what is written until the owner says otherwise. Most important first.

## Questions: the core

1. **Where a change can go.** `:=` (and a method's change coming back) reaches the names of the cell it's written in,
   of round brackets and cells being made around it, up to the function run it's in, and, in a method, the fields of the
   cell that got the message. It never reaches a name outside a function: `f : [x | rfi close]` with `rfi` outside `f`
   is an error ("rfi isn't a name of this cell"). Should a function's change go back to a name outside it?
2. **A cell being made passes a change back out**, as round brackets do: `[rfi close-with "done", rfi status]` changes
   `rfi` where the cell is written. Is that wanted, or should only round brackets do it?
3. **`:` and outer names.** `:` is an error only when the name is in the same cell; a cell may make a name that a cell
   around it has (`x : 1, c : [x : 2]`). Otherwise every record would have to avoid every name in scope.
4. **What makes a method.** A cell without `|` whose steps change (`:=`) a name it didn't make itself runs when sent,
   inside the cell that got it. A function (with `|`) read from a cell is a method too: its names are that cell's fields,
   then its own message; if it changes one of them, it gives back the changed cell. A field holding a plain cell stays
   data.
5. **A kind's words see the value, not its fields.** Inside `literal-number`'s words the value is `number` (`text`,
   `boolean`, `cell` likewise) and nothing else; a cell's own methods see its fields as names. So a record with a field
   called `f` or `go` never breaks the library. Booleans are a fourth kind (`literal-boolean`, `boolean`): the review
   names three.
6. **Field first, then kind, then a name.** `x y` is x's own field y, else its kind's word y (from where it's used),
   else the value of the name y sent to x; when y is none of these the error says "x has no field y".
7. **`!` and round brackets.** `x!` gives a cell's last numbered field; if that is a function, it's called with no
   message, so `(f)` is the error the review describes ("x is missing"). A cell with no numbered field gives no value
   (an error).
8. **A run's value.** A call gives its last numbered step; with none, it's an error ("this gives no value"), unless it's
   a method that changed the cell that got it (then the changed cell).
9. **Held cells.** A held input that is a cell written in place (`[a, b]`) gives `#count` and a field by number without being
   made; the picked step is worked out alone, so a named step beside it isn't seen. Unpacking several inputs from such a
   cell keeps each held; its named steps can't see each other.
10. **A change kept by nothing.** Through no name, a method with changes and a final value is an error; with no final
    value, the changed cell is the line's value. A changed cell given as the value of a step that isn't the last is not
    checked.
11. **Equality.** `=` compares canonical text: numbers to 15 significant digits, named fields in name order, functions by
    their text (not what they captured), lazy fields by their code. Is a function's content its text alone?
12. **Depth.** 400 calls (lazy fields count). Is that the number?
13. **`#` notes run.** A `#` field is a real field, so it's worked out when its cell is made: wrapping code in a `#` field
    no longer turns it off. How should code be turned off now?
14. **Paths only with `:=`.** `rfi due : 5` is an error; to add a field, `rfi := rfi .. [due : 5]`.
15. **`..` on text** shows what's on its right (`"a" .. 5` is `"a5"`).
16. **Pausing costs nothing unless asked.** The evaluator is written as generators, so a run can stop before any step
    (inside a call too) and go on later; it yields only when the host's `hooks.pause` says so (each turn's clock, or
    always, for the pause fuzzer).
17. **Units.** `quantity [number, scale]` makes a quantity in metres with a power (`~mm : quantity [number, 0.001]`);
    a plain number has `amount` (itself) and `power` 0, so a quantity times a number works.

## Questions: the host and the editor

18. **Effects in a check or a preview** are not carried out: each gives `true`. A page's tests that look at an effect's
    result see `true`.
19. **`requires`** is a cell of texts (the effects' names): `requires : ["save", "swap"]`.
20. **`read`** is a text word that reads a page from the store (`"counter" read`): a read, not an effect.
21. **A page's preview runs** when its `start`, `update` and `draw` cells are fine (no mistake, not stale).

## The notebook (2/editor, 2/host)

22. **A cell is a top-level step** of a page: a field, a value, a change (`:=`) or a `#` note. Its text runs from its
    first line to the line before the next step; the blank lines after it belong to it (its gap), so the page's source is
    its cells' texts and gaps joined, and the editor edits, adds, deletes and moves cells. A cell whose edit turns into
    two steps becomes two cells.
23. **Reactive.** A cell's inputs are the page's names its code mentions (at any depth), its own included. A cell runs
    again when its text changed or any cell it uses (all the way up) ran again; any other cell keeps its value from the
    last check. When the page's set of names changes, every cell runs again. `draw` given `start`, and the tests, run only
    when their cells do.
24. **Stale.** A cell is stale when a cell it uses (all the way up) has a mistake; a mistake it has because of that one
    isn't shown as its own. While the worker works, the tab fades the cell being typed in and every cell downstream.
25. **Outputs:** a number, true or false, or a quantity plainly; text as text; two or more cells with the same named
    fields and no numbered ones, as a table; any other cell as a tree (three levels, 50 entries); a function as the names
    of its inputs. A cell that is only a literal shows no output. An app page's preview runs in its `draw` cell.
26. **The phone's key bar** shows on touch screens while a cell is being edited: `[ ] ( ) : | .. { } "`, an indent, and
    up to six names that start with the word before the caret.

## Defects from the review's section 4, as of the rewrite

3. `each` works out its fields, so its effects happen: tested. 4. A record with a `count` field: the library uses
`#count`, and there is no `count` word: tested. 5. `2 m = (2 m)` is true, and a quantity shows whole (its unit fields
are lazy, shown as code): tested. 1, 2, 6, 7 were fixed before the rewrite and stay fixed.

## Speed (Node, this machine)

The generators cost: `fib 20` about 60 ms (the evaluator before the rewrite: about 30 ms); 1,000 numbers through `each`
and `fold` about 45 ms; sorting 300 numbers about 240 ms. Plain names, literals and fields skip the generators.
