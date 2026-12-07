# Round 26: the time machine, for every app at once (06DEC2026)
The owner: build some cool shit; the queue's item 4 (undo and as-of from the change log). Decision 94.
- **What it does.** A time bar under every 2.0 app, drawn by the host (view word `time-bar`, its events framed as the
  host's), with no line in any app. Undo: the last change you made (the newest turn whose changes name you) taken
  back as a turn of its own that keeps each record's version before it again; the log only grows, the undo's event
  holds the turn it undid, an undo is undone the same way, and it is refused, saying why, when someone changed the
  record since. The receipt after a change ("Saved at 18:20: punch-05 done by Rui Costa", Undo beside it), as RFI's
  parity list asked. As of a date: a slider and a date box; the loop's `records` and `history` read each record's last
  version up to the log's place for that date (by the log's number: the place is just before the first change logged
  after the date), the app's today is that day, the app is tinted and the band says "As of 01MAR2027 — looking back",
  Now comes back in one tap, and a save says why it wasn't kept and what to do. What changed since you last looked (the
  log's end when the app last opened in this browser) or since a date: one sentence a record of the app's kinds in the
  project in view, ring 3's new `change-said` ("rfi-012 closed by Marc Tremblay", "Gravel pad: 2 more working days").
- **The demonstration's past.** `workspace/demo.js` `past`: CORE's seed (CORE's and 2.0's alike) now logs each
  record's earlier versions, dated 09:00 in the demonstration's 2027 calendar (RFIs open, answered by whom they were
  sent to, closed; activities planned 15FEB2027 then progressing, the gravel pad slipping two working days; closed
  punch items open first), the last of each the record as seeded, meta last. This also settles round 13's question
  (a seeded record's first version is now dated in the demonstration, not when this browser seeded it).
- **Shared, not copied.** Host (`2/host/worker.js`): the time machine, an `undo` route and effect, `who` from CORE's
  name (it was always `unknown`), `records-or` keeps nothing while looking back. Loop (`2/host/loop.js`): `cut`,
  `place`, the as-of read, `restore` (an undo's door), two partial indexes on `changes` (by turn; by who). View: `time-bar`;
  tab: a `slider` view tag. Ring 3: `change-said`. Store (`engine/store-worker.js`, `store.js`): the seed takes `past`.
  About 320 lines added, 35 changed or removed (tests and docs included); nothing became obsolete.
- **Numbers** (Chromium, software, this machine; not a phone): the RFI app looked back to a date and redrawn in 35 to
  40 ms in the worker (45 to 53 ms tap to view), Now 46 ms, the time bar opened with its sentences 79 ms. The lab's at
  100,000 changes stand: a record as of a date 0.1 ms, a project's open RFIs 28 ms.
- **Tests.** `node 2/sprout/tests.js`: as of four dates equals the log replayed (RFIs, punch, activities); records as
  they were (rfi-012 Open, Answered, Closed; the pad's finish 09APR then 13APR2027); undo through the real loop (Done,
  undone with the turn named, the undo undone; three changes added, none before them edited); looking back keeps
  nothing and says why; every app as of 01MAR2027 (its today that day, the band drawn); sentences since 01APR2027,
  the project in view only; `change-said`'s example. Site suite, a phone (390×844): the punch list's receipt and Undo,
  as of 01MAR2027 (tinted, marked, the item added today absent, a change refused with why, the bar in thumb reach, no
  sideways scroll), Now, and what changed since 01APR2027.
- **Open questions.** While looking back an app's buttons still show (a save is refused with why); greying them needs a
  view-wide read-only mark each app's controls honour, or the tab disabling controls inside a past view: which? PULSE
  marks a thread seen when opened, a save, so opening a thread while looking back is refused. A browser seeded before
  today has no past (versioned demo data). People's changes keep the device's clock (06DEC2026) beside a 2027
  demonstration; the receipt shows only the time. Undo reaches your last change in any app, not only the one open.
- **Reflection.** Learned: as-of costs nothing per app once records are read through one word; the log's number, not
  its clock, is what makes the past well defined. Library next: ring 3's `change-said` could take labels and CORE's
  form order (as `changed-fields`). Editor: unchanged; its History could use `change-said` for records. Awkward in
  Sprout: none new; a slider had to be a raw view cell until a view word earns it. Almost copied: sentences for
  records in JavaScript; they are Sprout, beside `changed-fields`. 1.0 still does better: its assistant's Undo names
  the proposal it undoes; 2.0's names the turn.
- Next: grey the controls while looking back (one view mark), PATH's forecast compared now against then, and the
  editor's History in record sentences.
