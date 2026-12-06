# Fifty rounds: TaskIAP 2.0, one app at a time

The owner, 05DEC2026: make good choices and continue: an editor improvement, a Sprout 2.0 improvement, a library
improvement, an architecture improvement, testing, a CORE improvement, and an app; repeat 49 more times (50 apps).
Every choice below is the assistant's unless marked; each round is published only after the full suite passes. The
owner can stop or redirect at any round.

## The re-plan after round 8 (05DEC2026)
The owner, looking at taskiap.com (1.0): we are so far behind. 1.0 has about 52 workspace apps, Xtrůd, PULSE, the
schedule with FMC and Monte Carlo, forecast, GIS, the SQL console, import and the assistant; 2.0 had six list apps. The
owner agreed to the assistant's re-plan, adding: quality over quantity.
1. One store: 2.0 apps read and write 1.0's record kinds in 1.0's SQLite store (one of everything), so 2.0 starts with
   1.0's whole demonstration project and both show the same project while 2.0 catches up.
2. The core first: the schedule, FMC and Monte Carlo come into 2.0 next (host words over 1.0's engine first, Sprout
   where fast enough), then forecast, then the model; simple lists later.
3. 1.0 parity is the bar: an app's first revision in 2.0 does at least what 1.0's does (docs/spec/ lists it), ported,
   not reinvented, and better where it can be.
4. 1.0's apps first, then the new ones (SCOPE, QUOTE and the rest of the fifty).
5. One app at a time (quality over quantity): the assistant had proposed three apps a round in parallel; dropped for
   the owner's quality first. A round takes as long as the app needs to reach parity, not 25 minutes.

## The aim for every round
The owner, after round 9's design: keep going; simple architecture, improved language, improved everything from 1.0. And (06DEC2026): no cruft. Each round deletes what it made obsolete and says how many lines it removed.

## Error messages
The owner, 06DEC2026: we need the best error messages ever. Every error a person can see says what went wrong, where
(the writer's line, the code shown and the spot marked), why, the values involved in short, and a fix, in plain words
for a person on site and for a language model (the assistant's standard, after Elm and Rust); a test holds every
message to it.

## UI inspiration
The owner, 06DEC2026: Trello, Basecamp, Slack and TikTok have decent UI; take inspiration from them. The assistant's
reading, as shared view words: Trello's boards and a card's back; Basecamp's calm words and one project home of tiles;
Slack's threads, quick switcher, mentions and reactions; TikTok's one thing at a time on a phone with controls in
thumb reach. Not their engagement tricks: lists end, nothing is endless, nobody is ranked.
Then (the owner): Jupyter-style notebooks, Excel and Outlook too, in certain ways. The assistant's reading: Jupyter's
notebook for reports (prose with live cells that recalculate); Excel's grid (edit in place, sort and filter by a
column, fill down, paste from a spreadsheet, numbers right-aligned, keyboard first, a formula is a Sprout cell);
Outlook's triage, follow-up flags, calendar and email in and out for records (an RFI or a transmittal by email).

## Paths in the editor
The owner, 06DEC2026: no dots in Sprout (x y z, not x.y.z), so this is where syntax highlighting and editor hints come
in: x y z is shown as one path. The assistant's reading for the next IDE round: where the compiler knows a run of
steps are field reads (a record of a known kind, a cell with those fields), the editor draws them as one unit (a faint
shared underline, display only: nothing is added to the source or copied with it); the left side of `:` and `:=` is
drawn as the target; tapping a path shows each step (rfi → status, a field of rfis); a step that falls through to a name
lookup on a record with no such field is flagged with a did-you-mean.

## The queue: big improvements not to forget (06DEC2026)
The owner: don't forget these huge improvement opportunities. In order (the assistant's order, agreed):
1. Genes, found by duck typing (building).
2. The held-brackets trial: `[ ]! = ( )`, `~( ) = [ ]`, one memo rule with versions, effects at most once a turn (built on trial, round 20; the owner judges it).
3. Queries instead of loading everything: indexes on the fields that matter (project, status, due, who has the ball);
   the cell words over stored records (keep, sort-by, count-by, sum-by, group, find, index-by, unique, totals by tag)
   with SQL copies held to the Sprout by tests; PULSE's reports as one query each. (Was 4. The lab, 06DEC2026: at
   10,000 RFIs reading the kind into cells takes 122 ms in Chromium before any work, an indexed question 1 to 7 ms;
   it needs nothing from our build. Ring 1's sum-by goes over the items once a key: make it one pass.)
4. Undo and as-of from the change log, for every app at once. (Was 9. The lab: a few queries over the log and its
   index as they are, 0.1 ms for a record as of a date, 28 ms for a project's open RFIs over 100,000 changes, undo a
   new change in 2 to 3 ms; order by the log's number, never the device's clock.)
5. Our own SQLite build as the store's (its C functions measured 17 to 22 times the official build's on the owner's
   iPhone; it reads the same files both ways).
6. Derived data kept by SQLite itself (triggers, allowed for derived tables): links both ways, totals by tag, the
   latest revision, a record's history.
7. C functions for the small hot things: working days (192 times JavaScript's speed), late, who has the ball,
   DDMMMYYYY, the schedule's forward pass.
8. Values as fixed bytes, read in place in SQLite's memory by compiled Sprout (direct memory access, measured 3.3 times
   a copy), genes giving each shape fixed positions. (The lab: 234 bytes an RFI against 1,185 as cells, late counted
   over 100,000 in 0.28 ms; kept here, as 3 leaves it whole-kind arithmetic.)
9. Timed events (the events table's due column): follow-ups, reminders, the submittal review clock, PULSE's check-in,
   overnight what-ifs.
10. Waits that last weeks (the waits table): approval chains for change orders and submittals.
11. Search through the store's full-text index.
12. A page or a project out as one SQLite file, and back in.
13. Turns replayed exactly, and timed, so the response budget is a query.
14. Sync through SQLite's sessions (keep it in our build) for docs/SYNC.md's server.
Each is measured on the owner's phone before and after. The lab's verdicts (2/experiments/lab/, 06DEC2026) moved
queries and undo ahead of our SQLite build, which neither needs; ideas 1, 6 and 8 were tried there too (decision 87).

## The context menu: senders, implementors and more (06DEC2026)
The owner: yes to Smalltalk's senders and implementors; override the right click and the long press for it, and let
that override be turned off in settings. The assistant's reading: right click on a desk, long press on a phone, on any
word, value or thing on screen, in the editor and in apps in edit mode, opens TaskIAP's menu: where it's defined
(which gene, ring or page), everything that uses it across the project, what it was worked out from (why), inspect,
and copy. Xtrůd in 1.0 already replaces the browser's menu this way; the same pattern is reused. A setting (a field of
the person's settings record, like font size) turns the override off and gives back the browser's own menu. In the
blocks view, where a long press already picks a block up, the menu comes from the block's grip instead.

## Questions every round asks itself
The owner: ask yourself questions each run. Every round's entry ends with a Reflection answering: What did I learn?
Which library should we update next, and with what? Is the editor better now, and what was still painful? What was
awkward or surprising in Sprout? What did I almost copy instead of share? What does 1.0 still do better here?

## How a round works
The owner: shorter rounds; each app has 10 revisions, but not all at once: go through each app ten times, growing the
architecture as we go. So ten passes over the fifty apps (pass 1 is every app's revision 1, in the order below, then
pass 2, and so on). RFI had revisions 1 to 3 before this was said; it waits for pass 4.
1. One agent does a round in the main checkout in about 25 minutes: the next app's revision, plus one other part in
   rotation (the editor, Sprout 2.0, the library, the architecture, testing, CORE).
2. Growing the architecture comes first in every round (the assistant's rule, from the owner's): when the app needs
   something an earlier app already has, it is moved into the shared place (a library ring, the host's words, the view
   words, a shell or a record kind) and both apps use it; never copied. When two apps would each write the same thing,
   the second one moves it. Each round says what it moved.
3. The IDE grows every round too (the owner: update the IDE as we go, each round). Every round also makes one
   improvement to the Sprout editor (2/editor/), working through its slices: B (`why` on any value, the profiler on
   every cell, any cell of records as a grid), C (history from SQLite, changes read as sentences), D (holes the
   assistant fills), and whatever building the round's app showed was missing or slow in the editor.
4. Small pieces, KISS; at any choice that isn't clearly best the agent picks the simplest safe option and records the
   question here, marked as the assistant's.
5. The assistant checks it, runs `node 2/sprout/tests.js` and the site suite, commits and publishes, then starts the
   next round. Each round adds its entry below, ending with the next revision of that app in one line.

## Where 2.0 apps live
`2/apps/<name>.sp`: a Sprout page (title, kind, requires, start, update, draw), run by the 2.0 host, its records
CORE's, in the one SQLite store, through the loop, with the demonstration disclaimer and the copyright line. Synthetic data only.

## The fifty apps (the assistant's order: the daily paperwork first, then the money, then the rest)
1. RFI
2. Meeting minutes
3. Punch list
4. Submittals
5. Daily site report
6. Change orders
7. SCOPE
8. QUOTE
9. PATH (the schedule)
10. Risk register
11. Issues log
12. Action items
13. Drawing register
14. Transmittals
15. Inspection and test plans
16. Non-conformance reports
17. Safety observations
18. Incident reports
19. Toolbox talks
20. Permits to work
21. Deliveries and laydown
22. Crane and equipment bookings
23. Timesheets
24. Quantities installed
25. Commitments and cost
26. Progress billing
27. Holdback (Ontario's Construction Act)
28. Contacts and companies
29. Tender packages
30. Bid comparison
31. Contracts register
32. Insurance and bonds
33. Weather log
34. Concrete pours
35. Material testing
36. Warranties
37. Operations and maintenance handover
38. Commissioning
39. Deficiencies at substantial completion
40. Lessons learned
41. Decisions register
42. Stakeholder register
43. Funding releases
44. Earned value
45. Cash flow forecast
46. Crews and resources
47. Site photos
48. Document control
49. Environmental monitoring
50. Project dashboard

## How an app is made
1. Write `2/apps/<name>.sp`, one Sprout page: `title`, `kind : "app"`, `requires`, `start` (the state), `update`
   (`[state event | event on match [...]]`, giving the next state), `draw` (`[s | ...]`, giving views from
   `2/host/view.sp`: column, row, box, heading, para, label, chip, button, text-box) and `tests`.
2. Records are CORE's, in CORE's kinds and field names, in the one store (decision 80): `"rfis" records` reads a kind
   (every field CORE lists for it, "" where empty), `"rfis" save r` keeps one (an effect, carried out when the turn
   commits; the change log keeps every version, with who), `"submittals" history` gives every version from the log. The
   host's first event is `[on : "begin", today : "2027-04-19", project : …, who : …]` (the demonstration's today, the
   project CORE has in view, who is using it); the app reads its records there and `e project view-of` for the project
   in view, shows `in-view [records, s view]` (ring 3: CORE's rule) with `project-pick (s view)` to switch, and gives a new
   record `project-for (s view)` and the id `"rfi" next-id (ids)` (CORE's numbering carried on). People and firms are
   CORE's `contacts` and `orgs`. Only what CORE lacks is made up: `2/apps/made-up.sp` (levels, areas, the weather) and a
   kind of 2.0's own seeded once with `"daily" records-or samples`. A tests cell uses a few of CORE's records copied in
   as `examples`.
3. A number typed into a box is kept as the text typed and read with ring 1's `number` (`"-4.5" number` gives -4.5; not
   a number gives `none`); the box's kind is "number" for a count, "signed" for one that may be less than 0.
   Dates are kept as 2026-12-05 (they sort as text) and shown DDMMMYYYY; late is marked with a chip of class "late",
   never green. The shared words: ring 2's `ddmmmyyyy`, `day-number`, `days-to`, `numbered` (ids like rfi-005) on
   texts, and `weekday` (Saturday); ring 3's `is-late [record, today]` (CORE's rule), `revisions-before [versions, r]` (a
   record's earlier revisions from the log), `latest-revisions records` and `earlier-revisions
   [records, r]` (a record kept as revisions of one number: rev 0, 1, 2) and `held [records, r]` (a changed record in its place, or a new one at
   the end); the view's `due-chip [date, late]`, `late-chip late`, `counts [title, open, late, today]` (the top line)
   and `choices [name, options, chosen, on]` (a filter's row of buttons), a record on its own (CORE's drawer, round
   13): ring 2's `small` and `capitalized`, ring 3's `record-kinds`, `link-ids r`, `links-to [records, r]`, `linked-from
   [records, id]`, `changed-fields [before, after, labels]` and `history-of [versions, labels]` (the host's history now
   gives each version `logged` and `logged-by`), the view's `said event` (a text box's text or a choice's is),
   `field-edit [label, value, on, kind]`, `record-line [r, on]`, `links-both-ways [to, from, opens, off]` and
   `history-view entries`, `record-view [r, labels, today, all]` (a record shown one way, labels from the host's `"rfis" field-labels`), `swipe` and `thumbs` (TODAY's card and its buttons), `commands` and `act` (another app's actions, found from its page and done with its own events), `folds [open, form, set, filters]` (the form
   behind Add, the filters behind Filter, with ring 3's `filters-set [state, start, names]` for its count; the state
   keeps `open`, the update `"open", state .. [open : event is]`) and `ball-chip who` (who has to act next). Use these;
   add to them rather than write your own.
4. Tests: every step of the `tests` cell must give true; `node 2/sprout/tests.js` runs it on both engines for every
   file in `2/apps/`. Test the update by sending it events (`(update [start .. [rfis : examples], [on : "close", id :
   "rfi-003"]]) rfis 2 status = "Closed"`). Add one site-suite test (`parametricIDE/test.cjs`, beside the RFI one): on a
   phone, open the app from the list, do its main action, reload, find it saved.
5. Add a line to `2/apps/index.html`. The shell `2/apps/app.html?name=<name>` runs it, with the demonstration notice
   and the copyright line.

## Reflection on rounds 1 to 8 (the assistant's, 05DEC2026)
- **What I learned.** Sprout is not the slow part of a keystroke any more: the check is about 5 ms and the update
  about 8; the commit to SQLite on OPFS is about 28. Real phones keep old databases, so the shape of the tables needs a
  number (round 3, the owner's iPhone). Sharing came naturally once a second app needed something (dates, late,
  revisions, folds, the made-up project). Tests that wait on a screen are fragile: two flaky ones came from reading a
  half-drawn page. And I let 2.0 grow its own store beside 1.0's, which breaks one of everything; it should have been
  caught in round 1 (round 9 fixes it).
- **Which library next.** Ring 3's working calendar, ported from 1.0's engine (one calendar): days open, late and due
  dates should count working days, and the schedule and FMC (next) need it. Then ring 2's money (Canadian dollars,
  additions and credits), which change orders wrote for itself and QUOTE will need.
- **Is the editor better.** Yes: errors at the writer's line with fixes, every step's value, completion with examples,
  each cell's time, records as a grid, what a value came from, history and changes in sentences; a keystroke on 200
  lines went from 95 to 122 ms to 57 to 66. But no app was written in the editor: the agents edited files. Until apps
  are built in it, the editor isn't proven. From round 10, a part of each app is written in the editor.
- **What was awkward in Sprout.** `and` and `or` need brackets on their right side; text boxes give texts, so numbers
  need `number`; `none` shows as `[#none : true]`; a cell's history needs records only ever added, which 1.0 stores
  differently.
- **What I almost copied.** The made-up project, the first open, dates and late chips: each was moved on the second
  use, as the rule says, but only because the rule was written down.
- **What 1.0 still does better.** Nearly everything about the project: a whole demonstration project with linked
  records, TRACE on every change, search, dashboards, the schedule and FMC, the model, PULSE.

## Rounds

### Round 1: RFI (05DEC2026)
The first of RFI's ten revisions (the owner, mid-round: shorter rounds, ten revisions an app).
- **Editor.** A keystroke draws again only the cards that changed: the editor keeps each card's view in its state with
  what it was drawn from (`kept-cards`, `2/editor/editor.sp`); the worker sends a view it already sent at the same
  place as `{ same: 1 }` and the tab keeps those elements (`2/host/worker.js`, `2/host/tab.js`); a pulse restarts
  without forcing a layout (`tab.css`). Found on the way: a turn paused part way drew and said idle, so a test (and the
  measure) could read a half-done screen; the worker now says it's busy and the tab waits. The 200-line notebook of
  `2/perf-real.js` (207 cards), key to the last view patched, software Chromium, three runs of 21 keystrokes each,
  both with that fix: medians 95–122 ms before, 80–93 ms after. The Sprout draw went from about 23 ms to 1 and the
  patch from about 10 ms to 1; the check, the update and keeping the cards (about 55–60 ms) now take most of it.
- **Sprout 2.0.** After `=` (or any word true and false take held) the next word now gives the referee's error in the
  compiled code too: `1 = 2 count` is "false has no field count" in both, as is `x >= 0.1 / 2` ("true has no field
  /"). `2/sprout/compile.js`; three tests in `tests.js`.
- **Library.** Ring 1: `get` (a missing field gives `none`), `none`, `unique`, `index-by`, `count-by`, `sum-by`
  [key, amount], in Sprout with notes and examples (`2/sprout/lib.sp`); no faster versions (none needed yet).
- **Architecture.** The app shell: `2/apps/app.html?name=<name>` runs `2/apps/<name>.sp` on the editor's host, with
  the notice and the copyright line; `2/apps/index.html` lists the apps and `2/index.html` links it. The host's begin
  event carries today; new view words `text-box` and `box`; the tab keeps events in order (a newer text for the same
  box replaces the one held), resets a view's classes each draw, and is idle only when the worker has no turn part done. Decision 76; "How an app is made" above.
- **Testing.** Every `2/apps/*.sp` has its tests cell run on both engines (and under every strategy set) and its
  format read back, in `tests.js`; the site suite opens RFIs on a phone from the list, raises one, sends it, reloads
  and finds it saved.
- **CORE.** The RFI and the other KPI tile that said "Overdue" now say "Late" (`workspace/apps.js`): one word for one
  thing in 1.0 and 2.0. Picked as the smallest change that keeps the two in step on the app of this round.
- **App: RFI** (`2/apps/rfi.sp`). Raise (subject, question, due date), send to one of four made-up consultants,
  answer, close; each change saved as a record; dates DDMMMYYYY, open ones past due marked late in red chips, a count
  of open and late at the top; open ones first, by due date; one column on a phone with no sideways scroll; 13 tests.
- **Open questions.** Should `get`'s `none` show as `none` rather than `[#none : true]`? Should `index-by` fail on a
  key seen twice instead of keeping the last? DDMMMYYYY formatting lives in the app for now; ring 2's dates should
  take it. The phone's date picker shows the browser's own format while choosing.
- **Carried forward.** The check and update are now most of a keystroke (about 55 ms on 207 cards): next, keep
  unchanged cells' records from one check to the next, so kept-cards compares less.


### Round 2: RFI, revision 2 (05DEC2026)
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

### Round 3: RFI, revision 3 (05DEC2026)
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

### Round 4: Meeting minutes, revision 1 (05DEC2026)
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

### Round 5: Punch list, revision 1 (05DEC2026)
- **Architecture (what moved; decision 79).** The made-up project left ring 3 for one page, `2/apps/made-up.sp` (us,
  consultants, four trades, eight people, levels, areas; its own tests cell), which the host reads at start and gives
  every page as `made-up`; ring 3 keeps only words. Picked over `company` and `person` records saved on first open:
  one file, read once, nothing to keep in step; records belong to Contacts (#28), with this page as their samples.
  The first open is the host's text word `records-or` (`"punch" records-or samples`; `2/host/worker.js`), one line in
  RFI, minutes and punch list. Shared by all three, as the list-with-filters-and-counts shape: ring 3's `held
  [records, r]` (minutes' `put` and RFI's `change` now call it), the view's `counts [title, open, late, today]`
  (the top line, was written out in both) and `choices [name, options, chosen, on]` (a filter's row, RFI's two and
  punch list's six). RFI 156 → 153 lines, minutes 137 → 135.
- **App: Punch list** (`2/apps/punch.sp`, 117 lines). Items with what, level, area, trade (a made-up company), raised
  and due dates, and a status: open, done (the trade says so), checked (we did); done can go back to open. Added from
  a form whose level, area and trade are buttons from the made-up project; shown by trade, level and area, with "2 of
  5 shown"; open first by due date; late ones marked; counts of open and late at the top. Kind `punch`. Kept from the
  older editor page (`2/editor/pages/punch-list.sp`, left as the editor's sample): its items' shape (what, trade, due)
  and saving where it happens; its late-by-day is the shared `is-late`. 14 tests; the site suite opens it on a phone, adds an item, reloads, finds it, and shows one trade.
- **IDE** (slice B: a cell of records as a grid). A value that is a run of records now shows as a grid whenever each
  is a cell of named fields, with a column for every field any of them has (blank where one hasn't), instead of only
  when all have exactly the same fields (a tree before). `2/host/worker.js` `describe`.
- **Open questions.** Six rows of buttons (form and filters) take most of a phone's first screen: fold the form
  behind an Add button and the filters behind one Filter button (RFI's open question too)? A trade with nobody named
  can't be the ball in court by person yet. Should an item done by the trade but not checked count as open? The host's
  own words (`records-or`, `records`) are tested only by the site suite; `tests.js` could run them on the worker's scope.
- Next revision: a photo or note on each item and who checked it, and the list by trade as one page to send.

### Round 6: Submittals, revision 1 (05DEC2026)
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

### Round 7: Daily site report, revision 1 (05DEC2026)
- **Architecture (what moved).** Submittals' revisions (each kept as its own record, the latest one shown) went to ring 3
  as `latest-revisions records` and `earlier-revisions [records, r]`; submittals and the daily report both use them (a
  correction is the next rev of the same day). Ring 2 gained `weekday` on date texts ("2026-12-05" weekday gives
  Saturday). The view's `text-box` takes kind "number" (a phone's number keys; `2/host/tab.js`). Weather and crews stay
  in the app for now: crews are the made-up trades, and the weather's words wait for the Weather log (#33) to be the
  second. `2/sprout/batteries.sp`, `2/sprout/ext.sp`, `2/host/view.sp`, `2/apps/submittals.sp` (141 → 137 lines).
- **App: Daily site report** (`2/apps/daily.sp`, 166 lines, kind `daily`). One report a day, shown by its weekday and
  date (today's first, any other day by a date box): the weather (conditions as buttons; high, low °C and
  precipitation mm), each made-up trade's head count with the total on site, the work done, delays with a cause, and
  visitors. Every change is saved where it happens. Submit needs the conditions and the work done; a submitted report
  is read-only (the update refuses changes, not just the screen), and Correct makes the next version in draft, the
  earlier versions listed beneath. Every day with a report is listed newest first (head count, state); a draft from a
  day already over is marked late. Three made-up days, Friday's corrected once. 13 tests; the site suite opens it on a
  phone, starts today's, fills it in, submits, reloads, finds it read-only, and corrects it to version 1.
- **CORE** (`workspace/control.js`, `reports.js`, `views.js`, `claude.js`). The control centre, the reports and the
  dashboard said "overdue" for actions where the RFI tile (round 1) and every 2.0 app say "late": now "Late actions",
  "Late by owner", "3 late", "Open, late". Picked as one word for one thing across 1.0 and 2.0, which every 2.0 app's
  counts have shown since round 4. Procedures' "Review overdue" is a stored status, so it's left.
- **IDE** (slice C: history from SQLite). The editor has a History button: it lists the open page's versions from
  SQLite, newest first (version, when, edited or shipped); pressing one opens that version as it was, and its draw
  cell runs it as the preview; Save makes it the latest again. The host's text word `versions` ("rfi" versions) gives
  them (`2/host/worker.js`, `2/editor/editor.sp`); a test in the editor's page, one in the site suite.
- **Open questions.** Head counts and temperatures are kept as the text typed ("-4"), not numbers: `digits` ignores a
  minus sign, so a sum of temperatures would be wrong; a number word for texts may be needed. iPhone's number keys for
  kind "number" lack a minus on some keyboards (cold days); not tried on a real phone. Should a trade not on site that
  day be left off the report rather than shown at 0? A correction asks for no reason; it may need one.
- Next revision: hours worked by trade and equipment on site, and the day's report as one page to send.

### Round 8: Change orders, revision 1 (05DEC2026)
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

### Round 9: one store (05DEC2026)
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
### Round 9: one store, design (05DEC2026)
- **Architecture.** Decision 80 (proposed): 2.0's worker opens 1.0's store through `engine/store-worker.js` (one
  opener, its lock, pause and private-window copy), its pump runs under the lock, 1.0's `records` and `changes` are
  the records and the log, 2.0 keeps only its loop's tables and pages' versions beside them, `changes` gains `by` and
  `turn` for TRACE, records are saved as `"rfis" save r`, one demonstration seeded by whichever opens first, today is
  the demonstration's 19APR2027, and the old `pages.db`'s page versions are copied in and the file kept. The field map
  for all six apps is in the decision. Nothing built: stopped before step 3, as asked, because seven choices aren't
  clearly best.
- **Open questions.** Decision 80's seven: submittal revisions as one record or one a revision; events for 1.0's own
  writes and the demo reset deleting the log; one project or all; CORE redrawing on 2.0's writes now or next; the old
  2.0 records; punch level and area; made-up people as 1.0's organizations and contacts now.
- **Reflection.** Learned: 1.0's store has quietly solved what 2.0 would have had to (tabs, private windows, search,
  GIS), and 1.0 writes nothing until its first edit, so a second writer would have had its work laid over by CORE's
  in-memory demo; one seed is the fix. Library next: ring 2's `numbered` needs a width (1.0's ids are action-22 and
  rfi-018), and a word for the next id after the highest, not after the count. Editor: unchanged this round; the
  painful part ahead is that `versions` and `read` read SQLite at once, which won't hold once the database is only open
  under a lock. Awkward in Sprout: a record with no field (1.0 leaves empty ones out) fails on `r answer`, and JSON's
  null comes back as false. Almost copied: CORE's demonstration seed into the worker, instead of moving `fresh()` to one
  module both import. 1.0 still does better: its records link to each other (links, from, court, the project), it
  keeps every project, and its meetings hold their items and notes as one record written freely.
- Next: the owner's answers, then build decision 80 (step 3) with the site-suite test of an RFI changed in each.

### Round 11: the editor, used for real (05DEC2026)
The reflection on rounds 1 to 8 said no app had been written in the editor, so it wasn't proven. This round wrote one
there: Toolbox talks (#19), typed into `2/editor/` served locally and driven with Playwright at phone size (390×844,
touch) and at desktop size, from an empty page to a working app with tests, saved, then run as a real app.
- **What it took.** The final run, from a new page to the saved app: 21 cards, 4,211 keystrokes, no mistake left, 6
  tests true, the preview showing the made-up talks; the source the editor kept is the file committed, character for
  character (`2/apps/toolbox-talks.sp`, 81 lines). The first attempts lost about 1,000 keystrokes (friction 1 and 3).
- **The friction log, most painful first** (each time it was slow, confusing, needed a workaround, or a person on a
  phone would give up):
  1. Typing a note and its cell into one card (`#first-open : "…"`, Enter, `opened : …`) split the card under the
     fingers: the text area was reset from the worker's copy, keys were lost (`opened` became `pened`), single letters
     became cards of their own and the page stopped reading. **Fixed**: a card being typed into stays one card until
     it's closed or another is opened, then splits into its cells; the cards after it move down by the extra ones, so
     a tap or Add below lands where it was meant (`typed`, `moved` in `editor.sp`).
  2. No way to start a new page: only the three shipped pages could be opened. **Fixed**: a box for a new page's name
     beside the pages (spaces become hyphens; a name already kept opens that page); Save keeps it (`new-page`).
  3. Reloading lost every edit not saved, with no warning (all of stage two). **Fixed** where browsers allow it: with
     edits not saved, leaving the page asks first (the editor's view says `unsaved`; `tab.js`). iPhone Safari mostly
     ignores that question, so a draft kept in SQLite is still wanted (open).
  4. Add below, while the page didn't read, failed with "… has no field line" and the event was dropped. **Fixed**:
     a new cell is a whole card (`bare`, shared with a page that doesn't read).
  5. Opening a card didn't put the caret in it, and a new cell's stand-in `cell-2 : 0` had to be selected (on a phone:
     long-press, Select all) before typing. **Fixed**: a card that opens takes the keys, and the stand-in is selected,
     so typing replaces it (`tab.js` `edit`). iPhone raises its keyboard only for a tap, so there a tap may still be
     needed (not tried on a real phone).
  6. Tapping another card while one was open left both open, the first with its text area (found reading the page
     back card by card). **Fixed**: a kept card's key says whether it is the open one (`kept-cards`).
  7. The preview started from `start`, not from the begin event an app gets: Toolbox talks showed 0 talks. **Fixed**:
     the preview runs the page's update with `[on : "begin", today : …]` first, through `guard` (its saves not carried
     out), so it shows the records or the samples (`preview-of`).
  8. A mistake in the preview (the presenter buttons sent `is`, the update read `text`) showed only as a line at the
     top of the page, far above the preview on a phone. **Fixed**: it shows under the preview ("The preview's last
     event was not kept: …"). The words are still Sprout's ("[on : …] has no field text").
  9. Backspace in a line's indent took one space at a time: leaving a nested block took 2 to 4 presses a line.
     **Fixed**: it takes one indent (two spaces) back (`tab.js`).
  10. A phone capitalizes the first letter of a new page's name (Toolbox-talks), which the app shell won't run.
     **Fixed**: a text box of kind "name" asks for no capital.
  Not fixed: a page lives in one browser (the desktop profile didn't have it; there is no way to take it out as a
  file, so it reached the repository by reading it back card by card); long lines don't wrap on a phone and there is
  no find, so fixing one made-up name in the samples meant aiming at a 13.5 px line that scrolls sideways; completion
  doesn't know the state's fields (`state dr` offered `draft` only because the cell names it); the card's tools wrap
  onto two rows on a phone, and the key bar lingers a moment after a card closes.
- **App: Toolbox talks** (`2/apps/toolbox-talks.sp`, 81 lines, kind `talk`, #19, linked from `2/apps/index.html`). A
  talk: date (today unless given), topic, who gives it (a made-up person); everyone on the made-up project is a
  button to sign it, pressed again to take the signature off; each change saved where it happens; newest first, dates
  DDMMMYYYY. Uses the shared `records-or`, `held`, `numbered`, `ddmmmyyyy`, `choices` and `made-up people`; nothing
  moved. 6 tests; the site suite opens it on a phone from the list, adds a talk, two people sign, reloads, finds it.
- **Numbers.** The 200-line notebook of `2/perf-real.js` pasted after the counter's tests (208 cards), 21 keystrokes
  into `a-1`, three runs, desktop, software Chromium, the round's start and end alternated twice: medians 114, 87, 76
  and 87, 71, 72 ms before (one more pass 84, 67, 64); 106, 76, 76 and 68, 51, 64 after (and 82, 44, 62; 104, 73, 71):
  the same within the noise, under 100 ms after the first run. Toolbox talks' own keystrokes: 32 to 51 ms.
- **Tests.** `node 2/sprout/tests.js`: 199 (Toolbox talks' tests on both engines, opened on the worker's scope). The site
  suite: an editor test (a new page from a name; a note and its cell typed in one card stay one card, then split on
  Done) and the Toolbox talks phone test. The daily report's phone test named 05DEC2026 as today and failed once the
  run crossed midnight; it now works today out.
- **Open questions.** A draft kept in SQLite between Saves (the loop's versions are only ever added: a draft table, or
  versions marked draft?). A way to take a page out of the browser as a file (and in again). `folds` always draws a
  Filter button; Toolbox talks wrote its own Add button rather than show a Filter that opens nothing: should `folds`
  leave Filter off when there are no filters?
- **Reflection.** Learned: the editor worked for every cell of a real app once it stopped fighting the typing; what
  hurt was never Sprout's speed but the card model (a card is a cell, but people type a note and its cell together) and
  the lack of the plain things (a new page, a warning before losing work). Library next: none was missing for this
  app; ring 3 could have `signed`-style toggles (`toggled [list, x]`), which Toolbox talks and minutes' attendees both
  write. Is the editor better: yes, writing a page from nothing now works on a phone without workarounds; still
  painful: finding a word in a long line on a phone, getting a page out of the browser, and Sprout's own words in a
  mistake. Awkward in Sprout: a text box sends `text` and a choice sends `is`, so two update cases (`draft` and `pick`)
  do one thing; one field name for both would remove a whole class of mistake. Almost copied: the Add button that
  `folds` already draws. 1.0 still does better: its toolbox talks are a form with sign-off and a PDF to send, and its
  editor (Xtrůd's) has find, wrapping and files in and out.
- Next revision: Toolbox talks gets who's on site that day to sign (from the daily report's crews) and the talk as one
  page to send; the editor gets a draft kept in SQLite and a page out as a file.
- **After merging (05DEC2026, the assistant).** Toolbox talks was written before round 9, so it was ported to the one store afterwards (1.0's field names, 1.0's contacts, the project in view, ids toolbox-talk-01): the committed file is no longer exactly what was typed in the editor (81 lines, now 90).

### Round 10: the schedule's core in Sprout (06DEC2026)
The re-plan's second item (the owner: FMC is the core: when to do what, and what it costs). Decision 81.
- **Library, ring 3** (`2/sprout/batteries.sp`, 17 words with notes and examples). One calendar: `calendar holidays`
  (`index`, `date-at`, `add`, `working-days`, `is-working`), `weekdays` (1.0's engine's) and `ontario [from, to]`
  (`ontario-holidays year`: the Employment Standards Act's nine, 1.0's lab's rules). The critical path: `network
  [activities, calendar, today]` (text ids, dates, `after`, `with`, lags by id, done and started as 1.0's engine treats
  them, put in an order where each comes after what it waits for; a loop is an error), `early-starts`, `late-starts`,
  `finish-of`, `length`, `schedule` (dates, float, critical). Monte Carlo: `triangular`, `pert-table` and `from-table`,
  `curve`, `draws seed`, `monte-carlo [acts, runs, draw]`, `forecast` (P50, P80). Ring 2 (`ext.sp`): `day-number`
  counts from 01JAN1970 as 1.0's `dayOf` (weekday follows), `date` back, `exp`, `ln`, `raised-to`, `percentile` (1.0's
  rule). Core: `sqrt` beside `floor` (`core.js`, `compile.js`, wasm).
- **Faster underneath: the numbers strategy wasm** (`2/sprout/wasm.js`) runs `early-starts`, `late-starts`,
  `finish-of` and `monte-carlo` as written. Two changes: a cell with `|` handed in (the draws) is written into the
  module, and a number worked out gives back the memory it took (100 runs of 1,000 activities took 3.2 s and grew
  memory by copying; now 41 ms). Held to the referee by 30 random networks (lags, start to start, PERT, done and
  started), compiled and in WebAssembly (`tests.js`).
- **Parity with 1.0** (`2/schedule-parity.js`, in `tests.js` at small sizes; `node 2/schedule-parity.js` at full):
  2,000 random dates (index, add, working days between, back), Ontario's holidays 2020 to 2045 against 1.0's lab's code
  and 50 spans with them: all the same. Every project of 1.0's demonstration (10 projects, 50 activities not done) and
  40 random networks of 60 (1,943 activities; done, started, milestones, finish to start, start to start): the same
  finish, dates, floats and critical ones, and with 1.0's dice handed in, 2,000 runs each: every run's finish, the P50
  and the P80 the same.
- **Numbers** (Node, this machine; 2/perf-real.js's network, 1,000 activities, 4,985 links, ranges 1.0's assumed 0.9
  and 1.4): the forward pass, compiled 31.5 ms, wasm 7.3 ms (most of it copying the records in), 1.0's engine 2.4 ms
  (forward and backward). 10,000 runs: wasm 1.1 s (its first call 2.1 s), 1.0's engine 1.0 s (which also works out
  every activity's float each run), compiled about 830 s (20 runs timed, 83 ms each). Not run in Chromium; no rows
  added to 2/perf.html (its page builds its rows from perf-real.js; adding the schedule there is the next small step).
- **IDE.** No editor change this round (the spec named the schedule's core).
- **Open questions.** `sqrt` in the core (the owner's call; the alternative is Newton's method in ring 2). Sprout's
  draws aren't 1.0's (no bit operations): should Sprout have whole-number bit words, so one seed gives the same runs in
  both? wasm runs only a cell a page's step sends to (depth 1), so `forecast` (dates around `monte-carlo`) runs in
  JavaScript unless a page calls `monte-carlo` itself. 1.0's assumed ranges (0.9 and 1.4 of likely) aren't
  `network`'s default (no spread unless low and high are given). Finish to finish and start to finish aren't built.
  PERT's table is 101 points read by straight lines: the tails are approximate.
- **Reflection.** Learned: 1.0's engine is small and exact enough to port line for line; the only real gap was its
  dice. A network as numbers (places, not ids) is what makes it both readable and fast. Library next: ring 2's
  statistics (mean, spread, a histogram) and money, then ring 3's cash flow on these runs. Editor: unchanged; while
  writing 400 lines of Sprout the pain was left to right arithmetic (`u * (b - a) * (m - a) sqrt` reads well only once
  you know it), and no quick way to see a word's value on a random network. Awkward in Sprout: no successor lists
  without grouping links; a calendar's method can't be called `count` (the kind's word would be shadowed); `power` was
  taken by quantities. Almost copied: 1.0's holidays (read out of 1.0's file in the test instead). 1.0 still does
  better: risks, open items holding work, weather years, float and finish histograms per activity, and compiled
  JavaScript is 80 times slower than wasm here.
- Next revision: PATH (#9) on these words: the demonstration schedule's dates, float and P50 and P80 in a 2.0 app, and
  the schedule rows in 2/perf.html.
### Round 12: live both ways, and the editor's drafts (06DEC2026)
Two things rounds 9 and 11 left open (the assistant's choices; decision 82).
- **Architecture: live both ways.** One listener each side on the store's channel (`taskiap.store`, which round 9 already
  announced on), a burst taken as one after a tenth of a second. CORE (`workspace/core.js`) reads the kinds named again
  from the store into its records, updates what it last kept (so it never writes them back), indexes again and redraws
  the page; while a box is being typed in, the redraw waits until it's left. A 2.0 app (`2/host/worker.js`) notes the
  kinds each of its turns read; when one of them is heard, it gets its begin event again with the project it has in
  view, so its own `opened` reads them anew (no app changed; the editor ignores a begin marked `again`). Two CORE tabs
  are now live to each other too. Round 9's open question: the events CORE's own writes queue are marked done in the same
  transaction when no 2.0 page listens for `changed` (`engine/store-worker.js`), so they no longer pile up.
- **IDE: a draft in SQLite.** Edits not saved go to `drafts(name, n, at, base, source)`, only ever added (triggers
  refuse update and delete), through a new effect `[name, base, source] draft`: written when typing rests 1.5 s (a
  code-edit's new `rest` message, `tab.js`), a card closes, cells are added, moved or deleted, another page opens, or the
  tab is hidden with edits not saved (the worker runs a `leaving` event first). `read` gives a page's `draft` when its
  newest row was made from the version now latest; the editor shows "Draft from 06DEC2026 14:05: keep or discard"; Keep
  brings the cells back (unsaved), Discard adds an empty row, Save makes it old (`2/editor/editor.sp`, 166 → 183 lines).
- **Tests.** `node 2/sprout/tests.js`: 205 (CORE's own write leaves its event done; drafts refuse update and delete; the
  editor's tests cell three more steps for `drafting`). Site suite: the one-store test now keeps both tabs open with no
  reload (rfi-004 answered in CORE appears in the open 2.0 app; closed there, the open CORE drawer and row follow; no
  `changed` events left waiting); the editor test reloads after the counter's unsaved 7, finds the draft offered, keeps
  it, saves, and after another reload no draft is offered. All passed except the expected source/files.json line.
- **Open questions.** Daily's `opened` resets the day being looked at, so a CORE write to `orgs` moves it back to today
  (should `opened` keep what's already in view?). A new page never saved has drafts but nothing offers them (`read`
  needs a version). CORE re-reads a whole kind on each message (fine at this size; ids on the channel at a giga project's).
  Not dogfooded in the editor this round: both parts were host and CORE code, and the editor's own cells were written as
  files.
- **Reflection.** Learned: the channel and the begin event were already the right shapes; live updates were two
  listeners, not a protocol. Library next: ring 3 could have `one-of [x, list]` (the editor wrote a six-way `match` to ask
  whether an event is one of several). Editor: better: a phone that drops the page loses at most a second and a half of
  typing; still painful: no page out as a file. Awkward in Sprout: a field read from an event that may lack it fails, so
  the host had to send `again : false` on every first begin; an optional field (`event again or false`) would help.
  Almost copied: a second `heard` event handled by seven apps, when `begin` already does it. 1.0 still does better: it
  shows who changed a record and when in its drawer as it happens; 2.0 redraws silently.
- Next revision: an app's `opened` keeps what's in view (the daily report's day), and drafts for pages never saved; then
  the schedule (re-plan item 2).

### Round 14: PATH, revision 1 (06DEC2026)
The owner: FMC is the core, because a project needs to know when to do what and how much money to spend on it. Speed
first (round 10's choice), then the app. Decision 82.
- **Speed: the forecast in WebAssembly from inside the library** (`2/sprout/wasm.js`, one rule changed): a library word
  (one with a note's example) runs in WebAssembly wherever it is sent its message, so `forecast`'s `monte-carlo`,
  `schedule`'s passes and `network`'s new `levels-pass` do; a page's inner cells still only at depth 1. The 2.0 host
  now chooses the strategy (`2/host/worker.js`, two lines in `prepare`; the shipped default stays `js`). `network` was
  the hidden cost: 37 s for 1,000 activities, from stepping level by level and `get` walking every field; now passes
  until nothing changes (`levels-pass`, ring 3, numbers only) and `get` has a faster version underneath, as `has` had
  (`compile.js`). Ring 2's `digits` lost its `match` (a day number took 240 µs, now 117; `ext.sp`). `network`'s default
  spread is 1.0's (0.9 and 1.4 × days, rounded, 1 at least); `schedule` also gives working-day numbers (`at`, `days`,
  `end`, `today`) for drawing. No finish-to-finish or start-to-finish: neither 1.0's data nor docs/spec/core.md has them.
- **Numbers** (2/perf-real.js's network, 1,000 activities, 4,985 links, 1.0's assumed ranges; Chromium here has only
  software rendering, which doesn't matter for this): Chromium, `forecast` 10,000 runs 1.29 s (its first call 2.2 s),
  `network` 0.87 s, `schedule` 0.21 s; JavaScript alone, 20 runs 1.16 s (10,000 would be about 580 s). Node: forecast
  10,000 runs 1.3 s (first 2.5 s), network 1.9 s (was 37 s), schedule 0.35 s. PATH in the browser, 14 activities, 2,000
  runs: a change of working days to the new view 255 ms (217 ms in the worker, the save included). Every demonstration
  project's P80 from 2,000 runs is within one working day of 10,000's.
- **App: PATH** (`2/apps/path.sp`, 100 lines, CORE's `activities`, #9, linked from `2/apps/index.html`). The project in
  view (CORE's pick); per activity, in one column that fits a phone: its name, critical (red) or its float, a bar (the
  new view word `bar` in `2/host/view.sp`: 40 places of ▇ for its days, ░ its float, │ today; monospace and red when
  critical, `tab.css`), its dates DDMMMYYYY, percent done, and its working days as a button that opens a box to change
  them: the finish moves (start kept), it is saved, and the schedule and its P50 and P80 are worked out again. The top:
  how many activities and critical ones (not done), today; then the finish, P50 and P80 with the runs. Uses `in-view`,
  `project-pick`, `held`, `weekdays`, `network`, `schedule`, `forecast`, `draws`, `ddmmmyyyy`; nothing moved (no
  earlier app had anything of the schedule's). 7 tests on both engines; the site suite opens it on a phone from the list,
  lengthens a critical activity by 5 working days, the finish moves, reloads, finds it kept, and checks critical isn't
  green.
- **Dogfood: `change-days`** (the update's case for a new length, 9 lines) was typed into the editor at iPhone size,
  over a stand-in cell, 562 keys, the card holding exactly what was meant, its tests true, saved as version 2, then run
  in the app (the finish moved 30NOV2028 to 18DEC2028). Painful: a page naming a cell not yet written doesn't run at all
  ("unknown name change-days"), so the app was blank until a stand-in was added; and getting the source out still means
  reading cards, whose text has each line's value mixed in. Not fixed this round: the editor and the host's tab are
  another round's (live refresh, drafts).
- **What 1.0's schedule does that PATH doesn't yet**: list, board and calendar views; zoom; group by project; drag a
  bar to move both dates; add, edit and link activities (only working days change here); baseline and slip; logic
  arrows; milestones as diamonds; percent done on the bar; each activity's P50 to P80 mark; tiles (critical not done, in
  progress, next two weeks); status worked out (Late start); what each activity waits on (open items holding work);
  Plan it with the crews and changes from Xtrůd; in FMC: risks, open items, weather, cost (P10 to P90 and the cost of not
  acting), P10 and P90, how often each is critical, float and finish spreads, refining toward 10,000 runs until the P80
  is known to a working day, what moved it (with TRACE), the forecast record and its daily history; Export CSV.
  Better than 1.0 already: one column that works on a phone, critical or float said on every line, and a change answers
  in about a fifth of a second with its odds.
- **Tests.** `node 2/sprout/tests.js`: 233 (PATH's tests on both engines and through the real loop; forecast on 10
  random networks gives the referee's P50, P80 and runs with its Monte Carlo in WebAssembly; the 30 random networks now
  287 runs in WebAssembly, was 120). The site suite: the PATH phone test.
- **Open questions.** Should the 2.0 host run the forecast after the view is drawn (500 runs first, then refining to
  10,000, as 1.0 does), which needs a turn's work to continue after its view? Should a page naming a cell not yet
  written still run, with that name an error only where it's used? Should `match` have a faster version underneath (every
  app's update uses it; `digits` was 10 matches a date)? Wasm on by default in the editor (not measured)?
- **Reflection.** Learned: the slow part was never Monte Carlo but building the network (`get` walking every field,
  levels one at a time); a library word reaching WebAssembly from anywhere is the right line, a page's inner cells are
  not. Library next: ring 3's open items holding work and risks on the network (Hedge), and ring 2's statistics (P10,
  P90, a histogram). Is the editor better: unchanged this round; still painful, a page that doesn't run until every name
  exists, and no way to take a page out as a file. Awkward in Sprout: a text's digit had no fast way to its number;
  `after` that CORE doesn't list among the fields isn't there at all, so `get` and a none check were needed. Almost
  copied: the days between two dates, which belongs in ring 3 as CORE's working days of an activity (kept in the app
  until a second app needs it). 1.0 still does better: everything in the parity list, above all risks, open items and
  weather in the runs, and cost.
- Next revision: PATH gets Hedge's first step: risks and open items holding work in the runs (ring 3), each activity's
  P50 to P80 mark, and the forecast refining in the background.
### Round 13: RFI, revision 4 (06DEC2026)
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
### Round 16: PATH, revision 2: Hedge, and FMC at 1.0's level (06DEC2026)
The owner: FMC is the core (when to do what and how much money to spend on it). Decision 84.
- **What goes into the runs, ring 3 by 1.0's rules** (`2/sprout/batteries.sp`, held to 1.0's engine by
  `2/schedule-parity.js`): `risks-in` (open risks with days or cost; `risk-chance` of the likelihood, 1.0's middle of
  each fifth; on the first activity not done it `bears-on`, else on the finish), `open-items` (procedure-07's
  `holds-work` over `holding-kinds`, each clearing on `needed-by`; none: dark), `cost-basis` (1.0's base, time-related
  cost a day by rule, planned finish). An open item is a network's `held-until` (the critical path shows it too); a risk
  is drawn: `hedge` keeps risks as numbers only, `fired`, `run-lengths`, `monte-carlo`, `risk-costs`, `activity-odds`
  and `odds-of`; `forecast` gives the P10 to P90 finish and cost with the P80's band (`forecast-said`). Ring 2:
  `quantiles` (1.0's order statistic and its band), `includes`, `grouped`, `dollars` (moved from change orders, now
  shared) and `to-the-100`. Weather isn't in (1.0 draws its years with bit operations).
- **Cost with time, on PATH's bars**: the cost P10 to P90 beside the finish's; each activity's P50 to P80 finish as ▒
  on its bar (view word `bar` grew p50 and p80, and ◆ for a milestone), how often it was critical, and its P50 and P80
  dates; the open items holding work (with the names of what they hold) and what a week's wait costs a day (P50 to
  P80), or that float covers it. Looked at on an iPhone 13 (2/log/06dec2026-path-hedge.jpg, -spread.jpg, in the log's
  strip) and fixed what looked wrong: activities not done come first and the done ones after under Done (the first
  screen was done work), today's mark no longer hides an activity's own place on its bar, "1 day" not "1 days".
  Still poor: one bar of 40 places over 18 months (the offices' operating stay) leaves a week's work one place wide.
- **Refining in the background** (round 14's open question): a host effect `[on : …] later` (`2/host/worker.js`, a few
  lines: carried as the app's own event at priority −1, the pump drawing the view before it runs). PATH answers a change
  with 500 runs, then 500 a turn until the P80 is known to a working day and the cost to half a per cent (1.0's
  `settledEnough`, 2,000 runs at least) or 10,000, then prices each open item, one a turn. The open items are worked
  out once at begin, not at each change. `sort` of numbers least first has a faster version underneath (`compile.js`).
- **Round 14's test weakness fixed**: the site test picks a critical activity that isn't a milestone (it had made a
  milestone 5 days long), and waits for the runs to settle before changing it; a milestone shows as one now (◆, no days
  button). Better than 1.0: an activity's float is counted before the days of risks on the finish itself (1.0 counts
  them as everyone's float, so its last activity seldom looked critical).
- **Parity with 1.0's engine** (1.0's dice handed in): every demonstration project (10, 50 activities not done) and
  random networks, each with made-up risks (some on the finish), open items and cost: every run's finish and cost, the
  P10 to P90 of both, the P80's band, and each activity's criticality (where no risk is on the finish) and P50 and P80
  finish (not milestones: 1.0 counts one finishing the day before it): the same. In `tests.js` at 4 networks × 60
  runs; at full size (40 random networks of 60, 1,955 activities, 2,000 runs each, and the 10 projects) all the same, in
  29 s with the runs in WebAssembly (`node 2/schedule-parity.js` now chooses it: in JavaScript each network took minutes).
- **Numbers.** WebAssembly runs the runs only with risks as numbers: 500 runs of 14 activities with risks 20 ms in
  WebAssembly against 364 ms when a record handed in sent it back to JavaScript; `activity-odds` 25 ms against 6.8 s.
  Node, CORE's site offices (14 activities, 5 risks, 2 dark open items): a change 30 ms (85 ms before open items moved
  to begin). Chromium (software only here): a change of working days answered in 100 to 170 ms in the worker, then
  slices of 500 runs at 90 to 170 ms each, a view after each, to 10,000 runs in about 3 s (the target: the P80 was
  still ±1.5 working days, so it never settled sooner); a risk added in CORE (likely, 40 days) moved the open PATH's P80 08MAY2029 → 29JUN2029.
- **Dogfood**: the `waiting` cell (the open items holding work and their cost of waiting, 489 characters) typed into
  the editor at iPhone size over a stand-in, 492 keys in 7.2 s, saved as version 2: the source read back from SQLite was
  the file, character for character. Painful: the editor indents a new line as the one before, and one Backspace takes
  back a whole indent, so typing a cell's own indentation doubles it; the typist had to empty each new line first.
  Not fixed (2/editor/ and tab.js are another agent's this round).
- **IDE.** No editor change (another agent has 2/editor/, app.html and tab.js); the host grew `later`.
- **Removed**: change orders' own `dollars` and its test line (ring 2's now); PATH's `runs : 2000` and the old
  two-figure odds; `forecast`'s own percentiles (now `forecast-said`); the risks record shape that kept WebAssembly out.
- **Tests.** `node 2/sprout/tests.js`: all 263 pass (PATH's tests cell 10 steps: open items gating, risks and cost, a slice,
  an item priced, a stale slice let go; 20 new library words, each with its example). Site suite: all pass but the expected source/files.json line and one of
  the 2.0 editor's typing tests, which fails now and then on the base branch too (the same three, run alone three times
  there: two runs had a failure); the new test: PATH refines to
  10,000 runs with each activity's spread on its bar, and a risk added in CORE's risks app moves its P80 live.
- **What 1.0's FMC still does that PATH doesn't**: weather years in the runs; requirements through the model's parts
  to activities (bears-on is one step); what moved the forecast (with TRACE) and its daily history; the forecast as a
  record others read; float histograms (P10, P50, P90 of float); dark items said as conditions on the forecast; the
  cost of not acting's free-until date, cost so far past the day needed, and chase or not yet against the cost to
  clear it; hours and cost to clear an item; the delay cost's parts (liquidated damages, lost revenue); 1.0's own
  dice (Sprout has no bit operations); the target runs set by the person; and everything round 14 listed outside FMC.
- **Open questions.** A change answers in 100 to 170 ms in Chromium here, over the 100 ms budget: most is building the
  network and hedge again and the draw, not the runs; build the network once and change one activity in place?
  Should 1.0 also count risks on the finish before float (its criticality is the odd one)? Bit words in Sprout, so the
  same seed gives 1.0's runs and the weather years can be drawn as 1.0 draws them?
- **Reflection.** Learned: the shape of a value decides where it runs: one record handed in, or one `=`, sends a whole
  word back to JavaScript, 18 to 270 times slower; numbers in a flat cell are less readable but stay fast. An open item
  is a date, not a draw, which made it one line in `network`. Library next: ring 3's weather (needs bit words or the
  years as data) and the cost of waiting as a word (it's PATH's `price` now). Editor: unchanged by me; painful still that
  auto-indent fights typed indentation, and that a page must run as an app before the editor can open it. Awkward in
  Sprout: a record field can't share a name with a step it uses (`at : at (…)`, `sch : sch` resolve to themselves), a
  line after `[x |` must be the whole body, and a continued line can't start with `=`. Almost copied: change orders'
  `dollars` (moved to ring 2). 1.0 still does better: the list above, above all weather and what moved the forecast.
- Next revision: PATH gets weather in the runs, what moved the forecast (the change log's sentences against the P80
  before and after), bars zoomed to the weeks ahead, and a change built in place so it answers within 100 ms.

### Round 17: PULSE, revision 1 (06DEC2026)
The owner: PULSE is a first-class interface to all the apps; people are used to chat bots; Copilot plus Teams, and it
needs to be amazing. Mid-round: tidy reports built and refined in the chat. Decision 84.
- **App: PULSE** (`2/apps/pulse.sp`, 334 lines, linked first in `2/apps/index.html`). One column on a phone: the
  project's channel (CORE's project in view) and a thread on any record; Threads lists them with unread marks (each
  person's `seen` record); messages are records of kind `messages`, only ever added, with who and when; mine on the
  right, the apps' and the assistant's quiet; the composer stays at the bottom with what `/`, `?` and `@` do.
  `/` runs any app's action through that app's own update (decision 84.1): `/rfi raise "Slab edge at grid C" "Is the
  edge form to stay?" 2027-04-26` raises rfi-019 by the RFI app's rules, its note the reply; completion offers the apps,
  then each app's commands with what they need (`/rfi raise "Subject" "Question" "Answer needed by"`, `/rfi rfi-004
  answer "Answer"`, a record's Send to people), and people after `@`. A record named in a message is a live card
  (round 13's record line), changing when CORE changes it. `?` answers by plain rules and says so: counts of a kind,
  late, open or closed, citing each record; a proposal (`? close rfi-003` → `/rfi rfi-003 close`, Apply runs it as the
  person, Dismiss settles it); else what it can do. Reports: `? show me all resources named Steve`, `? less detail`,
  `? add DOB`, `? show Stephens too`, each a changed copy of one report value (kind, where, columns, sort, group,
  detail), the card a plain line ("Contacts where first name is Steve or Stephen or Steven or Stevie · name, company,
  phone · 3 found", "Matched Steve, Stephen, Steven"), columns as buttons that take them off, Less, More, Back, the
  table one card a row on a phone, Pin, CSV (as text); the date of birth hidden from a project manager, saying why.
  A photo (made at most 640 px) and the place (latitude, longitude, ±metres) attach to a message.
- **Shared, not copied.** View words (`2/host/view.sp`): `controls` (what can be pressed or typed in any view),
  `image`, `ask`. Ring 2: `starts-with`, and `ddmmmyyyy-time`, moved out of ring 3's `history-of`, which uses it. Host
  (`2/host/worker.js`, +14): `"rfi" app`, `"2027-04-19" at-now`, every app in the list kept for a page requiring
  `apps`, and such a page sent begin again after its own writes. Tab (`2/host/tab.js`, +22, the other agents' area,
  small): the `image` and `ask` tags (camera or picture, and the phone's position), a text box's `live` (each keystroke)
  and `enter` (Enter sends), a table cell's label for the phone's card layout; `tab.css` +15. Demonstration
  (`workspace/data.js`): three made-up contacts, Steve Novak, Stephen Osei and Steven Park, with `born`, which CORE's
  contacts had none of. 476 lines added, 11 removed (334 of them PULSE).
- **IDE.** The editor `requires` `apps` (`2/editor/editor.sp`, one word, the other agent's file): every app in the list
  is now a page the editor lists, without running each app first (round 13's pain).
- **Dogfood.** `settled` (proposal settled) was typed into the editor at iPhone size over the shipped cell, 66 keys in
  1.8 s, saved as version 2; read back from SQLite it was the file, character for character. Painful: while typing,
  the card showed "unknown name s" from a part typed (stale, cleared on the next check), and a cell's text box still has
  no find, so getting to one of 60 cells is scrolling.
- **Tests.** `node 2/sprout/tests.js`: 247 pass (PULSE's tests cell 13 steps on both engines: ids and kinds read from
  text, the late count on CORE's rule, the owner's four report messages step by step with the right rows and columns,
  the date of birth shown to Human resources and refused to a project manager, CSV quoting, unread and threads; its
  begin through the real loop). Site suite: PULSE on a phone: `/rfi raise` makes the next RFI, shown in the open RFI app
  live; a card for rfi-006 turns Answered when CORE answers it; `? how many RFIs are late` (everything in view) gives the
  RFI app's number, citing each; the four report messages, DOB refused; no sideways scroll. Found by it: picking
  Everything stopped the turn (the channel ALL read as a record's id), and `/rfi` completion put each RFI's Send to
  people before Raise (commands for no one record now come first). Found in the screenshots (three in 2/log.html): the
  box kept its text after Enter (it empties now), and the composer was three rows (now two).
- **What 1.0's PULSE still does better.** Ten report types with their fields and required ones; markup on a photo, its
  EXIF position and heading, the stamped copy, compass and tilt; the outbox, share sheet, email and download, offline
  with messages waiting; the field-reports record and progress to the schedule; Time (clock in and out). And 1.0's
  assistant with a model (ai.js), in CORE's tab.
- **Open questions.** Should `?` need its mark for report follow-ups (decision 67 says yes; the owner's example wrote
  them plainly)? Who may see a personal field: roles from where (here a state field, Project manager, and Human
  resources may see)? A message's time is the demonstration's day with this device's clock. Photos are data addresses
  in the record and its log (about 40 kB each): a file store next? A page driving other apps runs their begin in its
  turn (PATH's forecast, about 0.3 s, the first time `/path` is typed).
- **Reflection.** Learned: an app's page is already a full description of what it can do: its buttons and boxes are
  the commands, so one model, many interfaces cost a view walk, not a protocol. Library next: ring 3 a `kind-of` id
  (rfi-004 is one of rfis) and labels per kind from CORE's list, both now in PULSE. Editor: better (apps listed without
  running them); still painful, finding a cell in a long page. Awkward in Sprout: inside a cell being made, its own
  field names shadow the outer ones (`[cols : cols each label, rows : … cols …]` read the new cols), which cost a bug;
  a host word with no message needs `now`. Almost copied: the date and time shown, written in history-of and about to be
  written again (now ring 2's). 1.0 still does better: the field capture above, and a real model behind the assistant.
- Next revision: the model path (ai.js's key and model) behind `?`, proposing `/` commands and report changes, and
  1.0's report types as cards (an RFI, a hazard) with their required fields.

### Round 15: the IDE built into Sprout, always available (06DEC2026)
The owner: yes to an editor in every app, on the assistant's three conditions (loaded only when asked for; edits are
drafts, live for the editor only, until saved as a version; "here be dragons" visible). Decision 84.
- **Edit, in place** (`2/apps/app.html`, `2/host/worker.js`, `2/host/tab.js`, `2/editor/editor.sp`). Every app's shell
  has an Edit button (a deliberate tap, never a gesture). The worker fetches the editor only then, parks the app (its
  code, state and views) and runs the editor over it on the app's own page: the preview is the app's live state (the
  records it shows now, not a copy started again), the cells beside it on a wide screen; on a phone the app stays on
  top (a third of the screen) and the cells scroll under it. Done keeps edits not saved as a draft and runs the app again
  as saved: a new version if Save made one (its state kept unless its start changed). The page says plainly, every time
  it's open, that it's shared: "Here be dragons: rfi is shared. Everyone who opens it gets what you Save; until then your
  changes are a draft, seen only here." The standalone editor stays for new pages; in place, its page list and new-page
  box are left out. The card's own Done is now Close (one Done on the screen).
- **Round 13's pains, fixed.** An app's page opens in the editor whether or not the app has run in this browser (Edit is
  on the app; the shell seeds its page). A page naming a cell not written yet now runs: its cells are run with
  `keepGoing`, so the mistake is only where that cell is used (a tests.js check: the counter with an update case and a
  test calling `halved`, unwritten, opens from its start). Found on the way: `openApp` kept the previous app when none of
  a page's versions ran (tests.js opened the toolbox talks in place of the counter); it starts from none now.
- **What was taken from the inspirations, and why.** HyperCard: browse and edit as two modes, Edit a button; user levels
  not taken (one author level until approval exists; script level is what the console is). Smalltalk: inspect through the
  console (a value as a cell's output: fields as a tree, records as a grid; `why` was already on every open card), and
  fix and continue: a preview event that fails is kept, the mistake says its line with Open line N, and Run it again
  sends the event to the fixed page. Jupyter: already there (each cell's output under it, stale and pulse as run state).
  NewtonScript's soups: the console's `"rfis" records` is the records browser (any kind, as a grid); no separate browser.
  irb, Lua, Io: the console, one line, a Sprout step with `state` (the live state) and the page's cells in reach
  (`run-step`, a host word), on top of the app pane so it's always in reach; a value it gives opens at once (the
  inspector); a step that would save says so ("Not carried out: rfis save [id : …]") and runs for real only on Run it. Rebol: the editor's own words stay few (Edit, Done, Close, Save, Run it, Run it again).
- **Dogfood.** Toolbox talks, through its own Edit at phone size (390×844, touch): the `talk-box` cell's chip changed from
  "2 signed" to "2 of 8 signed" (20 keys typed one at a time), the preview showed it at once on the live talks, Close,
  Save (version 2), Done: the app shows it. The committed file is the source read back from SQLite, character for
  character. Painful, and fixed: typing a `{` mid-text made the page stop reading, the preview went away, the whole
  editor was drawn as another tree and the text area made again, so the caret jumped to the end and the next 15 keys
  landed after the last line. Now the preview stays while the page doesn't read (drawn by the last page that read), so
  nothing jumps under the fingers.
- **Flaky editor test, found and fixed** (the coordinator's ask; its own commit). The two 2.0 editor site tests failing
  about one run in three were the test reading the page one event behind, not a draft changing a save: typing that
  paused sent its rest event (round 12's draft) 1.5 s later, and its view was taken by the next step's wait as the
  answer to its click; every later step then read the view before its own. The tab now isn't idle while a rest is due.
  Twelve runs of the editor part before: 4 failed; after: 9 of 9 passed, and it passed in three full suites.
- **Numbers** (software Chromium here; phones emulated). App start-up without Edit, RFI on a phone, reload to the first
  view idle, median of 7, before and after alternated twice: 841 and 684 ms before, 732 and 715 ms after: the same within
  the noise, and no request for the editor until Edit is tapped (checked). Edit opening, tap to the editor drawn: RFI 514
  ms on a phone and 590 ms on a desktop (its 250-line page checked), Toolbox talks 230, 135, 151 ms. A keystroke in edit
  mode, key to view drawn (Toolbox talks, 20 keys): medians 44 to 61 ms, the worst 64 to 179 ms; the worker's own time
  for a key in RFI 44 ms.
- **Tests.** `node 2/sprout/tests.js`: 244 (the unwritten cell; the editor's tests cell: `cell-at`, the preview from the
  live state). Site suite, a new 2.0 test on a phone: Edit on RFI opens its page in place marked shared, the preview
  RFI's live records with no sideways scroll; the title cell typed into shows "RFIs log" in the preview at once; the
  console gives `state rfis count`, inspects `state rfis 1` (its fields), and a save step isn't carried out; Done shows
  "RFIs" again and another tab gets "RFIs"; the next Edit offers the draft; Keep, Save, Done: the app runs "RFIs log". The
  site suite: 415 ok, the only failure the expected source/files.json line; Toolbox talks' test now reads "2 of 8 signed".
- Lines: about 145 added and 35 removed in code and tests (editor.sp 183 → 218, worker.js 344 → 377); nothing made
  obsolete was left (the in-place editor reuses the editor's own cards, preview and drafts; the apps list's line pointing
  at the standalone editor now names Edit). Three phone screenshots (iPhone 13) are in 2/log.html's 06DEC2026 strip.
- **Open questions.** Who may Save a shared page (approval, the next step the owner named)? User levels then: most people
  browse, some author, few script? Should Done carry the preview's state back (it holds events that weren't saved, so
  not now)? A tap on a value in the app to inspect it (Smalltalk's way) needs views to say which cell drew them; the
  console does it by name for now.
- **Reflection.** Learned: the editor already was an app, so "built in" was parking one app and running another in the
  same worker: 45 lines of host, no new protocol. Library next: none for this round; ring 3's `one-of` (still) would
  shorten the editor's update. Is the editor better: yes, it is one tap from any app on the records you're looking at;
  still painful, long lines on a phone scroll sideways and there is no find. Awkward in Sprout: a host word can't be
  tested in a page's tests cell (the referee has no host), so the console is tested only in the browser. Almost copied:
  a second preview for edit mode; the draw card's and the app pane's share `fault-of` and one guard. 1.0 still does
  better: Xtrůd's editor has find, wrapping and files in and out.
- Next revision: approval for Save on a shared page (who may make a version everyone gets), and find in the editor.

### Round 18: blocks in the editor, an experiment (06DEC2026)
The owner: experimental visual programming like Scratch, inside the Sprout editor, small and honest; then, mid-round:
make it amazing, keeping text and blocks always the same program. (Numbered 18 here; renumber after merging.)
- **Blocks for one cell** (`2/sprout/blocks.js`, new, 64 lines; `2/host/tab.js` draws them; `2/editor/editor.sp`'s `block`,
  `palette`, `blocks-of`; the view word `block-view`; the host words `blocks` and `block-edit`). A card's Blocks button
  switches its cell to blocks (Text switches back). The tree is the reader's own (`read.js`'s `load`), so blocks and text
  are one program: every character of the text sits in one leaf or in the glue before it, and blocks back to text is the
  same text, always. A test cuts every cell of every page in `2/apps/` and `2/editor/` as the editor does (530 cells),
  goes to blocks and back: the same text, character for character, and a row for every step the reader made.
- **How Sprout's shape maps** (the assistant's): a cell is a container; each step a row; a send a chip joined to the
  next; a path (`state rfis i status`, a run of plain words) one joined chip group, each step still its own slot; `[ ]` a
  held slot, Scratch's mouth (a left and bottom rule, "takes s, e" when it takes a message; short ones inline); `( )` a
  rounded inline reporter; the cell sent to `match` pairs its steps into key → result rows; a bind row reads "total is …"
  and a rebind "rfis 3 status becomes …", the target in bold as the place; `#` fields a dashed "note" row; operators and
  `if`/`match`/`and`/`or` quiet labels. No category colours: shape and small labels; blue is what's chosen, red a row
  with a mistake (its message under it, in the error's own plain words with its fix), nothing green.
- **Editing.** Tap a slot: a palette in thumb reach, grouped by the thing in hand (after a page cell whose value is known,
  its fields and its kind's words first), then names made in the cell, what's in reach with its note's example or value
  now, then the kinds' words (when typing); a few letters find a word; Enter puts what's typed (a number, a text in
  quotes, a name); on a path, "the whole path" widens the slot. A row's grip: tap for Delete row, Copy row and what the
  row gives now, run on its own (the console's `run-step`, so `state` and the page's cells are in reach); hold it a third
  of a second and drag (a blue line where it lands; a move before the hold is a scroll, never a drag); Alt and an arrow
  moves it from the keyboard. Undo and Redo for every block edit. Each edit splices the text (only the slot or rows
  touched), is checked by the reader before it's kept (a fill that wouldn't read is refused, nothing changed, with why
  and what fits), and runs like a keystroke (`typed`). Each row shows its value now (the check's per-line values).
- **Not through the formatter, a deviation.** The brief said each edit writes the text through the formatter. Tried:
  the formatter reflowed the whole cell (a `column` whose items fit in 100 characters jumped onto one line after
  `heading` became `para`), so lines nobody touched moved, the pain round 15 removed from typing. Edits keep every
  untouched line as written; the formatter stays the export's. Question for the owner below.
- **Taps against typing** (phone, iPhone 13 emulated): adding the case `"close", state .. [open : ""]` to Toolbox talks'
  update, blocks only: 6 taps and 11 keys (Blocks, the grip, Copy row, the key slot, type `"close"` and Enter, the `is`
  slot, the whole path, type `""` and Enter) = 17, against about 31 typing (a tap to the line's end, Enter, 29
  characters, several from the key bar). `heading` to `para` in the counter's draw: 5 (Blocks, the slot, `pa`, para)
  against about 6 (a double tap to select the word, 4 letters), if the phone selects the right word. Moving a case
  below another: 2 (Blocks, one hold and drag) against about 7 (select the line, cut, place, paste, fix the indent).
- **Where blocks help, where they hurt.** Help: nobody needs to know where a bracket or a comma goes, so a block edit is
  never a mistake of writing; the palette teaches what's in reach (a field of start, a word's example) that typing hides;
  moving and copying whole steps is one gesture; a path is visibly one thing. Hurt: tall on a phone (the toolbox talks'
  tests cell is about six screens as blocks, one as text); data cells (records, samples) read better as text; new
  structure still needs typing (a new bracket, a new step that isn't a copy); a step's meaning (`state .. [open : x]`)
  is no clearer as chips than as text for anyone who reads Sprout.
- **Numbers** (software Chromium here, loaded by other rounds' suites, so noisy). The editor's own page (273 lines), a
  block fill, the worker's time from event to view: 52 to 154 ms, medians about 65 to 90; a keystroke in the same cell
  37 to 121 ms; opening the palette 52 to 266 ms (it filters about 600 words in Sprout: over the budget at times).
- **Found on the way.** `esc` in `tab.js` didn't escape `"`, so a value with quotes in an attribute (a completion hint's
  `data-rest`, a row's text) was cut short; fixed. A held slot with nothing in it (`[]`) stopped the tab drawing; it
  shows "empty" now. Strictly left to right bit me once in the editor (`state blocks = event at` read as `(state
  blocks = event) at`); the message ("false has no field at") didn't say which line, because the host's "nothing from
  that event was kept" drops it.
- **Tests.** `node 2/sprout/tests.js`: 273 (the round trip over 530 cells; pairs, a rebind's target and a path's group; a
  fill, move, copy and delete, the rest of the cell unchanged; each refusal's words; the editor's tests cell: pick,
  close, undo with nothing to undo). Site suite, a new 2.0 test on a phone: the counter's draw switched to blocks (rows
  with values, "draw is"), heading tapped, `pa` typed, para chosen, the preview shows a para and no heading, no sideways
  scroll; back to text it is exactly what typing the same change gives.
- Lines: about 260 added (blocks.js 64, tab.js 52, editor.sp 62, tab.css 37, tests 36), 8 removed; nothing made obsolete.
  Three phone screenshots in 2/log.html's 06DEC2026 strip.
- **Left of "amazing"** (best first): a tiny live preview beside each palette word of what it would give here; a slot
  that accepts only what fits (a held slot a cell, `if` [when true, when false]) and an empty slot saying what it needs;
  values on rows inside cells that take a message (they run only when called: the check has nothing to show until a
  preview event runs them); tapping a path chip to open its steps (rfi → status, a field of rfis); a palette cached per
  page so opening it stays under 100 ms; rows that reflow smoothly while dragging; a screen-reader pass on a real phone.
- **Open questions.** Should block edits go through the formatter (the canonical text everywhere, layouts that jump) or
  keep the writer's layout (what's built)? Should a page's cells be canonical from now on, so both are true? Should
  the palette's view words get notes with examples (para, pane have none, so the palette shows them bare)?
- **Reflection.** Learned: Sprout's shape really is block-shaped (no operators, one message, brackets that mean hold or
  run), so the mapping took no special cases beyond match's pairs; and keeping the text as the truth made "always the
  same program" a property of the reader, not a sync problem. Library next: view words need notes with examples, as
  the rings' words have, so the palette can teach them. Is the editor better: for moving and copying steps and finding
  words, yes; for writing new code, typing still wins. Awkward in Sprout: a lazy field was needed (`~first`) so the
  palette didn't work out slot words for a row pick: `if` holds, but a name bound above it doesn't. Almost copied: a
  second "run this step" path; the row tool reuses the console's `run-step`. 1.0 still does better: Xtrůd's text editor
  has find and wrapping; blocks don't fix long lines, they make cells taller.
- Next revision: a palette that previews each word's value here and only offers what fits a slot, cached per page.

### Round 19: [x, y] is [x] .. [y], and genes (06DEC2026)
- **Joining is writing** (owner). `..` writes the right cell's steps after the left's, on a copy of its names: they see
  them, numbered steps go on, a name the left has is the name-made-twice error with the line to write ("status is a
  field of rfi already: to change it, write status := \"Closed\""); two made cells with a name in both are an error.
  Both engines (`..` takes its message held; the compiler treats the right side as a place whose names are dynamic).
  About 620 changed copies rewritten to `:=`, found by running the suites with a log of each collision and a static
  pass over each page's state; about 15 outer names the right side now hid (`s .. [rfis := rfis]`) renamed; fields
  named by an event's part use the new library word `with [name, value]`; experiments 01, 05, 14 and 19 updated.
  A random test: 300 cells split anywhere agree as `[x, y]` and `[x] .. [y]` (values, last steps, names, errors).
- **Kinds, then genes.** Kinds of record (`#kind`, a fields-and-defaults page, `rfis new`) were built far enough to
  judge and dropped unbuilt for the owner's genes. A gene is a plain cell of words reading the fields they need; ring 3
  has `dated` (is-late, days-open), `ball-in-court` (ball: the RFI's, punch list's and submittals' rules made one, by
  the fields a record has) and `ranked` (rank, before), joined onto `literal-cell`, so any cell with the fields answers
  `r is-late today`. Inside a gene's word the fields are names, then the cells' words on the same cell, then `cell`;
  a missing field says "is-late needs a due field; this cell has id, title, status". RFI is the proof: its `ball`,
  `rank`, `in-order` and `days-open` are gone; batteries' `is-late [r, today]` is a one-line bridge for the other apps.
- **Numbers** (compiled, Node on the cloud machine, three runs each): `is-late` on an RFI, lookup and call, 12.7 to 14.0
  µs before (a function), 12.3 to 13.1 µs after (a gene's word); the RFI page's draw of 4 RFIs, 3.7 to 4.1 ms before,
  3.9 ms after. The lookup's flat table is the compiler's existing per-scope cache of `literal-cell`, rebuilt when a
  `literal-` name is made again. The fixed record layout (1,665 against 240 bytes) is left: genes don't need it.
- **Tests.** `node 2/sprout/tests.js`: 326 (the join's rules and errors, the random join test, eleven on genes: three
  record shapes, one ball, words on the same cell, own field first, missing fields, a page's own gene not answered
  outside it, two genes giving one word, a gene clashing with a cell word, classic words untouched). Site suite: all passed but the expected source/files.json line (419 ok); it
  found three more copies (PULSE's message defaults and box class, 2/perf.html's real work), fixed. Lines: about 400
  added and 345 removed over the commits (the RFI app 13 fewer).
- **Open questions.** Should the right side of `..` hide an outer name the left also has (as built), or see only the
  left's fields it changes? Is "written in a literal- cell's own cell" the right line between a kind's words (see the
  value as `cell`) and a gene's (see its fields)? `ranked`'s one order for every status set differs from three apps' own
  (Answered and Closed now tie; change orders put drafts first): settle when they move.
- **Reflection.** Learned: a rule about names (`..` as writing) reaches far: most of the work was finding the ~620
  copies and the ~15 places where an outer name was now hidden, and only running found them. Library next: move
  punch, submittals and change orders onto the genes and delete their copies. Editor: no change this round. Awkward:
  a gene's words need `cell` to ask what fields a record has (duck typing by `has`). Almost copied: the ends list in
  `ranked`; it reads dated's `closed-statuses`. 1.0 still does better: its `late` is one line of JavaScript used
  everywhere; 2.0 has that now only for RFIs.
- Next revision: punch, submittals and change orders on the genes; their ball, rank and in-order deleted.

### Round 20: square brackets always hold, the trial (06DEC2026)
- **Built, both engines** (`2/sprout/core.js` the referee, `compile.js`). A cell's steps are kept held, each with the
  names above it in its cell, and worked out when read; `( )` still runs now, `[ … ]!` is `( … )`, `x!` on a kept cell
  runs every step in order (the steps a later `:=` replaced included), and `~( … )` reads as `[ … ]` (`read.js`, written
  back by `format.js`). One memo rule for held steps and lazy fields: kept with the versions of the names they read (a
  name's version is its binding; `:=` and the host's `define` make a new one), worked out again only when one has a new
  version; a step with an effect at most once a turn (the loop counts turns: `S.turn()`). Held inputs keep "worked out
  once": they live inside their call, where nothing they read can change. Made straight away where no one could tell: a
  literal, a `[ ]`, a name above in the cell, and a plain name outside (read now, kept with its version). `each` and
  `times` keep results as names worked out in the run (`[i | v : f (cell i), [v]]`), so their effects stay in `each`.
- **New errors** (each tested): a held step that changes a name outside its cell ("x := … changes x, a name outside this
  cell, but a step in [ ] is held … run it now with ( … ): (x := …)"); a step that reads itself ("a reads itself: working
  out a (c a) needs a again … as in a : 0"); an effect met while a page is drawn ("save was sent while the page was
  drawn, so it was not carried out … Make it a step of the update's own run").
- **What behaves differently, on the real apps.** Every app's tests cell gives true on both engines with no app change;
  the site suite found one: the daily report saved its made-up reports in a held step, first read by draw (effects not
  carried out), so they were never saved: now `found : "daily" records-or samples` is a step of its run, and draw refuses
  an effect instead of swallowing it. Errors that no longer stop a run: 12 of 300 random numeric programs now give a value
  (their error sat in a field never read); `[_ * 2] 21` now says it has no field 21. Changes inside a cell being made no
  longer pass out (four tests rewritten, `[c add 2, c n]` to `(d : c add 2, [d, c n])`; no app had one). The editor: a
  mistake in `[count : 7 foo]` no longer stopped its step, so its check now reads each changed cell whole (the mistake
  on its own line, as before) and held steps give their line values when worked out; a value that fails to show is `…`,
  not a failed turn (completion's hints had failed the editor's whole turn).
- **Speed and memory** (Node on the cloud machine: medians of five, before and after alternated; Chromium headless with
  software rendering: medians of three). A 200-line notebook keystroke, every value shown: Node 16.1 to 17.9 ms (1.11),
  Chromium 8.7 to 12.1 (1.39). An RFI page draw (4 RFIs): Node 5.5 to 8.8 ms (1.60), Chromium 5.7 to 7.7 (1.35). PATH's
  forecast (500 runs, the tests' state): Node 180 to 203 ms (1.13), Chromium 126 to 150 (1.19). Each app's page and tests
  cell (Node): RFI 99 to 103 ms, punch 19 to 14, submittals 27 to 20, change orders 31 to 21, daily 45 to 31, minutes 25
  to 18, toolbox talks 12 to 7, PATH 418 to 369, PULSE 89 to 105. Memory kept: the notebook 392 to 467 KB (1.19); PATH's
  planned state 69 to 520 KB (7.6): 14,693 steps held, 14,644 of them read in the same run anyway, each keeping its names
  and memo. Made straight away: 64% of all steps the measurements made (541,235 of 841,785), 85% of the notebook's, 61%
  of PATH's. The suite: 2 min 46 s to 3 min 21 s (the new random tests run under every strategy set too).
- **The settings case** (a test, both engines): `settings : [font-size : 12, debug : false]`, `theme : [size : settings
  font-size, double : size * 2, label : "size {settings font-size}", gap : 5 * 2]`; reading the three fields works out 4
  steps, reading again 0; `settings font-size := 16`; reading again works out 3 (size, double, label; gap kept) and
  gives 32 and "size 16". No `~` needed: plain fields follow. On 60 random cells, a setting changed reworks exactly the
  fields that read it, directly or through another, and the values match a cell made afresh.
- **Reads better:** the settings case above; a derived field that would fail (a missing date) no longer stops a page
  that never shows it. **Reads worse:** `(d : rfi close-with "done", [d, rfi status])` for `[rfi close-with "done", rfi
  status]`; `each` has to name its result to keep the effect in place (`v : f (cell i), [v]` for `[f (cell i)]`); an
  effect in a record's step must move to a step of the run (daily); a mistake shows where it's read unless something
  reads the cell whole (the editor does).
- **Judgement (the assistant's).** The memo rule with versions is the win: a setting reaches everything that read it and
  nothing else is reworked, with read counts to prove it; keep it, and `~( )`. Holding every plain step costs 11 to 60%
  on the hot paths and 7.6 times the memory where held steps are read in the same turn anyway, and it moves effects to
  wherever a value is first read (one real bug, found only by the browser suite). Recommendation: keep the trial's
  meaning only if the compiler's straight-away set grows to take back those steps (chains of plain names, fields and the
  core's arithmetic, the bulk of PATH's held steps); otherwise go back to plain fields made straight away, with `~` fields
  following versions. Tests: `node 2/sprout/tests.js` 339 passed (326 before; thirteen more: the three identities on 200 random programs
  on both engines and every strategy set, the memo rule on 60 random cells, the settings case, once a turn, the draw
  refusal, eight on holding); site suite 419 ok, only the expected source/files.json line. Lines (code: 2/sprout, 2/host, 2/apps): 255 added, 84 removed, of them tests 71 and 13.
- **Open questions.** Should plain fields read a copy's changed fields, as `~` fields do (`cost` stays 5,000 in a copy
  with `quantity := 50`; `fresh` gives 6,250)? A name's version is its binding, so `settings font-size := 16` reworks what
  read `settings debug` too: versions per field when a measurement asks? `print` isn't an effect, so a held print runs
  again when what it read changes: should it count as one? Should draw's refusal be a warning in the editor's preview?
- **Reflection.** Learned: the expensive part of holding isn't the check (the version counter makes it one compare) but
  keeping every step's names alive; and effects in values are the real hazard: tests in Node passed, a browser reload
  found the lost save. Library next: grow the compiler's straight-away set, measured on PATH. Editor: it now reads every
  changed cell whole, so the trial costs it nothing in what it shows. Awkward: a step that changes a name now needs round
  brackets; surprising: no app had one. Almost copied: a second effect handler for the referee; it uses `hooks.effect`
  as the compiler does. 1.0 still does better: its values are made once and kept, so its memory is flat.
- **The owner's answers, built the same day.** (1) Every field follows a copy: a held step is worked out in the cell
  asked, seeing the names above it in their newest version there, so `order .. [quantity := 50]` gives `cost : quantity *
  rate` the copy's value with no `~`. A copy that changes a field rebinds the steps below it, sharing their memos, so
  only what read the changed field is worked out again. One kind of field: `~` on a field is an error with the fix
  ("~cost : ~ on a field adds nothing now: … Write cost : quantity * 2"); the library's 31 `~` fields lost it (lib, ext,
  batteries, experiment 18). `~` stays for a name in a run, whose steps run in order (the editor's palette), and for a
  held input: that could go (a caller writes `f [b]`, the cell reads `b!`), but every `or`, `and` and library word
  taking one would need brackets at each call. The quantity's `m`, `cm` and `mm` fields would make it endless to show
  now, and as a gene's words `m` clashed with names in two apps (minutes, PATH): a quantity is now plain data (`[#kind : "quantity",
  amount : 2, power : 1]`), `*` and `+` a gene (`quantities`), and an area is `3.6 m * (2.4 m)`. The rule is one module,
  `2/sprout/hold.js`, used by both engines (the earlier copy in each removed). (2) The compiler's new strategy `held:
  early` (the default; `read` kept, both judged by the referee under every set) works a step out as it is made and keeps
  it held only where that would fail or send an effect; a short value in an error message is worked out the same way.
  PATH's state: 38,141 steps made, none left held (the trial held 14,693). (3) `print` is an effect (at most once a
  turn); versions stay per name: nothing measured asked for finer ones.
- **Before → trial → every field follows → with early** (Node, medians of five alternated; the machine was about half
  as fast as for the first measurement, so compare within a row): a 200-line notebook keystroke 30.4 → 42.4 → 51.6 →
  37.2 ms; an RFI page draw 9.7 → 15.8 → 18.4 → 13.0 ms; PATH's forecast (500 runs) 301 → 611 → 377 → 361 ms. Memory
  kept: the notebook 394 → 470 → 464 → 475 KB; PATH's state 74 → 530 → 472 → 460 KB. Chromium (headless, software,
  medians of three): keystroke 15.2 → 16.6 → 20.7 → 16.3 ms; RFI draw 6.7 → 13.5 → 9.8 → 7.2 ms; PATH 143 → 275 → 220 →
  189 ms. Early takes back most of the time, not the memory: each step keeps what it needs to be worked out again in a
  copy (its names, the run it was made in), which is the price of every field following a copy.
- **Tests.** `node 2/sprout/tests.js` 341 passed (the copy test, the `~` error, quantities as data; the memo tests count
  reworking after a change, since early works first reads out as cells are made; eleven strategy sets). Site suite 418
  ok; the two expected source-viewer lines (files.json out of date, and the new hold.js not yet in it). The notebook
  workload (`2/perf-real.js`) lost its `~area`. Lines: 231 added, 192 removed.
- **Open questions.** Memory: drop a step's names once nothing could change it (its run finished, no copy can change a
  name above it)? That needs knowing when a run's names are final; measure first. Should a cycle that following a copy
  makes (`[n0 : a, n1 : n0, n0 := n1 + 1]`) say more than "reads itself"?
- **Not naive (the owner: "held brackets is naive", the implementation, not the idea).** The meaning is unchanged and
  every random identity and memo test passes on both engines; the compiler now keeps far less. A step it works out as
  the cell is made is kept as a plain value when nothing it read can change: a run's names are final once it ends, and
  only the names a run changes with `:=` (known when it's compiled, `mutableOf`) are kept with versions. A step that
  reads no name of its cell is worked out straight in the cell's place, with no held step made for it. A step that read
  names above it keeps its step (code shared by every cell of that definition) and only the outside names its step
  uses; a copy that changes a field works out again exactly the fields that read it, in order (`rebind`), and a loop
  that makes is left held so reading it says so. A cell's place becomes one of run-time names only when one of its
  steps is first used as a kind's or a gene's word. PATH's state keeps one held step (the trial kept 14,693). The
  referee's runs end too, so nothing waits on them (a leak that ran the suite out of memory before).
- **Before → trial → follows with early → not naive** (Node, medians of five alternated): a 200-line notebook keystroke
  16.7 → 18.6 → 21.5 → 19.4 ms; an RFI page draw 6.9 → 8.3 → 6.6 → 8.0 ms; PATH's forecast 158 → 193 → 247 → 175 ms.
  Memory kept: the notebook 394 → 470 → 472 → 413 KB; PATH's state 76 → 490 → 457 → 86 KB (60 to 97 KB between runs).
  The least disturbed run of 30 to 60, all four in one process: keystroke 7.8 → 8.5 → 7.4 → 8.1 ms; RFI 4.1 → 4.3 →
  6.9 → 4.9 ms; PATH 111 → 147 → 185 → 135 ms. Chromium (two runs, medians of three): keystroke 8.0/8.5 → 8.7/10.7 →
  12.0/13.5 → 9.4/10.8 ms; RFI 4.3/4.8 → 5.1/5.9 → 6.0/4.8 → 5.3/5.4 ms; PATH 105/109 → 140/138 → 113/173 → 145/137 ms.
  Memory is back (within 5% for the notebook, within the noise for PATH); time is not within 5%: 4 to 16% on a
  keystroke, 16 to 20% on an RFI page, 11 to 21% on PATH in Node, more in Chromium (the machine was shared with other
  work throughout, so these move by 10 to 30% between runs). What's left is per step: each step of each cell still goes
  through the holding code (is it held, what did it read, its place) where the old compiler wrote the cell straight.
  Next: a cell definition compiled once into straight code that makes its values (the owner's first suggestion, not
  built yet), with the holding code only for the steps that need it.
- **One gap** (the assistant's call, in NOTES 13a): a name changed by a method's change going back (`rfi close`, no
  `:=` written) isn't known when the run is compiled, so a cell made earlier in that run keeps what it read; the
  referee would follow. No test or app has the case.
- Next: a cell definition compiled once into straight code; then the owner's ruling.
### Round 20: PATH, revision 3: WHAT-IF (06DEC2026)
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
### Round 21: TODAY, revision 1 (06DEC2026)
The owner: build some cool shit; TODAY, a feed for a phone, one thing that needs you at a time. Decision 88.
- **App: TODAY** (`2/apps/today.sp`, 157 lines, first in `2/apps/index.html`). One card the height of the screen: which
  app and how many are left, why it's here in one plain line ("Due 09APR2027, 10 days late, with Luc Gagnon"; "Answered,
  to close, with you"; "P80 finish moved later, from 14NOV2028 to 28NOV2028, since you last looked"), the record as every
  app can show it, and at the bottom in thumb reach its app's own actions as big buttons (Close, Approved, Rejected, the
  submittal's four results, an action's Done; the boxes an action needs drawn above them), then Later and Skip. Swipe left
  skips, right puts it away until the next working day (a `later` record of yours); a tap shows all of it and its history
  from the change log. It asks the RFIs (with you or late), submittals (waiting on review), punch (done, to check), changes
  (pending), meeting actions (open, due by today) and PATH (its P80 against your `looked` record). It ends: "That's
  everything for today", done, later and skipped app by app, and a way back through the skipped ones; nothing loads after.
  Live: an RFI closed in the open RFI app leaves the open feed (round 12's channel).
- **Shared, not copied.** Moved from PULSE to the view words (`2/host/view.sp`): `commands` (an app's actions found from
  its page), `act` (one done, its app's own events) and `begin-as`; PULSE now uses them (21 lines out of it). New view
  words: `record-view [r, labels, today, all]` (a record shown one way: heading, status, due and late, the ball, fields
  under their labels), `swipe` and `thumbs`. Host (`worker.js`, +3): `"rfis" field-labels`, CORE's labels from
  workspace/apps.js (PULSE's own label table is the next to go). Ring 2: `as-id` (a name in an id; PULSE's seen-id uses
  it). Ring 3: `ball` gives an action item's owner while it's open (it stopped with no trade field). Tab (`tab.js`, +9):
  a column with `left`, `right` and `tap` follows a sideways drag and sends one (pointer capture, so a drag that leaves
  the card still lands); `tab.css` +8. Change orders' Approved and Rejected send `result`, not `is` (a button saying `is`
  is a choice, so PULSE and TODAY couldn't see them). 288 lines added, 31 removed (157 of them TODAY).
- **IDE.** Not done this round (the app and the shared words took it); the dogfooding was skipped too.
- **Tests.** `node 2/sprout/tests.js`: TODAY's tests cell, 11 steps on both engines (which of CORE's records need you and
  the plain line for each kind, Skip, Later's record and the next working day, the forecast's three lines, Seen, a box
  typed for an action, the card drawn, the end's counts); its begin through the real loop. Site suite, TODAY on a phone:
  every card swiped through to the end with counts by app, Later kept after a reload, an RFI closed in the RFI app leaving
  the open feed live, a card tapped open with its history and closed with its app's own Close, shown Closed in the RFI app.
  `node 2/sprout/tests.js`: all 330 pass; site suite: all pass but the expected line about source/files.json.
  Found by it: a mouse drag that ended outside the card never let go (pointer capture now), and the end's `later` count
  was the host's `later` word sent to a cell (renamed `away`). Found in the screenshots: the actions sat under the fold
  (now in the thumbs row with Later and Skip, which are quieter).
- **What 1.0 still does better.** Its Home's what-needs-attention covers more kinds (permits, inventory, commitments,
  holds on work) and the outbox; TODAY's who-is-you is the contractor's side (the ball's "us"), not the person signed in.
- **Open questions.** Should "waiting on your review" mean the reviewer is you (the person signed in), once people have
  roles? Is the next working day right for Later on a site that works Saturdays? PATH's P80 is read from PATH's state
  (`plan said p80`): a host word for "what this app says it is" would hide the field names.
- **Reflection.** Learned: an app's buttons are a full contract: a feed, a chat and a phone card are three readers of one
  page. Library next: ring 3 the CORE labels for history-of (it still takes each app's own table). Editor: unchanged this
  round; still painful, a long page with no find. Awkward in Sprout: a field named `record` read `id` from the cell being
  made, not from the message (the round-17 shadowing again), and `n later` sent the host's `later` to a cell instead of
  reading my local. Almost copied: PULSE's command finder (moved instead). 1.0 still does better: the breadth of Home.
- Next revision: who "you" is from the person signed in (their contact and role), the RFIs sent to them and the
  submittals they review, and the boxes an action needs (an RFI's answer) tried in the site suite.
### Round 22: the project home, revision 1, and Find (06DEC2026)
- **Project home** (`2/apps/home.sp`, first in the list of apps; Basecamp's home). One calm page for the project in view:
  a tile per app, two across on a phone, each with its few figures now, values right-aligned in tabular figures, late
  red, nothing green (RFIs 4 open, 0 late, 2 with you; PATH finish 30NOV2028, P80 02MAY2029; change orders $6,400.00
  approved, $26,520.00 pending); under them what changed since you last looked (from the change log: which record,
  added, changed or taken out, by whom, when; Seen keeps the reader's mark as a `seen` record), and the project picker.
  The figures are each app's own: every app page gained a one-line `summary` cell (its state → `[[value, words], …]`),
  worked out by running that app's begin through the host. Live: the home's turn reads every kind its apps read, so a
  write anywhere (another tab, CORE) sends it begin again.
- **Find** (Slack's quick switcher), on every 2.0 page: Ctrl-K or ⌘-K, or Find in the top bar on a phone. The worker
  finds what's typed among the list of apps and in the store's FTS5 index (people are CORE's contacts there), apart
  from the page's turns; the view word `switcher` draws it over the page; Enter opens the first, arrows move, Escape
  closes. A record opens in the first app whose page reads its kind, sent `show` with its id (the RFI app opens it on
  its own; PULSE, its thread; others land on the app): an id typed in full first, then those an app shows, then the rest.
- **Moved, not copied.** PULSE's `opened-app` is now the host's `"rfi" begun-with e`, the one way a page opens another
  app: the home's tiles use it, and, merged with round 21, so do the view words `commands` and `act` (they take the app's
  begun state; round 21's `begin-as` is gone) and with them PULSE and TODAY;
  PULSE's `apps-in` is gone: every begin event carries the list of apps from `2/apps/index.html`, the one list (the
  host already parsed it for PULSE; now the switcher uses it too). The FTS5 query building moved from `engine/store.js`
  into the store's worker (`search`), so CORE and 2.0 share one. New view words `link` (a real link: a tile, a found
  record), `tile` and `switcher`; host words `begun-with` and `changes-since`; the shell's `&show=`.
- **IDE.** Find works in the editor too (every page with the shell's top bar): any app, record or person from the editor.
  Not dogfooded in the editor this round (written as files; the short round went on the host).
- **Tests.** `node 2/sprout/tests.js`: 329 (the home's tests cell: tiles, changes said, Seen; its begin through the real
  loop). Site suite: two phone tests (the home: first in the list, tiles, right-aligned tabular figures, nothing green,
  an RFI raised in another tab shows at once, Seen kept after a reload; Find: ramp finds rfi-004, punch the Punch list
  app, Escape, Ctrl-K rfi-004 Enter opens it on its own); all passed but the expected source/files.json line (421 ok).
  The suite's fuller store found that an id typed in full must come first, whatever the ranking says. Lines: about
  250 added (61 the home's page), 35 removed.
- **Open questions** (the assistant's). The home's begin runs every app's begin (about 2 s in the worker on the cloud
  machine, PATH's 500 runs most of it), again on every write: should summaries become queries (queue item 3) or be
  kept by the apps as derived rows? Should Find look only at the project in view (as the apps do) or the whole store
  (as built)? `dollars` shows cents ($6,400.00); is a whole-dollar figure better on a tile?
- **Reflection.** Learned: an app's page already knew its figures; asking it (`summary`) beats a second copy of each
  rule on the home, and the loop's read-tracking made the home live for free. Library next: ring 3 `figures`-style
  helpers once three summaries share a shape (count of keep). Editor: Find helps jump between pages; still painful:
  editing nine apps' pages for one shared cell is file work, not editor work. Awkward in Sprout: a host word can't be
  written in Sprout above the rings (begun-with had to be JavaScript, since words are found where they're written).
  Almost copied: PULSE's opened-app and the app list parser. 1.0 still does better: its dashboard draws from one
  query per figure, instantly.
- Next revision: the home's figures from indexed queries (or derived rows), not every app's begin, so a write costs
  milliseconds.

### Round 23: Monthly report, revision 1 (06DEC2026)
The owner: build more cool shit; this one the monthly report as a live notebook (Jupyter's way, decision 85's small
values). Decision 91.
- **App: Monthly report** (`2/apps/report.sp`, 229 lines, listed in `2/apps/index.html`). One project's report to the
  owner in six parts (progress against PATH, cost, RFIs and submittals, risks and open items holding work, safety, next
  month's critical activities), each with its live figures and the writer's words. 18 figures: the finish, P50 and P80
  and what moved (since the last issued report from the change log, else each activity against its baseline: "Stair,
  landing and ramp: finish 27APR2027 in the baseline, 29APR2027 now"); approved and pending changes, contingency known
  (open risks' cost × chance) and unknown (budget × the company's contingency factor, factor-contingency-design); open
  and late RFIs, average days open, the oldest, open and late submittals; open and high risks, the open items holding
  work with what a week's wait costs a day; toolbox talks and signatures, safety observations this month; critical
  activities in the next 22 working days. Each figure is a small value [part, key, label, value, rule, from]; tapped, it
  shows what it was worked out from (the rule, then each record). The figures are worked out again when a kind they
  read changes (begin again). PATH's figures come from PATH's own page run in the report's turn (300 runs, each open item
  priced), never a copy of its cells. The words are the writer's (a box per part, kept as a draft record of 2.0's kind
  `monthly-reports`); Propose a paragraph gives the assistant's card (plain rules, said so), Apply or Dismiss. As of a
  date (a date box); Issue keeps the figures, finish and words in the record, frozen; issued reports are listed and read
  as they were. Print or save as PDF through the browser's print, with a print layout: only the report, the notice and
  the copyright line, figures as plain text, the words as paragraphs.
- **Shared, not copied.** View words (`2/host/view.sp`): `live-figures` (a notebook's cells: figures as buttons, the
  why under them) and `prose-box` (paragraphs typed). Tab (`2/host/tab.js` +4): the prose box as a text area, and
  `ask`'s `print`; `tab.css` +12 (figures, the why, print). PATH's figures through `"path" app` (PULSE's way). Nothing was
  copied from PATH: its `planned`, `price` and plan are called as they are.
- **IDE.** Found by dogfooding: a key typed in the report's `part-box` took 240 ms at the median and up to 2 s, because
  every keystroke ran the tests cell (downstream of nearly every cell; its 16 steps work the figures out again). Now a
  check while typing leaves the tests cell as it was (the host word `check-typed`), and the editor checks in full when
  typing rests (`2/editor/editor.sp`'s `rest`; `2/host/worker.js`, a flag that the tests are owed). The same 65 keys,
  key to view drawn on a phone (software Chromium): median 239 → 153 ms, worst 2,036 → 669 ms. A tests.js check: the
  counter's update broken while typing leaves its tests as they were; at rest they run and the mistake shows.
- **Dogfood.** The empty part of a draft ("Nothing written.") was typed into `part-box` through Edit at iPhone size
  (65 keys), saved as version 2; the same text is in the file. Painful: the key timing above; and Edit's first tap
  showed the app again before the editor's cards came (a test must wait for the cards, not the next view).
- **Tests.** `node 2/sprout/tests.js`: 330 (the report's tests cell, 18 steps on both engines: every figure's value on
  CORE's records with PATH's figures given, what moved both ways, writing, a proposal applied, issuing frozen while the
  live figures change, Issue refused with everything in view, a date refused, the card and the issued draw; its begin
  through the real loop; check-typed). Site suite, a new phone test: open from the list (notice, no sideways scroll), a
  figure's why lists its RFIs, the narrative written, the cost paragraph proposed and applied, issued, reload: the
  issued report has its words and figures and no boxes, and an RFI raised in the RFI app moves the live draft's count
  while the issued one keeps its own (Open RFIs: 4 issued, 5 live). Site suite: 420 ok, the only failure the expected
  source/files.json line.
- **Found on the way.** `if (live and card)` (a bare name on `and`'s right) silently never drew the card; written `(card)`
  it works. The site suite's risk made in CORE's form (likelihood as typed, no impact) stopped the report's begin
  (`"" * 5`): risks are read through `num` now, and a tests step holds it. The first cut of the rest check cleared the
  pulse of cells that had just run and split a card still being typed; a check of the same text now keeps what ran
  last, and rest goes through `typed`, so both editor site tests pass again. The compiler's message for `class :` on a box that has a class was exactly right ("to change it, write
  class := ...").
- Lines: about 310 added (report.sp 229, test.cjs 25, decision 20, view, tab, css), 7 changed; nothing removed.
  Two phone screenshots in 2/log.html's 06DEC2026 strip.
- **Open questions.** As of from the change log needs the log in the demonstration's dates (its times are this device's
  clock): wait for undo and as-of? A page requiring `apps` is sent begin again after its own writes, so each paragraph
  saved works every figure out again (about 1.6 s with PATH): should begin again say which kinds changed? Unknown
  contingency is the company's factor on the budget; should approved changes draw it down (the owner's contingency
  or the contractor's)? Who issues (approval, as Save)?
- **Reflection.** Learned: once a figure is a small value with its rule and records, "traceable" and "frozen" are the
  same thing: keep the value. Library next: ring 3 a `month-of` and `plural` (both written here; the second app to need
  them moves them). Editor: better (tests wait for rest); still painful, the 1.6 s begin again when the app writes, and
  no way to see which cell is slow while typing without the profiler open. Awkward in Sprout: `and` with a bare name on
  its right reads wrong with no error; a `{` can't be written in a text, so figures can't be holes in the prose.
  Almost copied: PATH's network and forecast (called through its page instead) and PULSE's `opened-app` line (written
  in place; a shared word when a third page drives an app). 1.0 still does better: its reports have more types (a
  portfolio summary, requirements, the look-ahead), choose their sections, and copy as text.
- Next revision: figures as holes in the writer's prose (`[[finish]]`), the as-of from the change log, and begin again
  that says which kinds changed so a paragraph saved doesn't run PATH again.

### Round 24: PULSE, revision 2: a chat that reads well (06DEC2026)
The owner: Trello, Claude, Excel and Slack UIs; this round PULSE as the best of a chat and Slack, in TaskIAP's calm style.
- **App: PULSE** (`2/apps/pulse.sp`). Channels and record threads in a side list with how many are new (a drawer on a
  phone, with today and the project pick); a record's thread opens beside the channel on a wide screen and over it on a
  phone, with Back. Messages in turns (an initials badge, who, the 24-hour time; the next message by the same person the
  same day joins the turn), a line for each day (DDMMMYYYY), a New line before the first unseen message and a pill that
  jumps to it (what a reader had seen is kept per thread as it opens; sending clears it). Prose for what's said: ids as
  small chips in the text that open their thread, @mentions marked; a command as a monospace block; a record's live
  card once, on the last talk, reply or proposal naming it (not on every mention); the assistant's way of answering
  beside the time instead of in its name. A proposal is a card with the command and Apply / Dismiss, then Applied or
  Dismissed. Seen it is a reaction, kept as a message (kind reaction, reply-to the one seen, once a person), counted on a
  chip; a reaction isn't counted as unread. The box grows as you type; the / and ? and @ hints are a menu above it; / ?
  Photo Place and Send sit under it; Working shows (after a quarter second) until an Enter-sent message is answered.
  A report's table keeps its header as it scrolls; CSV shows as a monospace block. Tests cell: three steps more (the
  page is three parts; avatar and day-divider; a thread in turns with days, New and one turn).
- **Shared (view words and host, not PULSE's).** `2/host/view.sp`: avatar, message, day-divider, prose, sides,
  text-area, pill, and a column's follow. `2/host/tab.js`: text-area (a growing text area: Enter sends, Shift and Enter
  a new line), prose (links as chips, marks), anchor and jump, follow (the newest kept in view by what scrolls it), and
  body data-working. `2/host/tab.css`: tokens --soft, --tint, --mono, --quick (light and dark), the conversation's styles
  (each scrolls on its own on a wide screen: the window doesn't), motion (a message slides in 160 ms; the drawer and a
  thread slide; none with reduced motion). The old mine / reply bubble styles are gone.
- **Tests.** Site suite: PULSE's selectors moved to `.composer textarea`; on a phone the project pick is in the drawer,
  so the test taps Threads first. Screenshots: `2/log/06dec2026-pulse-chat-*.jpg` (phone and wide, light and dark).
  `node 2/sprout/tests.js`: all 326 pass. Site suite: 419 ok, the one expected failure (source/files.json out of date).
  Lesson: a suite's server must be checked as its own (a port another agent's server held served the old PULSE).
- **Lines.** In code, 216 added and 61 removed: pulse.sp +85 −39, tab.css +91 −9, tab.js +20 −9, view.sp +16, the test +4 −4.
- **IDE.** None this round (the round was scoped to PULSE's look); the text-area word is ready for the editor's console.
- Open questions: should Seen it be offered on the assistant's and the apps' replies too (now only on another
  person's talk)? Two boxes (channel and thread) like Slack, or one in the pane in front (now one: simpler, no shared
  draft)?
- Next revision: the model path joined to PULSE's worker (decision 85, point 4), its answers streaming into the prose.

### Round 25: blocks, revision 2: amazing, measured (06DEC2026)
The owner: make the blocks editor amazing, best first, measured and honest; mid-round, first: the editor on the daily
report's page, iPhone dark mode, "Bad design". Decision 92.
- **"Bad design", fixed first** (`2/editor/editor.sp` `card-of`, `says`, `broken-at`, `draw`; `2/host/tab.js`, `tab.css`).
  Reproduced on a phone in dark mode: a mistake typed into daily's `change` cell put the same red chip "stale: the page
  doesn't read yet" on all 48 cards, notes included, and the key bar showed line 46's value; the mistake itself was
  nowhere. Now one banner on top ("Line 49 doesn't read: … Go to line 49"); the card typed in marked once (red edge, the
  mistake under its code; when typing, the page read before the edit, so the mistake is in that card wherever the reader
  noticed it); the key bar says the mistake before a line's value; the other cards only dimmed by their frame (no chip,
  no opacity, so their words keep AA contrast); notes never dimmed. A stale chip ("waits for x") is no longer red. A
  mistake in a closed card shows under its line, wrapped (it was hidden on phones). Code lines that go past the right
  edge fade there. Placeholders use the muted colour (AA). Every token pair measured: 4.6 to 17 in light and dark.
  Why the live page didn't read: every shipped version of daily since round 7 reads (checked against today's reader and
  compiler); the screenshot's key bar means a card was being typed in, so it was the edit (or a draft kept in that
  browser) that didn't read, not the page. A test now checks that every shipped page reads in the editor, with no
  mistakes. Before and after (iPhone 13, dark): in the scratchpad, `before-card.jpg` and `after-card.jpg`.
- **A palette that teaches, in the host, at once** (`2/host/tab.js` `palette`, `reachOf`, `peekFor`). The palette was
  worked out in Sprout on every tap (52 to 266 ms); it's completion, which already lives in the host for typing, so it's
  drawn there now from the words the view already carries: 6 to 28 ms from the tap (software Chromium, iPhone 13
  emulated, other suites running). One `reachOf` for typing and blocks. Fits first: in a path, the fields of what the
  step before gives (s → today, items), then its kind's words; else the tapped word's family (heading → the view's words),
  then names in the cell, the page's cells and the rings' words; each with its example or value, and, a turn later, what
  it would give right here with the app's real values (`para` → a para "Count: 0"; `today` → "04DEC2026"); a few
  letters find; arrows and Enter on a keyboard. The editor's part shrank to one event, `peek` (texts run with
  `run-step` against the preview's state, nothing carried out); `pick`, `find` and the Sprout palette are gone.
- **Never a broken program** (`2/sprout/blocks.js` `rules`, `edit`). A held slot takes only a cell; `if`'s cell keeps
  [when true, when false]; match's cell keeps its pairs; each refusal says what, where and a fix, and nothing changes.
  An empty held slot says what it needs ("needs a cell to keep", "needs [when true, when false]") and is tappable, with
  `[x | x]` and `[]` offered; the page keeps running its last good version meanwhile. No shipped page breaks a rule.
- **Inspect** (Smalltalk). Tap any chip of a path: what each step gives now (s: 2 fields → items: 3 records, the last
  open with its fields, as a table); tap a ( ) reporter's edge: its value; a row's grip: what the row gives. A draw or
  helper cell's first input stands for the preview's state, so its paths run.
- **Height.** In a cell of more than 24 rows, long rows fold to one line (their text and value; tap to open, fold to
  shut); a row holding a body stays open and its own rows fold; rows of values only draw compact. Toolbox talks' tests
  cell: 9.1 screens open with the new thumb-sized targets, 0.8 folded (text: a third of one).
- **Feel.** Chips 40 px and grips 36×44 on a touch screen; hold a grip a third of a second to lift a row: the rows around
  it slide to make room, a line marks where it lands, and let go it settles there before the page answers (no jump);
  hold a palette word's grip to drag it onto any slot; Escape closes, Ctrl/Cmd Z undoes, Shift redoes; screen-reader
  labels on rows (text and value), paths, the palette and its words; dates as DDMMMYYYY in chips, values, the inspector
  and every table (`sheet.js`'s `dmy`, shared, now replacing every ISO date in a text).
- **Taps against typing** (iPhone 13 emulated, blocks only, checked equal to the text typing gives): a new case in the
  punch list's update, `"all-levels", (state level := "all")`: 8 taps and 19 keys = 27 (the card, Blocks, the level
  pair's grip, Copy row, the copy's key, type `"all-levels"` Enter, `event`, the whole path, type `"all"` Enter) against
  about 39 typing (the card, a tap to the line's end, Enter, 36 characters). Round 18's: 17 vs ~31, 2 vs ~7, 5 vs ~6
  stand. The case wasn't kept: nothing sends it yet, and a case nothing sends is cruft.
- **Timings, honest.** Palette open 6 to 28 ms (was 52 to 266). A block edit from tap to blocks drawn: on the counter
  and punch-list pages 89 to 216 ms; over the punch app (live records) 98 to 434 ms, the same as a keystroke there (112
  to 247 ms): the cost is the page's check and preview on each edit, not blocks (the worker's last slice ~35 ms; the
  view patched in 2 to 5 ms, now in `data-drawn`). Over the 100 ms budget on this software Chromium; see questions.
- **Tests.** `node 2/sprout/tests.js`: 334, was 331 (the round trip over every cell still exact; slot rules and refusals; no
  shipped page breaks a rule; every shipped page reads in the editor; the editor's tests cell: peek, the three card
  states while a page doesn't read). Site suite, on a phone: the palette drawn in under 100 ms with the view's words first
  and a para's preview; para put in; a path's steps with values, dates DDMMMYYYY and s's fields first; a typed mistake:
  one banner, the card marked, the key bar, no stale chips, notes not dimmed, mended and gone.
- Lines: about 320 added, 125 removed (the Sprout palette, `pick` and `find`, the opacity rule, the red stale chip).
- **IDE.** This round was the IDE.
- **Open questions.** The reader's message for an unclosed bracket ("this indent lines up with no line above") names a
  line after the real one and gives no fix: the reader is another round's (`read.js`); worth a better one. A block edit
  over a live app is 100 to 400 ms: should an edit check only its own cell first and the page after (a stale preview for
  a moment)? Should a big table in the inspector open folded?
- **Reflection.** Learned: the palette is completion, so it belonged where completion already was; the page only needed
  to answer "what does this step give", one event. A slot rule is a sentence over the reader's tree, not a type system.
  Library next: the view words need notes with examples (the palette shows them bare). Editor better: much, for reading a
  cell (fold, inspect) and finding the next word; still painful, a new structure is typed, and every edit pays for the
  whole page. Awkward: `if` with one branch reads naturally and is a mistake. Almost copied: a second date formatter
  (sheet.js's shared instead). 1.0 still does better: Xtrůd's text editor's speed on a big file.
- Next revision: an edit that checks its own cell first (under 100 ms over a live app), and new steps from the palette
  (a row added with a word, not only copied).
