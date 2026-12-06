# Round 10: the schedule's core in Sprout (06DEC2026)
The re-plan's second item (the owner: FMC is the core: when to do what, and what it costs). Decision 81.
- **Library, ring 3** (`2/sprout/batteries.sp`, 17 words with notes and examples). One calendar: `calendar holidays`
  (`index`, `date-at`, `add`, `working-days`, `is-working`), `weekdays` (1.0's engine's) and `ontario [from, to]`
  (`ontario-holidays year`: the Employment Standards Act's nine, 1.0's lab's rules). The critical path: `network
  [activities, calendar, today]` (text ids, dates, `after`, `with`, lags by id, done and started as 1.0's engine treats
  them, put in an order where each comes after what it waits for; a loop is an error), `early-starts`, `late-starts`,
  `finish-of`, `length`, `schedule` (dates, float, critical). Monte Carlo: `triangular`, `pert-table` and `from-table`,
  `curve`, `draws seed`, `monte-carlo [acts, runs, draw]`, `forecast` (P50, P80). Ring 2 (`ext.sp`): `day-number`
  counts from 01JAN1970 as 1.0's `dayOf` (weekday follows), `date` back, `exp`, `ln`, `raised-to`, `percentile` (1.0's
  rule). Core: `sqrt` beside `floor` (`core.js`, `compile.js`, wasm).
- **Faster underneath: the numbers strategy wasm** (`2/sprout/wasm.js`) runs `early-starts`, `late-starts`,
  `finish-of` and `monte-carlo` as written. Two changes: a cell with `|` handed in (the draws) is written into the
  module, and a number worked out gives back the memory it took (100 runs of 1,000 activities took 3.2 s and grew
  memory by copying; now 41 ms). Held to the referee by 30 random networks (lags, start to start, PERT, done and
  started), compiled and in WebAssembly (`tests.js`).
- **Parity with 1.0** (`2/schedule-parity.js`, in `tests.js` at small sizes; `node 2/schedule-parity.js` at full):
  2,000 random dates (index, add, working days between, back), Ontario's holidays 2020 to 2045 against 1.0's lab's code
  and 50 spans with them: all the same. Every project of 1.0's demonstration (10 projects, 50 activities not done) and
  40 random networks of 60 (1,943 activities; done, started, milestones, finish to start, start to start): the same
  finish, dates, floats and critical ones, and with 1.0's dice handed in, 2,000 runs each: every run's finish, the P50
  and the P80 the same.
- **Numbers** (Node, this machine; 2/perf-real.js's network, 1,000 activities, 4,985 links, ranges 1.0's assumed 0.9
  and 1.4): the forward pass, compiled 31.5 ms, wasm 7.3 ms (most of it copying the records in), 1.0's engine 2.4 ms
  (forward and backward). 10,000 runs: wasm 1.1 s (its first call 2.1 s), 1.0's engine 1.0 s (which also works out
  every activity's float each run), compiled about 830 s (20 runs timed, 83 ms each). Not run in Chromium; no rows
  added to 2/lab/perf.html (its page builds its rows from perf-real.js; adding the schedule there is the next small step).
- **IDE.** No editor change this round (the spec named the schedule's core).
- **Open questions.** `sqrt` in the core (the owner's call; the alternative is Newton's method in ring 2). Sprout's
  draws aren't 1.0's (no bit operations): should Sprout have whole-number bit words, so one seed gives the same runs in
  both? wasm runs only a cell a page's step sends to (depth 1), so `forecast` (dates around `monte-carlo`) runs in
  JavaScript unless a page calls `monte-carlo` itself. 1.0's assumed ranges (0.9 and 1.4 of likely) aren't
  `network`'s default (no spread unless low and high are given). Finish to finish and start to finish aren't built.
  PERT's table is 101 points read by straight lines: the tails are approximate.
- **Reflection.** Learned: 1.0's engine is small and exact enough to port line for line; the only real gap was its
  dice. A network as numbers (places, not ids) is what makes it both readable and fast. Library next: ring 2's
  statistics (mean, spread, a histogram) and money, then ring 3's cash flow on these runs. Editor: unchanged; while
  writing 400 lines of Sprout the pain was left to right arithmetic (`u * (b - a) * (m - a) sqrt` reads well only once
  you know it), and no quick way to see a word's value on a random network. Awkward in Sprout: no successor lists
  without grouping links; a calendar's method can't be called `count` (the kind's word would be shadowed); `power` was
  taken by quantities. Almost copied: 1.0's holidays (read out of 1.0's file in the test instead). 1.0 still does
  better: risks, open items holding work, weather years, float and finish histograms per activity, and compiled
  JavaScript is 80 times slower than wasm here.
- Next revision: PATH (#9) on these words: the demonstration schedule's dates, float and P50 and P80 in a 2.0 app, and
  the schedule rows in 2/lab/perf.html.

[All the rounds](../ROUNDS.md)
