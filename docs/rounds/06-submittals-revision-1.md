# Round 6: Submittals, revision 1 (05DEC2026)
- **Architecture (what moved).** The assistant's answers to round 5's questions, as shared words RFI and punch list now
  use: the view's `folds [open, form, set, filters]` (the form folds behind Add, the filters behind one Filter button
  saying how many are set, "Filter (1)"; on a phone the first screen is the counts and the items), ring 3's
  `filters-set [state, plain, names]` (that count) and the view's `ball-chip who` (RFI's "with …" chip, now in all
  three). `is-late` takes a third, optional part, the status that waits ("open" unless given; submittals wait as
  "submitted"). Punch list's done-but-not-checked items count as open: each item has a ball in court (the trade, then
  us to check, then nobody) and open means someone holds it. Punch's form button is now "Add item".
  `2/host/view.sp`, `2/sprout/batteries.sp`, `2/apps/rfi.sp` (153 → 155 lines, two tests more), `2/apps/punch.sp` (117 → 122).
- **App: Submittals** (`2/apps/submittals.sp`, 141 lines). A submittal: spec section, what it is, the trade submitting
  and the consultant reviewing (buttons from the made-up project), due back date; submitted, then reviewed with a
  result (approved, approved as noted, revise and resubmit, rejected). A resubmission is a new revision of the same
  number, one record each (`submittal-001-r1`), so every revision keeps its own result, shown beneath the latest. Ball
  in court: the consultant while it waits, the trade when sent back or rejected, nobody once approved. Shown by status
  and by who holds it; late ones marked; counts at the top. Kind `submittal`; 17 tests; the site suite opens it on a
  phone, submits one, sends it back, resubmits it as rev 1, reloads and finds both revisions.
- **Testing.** `node 2/sprout/tests.js` now opens every app on the worker's own scope (its words `records`,
  `records-or`, `save` and the made-up page) on SQLite in memory, through the real loop: the begin event saves the
  made-up records once, a second open saves nothing and reads back the same state (canonical text). The worker's
  app opening is one function, `openApp`, used by the tab and by `opened` (for the tests); `prepare` takes a database.
  Four tests (185 in all). The site suite's RFI test also checks the first screen holds no form or filters.
- **IDE** (slice B: `why` on a value). The open card says what its value was worked out from: each cell it reads,
  with that cell's value now ("Worked out from / samples: [[kind : …"). The check keeps each cell's value in a line
  with its memo, so a kept cell isn't described again (`2/host/worker.js` `check`, `2/editor/editor.sp` `card-of`).
- **Open questions.** `why` names the cells read, not the steps inside: following a value through its steps (and into
  library words) is the next piece. Records in a why line show as text, not "5 records". A rejected submittal is
  resubmitted as the next revision here; some offices give a rejected one a new number. Should a done punch item past
  due count as late (it's with us now)? Left as not late.
- Next revision: submittals by spec section, with the days each spent with the consultant, and a submittal's revisions as one page to send.

[All the rounds](../ROUNDS.md)
