# Round 35: Sprout's first batch of fixes, tagged sprout-2.0-beta.0 (13DEC2026)

The owner: "Fix Sprout." The go for the batch the owner's rule asks for (11DEC2026): land language changes together,
with a run showing exactly what broke in TaskIAP, then tag. Core files changed: `read.js`, `core.js`, `compile.js`,
`hold.js`, the library's rings (`lib.sp`, `ext.sp`, `batteries.sp`) and one line of the worker's view (decision 108).

## Baseline (before anything changed, commit ee70b3a6)
- `node 2/sprout/tests.js`: all 551 passed (7 min 22 s).
- The site suite (`parametricIDE/test.cjs`): all passed, 455 checks.

## What was fixed, in order of harm (each with a test that failed before; both engines and all 13 sets of strategies agree)
| # | Problem | Now |
|---|---|---|
| 18 | The engines disagreed: a copy kept a field that read the fields above it through a `[ ]` it sends | The read is counted for the step that sends it (`hold.js`'s frames know the one they're inside); the copy works it out again |
| 11 | A name after a library word was taken for a word of that word (`xs take count`) | After a word still waiting for its message, a name in reach is its value |
| 17 | A gene's words on every cell, so `p50`, `p80`, `mean` couldn't be used | Fixed by 11: `p50`, `p80`, `mean`, `shown`, `named` are the library's; `p` stays `p-at` |
| 19 | A kind's word couldn't name `true` (and the compiled engine threw) | A word whose step read only what can't change gives its value; the library writes `true` |
| 21 | Two wordings for a gene's word missing a field | "+ needs a power field; this cell has samples" on both |
| 5 | An effect sent by a page's kind or gene word in a held step never ran, silently | The load error, wherever the word is written in the step |
| 3 | A word left waiting did nothing, silently | An error for a run's step (not its last) whose value is a word still waiting |
| Core | The uncertain-number rulings of 12DEC2026 | Comparing on either side, `=` against a number, `if`, `match`: the ruled error; `2 + x` works; a range in a view and in `"{x}"`; `page-seed` from the host |
| 20 | `get`, `has`, `pairs` on a cell with `\|` threw JavaScript's TypeError | "[x \| x] takes a message, so it has no fields for get" |
| 10, 9 | No `try`; `if` always needed its second value | `try [ … ]` gives `[ok : …]` or `[error : "…"]`, effects refused; `when (test) [value]` |
| 2, 1 | `s .. [c := c]` read `s`'s own `c`; `a < f [x]` compared with the word | Both errors say what happened and what to write |
| 22, 16, 13, 12, 8, 4 | Wordings, `-half`, `p wait`, `as-id`'s punctuation, `ask` as an effect, `count`'s note | Each as `docs/REVIEW-SPROUT-2.md`'s batch rows say |
| Bloom 12 | An unclosed `(` said only "this ] matches nothing" | "this ] would close the ( on line 2, which is never closed" |

Left for the owner: 6, 7, 14, 15, the stream from the name a number is bound to, warnings, Bloom's wishes 1, 7, 8, 15.

## What broke in TaskIAP, and how each was fixed
| Page | What broke | Fix |
|---|---|---|
| `2/apps/pulse.sp` (PULSE's command menu) | `s menu .. [ids := ids, typed := typed]` is now the `x := x` error, so the shipped page didn't run (its prerender timed out). The rule found a real bug: the right-hand names were the menu's own fields, so while the app and record stayed the same the menu's ids and typed text never followed what was typed | The run's names renamed `found` and `now-typed` |
| `2/lab/5-uncertain.sp`, `.js` (experiment 5) | The library's `p-50`, `p-80`, `on-average`, `as-range`, `drawn-as` are now `p50`, `p80`, `mean`, `shown`, `named` | Renamed |
| `2/sprout/tests.js` | The uncertain tests that pinned what waited for the core; PULSE's old form in the held-effects test; two random program makers that now and then wrote `a := a`; a near miss now suggests `shown` | Rewritten to the rulings; the makers write `a + 1` there; the expected text |
| The library (`ext.sp`, `batteries.sp`, `lib.sp`) | Its own spellings and the workarounds the problems forced (`is-certain : 1 = 1`, `seeded seed`) | As the batch rows say |

No other app page, lab page or game needed a change: every 2.0 app's tests and first open, the editor, Bloom, Xtrůd
2.0's seed and the labs pass both suites. The games run the older Sprouts and don't load 2.0.

## After the batch
- `node 2/sprout/tests.js`: all 579 passed (28 new), 7 min 39 s.
- The site suite: all passed, 455 checks, the generated files rebuilt first as `vp.sh` does.
- Both on the branch's head, 2efaad23, which carries the tag `sprout-2.0-beta.0`. Pushing the tag to GitHub was
  refused by this session's git connection four times ("the remote end hung up"); it is in the local repository, to
  push from a session that may push tags (`git push origin sprout-2.0-beta.0`).

## Timings (Node 22, the cloud machine, nothing else running; medians, base and new alternated)
| | before | after |
|---|---|---|
| A keystroke on the 200-line notebook (medians of 21, four runs each) | 11.1, 11.4, 10.7, 9.5 ms | 11.1, 11.0, 12.6, 10.0 ms |
| The RFI page drawn (4 RFIs; the same runs) | 5.7, 6.0, 5.4, 5.3 ms | 6.3, 5.8, 5.2, 5.5 ms |
| PATH's forecast (500 runs, the tests' state; medians of 5, three runs each) | 276, 247, 272 ms | 269, 267, 290 ms |
Nothing got slower beyond the noise of the machine (a few per cent either way). The new checks sit on error paths
or behind a word still waiting for its message.

## Reflection
The rule for problem 2 found a real bug in PULSE on its first run: the kind of thing a batch is for. Problem 11's fix
was also the fix for the gene names, so the core gained no new idea for 17. The hardest one to see was 18, a read made
inside a step's own message, invisible to the step's bookkeeping: the referee got it right only because it never
works a step out early.
