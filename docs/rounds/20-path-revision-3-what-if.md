# Round 20: PATH, revision 3: WHAT-IF (06DEC2026)
The owner: build some cool shit; WHAT-IF in PATH (idea 6, scenarios as forks; decision 65's Hedge). Decision 88.
- **App: WHAT-IF** (`2/apps/path.sp`). Try a what-if makes a named fork; on it a person changes an activity's working
  days, moves a start (length kept), puts more crews on a crew (its activities not done take their days divided,
  rounded up: no crew levelling yet), adds a risk (activity, likelihood 1 to 5, days and cost if it happens), or holds
  an open item longer (working days). Beside the real schedule: finish, P50 and P80, cost P50 and P80, what became
  critical or stopped being, both sets of bars over one span (the what-if's under the real, edged), and the difference
  in a sentence ("10 more working days on Operate and service the site offices … move the finish 2 weeks later and the
  P80 24 days later; the cost P80 goes up $313,400"). Each change can be taken back; several what-ifs kept by name;
  Apply and Discard docked in thumb reach. Apply (a person, with a why): the changed activities, new risks and held
  items saved through the app's own saves in one turn (one transaction), plus a decision record (CORE's `decisions`:
  what, by, on, why, links). Discard drops it. Nothing on a fork is saved before Apply.
- **The fork** is not the lab's store copy: PATH already holds its records as values that can't change, so a fork is a
  series of changes applied to them (`forked`), no copy. Both sides run 2,000 runs in the slices PATH's refining draws
  (draws 7, 8, 9, 10), so they meet the same dice; the real side's runs are kept until the real schedule changes. A
  real change (by hand, live from CORE, a project switch) works every kept what-if out again.
- **Moved / shared**: the view word `dock` (controls in thumb reach), PULSE's composer now uses it (its one-off class
  gone); `with-days` (an activity at a new length) shared by the by-hand change and the fork; `rows-of` takes a span so
  two schedules draw on one scale (`span-of`); `field-edit` for the form's labelled boxes.
- **Host** (small, local): the loop logs the person using the app as who (it logged "unknown" for every 2.0 change);
  `worker.js` gives tests.js `sent` (a person's event through the real loop) and `opened` takes who.
- **Numbers** (Chromium here, software only, not a phone): adding a change to a what-if answered in 89 to 149 ms in the
  worker (two schedules and 2 × 2,000 runs); CORE's site offices settle at 10,000 runs in about 5 s as before.
- **Tests.** `node 2/sprout/tests.js`: all 327 pass; PATH's tests cell grew 8 steps (a fork leaves the real activities
  and plan alone; the sentence; Apply equals the same change by hand; crews, an open item held and a risk on one fork;
  a start moved; take back, discard, rename; each new message: working days, crews, a risk, no why, a name taken). A new
  real-loop test: a fork (working days, a risk, a second crew) leaves every record and the change log untouched until
  Apply; Apply is one turn, every change by its person, kinds activities, decisions and risks, the decision's why and by,
  the turn's event the apply; the activity saved equals the one saved by the same change by hand. Site suite: a phone
  test tries a what-if on a critical activity (10 more working days), reads the sentence and both finishes, checks the
  what-if bars, the docked Apply and no sideways scroll; reloads (the finish unchanged: nothing reached the store); tries
  again, applies with a why, and finds the fork's finish kept after a reload. Site suite: all passed but the expected
  source/files.json line (420 ok; PULSE's tests on the shared dock too).
- **IDE.** None this round: the owner's spec named WHAT-IF only, and another agent has the engines; no part was typed
  in the editor (not dogfooded).
- **Removed**: PULSE's `composer` class (now `dock`), the copy of a new length in `change-days`, `rows-of`'s own span.
  About 220 lines added, 30 removed (of the added, about 25 are the tests cell's long lines).
- **Open questions.** Should what-ifs outlive a reload (kept as their own records, proposals, as drafts are), or does
  "nothing reaches the store" rule that out? Should a second crew mean levelling (two crane lifts at once) rather than
  faster work, once the schedule levels crews? Apply saves a held item from the records read at begin: should it read
  them again in its own turn (the loop's safety rule would then catch a change made meanwhile)?
- **Reflection.** Learned: immutable cells make a fork free; the lab's store copy is the right tool only when a what-if
  must ask SQL questions. Library next: ring 3's crews (levelling) so a second crane means what a site means by it.
  Editor: unchanged by me. Awkward in Sprout: a multi-line group in round brackets doesn't take steps on its own lines
  (`apply` had to be split into `applied`); `with [name, value]` was the way to set a field a record may lack. Almost
  copied: the new length in two places (now `with-days`) and PULSE's sticky composer (now `dock`). 1.0 still does
  better: its what-if on a proposal's card runs the procedures in force and says when a change moves the inputs but not
  the result.
- Next revision: what-ifs kept as proposals that outlive a reload, bars zoomed to the weeks a what-if changes, and crew
  levelling so a second crane means two lifts at once.

[All the rounds](../ROUNDS.md)
