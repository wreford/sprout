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

### No UI smells (the checklist)
The owner, 07DEC2026, after the guide "LLM UI Smells & How to Avoid Them" (its best parts, in our words). Before a
screen ships, check each:
- Motivated: every flourish shows a state, an order (what matters most) or the next action; otherwise it goes.
- No eyebrows: no monospace or tracked capitals above a heading.
- No leaks: the screen never explains how it's built or the brief it came from (a worker, the loop, a record kept,
  found from its page, plain rules, a decision's number, a field's internal name, the server's state); say what it
  means for the person.
- Badges only for what's unusual: no chip for a normal or permanent state (0 late, today); nothing pulses unless
  work is in flight.
- No cards in cards: separate with space, rules and type.
- No emoji or symbols in controls and headings.
- Literal, humble copy: no slogans or jokes in warnings, no hint that repeats its button, no disabled button labelled
  with an instruction.
- One deliberate accent (blue: chosen, a link, the next action); red only for late or wrong; green only for a
  satisfied constraint; no decorative gradients.
The audit of 07DEC2026 (every 2.0 screen, phone and desktop) found 34: 10 leaks (the time bar's "Saved: seen-someone
added" and the demonstration's records shown as your change, on every app; plain rules and no model connected in
PULSE's name, its answers and the report; Saved as decision-N; a worker and SQLite in the editor's, the apps' and the
front page's intros; "Worked out or kept as it is"), 16 badges for normal states (today on 11 screens, 0 late on 4,
$0.00 rejected), 2 nested boxes (code inside a notebook card; the 1.0-to-2.0 table's cards), 2 tracked labels (day
divider, avatar), 1 symbol in a control (✓ Seen it), 2 of copy (Here be dragons, in red; a vague "costs") and a
second accent (purple for 2.0 only). All fixed in shared places: the view words today-label and counts, the time bar's query, tab.css.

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
2. The held-brackets trial: `[ ]! = ( )`, `~( ) = [ ]`, one memo rule with versions, effects at most once a turn (built on trial: round 27; the owner judges it).
3. Queries instead of loading everything: indexes on the fields that matter (project, status, due, who has the ball);
   the cell words over stored records (keep, sort-by, count-by, sum-by, group, find, index-by, unique, totals by tag)
   with SQL copies held to the Sprout by tests; PULSE's reports as one query each. (Was 4. The lab, 06DEC2026: at
   10,000 RFIs reading the kind into cells takes 122 ms in Chromium before any work, an indexed question 1 to 7 ms;
   it needs nothing from our build. Ring 1's sum-by goes over the items once a key: make it one pass.)
4. Undo and as-of from the change log, for every app at once. (Was 9. The lab: a few queries over the log and its
   index as they are, 0.1 ms for a record as of a date, 28 ms for a project's open RFIs over 100,000 changes, undo a
   new change in 2 to 3 ms; order by the log's number, never the device's clock.) Built 06DEC2026: the time machine,
   decision 94.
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
Each is measured on the owner's phone before and after. The lab's verdicts (2/lab/, 06DEC2026) moved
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
   (Since 06DEC2026 each entry is its own file, docs/rounds/NN-name.md, with one line in the index under Rounds.)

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

Each round's entry is its own file in `rounds/`, one line each here, in round order.

- [Round 1](rounds/01-rfi-revision-1.md): RFI (05DEC2026)
- [Round 2](rounds/02-rfi-revision-2.md): RFI, revision 2 (05DEC2026)
- [Round 3](rounds/03-rfi-revision-3.md): RFI, revision 3 (05DEC2026)
- [Round 4](rounds/04-meeting-minutes-revision-1.md): Meeting minutes, revision 1 (05DEC2026)
- [Round 5](rounds/05-punch-list-revision-1.md): Punch list, revision 1 (05DEC2026)
- [Round 6](rounds/06-submittals-revision-1.md): Submittals, revision 1 (05DEC2026)
- [Round 7](rounds/07-daily-site-report-revision-1.md): Daily site report, revision 1 (05DEC2026)
- [Round 8](rounds/08-change-orders-revision-1.md): Change orders, revision 1 (05DEC2026)
- [Round 9](rounds/09-one-store.md): one store (05DEC2026)
- [Round 9](rounds/09-one-store-design.md): one store, design (05DEC2026)
- [Round 10](rounds/10-schedule-core-in-sprout.md): the schedule's core in Sprout (06DEC2026)
- [Round 11](rounds/11-editor-used-for-real.md): the editor, used for real (05DEC2026)
- [Round 12](rounds/12-live-both-ways-and-drafts.md): live both ways, and the editor's drafts (06DEC2026)
- [Round 13](rounds/13-rfi-revision-4.md): RFI, revision 4 (06DEC2026)
- [Round 14](rounds/14-path-revision-1.md): PATH, revision 1 (06DEC2026)
- [Round 15](rounds/15-ide-built-into-sprout.md): the IDE built into Sprout, always available (06DEC2026)
- [Round 16](rounds/16-path-revision-2-hedge.md): PATH, revision 2: Hedge, and FMC at 1.0's level (06DEC2026)
- [Round 17](rounds/17-pulse-revision-1.md): PULSE, revision 1 (06DEC2026)
- [Round 18](rounds/18-blocks-experiment.md): blocks in the editor, an experiment (06DEC2026)
- [Round 19](rounds/19-joined-cells-and-genes.md): [x, y] is [x] .. [y], and genes (06DEC2026)
- [Round 20](rounds/20-path-revision-3-what-if.md): PATH, revision 3: WHAT-IF (06DEC2026)
- [Round 21](rounds/21-today-revision-1.md): TODAY, revision 1 (06DEC2026)
- [Round 22](rounds/22-project-home-revision-1-find.md): the project home, revision 1, and Find (06DEC2026)
- [Round 23](rounds/23-monthly-report-revision-1.md): Monthly report, revision 1 (06DEC2026)
- [Round 24](rounds/24-pulse-revision-2-chat.md): PULSE, revision 2: a chat that reads well (06DEC2026)
- [Round 25](rounds/25-blocks-revision-2.md): blocks, revision 2: amazing, measured (06DEC2026)
- [Round 26](rounds/26-time-machine.md): the time machine, undo, as of a date and what changed since, for every app (06DEC2026)
- [Round 27](rounds/27-held-brackets-trial.md): square brackets always hold, the trial; every field follows a copy; holding made less naive (06DEC2026)
- [Round 28](rounds/28-stress-test.md): Sprout 2.0 stress-tested: scale, fuzzing, turns, memory, odd input; findings ranked (07DEC2026)
- [Round 29](rounds/29-stress-fixes-1.md): stress fixes 1: the hang, one depth rule on both engines (decision 96), the loop's queue indexed (07DEC2026)
- [Round 30](rounds/30-divide-by-zero.md): dividing by zero is an error, then no step gives Infinity or NaN by any path (too big, sqrt, ln, exp, raised-to), on both engines and in WebAssembly (the owner, 07DEC2026)
- [Round 31](rounds/31-editor-redesign.md): the editor redesigned as a code editor: one code surface with a gutter, values at the line's end, a mistake underlined with its one-tap fix, the preview beside it at a desk and a tab away on a phone, keys on every button (07DEC2026)
- [Round 32](rounds/32-library-human-first.md): the library, human first: is-in, else, find, sort-by, take-until, total-of, cases, allowed, trigonometry, due-field; the apps rewritten with them; llms.txt made from the rings (10DEC2026)
- [Round 33](rounds/33-pure-and-sql.md): words found pure and their answers remembered (decision 98); keep, sort, take, #count and sum-by over stored records as SQL when they translate exactly, measured at 100 to 100,000 (decision 99) (10DEC2026)
- [Round 34](rounds/34-uncertain-numbers.md): uncertain numbers as a library: tri, pert, ±, normal, the gene, read at P50 and P80 (decision 107; 12DEC2026)
- [Round 35](rounds/35-sprout-batch-1.md): Sprout's first batch of fixes, eighteen problems and the uncertain-number core rulings, tagged sprout-2.0-beta.0 (decision 108; 13DEC2026)
- [Round 36](rounds/36-sprout-design-batch-1.md): the design of 15DEC2026, batch 1: `--` comments and one message after `:` and `:=`, the migration tool, 1,900 places bracketed (decision 125; 15DEC2026)
- [Round 37](rounds/37-shown-beside-the-product.md): Bootcamp, the best half of the field notes (every post read and scored, 60 chosen, lists generated) and the lab's ten best experiments shown beside the product; Edge checked (decisions 126 and 127; 16DEC2026)
- [Round 38](rounds/38-the-home-as-the-dashboard.md): the project home is the dashboard, first slice: charts in the apps' tiles, Arrange kept per person as a record, the wall's look-ahead strip and announcement (decision 128).
- [Round 39](rounds/39-harbour-island.md): Harbour Island, the demonstration's headline: eight projects on a reclaimed island with a tunnel to the shore, their schedule and logic, a 24-element site model seeded with the demo, versioned demonstration data; Bootcamp set on the island and renamed; nothing nuclear on the site (decisions 130, 131).
