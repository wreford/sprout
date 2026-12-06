# Round 3: RFI, revision 3 (05DEC2026)
- **App: RFI** (`2/apps/rfi.sp`). The log can be searched (id, subject, question, consultant, answer; capitals ignored,
  as phones capitalize the first letter) and shown by status and by who holds it (anyone, us, each consultant), with
  "2 of 4 shown" when some are hidden. A search runs on Enter or on leaving the box, as every text box does. 7 more
  tests (25); the site suite's phone test now filters by who holds it and searches.
- **Sprout 2.0** (`2/host/loop.js`, `worker.js`; decision 77). The 20–30 ms round 2 found was two commits, not one: the
  keystroke's event was written in a transaction of its own (about 18 ms) before its turn's (event marked, effects,
  turn row: already one). Now a person's event with nothing ahead of it is written in its turn's one transaction; a
  failed turn still leaves it as a row with its try spent. The statements a turn uses are prepared once (no difference
  measurable on its own). Measured as rounds 1 and 2 (207 cards, 21 keystrokes, three runs each, before and after
  alternated, software Chromium): keystroke medians 81, 83, 74 ms before and 57, 63, 66 after; the event's own
  write 17–20 ms before, 1–2 after; the turn's commit alone 26–31 ms in both (OPFS's syncs). One test in `tests.js`.
- **Fix, asked for mid-round** (`loop.js` `ready`, `worker.js`; decision 78). The owner's iPhone kept the records table
  from before 04DEC2026 (`records(v, k, value)`), which `create table if not exists` skipped, so the live RFI app failed
  with "no such column: kind". The tables' shape now has a number in `pragma user_version`; on another number, a table
  whose columns differ is renamed aside (`records_before_shape_1`, rows kept) and made again, and the triggers are made
  again, for every table the loop and the worker make. A test opens the old shape and raises an RFI through the loop.
- **Open questions.** A keystroke whose turn is cut off by a crash part way is now not in the log (as if it never
  arrived): fine for keystrokes, the owner's call if not. The commit itself (about 28 ms) is now most of the loop's
  share; going lower means committing editing turns together, the owner's call (round 2). Filters take about a third
  of a phone's first screen; folding them behind one button may be better. The site suite's Xtrůd-to-schedule test
  timed out once waiting for the schedule's Plan button (CORE, untouched here) and passed on the next two runs: flaky.
  Old rows set aside are kept but not moved into the new shape; whether to migrate them is open.
- Next revision: RFI numbers that matter at a glance: how many with each consultant and the oldest open.

[All the rounds](../ROUNDS.md)
