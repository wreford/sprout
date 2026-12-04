# Proposal: Sprout's core, on one page (03DEC2026)

**Status: proposal, for the owner to read.** Agreed with the owner in conversation on 03DEC2026, point by point, and
built as an experiment in `2/sprout/` (04DEC2026: `core.js`, the reference evaluator; `lib.sp`; `format.js`; their tests;
`NOTES.md` lists the rules the code had to invent). Nothing here is built in `sproutsql/`. Where this differs from
`sprout3/spec.md` Part 1, this wins once agreed.

## The aim

Sprout's core fits on one page: a slow, obviously correct evaluator, about 100 lines, that is the definition of the
language. Everything else is library (written in Sprout) or optimizer (any size, allowed to cheat, required to give
exactly the page's answers: every test runs through both, and a fuzzer compares them; when they disagree, the page
wins). If something won't fit on the page, it isn't core.

## The model

- **A cell is fields and parts.** A field is a canned response: the answer the cell gives when sent that name. Fields
  and parts are cells. Parts count from 1.
- **Everything is a cell,** numbers and text included.
- **A cell's identity is its content.** Equal cells are the same cell.
- **Cells never change.** A changed thing is a new cell.
- **Behaviour is structure.** A cell does what its fields do. There is no prototype chain and no delegation.
- **Nesting is scope.** Looking up a name goes from this cell, to the cell around it, out to the file (a cell), then
  the globals.
- **A run is a cell.** Running a cell with inputs makes a new cell whose fields are its inputs and its bindings. There
  are no local variables.

## Reading text

| Written | Means |
|---|---|
| `[ ]` | a cell |
| `( )` | a group: one chain, worked out where it stands; no bindings inside |
| `,` or a new line | ends an item |
| `:` | binds: a name (or, if agreed, a path of names) on the left, the rest of the item on the right |
| `\|` | ends a cell's input names |
| `"…"` | text; `{ }` inside puts in the value of one chain, `\{` writes a brace |

- **Lines** (the owner, 04DEC2026). Inside brackets or not, a line indented further than the line above opens a cell,
  sent as the last term of that line, unless the line above ends with a comma, an open bracket `[ (`, `|` or an
  operator: then the new line carries on the item (`[1,` then `  2]` is a flat list; `total : 1 + 2 +` then `  3` is
  6). The same indent starts a new item; a smaller one closes cells back to the line it lines up with; an indent that
  lines up with nothing stops the load.
- **No comments** (the owner, 04DEC2026). Notes are data: a field whose name starts with `#` is metadata about the
  cell it's written in (`#type : "procedure"`, `#version`, `#author`, `#note : "…"`, `#why-cache : "…"` just above the
  line it explains), read with plain sends. A run never works out a `#` field, so wrapping code in one turns it off
  (it must still read as Sprout). A code hash and a compiler's cache skip `#` fields; the formatter keeps them where
  they were written; the reading view shows them in place.
- **Numbers:** `3`, `0.25`, `-5` (a `-` against digits belongs to the number).
- **No other literals.** Units, percent, dates, times and money are sends, or text sent a word: `200 mm`, `15 %`,
  `"2026-11-20" date`, `"9:30" time`. The compiler works those out once, when the program loads.
- **One pass, left to right, no backtracking.** `:` and `|` reinterpret the words before them as a name or as inputs.

## Items

- **An item is a binding or a part.** A binding is a declaration, not an expression: it has no value and can't sit
  inside a chain. Only parts have values. `(x : 5)` is an error; `[x : 5]` is a cell with that field.
- **A cell run gives its last part** (bindings skipped), or `false` if it has none.
- **Everything in a cell is worked out when first read**, and kept. Running a cell reads its items in order, so
  effects happen in the order written.
- **Names can be bound again; plain values before use** (the owner, 04DEC2026). Each use sees the nearest binding
  above it; inside a binding's own value, its name means the one before it (`x : x .. [y : 5]`). The body of a cell
  that takes input runs later, so it may use any binding of the cells around it, before or after it, its own included:
  functions can call each other. A value that needs itself through a function is an error naming both lines.

## Sends

- **`x y`:** if `x` has a field `y`, the result is that field's response. Otherwise `y` is looked up lexically and its
  value is sent to `x` as its input. If `x` can't take it, that's an error event.
- **`x "y"`:** if `x` has a field `y`, that field; otherwise the text is sent as input (so `print "hi"` prints).
- **Strictly left to right, no precedence.** `2 + 3 * 4` is 20. An argument that's a calculation goes in brackets:
  `fact (n - 1)`, `2 m + (30 cm)`.
- **Operators** (`+ - * / < > <= >= = != .. @`) are fields too, and take the next one term.
- **Left decides.** In `a + b`, `a`'s `+` answers. A plain number doesn't know lengths; the units library gives the
  `number` in its scope a `*` that does.
- **Methods.** A field whose cell mentions `left` binds `left` to the cell it was read from; if it takes input, that
  input is `right`.

## Inputs

- `[a b | body]`. One name takes the whole value sent; several names unpack the cell sent, by position or by field
  name. A missing input is `false` or its default (`[x y : 0 | …]`). `_` is the input of a cell that names none.
- **Inputs are eager by default.** `~` marks a lazy one: `[c ~body | …]`. Reading a lazy input works it out once;
  reading one part of a lazy cell works out only that part. Inside the body, `~body` is the code itself, not its value;
  code that is one word answers `name`.
- **Inputs are the one way to unpack.** No bracket patterns.

## Primitives

- **`..` puts things together,** one word for every value: lists append parts, cells merge fields (the right side
  wins), a text joins whatever is on its right.
- **`@` indexes parts from 1;** past the end gives `false`.
- **Every cell knows its part count** (stored when it is made), so a stored `false` is just a value, never the end.
- **`=` compares content.**

## Kinds

- A kind is a cell in scope, named `literal-number`, `literal-text`, `literal-cell` (and `literal-code`) (the owner,
  04DEC2026), so `text` and `number` stay ordinary names. A value is made from the kind in scope **where it is made**,
  and carries that kind's fields wherever it goes; an operation's result takes the kind of its left side.
- **Extending a kind** is composing it in a scope: `literal-number : literal-number .. [m : [length left]]`. Numbers
  made in that scope know `m`; numbers made elsewhere don't. Nothing changes behaviour at a distance.
- **Canonical text.** Sprout text is the export format: `format` writes any source in one canonical layout (one item a
  line, a cell on one line when it fits, match's pairs two a line, fields in the order written), and reading it back gives the same
  cells.
- **`true` and `false` are library cells.** A boolean sent a cell picks a part: `true` part 1, `false` part 2.

## Errors and the loop

- **Mistakes in the text stop the load,** naming the line: a bracket that doesn't close, an indent that lines up with
  nothing, something other than a name before `:`, a name bound twice.
- **Every other mistake is an error event** carrying its message and its Sprout line. The default handler logs a note
  and gives `false`; a host rebinds it (a model stops; a game carries on). No message ever shows JavaScript.
- **The core holds the loop's skeleton:** a queue, one step per event, listeners. Everything else about the loop is
  EVENT-LOOP.md, run by the server in the worker (PROPOSAL-ARCHITECTURE.md).
- **The one effect in the core is `print`.** Other effects are host words, marked as effects.

## The library (Sprout, on the page's primitives)

- **Choices:** `if (test)` then two branches (`if` gives its test; the boolean picks the part); a boolean sent a cell
  directly; `value match` with keys and results in pairs and `any` as the catch-all; `true match` for several
  conditions. Only the chosen part is worked out.
  ```
  status : true match
    a done, "closed"
    a due < today, "late"
    any, "open"
  ```
- **Logic:** `and`, `or` (right side lazy), `not`, `isn't` (`a isn't done`).
- **Lists:** `each`, `keep`, `fold`, `times`, `last`, `drop`, `count`, `sort`.
- **Units** (after Frink): a table of units; every quantity carries its dimension; `3.6 m * 2.4 m` is an area.
  `%` is the number's percent; remainder is `mod`.
- **Dates, times, money** as kinds made from text.
- **Every mini-language** in the library has a manual page with its grammar, examples that run, and tests.

## Gone

`with` (use `..`), `propose` (the host proposes changed copies of CORE's cells), quoted words, the record syntax,
`else`, `cond`, `choose`, prototype chains, `first`, `rest`, rest and bracket patterns, local variables, `( )` with
names, `'…'` strings, square-bracket interpolation, literal kinds in the lexer, `%` as remainder, `collect` (use
`each`), `--` comments (use `#` fields).

## Effects as data (proposed 04DEC2026; the owner: probably, black-hat it and document it well)

**The idea in plain words.** A page's `update` never does anything to the world. It only says what should happen. It
gives back the new state and a list of things to do (`do`); the loop checks that list against the page's `requires`
and carries it out when the step commits. Effect words such as `save` and `notify` don't act: they build a small cell
that describes the action, like a work order written up but not yet done.

```
-- the effect happens inside update (today's way)
"close", (save (e item .. [status : "closed"])) then [state]

-- effects as data: update hands back a work order; the loop does the work
"close", [state : state, do : [save (e item .. [status : "closed"])]]
```

`save x` gives `[effect : "save", cell : x, line : 14]`. Nothing has been saved yet.

**What it buys.**
- `update` is pure, so a test checks "closing gives this work order" without saving anything.
- Replay just ignores `do` (decision 33, made visible).
- Proposals are work orders not yet carried out: an AI's page returns the same `do`, and the loop puts it in Changes
  waiting instead of doing it. Delegation (decision 59) is the loop deciding whose work orders run directly. No
  separate proposal mechanism.
- The tab can run `update` for instant feedback and ignore `do`; only the worker carries work orders out.
- TRACE keeps what a page meant to do beside what was done.

**Black hat.**
1. **A work order built and dropped does nothing, silently.** Writing `save x` on a line of its own inside `update`,
   and not returning it in `do`, saves nothing. This is the biggest trap. Answer: building an effect and dropping it
   is an error event at that line ("this save is never carried out: put it in do").
2. **You can't use an effect's result in the same step.** Save a new RFI, then link it: the link needs the RFI's id,
   which doesn't exist until the work order runs. Answer: ids are chosen in `update` (they're lowercase words, not
   numbers the database hands out), so both work orders can name the RFI. Results that only the world can give (a
   fetch, a reply) come back as the next event, as in Elm.
3. **Straight-line waiting gets harder.** "Ask, wait for the approval, then close" turns into a state machine with
   several events, which is harder to read than three lines. Answer: keep `wait` as written (durable waiting); the
   compiler turns a waiting body into state plus work orders underneath, as `script` and `yield` do today (decision 104).
4. **Wordier.** Every branch hands back `[state : …, do : […]]`. Answer: a branch that gives just a state means no work
   orders; `do` only appears where something happens.
5. **Plain programs and the command line.** If `print` only builds a work order, does a script that prints still
   print? Answer: outside a page's `update`, the host carries out each line's work orders as soon as the line is worked
   out, so a script reads as it does today. Inside `update`, nothing happens until the step commits.
6. **Errors point at the loop, not the line.** A save that fails runs after `update` has returned. Answer: every work
   order carries the line that built it (above), and its failure is an error event at that line.
7. **Prior art says it works, and where it hurts.** Elm (commands) and re-frame (effect maps) both do this; the common
   complaints are 2, 3 and 4. Redux bolted effects on afterwards (thunks, sagas) and was worse for it.

**Verdict.** Adopt it for pages, with the answers above: dropped work orders are errors, ids chosen in `update`,
`wait` kept as written, `do` only where needed, scripts and the command line carry out work orders line by line, and
every work order carries its line. Not decided until the owner says so.

## What we optimize, and how we weigh it (the owner, 04DEC2026)

- **Only what the apps and the language actually use.** A slow case nobody's code reaches is not a problem, however bad
  its benchmark looks. Use is measured, not guessed: the loop's counts, the real models and procedures, the library's
  own words. A messy fix for an unused case is never made.
- **Then, in order:** correctness first; then code size, download size, simplicity and performance, weighed together.
  A piece of C, WebAssembly or a compiler trick stays only if it's about 2× faster on something people feel (an
  interaction, a step, a rebuild, the 50,000-constraint scale) or it removes code; a gain under about 1.5× loses to
  simplicity. On a phone, download size counts: our own SQLite build must not be meaningfully bigger than the official
  one.
- **Everything compiled stays readable** in the source viewer, our C and SQLite's own source alike.

## Underneath (the optimizer; invisible to programs)

- **Two tiers.** Tier 0 compiles the edited unit only, on every keystroke. Tier 1 compiles hot code in a worker when
  the loop's measurements say so, and swaps it in between steps; a wrong guess falls back to tier 0. Which tier ran is
  never part of a result, so replay is exact.
- **Tier 1 unboxes** (a run's cell is built only if something looks at it), resolves names to slots at compile time,
  gives cells of the same fields one shared shape, flattens composed cells into one loop, lays same-shaped lists out as
  columns, and reuses a value in place when it can prove nothing else sees it. Each kernel then runs as tight JS, WASM
  SIMD or WebGPU, chosen once by measurement.
- **Code by content.** Each unit is stored under the hash of what it does (names replaced by the hashes of what they
  name). Compiled code, profiles, test results and pure results are cached by hash in SQLite, across files and
  projects. Duplicates, dependents and dead code are queries. Renaming is free; a library is pinned by hash.
- **Typed memory** (PROPOSAL-ARCHITECTURE.md, Values): numbers and same-shaped cells in typed arrays now; everything
  in one typed heap, inside SQLite's memory, as the runtime moves to WebAssembly.
- **Budgets,** in the suite's performance history: keystroke to values under 16 ms at 1,000 lines, under 50 ms at
  10,000; faster than plain-looking JS on the work models and procedures do.
- **Versions** are a date and time.

## Measured on 03DEC2026 (today's Sprout, before any of this)

Against the same code in plain JS, warm: fused list chains 0.05 times JS's time; a range fold 1.1×; records 2.6×;
`with` copies 2.9×; fib 3.5×; tail recursion with two inputs 94×; reading a field by text in a big cell 139×. Loading
1,000 lines takes 24 ms. An edit to a 1,000-line program reruns 11 values in 7.8 ms, 74% of it re-planning the whole
file. The fixes found are small (a map for big cells, loops for tail calls, one cell literal emitted once instead of
twice, re-planning only what changed).

## Open questions for the owner

1. **Paths on the left of `:`** (`pigeon foot-length : 6 m`, building nested cells while defining)? Decided: allowed;
   `x y : 5` means `x : x .. [y : 5]`.
2. **A cell's own name inside a plain binding:** decided: the inner `x` in `x : [y : x]` is the outer one; a function's
   body reaches every binding around it, so functions may call each other (04DEC2026).
3. **More than two ways:** is `true match` enough, with `if` nested only for two?
4. **The library's first list:** which words make the beta, and which wait?
