# Round 28: Sprout 2.0 stress-tested (07DEC2026)
Measured on the code before round 27's held brackets merged (that round landed the same day); the repros in
`2/lab/stress/known-failures.js` are to be rerun on the merged code before each is fixed.
The owner: stress test Sprout 2.0. This round finds and proves problems; it changes no engine, page or screen. The kit
is `2/lab/stress/` (`node 2/lab/stress/run.js [suite]`; suites data, code, fuzz, turns, memory, hostile, chromium),
its numbers in `2/lab/stress/results.json`, and every clear bug is a named smallest repro in
`2/lab/stress/known-failures.js` (`node 2/lab/stress/known-failures.js`; all 19 fail today; the eight-in-a-row checks run in a fresh process, since a warm engine can hide the fault),
which the suite does not run yet: the engine agents take them up and move each into `2/sprout/tests.js` once it passes.

- **Where.** Node 22 on the cloud machine (4 cores, shared with other agents' suites, every case niced and run alone in
  its own process with a time limit and a memory cap), and headless Chromium on the same machine (software, not a
  phone; `2/lab/stress/index.html` runs the engine cases on any device). A phone will be slower: read the sizes where
  things break as upper bounds.
- **Budgets.** A response (a tap, a key, an app opening) within 100 ms; background work within seconds (EVENT-LOOP.md
  rule 16). The worker stops a draw or a check after 5 s (its runaway limit); a turn has no limit at all.

## Findings, worst first
| # | Severity | What | Smallest repro | Size it breaks at | Likely at fault |
|---|---|---|---|---|---|
| 1 | Critical (hang) | An app's update that tail-calls itself for ever hangs the worker for good: the turn has no deadline and a tail call never counts toward the 400-call limit. The store's lock stays held, so every tab of the store waits. The editor's check of the same page stops after 5 s; the app opens anyway, and the first tap hangs. | `"add", (f : [n \| f n], f 1)` in the counter's update (K18) | any | `2/host/worker.js` pumpNow (no deadline round `loop.step`); `2/host/loop.js` step; `compile.js` tail calls |
| 2 | Critical (hang, slow) | TODAY and the project home open every app inside their own turn, and TODAY is quadratic in the records it shows: each card filters every command of the RFI app's whole drawn view. A turn has no limit, so the worker (and the store's lock) is busy the whole time. | open TODAY with 300 RFIs in view | TODAY: 18 RFIs 370 ms; 118: 4.0 s; 318: 24 s; 1,018: 272 s; 100,007 punch items 174 s. The home: 1.6 s with the demonstration; 10,018 RFIs 13.6 s; 100,018: 107 s | `2/apps/today.sp` `acts-for`, `cards-of` (`commands`); `2/apps/home.sp` (every app's begin and draw); no turn deadline (1) |
| 3 | High (slow, no view) | The apps draw every record, at about 2 to 8 ms a record in Sprout, and a search or a filter costs more than drawing: the text search runs `small` in Sprout, a character at a time. Past about 1,000 RFIs a search, a filter or opening one RFI hits the 5 s limit and the app keeps its old view with the note "a run that never ends?". | the RFI app with 1,000 RFIs in view, search "stair" | RFIs: 18 open in 174 ms; 118 in 335 ms, a search 787 ms; 1,018: a search stopped at 5 s; 10,018: nothing draws. Punch: 1,007 open in 1.4 s; 10,007: nothing draws. PATH: the demonstration's 55 activities open in 1.0 s; 1,055 in 5.5 s (30 s of forecast after); 10,055: no answer in 10 minutes | the apps' `draw` (no paging); `ext.sp` `small` (a lookup in a 26-pair cell per character); compiled code's per-send cost |
| 4 | High (wrong answer, nondeterminism) | The depth limit is JavaScript's stack, not the 400-call count: the same program stops the first times and runs once the engine is warm, and recursion through `match` stops far below 400 (about 190 compiled, 78 on the referee); the referee stops at about 290 for any non-tail recursion. A page's answer depends on what ran before it. | `f : [n \| n match [0, 0, any, f (n - 1)]]` then `f 190`, eight times: stop, stop, stop, stop, 0, 0, 0, 0 (K1 to K5) | compiled: 190 through `match`, about 390 otherwise; referee: 70 to 78 through `match`, 287 to 303 otherwise | `compile.js` and `core.js` `deep` (a RangeError becomes the 400-call error); the library's `match` (`match-in`) costs several frames a level |
| 5 | High (disagreement) | A tail call: compiled runs 1,000,000 deep (tail calls don't count), the referee stops at about 383. | `f : [n acc \| if (n = 0) [acc, f [n - 1, acc + 1]]]` then `f [1000, 0]` (K6) | 384 | `core.js` (no tail calls) against `compile.js` (Tail) |
| 6 | High (slow) | The loop slows as its history grows: the events table has no index, so picking the next event, `nextDue` and the cascade check scan every event ever queued (done ones too), and the table only grows. | 50,000 events queued: 12 ms a turn at first, 8.7 ms on average (434 s in all) | 10,000 queued: 7 ms to pick one; the counter app's turn 1.6 ms at first, 3.8 ms after 10,000 turns | `engine/store-worker.js` events (no index on state, due, priority); `2/host/loop.js` next, nextDue, `deep` query |
| 7 | High (slow) | The editor's keystroke on a real app is over budget: PATH (363 lines) 129 ms a key (36 of 40 over 100 ms, the worst 313 ms), its first check 1.77 s; a 1,000-line page 69 ms a key, the worst 205 ms. | type into a cell in the middle of `2/apps/path.sp` | PATH; about 1,000 lines | `2/host/worker.js` check (every cell downstream runs again) |
| 8 | Medium (slow) | The reader is quadratic in a line's length: it looks back for the line's start at every token. | a cell of 20,000 fields on one line: 4 to 6.7 s to read (K9); 100,000 sums on one line 16 to 25 s (K10) | about 5,000 tokens on a line (0.5 s) | `2/sprout/read.js` `push` (`src.lastIndexOf('\n', at - 1)` per token) |
| 9 | Medium (crash) | Very deep brackets crash with JavaScript's own RangeError, not a Sprout error; a 1,500-deep literal cell, with no calls, crashes or is called "deeper than 400 calls". | 5,000 `(` then `1` then 5,000 `)` (K7, K8) | 2,500 brackets (reading); 742 to 1,230 nested cells (running) | `read.js` `cell`/`parse` (recursive, not caught); `deep` |
| 10 | Medium (wrong answer) | The `\` continuation of a long text (decided 06DEC2026) isn't built: the text keeps the `\`, the line break and the indent, silently. | `x : "abc \` + new line + `  def"` gives `"abc \\\n  def"` (K12) | any | `read.js` `text` |
| 11 | Medium (wrong answer) | `count` on a text counts JavaScript's UTF-16 units: two emoji are 4, a flag 4, an accent written as two code points 2. | `"🙂🙂" count` gives 4 (K13) | any | the text words in `compile.js`/`core.js` (`.length`) |
| 12 | Medium (wrong answer) | `small` lowers A to Z only: ÉCOLE becomes École, so a search for école misses it (French names on Ontario sites). | `"ÉCOLE" small` (K14) | any | `ext.sp` `small` |
| 13 | Medium (wrong answer) | A number's canonical text doesn't read back past 10^21 or under 10^-6 (shown 1e+21, 1e-7), nor Infinity or NaN; canonical text names code, compares values and is kept. | `1000000000 * 1000000000000` shows 1e+21, which reads as `1 has no field e+21` (K15) | 10^21, 10^-7 | `show` in `compile.js`/`core.js` |
| 14 | Medium (slow) | A big page runs slower compiled than on the referee: writing and making the JavaScript costs more than code run once saves. | a generated page of 1,000 lines: compiled 308 ms, referee 80 ms; 5,000: 1.04 s against 373 ms; 20,000: 5.5 s | 1,000 lines | `compile.js` (code made for every cell, run once) |
| 15 | Medium (slow) | Lists: `sum-by` on 100,000 records 12.9 s (known, beta list); `keep` on 1,000,000 4.6 s, `sort` 3.8 s; the referee's numbered fields are quadratic (`count` walks from 1 at every step: 20,000 written numbers 3.4 s, K11). | `[0, 1, … 19999] count` on the referee | 100,000 (`sum-by`), 20,000 (referee) | `lib.sp` `sum-by`; `core.js` `count` |
| 16 | Medium (slow) | CORE's own write of 100,000 records takes 38 to 41 s (10,000: 1 s), superlinear. Not Sprout, but it is the store every app shares. | `E.write(db, { put: 100,000 RFIs })` | 100,000 | `engine/store-worker.js` write (the search index and change log per row?) |
| 17 | Medium (slow) | A page with an endless loop costs 5 s a check, so typing in it freezes the editor 5 s a key. | `f : [n \| f n]` then `x : f 1` | any | the worker's 5 s limit applies to every check |
| 18 | Low (wrong line) | The depth error names line 1 whenever JavaScript's stack runs out first (a cold engine), wherever the recursion is. The fuzzer's only disagreements (6 programs of 6,000) are this. | `x : 1` then two blank lines then `f : [n \| n match [0, 0, any, f n]]` then `f 1` (K19) | any | `deep` in `compile.js` and `core.js` (`{ line: 1 }`) |
| 19 | Low (wrong answer) | Dates: the year 1 is `1-01-01`; month 13 shows `01?2027`; 29FEB2027 is taken as 01MAR2027 without a word; `"" day-number` says `[0] has no field 2`. | `"2027-13-01" ddmmmyyyy` (K16, K17) | edges | `ext.sp` `date`, `ddmmmyyyy`, `day-number` |
| 20 | Low (unclear) | Messages that point at the wrong thing: `"a{x"` says a `"` is never closed (it's the `{`); `[1, 2)` says the `)` matches nothing (not that the `[` is closed by it); an empty page shows `undefined`; a zero-width space makes an unknown name that looks known. | as written | any | `read.js`; `show(undefined)` |

### Questions, not bugs (the owner's)
- `1 / 0` is Infinity and `5 mod 0` NaN, silently; a cost divided by zero days carries on. Should arithmetic that makes
  them be an error?
- Equality to 15 digits makes `9007199254740993 = 9007199254740992` and two 16-digit ids true. Fine for money, risky for ids.
- `1,000 + 1` is two steps and gives 1: a number with a thousands comma is a quiet trap.
- `ontario [2028, 2027]` (years the wrong way round) is a calendar with no holidays, without a word.
- A compiled run pauses only between its own top-level steps (by design): a run of 2,000 items through `each` paused
  5 times with a 0 ms budget, so one long step (2, 3) holds the worker however the loop slices turns.

## What held
- **Differential fuzzing.** 6,000 random programs (two seeds) beyond the suite's generators: binds and rebinds as
  expressions, paths, `( )` against `[ ]!`, `[x, y]` against `[x] .. [y]`, genes, held inputs, `~` fields followed by
  copies, methods with a change and a value, closures, a little recursion, records, `match` and `if`, the library's
  words, and mistakes (28 to 30% stop with an error). Each ran on the referee and compiled under 27 strategy sets (the
  shipped set, each strategy changed alone, and 16 drawn from all 768 combinations): 162,000 compiled runs. **6
  programs disagree, all one cause** (18, the depth error's line). No value differed; no engine threw a JavaScript
  error. Each disagreement is shrunk (`fuzz.js` `shrink`).
- **Effects once per turn.** A notify carried out once in a plain turn, once when the safety rule ran the turn again,
  never by a turn that failed (four tries), once each side of a wait, once each when paused at every step.
- **A crash mid-turn leaves nothing half-written.** A carry that throws a JavaScript error after a save, the store
  refusing part way (a trigger), and a run out of JavaScript's stack: no records, no changes, no turn, `now` empty, the
  event waiting with its try counted.
- **Pausing.** A turn paused at every chance gives the same answer; the referee paused before every one of 35,150 steps
  gives the same answer as run straight.
- **Waits.** 10,000 open waits: a wake in 9.5 ms, an event no one waits for 2.3 ms (a scan of the waits each time: not
  indexed, as the beta list says, but not yet a problem).
- **Memory.** No growth to speak of: the counter for 10,000 turns +2.4 MB of JavaScript heap, the RFI app for 3,000
  turns +2.4 MB, 5,000 keys typed into the punch-list page +1.5 MB (1.4 ms a key). SQLite's own memory isn't counted
  (the events table grows a row a turn: 6).
- **Another tab's burst.** 1,000 writes from another tab, each said on the store's channel: the RFI app read again
  once (the burst is one event, as built) and showed all 1,018 RFIs, settled in 2.3 s (the draw, 3).
- **Odd input.** 98 hostile programs on both engines: no disagreement and no crash. A 10,000,000-character text counts
  in 1.4 s; names in other scripts, accented names and emoji as names work; every unclosed bracket and quote gives a
  clear error at its line, also in the editor (1 to 9 ms); dates across year ends and leap years (2000, 2028, 2100)
  are right, weekdays too.

## Numbers
**Scale of data** (Node, the real worker, loop and store on SQLite in memory, booted as a tab boots it; the response is
the event to the first view drawn; "stopped" is the worker's 5 s limit, the app keeping its old view; the extra
records are in the project in view)
| Records in view | Open the app | A change | A filter or search | Open one | The project home | TODAY |
|---|---|---|---|---|---|---|
| the demonstration (18 RFIs, 7 punch items, 55 activities) | RFIs 174 ms, punch 63 ms, PATH 1.0 s (3.0 s in all) | 31 ms; PATH's days 59 ms (2.1 s in all) | 81 to 87 ms | 122 ms | 1.6 s | 370 ms |
| RFIs 118 | 335 ms | 153 ms | 691 to 787 ms | 738 ms | 2.4 s | 4.0 s |
| RFIs 318 | 720 ms | 662 ms | 2.2 to 2.5 s | 2.2 s | 2.2 s | 24 s |
| RFIs 1,018 | 2.0 s | 2.0 s | stopped | stopped | 2.9 s | 272 s |
| RFIs 10,018 | stopped | stopped | stopped | stopped | 13.6 s (25 s in all) | not run (hours) |
| RFIs 100,018 | stopped | stopped | stopped | stopped | 107 s (204 s in all) | not run |
| punch 107 | 271 ms | 121 ms | 53 ms | | 2.8 s | 576 ms |
| punch 307 | 530 ms | 330 ms | 121 ms | | 2.2 s | 1.1 s |
| punch 1,007 | 1.4 s | 1.2 s | 460 ms | | 2.5 s | 2.0 s |
| punch 10,007 | stopped | stopped | 3.5 s | | 3.1 s | 16 s |
| punch 100,007 | stopped | stopped | stopped | | 6.4 s | 174 s |
| activities 155 | PATH 1.8 s (10 s in all) | 416 ms (8.1 s in all) | pick 118 ms | | 2.6 s | 699 ms |
| activities 355 | 2.6 s (16 s in all) | 922 ms (15 s in all) | pick 305 ms | | 2.7 s | 1.1 s |
| activities 1,055 | 5.5 s (30 s in all) | 4.0 s (29 s in all) | pick 1.2 s | | 6.0 s | 3.4 s |
| activities 10,055 and 100,055 | no answer from the whole case in 10 minutes (opening PATH first; a turn has no limit) | | | | | |

Writing the records in (CORE's own write, one call): 1,000 in 86 to 129 ms, 10,000 in 0.7 to 1.1 s, 100,000 in 35 to 41 s.
The worker's JavaScript heap: about 58 MB with the demonstration, 84 MB with 100,000 RFIs, 172 MB with 100,000 punch items.
The 100 ms budget is met only by the demonstration's punch list, a change to one RFI, and a search over 18 RFIs.

**Turns** (Node, the real loop, a trivial page)
| Case | Result |
|---|---|
| events queued, then run | 1,000: 0.6 ms a turn; 10,000: 2.1 ms (7 ms to pick the first); 50,000: 8.7 ms (12 ms at first, 17 ms to pick the first; 434 s in all) |
| open waits | 100: a wake 13 ms; 1,000: 7.5 ms; 10,000: 9.5 ms, an event no one waits for 2.3 ms (a scan of the waits) |
| a long run with a 0 ms budget | paused 5 times between its own steps; the same answer; the referee paused before each of 35,150 steps, the same answer |
| 10,000 turns of the counter | 1.6 ms a turn at first, 3.8 ms by the end; +2.4 MB heap |

**Scale of code** (Node; compiled / referee; both gave the same answer unless said)
| Case | 1st size | 2nd size | 3rd size |
|---|---|---|---|
| a generated page (names, cells, functions, `match`, `if`), lines | 1,000: read 48 ms, 308 / 80 ms | 5,000: read 124 ms, 1.04 s / 373 ms | 20,000: read 1.2 s, 5.5 s / not run |
| cells nested, deep | 50: 3 / 1 ms | 500: 262 / 193 ms; 500 nested `if`: 1.26 s / 602 ms | 5,000: RangeError on both (9) |
| a cell of named fields, on one line | 10,000: 2.2 / 2.1 s | 100,000: no answer in 120 s (8) | |
| a chain of `+ 1` on one line | 1,000: 173 / 33 ms | 10,000: 476 / 692 ms | 100,000: 25 / 19 s (8) |
| a chain of `..` on texts | 1,000: 151 / 43 ms | 10,000: 1.2 s / 493 ms | 100,000: 40 / 30 s |
| a method sent 20,000 times, a line each | | | 20,000: 472 ms / 3.9 s |
| recursion, largest n that runs | `1 + (f …)`: 398 / 303 | through `match`: 191 / 78 (4) | tail: 1,000,000+ / 383 (5) |
| `times`, `each`, `keep`, `fold`, `sort` | 10,000: 31, 43, 292, 13, 106 ms / 0.8, 1.1, 1.0, 0.9, **44 s** | 100,000: 36, 96, 528, 135, 541 ms / not run | 1,000,000: 277, 569 ms, 4.6 s, 782 ms, 3.8 s |
| `sum-by` (10 keys) | 10,000: 2.3 / 10.1 s | 100,000: 12.9 s | |
| a written list of numbers, one line | 10,000: 424 ms / 1.5 s | 100,000: 26 s (8) | |
| the editor, a key (typing in a middle cell) | a note typed into the punch-list page, 5,000 keys: 1.4 ms | a 1,000-line page: 69 ms, worst 205 ms | PATH, 363 lines: 129 ms, worst 313 ms (7) |

**Chromium** (HeadlessChrome 158, software, the cloud machine; not a phone; `2/lab/stress/index.html`, all 114 rows in
`results.json`): the same verdicts as Node, mostly faster.
| Case | Compiled | Referee |
|---|---|---|
| a page of 1,000 lines; 5,000 | 129 ms; 605 ms | 45 ms; 119 ms |
| a cell of 10,000 fields on one line | 1.1 s | 1.1 s |
| a line of 100,000 numbers | 24.6 s | 97 s |
| cells nested 5,000 deep | RangeError | RangeError |
| recursion through `match` 190 deep, eight times | stop, then ok seven times | |
| the referee, 70 deep through `match`; 280 deep `1 + (f …)` | | stops every time (lower than Node's) |
| sorting 10,000 numbers; 100,000 | 60 ms; 317 ms | 23.5 s; not run |
| 500 random programs as shipped | 2.4 s, all agree | |
| odd input: the wrong answers | emoji counted 4, flag 4, accent 2, École, `\` kept, year 1 | the same |

## Reflection
The language is sound where it is tested: 162,000 compiled runs agree with the referee on every value, effects happen
once, and a failed turn keeps nothing. What breaks is scale and limits. Every 2.0 app draws everything it holds in
Sprout, so a project of a few hundred records is already past the 100 ms budget on this machine, and TODAY and the
project home multiply it; nothing stops a turn that runs long, and one endless tail call stops the worker for good.
The depth limit is the one place the engines' answers depend on luck. The fixes are the engine agents' and the apps':
a deadline on every turn, a depth count that isn't JavaScript's stack (or a referee with tail calls), paging or SQL
for big lists (the lab's experiment 1 already measured it), an index on the events, and the reader's column worked out
once a line.
