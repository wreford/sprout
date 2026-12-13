# Sprout 2.0: notes and questions for the owner

`core.js` is the reference evaluator (the definition), `lib.sp` the standard library in Sprout, `format.js` the
canonical text, `tests.js` one small program per decision (`node 2/sprout/tests.js`; it counts what ran), and `2/host/loop.js` the loop in SQLite. Since
04DEC2026 they follow `docs/REVIEW-SPROUT-2.md`: its Owner decisions and the ones decided on his delegation. Nothing
still Proposed or left open there is built. Values stay canonical Sprout text (`show`, with named fields in order) until
values as bytes are taken up.

Every rule below is one the code had to settle that the review doesn't. **Each is a question**, not a decision; the code
does what is written until the owner says otherwise. Most important first.

## Questions: the core

1. **Decided (owner, 04DEC2026): as written, an error; see the review.** **Where a change can go.** `:=` (and a method's change coming back) reaches the names of the cell it's written in,
   of round brackets and cells being made around it, up to the function run it's in, and, in a method, the fields of the
   cell that got the message. It never reaches a name outside a function: `f : [x | rfi close]` with `rfi` outside `f`
   is an error ("rfi isn't a name of this cell"). Should a function's change go back to a name outside it?
2. **Answered by the held-brackets trial (06DEC2026): only round brackets pass a change out.** A step in `[ ]` is held (worked
   out when read), so it never changes a name outside its cell: `[rfi close-with "done", rfi status]` says so and shows
   `(d : rfi close-with "done", [d, rfi status])`. Is that the line the owner wants if the trial stays?
3. **Decided (owner, 06DEC2026): a field hides an outer name for the fields after it; the error says so; see the review.** **`:` and outer names.** `:` is an error only when the name is in the same cell; a cell may make a name that a cell
   around it has (`x : 1, c : [x : 2]`). Otherwise every record would have to avoid every name in scope.
4. **What makes a method.** A cell without `|` whose steps change (`:=`) a name it didn't make itself runs when sent,
   inside the cell that got it. A function (with `|`) read from a cell is a method too: its names are that cell's fields,
   then its own message; if it changes one of them, it gives back the changed cell. A field holding a plain cell stays
   data.
5. **A kind's words see the value, not its fields; a gene's see its fields.** (Genes: owner, 06DEC2026.) A word written in a
   `literal-…` cell's own cell (`literal-cell : literal-cell .. [ … ]`) sees the value by the kind's name, below. A word
   of a gene joined on (`literal-cell : literal-cell .. dated`) runs inside the cell: its fields are names, then the
   words cells answer (on the same cell), then `cell` (the cell whole, for `cell has "court"`), then the gene's own
   names. A name it reads that the cell lacks: "is-late needs a due field; this cell has title, status". Where a word is
   written decides which it is: is that the line, or should a gene's word be marked some other way?
   Inside `literal-number`'s words the value is `number` (`text`,
   `boolean`, `cell` likewise) and nothing else; a cell's own methods see its fields as names. So a record with a field
   called `f` or `go` never breaks the library. Booleans are a fourth kind (`literal-boolean`, `boolean`): the review
   names three.
6. **Field first, then kind, then a name.** `x y` is x's own field y, else its kind's word y (from where it's used),
   else the value of the name y sent to x; when y is none of these the error says "x has no field y". After a word
   still waiting for its message (a cell with `|`, a method, a word of the host or of a kind sent to a value), a name
   in reach always means its value: `xs take count` with a page's own `count`, `r .. shown`, `i >= p50` (the first
   batch, 13DEC2026, problem 11). A cell with `|` has no fields, so it answers no word of the cells' but `=` and `!=`:
   `f get "a"` says so (problem 20).
7. **`!` and round brackets** (owner, 06DEC2026: `( … )` is exactly `[ … ]!`). `x!` gives a cell's last step's value, in
   the order written: a value step's (if that is a function, it's called with no message, so `(f)` is the error the
   review describes, "x is missing"), or a name made or changed last (its value, not called). A cell with no step gives
   no value (an error); a record read from the store has no order, so `!` on it is an error. `[ … ]!` written in place is
   read as `( … )`.
8. **A run's value** (on trial since 06DEC2026, see the review). A call, and round brackets, give their last step's value,
   whatever the step: a value, a name made (its value) or a change (the name's new whole value; in a method, a change to
   the cell that got it gives that cell). With no step, it's an error ("this gives no value"). A method that changed the
   cell that got it and ends in that change gives the changed cell. A file's last value is worked out the same way. Names made inside round brackets stay inside them.
9. **Held cells.** A held input that is a cell written in place (`[a, b]`) gives `#count` and a field by number without being
   made; the picked step is worked out alone, so a named step beside it isn't seen. Unpacking several inputs from such a
   cell keeps each held; its named steps can't see each other.
10. **A change kept by nothing.** Through no name, a method with changes and a final value is an error; with no final
    value, the changed cell is the line's value. A changed cell given as the value of a step that isn't the last is not
    checked.
11. **Equality.** `=` compares canonical text: numbers to 15 significant digits, named fields in name order, functions by
    their text (not what they captured), held fields by their values. Is a function's content its text alone?
12. **Depth.** 100 of the page's own calls waiting on each other, every one counted (a tail call, a lazy name or a gene's
    word written in the page too), the library's own calls not; brackets 100 deep when written (decision 96, round 29). Is
    100 the number?
12a. **No Infinity, no NaN** (owner, 07DEC2026): a step that would give one is an error at the writer's line: `/` by 0 (and -0, 0 / 0), `mod 0`, an answer past about 10^308 (`*`, `+`, `-`, `/`, `exp`, `raised-to`), `sqrt` of a negative number, `ln` of 0 or less, a number written or a text read past 10^308; on both engines and in WebAssembly (round 30). `%` divides by 100, so never. Trigonometry is ring 2's, in Sprout (`sin`, `cos`, `tan`, `atan`, `atan2`, `asin`, `acos`, `radians`, `degrees`), and the same rule holds: `asin` or `acos` of a number outside -1 to 1 is an error.
13. **`#` notes are held (the trial).** A `#` field is a real field, worked out when read, like any other: code wrapped in a
    `#` field runs only if something reads it (showing the cell does). Is that enough to turn code off?
12b. **The first batch of language fixes** (the owner, 13DEC2026: "Fix Sprout."; decision 108, tag `sprout-2.0-beta.0`).
    A step of a run (not its last) whose value is a word still waiting for its message is an error: it would do
    nothing (problem 3). An effect sent by a word the page gives a kind or a gene (`literal-number : … .. [ping : [m |
    print m]]`) counts wherever it is written in a held step's chain, so `[a : 5 ping 1]` is the load error (5); `wait`
    and `print` count only first in a step, so `p wait` reads a field (13); `ask` is the view word until the host gives
    the effect (8). `try [ … ]` gives `[ok : value]` or `[error : "line …: …"]`, every effect inside refused (10);
    `when (test) [value]` gives the value or `none` (9). `x := x` is an error: inside `s .. [ ]` the right-hand `x` is
    `s`'s own (2). A word on the right of `<` or `+` that is still waiting, `a < f [x]`, says to write `a < (f [x])`
    (1). A copy works out again a field that reads the fields above it through a `[ ]` it sends (18). A kind's or a
    gene's word may name `true` (19); a gene's word reading a field the cell lacks says which on both engines (21).
13a. **Holding, as built (the trial, round 20; owner, 06DEC2026: every field follows a copy).** A cell's step is held and
    worked out when read, in the cell asked: it sees the names made above it (a copy's newest version of each), its own
    name as the version before it, then the names outside (`2/sprout/hold.js`, shared by both engines). So `order ..
    [quantity := 50]` gives `cost : quantity * rate` the copy's value, and `old : x, x := x + 1` in a joined cell gives
    the new x; a field that this way needs itself is the "reads itself" error. `~` on a field is an error with the fix:
    there is one kind of field. `~` stays for a name in a run (`[x | ~y : …]`, whose steps run in order) and a held input
    (`[~b | …]`). The input could go (a caller writes `f [b]` and the cell reads `b!`), but every `or`, `and` and library
    word taking one would need brackets at each call, so it stays. `print` counts as an effect, and (coordinator for the owner, 07DEC2026) an effect in a held step of a cell is an error, never silent: the reader stops the page at the step when it can see one (the host's, or a word of the page that sends one, called), and a turn stops when one is first reached any other way; a page's tests cell runs with effects stood in, so it may call update; a message's steps (`f [a, b]`, if's and match's results) are read by what they're sent to, so they may send one. (A lazy name in a run may still send one, at most once a turn.) A
    name's version is its binding: versions per field wait for a measurement that asks (none did). Made straight away: a
    literal, a `[ ]` that reads no name above it, a plain name outside; the compiler (strategy held: early) works every
    other step out as it is made unless that would fail or send an effect, keeping its meaning held. `each` and `times`
    keep their results as names worked out in the run (`[i | v : f (cell i), [v]]`), so their effects stay in `each`.
    How the compiler keeps it cheap (the meaning unchanged): a step worked out as its cell is made is kept as a plain
    value when nothing it read can change, because a run's names are final once it ends and only the names a run
    changes with `:=` (known when it's compiled) are kept with versions; a step that read names above it keeps its step
    (code shared by every cell of that definition) and only the outside names its step uses, so a copy that changes a
    field works out again exactly the fields that read it, in order (a loop that makes is left held, so reading it says
    so). A name changed by a method's change going back (`rfi close`, no `:=` written) counts too: a method that changes
    the cell that gets it is known when the code defining it is read (`METHODS`), so a run that sends one keeps that
    name with versions. Each cell definition's plan (which steps are literals, `[ ]`, worked out straight, or held) is
    worked out once when it is compiled. A method that only arrives as a value from outside any code read (none today)
    would not be known.
14. **Partly decided (owner, 05DEC2026): `:=` along a path follows a name's number, as reading does; see the review.** **Paths only with `:=`.** `rfi due : 5` is an error; to add a field, `rfi := rfi .. [due : 5]`.
15. **`..` on text** shows what's on its right (`"a" .. 5` is `"a5"`).
16. **Pausing costs nothing unless asked.** The evaluator is written as generators, so a run can stop before any step
    (inside a call too) and go on later; it yields only when the host's `hooks.pause` says so (each turn's clock, or
    always, for the pause fuzzer).
17a. **Joining (`[x, y]` is `[x] .. [y]`, owner, 06DEC2026).** A cell written in place on the right of `..` runs its steps
    on a copy of the left's names, so they see them (`s .. [today := e today]` reads `s`'s own `today` if it names `today`;
    an outer name the left also has is hidden, so `s .. [rfis := rfis]` reads the state's `rfis`: give the outer one
    another name first). A cell already made on the right adds its fields (a name in both is an error). A field named by
    a text (an event's part) is changed with the library's `with [name, value]`, which also adds it when it isn't there.
    A cell without `|` that changes a name it didn't make is a method, not a cell, so it can't be the left of `..`. Is
    hiding outer names the wanted reading, or should the right side see only the left's fields it changes?
17. **Units.** `quantity [number, scale]` makes a quantity in metres with a power (`mm : quantity [number, 0.001]`), plain data, its `*` and `+` a gene (`quantities`; its own `m` would make a quantity endless to show, and `m` on every cell clashed with names);
    a plain number has `amount` (itself) and `power` 0, so a quantity times a number works.
17b. **Uncertain numbers** (the owner's rulings, 12DEC2026; the library step, decision 107; the core, decision 108). `tri [low, likely, high]`, `pert [low, likely, high]`, `x ± y` (a triangle from x - y to x + y) and `normal [mean, sd]` give a number that carries 500 samples (`sample-count`), plain data
    (`[#kind : "uncertain", is-certain : false, samples : …]`), drawn with `draws` from the page's seed (`page-seed`, which the host gives; 2026 when it gives none) at its own stream: `named "pour"` names the stream, `seeded n` the seed. `+ - * /`, `max` and `min` work sample by sample (a gene, `uncertain`, with quantities'), a plain number on either side (on the left the core makes it one of the same samples first); the same name twice is the same
    samples. Reading: `p50`, `p80`, `p-at n` (a one-letter `p` on every cell would take a page's `xs p`), `mean`, `odds-under x`, `odds-over x`, `shown`. Comparing one (`<`, `>`, `<=`, `>=`, on either side), `=` or `!=` against a number or another, `if` and `match` are errors that point to its odds (`= none` is still asked, so `else` works). In a text (`"{x}"`) or a view it shows its range, P50 to P80. Not yet: the stream taken from the name a number is bound to (`named` until then).

## Questions: the host and the editor

18. **Effects in a check or a preview** are not carried out: each gives `true`. A page's tests that look at an effect's
    result see `true`.
19. **`requires`** is a cell of texts (the effects' names): `requires : ["save", "swap"]`.
20. **`read`** is a text word that reads a page from the store (`"counter" read`): a read, not an effect.
21. **A page's preview runs** when its `start`, `update` and `draw` cells are fine (no mistake, not stale).

## Questions: the loop (2/host/loop.js; the owner: SQLite is the loop's memory and scheduler, the host only a pump)

22. **One door, and where it isn't yet.** Every change to the store (records, pages' versions, code, `requires`) is an
    effect carried out in a turn; the host seeds its shipped pages through a turn too. Writes outside a turn are the
    queue's own: an event pushed from outside (a person, a timer, the host), an event marked done because no one listens
    to it, a failed turn's tries counted, and the turns table. Is that the door's edge?
23. **Retries.** A failed turn leaves its event waiting, its tries counted; an event is tried again up to `retries`
    (2 by default), and a person's event (`ui`) only once, so a click isn't repeated later. When new code made a person's
    event fail, the editor's last good code gets it once more.
24. **Waits.** `wait [for : "approval"]` ends the turn (its effects carried out, the run kept as its code's hash, the
    word, its message and the log of its effects' results); the first event of that kind wakes it, run again from the
    top: effects already done get their results from the log, reads are fresh, and the wait's result is the event's data.
    Sending a different effect before the wait than last time is an error. Is "the first event of that kind" right?
25. **Reads and `was`.** `"rfi" records` reads a kind's records as of the store version the run began on (each once,
    latest version); `rec was` gives the version first read, before any wait. A record is a cell with `kind` and `id`
    fields, stored as canonical text with `sprout-value 1` in front.
26. **The safety rule.** A run that read nothing, saved nothing, or only added (a record with an id not there when it
    began) commits without a check; otherwise each kind it read must have the same change count. If not, it runs again
    whole, in turns; the third time at once (nothing can change meanwhile). A page's new version counts as a change, not
    an add.
27. **Cascades.** A turn whose effects cause an event more than 3 deep from the first fails (rule 6); `causes(id)` gives
    an event's chain of causes. Runaways (the same listener raising the same kind for the same record twice) aren't
    checked yet.
28. **Who and what.** Each turn records `unknown` for the person, the page and its code hash, an empty grant, and its
    event. `requires` is stored with each page version and not enforced. Pages reach the store only through their words
    (`records`, `was`, `save`, `notify`, `wait`, `read`).
29. **The app's state** (the editor's) is held in the worker's memory, not stored: a reload starts it again. Should an
    app's state be a record?
30. **Hashes** are FNV-1a in two lanes (16 hex digits), enough to name code, not to trust it.

## The notebook (2/editor, 2/host)

31. **A cell is a top-level step** of a page: a field, a value, a change (`:=`) or a `#` note. Its text runs from its
    first line to the line before the next step; the blank lines after it belong to it (its gap), so the page's source is
    its cells' texts and gaps joined, and the editor edits, adds, deletes and moves cells. A cell whose edit turns into
    two steps becomes two cells.
32. **Reactive.** A cell's inputs are the page's names its code mentions (at any depth), its own included. A cell runs
    again when its text changed or any cell it uses (all the way up) ran again; any other cell keeps its value from the
    last check. When the page's set of names changes, every cell runs again. `draw` given `start`, and the tests, run only
    when their cells do.
33. **Stale.** A cell is stale when a cell it uses (all the way up) has a mistake; a mistake it has because of that one
    isn't shown as its own. While the worker works, the tab fades the cell being typed in and every cell downstream.
34. **Outputs:** a number, true or false, or a quantity plainly; text as text; two or more cells with the same named
    fields and no numbered ones, as a table; any other cell as a tree (three levels, 50 entries); a function as the names
    of its inputs. A cell that is only a literal shows no output. An app page's preview runs in its `draw` cell.
35. **The phone's key bar** shows on touch screens while a cell is being edited: `[ ] ( ) : | .. { } "`, an indent, and
    up to six names that start with the word before the caret.

## Defects from the review's section 4, as of the rewrite

3. `each` works out its fields, so its effects happen: tested. 4. A record with a `count` field: the library's words use
`#count`, so the field clashes with nothing; since decision 75 `count` is a word on cells and texts, and a record's own
`count` field wins over it: tested. 5. `2 m = (2 m)` is true, and a quantity shows whole (its unit fields
are lazy, shown as code): tested. 1, 2, 6, 7 were fixed before the rewrite and stay fixed.

## Speed (Node, this machine)

The generators cost: `fib 20` about 60 ms (the evaluator before the rewrite: about 30 ms); 1,000 numbers through `each`
and `fold` about 45 ms; sorting 300 numbers about 240 ms. Plain names, literals and fields skip the generators.

## Compiled code cached in SQLite: shelved (04DEC2026)

Decided (compiled code kept by the hash of its source and the compiler's version), then shelved after measuring: making
the code is a small part of start-up. In Node, a cold start of the editor (the library, the view words, the editor page
checked) took 39 ms, of which writing the JavaScript and turning it into functions was 6.7 ms; the rest is JavaScript
warming up. In Chromium (the cloud machine), the editor's first draw was 271–316 ms, most of it SQLite opening, the
shipped pages saved and fetched, and the first check. Worth another look if a phone shows code-making taking longer.
