# Round 13: RFI, revision 4 (06DEC2026)
Pass 4's RFI, against re-plan item 3 (1.0 parity is the bar). 1.0's RFI (workspace/apps.js, docs/spec/core.md 2.4 to
2.6 and the RFI section) set against 2.0's `2/apps/rfi.sp`:
- **Done this round.** The record on its own (CORE's drawer): tapping an RFI's number opens it full screen with All
  RFIs to go back; its next step first (send, answer, close), then every field changed in place (subject, question,
  discipline, answer needed by, cost impact Yes/No/TBD, schedule impact in days, expected to clear, ball in court;
  the subject can't be emptied, the days must be a whole number). Links both ways (Links to: its from and links, each
  with title and status, an RFI a button that opens it; Linked from: every record of CORE's kinds that names it, worked
  out, never stored); Link to an id (refuses an unknown id, itself and one linked already); Take off. History from the
  change log, newest first, in sentences (Status: Draft → Open, Linked to risk-02), 1.0's and 2.0's changes alike.
  Cost and schedule impact as chips on each RFI in the list; the Average age tile (as "4 open, on average 5 days
  open"); the Late tile as a Late status filter; search also finds discipline and who raised it.
- **Better than 1.0, for a phone.** One RFI fills the screen instead of a drawer over the list; its next step is the
  first thing under its title; a history sentence says what a link change was (Linked to …, Link to … taken off)
  rather than the whole links field before and after.
- **Not yet (1.0 does it).** An address that opens one RFI (`#/rfi/rfi-002`; needs the shell and the tab); the board,
  calendar and Columns views and Export CSV; New as a form with every column; Delete with Undo; the schedule's
  activities it bears on and what it holds up; the forecast box (FMC's cost of not acting) and hours and cost to clear
  it; Why this exists (the procedure chain); an RFI: line in minutes making one; the Anyone filter (search covers
  names); CORE's TRACE receipt and Undo after a change; long text boxes for the question and answer.
- **Shared, not copied (library rings and view words).** Ring 2: `small` (moved from the RFI page's `small-letters`)
  and `capitalized`, with `letters`. Ring 3: `record-kinds`, `link-ids`, `links-to`, `linked-from`, `changed-fields`,
  `history-of`. View: `said` (a text box's text or a choice's is: one update case takes either, round 11's awkwardness),
  `field-edit`, `record-line`, `links-both-ways`, `history-view`. Host (`2/host/loop.js`, not worker.js, which another
  agent has): `"rfis" history` gives each version `logged` (date and time) and `logged-by`. RFI 155 → 250 lines.
- **Editor (dogfood).** The `take-off` cell (a note and the cell, 238 keys) was typed into the editor at phone size
  (390×844, touch) after `add-link`, Done, Save (version 3); the source read back from SQLite was the file, character for
  character (with the blank line the cut left); one line changed after (below). 3.3 s for 238 keys typed 5 ms apart, so no key waited. Painful:
  an app's page can't be opened in the editor until the app has run in that browser (the editor lists only pages kept),
  and a page with a cell missing doesn't run as an app at all, so the cut file had to be seeded after a whole one; getting
  the page out still took SQL from the console. No editor change this round: 2/editor/, tab.js and worker.js were
  another agent's (drafts and live refresh); the IDE slice is left to it.
- **Found by the site suite.** A new RFI raised in the app lacked cost, days and links (CORE's records come with every
  field, "" where empty, but one made in the turn doesn't), so drawing its impact chips stopped the turn and the RFI
  wasn't raised. A new RFI now starts with cost TBD, 0 days and no links, and a tests step draws one just raised.
- **Tests.** `node 2/sprout/tests.js`: all 213 pass (RFI's tests cell 38 steps: links both ways, history sentences,
  set in place with its refusals, link and take off, Late, the panel's draw; six new library examples). Site suite:
  a new 2.0 test on a phone: rfi-002 opened on its own shows links to requirement-201 and from
  design-package-structural-01, its schedule impact changed to 4 and risk-02 linked, after a reload both kept and the
  history says Schedule impact (days): 2 → 4 and Linked to risk-02.
- **Open questions.** `record-kinds` copies CORE's list of kinds into ring 3 (one list in two places, like is-late's
  `ends`): a host word (`"rfi-002" linked-from`, one SQL query, or `kinds`) would make it one, once worker.js is free.
  The first version of a seeded record is dated when this browser seeded the demonstration (06DEC2026), not in the
  demonstration's April 2027: say "in the demonstration" instead? A version from the history saved back would keep
  `logged`; none does now. Fields' sentences come in the order of the fields' names, not CORE's form order.
- **Reflection.** Learned: CORE's drawer is most of an app's parity, and nearly all of it is shared: links both ways
  and history are words over records, so every 2.0 app can now open a record on its own for a few lines. Library next:
  ring 3's working calendar (still), and a host word for links across kinds. Editor: unchanged by me; still painful
  that apps' pages aren't in its list and a page can't go out as a file. Awkward in Sprout: a note's example can't
  hold `{`, a note takes one example only, and `fields` sorts by name, so sentences can't follow CORE's form order
  without a labels list in order. Almost copied: the drawer's field rows into the RFI page (now `field-edit`) and the
  search's capitals (now ring 2's `small`). 1.0 still does better: the schedule and FMC in the record (what it holds
  up, what waiting costs), an address to one record, board and calendar views, Undo.
- Next revision: an address that opens one record (`?id=rfi-002` in the shell) and the schedule in the record (the
  activities an RFI holds up, through the schedule's host words), with Undo after a change.

[All the rounds](../ROUNDS.md)
