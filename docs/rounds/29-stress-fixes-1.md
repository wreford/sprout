# Round 29: stress fixes 1: the hang, one depth rule, the loop's queue indexed (07DEC2026)
The first fixes from round 28's ranked list (docs/rounds/28-stress-test.md): finding 1 (the hang), findings 4, 5, 9 and
18 (the depth limit), 6 (the events table) and 17 (the editor and a page that never ends). Each repro was run again on
the merged code first (round 27's held brackets had landed): all 19 still failed. Ten of them (K1 to K8, K18, K19) are
now tests in `2/sprout/tests.js`, restated under the rule below; nine remain in `2/lab/stress/known-failures.js`.

## The depth rule (decision 96; a question for the owner: is 100 the number?)
A run may be 100 of the page's own calls deep: a cell sent a message, a lazy name or a gene's word written in the page.
Every one counts, a tail call too; a library word's own calls don't. Past 100: "line 4: this goes more than 100 calls
deep, a call inside a call (a cell that calls itself and never stops?): give it a case that stops, as in f : [n | if
(n = 0) [0, f (n - 1)]]; to go through many items, use each or fold, which don't go deeper". Brackets written more than
100 deep are the reader's error at the bracket, never JavaScript's RangeError.
- **Referee** (`core.js`): its generators run on an array (`flat`), not on JavaScript's stack: every `yield*` became
  `yield` of the generator it waits on. With the limit lifted it ran 5,000 deep on every path where it stopped at 78
  through `match` before. It is 10 to 25% slower (only the tests run it).
- **Compiled** (`compile.js`): a tail call still runs in a loop but counts. The count, the limit and the message are
  in `read.js` (`deeper`, shared). If JavaScript's stack ever runs out first, the same error names the page's last
  call (K19: line 4 on a cold engine, was line 1).
- **Why the page's calls only.** Counting the library's calls too (tried first, at 200) agreed on plain recursion and
  `match` but not on each, keep and fold: the referee counts spread's halving, which depends on how many items there
  are, and the compiled engine's fast words don't. `match` alone cost five a level, so a page could go only 38 deep
  through it. Counting only the page's calls agrees by construction, and a person can count it in their own page.
- **Measured** (largest n that runs, compiled / referee, warm and cold the same): `1 + f` 99 / 99; through `match`
  99 / 99; a tail call 99 / 99; through `each` 49 / 49 (two of the page's calls a level). Before: 398 / 303, 191 / 78,
  1,000,000+ / 383, and the first runs on a cold engine differed from later ones. The room left: with the limit lifted,
  a cold compiled engine runs out of JavaScript's stack between 150 and 200 levels through `match` and past 300
  otherwise (Node; a phone's stack is not measured).

## The hang (K18) and the editor (finding 17)
- The time limit moved from the worker into `compile.js` (`within(ms, f)`; the clock read every 1,024 calls, a tail
  call included): the editor's checks, the draws and now every turn use it. `loop.js` `step` gives a turn 5 s counted
  across its steps; a turn that runs out fails, keeps nothing, and the store is free for the next event. The counter
  whose update calls itself for ever now stops at once on the depth rule, and the next tap works; a long loop with no
  depth (10,000 times 10,000) is stopped by the clock, naming the line and the word (`times`).
- The editor: after a check runs out of time, checks made while typing get the keystroke's 100 ms, not 5 s, and say
  so ("still running after 100 ms. The last check ran 5 s without finishing, so while you type it is given 100 ms, and
  5 s again when you stop"); the check when typing rests gets 5 s, and one that finishes ends it. With the depth rule
  an endless recursion no longer costs 5 s at all; only a long loop does.
- A library word's error moved to the writer's line now keeps the time-limit mark and leaves out the word's example.

## The loop's queue (finding 6)
Three partial indexes in `2/host/loop.js` (`events_next`, `events_due`, `events_by_cause`) keep done events, and
failed ones past their tries, out of what a turn reads; `next` walks the ordering index and stops at its first row. An
index changes no table's columns, so it is not a change of shape (decision 78): every open makes it, old databases too,
and SHAPE stays 2.
| Case (Node, the real loop, SQLite in memory) | Before | After |
|---|---|---|
| a turn (a tick and the notify it causes) with 0 past events | 1.12 ms | 1.24 ms |
| the same with 50,000 past events | 16.2 ms | 0.96 ms |
| 1,000 events queued, then run | 0.58 ms a turn | 0.28 ms |
| 10,000 queued | 2.2 ms a turn (7 ms to pick the first) | 0.19 ms (1.5 ms) |
| 50,000 queued | 8.7 ms a turn, 434 s in all (round 28) | 0.15 ms, 7.3 s in all |

## Did anything get slower
The same work on the code before and after, alternated three times (Node, medians of five; the machine was shared, so
runs move 30 to 50%): a 200-line notebook keystroke (the worker's check while typing) 9.6 to 16.2 ms before, 11.2 to
13.4 ms after; an RFI search, its turn and draw, 27 to 30 ms before, 17 to 34 ms after; PATH opened 3.1 to 3.3 s both.
The referee on a small recursive page 42 to 46 ms before, 47 to 80 ms after (the trampoline). The Sprout suite took
415 s before and about 436 s after on the same loaded machine.

## Found while finishing
- After the branch was merged in (its held-brackets fix lets a message's steps hold an effect), one suite run on a
  heavily loaded machine failed once: a check threw "save: there is no loop here to carry out effects" out of the
  worker. It didn't come back in two full runs or in checks cut short on purpose, so the cause isn't proven. The likely
  cause is a value read after a check's run (a word's hint), working out a held step once the stand-in for effects was
  gone. A check now keeps its stand-in to the end (`worker.js`, 3 lines). Worth watching for in the next runs.

## Tests
`node 2/sprout/tests.js`: all 389 passed (382 before this round; new: 5,000 brackets deep and 100 deep; the depth rule
on both engines in fresh processes, eight runs each, with K19's line; a turn that calls itself for ever and one that
runs past its time; the counter's endless update through the worker; the editor's short checks). Each failed on the
code before. The site suite: all passed except the line about source/files.json being out of date (expected in a
working tree). Lines: 195 added, 144 removed in the engine, host and tests (`core.js` 83 / 69, most of it `yield*` to
`yield`), the time limit's old hook and the worker's own deadline deleted, and 27 lines of repros out of
known-failures.js.

## Open questions
- Is 100 of the page's own calls the number? Tail calls count, so a loop by recursion stops at 100: each, fold and
  times are the way to go through many items. Free tail calls would need the referee to match the compiler's tail
  positions exactly.
- The compiled engine's room under the limit is measured on Node only (1.5x at worst, through `match`); a phone's
  worker may have a smaller stack. The error stays the same if it runs out, but the boundary would then move.
- A turn's 5 s is counted per run; a run the safety rule restarts gets a fresh 5 s (up to three).

Next: the reader's column worked out once a line (K9, K10), then TODAY's quadratic cards and paging (findings 2, 3).
