# Round 32: the library, human first (10DEC2026 to 11DEC2026)
The owner: "Make improvements to Sprout. Improve the standard library. Human first, LLM second." Library words and genes
only; nothing in the reader, the compiler or the core's rules changed (proposals at the end).

## What the code kept writing (counted in 2/apps, 2/host/view.sp, the rings, 2/experiments, 2/lab)
| Idiom | Times | Word now |
|---|---|---|
| `if (v = none) [d, v]` | 56 | `v else d` |
| `xs keep [x | x = y] count > 0` (or `= 0`) | 54 | `y is-in xs` (`= false` for the other case) |
| `xs keep [x | …] count > 0`, any test | 50 | `xs has-any [x | …]` |
| `fold [0, [a x | a + …]]` | 35 | `xs total-of [x | …]` |
| `sort [a b | …]` by hand (3 with two keys, 4 newest first) | 33 | `sort-by [r | r due]`, `sort-by [r | [rank r, r due]]`, `… reversed` |
| `(xs keep [x | …]) 1` | 29 | `xs find [x | …]` (none when nothing passes) |
| a field read under another name (`r .. [due := r verify] is-late today`) | 2 | `r .. [due-field : "verify"] is-late today` |

## Words added
Ring 1 (`lib.sp`, kept together and marked by `#human-first`): `is-in` (every kind), `else` (every kind), `find`,
`place-of`, `has-any`, `take-until` (the items before the first that passes; `until` is a field in the fleet and site records, see proposal 1), `total-of`, `sort-by` (one key, or several as a
cell, each worked out once per item), `reversed`, `is-before` (numbers, texts, cells item by item: what `sort-by`
compares), `map-values`, `each-field` (Bloom's friction list; a kind question waits, see proposal 1), and two
owner rulings of 10DEC2026 made as library words: `cases` (one word from several shapes, the first pattern whose fields
all match wins; Elixir's) and `allowed` with `every-case` (a field's texts said once; a case missing or misspelt stops
the page where the cases are written, as it loads; Gleam's). Raku's junctions: `is-in` reads as well, so no `any-of`.
Ring 2 (`ext.sp`): `sin`, `cos`, `tan`, `atan`, `atan2`, `asin`, `acos`, `degrees`, `radians`, by series in Sprout;
`asin`/`acos` past 1 stop at the writer's line with the value and a fix (NOTES 12a). Ring 3 (`batteries.sp`): the gene
`dated` reads its date through `due-field` (`due` unless the record names another) and `due-date`; `rank` and `is-late`
use `is-in`.

Not added: `put` (`with [name, value]` already is it: one word, one meaning); a bare `total` (see the first proposal).

## The apps rewritten
26 `is-in`, 18 `find`, 21 `else`, 11 sorts as `sort-by`, register's late rule through `due-field`, change orders'
statuses as `allowed` with `every-case`. register.sp: `is-open`, `name-of`, the two-key sort, `late` and `summary` each
one short line; 129 → 132 lines (a note, a helper and a test added), 709 fewer characters across the apps. Every app's
tests pass on both engines.

## For language models
`tools/sprout/llms.mjs` writes `2/sprout/llms.txt` from the rings: the core on one page (from NOTES.md) and every word,
its note and its example (each a test). A test fails when the file is out of date.

## Speed
Node, the machine shared with other agents (medians, compare within a row): library load, a 200-line notebook keystroke,
the RFI draw and the register draw stayed within the noise of the run before (the new words are only read when used).
`path.sp`'s forecast passes 5 s in the editor check under load, before and after alike.

## Proposed for the core (not made)
1. **A name after a library word is taken as a word of the function.** `xs take total`, `status is-in closed-statuses`
   inside a gene, `cell get due-field`: a step's message that names a word every cell answers is sent to the step
   itself, so `[1, 2, 3, 4] take last` fails and the two engines disagree (`1 + total` works compiled, fails on the
   referee). Proposal: a function answers no cell words; `x f y` sends y's value. Until then the library brackets such
   names, and a bare `total` waits.
2. **`try [ … ]`** giving `[ok : value]` or `[error : "…"]`, effects refused inside (Bloom): needs the evaluator.
3. **`when (test) [value]`** giving none when false (Bloom): `if`'s shape, decided in the core.
