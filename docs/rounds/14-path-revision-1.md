# Round 14: PATH, revision 1 (06DEC2026)
The owner: FMC is the core, because a project needs to know when to do what and how much money to spend on it. Speed
first (round 10's choice), then the app. Decision 82.
- **Speed: the forecast in WebAssembly from inside the library** (`2/sprout/wasm.js`, one rule changed): a library word
  (one with a note's example) runs in WebAssembly wherever it is sent its message, so `forecast`'s `monte-carlo`,
  `schedule`'s passes and `network`'s new `levels-pass` do; a page's inner cells still only at depth 1. The 2.0 host
  now chooses the strategy (`2/host/worker.js`, two lines in `prepare`; the shipped default stays `js`). `network` was
  the hidden cost: 37 s for 1,000 activities, from stepping level by level and `get` walking every field; now passes
  until nothing changes (`levels-pass`, ring 3, numbers only) and `get` has a faster version underneath, as `has` had
  (`compile.js`). Ring 2's `digits` lost its `match` (a day number took 240 µs, now 117; `ext.sp`). `network`'s default
  spread is 1.0's (0.9 and 1.4 × days, rounded, 1 at least); `schedule` also gives working-day numbers (`at`, `days`,
  `end`, `today`) for drawing. No finish-to-finish or start-to-finish: neither 1.0's data nor docs/spec/core.md has them.
- **Numbers** (2/perf-real.js's network, 1,000 activities, 4,985 links, 1.0's assumed ranges; Chromium here has only
  software rendering, which doesn't matter for this): Chromium, `forecast` 10,000 runs 1.29 s (its first call 2.2 s),
  `network` 0.87 s, `schedule` 0.21 s; JavaScript alone, 20 runs 1.16 s (10,000 would be about 580 s). Node: forecast
  10,000 runs 1.3 s (first 2.5 s), network 1.9 s (was 37 s), schedule 0.35 s. PATH in the browser, 14 activities, 2,000
  runs: a change of working days to the new view 255 ms (217 ms in the worker, the save included). Every demonstration
  project's P80 from 2,000 runs is within one working day of 10,000's.
- **App: PATH** (`2/apps/path.sp`, 100 lines, CORE's `activities`, #9, linked from `2/apps/index.html`). The project in
  view (CORE's pick); per activity, in one column that fits a phone: its name, critical (red) or its float, a bar (the
  new view word `bar` in `2/host/view.sp`: 40 places of ▇ for its days, ░ its float, │ today; monospace and red when
  critical, `tab.css`), its dates DDMMMYYYY, percent done, and its working days as a button that opens a box to change
  them: the finish moves (start kept), it is saved, and the schedule and its P50 and P80 are worked out again. The top:
  how many activities and critical ones (not done), today; then the finish, P50 and P80 with the runs. Uses `in-view`,
  `project-pick`, `held`, `weekdays`, `network`, `schedule`, `forecast`, `draws`, `ddmmmyyyy`; nothing moved (no
  earlier app had anything of the schedule's). 7 tests on both engines; the site suite opens it on a phone from the list,
  lengthens a critical activity by 5 working days, the finish moves, reloads, finds it kept, and checks critical isn't
  green.
- **Dogfood: `change-days`** (the update's case for a new length, 9 lines) was typed into the editor at iPhone size,
  over a stand-in cell, 562 keys, the card holding exactly what was meant, its tests true, saved as version 2, then run
  in the app (the finish moved 30NOV2028 to 18DEC2028). Painful: a page naming a cell not yet written doesn't run at all
  ("unknown name change-days"), so the app was blank until a stand-in was added; and getting the source out still means
  reading cards, whose text has each line's value mixed in. Not fixed this round: the editor and the host's tab are
  another round's (live refresh, drafts).
- **What 1.0's schedule does that PATH doesn't yet**: list, board and calendar views; zoom; group by project; drag a
  bar to move both dates; add, edit and link activities (only working days change here); baseline and slip; logic
  arrows; milestones as diamonds; percent done on the bar; each activity's P50 to P80 mark; tiles (critical not done, in
  progress, next two weeks); status worked out (Late start); what each activity waits on (open items holding work);
  Plan it with the crews and changes from Xtrůd; in FMC: risks, open items, weather, cost (P10 to P90 and the cost of not
  acting), P10 and P90, how often each is critical, float and finish spreads, refining toward 10,000 runs until the P80
  is known to a working day, what moved it (with TRACE), the forecast record and its daily history; Export CSV.
  Better than 1.0 already: one column that works on a phone, critical or float said on every line, and a change answers
  in about a fifth of a second with its odds.
- **Tests.** `node 2/sprout/tests.js`: 233 (PATH's tests on both engines and through the real loop; forecast on 10
  random networks gives the referee's P50, P80 and runs with its Monte Carlo in WebAssembly; the 30 random networks now
  287 runs in WebAssembly, was 120). The site suite: the PATH phone test.
- **Open questions.** Should the 2.0 host run the forecast after the view is drawn (500 runs first, then refining to
  10,000, as 1.0 does), which needs a turn's work to continue after its view? Should a page naming a cell not yet
  written still run, with that name an error only where it's used? Should `match` have a faster version underneath (every
  app's update uses it; `digits` was 10 matches a date)? Wasm on by default in the editor (not measured)?
- **Reflection.** Learned: the slow part was never Monte Carlo but building the network (`get` walking every field,
  levels one at a time); a library word reaching WebAssembly from anywhere is the right line, a page's inner cells are
  not. Library next: ring 3's open items holding work and risks on the network (Hedge), and ring 2's statistics (P10,
  P90, a histogram). Is the editor better: unchanged this round; still painful, a page that doesn't run until every name
  exists, and no way to take a page out as a file. Awkward in Sprout: a text's digit had no fast way to its number;
  `after` that CORE doesn't list among the fields isn't there at all, so `get` and a none check were needed. Almost
  copied: the days between two dates, which belongs in ring 3 as CORE's working days of an activity (kept in the app
  until a second app needs it). 1.0 still does better: everything in the parity list, above all risks, open items and
  weather in the runs, and cost.
- Next revision: PATH gets Hedge's first step: risks and open items holding work in the runs (ring 3), each activity's
  P50 to P80 mark, and the forecast refining in the background.

[All the rounds](../ROUNDS.md)
