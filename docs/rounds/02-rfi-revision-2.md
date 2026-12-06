# Round 2: RFI, revision 2 (05DEC2026)
- **App: RFI** (`2/apps/rfi.sp`). Each RFI now says who has to act next (the ball in court: with the consultant
  it was sent to, or with us to send or close it; nobody once closed) and an open one how many days it has been open.
  Picked because on a big log the first question is who's holding each one and for how long. Dates are counted by a
  day number in the app (`day-number`, leap years right); 5 more tests (18).
- **Editor.** Tried the carried-forward item: the check gave an unchanged cell the very same cell, with a stamp, and
  kept-cards compared only the stamp. Measured the same way as round 1 (207 cards, 21 keystrokes, three runs each, the
  two versions alternated): keystroke medians 65, 66, 76 ms before and 67, 65, 79 after; the Sprout run 12–14 ms in
  both; in Node, kept-cards went from about 4.5 to 3.9 ms. Not worth its lines, so it isn't kept. Timing each part
  showed where a keystroke goes: the check about 5 ms, the editor's update about 8, and the turn's commit to SQLite
  (OPFS) 20–30 ms, more than half (begin, the event marked done, the turn row, commit; journal modes persist and
  truncate didn't help). Nothing in the editor's files changed.
- **Open questions.** Should a keystroke in the editor be a turn written to SQLite, or should editing turns commit
  together (or the event and its turn in one transaction)? That's the loop's rule (EVENT-LOOP.md), so it's the
  owner's. `none` showing as `none`: not clearly best (show's text is what = and the stored records use), so left.
  Days open counts calendar days; working days need the one calendar.
- Next revision: search and filter the log by status and by who holds it.

[All the rounds](../ROUNDS.md)
