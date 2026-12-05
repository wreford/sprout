# Fifty rounds: TaskIAP 2.0, one app at a time

The owner, 05DEC2026: make good choices and continue: an editor improvement, a Sprout 2.0 improvement, a library
improvement, an architecture improvement, testing, a CORE improvement, and an app; repeat 49 more times (50 apps).
Every choice below is the assistant's unless marked; each round is published only after the full suite passes. The
owner can stop or redirect at any round.

## How a round works
The owner, after round 1's start: shorter rounds; each app has 10 revisions. So 500 short rounds (50 apps × 10).
1. One agent does a round in the main checkout in about 25 minutes: one revision of the app, plus one other part in
   rotation (revision 2 the editor, 3 Sprout 2.0, 4 the library, 5 the architecture, 6 testing, 7 CORE, then 8 to 10
   round again from the editor). Round 1 did all seven parts at once, to set up the shell.
2. Small pieces, KISS; at any choice that isn't clearly best it picks the simplest safe option and records the
   question here, marked as the assistant's.
3. The assistant checks it, runs `node 2/sprout/tests.js` and the site suite, commits and publishes, then starts the
   next round. Each round adds its entry below, ending with the next revision in one line.

## Where 2.0 apps live
`2/apps/<name>.sp`: a Sprout page (title, kind, requires, start, update, draw), run by the 2.0 host, its records in
SQLite through the loop, with the demonstration disclaimer and the copyright line. Synthetic data only.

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
2. Records: `r save` inside update (an effect, carried out when the turn commits; records are only ever added) and
   `"kind" records` to read the latest of each. The host's first event is `[on : "begin", today : "2026-12-05", …]`;
   the app reads its records there and saves its made-up ones when there are none. Synthetic data only.
3. Dates are kept as 2026-12-05 (they sort as text) and shown DDMMMYYYY; late is marked with a chip of class "late",
   never green.
4. Tests: every step of the `tests` cell must give true; `node 2/sprout/tests.js` runs it on both engines for every
   file in `2/apps/`. Test the update by sending it events (`(update [start .. [rfis : samples], [on : "close", id :
   "rfi-001"]]) rfis 1 status = "closed"`). Add one site-suite test (`parametricIDE/test.cjs`, beside the RFI one): on a
   phone, open the app from the list, do its main action, reload, find it saved.
5. Add a line to `2/apps/index.html`. The shell `2/apps/app.html?name=<name>` runs it, with the demonstration notice
   and the copyright line.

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
