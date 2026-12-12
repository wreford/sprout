# Sprout's library: four rings

The owner, 05DEC2026: make Sprout's library a standard ring (always available), an extended ring and a
batteries-included ring (usually available), and a fourth ring of specialty things other libraries rarely have. Each
ring uses only what is below it and beside it. The aim (the owner's): Python should wish it had a library this
consistent, and Ruby one this comprehensive. The nine rules were proposed by the assistant and accepted by the owner;
the catalogue is the assistant's proposal, to be settled word by word as each ring is built.

## The rings
| Ring | File | Available | Holds |
|---|---|---|---|
| 1. Standard | `2/sprout/lib.sp` | always | the words every program uses |
| 2. Extended | `2/sprout/ext.sp` | usually: loaded on first use | general extras |
| 3. Batteries included | `2/sprout/batteries.sp` | usually: loaded on first use | construction and project work |
| 4. Specialty | `2/sprout/specialty/*.sp` | when a page asks for it | things other libraries rarely have |

Each ring's file runs inside the cell of the ring below it, so it sees its own names and everything below, never above.
A check at load time fails a library word that names anything from a higher ring. A page can say it doesn't need
rings 2 and 3; ring 4 comes only when a page names it.

## The rules every word follows
1. A word is a message to the thing it's about: `xs sort`, `day add-days 3`, `cost round-to 100`.
2. One word, one meaning, on every kind: `count` on a cell and on a text (with `#count` underneath).
3. A verb gives a changed copy (`sort`, `without`, `round-to`); a noun gives a part (`last`, `fields`, `total`); a
   question starts with `is-` or `has-` and gives true or false. No negative words.
4. Nothing changes in place; every word gives a new value.
5. Several inputs go in one cell, in a fixed order: what to use first, then how (`fold [start, step]`,
   `between [low, high]`).
6. Words forgive at the edges (`take 5` on 3 items gives the 3; `get` on a missing field gives `none`); a word that
   gives up says why, at the writer's line, not the library's.
7. Every word carries a `#` note with an example, and the example is a test: the suite runs every note.
8. Every word is defined in Sprout. A faster version underneath is optional, held to the Sprout one by a random test.
9. Quantities, money and dates are kinds, not bare numbers: adding metres to dollars, or days to money, is an error.

## How it is built (05DEC2026, the structure)
- One loader, `2/sprout/rings.js`: `library(engine, read, specialty)` gives the scope with rings 1 to 3 (both engines,
  the worker, `2/lab/perf.html`, the tests and the experiments use it). Rings 2 and 3 load at start, not on first use: on
  first use would need both engines to load a file when a name is missing. Ring 4 for now is a JavaScript-side option:
  the names of the specialty files, each run inside ring 3's cell.
- The ring check runs before anything loads: a file may not name a word (a top-level name, or one it adds to a kind)
  that only a higher ring makes. It reads names, not scopes, so a word a lower ring also uses as a local name passes.
- A word's note is `#word`, beside the word or at the top of its file (count's is `#count-word`, since `#count` is the
  core's), and ends with `Example: step gives value`, the value as Sprout shows it. `node 2/sprout/tests.js` runs every
  example on both engines and fails a word without one.
- Genes (owner, 06DEC2026): ring 3 holds three, `dated` (`is-late`, `days-open`, `closed-statuses`), `ball-in-court`
  (`ball`, the RFI's, punch list's and submittals' made one) and `ranked` (`rank`, `before`), and joins them onto the
  words every cell answers (`literal-cell : literal-cell .. dated .. ball-in-court .. ranked`). Each gene's note names the
  fields its words read; each word has its example. A page can join its own the same way, for itself only.
- Uncertain numbers (12DEC2026, decision 106): the general kind in ring 2 (`sampled`, the gene `uncertain`: arithmetic
  sample by sample and the reading words, beside `quantities`, which holds their `*` and `+`), the shapes in ring 3
  with the curves and `draws` (`tri`, `pert`, `normal`, `±`, the gene `drawn`). A gene's words are every cell's, in
  every page, so they are spelled as no page spells a name of its own (`p-80`, not `p80`): problem 13.
- Rule 6, at the writer's line (05DEC2026): the loader marks the library's files; where a step of the writer's sends to
  a library word and the word fails inside, the message names the writer's line and the word (`line 3: take: [1, 2]
  has only 2 items`), with the word's example when the message is the core's rather than the word's own (`fold: 0 takes
  no message (as in [1, 2, 3, 4] fold [0, [a b | a + b]])`). Both engines do it the same way (`across` in `read.js`).

## Catalogue (proposed)
**1. Standard.** Cells: `each`, `keep`, `fold`, `sort`, `take`, `drop`, `get`, `has`, `without`, `fields`, `unique`,
`index-by`, `count-by`, `sum-by`, `top`, `last`, `is-empty`, `count`. Sets: `union`, `both`, `minus`. Text: `trim`,
`pad`, `replace`, `find`, `starts-with`, `lines`, `words`, `number` (a text read as a number, or none). Numbers: `round`, `round-to`, `abs`, `max`, `min`, `%`,
`mod`, `times`. Booleans: `and`, `or`, `match`. `if`, `any`, `none`.

**2. Extended.** `group`. Math and statistics: square root, power, logarithms, trigonometry, mean, median,
percentile, spread. Seeded random draws. Dates, times and durations (DDMMMYYYY, 24-hour). Units and quantities. Money,
with rounding rules and formatting. CSV and JSON. 2D and 3D geometry. Graphs: topological order, shortest path.
Tables: join by key, pivot. Finance: present value, IRR.

**3. Batteries included.** Working calendars with Ontario holidays. Critical path and float. Distributions:
triangular, PERT, normal, lognormal. Monte Carlo. Escalation and cash flow. NoBS totals and required tags. Scope gaps.
Concrete and rebar quantities.

**4. Specialty.** Location-based scheduling and line of balance. Resource levelling. Learning curves. Earned value.
AACE estimate classes. Concrete maturity for cold-weather pours. Earthwork cut and fill from two surfaces. Weather
delay statistics. Linear programming. Correlated draws for Monte Carlo. Map projections (NAD83(CSRS) UTM and MTM).
Sun position. IFC reading. Clash search on an R-tree.
