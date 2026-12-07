# Round 27: square brackets always hold, the trial (06DEC2026; the coordinator's round 20)
- **Built, both engines** (`2/sprout/core.js` the referee, `compile.js`). A cell's steps are kept held, each with the
  names above it in its cell, and worked out when read; `( )` still runs now, `[ … ]!` is `( … )`, `x!` on a kept cell
  runs every step in order (the steps a later `:=` replaced included), and `~( … )` reads as `[ … ]` (`read.js`, written
  back by `format.js`). One memo rule for held steps and lazy fields: kept with the versions of the names they read (a
  name's version is its binding; `:=` and the host's `define` make a new one), worked out again only when one has a new
  version; a step with an effect at most once a turn (the loop counts turns: `S.turn()`). Held inputs keep "worked out
  once": they live inside their call, where nothing they read can change. Made straight away where no one could tell: a
  literal, a `[ ]`, a name above in the cell, and a plain name outside (read now, kept with its version). `each` and
  `times` keep results as names worked out in the run (`[i | v : f (cell i), [v]]`), so their effects stay in `each`.
- **New errors** (each tested): a held step that changes a name outside its cell ("x := … changes x, a name outside this
  cell, but a step in [ ] is held … run it now with ( … ): (x := …)"); a step that reads itself ("a reads itself: working
  out a (c a) needs a again … as in a : 0"); an effect met while a page is drawn ("save was sent while the page was
  drawn, so it was not carried out … Make it a step of the update's own run").
- **What behaves differently, on the real apps.** Every app's tests cell gives true on both engines with no app change;
  the site suite found one: the daily report saved its made-up reports in a held step, first read by draw (effects not
  carried out), so they were never saved: now `found : "daily" records-or samples` is a step of its run, and draw refuses
  an effect instead of swallowing it. Errors that no longer stop a run: 12 of 300 random numeric programs now give a value
  (their error sat in a field never read); `[_ * 2] 21` now says it has no field 21. Changes inside a cell being made no
  longer pass out (four tests rewritten, `[c add 2, c n]` to `(d : c add 2, [d, c n])`; no app had one). The editor: a
  mistake in `[count : 7 foo]` no longer stopped its step, so its check now reads each changed cell whole (the mistake
  on its own line, as before) and held steps give their line values when worked out; a value that fails to show is `…`,
  not a failed turn (completion's hints had failed the editor's whole turn).
- **Speed and memory** (Node on the cloud machine: medians of five, before and after alternated; Chromium headless with
  software rendering: medians of three). A 200-line notebook keystroke, every value shown: Node 16.1 to 17.9 ms (1.11),
  Chromium 8.7 to 12.1 (1.39). An RFI page draw (4 RFIs): Node 5.5 to 8.8 ms (1.60), Chromium 5.7 to 7.7 (1.35). PATH's
  forecast (500 runs, the tests' state): Node 180 to 203 ms (1.13), Chromium 126 to 150 (1.19). Each app's page and tests
  cell (Node): RFI 99 to 103 ms, punch 19 to 14, submittals 27 to 20, change orders 31 to 21, daily 45 to 31, minutes 25
  to 18, toolbox talks 12 to 7, PATH 418 to 369, PULSE 89 to 105. Memory kept: the notebook 392 to 467 KB (1.19); PATH's
  planned state 69 to 520 KB (7.6): 14,693 steps held, 14,644 of them read in the same run anyway, each keeping its names
  and memo. Made straight away: 64% of all steps the measurements made (541,235 of 841,785), 85% of the notebook's, 61%
  of PATH's. The suite: 2 min 46 s to 3 min 21 s (the new random tests run under every strategy set too).
- **The settings case** (a test, both engines): `settings : [font-size : 12, debug : false]`, `theme : [size : settings
  font-size, double : size * 2, label : "size {settings font-size}", gap : 5 * 2]`; reading the three fields works out 4
  steps, reading again 0; `settings font-size := 16`; reading again works out 3 (size, double, label; gap kept) and
  gives 32 and "size 16". No `~` needed: plain fields follow. On 60 random cells, a setting changed reworks exactly the
  fields that read it, directly or through another, and the values match a cell made afresh.
- **Reads better:** the settings case above; a derived field that would fail (a missing date) no longer stops a page
  that never shows it. **Reads worse:** `(d : rfi close-with "done", [d, rfi status])` for `[rfi close-with "done", rfi
  status]`; `each` has to name its result to keep the effect in place (`v : f (cell i), [v]` for `[f (cell i)]`); an
  effect in a record's step must move to a step of the run (daily); a mistake shows where it's read unless something
  reads the cell whole (the editor does).
- **Judgement (the assistant's).** The memo rule with versions is the win: a setting reaches everything that read it and
  nothing else is reworked, with read counts to prove it; keep it, and `~( )`. Holding every plain step costs 11 to 60%
  on the hot paths and 7.6 times the memory where held steps are read in the same turn anyway, and it moves effects to
  wherever a value is first read (one real bug, found only by the browser suite). Recommendation: keep the trial's
  meaning only if the compiler's straight-away set grows to take back those steps (chains of plain names, fields and the
  core's arithmetic, the bulk of PATH's held steps); otherwise go back to plain fields made straight away, with `~` fields
  following versions. Tests: `node 2/sprout/tests.js` 339 passed (326 before; thirteen more: the three identities on 200 random programs
  on both engines and every strategy set, the memo rule on 60 random cells, the settings case, once a turn, the draw
  refusal, eight on holding); site suite 419 ok, only the expected source/files.json line. Lines (code: 2/sprout, 2/host, 2/apps): 255 added, 84 removed, of them tests 71 and 13.
- **Open questions.** Should plain fields read a copy's changed fields, as `~` fields do (`cost` stays 5,000 in a copy
  with `quantity := 50`; `fresh` gives 6,250)? A name's version is its binding, so `settings font-size := 16` reworks what
  read `settings debug` too: versions per field when a measurement asks? `print` isn't an effect, so a held print runs
  again when what it read changes: should it count as one? Should draw's refusal be a warning in the editor's preview?
- **Reflection.** Learned: the expensive part of holding isn't the check (the version counter makes it one compare) but
  keeping every step's names alive; and effects in values are the real hazard: tests in Node passed, a browser reload
  found the lost save. Library next: grow the compiler's straight-away set, measured on PATH. Editor: it now reads every
  changed cell whole, so the trial costs it nothing in what it shows. Awkward: a step that changes a name now needs round
  brackets; surprising: no app had one. Almost copied: a second effect handler for the referee; it uses `hooks.effect`
  as the compiler does. 1.0 still does better: its values are made once and kept, so its memory is flat.
- **The owner's answers, built the same day.** (1) Every field follows a copy: a held step is worked out in the cell
  asked, seeing the names above it in their newest version there, so `order .. [quantity := 50]` gives `cost : quantity *
  rate` the copy's value with no `~`. A copy that changes a field rebinds the steps below it, sharing their memos, so
  only what read the changed field is worked out again. One kind of field: `~` on a field is an error with the fix
  ("~cost : ~ on a field adds nothing now: … Write cost : quantity * 2"); the library's 31 `~` fields lost it (lib, ext,
  batteries, experiment 18). `~` stays for a name in a run, whose steps run in order (the editor's palette), and for a
  held input: that could go (a caller writes `f [b]`, the cell reads `b!`), but every `or`, `and` and library word
  taking one would need brackets at each call. The quantity's `m`, `cm` and `mm` fields would make it endless to show
  now, and as a gene's words `m` clashed with names in two apps (minutes, PATH): a quantity is now plain data (`[#kind : "quantity",
  amount : 2, power : 1]`), `*` and `+` a gene (`quantities`), and an area is `3.6 m * (2.4 m)`. The rule is one module,
  `2/sprout/hold.js`, used by both engines (the earlier copy in each removed). (2) The compiler's new strategy `held:
  early` (the default; `read` kept, both judged by the referee under every set) works a step out as it is made and keeps
  it held only where that would fail or send an effect; a short value in an error message is worked out the same way.
  PATH's state: 38,141 steps made, none left held (the trial held 14,693). (3) `print` is an effect (at most once a
  turn); versions stay per name: nothing measured asked for finer ones.
- **Before → trial → every field follows → with early** (Node, medians of five alternated; the machine was about half
  as fast as for the first measurement, so compare within a row): a 200-line notebook keystroke 30.4 → 42.4 → 51.6 →
  37.2 ms; an RFI page draw 9.7 → 15.8 → 18.4 → 13.0 ms; PATH's forecast (500 runs) 301 → 611 → 377 → 361 ms. Memory
  kept: the notebook 394 → 470 → 464 → 475 KB; PATH's state 74 → 530 → 472 → 460 KB. Chromium (headless, software,
  medians of three): keystroke 15.2 → 16.6 → 20.7 → 16.3 ms; RFI draw 6.7 → 13.5 → 9.8 → 7.2 ms; PATH 143 → 275 → 220 →
  189 ms. Early takes back most of the time, not the memory: each step keeps what it needs to be worked out again in a
  copy (its names, the run it was made in), which is the price of every field following a copy.
- **Tests.** `node 2/sprout/tests.js` 341 passed (the copy test, the `~` error, quantities as data; the memo tests count
  reworking after a change, since early works first reads out as cells are made; eleven strategy sets). Site suite 418
  ok; the two expected source-viewer lines (files.json out of date, and the new hold.js not yet in it). The notebook
  workload (`2/perf-real.js`) lost its `~area`. Lines: 231 added, 192 removed.
- **Open questions.** Memory: drop a step's names once nothing could change it (its run finished, no copy can change a
  name above it)? That needs knowing when a run's names are final; measure first. Should a cycle that following a copy
  makes (`[n0 : a, n1 : n0, n0 := n1 + 1]`) say more than "reads itself"?
- **Not naive (the owner: "held brackets is naive", the implementation, not the idea).** The meaning is unchanged and
  every random identity and memo test passes on both engines; the compiler now keeps far less. A step it works out as
  the cell is made is kept as a plain value when nothing it read can change: a run's names are final once it ends, and
  only the names a run changes with `:=` (known when it's compiled, `mutableOf`) are kept with versions. A step that
  reads no name of its cell is worked out straight in the cell's place, with no held step made for it. A step that read
  names above it keeps its step (code shared by every cell of that definition) and only the outside names its step
  uses; a copy that changes a field works out again exactly the fields that read it, in order (`rebind`), and a loop
  that makes is left held so reading it says so. A cell's place becomes one of run-time names only when one of its
  steps is first used as a kind's or a gene's word. PATH's state keeps one held step (the trial kept 14,693). The
  referee's runs end too, so nothing waits on them (a leak that ran the suite out of memory before).
- **Before → trial → follows with early → not naive** (Node, medians of five alternated): a 200-line notebook keystroke
  16.7 → 18.6 → 21.5 → 19.4 ms; an RFI page draw 6.9 → 8.3 → 6.6 → 8.0 ms; PATH's forecast 158 → 193 → 247 → 175 ms.
  Memory kept: the notebook 394 → 470 → 472 → 413 KB; PATH's state 76 → 490 → 457 → 86 KB (60 to 97 KB between runs).
  The least disturbed run of 30 to 60, all four in one process: keystroke 7.8 → 8.5 → 7.4 → 8.1 ms; RFI 4.1 → 4.3 →
  6.9 → 4.9 ms; PATH 111 → 147 → 185 → 135 ms. Chromium (two runs, medians of three): keystroke 8.0/8.5 → 8.7/10.7 →
  12.0/13.5 → 9.4/10.8 ms; RFI 4.3/4.8 → 5.1/5.9 → 6.0/4.8 → 5.3/5.4 ms; PATH 105/109 → 140/138 → 113/173 → 145/137 ms.
  Memory is back (within 5% for the notebook, within the noise for PATH); time is not within 5%: 4 to 16% on a
  keystroke, 16 to 20% on an RFI page, 11 to 21% on PATH in Node, more in Chromium (the machine was shared with other
  work throughout, so these move by 10 to 30% between runs). What's left is per step: each step of each cell still goes
  through the holding code (is it held, what did it read, its place) where the old compiler wrote the cell straight.
  Next: a cell definition compiled once into straight code that makes its values (the owner's first suggestion, not
  built yet), with the holding code only for the steps that need it.
- **One gap** (the assistant's call, in NOTES 13a): a name changed by a method's change going back (`rfi close`, no
  `:=` written) isn't known when the run is compiled, so a cell made earlier in that run keeps what it read; the
  referee would follow. No test or app has the case.
- **Straight code per definition (07DEC2026).** The owner: keep going, simple semantics is worth it. The deploy branch
  merged in twice (the report, PULSE's redesign, blocks, the home, TODAY, the grid, the time machine; rounds in their
  own files). Five of its pages called something with an effect (a page's first open, which saves or sends `later`)
  inside a joined cell's step, written for eager cells: PATH's Apply (its saves never ran), TODAY, the project home, the
  monthly report (each refused by draw, which now reads its whole view under its refusal, the time bar's included),
  and the daily report earlier; each is now a step of its run. `~` came off two more fields (ball, as-id) and the lab's
  uncertain spread became plain data with its words a gene. A cell is made from its definition's **plan**, decided
  once when it's compiled: each step a literal, a `[ ]` made, a step worked out straight (it reads no name above it),
  or, for the few others, the holding code; a cell that needs no holding makes no scope, and its straight steps are
  worked out in one blank place per outside. A step worked out straight that read a name that can still change becomes
  held with what it read (not worked out twice: that had run 90 schedule runs twice). A run's names carry only what can
  change and who waits on them.
- **The method gap closed.** A method that changes the cell that gets it is known when the code defining it is read
  (`METHODS`: a cell without `|` that changes a name it doesn't make, or one with `|` that changes a name that isn't its
  own), so a run that sends one (`rfi close`, no `:=`) keeps that name with versions and a cell made earlier in it
  follows, as the referee does. A method arriving some other way is watched from its first change on (what was read
  before it isn't). Tests: a fixed case in a run, one on a page, and 100 random programs of cells made before methods
  (bump, by k) change what they read, on both engines and every strategy set.
- **Before → this pass** ("before" is the deploy branch without the trial). CPU time, all versions in one process, 60 to
  300 runs each, interleaved (the machine is shared; CPU time and the tenth percentile are what other work disturbs
  least): a 200-line notebook keystroke 6.3 → 6.8 ms at the tenth percentile, 13.8 → 13.5 median; an RFI page draw 4.0
  → 4.2 and 6.1 → 6.5; PATH's forecast 126 → 134 and 148 → 158. So +5 to 8% (the keystroke's median even), where the last
  report had +4 to 21%. The first eight keystrokes in a fresh process: 39 → 48 ms median (+22%; new code paths warming,
  and library words made into words on first use). Memory kept (three runs each): the notebook 391 to 397 → 401 to 410
  KB; the RFI draw 36 to 38 → 41 to 42 KB; PATH's state 65 to 80 → 81 to 82 KB. Chromium, headless, software (two runs,
  medians of three, mostly warming): keystroke 12.2/10.7 → 19.5/20.5 ms; RFI 4.3/4.6 → 7.9/5.7 ms; PATH 140/146 →
  111/113 ms. Not within 5% everywhere, and Chromium's short runs are worse; the memory stays where it was.
- **Tests:** `node 2/sprout/tests.js` 377 passed; site suite 431 ok, and the three lines about generated files out of date in a working tree (source/files.json twice, the home page's section), which publishing rebuilds.
- **What it taught.** The trial's real cost isn't speed now but writing: five pages from other rounds put effects in
  cells' steps, which eager cells ran and held ones don't until read. Draw's refusal catches the ones read; one that
  is never read (PATH's Apply) fails silently. Worth an editor check: a step in `[ ]` that would send an effect.
- Next: that check in the editor; then the owner's ruling.
- **Effects never wait in a cell (07DEC2026, for the owner).** An effect written in a step of a made cell is an error
  when the page is read, at that step: "save waits until this cell is read, so it might never happen: … Move it into
  the run, as a step of update …". The reader sees the host's effects anywhere in the step, and a word of the page that
  sends one when it's called; one reached any other way (a cell with `|` passed in, another page) stops the turn when
  first reached, never silently. A page's tests cell runs with effects stood in, so it may call update (the one
  exception, the assistant's: tests call update, which saves). Five of the six pages fixed earlier now stop at load in
  their old forms; the monthly report's reached its effect only through another page, so it would stop in its turn.
  PULSE's command menu had one more (another app's commands worked out in a cell): now in round brackets. Tests: 382
  passed (the old forms, an effect through a name in a real turn, 100 random pages stopping exactly at their first held
  effect; the identities' random programs no longer print). Timing: no change measurable (CPU, interleaved, tenth
  percentile: keystroke 7.4 → 7.3 ms, RFI draw 4.1 → 4.0, PATH 145 → 146; cold keystroke median 47.9 → 45.0).
