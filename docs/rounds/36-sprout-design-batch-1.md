# Round 36: the design of 15DEC2026, batch 1: comments and one message (15DEC2026)

The owner's `docs/SPROUT-DESIGN.md` (a blank-slate design: cells only, three marks, everything saved) is landing on
the current engine in batches, path A (the owner: "A"): each batch changes the engine, a tool rewrites the pages a new
rule would stop, and the test run says what broke in TaskIAP. The compiler to WebAssembly comes after, with the
interpreter as referee. No rule of the design is changed while building; questions go in `docs/SPROUT-PROBLEMS.md`.

## Baseline (commit 9e99127, before anything changed)
- `node 2/sprout/tests.js`: 586 of 587 passed; the one failure is older than the batch (the sprout-beside page's
  versions line, `node 2/lab/beside/check.js --write`).
- The site suite (`parametricIDE/test.cjs`): all passed, in the publish of the rename (decision 124).

## The two rules landed (`2/sprout/read.js`; one line in `core.js`, one line and four keys in `compile.js`)
| Rule of the design | Before | Now |
|---|---|---|
| `--` followed by a space starts a comment to the end of the line | `--` was two minus signs | the reader drops it; a line that is only a comment is blank, so it doesn't close an indented cell |
| `:` and `:=` take one message | `:` wrapped everything up to the next comma in brackets, so `x : 5 - 3` was `x : (5 - 3)` | a thing and at most one message after it: `n : crew count`, `total : (hours * rate)`; more is an error that shows the brackets to write; each side of a `..` is counted on its own (`x : a .. [b : 2] .. c`) |

One consequence (D4): `( … )` is `[ … ]!`, and `!` on a cell with inputs sends it nothing, so `rank : (statuses
every-case […])`, the only way to name a word made by a word under the one-message rule, ran the word and stopped.
Now `(f)`, a lone name, still sends nothing (the ruling of 06DEC2026 and its test stand); a chain in round brackets
that makes a cell with inputs gives the cell (`double : (twice 2)`), on both engines, one line each.

What the brackets cost, and the fix: the compiled engine keeps fast JavaScript versions of a few library words
(`each`, `keep`, `fold`, `take`, `drop`, `times`, `has`, `get`, `sort`, `sum-by`: `FAST` in `compile.js`), each found
by the word's exact source text. Bracketing `mid : (a + b) / 2 floor` in `fold` broke the match, so PATH's forecast
ran the Sprout version, and a page that opened in 2.3 s took 200 s (the Sprout `fold` also works a failing step out
again at every level of its recursion, which is its own problem, left as it was). Four keys were rewritten to the new
text (`fold`, `get`, `sort`, `sum-by`) and a test now checks every key against the library; `index-by`'s key was stale
before the batch and is left for its own fix. The reader also reads `x : (a b c)`, the brackets the rule asks for
around a whole message, as the step `a b c` itself, so the engines see what they saw before the batch (`(f)` and
`[ … ]!` in place keep their meaning). The formatter writes the step back as it was written, brackets and
all (`format.js`), and the numbers strategy's own text-keyed table of library words (`LIB` in `wasm.js`) got the same
`fold` key as `FAST`.

The error, for `total : 2 * 3 + 1`: ": takes one message, so this would name total as the first thing and send the rest
on from there. Put the message in round brackets: total : (2 * 3 + 1)".

## The migration tool (`tools/sprout/batch.mjs`)
- `read a.sp b.sp …`: reads each page with the reader's spots hook on (`FIX.spots` in `read.js`), brackets every spot
  the one-message rule would stop, round after round until the page reads clean; a puzzle's `begin` and `solution`
  texts are pages inside texts, fixed the same and written back escaped.
- `strings file.js …`: the same for Sprout inside a JavaScript file's strings and template literals (the suites' programs,
  the lab's); every escape and `${ }` hole stands in as letters of the same length while the text is read, so the spots'
  offsets hold in the file as written; `--skip regex` leaves out another Sprout's programs (the perf page's 1.0 ones).
  It reads prose as Sprout where it can (seven test labels, three progress lines): those were put back by hand, and
  the three tests of the error itself are written unbracketed on purpose, so the tool is not run on `tests.js` again.
- `apply spots.json`: a hand-picked list of spots.
- Text interpolation (`"{…}"`) had piece-relative offsets in the reader's tokens; the tool needs absolute ones, so the
  reader now carries them (`segs.starts`, a `base` for `tokens`). Error positions inside `{…}` are now exact too.

## What the rule stopped in TaskIAP, and the rewrite
| Where | Places bracketed | Lines |
|---|---|---|
| the library rings (`lib.sp`, `ext.sp`, `batteries.sp`) | in 190 lines | 190 |
| the apps (`2/apps/*.sp`, 18 pages) | in 603 lines | 603 |
| the host's view words (`2/host/view.sp`) | in 32 lines | 32 |
| the IDE (`ide.sp`, examples, libraries, puzzles, tutorials: 35 files) | in 312 lines, plus 18 inside puzzle texts | 312 |
| the editor's pages, the lab | in 91 lines | 91 |
| the suite's inline programs (`2/sprout/tests.js`) | 83 programs in single quotes, 21 more in templates | 68 |
| Sprout inside other JavaScript (the parity page, the perf page's 2.0 programs, the lab's stress and bench pages) | 55 | 32 |
Every change is the same shape: `x : 5 - 3` became `x : (5 - 3)`, `tried : state guesses each […]` became
`tried : (state guesses each […])`. Nothing else was touched. Two mistakes of the tool, found by the checks and fixed:
a `)` landing at the start of the next line when an indented cell ends there (whitespace trimmed at both edges of a
spot), and one puzzle's `\{` losing its escape when written back (braces are escaped with the quotes now).

## After the batch
- `node 2/sprout/tests.js`: all 595 passed (204 of them the library notes' examples). On the way: the effect-in-field and
  `~cost` tests needed their programs bracketed; the blocks tests' slot offsets moved by the added `(`; two random
  tallies changed with the generators' bracketed values (200 same, 61 stopped; 300 same, 124 errors); the beside page
  was regenerated from its bracketed programs.
- `node 2/ide/check.mjs` (the IDE's examples, libraries, puzzles, tutorials, ide.sp's own tests, a page from a link):
  all passed. It failed 32 ways before the puzzles' texts were migrated, then 8: the check's own scripts
  (`check-lost : (…) fold […]`, `state taps := state taps + 1`), two library notes' examples (`allowed`'s and
  `named`'s), ide.sp's test page `answer : 6 * 7`, and `allowed`'s example running its word (D4 above).
- The site suite, in the publish: RESULT_SITE
- Six tests added under "the design of 15DEC2026, batch 1": `double : (twice 2)` gives the word; a comment inside an indented cell; `total : 2 * 3 + 1`
  and `x := x + 1 + 1` as the error; a join whose piece is long; the bracketed forms run.
- `2/sprout/RULES.md` carries the two rules; the tag `sprout-2.0-beta.0` stays where it is until the owner moves it.

## Questions for the owner (`docs/SPROUT-PROBLEMS.md`, D1 to D3)
- D1: `..` as a mark means each side counts as its own message; the engine still treats `..` as a joining word (batch 2).
- D2: a name after a waiting word already reads as its value by rule 2 of the design; nothing migrated.
- D3: `x : 5 - 3` is now always bracketed, 1,900 places; a reader might find the plain form clear enough to allow.
- D4: whether `!`, and so `( )`, should ever call a cell with inputs with nothing, now that `( )` names a word made by a word.

## Reflection
The one-message rule is the first rule of the design that touches every page, and the tool made it a mechanical
change: the engine says where, the tool brackets, the checks read the result. The next batches (`..` always pours,
`[place] := v`, no kinds or genes) change meaning as well as shape, so each will need the referee and the compiled
engine to agree on every page before the tool's rewrite counts as done.
