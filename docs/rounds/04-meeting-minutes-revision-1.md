# Round 4: Meeting minutes, revision 1 (05DEC2026)
- **Library (what moved).** RFI's date words went to ring 2 as words on texts (`2/sprout/ext.sp`): `"2026-12-05"
  ddmmmyyyy` gives 05DEC2026, `day-number`, `"2026-12-03" days-to "2027-01-08"` gives 36, `digits`, and `"rfi" numbered
  5` gives rfi-005; plain words on texts, not a date kind, as dates are already kept as texts that sort (the simplest).
  To ring 3 (`batteries.sp`): `is-late [record, today]` and `made-up` (us, the four consultants, six people at them).
  To the view words (`2/host/view.sp`): `due-chip [date, late]` and `late-chip late`. RFI now uses all of them (its
  consultants are `made-up consultants`); its own date, late and id code is gone (`2/apps/rfi.sp` 175 → 156 lines,
  22 tests; the three date checks are now notes' examples). Each word has a note ending in an example (6 more: 48 in all).
- **App: Meeting minutes** (`2/apps/minutes.sp`). Two made-up weekly meetings; the latest is shown, any can be picked,
  and a new one made (title, date). Attendees are pressed on or off from the made-up people (name, company). Items
  discussed and action items (what, who from the attendees, due) are added; an action can be marked done; an open
  action past due is marked late, with counts of open and late at the top. Three record kinds: `meeting`,
  `minute-item`, `action` (kept its own kind for the Action items app, #12). One column on a phone; 15 tests; the site
  suite opens it from the list on a phone, adds an item, reloads and finds it saved. Linked from `2/apps/index.html`.
- **IDE** (slice B: the profiler on every cell). Each cell that runs says how long its own code took, as a quiet chip
  "3 ms" when it's 1 ms or more: the check gives the time from one of the page's steps to the next to the cell that step
  is written in, library words included (`2/host/worker.js` `check`, `2/editor/editor.sp` `card-of`). A kept cell keeps
  its last time. Picked as the next undone piece of slice B; building minutes showed nothing missing in the editor.
- **Open questions.** `made-up` (demonstration data) sits in ring 3 so every app can share it: a library is an odd home
  for data; a shared made-up project page, or `company` and `person` records (Contacts, #28), may be better. The
  first-open step (`kept-or`: read a kind's records, or save the made-up ones) can't move into a ring, as `save` and
  `records` are the host's; it could become a host word. A text that only shows (05DEC2026) is written bare after
  "gives" in a note's example, as the suite compares shown values.
- Next revision: an action item's history and who changed it, and the meeting's minutes as one page to read or send.

[All the rounds](../ROUNDS.md)
