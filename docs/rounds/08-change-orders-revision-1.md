# Round 8: Change orders, revision 1 (05DEC2026)
- **Architecture (what moved; the assistant's answers to round 7's questions).** Ring 1 has `number` on texts (`"-4.5"
  number` gives -4.5: digits, a minus sign first, one decimal point; anything else gives `none`; `2/sprout/lib.sp`); the
  daily report's head count sums and change orders' prices use it. The view's `text-box` takes kind "signed": the plain
  keyboard, as iPhone's decimal and numeric pads have no minus key and no `inputmode` is sure to (`2/host/tab.js`,
  `view.sp`); the daily report's high and low and change orders' cost and days use it. The daily report leaves a trade
  off until it arrives (an Arrived row of the trades not yet on the report), and a correction asks for a short reason,
  kept on the new version and shown beside the earlier ones (`2/apps/daily.sp`, 166 → 177 lines, 15 tests).
- **App: Change orders** (`2/apps/change-orders.sp`, 140 lines, kind `change`). A potential change (what, cause: owner
  request, design change, site condition or RFI; an RFI cause names it, picked from the RFIs' records, typed when there
  are none) is priced (cost in dollars, less than 0 for a credit; schedule days; the basis), submitted, then approved or
  rejected; an approved one takes the next change order number (CO-001). Totals at the top in dollars, Canadian format
  ($4,850.00 approved, -$11,189.50 pending, rejected); filter by status; pending first. The record keeps its fields
  plainly (cost and days numbers, `none` until priced) for SCOPE and QUOTE to read (decision 71). 14 tests; the site
  suite raises one from rfi-003 on a phone, prices it as a credit, submits, approves, reloads and finds CO-002 and the total.
- **IDE** (slice C: changes read as sentences; `2/host/changes.js`, `worker.js`, `2/editor/editor.sp`). History says
  under each version what changed from the one before, in plain words: "start count changed from 0 to 5", "start gained
  top", "the cell update changed", "a cell close was added" (the first four, then "and 3 more"). It reads the text only,
  so a version that doesn't load still compares; a cell written as fields is compared field by field, code is said to
  have changed rather than quoted. My pick, from building change orders across several cells: an edit not yet saved says
  the same above the cells ("Not saved yet: title changed from …"), not only "(changed)", through the host's text word
  `changes-to`; about 0.4 ms on RFI's page, so a keystroke stays where it was. A test in `tests.js`, three in the editor's
  page, two in the site suite.
- **Open questions.** A rejected change can't be revised and resubmitted yet (a new revision, as submittals do, or a new
  potential change?). Money is formatted by the app's own `dollars`; it moves to ring 2 when QUOTE needs it. The
  change orders total adds credits into pending and approved (a net figure); some owners want additions and credits
  apart. A renamed cell reads as one taken out and one added. "signed" not tried on a real phone.
- Next revision: a change's history (who priced, submitted and decided it, from the records' TRACE) and the change orders log as one page to send.

[All the rounds](../ROUNDS.md)
