# CORE: what it does

A specification of CORE, the workspace (`workspace/`), as it stands on 03DEC2026. It says what CORE does, not how it is
coded, so a new architecture can be built to it. Behaviour was read from the code (`workspace/*.js`, the parts of
`engine/` CORE relies on) and checked against the end-to-end suite (`parametricIDE/test.cjs`). Each block ends with
the tests that check it, or says untested. The black-hat lines are proposals only: the owner decides keep, change or drop.

How tests are named here: a short tag and the lines of `test.cjs` that hold it.

| Tag | Lines | What it checks |
|---|---|---|
| T-first | 1673-1681 | first visit: basic mode, eight apps, the welcome; the mode button shows everything and is remembered |
| T-walk | 1682-1696 | every app in the menu (expert mode, More apps included) opens, has content and the demonstration notice; Home leads with requirement-101; rfi-002 links both ways; a new action is kept in the store; search finds the tiebacks; Show hands the stair to Xtrůd |
| T-icons | 1697-1715 | each app has its own drawn icon, no emoji, no layout shift, desktop and phone |
| T-exp | 1716-1730 | the Experimental group; library roll-up and no self-holding; civil quantities and water |
| T-lab | 1731-1738 | fifty lab experiments draw; Good Friday 2027; FTS, toilets, rentals |
| T-sops | 1739-1747 | procedure text; an edit issues a new revision, keeping the old one |
| T-runnable | 1748-1753 | a step's Sprout check runs and passes |
| T-layer | 1754-1770 | a proposal changes nothing until applied; apply, undo; TRACE signed and chained; an approved procedure acts on its own with a why-chain; loop and depth guards |
| T-fmc | 1771-1793 | FMC determinism, cancellation, nothing stale shown as current, a PULSE progress record moves the P80 |
| T-cow | 1794-1818 | cost of not acting figures; liquidated damages on and off; a procedure proposes (never applies) an escalation |
| T-checks | 1819-1841 | Home's needs attention and menu counts come from approved procedures; a new revision waits; what holds work is procedure-07's |
| T-fx | 1842-1860 | forecast in the drawer, Gantt marks, change receipts, no-effect receipt, what-if on a proposal |
| T-imp | 1861-1874 | receipt Undo; the search finds actions; forecast report sections; no unnamed controls on five pages |
| T-minutes | 1875-1884 | freeform minutes kept, ids link back, Action: and Decision: lines become records |
| T-complete | 1885-1903 | one colouring and completion engine; Risk:, RFI:, Issue: lines become records |
| T-paste | 1904-1964 | PULSE share text pasted: proposals, skips, junk listed; applied reports in the app, search, links, drawer raw facts; report text works as minutes |
| T-cmd | 1965-1984 | command line reads and proposals; run_command same; query; bad command message; Ctrl K search |
| T-words | 1985-1999 | command words from the schema; type checks while typing; glossary terms; listeners, source, why, help |
| T-syntax | 2000-2022 | the record syntax (`'action-05 due tomorrow!`), verbs, working days, units, aliases, completion |
| T-delay | 2023-2033 | the time-related delay cost worked out when not given; typed figure wins |
| T-sqlread | 2034-2046 | SQL reads the store; writes to the store refused; rows become proposals; change log; FTS index |
| T-geo | 2047-2086 | PULSE reports and Xtrůd sites in the store; SQL spatial examples (mostly outside CORE) |
| T-fts | 2087-2107 | full-text search: stems, accents, phrase, NOT, scope, edits, deletes, marking, bad input |
| T-sqlwrite | 2108-2138 | UPDATE, INSERT, DELETE become proposals; apply and undo; attach a .sqlite file read-only |
| T-memory | 2139-2165 | no private file system: banner, in-memory SQLite saved to IndexedDB, backup, old records moved in; no WebAssembly message |
| T-error | 2166-2173 | a CORE script error shows one notice; the ResizeObserver notice is ignored |
| T-bridge | 2195-2200 | CORE changes a named number in an Xtrůd model and undoes it |
| T-edit | 2208-2221 | in-place edit of a status, link and unlink both ways, a minutes line, delete and Undo |
| T-3d | 2222-2229 | a 3D chart made in Xtrůd matches its table |
| T-agree | 2230-2246 | an Xtrůd change turns requirement-201 Met in an open CORE tab; a CORE schedule move reaches Xtrůd |
| T-room | 2247-2260 | Plan it opens the planning room; its changes and Xtrůd's come back into the schedule |
| T-kcr | 2272-2288 | board drag to Done, add a card, calendar drag, seven report types |
| T-sched | 2289-2304 | Gantt bars, logic and slips; what an activity waits on; what an RFI holds up; a moved bar logged |
| T-budget | 2305-2318 | budget builder options and lines; toilets with crew; winter; a factor moves it; modules board |
| T-noerr | 2739 | no page errors across the whole run |

---

## 1. CORE as a person experiences it

CORE is one web page with a menu of apps down the side, a bar across the top and the work in the middle. The top bar
holds the project selector (every portfolio, one portfolio, or one project), Search everything (Ctrl K), a Demo chip,
Reset the demo (only once something was changed), the Basic or Expert switch, light or dark, and Customize. A first
visit opens in basic mode on Home with a welcome: eight apps in three groups (Today: Home, Changes waiting; The plan:
Schedule, Forecast; Open items: Action log, RFIs, Requirements, Risks). Expert mode shows every app in eleven groups,
with the less used ones folded under More apps, plus links to the other tools (source code, Xtrůd, the planning room,
PULSE). Each app in the menu shows a count of what the procedures say needs attention in it (for Changes waiting, how
many changes wait). Home says what needs attention today, as the approved procedures see it, beside the plan and the
forecast. Every record is one id in lowercase words (rfi-002); clicking any id opens it in a drawer on the right, where
every value can be changed in place and every link is shown both ways. The command line (Ctrl K) finds apps, records
and actions, and runs Sprout commands: reads print, writes become proposals. Changes waiting is the one queue where
proposals from assistants, procedures, SQL, the command line and pasted field reports wait for a person to apply them
one at a time; each one applied goes into TRACE, a signed, chained record of who proposed it and who applied it. After
any change, a card at the foot of the screen says what it did to the forecast, with Undo.

---

## 2. Behaviour shared by every app

### 2.1 Shell, routing and navigation

- Address: `#/<app>` opens an app; `#/<app>/<record id>` opens the app with that record's drawer. For the Lab, the
  Component library, Procedures and Forecast, the second part selects within the app instead of opening the drawer.
  An empty address goes to the start app chosen in Customize (Home by default). An unknown app id shows Home.
- `?p=<project or portfolio id or ALL>` in the address sets what is in view and remembers it.
- `?embed=schedule` or `?embed=calendar` (used by Xtrůd and the planning room) shows only the schedule, calendar or
  board, without menu or top bar; any other address is replaced by the schedule.
- The page title is `<App name> · TaskIAP CORE (demo)`; Changes waiting puts the waiting count in front.
- Each app page has a header: icon, name, an Experimental pill for that group, a one-paragraph blurb, a Help link to
  the manual (`/help/#core-<app id>`), and in expert mode a Code link to the source viewer.
- Opening an app (a different one from the last) raises an `opened` event on CORE's loop.
- Some pages keep their own state and are not redrawn when a record changes elsewhere: SQL, Lab, Field calculators,
  Import, Sign in, Ask Claude, Civil quantities, Civil water.
- Keys: Ctrl K or Cmd K opens the command line; `?` opens How it works; `/` focuses the list's search; Esc closes a
  modal, else the drawer; Enter on a focused row or card opens it; Alt with left or right moves a focused board card.
- How it works: a one-page help modal (records and links, what's in view, changing things, three ways to see a list,
  reports, the tools, basic and expert, the forecast, procedures, the source, keys).
- A CORE script that fails to load shows one notice (Part of CORE didn't load, which file, why, Dismiss); the rest
  keeps working. The ResizeObserver notice is ignored.
- Without WebAssembly, CORE shows only a message saying it needs WebAssembly (Lockdown Mode) and does not open.
- On opening, and whenever another tab writes them: changes to the schedule from Xtrůd or the planning room, requirement
  results from Xtrůd's model, and progress records from PULSE are taken in, each with a short toast (see 2.14).
- Tests: T-first, T-walk, T-icons, T-error, T-memory (no WebAssembly). The embed mode, `?p=` and the keys other than
  Ctrl K are untested.

### 2.2 Basic and expert modes

- Basic (the default, kept in this browser): the eight apps above; any other app opened by a link is listed under
  Also open; a note says how many apps exist and offers Switch to expert mode and How it works. Expert-only controls
  (marked in the page) are hidden: other views of a list, Columns, Add a field, planning and model buttons on a
  record, forecast settings, history, minutes form by hand.
- Expert: every app by group; the apps hidden by default sit under More apps (Metrics, Portfolio schedule, Trailer
  fleet, Offsite modules, Standard items, Estimating factors, Assumptions, Decisions, Submittals, Inventory, Permits,
  Punch list, Lessons learned, Organizations, Contacts, Opportunities, Interactions). The current app always shows.
  The menu also shows the scope picture (the site offices) when a modelled project is in view.
- Tests: T-first.

### 2.3 Records, ids and what is in view

- Every record has an id in lowercase words ending in a number (`rfi-002`, `requirement-201`,
  `construction-work-package-02.1`). One index holds every record by id across all kinds, including the kinds only
  special views own: portfolios, projects, milestones, components (the model), forecasts.
- What is in view: Every portfolio (ALL), one portfolio (its projects' records and the records it shares), or one
  project (its own records, what its portfolio shares, and the company's: records with no project). A record whose
  project is a portfolio's id is shared by that portfolio. Global apps (Lessons learned, Organizations, Contacts,
  Opportunities, Interactions) ignore the selector. The Trailer fleet also shows trailers placed (`at`) at a project in
  view or a site-office project it hosts.
- People are the names found in owner, by, raised, to, chair and pm fields; a person is also called by a word (their
  first name if unique, else the whole name hyphenated) for `@sam`.
- New record ids: the highest number in that list plus one, padded like the existing ids.
- Tests: T-walk (rfi-002 links), T-edit (a portfolio's project seen by the portfolio). Scope rules otherwise untested.

### 2.4 The register (every plain list)

Every app that holds a kind of record and is not special shows the same register screen:

- Header buttons: Export CSV; New (or, for Field reports, Paste from a text); the Schedule adds Plan it with the crews.
- View tabs: Gantt (activities only), List, Board (when the app has statuses on a stored field), Calendar (when its
  records carry a date the calendar knows). The view chosen is remembered per app.
- Headline tiles (per app, below): each a number with a note; clicking one filters the list to the records behind
  it, clicking again clears. Tiles are never green (red and amber stay).
- Risks only: a 5 by 5 heat map of open risks, likelihood up, impact across; a square filters to its risks.
- Toolbar: search this list (matches any text in the record), Any status, Anyone (owner, by or raised), Columns
  (list view: tick fields to show; As it was resets; kept per app), a count `n of m` and clear filters.
- List: an Id column, the title column first, then the chosen columns. When more than one project is in view and the
  app has a project field, a Project column is added. A row is marked late when its due field (app-specific) is past
  and its status is not a closed one. Money and numbers align right.
- Board: one lane per status in the order work moves (the app's flow, or by tone: not started, open, waiting,
  failing, done), plus any status found on records; a card shows title, id, due (late marked), value, project when
  several are in view, link count and the owner's initials. Drag a card, or Alt with an arrow, to move it to another
  status (logged as `Status: A → B (on the board)`). + Add a card at a lane's foot adds a record with that status.
- Calendar: the shared calendar (see Calendar app) limited to this list.
- New: a modal titled `New <thing> <next id>` asking for the title and the list's columns' fields (required title;
  selects for options and statuses; dates as DDMMMYYYY); Add it adds the record (to the project in view, or the site
  offices when every portfolio is in view), logs `Added in this browser`, raises `added`, and opens it.
- Export CSV: every field (by label) of the rows shown, as `taskiap-demo-<app>.csv`.
- Tests: T-walk (New), T-kcr (board drag, add a card, calendar drag), T-budget (modules board). Tiles, filters,
  columns, heat map and CSV untested.

### 2.5 The record drawer

Opening any record (any id, anywhere) shows a drawer:

- Head: app and id, the title (click to change), the status pill, close. A demonstration line.
- Extras above the fields by kind: a meeting's minutes; a field report's text and what it reported; a component's
  6D card (3D part and class, 4D activity and dates, 5D cost, 6D count) and Show it in the model; an activity with a
  model link offers Plan it and Open the model in Xtrůd; a planning meeting offers Open the pull plan; a WBS element
  lists what is beneath it; a portfolio shows projects, budget, shared records and Look at this portfolio; a project
  shows Look at this project, budget, forecast, finish and its summary.
- In the schedule: for an activity, its dates and status, slip against baseline, float or critical, and what it is
  waiting on (each with what it is); for anything else, up to six activities it bears on, flagged when it is needed
  before they start, and whether it is holding any up (until answered, approved, issued, on site or closed).
- Fields: every non-empty field, each editable in place with the control its type calls for (text, long text, select,
  status from the app's statuses, project picker, date typed DDMMMYYYY, number, person with a list, reference with
  every id). Enter or leaving keeps it, Esc puts it back. Read-only fields (field reports' raw facts) and worked-out
  statuses are shown but not editable, with a tooltip saying why. A yes-or-no field flips on click.
- Add a field: the empty fields wait under Add a field; choosing one opens it for editing.
- Links to: grouped by app, each with its status; × takes off a link the record holds itself. Link to… takes an id
  or a word and refuses unknown ids or ones already linked.
- Linked from: records that link to this one (worked out, never stored).
- Extras from other parts: the forecast box (an activity's forecast finish and criticality; an open item's cost of
  not acting).
- Why this exists: when a procedure made the record, the chain from what set it off, through each procedure step.
- History: every change logged on the record, newest first.
- Foot: All <app>, Delete. Delete removes the record with a toast Undo (refused for a library item used by an
  assembly). Every change is logged with a sentence (`Status: Open → Answered`), kept, re-indexed, raised on the
  loop as `changed`, `added` or `deleted` with an undo payload, and redraws the page behind.
- Tests: T-edit, T-walk (links), T-sched (waiting on, holding up), T-fx (forecast box), T-paste (raw facts, geo link),
  T-agree (planning link). Add a field, the 6D card and Why this exists are partly covered (T-layer checks the
  why-chain on the record, not its display).

### 2.6 Links both ways

- A record links to: the ids in its links field, its predecessors (`after`, `with`), any id held in a reference field
  (parent, wbs, activity, vendor, org, contact, from, cwp, pwp, po, firm, authority, portfolio, host, at, owner,
  standard, set, factory), ids on its minutes lines, ids written in its notes or text or any reported field, and for a
  progress report the activity it names.
- The reverse (Linked from) is worked out each time the index is rebuilt; nothing is stored twice.
- Tests: T-walk, T-edit, T-minutes, T-paste.

### 2.7 Search

- Ctrl K with words typed lists matching actions, apps and records at once (title and id), then refines with the
  store's full-text index over the kinds CORE holds: other forms of a word, accents ignored, phrases, NOT and OR,
  limited to what is in view, with the matching words marked in a snippet. Up to 40 results; Enter or a click opens.
- Each list also has its own text filter (2.4).
- Tests: T-walk, T-fts, T-imp, T-cmd.

### 2.8 The command line

- The same box as search. A line that starts like a command (a known word, an id, a quote, @, ?, a number, a bracket)
  and has a space runs as a Sprout expression with CORE's words in reach; with nothing typed and changes from this
  visit waiting, Enter applies them.
- Words come from what CORE holds: each list (rfis, actions…) with all, open, late, length, where [field : value],
  add [fields], and each field to sort by; each record by id or a glossary alias (cwp-2.1) with its fields and verbs;
  each person (@sam) with their open items; each event; each procedure; glossary terms by any name (CWP,
  work-package); dates on working days (today, tomorrow, fri, next mon, +3wd, end of month, 19APR2027, fri + 3wd);
  quantities in units (180mm = 0.18m, 2.5m in mm); money ($15k); Xtrůd model parts and models.
- Verbs: close, answer (RFIs), move (activities, by working days), set [fields], add; why, history, listeners, source,
  forecast, query (read-only SQL), help, and `?` for a plain-English question to the model picked in Ask Claude.
- The record syntax: `'action-05 due` reads; `'action-05 due tomorrow!` proposes; without `!` it shows the change and
  the line that would propose it. A value of the wrong type is underlined as it is typed.
- Writes never write: each becomes a proposal in Changes waiting with the command attached; Enter applies (or a
  setting, Apply changes on Enter, applies at once). Errors are said plainly, the first only.
- Up and down arrows walk the last 100 commands (kept in this browser). Completion offers words, fields with types and
  values, and values a field takes; Tab takes one.
- Tests: T-cmd, T-words, T-syntax, T-complete, T-imp.

### 2.9 Changes waiting, applying, TRACE

- A proposal holds: what kind (update, add, delete, or a feature's own: hook, Xtrůd number, control centre tile or
  layout), its target, the fields and their values before, why, problems found, who proposed it (an assistant and
  model, a procedure with revision and step, the command line, SQL, a pasted text), when, and its state (waiting,
  applied, dropped, undone).
- Shown as a card: title, proposer and time, the change as a command (click to put it in the command line), a
  before-and-after table, why, problems, the what-if (what it would do to the forecast), and Apply and Not this one;
  once applied, Applied by, the TRACE number, Open it and Undo.
- Apply asks for the person's name once (kept), checks they may apply (anyone named may), refuses an update when the
  record has changed since it was proposed, makes the change, logs it on the record, records it in TRACE, and raises
  it on the loop with the proposer in the why-chain. Undo is recorded in TRACE too.
- Apply is one proposal at a time on the Changes waiting page. (The command line can apply several in one Enter; see
  section 4.)
- TRACE: each entry has a number, time, kind (applied, undone, approved, automatic, testimony), what, target, before,
  after, proposed by, applied by, the previous entry's fingerprint, and a signature by a key made in this browser.
  Check the chain verifies every fingerprint, link and signature. The page shows the last 60 entries and says the
  signature names a browser, not a person.
- The queue keeps the last 400 proposals.
- Tests: T-layer, T-cmd, T-syntax, T-sqlwrite, T-paste, T-cow, T-fx (what-if).

### 2.10 Undo

Three separate ways back exist:
- Delete in the drawer: a toast Undo puts the record back.
- The forecast receipt: Undo takes back the change it reports (fields, adds, deletes), refusing when the record has
  changed since.
- A proposal applied: Undo on its card, recorded in TRACE.
- Import has its own undo per import (see Import data).
- Tests: T-edit (delete), T-imp (receipt), T-layer and T-sqlwrite (proposal).

### 2.11 Procedures and CORE's loop

- Every change, app opening and new day is an event on CORE's loop. Procedures listen.
- A procedure's step can carry an automation: a Sprout check, a CORE action (add a record, or open an app), or an
  API hook, with a trigger (always, daily, opened:<app>, added:<app>, changed:<app>, costing:<app>) and an optional
  condition about the record that set it off.
- Steps run on their own only in procedures whose owner approved the current revision; while a newer revision waits,
  the last approved one stays in force.
- What it may do on its own: a check runs and its answer shows (on Home, at the top of the app that set it off, on
  the procedure); a CORE action adds a record, kept with its why-chain, recorded in TRACE as automatic and naming the
  approval; a CORE action marked propose, and every API hook, goes to Changes waiting instead.
- Checks marked always are CORE's own: they run a quarter second after any change, when CORE opens and daily, over
  every project; their answers say what needs attention (each record with a reason and a weight 1 to 3) and what holds
  work (procedure-07). Home's Needs attention, the menu counts and the schedule's constraints come only from these.
- Loop rules: a step never sets itself off again in the same chain; a chain stops three procedure steps deep; what
  was stopped is kept (last 50) and shown on Home and the procedure.
- Daily steps run once a real day on this computer.
- Seeded automations: procedure-01 (escalate an RFI that starts costing, proposed; a check; a new RFI on demand),
  procedure-02 (a potential change on its own when an RFI changes; a daily check), 03, 06, 09, 13 daily checks; 05,
  07 (three), 16, 17 kept-current checks; 10 a hook when the schedule changes; 11 a check when Requirements opens;
  04 and 14 checks run by hand.
- Tests: T-layer, T-checks, T-runnable, T-cow.

### 2.12 The forecast (FMC)

- Each project with a schedule has a forecast record (`forecast-<project id>`): P10, P50, P80, P90 of finish and cost,
  how precise each is, each activity's criticality and float, runs, when, the fingerprint of its inputs, what moved
  it (each settled move with its causes, who and TRACE number), a daily history, and the cost of not acting.
- It starts again 300 ms after any change to what it rests on; the first answer comes after 500 runs and refines
  toward a target (10,000; fewer on a phone) until the P80 is known to within a working day. A newer change cancels a
  run. While working, the record shows the last settled answer marked updating; nothing is shown as current when it
  is not.
- Open items that hold work (from procedure-07) are gates: each clears on its Expected to clear date, else the date
  it is needed by; one with neither is dark (the forecast is conditional on it, never priced).
- Receipts: every change gets a card at the foot (working it out, then what it did to the P50 and P80 finish, the
  cost, and what waiting costs a day), or says it touched nothing the forecast rests on. Undo is on the card.
- What-if: a waiting proposal shows what it would do to the forecast before anyone applies it, run with the same dice.
- Pages that show a forecast line refresh when it settles; the Gantt redraws once one settles (not mid-drag or edit).
- Tests: T-fmc, T-fx, T-imp, T-cow, T-delay.

### 2.13 Assistants

- One assistant layer, mounted as an Ask panel in features (the control centre has one) and as the Ask Claude app.
- The model is either the browser's own model (on this computer, no key) or a Claude model from the list the person's
  own key returns (grouped by family, newest first; nothing about models is written into CORE). The key is kept for the
  tab, or in this browser if Remember is ticked. Questions go from the browser straight to the provider.
- The assistant sees the conventions, the apps and their fields, the records in view (up to 700, compact) and the
  feature's own context. It acts through one tool, a command line (2.8): reads answer, writes become proposals. A
  setting brings back the older structured tools (get, find, propose update, propose record).
- Never writes: every change it proposes waits in Changes waiting.
- Errors are explained in words (bad key, no credit, rate limit, busy, network).
- Tests: T-layer and T-cmd test the tools and proposals with a stand-in proposer. Calling a real model is untested.

### 2.14 What comes in from the other apps

- Xtrůd's model results: when the site-offices model changes in any tab, requirement statuses (met, not met, open)
  are brought into line and logged `From Xtrůd's model, <time>: A → B`.
- Schedule changes from Xtrůd or the planning room: start, finish, predecessors and percent complete for activities,
  and planned start and finish for installation and construction work packages; each checked, logged with who made
  it, raised on the loop.
- PULSE progress records: matched to an activity by id or name, percent set, logged, recorded in TRACE as testimony,
  raised on the loop; ones matching no activity stay and are counted.
- PULSE time entries come in when Time opens (see Time).
- Plan it: hands the project in view (or the site offices) to the planning room, for the whole schedule or the work
  packages.
- Show it in the model: opens Xtrůd with the named components lit.
- Tests: T-agree, T-room, T-fmc (progress), T-walk (Show), T-bridge.

### 2.15 The demonstration disclaimer

- Every app page carries `Demonstration only.` with a long form (Not production software: built to show how project
  information connects. All data is fictional.) and a short one on narrow screens. The drawer, New modal, help, reports
  and the footer carry it too. The footer adds `© 2026 TaskIAP. Released under the MIT licence.`, Source code and Manual links.
- Tests: T-walk (every app), T-kcr (reports).

### 2.16 Settings (Customize and the top bar)

- Customize (kept in this browser): look (like the computer, light, dark), density (roomy, compact), mode, start
  app, which apps show in the menu (expert; Home always), Put everything back, Reset the demo data (confirm; clears
  the store and reloads), Show the welcome again.
- Top bar: theme toggle, mode toggle, Reset the demo (shown once anything was saved).
- Other things kept per browser: the project in view, each list's view and columns, Apply changes on Enter, the
  person's name for TRACE, command history, the last visit (for Since you last looked), the forecast's run target.
- Tests: T-first (mode). The rest untested.

### 2.17 Import and export

- In: the Import app (formats below) and Paste from a text (Field reports).
- Out: Export CSV on every list; reports (print or PDF, HTML, copied text); the budget's CSV and print; SQL results;
  Save a backup (the whole store as a .sqlite file) from the SQL app and the private-window banner; the 3D chart's
  picture.
- Tests: T-paste, T-memory (backup). Import, CSV and report downloads untested.

### 2.18 Storage and the private-window banner

- Records live in SQLite in the browser's private file system, in a worker, one row per record and a change log; tabs
  share it and hear each other's writes. Writes are record by record, one burst at a time.
- Where there is no private file system (Safari private windows), the same SQLite runs in memory, saved to IndexedDB a
  second after each write and as the page hides; each tab has its own copy. A banner on every page says: Your current
  browser setup lacks persistence and coordination between tabs. Ensure you save backups often. This may be caused by
  private browsing mode. It offers Save a backup and Dismiss (for the session); why is in its tooltip.
- Records kept the old way (one localStorage key) are moved in once.
- A list that was emptied stays empty; saved data of the wrong shape is ignored in favour of the demo's.
- New procedures shipped since this browser saved its copy are added as issued.
- Tests: T-memory, T-walk (kept), T-sqlread (change log).

### 2.19 Phone layout

- Under 980 px the menu becomes a slide-out panel behind a menu button. Under 640 px padding shrinks, the Demo chip
  hides, the drawer's fields stack, modal labels stack. The calendar shows an agenda of days under 760 px. Board lanes
  scroll sideways with snapping. The drawer never scrolls sideways; ids never break.
- The forecast runs fewer runs on a phone.
- Tests: T-icons (iPhone 13 menu and icons), T-paste and T-geo (CORE pages opened on iPhone 13). A phone pass of every
  app is untested.

### 2.20 Statuses, tones and colour

- Each app maps its statuses to a tone: good (done), open (in hand), warn (waiting or at risk), bad (failing or late),
  muted (not started). Pills use the tone.
- Headline tiles and summary bars are never green; green is kept for a satisfied constraint (a record's done status, a
  check met, an approval, TRACE's chain check).
- Late: a dated record past its date whose status is not one of Closed, Done, Answered, Validated, Approved, Resolved,
  Issued, Met.
- Dates show as DDMMMYYYY, times DDMMMYYYY HH:MM (24-hour), months MMMYYYY; money in Canadian dollars ($1.2M, $15k).
- Tests: no direct test of tile colour; T-checks and T-fx read statuses.

---

## 3. The apps

53 apps in eleven groups, as `workspace/apps.js` orders them. Plain registers follow 2.4 and 2.5; only differences are
listed. Every app is opened by T-walk (content and disclaimer), and its icon by T-icons; those are not repeated.

### Overview (12)

#### home: Home
- **What a person can do:** see what needs attention; open any record; switch to a project, portfolio or everything
  (crumbs, project rows); dismiss the welcome or switch to expert from it; try the first task (make the stair two days
  slower, then Undo); open Since you last looked; open More about.
- **Records:** reads projects, portfolios, activities, milestones, meetings, components, sops (their kept answers),
  forecasts; the first task changes activity-stair's slowest.
- **Shows:** welcome (first visit); Since you last looked (records whose history changed since the last visit, and
  forecast moves); header with the project's kind, city, phase and summary and the demo's as-of date (19APR2027);
  crumbs; tiles (Budget, Forecast against budget, Needs attention); view strip (Schedule, Action board, Calendar,
  Reports); the plan panel (finish against baseline, next milestone, slipping and held-up work, a six-week Gantt, the
  forecast line); Needs attention (top 7 by weight, each naming the procedure that flagged it, more folded); Procedures
  on their own (last answers, stopped chains); folded: the scope picture and 3D/4D/5D/6D counts, next two weeks, last
  meeting, its site offices, the rest of the portfolio, what the portfolio shares. A portfolio or everything shows
  projects, budget and forecast counted once (site offices in their host), and the projects panels.
- **Rules:** needs attention comes only from approved procedures' kept-current checks; nothing flagged reads No known
  issues with the number of checks; health never green (no known issues, watch, at risk).
- **Tests:** T-walk (leads with requirement-101), T-checks, T-sched (opens on the plan), T-first (welcome).
- **Black hat:** the as-of date is the demo's fixed date, while history stamps use the real clock, so Since you last
  looked misses entries stamped with the demo date. The model counts on Home duplicate Model (6D).

#### atlas: Atlas: all the data (experimental tool in Overview)
- **What a person can do:** click a tile to go in (groups, then apps, then statuses, then records); go back by the
  trail; tick Only what needs attention.
- **Records:** reads every record in view.
- **Shows:** a squarified treemap sized by record count, pinker for the share needing attention; a records list at
  the deepest level (first 200); a projects by groups dot grid (14 projects at most); dated records by month.
- **Rules:** needs attention here means late, or a status with a warn or bad tone: its own rule, not the procedures'.
- **Tests:** T-walk only.
- **Black hat:** a second definition of needs attention that can disagree with Home; overlaps Metrics and the
  control centre as a dashboard. Candidate to merge into one overview.

#### control: Control centre
- **What a person can do:** pick a layout; build one on a 12-column grid (16:9, 4 to 16 rows) from a palette of
  widgets; set each widget's scope (follow the selector, a project, a portfolio, everything), title, threshold and
  options; put it on the big screen (present mode: full screen, dark, optional rotation through layouts every N
  seconds); restore the three presets; ask the wall's assistant (why a tile is red, what a trend says; it proposes
  tiles, tile changes and layouts, which wait in Changes waiting).
- **Records:** reads activities, rfis, actions, requirements, risks, safety, commitments, milestones, forecasts,
  projects; writes nothing to records. Layouts kept in this browser.
- **Shows:** widgets: headline number (several metrics), three-week look-ahead, critical path, risk heat map, open
  RFIs by age, overdue by owner, requirements, safety, commitments, milestones, crew histogram, weather and lifts,
  drawing (city, constellation, landscape), announcement, lifts and deliveries, a QR code to CORE. Presets: Site
  offices look-ahead, Portfolio overview, Safety and quality. Refreshes every minute.
- **Rules:** a number that crosses no threshold is neutral (no known issues); green only for a satisfied constraint
  or a good-news announcement.
- **Tests:** T-walk only (and T-error uses its file name). Untested otherwise.
- **Black hat:** the Overdue by owner widget sorts people by how many actions they have overdue, which ranks people on
  a wall screen. Layouts live outside SQLite. Overlaps Home, Metrics and Atlas.

#### schedule: Schedule
- **What a person can do:** see the Gantt (default), list, board or calendar; zoom (look-ahead, weeks, months,
  quarters, years, auto) and group by project; drag a bar to move an activity (both dates); click a bar to open it;
  Plan it with the crews; add, edit and link activities as any register.
- **Records:** activities: name, project, wbs (work package), start, finish, pct, crew, size, float, fastest and slowest
  (working days), weather (what stops it), critical, owner; also after and with (logic), bstart and bfinish
  (baseline), xtrud (component it installs), fixed.
- **Shows:** columns name, wbs, start, finish, pct, float, owner. Gantt: bars with percent done, baseline line, logic
  arrows, milestones as diamonds, today, slip labels, each activity's P50 to P80 forecast mark. Tiles: Critical (not
  done), In progress, Next two weeks.
- **Rules:** status worked out: Done at 100%, In progress above 0, Late start when its start is today or past, else Not
  started (not editable). Drawer shows baseline slip, float and what it waits on.
- **Tests:** T-sched, T-fx (marks, drawer), T-room, T-agree, T-fmc.
- **Black hat:** the list says Late start for an activity starting today, while the drawer's own status (schedule.js)
  says Not started until the day after: two rules for one status.

#### forecast: Forecast (FMC)
- **What a person can do:** read each project's forecast; set the runs to aim for (expert); open a project's card by
  address; read the receipts of recent changes.
- **Records:** reads forecasts and projects with activities.
- **Shows:** a card per project with a schedule: P10 to P90 finish and cost, precision, as-of, updating or settled,
  what moved it, activities running hot, what it rests on, daily history chart; the receipts list.
- **Rules:** never shows a number as current when inputs changed; no number is worked out on the page.
- **Tests:** T-fmc, T-fx, T-imp.
- **Black hat:** none beyond the shared ones.

#### chase: Cost of not acting
- **What a person can do:** read, per project, what each open item holding work costs a day; open Why on each;
  change what a day of delay costs (site time-related costs always on, liquidated damages and lost revenue on or off;
  low, likely, high; per working or calendar day; basis) and an engineer's hour for clearing items.
- **Records:** reads forecasts; writes project.delay and project.hourRate.
- **Shows:** total cost a day (P50 to P80); sections Worth chasing today (ranked by net value over the horizon), Not
  worth chasing yet, Free for now (until a date), Never on the path to the finish, Can't be priced yet (dark).
- **Rules:** costs belong to items, never grouped or sorted by person, company or discipline; figures rounded to
  $100 and called a forecast, not an invoice; a time-related cost not given is worked out (a share of the budget over
  working days) and says so; a typed figure wins.
- **Tests:** T-cow, T-delay.
- **Black hat:** none; this page is the model the control centre's and reports' by-owner views break.

#### proposals: Changes waiting
- **What a person can do:** say who they are; apply or turn down each waiting proposal; open an applied one; undo it;
  check TRACE's chain.
- **Records:** the proposal queue and TRACE (both kept in localStorage, not SQLite).
- **Shows:** waiting proposals grouped by where they came from (Ask Claude, Control centre, Procedures, Field reports,
  SQL, the command line…); Applied recently (last 20, folded); TRACE table (last 60).
- **Rules:** see 2.9.
- **Tests:** T-layer, T-fx (what-if on this page), T-cow.
- **Black hat:** the app id is proposals and the name Changes waiting, beside an app called Changes (change orders):
  two different things share the word change. The queue and TRACE are outside SQLite.

#### board: Action board
- **What a person can do:** the Action log in its board view.
- **Records, Shows, Rules:** as Action log.
- **Tests:** T-kcr (through the Action log's board).
- **Black hat:** a menu entry for one view of another app; candidate to drop in favour of the Action log's Board tab
  or a saved view.

#### metrics: Metrics
- **What a person can do:** read the numbers; click a bar to open the list or record behind it.
- **Records:** reads rfis, requirements, wbs, safety, actions, commitments, risks, projects; reads earned value and
  percent plan complete from fixed demo arrays (not records).
- **Shows:** tiles CPI, SPI, PPC, Requirements met, Work packages ready; earned value chart (planned, earned, actual);
  PPC week by week; RFIs by age; requirements by source; safety (leading indicators first); actions; commitments
  against budget (lines under $1M); risk exposure by project.
- **Rules:** never green for a summary; projects counted once when a site office's host is in view.
- **Tests:** T-walk only.
- **Black hat:** earned value, PPC and headcount are hard-coded arrays, so they cannot be edited, imported or
  traced; the source grouping is a hand-written list of regulation names.

#### calendar: Calendar
- **What a person can do:** move by month or to this month; choose which kinds show; open an item; drag an item to
  another day to move its date; show more on a busy day.
- **Records:** reads and moves: actions due, rfis due, submittals due, meetings on, activities start and finish,
  permits expires, assumptions verify, inventory need, sops review, fleet until, packages forecast, opportunities
  close, modules ship, commitments awarded, changes raised, milestones date.
- **Shows:** a month grid (Monday first, weekends marked), up to four chips a day, late in red, done faded; on a phone
  an agenda.
- **Rules:** an activity moves whole (start and finish together); every move is logged.
- **Tests:** T-kcr.
- **Black hat:** its own list of done statuses (adds Complete, Won, Received) differs from the late rule's.

#### reports: Reports
- **What a person can do:** pick a type, tick its sections, set a title and author, then print or save as PDF,
  download as HTML, or copy the text.
- **Records:** reads everything in view, forecasts and the fixed earned-value arrays.
- **Shows:** Status report (summary, schedule, cost, needs attention, requirements not met, top risks, actions,
  decisions and changes, an optional 3D picture of people on site); Portfolio summary; Three-week look-ahead;
  Requirements compliance; Risk report; Actions by owner; Forecast and the cost of not acting; Any list as a table.
- **Rules:** written fresh from the records in view; carries the disclaimer.
- **Tests:** T-kcr (seven types), T-imp (forecast report).
- **Black hat:** Needs attention here is a hard-coded rule list, not the procedures' (decision 30). Actions by owner
  orders people by how many overdue actions they have, which ranks people.

#### portfolio: Portfolio schedule
- **What a person can do:** read the timeline; click a project or milestone to open it.
- **Records:** reads projects, portfolios, milestones; people on site from a fixed demo array.
- **Shows:** tiles (projects, budget, forecast, at risk); a timeline 2025 to 2034 grouped by portfolio, bars by
  health, milestone diamonds, today; people on site by project, two-monthly; projects table (forecast against budget).
- **Rules:** with one project in view, shows its whole portfolio.
- **Tests:** T-walk only.
- **Black hat:** the time span is fixed in code; headcount is not records. Overlaps the Schedule's grouped Gantt.

### Model (1)

#### model: Model (6D)
- **What a person can do:** read each component with its activity, cost and the records about it; Show one in Xtrůd;
  open the model in Xtrůd; Plan it; read What 6D means.
- **Records:** reads components (part, ifc, wbs, activity, cost, tag, maintainer, until, service, end) and their
  backlinks from requirements, RFIs, risks, actions, commitments, changes, submittals, issues, inventory.
- **Shows:** scope picture; tiles 3D, 4D, 5D, 6D (records needing attention); a table of components; with no model in
  view, a note and a button to look at the site offices.
- **Rules:** flagged when a linked record's status is Not met, Open, Late, On hold or Pending (its own rule).
- **Tests:** T-walk (Show hands the stair to Xtrůd).
- **Black hat:** a third local needs-attention rule; only one project has a model.

### Shared by the portfolio (4)

#### fleet: Trailer fleet
- **Records:** fleet: title, project, kind (Office, Washroom), size, owner (rented from), at (where), since, until,
  rate (a month), status, next, links.
- **Shows:** columns title, at, until, rate, status, next; tiles On site, Spare, In repair, Moving in 60 days, Rent.
- **Rules:** statuses On site (good), In the yard (open), In repair and Reserved (warn); also shown where placed.
- **Tests:** T-walk only.
- **Black hat:** a trailer's rental is also a commitment (kind Rental): two records for one hire.

#### modules: Offsite modules
- **Records:** modules: title, project, type, standard (item), floor, factory, stage, ship, set (activity),
  certified (CSA A277 label), links.
- **Shows:** columns title, type, floor, stage, ship, set; board by stage in flow order (Waiting on approval, Shop
  drawings, First article, In production, Factory inspection, Ready to ship, On site, Set); tiles Modules, In the
  factory, Set on site, First ships.
- **Rules:** status is the stage; due date is ship.
- **Tests:** T-budget (32 of 32, lanes).
- **Black hat:** the late marker reads status, not stage, so a module already Set but past its ship date shows late.

#### standards: Standard items
- **Records:** standards: title, project, unit, first (cost of the first unit), labour (share), built, links.
- **Shows:** columns title, unit, first, built. No statuses, no board.
- **Rules:** the budget builder prices repeats on a learning curve from these.
- **Tests:** T-budget (indirectly).
- **Black hat:** overlaps the Component library (another priced catalogue of the same items).

#### factors: Estimating factors
- **Records:** factors: title, project, kind (Weather, Crew proficiency, Estimator correction, Location, Learning
  curve, Escalation, Contingency), applies, value, basis, links.
- **Shows:** columns title, kind, applies, value.
- **Rules:** the budget builder multiplies by them by id.
- **Tests:** T-budget (a factor changed moves the estimate).
- **Black hat:** the budget finds factors by fixed ids (factor-weather-…); renaming one breaks it silently.

### Commercial (budget builder is listed here in apps.js) (1 of 4)

#### budget: Budget builder
- **What a person can do:** for a site-office project, change the design choices (people, seats, workers, months,
  start, needed by, place, crew, sewer, parking, standard or not, stage, the building wanted) and see three options
  priced side by side (trailers, factory modules, built on site), each line saying how; export CSV; print.
- **Records:** reads projects, standards, factors, library; writes nothing.
- **Shows:** option cards with totals and readiness dates; line tables (category, what, how worked out, amount).
- **Rules:** toilets one per 15 workers; winter starts take longer; learning curve on labour only; modules kept at the
  end are credited.
- **Tests:** T-budget.
- **Black hat:** the choices are not kept as records, so a budget cannot be saved, linked or compared later.

### Scope and plan (4)

#### wbs: WBS and work packages
- **What a person can do:** open and fold the tree (one node, all); click a row to open it; Plan the packages with the
  crews.
- **Records:** wbs: name, type (Project, WBS, CWA, CWP, EWP, PWP, IWP), parent, discipline, owner, budget, status, seq
  (path of construction), start, finish, notes, plus expected, answerHours, answerCost.
- **Shows:** tiles (work areas, construction packages, installation packages and how many constrained, budget at level
  1); a how-to; the tree with level, name, discipline, owner, budget, status and activities.
- **Rules:** statuses Complete, Issued for construction, Delivered, Booked (good); In progress, Released,
  Construction, Issued for review, Issued for tender, Letter of intent (open); In revision, Constrained, On hold, In
  tender (warn); Planned (muted).
- **Tests:** T-walk only (T-room plans packages indirectly).
- **Black hat:** a special view with no New button and no list or board view; elements can only be added by import,
  SQL or a proposal. An unused `prefix` setting sits on it.

#### requirements: Requirements
- **Records:** requirements: title, project, source, verify (Analysis, Inspection, Test, Demonstration, Review), need,
  have, status, from (the need it serves), links, plus the clear-by fields.
- **Shows:** columns title, project, source, need, have, status; tiles Not met, Open, Met (of site requirements), In
  the library.
- **Rules:** three kinds share the list and are told apart by id prefix: needs (`need-`), the portfolio's library
  (`standard-requirement-`), and site requirements; tiles count only site ones. Xtrůd's model sets site statuses.
  Statuses Met and In the standard (good), Not met (bad), Open and Revising (warn).
- **Tests:** T-walk, T-checks, T-agree.
- **Black hat:** kinds encoded in id prefixes; better as a field.

#### assumptions: Assumptions
- **Records:** title, project, basis, owner, made, verify, status, ifwrong, links.
- **Shows:** columns title, owner, verify, status; tiles Open, Past their date, Validated; due is verify.
- **Rules:** Validated (good), Invalidated (bad), Open (warn).
- **Tests:** T-walk only.
- **Black hat:** none.

#### decisions: Decisions
- **Records:** title, project, by, on, why, links.
- **Shows:** columns title, by, on. No statuses.
- **Rules:** a Decision: line in minutes or a field report makes one, by the chair, on the meeting's day.
- **Tests:** T-minutes.
- **Black hat:** none.

### Design and engineering (3)

#### packages: Design packages
- **Records:** title, project, discipline, firm, rev, status, planned, forecast (IFC dates), cwp (feeds), links,
  plus clear-by fields.
- **Shows:** columns title, discipline, rev, status, planned, forecast; tiles Late to plan, In revision, Issued for
  construction.
- **Rules:** Issued for construction and for tender (good); Issued for review, In design (open); In revision (warn).
- **Tests:** T-walk only.
- **Black hat:** overlaps engineering work packages (EWP) in the WBS: the same deliverable in two places.

#### rfi: RFIs
- **Records:** rfis: title, project, question, answer, discipline, raised, to, on, due, status, court (ball in court),
  cost (impact Yes, No, TBD), days, links, plus clear-by fields.
- **Shows:** columns title, court, on, due, status; tiles Open, Overdue, Average age.
- **Rules:** Closed, Answered (good); Open (warn); Draft (muted). The answer verb sets the answer and Answered.
  An RFI: line in minutes makes one (raised by the chair, to the person named, on the meeting's day).
- **Tests:** T-walk, T-edit, T-sched, T-cmd, T-syntax, T-cow, T-complete.
- **Black hat:** none beyond the blurb spelling out the acronym.

#### submittals: Submittals
- **Records:** title, project, from, spec, due, status, links, plus clear-by fields.
- **Shows:** columns title, from, due, status.
- **Rules:** Approved (good); Submitted, Under review (open); Waiting on design, Revise and resubmit (warn); Not yet
  due (muted).
- **Tests:** T-walk only.
- **Black hat:** none.

### Delivery (8)

#### time: Time
- **What a person can do:** say who you are (once, kept in this browser); search and tap a scope to start the clock,
  tap another to switch, Stop and keep; +1 h; move by week; type hours into the week's timesheet; submit the week.
- **Records:** time: person, scope (an installation package in view, a construction package with none, or a general
  code: supervision, safety, meetings, travel, training), date, hours, note, status (Draft, Submitted).
- **Shows:** the running clock, scopes by area with hours against what each package's budget allows (at $95 an hour),
  the week as a grid.
- **Rules:** quarter hours; at most 24 h an entry from PULSE; submitted days are locked; entries from PULSE on this
  device come in once.
- **Tests:** T-walk only (T-geo checks PULSE's clock loads packages).
- **Black hat:** keeps its own who-you-are separate from TRACE's name, and its writes raise no loop event, so procedures
  and the forecast never hear of hours.

#### import: Import data
- **What a person can do:** drop, choose or paste a file; see its format worked out; pick the app; match columns to
  fields (by name and other programs' names); preview with problems said; import; undo an import; try samples.
- **Records:** writes any app's records (ids kept when valid and free, else new; predecessors mapped; activities get a
  baseline).
- **Shows:** the preview table with warnings; recent imports (last 12) with Undo.
- **Rules:** formats CSV, TSV and pasted tables, Excel .xlsx, Microsoft Project XML, Primavera P6 XER, iCalendar,
  vCard, JSON (and CORE's own), BCF, GeoJSON; read in the browser only; a PULSE paste goes to the field-report dialog.
- **Tests:** untested (only reached through T-walk's opening).
- **Black hat:** writes straight into the records with no loop event, no proposal and no TRACE entry, unlike pasted
  field reports (decision 57 chose proposals for those). Its undo history lives in localStorage.

#### actions: Action log
- **Records:** title, project, owner, due, status, from, links.
- **Shows:** columns title, owner, due, status; board (Open, Done); tiles Open, Overdue, Done.
- **Rules:** Done (good), Open (warn). An Action: line makes one with owner and due from the line. procedure-01 can
  propose an escalation action; procedure-16 flags late ones.
- **Tests:** T-walk, T-kcr, T-checks, T-minutes, T-cmd, T-syntax, T-layer.
- **Black hat:** none.

#### meetings: Meetings
- **What a person can do:** write the minutes freely in the drawer (saved as typed; told to CORE when writing stops);
  make an Action:, Decision:, Risk:, RFI: or Issue: line a record with one click; edit or take off kept lines; add a
  line by hand (expert).
- **Records:** title, project, kind (Portfolio, OAC, Design review, Safety, Planning, Project), on, chair, attendees,
  status (Issued, Draft), notes, items ([kind, text, links]), made.
- **Shows:** columns title, kind, on, status; minutes with ids linked, the lines ready to become records, the ones kept.
- **Rules:** a made record links back to the meeting and takes its fields from the line (person named or @word, date
  phrase, $ amount) and the meeting (date, chair). Ids in notes link both ways.
- **Tests:** T-minutes, T-complete, T-edit.
- **Black hat:** two ways to write minutes (free notes and the line form) kept side by side.

#### issues: Issues
- **Records:** title, project, owner, raised, status, priority (High, Medium, Low), links, plus clear-by fields.
- **Shows:** columns title, owner, priority, status.
- **Rules:** Resolved (good), Open (bad).
- **Tests:** T-complete (an Issue: line).
- **Black hat:** overlaps Punch list and deficiency field reports.

#### inventory: Inventory
- **Records:** title, project, unit, ordered, received, issued, location, pwp, po, need, status, plus clear-by fields.
- **Shows:** columns title, ordered, received, issued, need, status; tiles Short for the work, On hold, On site.
- **Rules:** Issued, Received (good); Partly issued, In transit, On order (open); Late (bad); On hold (warn); Not
  ordered (muted). Due is need.
- **Tests:** T-walk only.
- **Black hat:** Late is a stored status and also worked out from the date: two sources for one fact.

#### permits: Permits
- **Records:** title, project, authority, applied, issued, expires, status, links, plus clear-by fields.
- **Shows:** columns title, applied, issued, status.
- **Rules:** Issued (good), In review (open), Waiting on agreement (warn), To apply (muted).
- **Tests:** T-walk, T-fts.
- **Black hat:** none.

#### field-reports: Field reports
- **What a person can do:** paste reports from a text message (one or a whole thread); see what was read, skipped and
  not read; propose them; apply each from the dialog or Changes waiting; write on a report's text as minutes; make its
  lines records.
- **Records:** title, project, type, at, by, level, location, fix (GPS), photo, notes (all as they came, read-only),
  text (written on), links, fields (what was reported).
- **Shows:** columns title, type, at, level, location, fix; tiles Reports, Placed, Safety; the drawer shows the raw
  facts and a geo: link with accuracy.
- **Rules:** each read report becomes a proposal; ones already in CORE, already waiting, or pasted twice are skipped and
  said; lines that belong to no report are listed, never guessed. No New button. A progress report links to its
  activity but does not move its percent.
- **Tests:** T-paste, T-geo.
- **Black hat:** hazards and near misses overlap Safety, deficiencies overlap Punch list and Issues.

### Commercial (3 more)

#### commitments: Commitments
- **Records:** title, project, vendor, kind (Subcontract, Purchase order, Rental, Master agreement, Standing offer,
  Call-up, Lease, Letter of intent, Tender), wbs, budget, value, invoiced, status, awarded, links, plus clear-by fields.
- **Shows:** columns title, vendor, budget, value, invoiced, status; tiles Committed (of budget), Frameworks, Over
  budget, On hold or late.
- **Rules:** master agreements and standing offers are ceilings, counted apart. Committed, Closed (good); Pending
  (open); On hold, In tender (warn); Late (bad).
- **Tests:** T-walk, T-sched (commitment-04 holds the stair).
- **Black hat:** none beyond the fleet overlap.

#### changes: Changes
- **Records:** title, project, kind (Potential change, Change order), reason, value, days, status, raised, links.
- **Shows:** columns title, kind, value, days, status.
- **Rules:** Approved (good), Pending (warn), Draft (muted), Rejected (bad). procedure-02 adds a potential change on its
  own when an RFI changes.
- **Tests:** T-layer (procedure-02's change).
- **Black hat:** the name clashes with Changes waiting.

#### risks: Risks
- **Records:** title, project, cause, effect, owner, p, i (1 to 5), cost, days, response, status, trend (up, flat,
  down), links.
- **Shows:** columns title, owner, p, i, cost, status; heat map; tiles High (15 or more), Exposure (cost × likelihood
  ÷ 5, open), Rising.
- **Rules:** Open (bad), Watch (warn), Closed (good). A Risk: line makes one with its $ amount as cost.
- **Tests:** T-complete.
- **Black hat:** none.

### Safety and quality (2)

#### safety: Safety
- **Records:** title, project, kind (Observation, Near miss, First aid, Medical aid, Lost time), on, by, status, links.
- **Shows:** columns title, kind, on, status.
- **Rules:** Closed (good), Open (warn).
- **Tests:** T-walk only.
- **Black hat:** overlaps PULSE hazard and near-miss field reports.

#### punch: Punch list
- **Records:** title, project, location, trade, status.
- **Shows:** columns title, location, trade, status.
- **Rules:** Closed (good), Open (warn).
- **Tests:** T-sqlwrite (a DELETE proposed, applied, undone).
- **Black hat:** no owner, date or links field; overlaps Issues and deficiency field reports.

### Knowledge (2)

#### lessons: Lessons learned
- **Records:** title, project, happened, learned, category (Procurement, Planning, Estimating, Design, Safety,
  Quality), applied, links.
- **Shows:** columns title, project, category, applied. Global.
- **Tests:** T-lab (an experiment reads them through full-text search).
- **Black hat:** applied is free text; links would trace where a lesson was used.

#### sops: Procedures (SOPs)
- **What a person can do:** pick a procedure; read its document (purpose, scope, who does what, steps, checks,
  records kept, references); run a step, or all its Sprout checks; tick the checks and record today's run; say I've
  read revision N; suggest a change, and close a suggestion; edit a section and issue a revision with what changed;
  automate a step (kind, trigger, condition) as a new revision; take an automation off; approve the revision to run
  on its own (owner only); mark Reviewed, no change needed; see what changed between revisions.
- **Records:** sops: title, project, owner, rev, effective, review, phase, links; doc (sections and steps with run),
  versions, acks, runs, ideas, approved, auto (last answers).
- **Shows:** the procedure list (review overdue flagged); the document; approval state; read and understood; suggestions;
  used; revisions with diffs; loop stops.
- **Rules:** status worked out (Current, Review overdue); a revision keeps the old one and needs reading and approving
  again; approval is recorded in TRACE; a step keeps its automation through text edits; a hook needs https and asks
  before it is sent by hand; review pushes a year.
- **Tests:** T-sops, T-runnable, T-checks, T-layer.
- **Black hat:** who signs is chosen from a list of names, so anyone can pick the owner's name and approve. Revision
  edits raise no loop event.

### Relationships (4, all global)

#### orgs: Organizations
- **Records:** name, type (Client, Consultant, Subcontractor, Supplier, Authority, Utility, Prospect), city,
  relationship, owner, notes.
- **Shows:** columns name, type, city, owner.
- **Tests:** T-walk only.
- **Black hat:** none.

#### contacts: Contacts
- **Records:** name, org, role, email, phone, last.
- **Shows:** columns name, org, role, last.
- **Tests:** T-fx (a phone change touches no forecast).
- **Black hat:** last contact is typed by hand while Interactions holds the actual contacts: a derived value stored.

#### pipeline: Opportunities
- **Records:** opportunities: title, org, stage, value, chance, close, owner, next.
- **Shows:** columns title, org, stage, value, chance, close; board by stage (Lead, Prequalification, Proposal,
  Negotiation, Won, Lost); tiles Weighted pipeline, Closing in 60 days, Won this year.
- **Rules:** status is the stage.
- **Tests:** T-walk only.
- **Black hat:** the weighted pipeline counts Lost opportunities (it excludes only Won).

#### interactions: Interactions
- **Records:** summary, on, org, contact, kind (Call, Meeting, Email, Site visit), by, links.
- **Shows:** columns summary, org, kind, on.
- **Tests:** T-walk only.
- **Black hat:** overlaps Meetings for meetings with clients.

### Experimental (9)

#### sql: SQL (SQLite)
- **What a person can do:** write SQL over CORE's records; run saved examples; see the schema (a view per list, links,
  records, change log, search index, spatial tables); propose the rows an UPDATE, INSERT or DELETE would change; open
  a .sqlite file beside CORE read-only, join with it, close it; save a backup.
- **Records:** reads the store; writes only through proposals.
- **Rules:** writes run on a copy and are proposed; writes to the store or an attached file are refused.
- **Tests:** T-sqlread, T-sqlwrite, T-geo, T-memory.
- **Black hat:** none; it is the cleanest example of propose-then-apply.

#### claude: Ask Claude
- **What a person can do:** set the key (remember or not) and the model; ask about the records in view; use quick
  questions (what moved the forecast and others); read and propose changes to Xtrůd's models (one named number at a
  time); apply or turn down its proposals.
- **Records:** reads everything in view; proposals only.
- **Tests:** T-bridge (the Xtrůd half), T-layer and T-cmd (the tools). Asking a real model is untested.
- **Black hat:** the app is named after one vendor while it also runs the browser's own model.

#### oauth: Sign in (OAuth)
- **What a person can do:** pick a provider (Microsoft Entra ID, Autodesk, Google, another), sign in with PKCE, see the
  tokens and ID token claims.
- **Records:** none; tokens kept in the tab only.
- **Tests:** untested beyond T-walk.
- **Black hat:** nothing in CORE uses the tokens; candidate to drop until something needs them.

#### lab: The lab
- **What a person can do:** open any of fifty experiments in four tiers (Plain, Useful, Odd, Beautiful): calculators
  (units, working days, rebar, wind chill, humidex, learning curve, noise, concrete maturity, sun and shadow…),
  questions the records answer, simulations, moving pictures of the project.
- **Records:** reads records, the library, the forecast engine, SQLite.
- **Tests:** T-lab.
- **Black hat:** it holds a second working-days calendar (with Ontario holidays, which the project calendar lacks) and
  a second Monte Carlo of the finish; both break one of everything.

#### library: Component library
- **What a person can do:** browse components and assemblies; edit name, category, cost, hours, basis, size; add or
  remove parts of an assembly; see roll-ups; build an assembly in Xtrůd.
- **Records:** library: title, category, cost, hours, basis, notes, parts (use, count, where), size.
- **Rules:** cost, labour and bill of materials roll up through every level; an assembly can't hold itself; a part in
  use can't be deleted.
- **Tests:** T-exp.
- **Black hat:** edits raise no loop event; overlaps Standard items.

#### quantities: Civil: quantities
- **What a person can do:** change survey levels and pad inputs; read cut, fill, import or export, trucks, topsoil,
  granular, trenches, priced.
- **Records:** none; inputs kept in this browser.
- **Tests:** T-exp.
- **Black hat:** inputs are not records, so not linked to a project.

#### water: Civil: water
- **What a person can do:** change catchment and dig inputs; read runoff before and after, storage, orifice and pipe,
  dewatering and what Ontario asks of it, sediment control.
- **Records:** none; inputs kept in this browser.
- **Rules:** dewatering above the threshold is flagged for the EASR.
- **Tests:** T-exp.
- **Black hat:** as quantities; the two could be one Civil app.

#### tools: Field calculators
- **What a person can do:** check a crane lift against its chart, a concrete pour in trucks and hours, the toilets a
  crew needs.
- **Records:** none; inputs kept in this browser.
- **Tests:** untested beyond T-walk.
- **Black hat:** overlaps the lab's plain calculators and the budget's toilet rule.

#### charts3d: 3D charts
- **What a person can do:** pick numbers in view; make a picture (Xtrůd builds bars as a model in a hidden frame, or a
  plain drawing on a phone); save the picture; open the chart's model in Xtrůd.
- **Records:** reads records in view.
- **Shows:** the picture and the exact table under it.
- **Tests:** T-3d, T-exp.
- **Black hat:** a picture for looking only; the table is the data. Low value for its weight.

---

## 4. Closing lists

### Apps that overlap (candidates to merge)

- Home, Atlas, Metrics, the control centre and Portfolio schedule: five overview dashboards, three with their own
  rule for what needs attention.
- Action board and Action log's Board tab: the same view twice.
- Safety, Punch list, Issues and Field reports: hazards, near misses and deficiencies can live in two or three places.
- Standard items, Component library, Estimating factors and the budget builder: three catalogues feeding one estimate.
- Design packages and engineering work packages in the WBS.
- Trailer fleet and rental commitments: two records for one hire.
- Meetings and Interactions (a client meeting); Contacts' last contact and Interactions.
- Field calculators, the lab's plain calculators, Civil quantities and Civil water.
- Changes (change orders) and Changes waiting (proposals): a naming clash, not a merge.
- Calendar app and each list's Calendar tab (intended; one component).

### Apps that look unused or half-built

- Sign in (OAuth): tokens go nowhere.
- 3D charts: works, but nothing depends on it.
- Budget builder: nothing is saved.
- WBS: no way to add an element from the page.
- Time: hours reach neither the loop nor the forecast.
- Metrics and Portfolio schedule: key numbers come from fixed arrays, not records.
- Config keys with no effect: `board: true` on three apps (the board appears by statuses instead), `prefix` on the
  WBS, `dshort` and `dlong` both meaning the same date format.

### Rules in code that contradict CLAUDE.md or docs/DECISIONS.md

1. Never rank people (CLAUDE.md; decision 27): Reports' Actions by owner orders owners by their overdue count, and the
   control centre's Overdue by owner widget sorts people by overdue count.
2. Apply one at a time, no apply all (decision 3): the command line applies every change waiting from this visit on
   one Enter, and the Apply changes on Enter setting applies each proposal as soon as it is made.
3. AI and procedures propose (CLAUDE.md standing rule): procedures apply on their own (procedure-02 adds a potential
   change), as decision 58 now decides. CLAUDE.md's rule is stale against decision 58, which says it replaces it.
4. Nothing writes records except through Changes waiting or the loop (CLAUDE.md): Import, Time, the library, procedure
   edits and Xtrůd's requirement results write directly, and Import, Time, library and procedure edits raise no loop
   event, so procedures, the forecast and TRACE never see them.
5. SQLite is the source of truth for everything, the change log included (CLAUDE.md; decisions 41, 55): the proposal
   queue, TRACE, loop stops, command history, control centre layouts, import history, the forecast's settings, civil
   and tool inputs and the time clock live in localStorage.
6. What CORE flags is written in procedures (decision 30): Reports, Atlas and Model (6D) each have their own hard-coded
   needs-attention rule.
7. One of everything (CLAUDE.md): two working-day calendars (the project's Monday to Friday, the lab's with Ontario
   holidays), two Monte Carlos (FMC and the lab's), four lists of closed statuses (apps.js, core.js, cells.js, the
   calendar), two id generators (the register's and the proposal apply's), and two who-are-you names (TRACE's and
   Time's).
8. Ids are lowercase words (CLAUDE.md): a new record in an empty list gets an id like `ACTIONS-1` (upper case).
9. Acronyms first, full term on hover, not spelled out (CLAUDE.md): blurbs spell out RFIs, FMC and the work package
   kinds, the brand line spells out CORE, and the glossary holds only 11 terms (no FMC, TRACE, PULSE, IFC, OAC, PPC,
   CPI, SPI, EASR).
10. The event loop's queue is in SQLite and fed by triggers (decision 49; EVENT-LOOP rules 1 and 14): the loop is an
    in-memory list in the page. Decided, not built yet; CLAUDE.md lists it as next.
11. DECISIONS.md has two decisions numbered 58.
12. Dates as DDMMMYYYY HH:MM: history entries mix the real clock (most edits) with the demo's fixed date and no time
    (applied proposals, procedure runs, approvals), so a record's history is not in one clock.
