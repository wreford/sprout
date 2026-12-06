# Round 16: PATH, revision 2: Hedge, and FMC at 1.0's level (06DEC2026)
The owner: FMC is the core (when to do what and how much money to spend on it). Decision 84.
- **What goes into the runs, ring 3 by 1.0's rules** (`2/sprout/batteries.sp`, held to 1.0's engine by
  `2/schedule-parity.js`): `risks-in` (open risks with days or cost; `risk-chance` of the likelihood, 1.0's middle of
  each fifth; on the first activity not done it `bears-on`, else on the finish), `open-items` (procedure-07's
  `holds-work` over `holding-kinds`, each clearing on `needed-by`; none: dark), `cost-basis` (1.0's base, time-related
  cost a day by rule, planned finish). An open item is a network's `held-until` (the critical path shows it too); a risk
  is drawn: `hedge` keeps risks as numbers only, `fired`, `run-lengths`, `monte-carlo`, `risk-costs`, `activity-odds`
  and `odds-of`; `forecast` gives the P10 to P90 finish and cost with the P80's band (`forecast-said`). Ring 2:
  `quantiles` (1.0's order statistic and its band), `includes`, `grouped`, `dollars` (moved from change orders, now
  shared) and `to-the-100`. Weather isn't in (1.0 draws its years with bit operations).
- **Cost with time, on PATH's bars**: the cost P10 to P90 beside the finish's; each activity's P50 to P80 finish as ▒
  on its bar (view word `bar` grew p50 and p80, and ◆ for a milestone), how often it was critical, and its P50 and P80
  dates; the open items holding work (with the names of what they hold) and what a week's wait costs a day (P50 to
  P80), or that float covers it. Looked at on an iPhone 13 (2/log/06dec2026-path-hedge.jpg, -spread.jpg, in the log's
  strip) and fixed what looked wrong: activities not done come first and the done ones after under Done (the first
  screen was done work), today's mark no longer hides an activity's own place on its bar, "1 day" not "1 days".
  Still poor: one bar of 40 places over 18 months (the offices' operating stay) leaves a week's work one place wide.
- **Refining in the background** (round 14's open question): a host effect `[on : …] later` (`2/host/worker.js`, a few
  lines: carried as the app's own event at priority −1, the pump drawing the view before it runs). PATH answers a change
  with 500 runs, then 500 a turn until the P80 is known to a working day and the cost to half a per cent (1.0's
  `settledEnough`, 2,000 runs at least) or 10,000, then prices each open item, one a turn. The open items are worked
  out once at begin, not at each change. `sort` of numbers least first has a faster version underneath (`compile.js`).
- **Round 14's test weakness fixed**: the site test picks a critical activity that isn't a milestone (it had made a
  milestone 5 days long), and waits for the runs to settle before changing it; a milestone shows as one now (◆, no days
  button). Better than 1.0: an activity's float is counted before the days of risks on the finish itself (1.0 counts
  them as everyone's float, so its last activity seldom looked critical).
- **Parity with 1.0's engine** (1.0's dice handed in): every demonstration project (10, 50 activities not done) and
  random networks, each with made-up risks (some on the finish), open items and cost: every run's finish and cost, the
  P10 to P90 of both, the P80's band, and each activity's criticality (where no risk is on the finish) and P50 and P80
  finish (not milestones: 1.0 counts one finishing the day before it): the same. In `tests.js` at 4 networks × 60
  runs; at full size (40 random networks of 60, 1,955 activities, 2,000 runs each, and the 10 projects) all the same, in
  29 s with the runs in WebAssembly (`node 2/schedule-parity.js` now chooses it: in JavaScript each network took minutes).
- **Numbers.** WebAssembly runs the runs only with risks as numbers: 500 runs of 14 activities with risks 20 ms in
  WebAssembly against 364 ms when a record handed in sent it back to JavaScript; `activity-odds` 25 ms against 6.8 s.
  Node, CORE's site offices (14 activities, 5 risks, 2 dark open items): a change 30 ms (85 ms before open items moved
  to begin). Chromium (software only here): a change of working days answered in 100 to 170 ms in the worker, then
  slices of 500 runs at 90 to 170 ms each, a view after each, to 10,000 runs in about 3 s (the target: the P80 was
  still ±1.5 working days, so it never settled sooner); a risk added in CORE (likely, 40 days) moved the open PATH's P80 08MAY2029 → 29JUN2029.
- **Dogfood**: the `waiting` cell (the open items holding work and their cost of waiting, 489 characters) typed into
  the editor at iPhone size over a stand-in, 492 keys in 7.2 s, saved as version 2: the source read back from SQLite was
  the file, character for character. Painful: the editor indents a new line as the one before, and one Backspace takes
  back a whole indent, so typing a cell's own indentation doubles it; the typist had to empty each new line first.
  Not fixed (2/editor/ and tab.js are another agent's this round).
- **IDE.** No editor change (another agent has 2/editor/, app.html and tab.js); the host grew `later`.
- **Removed**: change orders' own `dollars` and its test line (ring 2's now); PATH's `runs : 2000` and the old
  two-figure odds; `forecast`'s own percentiles (now `forecast-said`); the risks record shape that kept WebAssembly out.
- **Tests.** `node 2/sprout/tests.js`: all 263 pass (PATH's tests cell 10 steps: open items gating, risks and cost, a slice,
  an item priced, a stale slice let go; 20 new library words, each with its example). Site suite: all pass but the expected source/files.json line and one of
  the 2.0 editor's typing tests, which fails now and then on the base branch too (the same three, run alone three times
  there: two runs had a failure); the new test: PATH refines to
  10,000 runs with each activity's spread on its bar, and a risk added in CORE's risks app moves its P80 live.
- **What 1.0's FMC still does that PATH doesn't**: weather years in the runs; requirements through the model's parts
  to activities (bears-on is one step); what moved the forecast (with TRACE) and its daily history; the forecast as a
  record others read; float histograms (P10, P50, P90 of float); dark items said as conditions on the forecast; the
  cost of not acting's free-until date, cost so far past the day needed, and chase or not yet against the cost to
  clear it; hours and cost to clear an item; the delay cost's parts (liquidated damages, lost revenue); 1.0's own
  dice (Sprout has no bit operations); the target runs set by the person; and everything round 14 listed outside FMC.
- **Open questions.** A change answers in 100 to 170 ms in Chromium here, over the 100 ms budget: most is building the
  network and hedge again and the draw, not the runs; build the network once and change one activity in place?
  Should 1.0 also count risks on the finish before float (its criticality is the odd one)? Bit words in Sprout, so the
  same seed gives 1.0's runs and the weather years can be drawn as 1.0 draws them?
- **Reflection.** Learned: the shape of a value decides where it runs: one record handed in, or one `=`, sends a whole
  word back to JavaScript, 18 to 270 times slower; numbers in a flat cell are less readable but stay fast. An open item
  is a date, not a draw, which made it one line in `network`. Library next: ring 3's weather (needs bit words or the
  years as data) and the cost of waiting as a word (it's PATH's `price` now). Editor: unchanged by me; painful still that
  auto-indent fights typed indentation, and that a page must run as an app before the editor can open it. Awkward in
  Sprout: a record field can't share a name with a step it uses (`at : at (…)`, `sch : sch` resolve to themselves), a
  line after `[x |` must be the whole body, and a continued line can't start with `=`. Almost copied: change orders'
  `dollars` (moved to ring 2). 1.0 still does better: the list above, above all weather and what moved the forecast.
- Next revision: PATH gets weather in the runs, what moved the forecast (the change log's sentences against the P80
  before and after), bars zoomed to the weeks ahead, and a change built in place so it answers within 100 ms.

[All the rounds](../ROUNDS.md)
