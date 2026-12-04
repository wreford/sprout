# Proposal: Sprout's core, on one page (03DEC2026, brought up to date 04DEC2026)

> **Superseded where they differ by [REVIEW-SPROUT-2.md](REVIEW-SPROUT-2.md)** (an independent review and a design session
> with the owner, 04DEC2026). Treat every "decided" in this file's log as unverified until the owner confirms it: the
> log overstates (for example, "a line after an operator carries on" was mine, not the owner's). Nothing in the review
> is built yet; the owner wants the design talked through before the code changes.

**Status: proposal, for the owner to read.** Each rule's standing is in the decisions log at the end: decided by the
owner, proposed (not yet agreed), or an open question. Talked through with the owner on 03 and 04DEC2026, and
built as an experiment in `2/sprout/` (04DEC2026: `core.js`, the reference evaluator; `lib.sp`; `format.js`; their tests;
`NOTES.md` lists the rules the code had to invent). Nothing here is built in `sproutsql/`. Where this differs from
`sprout3/spec.md` Part 1, this wins once agreed.

## The aim

Sprout's core fits on one page: a slow, obviously correct evaluator that is the definition of the language (the
target was about 100 lines; `2/sprout/core.js` is 286 on 04DEC2026, an open question below). Everything else is library (written in Sprout) or optimizer (any size, allowed to cheat, required to give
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
- **Canonical text** (the owner, 04DEC2026: Sprout text is the export format, so no odd files). `format` writes any
  source in one canonical layout (one item a line, a cell on one line when it fits, match's pairs two a line, fields in
  the order written), and reading it back gives the same cells; formatting twice changes nothing.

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
- **`true` and `false` are library cells.** A boolean sent a cell picks a part: `true` part 1, `false` part 2.

## Errors and the loop

- **Mistakes in the text stop the load,** naming the line: a bracket that doesn't close, an indent that lines up with
  nothing, something other than a name or a path before `:`. (A name bound twice is no longer a mistake: names can be
  bound again.)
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
    action done, "closed"
    action due < today, "late"
    any, "open"
  ```
- **Logic:** `and`, `or` (right side lazy), `not`, `isn't` (`action isn't done`).
- **Inputs are named for what they are** (the owner, 04DEC2026: predictability over English-sounding): `[action |
  action due before today]`, never `[a | …]`; the editor lints one-letter names. A list block does not put the item's
  fields in scope.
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

The effect happening inside `update` (the old way), then effects as data (update hands back a work order; the loop
does the work):

```
"close", (save (event item .. [status : "closed"])) then [state]
"close", [state : state, do : [save (event item .. [status : "closed"])]]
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
every work order carries its line. Not decided until the owner says so. (2/host builds it this way as an experiment,
and decision 63 calls it decided: that overstates it; see the log.) Answer 3 is superseded by the owner's direction
that everything is pausable (below).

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

## Pages (SOPs)

- **Sprout source only exists in pages** (the owner). In TaskIAP a page is called an SOP; in Sprout, later extracted
  for others, it's a page. A page's sections are its fields: `title`, `kind`, `requires`, `start`, `update`, `draw`,
  `save`, `stop` (each optional, the game pattern generalized), `tests`, helpers, and `#` fields. No Markdown: the
  viewer formats each section by what it is, and shows where each part's code runs (worker or tab) and how fast.
- **Kinds of page** (the owner): app, behaviour (composed into kinds with `..`), procedure, helper (mostly hidden
  plumbing).
- **Pages list their requirements, in Sprout** (the owner): what they read, change, hear, do and use.
- **One source, split between worker and tab** (the owner, after Meteor and Opa); the split is the compiler's and the
  editor shows it.
- **People make their own pages** (the owner): Bob's own minutes from the same behaviours; workflow and layout wizards;
  structured AI hints. Wizards write their reasons as `#` fields (the owner).
- **Where "here be dragons" starts** (proposed): safe (compose approved behaviours, layouts, proposals only; approve
  your own), caution (shared, applies changes, new kinds, effects that reach people; a lead approves), dragons (inline
  JS, helpers and plumbing, behaviours others use, TRACE, permissions, the loop's registry, AI grants, network; the
  owner or whoever they name). The compiler works the zone out; wizards only make safe pages.
- **The reading view and "reads as"** (proposed): each library word carries a sentence; the editor shows a page as a
  document a non-programmer can read and approve, with the same version's code behind it.

## Pausing, and the loop as the only scheduler (the owner's direction, 04DEC2026; not yet built or written up as a rule)

Everything is pausable: the evaluator keeps its own stack as cells, so a run can stop anywhere (inside `each`, a
helper, a recursion) and the chain of frames is a value that can be stored, moved and resumed. The compiler knows from
the marked effects which code can reach a pause, compiles only that code in resumable form, and keeps pure code fast.
The event loop is the only scheduler: a paused run is a row in its queue, `yield` hands it a work order or a wait, a
step runs the listeners for its event and resumes the runs waiting for it, and pure work that runs past its time
budget is paused and carried on next step rather than rolled back. Open: see questions 1 to 4 below.

## Open questions for the owner

1. **Code changing under a paused run. Decided by the owner (04DEC2026):** a paused run pins the code it started with,
   by hash; new runs use the new version; the editor lists runs still on an old version, to let finish or cancel.
2. **Stale reads after a resume.** Proposed: a resumed run keeps what it read and must read again for anything current;
   the reading view marks values read before a pause.
3. **Authority at resume.** Proposed: a run's grant or approval is checked again when it resumes, not only when it
   starts.
4. **Paused runs piling up.** Proposed: default timeouts (standard library, overridable), an owner for each run, and
   one screen listing everything paused, why and since when.
5. **The core's size:** 286 lines against a one-page goal, and pausing adds an explicit stack. Proposed: only the
   definition grows; scheduling, pinning, timeouts and authority live in the loop and the host.
6. **Effects as data:** adopt (the owner said probably), or not?
7. **Raising an error from Sprout** (`fail "…"`): today a units mismatch can only give a text saying so.
8. **A second tab:** today it works in memory; the architecture said one tab leads with Web Locks and the others ask
   it. Which?
9. **Pages as separate SQLite files:** the owner said pages are separate; whether that means one file each (with the
   attach limit and memory per file) is not settled.
10. **More than two ways:** is `true match` enough, with `if` nested only for two?
11. **The library's first list:** which words make the beta, and which wait?
12. **`~x` in a body** (a lazy input's code, used by `isn't`): proposed, never confirmed.

## Decisions log, 04DEC2026

Every Sprout 2.0 and TaskIAP 2.0 design point talked through with the owner, with its standing. D: decided by the
owner. P: proposed (by the assistant; not yet agreed). O: open question.

**The language**
- D: strictly left to right, no precedence (`2 + 3 * 4` is 20).
- D: parts count from 1; `@` indexes; `last` stays; `first`, `rest` and rest patterns are gone; `drop` trims.
- D: every cell stores its part count (`count`), so a stored `false` is just a value.
- D: `x y` is x's field y (a canned response) if it has one, else y looked up lexically and sent to x.
- D: behaviour is structure: no prototype chain, no instances, no mixin feature; kinds are cells in scope.
- D: a value's kind is fixed where it's made; an operation's result takes its left side's kind; left decides.
- D: kinds are named `literal-text`, `literal-number`, `literal-cell`, `literal-code` (the owner suggested literal-string
  and literal-number; Sprout's word is text).
- D: `:` is syntax, not a send; a binding is a declaration, not an expression; `[x : 5]` wraps one; `( )` only groups.
- D: names can be bound again; each use sees the nearest binding above; `x y : 5` is sugar for `x : x .. [y : 5]`.
- D: function bodies may use bindings before or after them (mutual recursion); a plain value is bound before use.
- D: `..` is the one word for putting things together (the owner took the recommendation over `++`); `with` is gone.
- D: gone: `propose`, quoted words, the record syntax, `else`, `cond`, `choose`, bracket patterns, local variables.
- D: a run is a cell; nesting is scope.
- D: one kind of quote, `"…"`, with `{ }` interpolation; square brackets in text are plain.
- D: units, percent, dates and money are sends or text sent a word (`200 mm`, `15 %`); remainder is `mod`.
- D: inputs are eager; `~` in the signature makes one lazy (lazy by default rejected: too hard, too slow).
- D: everything in a cell is worked out when first read, parts too, so only a chosen branch runs.
- D: conditionals are library: `if (test)` with two branches, brackets around the test (no special reading rules).
- D: `value match` with key, result pairs on lines and `any` as the catch-all; `true match` for several conditions.
- D: errors are events through the loop; the default handler logs and gives `false`; a host rebinds it.
- D: indentation means the same inside brackets; a line after a comma, open bracket or operator carries on.
- D: a canonical formatter, because Sprout text is the export format.
- D: no comment syntax; `#` fields are metadata about the cell they're written in, by convention only.
- D: inputs are named for what they are; no implicit item scope in list blocks (predictability first).
- P: `~x` in a body gives a lazy input's code; one-word code answers `name`.
- P: the reading view and per-word "reads as" sentences.
- O: effects as data (the owner: probably; black-hatted and documented above).
- O: raising an error from Sprout (`fail`).

**Pages, apps and people**
- D: Sprout source only exists in pages; in TaskIAP they're SOPs; no Markdown; the viewer formats by section.
- D: kinds of page: app, behaviour, procedure, helper; lifecycle sections start, update, draw, save, stop.
- D: pages list their requirements in Sprout; pages and atoms are similar, not the same (not decided further).
- D: one source split between worker and tab, and the editor shows where code runs.
- D: people make their own pages; wizards and structured AI hints; wizards write their reasons as `#` fields.
- P: the three zones (safe, caution, dragons), worked out by the compiler.
- P: where inline JS is safe (tab for drawing; worker only in owner-approved pages; strangers' JS in a sandbox).
- P: reuse through small behaviours composed with `..`, each with its own widgets.
- O: pages as one SQLite file each.

**Runtime and architecture**
- D: the worker is the server (SQLite, Sprout, the loop), the tab is the client; one message API.
- D: SQLite updates pages; Sprout is the exchange format.
- P: a safe data subset of Sprout for anything read from outside (cells, numbers, text, a short list of kind words).
- P: a dedicated worker per tab (the owner's iPhone: SharedWorker slow or silent); one tab leading is not built.
- D: procedures apply; AI proposes unless a person delegates; TRACE records the whole chain (decision 59).
- D: a time budget per step, with its defaults in the standard library, overridable (EVENT-LOOP rule 16).
- D: derived, without waste: recompute only what changed, unless the complexity isn't worth it (rule 17; wording P).
- D: everything is pausable and the loop is the only scheduler (direction; to be written as a rule).
- D: runs are pausable by default (the owner, 04DEC2026, after "nothing pauses implicitly"): the loop may pause a run
  between any two items when the step's budget is used up and resume it later; results can't depend on where it
  paused (reads pinned to the version the run started on, effects carried out at the end, a changed input reworks only
  its dependents, `at-once` for items never to be split). Waiting for the world stays explicit (yield, wait). Being
  prototyped and measured on the owner's phone.
- D (narrowed by the line above): nothing pauses or yields implicitly *in a way that can change a result*: code pauses only where it says yield (or a word that yields, such as wait);
  no automatic slicing of long work (rule 16 stays: over budget, rolled back). Reasons: the same pause points on every
  device (replay and stored runs don't depend on speed), code between yields runs as one, pauses are marked like effects.
- P: stale reads: a resumed run keeps what it read; reading again is on purpose; the compiler marks a value read above a
  yield and used below it (question 2).
- D: a paused run pins the code it started with, by hash; new runs use the new version (question 1).
- O: stale reads, authority at resume, timeouts (questions 2 to 4).
- O: a second tab: in memory today, or one tab leading.
- D: features that span apps are engine services with declared interfaces; FMC covers time, cost and risk.
- O: risk events (their own kind, or fields on what they affect).
- D: clashes come in two kinds, detailed in Xtrůd's solver and low fidelity for AWP; hard conflicts first.
- P: clash rules as procedure SOPs; SQLite's four-dimensional R-tree first, voxels in C later.

**Speed and practice**
- D: Sprout stays; faster than plain-looking JS is the goal on hot paths; Sprout is always SproutSQL in 1.0.
- D: optimize only what the apps and the language use; weighting delegated by the owner (correctness, then size,
  download, simplicity, speed; about 2× or it removes code; under 1.5× loses).
- D: optimizations are shelved, not dropped.
- D: versions are a date and time.
- D: TaskIAP 2.0 lives on its own page (`/2/`, the address the assistant picked); 1.0 is the spec.
- O: the core's size against the one-page goal.
- O: `true match` enough for many ways; the library's beta list.

**Records that disagree with this log**
- Decision 63 calls effects as data decided; the owner said probably. This log wins until the owner decides.
- Decision 62 says the triangle, metres-between and the direct-layout reader were dropped; the owner asked for them to
  be shelved, and `tools/wasm/README.md` lists them on the shelf. They are shelved.

1. **Paths on the left of `:`** (`pigeon foot-length : 6 m`, building nested cells while defining)? Decided: allowed;
   `x y : 5` means `x : x .. [y : 5]`.
2. **A cell's own name inside a plain binding:** decided: the inner `x` in `x : [y : x]` is the outer one; a function's
   body reaches every binding around it, so functions may call each other (04DEC2026).
3. **More than two ways:** is `true match` enough, with `if` nested only for two?
4. **The library's first list:** which words make the beta, and which wait?
