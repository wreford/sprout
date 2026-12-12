# Round 34: uncertain numbers, as a library (12DEC2026)

The owner said yes to all four core questions of `docs/PROPOSAL-UNCERTAIN-NUMBERS.md` and agreed the first step: the
library part only, then one real page checked against PATH. No core file changed (`read.js`, `core.js`, `compile.js`).

## What was built (decision 106)
- **Ring 2** (`2/sprout/ext.sp`): `sample-count` (500), `sampled`, the gene `uncertain` on the words cells answer
  (`- /`, `max`, `min`; `*` and `+` in the quantities gene), `< > <= >=` as the ruled error, the reading words `p-50`,
  `p-80`, `p-at`, `on-average`, `odds-under`, `odds-over`, `as-range`; `is-certain` and `certain` on numbers; the
  helpers `samples-of`, `paired`, `each-with`, `sample-by-sample`, `no-yes-or-no`.
- **Ring 3** (`2/sprout/batteries.sp`): `tri`, `pert`, `normal`, `±`, `shaped`, `shape-samples`, `triangle-samples`,
  `table-samples`, `normal-at` (Peter Acklam's approximation), `three-guesses`, `stream-of`, and the gene `drawn`
  (`drawn-as`, `seeded`). `draws`, `triangular` and `pert-table` stayed where they were.
- Every word has its note and an example the suite runs on both engines; 16 more programs in `tests.js` and one WebAssembly check (the same
  samples under one name, the same seed on both engines and every strategy set, the errors, what waits for the core,
  WebAssembly giving the referee's samples). `2/sprout/llms.txt` made again; NOTES 17b says the rules.
- **The lab's experiment 5** (`2/lab/5-uncertain.*`) is now the proof: its own `±`, `tri` and gene clashed with the
  library's, so it was written again on the library, on Riverside Tower site offices.

## Numbers (Node 22, the cloud machine; 500 samples; the same digits on every engine)
| | compiled | compiled, numbers in WebAssembly | referee |
|---|---|---|---|
| A sum of 100: drawn, summed, P50 and P80 read | 2.5 s | 0.24 s | 24 s |
| … the draws alone (each drawn twice: made, then named) | 2.3 s | 0.22 s | 17 s |
| … the 100 sums alone | 0.21 s | 0.02 s | |
| A 14-activity path: drawn, summed from a start, read | 0.35 s | 0.03 s | 5.5 s |

Site offices, 14 activities, as of 19APR2027 (seed 2026); two open items hold the stair until 07MAY2027:
| | P50 | P80 |
|---|---|---|
| The critical path summed (stair, inspect, open, operate, remove) | 13FEB2029 | 10APR2029 |
| Every path merged with `+` and `max`, whole days | 13FEB2029 | 11APR2029 |
| PATH (2,000 runs, 5 risks, 2 open items) | 12MAR2029 | 15MAY2029 |

The merged finish equals ring 3's Monte Carlo in all 500 runs on the same draws. It is 19 (P50) and 24 (P80) working
days before PATH's, which adds the risks that fire (24 working days in an average run); against PATH's own runs with
the risks taken out it is 5 and 1 working days later, the dice. The open items hold the stair in all of them: the
network's starts carry the day each clears.

## What needs the core
1. The ruled spellings `p50`, `p80`, `p`, `mean`, `shown`, `named`: a gene's words are every cell's, and pages use
   those names (problem 13). Tried first; PATH, the Gantt bar and experiment 11 broke.
2. A plain number on the left (`2 + x`, `2 < x`).
3. `if`, `match` and `=` on an uncertain number as the ruled error (today: a cell's error with 500 samples in it,
   `any`, and false).
4. A bare one shown as its range; the stream from the name it is bound to; the seed from the host.

## Found on the way (`docs/SPROUT-PROBLEMS.md`, 13 to 18)
The engines disagree on a copied field that reads fields through a `[ ]` (14); a kind's held word can't name `true`
(15); `get` on a cell with inputs throws in JavaScript (16); two error wordings (17, 18).

## Reflection
The gene made the arithmetic a line a word. The first try at the reading words (`p50`, `shown`, `named`) broke PATH
without touching it: a library word on every cell is a promise about every page's names. The run-by-run match with
ring 3 was the useful check: it showed the arithmetic is the Monte Carlo, so what differs from PATH is only what PATH
adds.
