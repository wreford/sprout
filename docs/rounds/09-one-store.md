# Round 9: one store (05DEC2026)
The re-plan's first item, decision 80 (the design, then the assistant's answers to its seven questions, then built).
- **Architecture.** 2.0 has no database of its own: its worker opens 1.0's store through `engine/store-worker.js`
  (one opener: CORE's Web Lock, its pause between uses, its private-window copy), the pump runs turns while it holds the
  store, and what the tab sends meanwhile waits in the worker (`2/host/worker.js`, `loop.js`). CORE's `records` and
  `changes` are the records and the log; the queue (`events`, `now`) moved into the engine's schema; `changes` gains
  `who` and `turn` (TRACE: who, and for a 2.0 change the turn, page and version that made it). Every change queues an
  event, CORE's too; the demonstration's first writing is one `seeded` event. CORE's demonstration moved to
  `workspace/demo.js`, written once by whichever opens first (CORE now writes it at its first open, so neither lays its
  copy over the other's changes; Reset shows once anything changed after it). The old 2.0 database's page versions are
  copied in once; its file is kept. CORE redrawing when 2.0 writes (and the other way) is next round's: a reload shows it.
- **The six apps** read and write CORE's kinds with CORE's field names (`rfis`, `meetings` and `actions`, `punch`,
  `submittals`, `changes`; the daily report stays `daily`, CORE has none), on the demonstration's 19APR2027 and the
  project CORE has in view, with a drop-down to switch (kept for CORE too); people and firms are CORE's contacts and
  organizations; their made-up samples are gone (the made-up page keeps levels, areas and the weather, 18 → 15 lines).
  Minutes write items as lines of CORE's meeting and actions as CORE's action log, from the meeting; a submittal is
  one record, its earlier revisions read from the change log; an approved change becomes CORE's Change order. Each
  tests cell uses a few of CORE's records copied in (`examples`). RFI 155 lines, minutes 151, punch 127, submittals
  160, daily 180, change orders 143.
- **Library and view (what moved or grew).** Ring 2: `numbered [n, width]` and `next-id ids` (CORE's numbering carried
  on: rfi-019, action-23, potential-change-06). Ring 3: `is-late` is CORE's rule (one list of statuses that end a
  record, beside CORE's), `in-view [records, view]` (CORE's project rule), `project-for view`, `revisions-before
  [versions, r]`. View: `pick` (a drop-down, tag pick) and `project-pick`. Host: `"rfis" save r`, `"rfis" was r`,
  `"submittals" history`, `"…" view-of`; the cell word `save` is for pages only. CORE: punch gains level, area, raised,
  due and Done; submittals rev, reviewer, submitted, reviewed, Approved as noted and Rejected; changes cause, basis,
  submitted, decided and Priced (`workspace/apps.js`).
- **Testing.** `tests.js`: the loop's tests on CORE's tables (the log refuses an update; an older 2.0 table set aside),
  the demonstration written once as one event, every app's first open reading CORE's records through the real loop;
  201 in all. Site suite: every app's phone test on CORE's records, and a new one: rfi-004 answered in CORE shows in
  2.0's RFI app, closed there shows in CORE, both open at once, the log saying which made each change.
- **IDE.** No editor change this round (the re-plan's one-store item took it); its pages now live in the one store,
  and `versions` and `read` run only inside a turn, while the store is held.
- **Open questions.** CORE's own writes now queue events that only a 2.0 page marks done (nothing listens to them yet);
  if no 2.0 page opens they wait. A 2.0 app's state holds every record of its kinds (all projects); fine at the
  demonstration's size, a query by project at a giga project's. The private-window path is CORE's and was not tried
  here with a 2.0 page. Daily reports keep a record a revision (2.0's shape) until CORE has a daily report.
- **Reflection.** Learned: sharing 1.0's store was mostly deleting 2.0 code; the hard parts were who seeds the
  demonstration and that CORE writes its whole in-memory copy on its first edit. Library next: ring 3's revisions words
  should all read the log (`latest-revisions` and `earlier-revisions` serve only the daily report now), and a money word
  (`dollars`) when QUOTE needs it. Editor: unchanged; still painful that a page's own made-up test data has to be copied
  in. Awkward in Sprout: a word with two inputs on a text must not be marked `now`, or `"rfis" save r` sends r to the
  result; a record missing a field fails on `r answer`, so the host fills CORE's fields. Almost copied: the project
  rule into each app and CORE's demonstration seed into the worker; both are now one place. 1.0 still does better:
  links shown both ways, the record drawer, every list live as other tabs change it, and RFIs' cost and schedule
  impact.
- Next revision: CORE and 2.0 redraw on each other's writes (the store's channel), then the schedule (re-plan item 2).

[All the rounds](../ROUNDS.md)
