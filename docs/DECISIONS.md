# Decisions

The architecture decisions behind TaskIAP, read against the whitepaper (`whitepaper/index.html`). Each says what
was decided, what else was weighed, and why. Where the whitepaper already settles something, the decision follows it and
says so. A decision that would reverse the whitepaper is not made here: it goes to the owner first.

Newest last. Dates DDMMMYYYY.

---

## 1. One assistant layer for all of CORE (01DEC2026)

**Decided.** A single service (`workspace/ai.js`) that every feature uses: one model picker, one way of gathering context, one queue of changes waiting, and one path into TRACE. A feature describes two things only, as an adapter: what the assistant should see (its context) and what it may propose (its tools). The control centre is the first; Ask Claude is the general one.

**Alternatives.** An assistant built into each feature, each with its own picker, key handling and queue. One global chat that knows every feature by itself.

**Why.** One key and one model choice, set once. One place where a proposed change waits, so nothing is applied in a corner nobody watches. Adding an assistant to a feature costs an adapter, not a copy of the machinery.

## 2. Assistants propose; people apply (01DEC2026)

**Decided.** No assistant writes data, anywhere. Each change comes back as a proposal (before and after, who proposed it, why) and waits until a person applies it or turns it down. Ask Claude's earlier option to let changes apply at once is gone.

**Alternatives.** Apply at once with an undo (what Ask Claude did). Trust levels per feature.

**Why.** The whitepaper, ch. 3, Three Registers: the machine draft is a separate register, tracked, "because machine editorialism must be visible", and the signature is the accountable object. And "keep automation away from judgment calls". An undo after the fact puts the change in the record before anyone has read it.

## 3. One change at a time; no "apply all" (01DEC2026)

**Decided.** Proposals are applied one by one. Changes waiting has no bulk apply.

**Alternatives.** Apply all, as Ask Claude had.

**Why.** The whitepaper's own black hat on Three Registers: "People will sign machine text without reading it. Plan for that." A bulk button is the easiest way not to read.

## 4. A proposal applies only to what was reviewed (01DEC2026)

**Decided.** A proposed change to a record carries the values it was proposed against. If the record has changed since, applying it is refused, with a request to ask again.

**Alternatives.** Apply over whatever is there (the last write wins).

**Why.** What a person reviewed is what gets applied, and what TRACE records as the "before" is true.

## 5. Models come from the key's account (01DEC2026)

**Decided.** The model list is read from Anthropic's API with the user's key. The picker groups it by family, read from each model's display name, newest first, plus the browser's own model. Nothing about models is written into the code.

**Alternatives.** A fixed list of tiers in the code.

**Why.** A new model appears the day it's released; nothing goes stale; the code carries no model names or identifiers. (The journal names model families where a post is about them, at the owner's request; the code still doesn't.)

## 6. The browser's own model uses the same tools (01DEC2026)

**Decided.** The on-device model answers in one piece, as JSON, and its proposals go through the same tools, the same checks and the same queue as Claude's.

**Alternatives.** A simpler path that only changes fields on records.

**Why.** One queue and one set of checks, whichever model answers.

## 7. TRACE in CORE (01DEC2026)

**Decided.** TRACE keeps a chained, signed entry for: each proposal applied (and each undo), each procedure approval, and each action a procedure takes on its own. Entries are SHA-256 chained and signed with an ECDSA key made in the browser (private half not extractable), the same as Xtrůd's TRACE. Every manual edit is not in TRACE: it stays in the record's own history.

**Alternatives.** Sign every edit. Keep the log on a server.

**Why.** The whitepaper, ch. 6: TRACE is attributed, signed testimony; what it has to carry is where a person's name stands behind something someone else proposed. The honest limit, stated in the app: the signature names the browser, not the person; the name is typed. A server is a later step. An automatic action is recorded under the approval that allowed it, so a person still stands behind it.

## 8. The event loop stays in CORE (01DEC2026)

**Decided.** CORE says when something happens (a record added, changed or deleted, an app opened, a new day) through one loop (`workspace/loop.js`). Procedures listen; they don't call each other. Three rules belong to the loop, not to any procedure:
- every event carries the chain of why it happened, and a record a procedure makes keeps that chain ("Why this exists" on the record);
- a depth limit: no more than 3 procedure steps from the person or the clock that started it;
- loop detection: a step already in an event's chain doesn't run again on it.

What a rule stopped is kept and shown on the procedure and on Home.

**Alternatives.** Procedures that call each other directly. No limit. A time-based limit (debounce).

**Why.** The owner's direction: the loop, TRACE, permissions and approval stay in CORE. And the theory's own rule on cycles: requires is a DAG and cycles are rejected; a procedure that sets itself off is a cycle. "Every date has a why, and the why has a name" (the whitepaper, ch. 2) holds for records too.

## 9. A procedure runs on its own only when its owner approves the revision (01DEC2026)

**Decided.** A step can say when it runs (daily, opened, added, changed). Those steps run on their own only while the current revision is approved by the procedure's owner. Issuing a new revision clears it. The demo's seeded procedures start approved, marked "as the demo was set up".

**Alternatives.** Any issued revision runs. A separate approver role.

**Why.** BASIS (the whitepaper, ch. 3) holds "who may sign what"; a changed automation is a new thing to approve. The owner is the smallest honest authority the data has today.

## 10. What a step may do on its own (01DEC2026)

**Decided.** A Sprout check runs (read-only) and its answer is shown. A CORE action may add a record, with an optional condition about the record that set it off. An API hook never sends on its own: it goes into Changes waiting, proposed by the procedure, for a person to send.

**Alternatives.** Hooks send on their own. Every action waits for a person.

**Why.** The whitepaper, ch. 3, What Does Not Execute: "execute the wrapper, leave the core alone." Adding a record is reversible and recorded; a call to another system can't be taken back.

## 11. Who may do what, in one place (01DEC2026)

**Decided.** The rights are written in one short function (`can` in `workspace/trust.js`): anyone who gives their name may apply a proposal, issue a revision or run a step; only a procedure's owner may approve it to run on its own. Identity is a name typed once and kept in the browser.

**Alternatives.** A roles table. Sign-in through OAuth.

**Why.** The smallest rule that's honest. BASIS is where these rules belong ("revision and rights policy live in the law"); writing them in one place is the step before making them a BASIS record.

## 12. The dashboard assistant reads readouts, not pixels (01DEC2026)

**Decided.** The control centre's assistant sees each tile's numbers, colour and the rule that sets the colour, the records behind it and its trend. A tile it makes, a tile it changes or a whole wall it lays out arrives as a proposal with a live preview; applying goes through the builder's own undo.

**Alternatives.** Send a picture of the wall. Let it edit the layout directly.

**Why.** The rule behind a colour is what answers "why is this red"; a picture can't say which records. The preview means the person sees the tile before it's on the wall.

## 13. The queue's address is #/proposals (01DEC2026)

**Decided.** Changes waiting lives at `#/proposals`.

**Why.** `changes` is already the commercial change register (potential changes and change orders).

## Open: green on the control centre (01DEC2026), settled by decisions 29 and 38

## 14. FMC runs on every change, not only every morning (01DEC2026)

**Decided.** The forecast is worked out again whenever anything it rests on changes (300 ms after the last change), not on a schedule. A first answer comes after 500 runs; it refines in rounds toward a target (10,000; 4,000 on a phone; adjustable) and stops early once the P80 finish is known to within a working day and the P80 cost to within half a per cent.

**Alternatives.** Once a day, as the whitepaper describes it in ch. 2 ("ten thousand times, every morning"). On request only.

**Why.** The owner's direction. This extends the whitepaper and does not reverse it: every morning is still covered, and a forecast that waits for the morning describes yesterday's project. The whitepaper, ch. 2, Monte Carlo, Honestly: "stale on arrival" is one of the three ways schedule risk analysis fails.

## 15. Common random numbers, by hashing (01DEC2026)

**Decided.** No draw comes from a running random stream. Each is a hash of (the project's seed, the record's id, the run, what's drawn: length, a risk firing, the weather year). The weather year is drawn per run, so every outdoor activity in a run shares it.

**Alternatives.** One seeded stream per run, as Xtrůd's forecast does: deterministic, but adding or reordering one activity shifts every draw after it. A stream per activity: has to be kept and advanced.

**Why.** The whitepaper, ch. 2: "same constraints in, same result out, anyone's machine". Hashing gives that and more: results are bit-identical however the runs are split across workers, and editing one activity leaves every other activity's draws as they were, so a move is caused by the change and not by reshuffled dice. Shared weather is the whitepaper's own point: "the same storm hits every outdoor task at once; independent dice say otherwise."

## 16. The results are records (01DEC2026)

**Decided.** FMC writes one record a project, `forecast-<project id>`: P10, P50, P80, P90 of the finish and the cost with their bands, each activity's criticality and float (P10, P50, P90), the runs, when, its state (updating, refining, settled), the fingerprint of the inputs, what moved it, and a daily history. Home, the Forecast page, the control centre and the assistants read these records only. FMC reads the schedule, risks and projects, and writes nothing else.

**Alternatives.** Each page asking the engine. A separate results store.

**Why.** The owner's rule: engines talk only through cells. A record is also something the assistants can quote and the search can find, and its fingerprint says exactly which inputs a number came from.

## 17. Never shown as current when it isn't (01DEC2026)

**Decided.** The moment a change touches a project's inputs, its forecast record says "updating" and keeps the last settled answer; a cancelled run publishes nothing. Every forecast on screen carries its band and its time.

**Why.** The whitepaper, ch. 6: green costs someone their name, and so does a number that looks fresh and isn't. The forecast tile in the control centre is never green: it's a range, not a satisfied constraint.

## 18. What moved it: every cause, attribution later (01DEC2026)

**Decided.** When a forecast settles, it's compared with the last settled one; the move is kept with every change since then that touched the project's inputs (what, who, when, and its TRACE entry where it has one). With several changes at once, all are listed; how much each one moved is not worked out yet.

**Alternatives.** Re-running once per change to apportion the move (expensive, and order-dependent).

**Why.** The owner's direction. An honest list beats a confident split that depends on the order changes are taken.

## 19. Progress from PULSE is TRACE testimony (01DEC2026)

**Decided.** A progress record from PULSE (on the same device) sets the activity's percent complete and goes into TRACE as testimony, attributed to whoever reported it. This extends decision 7, which kept manual edits out of TRACE: a progress record is a field declaration, the kind of thing TRACE is for.

**Why.** The whitepaper, ch. 6: PULSE is "that conversation, kept, attributed". And the forecast's "what moved it" can then cite it. The forecast learns about the kind of work, never about the person: no one gets an accuracy score (the whitepaper, ch. 2, Calibration; ch. 7, the union's black hat).

## 20. Workers, sized to the machine; Xtrůd's worker gains a job (01DEC2026)

**Decided.** A pool of web workers (the machine's cores less one, up to 8; up to 2 on a phone), each running Xtrůd's `fmc-worker.js`, which keeps its old jobs and gains a `batch` job (a range of runs of a compiled network, sent once per job). Where workers can't start, the runs go on the page in slices of 250. A GPU engine can stand in later behind the same `batch` call.

**Alternatives.** A new worker file. One worker.

**Why.** One worker file for FMC across the site; existing callers unchanged. Splitting runs across workers is safe because the dice are hashes (decision 15).

## 21. Daily history in the forecast record (01DEC2026)

**Decided.** Once a day the settled P50 and P80 (finish and cost) are kept in the forecast record's history, with the inputs' fingerprint, so forecasts can later be graded against what happened.

**Why.** The whitepaper, ch. 2, Calibration: "a forecast that never checks itself is an opinion with formatting". Grading itself is a later step.

## 22. Open items are gates in FMC (01DEC2026)

**Decided.** Any open record that holds work (whatever its kind: an RFI, a submittal, a permit, a delivery, a design package, a requirement not met, an issue, a commitment on hold, a constrained work package) is a gate in the forecast: what it holds can't start before the working day after it clears. It clears on its own Expected to clear date, or the date it's needed by (an RFI's or submittal's due, a delivery's need, a package's forecast); one past its date and still open clears today at the earliest.

**Alternatives.** Leave constraints out of FMC (as it was), with the schedule's dates assumed to have allowed for them. Model only RFIs.

**Why.** The whitepaper, ch. 2: "every RFI and assumption as the atom it is". The cost of not acting needs it, and the forecast is more honest with it. The forecast moves when gates are added; that's the point.

## 23. An item with no date is dark: never priced, never given a date (01DEC2026)

**Decided.** An open item with no expected date and no needed-by date isn't a gate and isn't priced. It's listed as "can't be priced yet", and the forecast counts it as something it's conditional on.

**Alternatives.** Assume a date (today, or a typical turnaround).

**Why.** The whitepaper, ch. 2, The Dark Atom: "a constraint with no data never finishes… the engine will not invent a date." Holding the work forever would make every forecast infinite, so it's shown as conditional instead, the way the whitepaper says downstream dates should be.

## 24. The cost of not acting, by comparison with the same dice (01DEC2026)

**Decided.** For each gate: the forecast with it cleared on its expected day against cleared N working days later (7 by default), with the same random numbers (decision 15), so the finish's difference is the item's alone. Cost per day of waiting = that move per day × what a day of delay costs, drawn run by run (each part a range), reported as P50 and P80. With float left: $0 now, free until (its expected day plus its P50 float), and what it costs after, worked out the same way from there. Past its needed-by day: what the wait has cost so far against clearing it on that day, and the date it started costing.

**Alternatives.** Criticality × a day's cost (cheap, but it isn't the marginal cost, and it costs float that's still there). A regression across runs.

**Why.** The owner's definition, made exact by common random numbers: two runs with the same dice differ only by the change.

## 25. What a day of delay costs, in parts, with their basis (01DEC2026)

**Decided.** A project setting: site time-related costs (always counted; it's also the per-day cost the forecast's cost uses), liquidated damages (optional) and lost revenue or generation (optional, off by default), each a range per working day or per calendar day, with a basis note. A finish's move in working days is turned into calendar days run by run for the calendar-day parts. Every figure says which parts it counts, and the why view gives each part's range and basis.

**Alternatives.** One number per project.

**Why.** The owner's direction, and the Full Monty point from the FMC journal entry: every assumption on show. Liquidated damages and lost revenue change the answer by an order of magnitude; nobody should have to guess whether they're in it.

## 26. Worth chasing: net value over the horizon (01DEC2026)

**Decided.** The list is ranked by what a week of waiting costs (P50) less what clearing the item takes (its cost, or its hours at the project's hourly rate). An item that costs more to clear than a week of waiting saves is "not worth chasing yet", with both figures as the reason.

**Alternatives.** Rank by cost per day alone.

**Why.** The whitepaper, ch. 2: "the queue of what to fix next, sorted by cost of delay". Netting off what clearing takes keeps a cheap phone call ahead of an expensive study that saves the same.

## 27. Costs attach to items, never people (01DEC2026)

**Decided.** No list, column, sort, total or query of these costs by person, company or discipline, in the page, the tile, or the assistants (they're told not to).

**Why.** The whitepaper, ch. 6, What the System Will Not Do: "It never rates or ranks people… trending is by constraint class, never by individual." The goal is to chase work, not blame people.

## 28. "Starts costing" is an event; procedures propose (01DEC2026)

**Decided.** When an item's status turns to costing, FMC's service says so on CORE's loop (`costing:<app>`). A procedure step can listen for it; a CORE action marked "propose" goes to Changes waiting, proposed by the procedure, never applied on its own. Seeded: procedure-01 proposes an escalation action for an RFI that starts costing. The results are cells: the forecast record's `waiting` list, read by the page, the control centre tile, the assistants and Sprout checks in procedures (`waiting`).

**Alternatives.** Let an approved procedure add the action itself (decision 10 would allow it).

**Why.** The owner's rule for this: procedures propose reminders and escalations; people apply them.

## Later

- Risk responses: an open risk already prices itself in FMC (its chance × its days and cost). What acting on it is worth (the response, against the risk) is a different question, not answered here.
- Per-change attribution of a forecast's move (decision 18) and of several items' joint cost.

## 29. No green for a summary on the control centre (01DEC2026)

**Decided.** The owner said yes: the control centre's tiles no longer show green for a summary. A headline number under its threshold, PPC at or over its mark, CPI and SPI at or over 1.00, the critical path on its baseline, an activity with no slip, the low cells of the risk heat map, RFIs a week old or less, the safety counts, the lift window and "nothing open" are now neutral, and a headline number says "no known issues" instead of "on track". Green stays for a satisfied constraint (requirements met, counted in the requirements tile) and for an announcement a person marks as good news. The control centre's assistant reads a quiet tile as neutral and is told never to call one "on track".

**Alternatives.** Keep green for numbers inside their thresholds (as before).

**Why.** The whitepaper, ch. 6, No Green Anywhere: "green for a satisfied constraint, never green for a summary"; "the readiness view says no known blockers, not ready". Other pages in CORE still use green for some summaries (Home's headline tiles, for one); they're next, the same way.

## 30. What CORE flags is written in procedures (01DEC2026)

**Decided.** Home's "needs attention" and the counts beside the apps in the menu are no longer rules in CORE's code. They're Sprout checks in procedures, with a new trigger, `always` (kept current): run over every project a quarter of a second after any change, every day, and when CORE opens, while the procedure's current revision is approved. Each check names its records (`attention`, each with why and a weight); CORE shows the ones in view, says which procedure flagged each, counts them by app for the menu, and notes them at the top of an app when it opens. The rules moved one for one, and give the same records in every scope tested:
- requirements not met: procedure-05, "Review the flags weekly";
- actions past their date: procedure-16 (new: Actions), "Follow up on the due date";
- RFIs past their date: procedure-01, "Chase and escalate";
- risks scoring 15 or more: procedure-17 (new: Risk management), "Review the register";
- installation work packages held by constraints: procedure-07, "Hold the release review";
- materials short within a week, and design packages forecast late: procedure-07, "Chase the constraints".

A procedure issued after this browser saved its records comes in as issued.

**Alternatives.** Keep the rules in code and mirror them in procedures as documentation. Evaluate the checks at each page's draw (slow, and a page would compute what another engine owns).

**Why.** The whitepaper, ch. 3: procedures are atoms and "the document runs"; "BASIS is the law… the engine executes what the law permits, and nothing else". What counts as needing attention is policy, so it belongs to a procedure with an owner, a revision history and an approval, not to code nobody signs. Changing it is a revision approved by its owner (decision 9), and a new revision takes its checks off Home until it's approved, so nothing changes what CORE flags without a name on it. The checks are read-only Sprout, kept as cells on the procedure (decision 16's rule: engines talk through cells). The event loop, TRACE, permissions and approval stay in CORE (decision 8).

## 31. What holds work is written in a procedure (01DEC2026)

**Decided.** The rule for which open records hold work (an RFI open or in draft, a submittal not approved, a permit not issued, a delivery short or late, a design package not issued, a requirement not met, an issue open, a commitment on hold, late, in tender or pending, an installation work package constrained) moved out of the schedule's code into procedure-07, "Log every constraint": a kept-current Sprout check whose `holds` names those records. CORE still works out which activities each one bears on, through its links, and FMC gates them (decision 22). The procedure gives the same 62 records the code did. FMC waits for its first answer (a few seconds at most) before forecasting, and works the forecast out again when the answer changes.

**Alternatives.** Leave it in code (the owner left the choice to me). Per-kind rules as separate procedures.

**Why.** The whitepaper, ch. 3, BASIS: "it holds the rules: the procedures, the hold-point definitions… the engine executes what the law permits, and nothing else." What counts as a constraint is a hold-point definition. One check keeps the whole definition in one place, with its owner and its revisions.

## 32. A revision takes effect when it's approved; until then the last approved one stays in force (01DEC2026)

**Decided.** A procedure's automation (kept-current checks and triggered steps) runs from the revision in force: the current one once approved; while a newer revision waits for approval, the last approved revision's steps, as they were. A procedure never approved runs nothing on its own. This changes decision 30, which took a procedure's checks off Home as soon as a new revision was issued.

**Alternatives.** Decision 30's behaviour (switch off until approved).

**Why.** With what holds work in a procedure (decision 31), switching off on a new revision would let one unapproved edit wipe every constraint out of the forecast and the schedule. Document control works the other way: the approved revision is the one in force. It also keeps decision 9's rule intact: nothing new runs without its owner's approval.

## 33. Every change shows what it did to the forecast (01DEC2026)

**Decided.** FMC answers wherever something is done in CORE:
- **After a change**, a receipt: "working it out" at once, then, for each project whose forecast it touched, the P80 and P50 finish and the P80 cost against where they stood, what waiting on open items now costs a day if that moved, and a link to what moved it. A change that touches nothing a forecast rests on says so. Changes made close together share one receipt. It covers edits, drags on the board, calendar and Gantt, proposals applied, progress taken in from PULSE, procedures' actions and the delay-cost settings, because they all go through CORE's loop.
- **Before a proposal is applied**, a what-if on its card: the change is made to the records for one synchronous moment, what holds work is worked out again by the procedures in force, the inputs are read and the change is taken back; FMC runs both with the same dice. It says when a proposal changes the inputs but not the result.
- **In a record**: an activity's forecast finish (P50, P80) and how often it's on the longest chain; an open item's cost of not acting; a project's forecast.
- **On the Gantt**: each activity's P50 to P80 finish, red where it's on the longest chain in most runs.
- **In PULSE**, after a progress record: CORE's last forecast for that activity, read from the same device.

**Alternatives.** A forecast page only (as before). Toasts with a single number.

**Why.** The owner's direction: almost every action should show its results. The whitepaper, ch. 2: "change one constraint, and every view changes with it". Showing the before and after beside the change is what makes a range worth having. Results are still read from the forecast records (decision 16); the what-if's numbers are worked out and shown, never written back.

## 34. Basic mode first; expert mode for everything (01DEC2026)

**Decided.** CORE opens in basic mode: eight apps in three groups (today: Home, Changes waiting; the plan: the schedule, the forecast; open items: actions, RFIs, requirements, risks), the pages without their expert controls (other views of a list, its columns, add a field, the planning and model buttons on a record, the forecast's settings, history and workings, the delay-cost settings, page notes), and a welcome on the first visit. One button switches to expert mode: every app, the control centre, procedures, the tools and every control, as before. The mode is kept in the browser. Expert-only markup carries a class (`x-only`) so a page can say what's expert in one word; a page opened by a link still opens in basic mode.

**Alternatives.** One mode with more hidden under "More". A guided tour.

**Why.** The owner's direction: a first use shouldn't overwhelm. The whitepaper's LENS: "a lens holds nothing; it focuses what is already there". Nothing is removed, only kept out of the way until asked for. The test suite runs in expert mode, plus a test of the first visit.

## 35. The source code is published, readable in place (01DEC2026)

**Decided.** /source/ shows every file of the program as published (CORE, Xtrůd and the planning room, PULSE, Sprout, the manual, the build tools), coloured, with line numbers, imports as links, a line named in the address, and a search across all of it. Its list (source/files.json) is made by tools/source/build.mjs; the suite fails if the list is out of date. Other people's libraries, installed packages, generated stress-test models and the large reference documents are left out, and the page says so.

**Alternatives.** Link to the repository host. A zip.

**Why.** The owner's direction: people should see how the program is written. The apps have no build step, so what the viewer shows is what the browser runs.

## 36. Seventy-five improvements, black-hatted first (01DEC2026)

**Decided.** Fifty tiny, twenty medium and five large improvements were each attacked before being built; the list, with every objection and verdict, is IMPROVEMENTS.md beside this log. The ones that change how CORE works:
- **Undo from the receipt.** Every change made in CORE records what it can be taken back to. The forecast's receipt offers Undo when every change in it can be undone, and only while each record still shows that change; otherwise it says which record moved since and changes nothing. The undo is itself a change, with its own receipt.
- **Since you last looked.** The last visit's time is kept in this browser; Home lists what changed since then from the records' own histories and the forecasts' moves. Only entries with a real time count, so the demo's dates don't pass for news.
- **The search is a command bar.** Actions are registered beside the apps and records (switch mode, light or dark, a new record here, this page's code, the help, the forecast, the cost of not acting).
- **Every page links to its own code** (expert mode), and the source viewer carries this log and the list, because they're why the code is the way it is.

**Alternatives.** Build the list straight off. A global undo stack across pages.

**Why.** A black hat is cheap before building and dear after: eight ideas died at the table (relative times broke the date rule; a celebration broke the whitepaper's no-green rule; a bulk turn-down broke decision 3), eight came out better, and three were found already built. Undo tied to the receipt keeps a change and its consequence in one place; a global stack would undo things the person never saw the result of.

## 37. Costing now is worked out, not read off the float (01DEC2026)

**Decided.** An open item is costing when one more day of waiting moves the finish in at least half the runs, worked out with the same dice; its float still sets the free-until date when it isn't. The demo's open items now say when they'll clear and what clearing them takes, and the site offices' cost of a day carries the tower's standby while they aren't open (their own forecast doesn't see the tower's), with that basis written beside it.

**Alternatives.** Read costing from the float (decision 24, as first built). Link the projects' forecasts.

**Why.** The float is worked out on one run's lengths; a later start can move work into or out of a season (cold for the foundations), so an item could read free until September while having cost $1.9M by August. A one-day what-if says what a day of waiting does. Linking projects' forecasts is the honest fix for the offices and the tower, and is left for later; until then the basis says what's in the figure.

## 38. No green for a summary, anywhere in CORE (01DEC2026)

**Decided.** The owner said yes: decision 29's rule now holds across CORE, not only the control centre. Headline tiles (Home, every list's counts, metrics, budget) are drawn by one function that never makes a tile green; a project's health that was "on track" now reads "no known issues", in neutral, on Home and in the reports; the plan against its baseline, the portfolio schedule's bars, the atlas and the metrics bars are neutral when nothing is wrong; percent-complete bars are neutral (progress is a measurement, not a verdict). The chart series colour that was the same green as "good" is now violet, so a status colour never doubles as a series colour. Green stays for a satisfied constraint: a record's own status (Done, Met, Answered), a procedure check that passed, an approval in force, TRACE's chain check, and a field calculator's check (enough toilets for the crew).

**Why.** The whitepaper, ch. 6, No Green Anywhere: "green for a satisfied constraint, never green for a summary"; "the readiness view says no known blockers, not ready".

## 39. Minutes are written freely; records are one click away (01DEC2026)

**Decided.** A meeting's minutes are a notes field typed freely as the meeting goes, saved as typed and told to CORE's loop once, when the writing stops. Record ids in the notes link themselves, both ways. A line that starts Action: or Decision: gets a button that makes it a record of its own (an action with its owner and due date when the line names a known person and a date; a decision by the chair on the meeting's day), linked to the meeting and listed under the notes as kept. The structured line form stays, folded away, in expert mode.

**Alternatives.** Keep the line-by-line form (kind, text, ids). Turn every Action: line into a record as it's typed.

**Why.** The owner's direction: minutes should be freeform. People write minutes the way the meeting talks; the structure comes after. A record is still one click away, and a person decides which lines become one, so a half-typed line never becomes an action.

## 40. The source viewer shows every text file, organized, with the architecture drawn (01DEC2026)

**Decided.** /source/ lists every text file git tracks, in three sections: TaskIAP (each part grouped by what its files do: CORE's shell, records, engines, assistant, pages and experiments; Xtrůd's editor, model, cost and time, files, planning room, tests), the website, and the experiments and games, a folder each. Other people's libraries are listed and marked as theirs. A file over 1 MB opens only when asked, and search covers TaskIAP unless the whole site is chosen. The overview opens on a diagram of the architecture: lanes for what you see, the records, the engines, what sits under them and the checks, each box a file, each arrow what passes, and the same said in words. Left out, and counted: pictures, sound, fonts, 3D models, and two large Markdown reference documents.

**Alternatives.** Keep the program-only list in folder order. A diagram drawn once as an image. Generated groups from the import graph.

**Why.** The owner's direction: better organized, all the source, and a diagram of the architecture. Groups by role read the way the code is meant to be understood (decision 1's engines talking through records shows as a lane); an image would go stale and couldn't link to the files, and an import graph of fifty files is a hairball, not an architecture.

## 41. SQLite is the source of truth for CORE's records (01DEC2026)

**Decided.** CORE's records are kept in SQLite in the browser's private file system (OPFS, the "opfs-sahpool" file system of the official SQLite WebAssembly build, 3.54.1), run in a worker. One row a record (kind, id, its place in its list, its JSON) and a change log (every write, in order). CORE loads every record into memory once when it opens and writes back only what changed, record by record, one transaction a burst. Tabs take the database in turn under a Web Lock, so CORE, Xtrůd and the planning room share it, and hear each other's writes on a BroadcastChannel. Where a browser has no private file system, records stay in localStorage as before, through the same calls. A browser with records kept the old way has them moved in once.

**Alternatives.** Keep localStorage (one JSON blob). sql.js (SQLite in memory) with the whole file saved to IndexedDB after each change. A write-ahead log in IndexedDB as the truth, with SQLite as a view built from it (proposed first). The "opfs" file system with real file locking (needs cross-origin isolation headers, which the site's host can't send).

**Why.** The owner's direction: try SQLite as the truth, and benchmark. The benchmark (the demo's 675 records, then 10 and 100 times as many; Chromium, and Chromium with its CPU slowed four times): one change kept took 2.8 ms in localStorage at the demo's size but 45 ms at 10 times (245 ms slowed), and at 100 times localStorage refused (over its quota). sql.js rewrites the whole file every change: 240 ms at 100 times (690 ms slowed). SQLite in OPFS kept one change in 9 to 13 ms at every size. Loading everything into memory costs 30 ms at the demo's size, 300 ms at 10 times and 2.8 s at 100 times, so at that scale apps will query rather than load everything; opening the database alone stays near 100 ms. Measured in Chromium only (an iPhone's Safari is emulated here, not measured).

## 42. The rings: the engine, its outer ring, apps, CORE UI, Xtrůd, PULSE (01DEC2026)

**Decided.** TaskIAP is built in rings (ARCHITECTURE.md). The CORE engine holds the records and the only way to keep them (the store, the event loop, TRACE and permissions, time and the schedule's math, FMC). Its outer ring runs on the records by itself and only proposes (procedures, the forecast service, the assistant's queue). Apps (actions, minutes, RFIs, the schedule…) are full-featured on the engine and a few shared pieces, never on each other or the shell, and aren't standalone pages. CORE UI is the shell that hosts them. Xtrůd is the model and only the model, and assumes the engine is there. PULSE stands alone on a phone, reads the engine's store on the same device to tag a report against real activities, and syncs later (by hand for now). One of everything: one store, one loop, one TRACE, one calendar, one critical path, one Monte Carlo.

**Alternatives.** Standalone apps with their own stores, sharing a file format (discussed first). A kit extracted from CORE for apps to import. Leave Xtrůd's schedule, log and calendar where they are.

**Why.** The owner's direction: don't duplicate core functionality; more of Xtrůd belongs in the engine than is there; SOPs are the engine's outer ring; apps full-featured without the rest of the UI. A count of the duplicates agreed: three schedule engines, two save logs, four ways to turn a date into a day number.

## 43. The engine has its own folder, and one module for time (01DEC2026)

**Decided.** `engine/` holds the store, the event loop, TRACE, FMC with its pool and worker, and `time.js`, the one module for dates: day numbers both ways, working days, writing a date, a month or a moment, and reading one back. Xtrůd's date module and about 25 one-line copies across CORE, Xtrůd and the planning room are gone; the names Xtrůd's code already used still work, pointing at `time.js`.

**Alternatives.** Leave the engine's files in `workspace/` and only rename. Move everything at once, Monte Carlo and critical path included.

**Why.** A folder makes the ring visible: what's in `engine/` must not reach into an app. Time went first because its copies were identical in behaviour, so merging them changed no answer anywhere; the three Monte Carlos and critical paths aren't identical (Xtrůd's forecast costs each run from its estimate and reads start-to-start and finish-to-finish links that CORE's doesn't), so merging them changes numbers, and that's its own step with its own decision.

## 44. SQL reads the store itself, and proposes what it would change (01DEC2026)

**Decided.** The SQL app no longer keeps its own copy of CORE in a second SQLite (sql.js). It queries the store CORE keeps its records in: before each query, every list becomes a temporary view over the store's rows (each field a column, read from the record's JSON), the links a temporary table, and the four views (records, linked, open_items, late_items) as before; the store's own table and its change log are there too (main.records, main.changes). Queries only read. A result with an id column and columns named as fields offers to propose those values as changes, which wait in Changes waiting like any other. Reload from CORE, Write changes back and Open a .sqlite file are gone; Export .sqlite saves CORE's database file as kept.

**Alternatives.** Keep the copy (decision 41 made it a second database holding the same records). Let SQL write to the store directly.

**Why.** One of everything (decision 42): two SQLite engines holding the same records is the duplication the rings were meant to end, and a copy can go stale while you look at it. Writing straight to the store would skip the event loop, the procedures, the forecast and TRACE; proposing keeps people applying changes. All fourteen examples return the same rows as before. The app went from 505 lines to 365, and the page no longer loads sql.js.

## 45. What a day of delay costs is worked out when nobody has given it (01DEC2026)

**Decided.** A project's site time-related cost per working day, when no person has given one, is worked out by a written rule from its own records: the share of its budget that runs with time, spread evenly over its working days from its own start to its finish. Building or plant: its general conditions (supervision, site offices, equipment on hire) at 6%, 9% and 12% (low, likely, high). Temporary facilities serving another project (it has a host): mostly rental, at 50%, 65% and 80%. The figure's basis says the rule and the numbers it used, and that it's a standard assumption. It's worked out again when the budget or the dates change, until someone types a figure, which then wins. Liquidated damages and lost revenue stay off until a person switches them on: those come from a contract, not a rule.

**Alternatives.** Leave it at zero until someone fills it in (as it was). One share for every project. Ask the assistant for a figure.

**Why.** The owner: it should be automatic by default, with standard, clearly written assumptions and no language model. A zero made every item look free to wait on, which is worse than a stated estimate. One share fitted the site offices badly (their budget is mostly rental, so 9% gave $100 a day against the $650 the demo carries); split by whether a project hosts others, the rule gives $740. Figures that run on rules can be checked by anyone; a model's can't.

## 46. Search reads a full-text index in the store (01DEC2026)

**Decided.** The store keeps a full-text index of the records beside them: an SQLite FTS5 table, `search` (kind, id, project, title, body), where the title is the record's title, name or summary and the body is every string in it, read out of its JSON in SQL. Words are stemmed and accents dropped (porter over unicode61), so cranes finds crane and xtrud finds Xtrůd. Every write puts its records' rows back in the same transaction, and a database kept before there was an index has it built once, the first time it opens. `search(q)` in `engine/store.js` gives the records ranked (bm25, with the id and title counting ten times the rest), each with a snippet of the words found. What a person types becomes a query by rule: each word a prefix, quoted phrases kept, OR and NOT as typed, and anything FTS5 refuses runs again as plain words, so nobody sees a syntax error. It can be limited to some kinds and to the projects in view (records with no project count everywhere). The search box (Ctrl K) still matches apps, actions and records as you type, then puts the index's ranked records in place, with the words found marked (the text escaped first). Where records are in localStorage, search is as it was. The SQL app lists `main.search`, so MATCH works there too. The search box still searches everything, as its name says; the project filter is there for apps that want it.

**Alternatives.** Keep matching substrings in memory (no stemming, accents or ranking, and every record must be loaded). An index in JavaScript (lunr, MiniSearch): a new dependency and a second copy of every record's text in memory. An external-content FTS5 table over `records` (not possible: `records` has no rowid). A contentless table (smaller, but no snippets).

**Why.** Decision 41 says that at a hundred times the demo apps will query rather than load everything; search is the first thing that has to. SQLite already has FTS5, so it costs no new code to download, and keeping it in the write's own transaction means the index can't drift from the records, in any tab. Measured in Chromium on the demo's 676 records: the index takes 620 KB beside the records' 600 KB; one change kept takes 46 ms instead of 20 (in the worker, so the page doesn't wait); a search takes 20 to 25 ms, about 8 of them opening the database. At 10 times (6,751 records, a 5.6 MB index) a change still takes 46 ms and a search 40 to 55 ms. The first visit, when every record is kept for the first time, is about a second longer. A row is found again by its id's words, not by reading every row, which is what keeps a change's cost flat as the records grow.

## 47. Xtrůd models are Sprout, and Sprout is stored in SQLite (01DEC2026)

**Decided.** The owner: Xtrůd models are Sprout; Sprout is stored in SQLite. A model's source is rows in the store (one row a file, each top-level part its own file, every version kept), not text in localStorage or files on a disk; the text in those rows is what is edited, compared, signed and exported, so the whitepaper's text is the truth holds, and the text lives in SQLite. What a build makes from it (parts, numbers, features, requirements, packages, estimate lines, bounding boxes) is written beside it as tables, rebuilt from the source, and queryable with CORE's records. Xtrůd's own save log goes: the store's change log is the history. A folder of .sp files is an export. SproutSQL (sproutsql/) is where this is being proved before Xtrůd moves onto it.

**Alternatives.** Keep the source in localStorage with a queryable copy of the results (option A, proposed first). Make rows of the parsed model the truth and generate the text from them (option B: rejected by its own black hat: it loses comments, diffs and the language's shape).

**Why.** One store and one log for everything authored and everything tracked (decision 42): sync, search, history, audit and offline work come once, for models as for records. Keeping the text inside the rows keeps everything that made text the truth (comments, review, the folder export), and SQLite makes it findable and joinable.

## 48. WebGPU is assumed; WebAssembly SIMD where it's the better tool (01DEC2026)

**Decided.** For now TaskIAP assumes every browser has WebGPU. Work shaped for a GPU (FMC's runs, sensitivity sweeps, narrowing clash candidates, point clouds) runs there, one body each, with no fallback. WebAssembly SIMD is used where it's the better tool on its own merits (dense, branchy or small work: the critical path, working days in bulk, hashing, encoding, geometry), not as a stand-in for a GPU. The runtime is one consistent hybrid, not a choice of back ends: SQLite for the truth and every query, WebAssembly for dense work, WebGPU for parallel work, JavaScript as thin glue; each kind of work always runs in the same place.

**Alternatives.** A WebAssembly fallback for every GPU kernel, with bit-identical results required of both. Several back ends chosen at run time.

**Why.** The owner: assume WebGPU for now; it's not multiple back ends, it's one consistent hybrid. One body per kernel is fewer lines. The known edge, for now: a browser without WebGPU (an iPhone that can't run iOS 26, an older Android phone, some Linux and Firefox set-ups, locked-down machines) can't run those parts.

## 49. The event loop: the wiring is compiled; triggers only enqueue (01DEC2026)

**Decided.** The loop's engine is small and fixed (the queue in SQLite, a step per event as one transaction, effects at commit, replay). Its wiring is compiled from Sprout: who listens to what and what each handler can raise is known when a procedure is saved, so what follows from an event can be shown before it happens, a cycle between procedures is refused at save time, every cascade's worst-case depth is known, and a handler that reads a field its event doesn't have is an error. The runtime limits (depth 3, runaway detection) stay as the backstop. SQLite triggers may do three things only: keep derived tables in step (current versions, the search index), enforce append-only on versions and logs, and add an event to the loop's queue when a record changes, in the same transaction. Never logic. So nothing changes a record without the loop hearing of it (not raw SQL, a sync arrival, a migration or a bug), and the event calls scattered through CORE's code go. Who made a change, whether it came from another machine, and whether it is a replay travel with the transaction, so the trigger tags remote events and replays add none; writes to derived tables add none.

**Alternatives.** A loop dispatching dynamically, with cycles found only when they run away. Triggers for business rules. Events emitted by app code after each change, as now.

**Why.** The owner: should the loop be compiled (yes, its wiring), and triggers can add to the loop. A cycle found when a procedure is saved costs a correction; found on site, a runaway. A trigger that only enqueues can't hide a rule, and it catches every change.

## 50. Sprout moves from JavaScript to WebAssembly, slowly (01DEC2026)

**Decided.** Sprout compiles to JavaScript today; it moves to WebAssembly a piece at a time, starting where it pays (pure numeric and collection code, then the loop's compiled dispatch, then most of the runtime), with JavaScript left as thin host glue for the page, the network and effects. Each piece moves only with tests showing the same results and a measured gain, and every error still points at its Sprout line.

**Alternatives.** Stay on JavaScript. Rewrite the compiler for WebAssembly in one go.

**Why.** The owner: we can slowly move from JS to wasm; that's what compiled means. Sprout's cells never change, and the compiler already knows which code has effects (decision 32 in Sprout's own list), so pure code can move without touching how programs behave. Moving piece by piece keeps the site working at every step.

## 51. SQL writes become proposals, and a .sqlite file opens beside CORE (01DEC2026)

**Decided.** An UPDATE, INSERT or DELETE on a list's table (actions, punch…) no longer fails. For that query the list is a temporary table instead of a view, the write runs on it, and SQLite's authorizer refuses any write outside the temporary tables. I compare the table as it ends up with the records, show each one before and after, and offer to propose the changes, new records and deletions to Changes waiting; deleting a record is now a kind of change there (apply removes it and tells the loop; undo puts it back). A write to main.records, main.changes, links, a view or an opened file is refused with a message saying where writes go. Open a .sqlite file picks a .sqlite or .db file on this device and attaches it read-only as file, so a query can join CORE's tables with its tables; they're listed under the file's name, and Close it detaches it. The file is held in the worker's memory and copied into SQLite's, read-only, for each query, up to 256 MB: past that a tab can run out of memory. Export .sqlite is unchanged.

**Alternatives.** Translate each write into a SELECT of the rows it touches with their new values (every form of UPDATE, INSERT and DELETE would need its own translation). Copy the file into the private file system and attach it from there (more code, and a file left behind if the tab closes). Let SQL write to the store again, as before decision 44.

**Why.** The owner wanted both back. AI and SQL propose; people apply: nothing writes to records except through Changes waiting, so the event loop, the procedures, the forecast and TRACE see every change. Running the write itself on a copy gives SQLite's own answer for any write, rather than my guess at it.

## 52. One stored coordinate; PULSE's reports are records; QR tags next (01DEC2026)

**Decided.** Location is stored once: a model's anchor (latitude, longitude, turn) in its Sprout source; a project without a model gets a one-line Sprout site file with just its anchor. Everything else is derived by the engine and never stored as truth: site coordinates of reports, element positions, distances, what is inside what. The math is one module, `engine/geo.js`, used by Xtrůd's GIS and registered as SQLite functions in the store (site_x, site_y, site_lat, site_lon, box_metres, metres_between; deterministic). Xtrůd writes each model's site row and elements (box in site metres) to the store after every build, through the store's write path; R-trees of elements and of reports (each grown by its accuracy) and the confirmed links (report_about) are kept in step by triggers (decision 49) and may be dropped. Every PULSE report is also a field-reports record, its raw facts kept as they came: the GPS fix with its accuracy, the photo's own EXIF position and heading, the typed location and level. So correcting an anchor re-places every report. A report near an element is a maybe (inside the accuracy circle) until a person confirms it. Location is personal data: it stays in the record, never in telemetry. QR tags are approved for the next step: Xtrůd places and prints them, PULSE scans them in the app.

**Alternatives.** Store each report's site coordinates, or the elements' latitudes and longitudes. Match reports to elements by proximity automatically. A spatial extension in place of R-trees and a few functions.

**Why.** The owner: one stored coordinate, everything else derived, with the engine's calculations where both SQL and Sprout can use them. A stored derived position goes stale the day the anchor is corrected; a raw fix never does. A GPS fix on a site is good to a few metres, so proximity can only suggest.

## 53. Sprout is always SproutSQL (01DEC2026)

**Decided.** The owner: from now on, Sprout means SproutSQL (`sproutsql/`): Sprout 3's language, with SQLite as the source of truth between steps. Wherever CORE or Xtrůd runs Sprout, it loads SproutSQL's copy and, where a program's text or values are kept, keeps them in SQLite. CORE's procedures and what-ifs now load the language from `sproutsql/`, and the command line (decision 54) works each command out as a SproutSQL step. Sprout 3's rules are its numbered design decisions and what `sprout3.js` implements; the Sprout 2 sections at the top of the old spec don't apply.

**Alternatives.** Keep `sprout3/` as the runtime and SproutSQL as an experiment beside it. Load whichever copy a feature was written against.

**Why.** One of everything (decision 42): two copies of the language loaded into one page would each set `Sprout3`, and the last one loaded would win. Decision 47 already put Sprout's source in SQLite; this makes the runtime the same one everywhere.

## 54. The command line: commands are Sprout, writes are proposals, one tool for assistants (01DEC2026)

**Decided.** Ctrl K is a command line as well as the search. A command is a Sprout expression, worked out by SproutSQL with CORE's words in reach: every record by its id, each list (rfis, actions…) with open, late and all, each person by a word (sam), and a few verbs (close, answer, move, set, add), plus forecast, query (read-only SQL over the SQL app's tables), help and history. Most words aren't written by hand: as a type provider's are, they come from what CORE holds (every list because its table exists, every record, every field as its app types it, relations, people, events, procedures, and glossary terms by any of their names), each kind of word made by one piece of code; only the verbs are hand-written (close, answer, move, set, add, why, history, listeners, source, forecast, query). Completion offers a record's fields with their types and values, and a value is checked against its field's type as it's typed. The glossary (short form, full form, other names) is a list in `workspace/apps.js` for now: a hook for a glossary kept as records. help prints the kinds of word, each with an example from the records, and the verbs. Reads print in place, ids opening the record. A write never writes: it becomes a proposal in Changes waiting, shown with its before and after, and Enter applies it through the same apply, so the loop, the procedures, the forecast, TRACE and undo all see it (a setting applies on Enter for those who want it). Assistants get one tool, run_command, taking a command line: their proposals carry the command, which a person can read, edit and run again. The old record tools stay behind a setting. A line starting with ? is plain English for the model picked in Ask Claude; what it would change comes back as commands to run, and with no model it says so. With nothing typed, Ctrl K finds apps, records and actions as before. The minutes and the command line share one small engine (`workspace/complete.js`) for colouring and completing what CORE knows.

**Alternatives.** A command language of its own (another parser, another set of rules to learn). Commands that write directly. Keeping the assistants' structured tools (propose_update, propose_record) as their only way to act.

**Why.** Sprout is already the language of models, procedures and checks; one language means one set of rules, and the same words work in all of them. Proposals keep a person applying every change, as everywhere else in CORE. A command is something a person can read; a JSON tool call isn't, so an assistant's proposal written as a command is one a person can check, change and repeat.

## 55. SQLite is the only engine for CORE's records, in memory where there's no file system (01DEC2026)

**Decided.** The localStorage path is gone. Where a browser has no private file system (Safari's private browsing, an old browser), the same SQLite runs with the database in memory: in the worker, or on the page only where a worker can't start. Same schema, same calls, SQL and everything else working. A second after each write, and as the page is hidden, the database's bytes are saved to IndexedDB, and restored at the next start, so a reload keeps work; closing a private window wipes them, as the browser intends. Each tab has its own copy. A banner on every CORE page says so (Your current browser setup lacks persistence and coordination between tabs. Ensure you save backups often. This may be caused by private browsing mode.) with Save a backup, the same .sqlite file as SQL's Export, and can be dismissed for the session; why SQLite couldn't use the file system is in its tooltip and on the SQL page, on that screen only (EVENT-LOOP.md, rule 13). Without WebAssembly (Lockdown Mode turns it off) there's no engine at all, and CORE says so instead of opening. Records kept the old way (`taskiap.workspace.v1`) are moved in once and the key removed.

**Alternatives.** Keep localStorage as the fallback (decision 41: a second code path, with no SQL, search or versions). sql.js in memory. Coordinate the in-memory tabs (a leader tab holding the database for the others).

**Why.** The owner's direction: one engine everywhere, so every feature works the same in a private window, and say plainly when nothing lasts rather than quietly keeping less. The page side of the store got shorter (53 lines to 51) and the SQL app lost its SQL needs SQLite error; the worker grew by the memory mode and its snapshot (37 lines to 51). Coordination would be a second database protocol for a rare case; the banner already says there's none.

## 56. Records have their own syntax, as a library; every type of cell has its own fields (01DEC2026)

**Decided.** A literal word naming something CORE holds is that thing, typed: `'action-05` (by its id, or an alias the glossary gives, `'cwp-2.1`), `'stair` (a part of an Xtrůd model), `'compound` (the model), `'changed` (an event), `@sam` (a person). A field word after it reads the field as a typed value (`'action-05 due` is a date); a field word, a value and `!` proposes setting it (`'action-05 due tomorrow!`), and verbs work the same way (`'rfi-007 answer "Use the 1070 guard"!`, `'activity-stair move +2wd!`, `'action-03 close!`, `'action-05 owner @sam!`). Without `!` nothing changes: the line shows the change and the line that would propose it, so `a owner` inside a block stays a read. `!` is an effect (decision 33): it proposes through Changes waiting, and Enter applies, as for every command; the bare forms (`action-03 close`, `action-05 set [due : "fri"]`) still propose at once. Values carry their type: dates on the project's working days from `engine/time.js` (today, tomorrow, fri, next mon, +3wd, -2wd, end of month, 19APR2027; `fri + 3wd` counts working days), quantities in units kept in their dimension's base unit (`180mm = 0.18m`, 40kN, 3h, 12%, `2.5m in mm`), money (`$15k`), people matched to CORE's. Every type of cell has its own fields, each made by one piece of code from the schema (`workspace/cells.js`): a kind of record (its app's fields and what its records hold, typed by what they hold), a part (the numbers its requirements name, in their units, its requirements and its record), a model (its named numbers, worked out by Sprout itself from the model's text, its parts and requirements), a procedure (its steps), an event (what it carries, and the last one's values), a person (their open items, by kind), a glossary term, and the values (a date's, a quantity's and money's words are their kind's methods). Completion after a cell offers its fields and verbs, after a field the values it takes; a value of the wrong type is underlined as it's typed (`'rfi-007 due 40kN!`). Proposals show as this syntax wherever they came from, so what an assistant proposes is what a person would type. It is a library: Sprout's core is unchanged. The library gives the literal word's kind its methods, adds working days to the date's `+` and `-`, types the words shaped like values in a line, and joins phrases of more than one word (`next mon`) before Sprout reads it. Procedures load with it too.

**Alternatives.** Syntax in Sprout's core (a record literal, a setter operator, `:=`). Field words hand-written per kind of record. Reading a model's numbers by opening Xtrůd in a hidden frame (the bridge), which takes seconds and needs WebGPU; the model's own text, worked out by Sprout, is enough for its named numbers.

**Why.** A command reads as what it does, and the same words read and propose. Types caught as they're typed save a round trip through Changes waiting. One piece of code a type of cell keeps the words in step with the schema as it grows.

## 57. Field reports are an app in CORE, and come back in from a text message (01DEC2026)

**Decided.** The owner: yes, and for now from a dump of text messages. PULSE's field-reports records (decision 52) have an app in CORE, Field reports, so they are in CORE's index like any other record: search, links both ways, backlinks and the drawer. What came from the field is shown as it came and can't be edited there (who, when, the level and location as typed, the GPS fix with its accuracy, the photo and its own position, the report's own fields); a link to the position is worked out from the fix (a geo: address with its accuracy, opened by the device's own maps). A report's text is written on freely, as minutes are (decision 39): the same engine colours and completes it, ids in it link both ways, and its Action:, Decision:, Risk:, RFI: and Issue: lines are each one click from a record, with the report standing in for the meeting (its day, its reporter in the chair). Until someone writes on it, the text is what the report said; the fields and notes as sent stay as they were. A progress report links to its activity. PULSE's report text boxes use the same engine when it loads, from the records on the phone, and are the plain box when it doesn't.

Paste from a text (in the app, and in Import when the paste is PULSE's) reads one or many reports as a phone received them, with the phone's own lines among them, through PULSE's own reader: the format and its reader live in one file (`pulse/share.js`), which PULSE loads as a plain script and CORE imports. Each report read becomes a proposal in Changes waiting, kept under its own id, for a person to apply one at a time; one already in CORE (by id, or by type, time and text), already waiting, or pasted twice is skipped and said so, and the lines that belong to no report are listed. The share text gained what it lacked to come back whole: the level on its own line (it shared a line with the project, after a comma), the position to six decimals, metres beside feet, and the photo's name with its own position. When the share also carries the report's JSON, that is read instead, so nothing is rounded.

**Alternatives.** Parse the text in CORE with its own table of PULSE's labels (a second copy of PULSE's types). Import straight into the list with an undo, as the file importers do. Ask people to forward the email, which carries the JSON.

**Why.** One owner for the format means the writer and the reader can't drift apart. Proposals, not a direct import: a pasted thread is the least checked input CORE takes, and a report is testimony with a name on it (decision 19), so a person applies each one. A progress report pasted in links to its activity but doesn't move its percent complete: that stays with PULSE on the same device (decision 19) until sync. Location is personal data: it stays in the record; the geo: link is worked out on the page and goes nowhere unless someone opens it.

## 58. The download is one HTML file, built in the visitor's browser (02DEC2026)

**Decided.** The download page packs the main site into one HTML file (about 4.6 MB): every file in one gzipped archive inside the page, unpacked with the browser's own DecompressionStream by a small runtime (`offline/single.js`). Each page is written into the window with a `<base>` in a made-up folder named after the file; scripts, styles and pictures become blob: URLs, `fetch()` answers from the archive, modules import each other by full address through an import map, and links and history go back to the file's own address. The file is built from the live site when someone downloads it, so nothing big is committed. The zip, its launchers, the folder shim and the bundles are gone.

**Alternatives.** Keep the zip (hard to share: the owner's reason for the change). Commit a built file (about 5 MB more in the repository on every push that touches the site). Bundle each app with esbuild (CORE waits for its records at the top of a module; esbuild's bundles deadlock on that in a cycle). One file per app (the whole site already fits an email attachment).

**Why.** A file opens with a double-click and goes in an email or a chat. Serving the apps' own modules unchanged keeps one copy of the code: the file runs what the site runs. From a file a worker of modules can't start, so CORE's store runs SQLite on the page, in memory with its IndexedDB copy and its banner (decision 55).

## 59. Procedures apply; AI proposes unless a person delegates (03DEC2026)

**Decided.** The owner: procedures aren't AI, and we can even delegate to AI. A procedure is a person's decision,
written down and approved: an approved version applies its changes directly, in the step of the event that set it
off, and TRACE records each change against the procedure, its approved version (by hash) and the person who approved
it. An edited procedure doesn't run until its new version is approved. AI still proposes into Changes waiting, unless a
person delegates to it: a grant that names what it may apply (kinds of record, fields, projects, limits such as an
amount), until when, and who granted it; kept as a record, revocable at any time, none by default. A change applied
under a grant is marked with the grant and the model family in TRACE, and undoes like any other. TRACE records how
as well as who: the whole chain from the person who started it, each hop with its own authority, for example
`john → procedure-x (v 3f2a, approved by sam) → procedure-y (v 91c0, approved by sam) → opus (grant g-12, by john)`.
The chain is the event's why-chain (each event names the one that caused it), so it costs no extra bookkeeping. Replaces the
procedures half of decision 28 and the standing rule that procedures only propose.

**Alternatives.** Procedures only propose (as before: every run needs a person's click). Procedures apply only with a
per-procedure permission to add records (the old automatic adds, kept as an exception). AI never applies.

**Why.** A procedure is deterministic and can be read before it runs; approving it is the decision, so making a person
click its every result adds clicks, not judgment. AI is a guess, so it proposes by default; a person who trusts it for
a narrow job can say so, on the record, and take it back. Either way TRACE names the person behind each change.

## 60. The store stays open while a tab is using it (04DEC2026)

**Decided.** The store's worker keeps the database open between operations instead of opening it for each one. The
first operation takes the Web Lock (saying so on a BroadcastChannel, `taskiap.store.turn`), wakes the file pool, opens
the database, runs its schema, registers its SQL functions and prepares the writes' statements (the record, the change
log row, the search index's upkeep). The tab lets go (closes, puts the pool to sleep, frees the lock) a quarter second
after its last operation, or as soon as none is in hand once another tab has asked. The next operation opens it again.
Rare paths (people's SQL, an attached file, the authorizer) still use SQLite's own JS calls. In memory (a private
window) the database was already kept open; its writes use the same prepared statements.

**Alternatives.** Open per operation (as before: safe, but each small write paid for the lock, the wake, the open, the
schema and the functions). Hold the lock as long as the tab is open (another tab would wait for ever). Only an idle
timeout, with no asking (another tab would wait while this one stays busy). A leader tab serving the others (a second
protocol).

**Why.** Measured on the owner's iPhone (03DEC2026, /perf/): a small write took 2.5 to 3.1 ms opened per operation and
0.39 to 0.43 ms with the database kept open; statements prepared once and reused were about 1.5 times faster than
SQLite's JS calls preparing them each time. The lock still keeps tabs safe; asking keeps a busy tab from starving
another, and the short idle keeps a tab frozen in the background from holding the database for long.

## 61. Sprout's compiler keeps a speed-up only if real code gains (04DEC2026)

**Decided.** Three measured outliers are fixed in `sproutsql/sprout3.js`: a record of more than 8 fields finds a field
through a Map; a cell's call to itself in tail position with one value per input runs as a loop (each step still a
call of its own, so a cell made in a step keeps that step's inputs); and a cell given to a method that takes a value,
or a cell of parts ending in one plain term, is written once, not twice. `fastPaths(false)` turns these shortcuts off,
and `tests/optimize.js` runs 24 hand-written and 200 random programs both ways and requires the same answers, prints
and log. A direct call for `f x` is built but off unless asked for (`directCalls(true)`, or `SPROUT3_INLINE=1`);
constant folding, compile-time field reads and a shared subexpression are written up, not built, on the shelf in
`sproutsql/RESULTS.md`, for when real code needs them.

**Alternatives.** Keep every shortcut that wins a benchmark (more code, more ways to differ). Leave the outliers (a
lookup 139 times slower than a Map, generated code growing 3× per level of nesting).

**Why.** The owner's rule: correctness first, then size, simplicity and speed; keep a speed-up only if it is about 2×
on real code (the models, the procedures, the library's walks) or makes the code shorter. The direct call was 6× on a
million calls but no faster on the site offices model or procedure-07; the others were 1.5× at best in a tight loop.
Numbers in `sproutsql/RESULTS.md`.

## 62. C and WebAssembly where it pays: the forward pass with SIMD, and SQL functions in C in our own SQLite (04DEC2026)

**Tried.** The engine's small kernels written again in C and built with clang to WebAssembly (tools/wasm/): working
days (time.js), FMC's draws, triangle and forward pass (fmc.js), the site geometry (geo.js) and a field read from the
direct layout; and our own SQLite build from SQLite's amalgamation, in memory only, with geo.js's SQL functions in C.
Every answer is checked against the JS to the bit (the SQL ones against the official build within 1e-12: the C
library's sine is not V8's). The perf page times them side by side. Nothing in the apps uses them yet.

**Alternatives.** Emscripten (its download host is blocked here; plain clang needs nothing else). Porting whole engine
files. Leaving it all in JS.

**Why, and what to keep.** Correctness first; then a piece stays only if it is about twice as fast on something
people feel, or removes real JS, and only if real code calls it (the owner's rule). Measured in Chromium (perf page,
04DEC2026): the forward pass over 50,000 constraints is 2.0 times JS's speed in C and 3.0 times with SIMD (two
iterations side by side), so it is kept. Today only the Monte Carlo at scale (perf/fmc-scale.js) calls it; fmc.js's runRange
adds risks, gates, weather and the backward pass, and is the next thing to port. The geo SQL functions in C,
in our own SQLite, are 5 to 22 times the official build with JS callbacks (one call into JS a row; part of the 22 is
reading the anchor once a statement), so they are kept, for the store's views and triggers (report_where, near).
Working days are 2 to 3 times JS's speed on a million days, which nobody does at once: they stay JS; addWork's gain
(70 to 98 times) is a one-step formula JS can have too. The draws alone are 3 to 5 times faster, but they are inside
the forward pass, which keeps them. The triangle alone and metres between in the kernels are slower than JS (sine,
cosine and arcsine called back into JS), and the direct-layout reader isn't used by any app: shelved, not dropped (the owner: keep them for later; tools/wasm/README.md, On the shelf). Our SQLite is
786 KB (348 KB gzipped) against the official 879 KB (407 KB) with FTS5, R-tree and JSON, but has no OPFS VFS yet,
so the store can't use it until it has one.

## 63. Sprout 2.0 starts as a reference evaluator, and its editor is a Sprout page (04DEC2026)

**Decided (an experiment, at taskiap.com/2/).** The language in `docs/PROPOSAL-SPROUT-CORE.md`, with the decisions made
in conversation since (names can be bound again, `count`, `..` as the one way to join, cells worked out when read),
is built as one small evaluator, `2/sprout/core.js`: the definition, slow and readable. The library is Sprout
(`2/sprout/lib.sp`). A host (`2/host/`) runs Sprout, the loop and SQLite in a dedicated worker per tab, and the tab
only draws the views it's sent. The editor (`2/editor/editor.sp`) is a page of kind app: it edits pages, itself
included, and a change to itself runs at once, with the last good version kept when a change fails. Pages' source
is kept in SQLite as versions, only ever added. Effects are data: `save` builds a work order that `update` hands back
in `do`, and the loop carries it out. Nothing in 1.0 changes. The rules the code had to invent are in
`2/sprout/NOTES.md`, as questions for the owner.

**Alternatives.** Build 2.0 inside `sproutsql/` (it would change what 1.0 runs on); a shared worker for all tabs
(unreliable on iPhone, measured by the owner); the editor in JavaScript with Sprout only for the pages (no dogfood).

**Why.** The owner's top priority: a language small enough to fit on a page, proved by writing its own editor in it.

## 64. Xtrůd draws repeated parts as instances, and writes only the element rows that changed (04DEC2026)

**Decided.** In `parametricIDE/view.js`, the components made from one part's mesh are drawn as one three.js
InstancedMesh for their faces, one for their cut faces in a section, and one instanced LineSegments for their edges,
each instance with its own matrix and colour. Every body keeps its own objects: picking, the walker, drawings and every
per-part look still use them. Just before each drawing, a body that looks plain (shown, solid, not lit, its own
material) goes into its group and its own objects are hidden for that drawing only; a body hovered, tinted,
see-through, hidden or shown by build replay is simply left out of the group and draws itself. In `app.js`, toStore
keeps what it last wrote for each model (each row's JSON) and sends only the rows that differ, and deletions; the first
build of a model after a load, or after another tab wrote model rows, reads the rows from the store as before.

**Alternatives.** BatchedMesh (one draw for different shapes, but its per-instance colour and visibility need their own
upkeep, and it has no edges). Rewriting the bodies as instances throughout (picking, highlights, section, drawings and
the walker would all change). Merging edges into one world-space line set (rebuilt on every move). A hash of each row
instead of its JSON (smaller, but a collision would skip a write).

**Why.** Measured with /perf/'s big model test (11,064 parts): 33,204 draw calls became 27, and on the owner's iPhone
orbit was 7 frames a second. Reading every row back after each build was most of the store's cost when little changed.

## 65. The schedule app is PATH: Plan, Assess, Track, Hedge; risk belongs to the schedule (04DEC2026)

**Decided.** The owner: TaskIAP 2.0's schedule app is called PATH, short for Plan, Assess, Track, Hedge, its four parts.
Plan: activities, their logic, durations as ranges, calendars. Assess: FMC, the odds of the finish (P50, P80), what is
most often critical, what drives the P80. Track: progress from the field (PULSE), actuals against the plan, slip.
Hedge: risk responses, buffers, what-ifs and the cost of waiting. Risk is tied to the schedule, not kept in a separate
register: a risk hits the activities (or cost lines) it would move, and FMC carries it into the odds. PATH is one app
among the giga-project apps, reading and writing through the engine like the rest; FMC itself stays one, in the engine.

**Alternatives.** A plain name (Gantt, Schedule). Other names (TIDE, ODDS, ADVENT, CADENCE). Other words for the four
parts (Pull, Align; Phase, Allocate, Hold; Heal). A risk register as its own app beside the schedule.

**Why.** The owner: Hedge, because risk should be tied to the schedule. A risk only matters for what it moves; kept apart
from the schedule it becomes a list nobody prices. PATH names the critical path and the path to the finish, and its four
words cover the whole loop: make the plan, know its odds, see what happened, act on the risk.

## 66. One model, many applications; every cost belongs to something in the model (04DEC2026)

**Decided.** The owner: one model, many applications. A project has one model: its elements, activities, cost lines,
risks, procedures and records, kept in SQLite. Each application authors its own part of it and reads the rest: Xtrůd the
geometry, PATH the schedule and its risks, estimating the costs, PULSE what happened, Home the summary; FMC, in the
engine, joins time, cost and risk. No application keeps its own copy of another's part. In the estimate, every cost
belongs to something in the model: a cost per working day to an activity (it follows the duration), a quantity cost to
the elements it measures (it follows the model), a fixed cost (insurance, a bond, a fee) to the project or a package.
Nothing floats, so every figure traces back to something real, and when the model changes the estimate follows. FMC
costs every line in every run with that run's durations, dates, rates and risks, so time and cost come out together.

**Alternatives.** One large application holding everything (simpler at first). Estimate lines that may stand alone.
Separate estimate and schedule tools joined by exports.

**Why.** The owner: one mega app would be easier but too big, and many applications over one model force us to define
the interfaces. 1.0 showed the cost of not doing so (three critical paths, two Monte Carlos, the engine importing
cost code from Xtrůd). A cost tied to the model can be explained and forecast; a floating one can only be typed in.

## 67. PULSE is the chat, with the field built in; one box for talking, commands and the assistant (04DEC2026)

**Decided.** The owner: PULSE and the chat become one app, PULSE. Its heart is a chat: threads on a project, an area or
any record. One box does three things, told apart by a leading mark so a message never runs by accident: plain text is
talk to people (`@sam`); a line starting with `/` is a command (Sprout, the command line of decision 54; a write shows
its before and after and applies only when a person says so); a line starting with `?` asks the assistant, which answers
with commands a person can read and apply (AI proposes; people apply, unless they delegated, decision 59). A message can
carry where it was sent from: the GPS fix with its accuracy, a photo with its own position and heading, a scanned QR tag,
the level and room, all kept as they came (decision 52). The assistant turns a field message into proposed records (an
issue placed on the model near the photo, an RFI, an action). Things that need required fields (time, inspections,
hold-point sign-offs) are cards in the chat. Every message, command, result and proposal is a record, so the thread is
the trail; offline, messages wait on the phone and go when there is signal.

**Alternatives.** A separate chat app (named RADIO: requests, actions, decisions, issues, orders; UHOH and SIGNAL also
considered; SIGNAL is an existing messenger). PULSE as forms only. Telling commands from talk by reading the text
(less predictable).

**Why.** The owner liked it, a lot. Field people already report by texting (decision 57 reads pasted text threads); one
app with one habit beats two apps and a form people skip. A leading mark keeps it predictable.

## 68. Every contract has a small built-in provider; legacy systems plug in behind the same contract (04DEC2026)

**Decided.** The owner: yes. TaskIAP is about fifty applications over one model (decision 66), each a contract per kind
of record (its fields, its behaviours, its events, which application authors it). Every contract gets a small built-in
provider of our own: documents with revisions and stable links (in place of SharePoint), budgets, commitments and
actuals as plain records (EcoSys), assets and work orders (Maximo), PATH for the schedule (P6), Home and the wall screen
for reports (Power BI), threads in PULSE (Teams). A company with the real system connects it behind the same contract
with a connector, read-only first; which system holds the record is chosen per kind and per project, and changing it is
a setting and a migration, not a rewrite. Each provider does only what its contract needs and stops there.

**Alternatives.** Connectors only (nothing works without the legacy systems). Full clones of the legacy systems.

**Why.** Demos and pilots without anyone's licences; a small company needs nothing else; connectors can be tested
against a stand-in; and if our provider and the real system can both sit behind one contract, the contract is right.
The danger is scope: a stand-in that grows into a clone is years of work, hence one rule, only what the contract needs.

## 69. Every conversation has an explicit access list of roles and people (04DEC2026)

**Decided.** The owner: each conversation in PULSE has explicit access, by role and by person. A thread carries its
access list (roles such as superintendent, commercial or a contractor's package team, and named people), shown on the
thread itself, so who can read it is never a guess. Nothing becomes public by the number of people in it. The list is
recorded now and enforced at the one door when permissions are built (permissions later, without boxing them in). Being
in a private thread means nobody else can read it in TaskIAP; it doesn't take it out of the company's records (legal
holds and retention can still apply), and the app says so plainly.

When a thread is started, its list is pre-filled (from the record or project it's on, or the people in it) and shown for checking before the first message (owner, 04DEC2026).

**Alternatives.** By count (yourself, two people private, three or more public to the project). By what a thread is
about (inheriting a record's or project's visibility), with a restricted switch.

**Why.** Counting puts sensitive talk (a dispute, a safety incident naming a worker, HR, a claim) in public by default;
an explicit list of roles and people is predictable and fits regulated projects, where need to know is the rule.

## 70. A knowledge base summarized from the threads, scrubbed, and never more visible than its sources (04DEC2026)

**Decided.** The owner: an assistant summary that exports a clean knowledge base, scrubbed of noise and of things like
calling the boss names. The threads stay exactly as they were; the knowledge base is derived from them, each entry a new
record citing the messages it came from. Kept: decisions and why, what was tried and what worked, lessons, how-tos.
Scrubbed: noise (logistics, thanks, back-and-forth), remarks about people, personal information (names in an incident,
health, HR) and anything its readers may not see. An entry is never more visible than the strictest thread it draws on,
unless a person approves a cleaned version for a wider audience. The assistant drafts; a person approves before an entry
is published, unless they delegated (decision 59). The scrub cleans the export and never watches people: no record of who
swore, no tone scores, no flagging individuals (never rank people).

**Alternatives.** Exporting threads as they are. Editing the threads themselves. Summaries visible to everyone on the
project.

**Why.** The owner's aim for TaskIAP: very manageable data, calculations on an enormous scale, and things that are easy
for language models, and people, to reason about. A clean, cited, access-safe knowledge base is that for what people
said; rewriting threads would break legal holds and trust, and watching people would end honest talk.

## 71. Scope lives as flags on the model, traced both ways to the scope documents, the risks and the contingency (04DEC2026)

**Decided.** The owner: scope is defined not through a pile of PDF files but through flags on scope, and it's a two-way
thing with the scope documents. Things in the model (elements, packages, activities, cost lines) carry scope as fields:
in scope, which funding release, which phase, which package, which approval. Each scope item cites where it came from:
a clause of a scope document (with the document's revision), a risk that turned into real work, an issue, or a change.
The model is derived from the scope documents (the assistant can propose scope items from a document's clauses, each
citing its clause, for a person to apply), and scope documents can be generated back from the model. Gap analysis is a
set of queries: clauses with nothing in the model; scope in the model with no source; scope defined further than the
documents say; risks that became scope; and which issues were paid from known contingency (allowances tied to
identified risks) or from unknown contingency (the reserve), item by item. Funding releases are a scope flag plus a
cash ceiling per period; FMC holds back unfunded scope and prices the wait. Everything is traceable.

**Alternatives.** Scope kept in documents only. Scope in the model with no link back to the documents. Contingency as
one pot with no record of what drew on it.

**Why.** A query beats a search through hundreds of pages, a change of flags is an exact change order, and on a giga
project the money has to be traceable from the document that authorized it to the work and the risk that spent it.

## 72. SCOPE is an app; scope and the WBS are one thing, built from tags, with no breakdown structure (04DEC2026)

**Decided.** The owner: a scope app is required, because huge contracts have to be traced back to requirements,
authorized funding and who does what, and the project scope documents have to live somewhere. Its name is SCOPE (the
owner's; the backronym is open). SCOPE owns the documents as records (contracts, scope statements, requirements and
funding authorizations, split into clauses, every revision kept, the PDF attached as the original), the traces
(requirement to clause to model item to activity to cost line to payment; authorization to release to the packages it
unlocks; risk or issue to scope and the contingency that paid), who is responsible for each clause and package along
the contract chain, and the work no other app does (clause review with the assistant's proposals, the gap report,
change orders, releases and approvals). The flags stay on the model, so the other apps read scope without copying it.

The owner: scope and the WBS are the same kind of thing, influenced by MasterFormat and Uniformat but using neither;
one tree plus tags, unless tags only works. Tags only (the owner: NoBS, no breakdown structure). Two rules make it
work (mine): money and quantities live only on the smallest items and every total is derived; a tag used for totals
takes exactly one value per item, enforced by the store, and can be required. Tags with many values only filter.
Nesting lives in a tag's values (area: north, then podium, then level 2). Each tag has its own list of allowed values,
kept in SCOPE. A breakdown is any single-value tag shown as a tree; the WBS sent to P6 or EcoSys is whichever one
that system needs. Moving an item is changing a tag, one recorded change. The gap report lists items missing a
required tag. Tagline (mine, the owner agreed): Most projects run a WBS, OBS, RBS and CBS. We run NoBS. It is
literally true: work, organization, risk and cost breakdowns are all single-value tags. NoBS goes in the glossary as
no breakdown structure. Example (the owner's): every concrete pour in 2032, filtered, checked for scope, funding and package
boundaries, and put out for tender as a frozen version.

**Alternatives.** Scope with no app of its own (pages inside CORE only). One main tree plus tags. A standard
classification (MasterFormat, Uniformat) as the tree.

**Why.** The contracts and documents need a home and an owner on the project. Tags give several breakdowns at once
that each add up exactly once, so nobody fights over which breakdown is the main one, and one kind of record is less to
build and reason about than a tree and tags.

## 73. PMI's practices and terms are kept; its documents become records or views of records (04DEC2026)

**Decided.** The owner: document how we incorporate PMI and improve on it. docs/PMI.md does, sorting PMI's
documents into those kept as records, those generated as views, and those broken (the sorting is mine). Matching the
whitepaper, PMBOK sets practice and vocabulary, not mechanism. The stakeholder power/interest grid is dropped under
the standing rule never to rank people. Replacing the subsidiary management plans with approved procedures is open.

**Alternatives.** Follow PMI's documents as written. Ignore PMI.

**Why.** Clients and PMPs expect PMI's practices and terms, and documents kept by hand drift apart; one set of
records with generated views can't disagree with itself.

## 74. QUOTE estimates: every cost line tied to its dates, risk run in FMC's one Monte Carlo, and the basis of estimate generated (05DEC2026)

**Decided.** The owner: the estimating app has to help produce a basis of estimate, be very auditable, and tie into
the schedule and the full Monte Carlo for risk; you can't build an estimate without knowing your dates. Its name is
QUOTE (the owner's choice from names I offered): Quantities, Unit rates, Odds, Time, Escalation, shown on hover from
the glossary.

The shape (mine, from the owner's requirements):
- Dates. A cost line belongs to model items and to the activities that build them; move the schedule and the
  estimate moves. Escalation by year, labour rates by agreement period, time-related indirects and seasonal costs
  (winter heat and hoarding) all come from the dates. Cash flow per period falls out, and SCOPE's funding releases
  are checked against it.
- Risk. QUOTE supplies uncertainty on quantities, rates and productivity; PATH supplies duration uncertainty; the risk
  register supplies risk events tied to activities. FMC runs cost and schedule together in its one Monte Carlo, so a
  delay costs money in the same run, and gives the joint confidence (P50, P80) and the contingency, known and unknown
  (decision 71).
- Audit. Each line cites its quantity source (model item and version), rate source (quote, database or past project,
  with dates), productivity, crew, escalation index and assumptions; totals by any tag (NoBS, decision 72); any past
  estimate rebuilds exactly from append-only records; TRACE names who changed what; a comparison of two versions
  explains every dollar as quantity, rate, scope or time.
- Basis of estimate, generated from the records: scope included and excluded (SCOPE), the schedule version it rests
  on, method, sources, assumptions, exclusions, allowances, escalation, risk results, contingency, and the estimate
  class and accuracy range (AACE's class terms, not its text). The assistant drafts the narrative; a person signs it.
- Contract: QUOTE writes cost lines and rate records; it reads model items, scope tags and the schedule; FMC owns
  the math for time and risk.

**Alternatives.** Names: TAKEOFF, PROOF, PRICE, BASIS, METRE, LEDGER and others. An estimate apart from the
schedule, with risk as a percentage added at the end.

**Why.** Cost depends on when; an estimate without dates and joint risk is a guess with decimals.

## 75. Sprout's library is four rings, each using only what is below and beside it, under nine rules (05DEC2026)

**Decided.** The owner: a standard ring (always available), an extended ring and a batteries-included ring (usually
available), and a fourth ring of specialty things other libraries rarely have; each ring uses only what is below it
and beside it; Python should wish it had a library this consistent and Ruby one this comprehensive. The owner accepted
the assistant's nine rules (a word is a message to its thing; one word, one meaning on every kind, so `count`
everywhere; verbs give changed copies, nouns give parts, questions start with is- or has-; nothing changes in place;
several inputs in one cell in a fixed order; forgiving at the edges, errors at the writer's line; every word's note
carries an example that runs as a test; every word defined in Sprout, faster versions held to it; quantities, money
and dates are kinds). docs/SPROUT-LIBRARY.md has the rings, the rules and the proposed catalogue.

**Alternatives.** One library file. Rings that may call upward.

**Why.** Rings keep start-up small and the dependencies one-way; the rules make the library predictable for people
and language models.

## 76. A 2.0 app is one Sprout page in 2/apps, run by the editor's host in one shell page (05DEC2026)

**Decided (the assistant's, round 1 of fifty; the owner asked for good choices).** An app is `2/apps/<name>.sp`: title,
kind "app", requires, start, update (state and event to the next state), draw (state to views) and tests (each step a
check that gives true). One shell, `2/apps/app.html?name=<name>`, starts the same host the editor uses (Sprout and
SQLite in a worker; the tab only draws) and carries the demonstration notice and the copyright line, so no app can
leave them out. Records are saved with `save` (an effect, carried out when the turn commits, only ever added) and read
back with `"kind" records`; the first `begin` event (which carries today) seeds the made-up records when there are none.
Every app's tests cell runs in `node 2/sprout/tests.js` on both engines, and the site suite opens each app on a phone,
does its main action, reloads and finds it saved. The editor and the apps share one database in a browser, so once an
app has been opened there, the editor lists its page and it can be read and changed in place.

**Alternatives.** One HTML file per app (more copies of the notice and the boot). Apps written in JavaScript around
Sprout cells (two languages for one app). Seeding records from the host (an effect outside the app's turn).

**Why.** One door for records, one place for the notice, and an app is a single file a person or a language model can
read whole.

## 77. A person's event is written in its own turn's transaction: one commit a keystroke, not two (05DEC2026)

**Decided (the assistant's, round 3 of fifty).** A keystroke or tap from the tab, when nothing waits ahead of it, is
held in the loop rather than written at once; its turn's one transaction writes the event (as done), its effects, the
events they cause and the turn row together (EVENT-LOOP.md rule 4: one event, one step, one transaction). If the turn
fails, the event is written then with its try spent, so a failure is still a row. Anything with something ahead of it,
a due time or from the host goes in as a row at once, as before. The statements a turn uses are prepared once. What a
turn means is unchanged, and turns are not batched (that would be the owner's call).

**Alternatives.** Batch several editing turns in one commit (changes what a turn is). Write the event first, as before
(two commits to OPFS, about 18 ms more a keystroke). A journal mode that skips syncs (loses all or nothing on a crash).

**Why.** On the 207-card notebook, software Chromium, the event's own commit was about 18 ms of a 74–83 ms keystroke.
The cost: a keystroke whose turn is cut off by a crash part way is not in the log (as if it never arrived).

## 78. The 2.0 tables' shape has a number; an older shape is set aside, never deleted (05DEC2026)

**Decided (the assistant's, round 3, asked for by the coordinator after the owner's iPhone failed).** `SHAPE` in
`2/host/loop.js` is kept in `pragma user_version`. When a database's number differs, every table the loop and the
worker make is compared column by column with the wanted one; one that differs is renamed `<table>_before_shape_<n>`
with its rows, and made again; triggers are dropped and made again (logic, not data). A change of shape is then one
number more.

**Alternatives.** Migrate old rows into the new shape (worth it only for data people still need; the set-aside table
keeps that open). Delete and start again (loses people's data).

**Why.** `create table if not exists` skips a table of the wrong shape, and the error shows only when a turn writes.

## 79. The made-up project is one page every app reads; an app's first open is one host word (05DEC2026)

**Decided (the assistant's, round 5 of fifty).** The demonstration's made-up project (us, the consultants, the trades,
the people at each, the levels and areas) is one Sprout page, `2/apps/made-up.sp`, with its own tests cell; the host
reads it when it starts and gives it to every page as `made-up` (`made-up trades`, `made-up levels`). Ring 3 keeps only
words. An app's first open is the host's text word `records-or`: `"punch" records-or samples` gives the kind's records,
or, when there are none, saves the made-up ones and gives them back.

**Alternatives.** Records of kind `company` and `person` saved on every app's first open: each app would save the same
records (the store refuses a second copy, but the reads race), and they belong to Contacts (#28), where people can edit
them; worth it then, with this page as their samples. Keeping it in ring 3 (a library is for words, not data).
`records-or` written in Sprout in a ring (it can't be: `records` and `save` are the host's).

**Why.** One file, read once, nothing to keep in step; every app reads the same names, and swapping in records later
changes only what `made-up` is.

## 80. One store: 2.0 runs on 1.0's SQLite store, and 2.0's apps keep 1.0's record kinds (05DEC2026)

**Decided (the assistant's, round 9, the re-plan's first item; the seven questions it raised were answered by the
assistant, as the owner asked it to make good choices, and the owner may overturn any of them: see the end).** 2.0 has
no database of its own. Its worker opens 1.0's store, the one database every other part already shares, and 2.0's apps
read and write 1.0's kinds with 1.0's field names, so 2.0 opens on 1.0's whole demonstration project and a change made
in either shows in the other (a reload shows it for now).
1. **One opener.** 2.0's worker opens the store through `engine/store-worker.js` itself (pool `taskiap`, `/core.db`,
   Web Lock `taskiap.store`, the pool paused between uses, a tab that wants it asking on `taskiap.store.turn`, decision
   60; in memory with the IndexedDB copy and its banner where there's no OPFS, decision 55). `store-worker.js` exports
   `withDb`, `keep` (the record, its log row and the search index, inside a transaction already open, so a 2.0 turn
   writes in its one transaction), `write`, `ready` and `wrote` (the in-memory copy saved a second later); its prepared
   statements are kept per open database. It answers messages only when it is the worker's own script. 2.0's `open`
   (pool `taskiap-2`, a 4 s race) is gone; a hidden 2.0 tab lets the store go at once, as CORE's does.
2. **The pump runs under the lock.** The pump takes the store, runs turns while it holds it, and lets it go as 1.0's
   operations do. What the tab sends meanwhile waits in the worker (its inbox). A turn paused between its steps can
   lose the store to another tab; the loop's safety rule then runs it again if what it read has changed.
3. **1.0's tables are the records.** `records(kind, id, pos, data)` is the current state and `changes` the log (every
   version, only added): records only ever added holds in `changes`, and `records` is derived from it. 2.0's own
   `records(v, …)` and its per-kind counter are gone. The queue (`events`, `now`) moved into the engine's schema (it is
   the one loop's); beside 1.0's tables 2.0 keeps only `turns`, `waits`, `listeners`, `requires`, `code` and `versions`
   (pages' source, decision 47; shape 2 in `pragma user_version`). `"rfis" records` reads that kind in 1.0's order
   (`pos`); `"submittals" history` reads every version of a kind from the log, oldest first; the safety rule's counter
   is the kind's last `changes.n`; `"rfis" was r` gives the record as the run first read it. One index, derived:
   `changes(kind, id, n)`.
4. **Triggers.** Every row added to `changes` queues an event `changed` (kind, id, n), 1.0's writes too (EVENT-LOOP.md
   rule 14), pointing at the 2.0 turn's event when there is one. The demonstration's first writing is one transaction and
   one event, `seeded`, not 700 (`now` holds a row with depth -1 meanwhile). Updating `changes` is refused; deleting from
   it is allowed only for the demonstration's reset, the one exception to only ever added (demonstration data only).
5. **TRACE.** `changes` gains `who` (the person) and `turn` (the 2.0 turn that wrote it, whose row says how: the page,
   its version's hash, a grant; empty for 1.0's writes). 1.0's `store.write` passes the name CORE asks for
   (`trust.me()`); the 2.0 tab passes the same name to its worker, which puts it on every turn and every log row.
6. **Values.** A record is JSON in `records.data`, 1.0's format; Sprout text stays for pages' source. 1.0 leaves an
   empty field out (`R()` in `data.js`): read in 2.0, every field 1.0's app lists for the kind (`workspace/apps.js`
   `fields`) is there, "" when left out (JSON's null is "" too), so `r answer` works; saved, an empty one (or none) is
   left out again. A kind CORE doesn't list (the daily report) is kept as it is. Fields 2.0 doesn't show (links, the
   drawer's log) ride along untouched, since an app changes a record with `..`.
7. **Saving names the kind.** 1.0's records carry no kind field, and changes, meetings and safety use `kind` for their
   own, so a record is saved with the text word `"rfis" save r`, as it is read; the cell word `save` is for pages only. A
   new record goes at the end of its list (the next `pos`); a changed one keeps its place.
8. **One demonstration.** CORE's `fresh()` and its kinds (`SOURCES`) moved from `core.js` to `workspace/demo.js`, which
   CORE and 2.0's worker both import. Whichever opens first and finds no `meta` row writes the whole demonstration, `meta`
   last, in one transaction (a second writer finds it there and writes nothing), so CORE never lays its in-memory demo
   over 2.0's edits. CORE's Reset button shows once anything changed after it (`edited()`). 2.0's made-up records are
   gone; the made-up page keeps only what 1.0 lacks (levels, areas, the weather's words), and the daily report its days.
9. **Today and the project.** The begin event's today is the demonstration's (`TODAY`, 19APR2027), so late means what it
   means in CORE (ring 3's `is-late` is CORE's rule now, the same statuses ending it). A 2.0 app shows the project CORE
   has in view (`taskiap.workspace.project`, `PROJECT` in demo.js by default) by CORE's rule (ring 3's `in-view`, from
   the host's `view-of`), with a drop-down to switch (the view's `pick` and `project-pick`); the tab keeps the pick, so
   CORE opens on it too. A new record belongs to the project in view (`project-for`).
10. **Tabs hear each other.** After a turn that wrote records the worker says which kinds on `taskiap.store`, as 1.0's
    `store.write` does. Redrawing on what another tab wrote (CORE on 2.0's, 2.0 on CORE's) is the next round's.
11. **Nobody's work lost.** The first time 2.0 opens `core.db` (it holds no page versions yet), the page versions in the
    old `taskiap-2` pool's `/pages.db` and their `code` rows are copied in; the old file is left where it is, never
    deleted, and its made-up records stay in it.
12. **Ids.** New ids carry on CORE's numbering: ring 2's `next-id` gives the id after the highest of a word's ids, at
    the width they're written (rfi-019, action-23, punch-08, potential-change-06), and `numbered` takes a width.

**Alternatives.** 1.0 moves onto 2.0's store (versions as Sprout text): every 1.0 reader (the SQL console, search, GIS,
PULSE, Xtrůd, procedures) changes, and 1.0 is the bar. Two files attached under one lock: still two stores, two pools
and a transaction across files. Copying rows between the two stores both ways: two of everything, and conflicts. 2.0's
own `records` table in `core.db`: two tables of records. Holding the lock for a 2.0 tab's life: every 1.0 tab waits
(decision 60). Keeping `r save` with a `kind` field and renaming 1.0's own `kind` fields: 1.0 loses its names. A
SharedWorker serving both: unreliable on iPhone.

**Why.** One of everything: 1.0's store already has the lock, the pause, the private-window copy, search, GIS and the
log; 2.0 gets them by using it, and its own opener goes. Reading and writing 1.0's kinds is what lets 2.0 start with the
whole demonstration and be measured against 1.0 app by app.

**The field map (2.0's name → 1.0's).** 1.0's names win; fields only 2.0 has are added to the record and to 1.0's app's
`fields`, so CORE's drawer shows them.
- **RFI** (`rfi` → `rfis`): subject → title; question, answer, due same; raised (a date) → on (1.0's `raised` is the
  person who raised it: the name given); to (a consultant firm) → to (a person: whom RFIs went to, and 1.0's contacts at
  consultants); status open, answered, closed → Open, Answered, Closed, and 1.0's Draft (raised, not sent); the
  worked-out ball → 1.0's stored court (Contractor, Designer, Owner, —): raised → Contractor, sent → Designer, answered
  → Contractor, closed → —; the filter goes by court. 1.0's project, discipline, cost, days and links ride along.
- **Minutes** (`meeting`, `minute-item`, `action` → `meetings`, `actions`): title same; date → on; attendees (a list of
  names) → attendees (one text, names joined by ", "); a minute item → an Info line of the meeting's `items`, no record
  of its own; an action: what → title, who → owner, due same, open, done → Open, Done, meeting → from, and its meeting
  gains the line ["Action", title, its id], as CORE does. A new meeting is a Draft chaired by whoever made it, and can be
  issued. 1.0's kind, chair, status and notes ride along.
- **Punch list** (`punch` → `punch`): what → title; level and area kept, and CORE's location written from them ("Upper
  · Stair"); trade same (a text: the trades on the list and CORE's subcontractors); status open, done, checked → Open,
  Done (new: the trade says it's fixed), Closed; raised and due added (late needs a due date).
- **Submittals** (`submittal` → `submittals`): a record a revision → one record a submittal with `rev` (none in CORE's
  demonstration is rev 0), its earlier revisions its earlier versions in the log (`history`, ring 3's
  `revisions-before`); what → title; section → spec; trade (a firm's name) → from (an organization's id, its name
  shown); due same; status and result → one status: Submitted, Approved, Approved as noted (new), Revise and resubmit,
  Rejected (new), and 1.0's Not yet due, Waiting on design, Under review; reviewer, submitted and reviewed added.
- **Change orders** (`change` → `changes`): pc-001 → potential-change-06 on; what → title; cost → value; days and
  raised same; status potential, priced, submitted, approved, rejected → Draft, Priced (new), Pending, Approved,
  Rejected; approval sets 1.0's kind to Change order (the id stays, as potential-change-05's does) and the CO-001
  number is gone; the RFI it came from → links and reason; cause, basis, submitted and decided added.
- **Daily site report** (`daily`): 1.0 has none (field reports are PULSE's single observations), so it stays a kind of
  2.0's in the one store, on the project in view, its firms 1.0's subcontractors and suppliers, its made-up days in the
  demonstration's week.
- **Who** (the made-up page's us, consultants, trades and people) → 1.0's `orgs` (by type) and `contacts`.

**The assistant's answers to its questions (the owner may overturn any).** 1. Submittal revisions: CORE's shape, one
record, earlier revisions from the log. 2. CORE's own writes queue events too, except the demonstration's seed (one
event); the reset may still delete the log, the one exception. 3. A 2.0 app shows the project CORE has in view, with a
way to switch. 4. CORE redrawing on 2.0's writes: next round; a reload is enough now. 5. The old 2.0 database's records
stay in the old file; only page versions are copied; the file is never deleted. 6. Punch: level and area kept beside
CORE's location, written from them. 7. The made-up people and firms are CORE's organizations and contacts now.

## 81. The schedule's core is Sprout, in ring 3, with 1.0's engine's definitions (06DEC2026)

**Decided (the assistant's, round 10, the re-plan's second item; the owner may overturn any of it).** The working
calendar, the critical path and Monte Carlo are words of ring 3 (`2/sprout/batteries.sp`), written in Sprout, and give
what 1.0's engine (`engine/time.js`, `engine/fmc.js`) gives on the same network: a test runs both
(`2/schedule-parity.js`).
1. **One day number.** Ring 2's `day-number` now counts from 01JAN1970, as 1.0's `dayOf` does (it was from a day long
   ago; only differences were ever used), and `date` turns one back into a date. A working-day number is 1.0's `wdOf`
   (a day off counts as the working day after it), less the holidays before it.
2. **A calendar is a cell**: `calendar holidays` with `index`, `date-at`, `add`, `working-days` and `is-working`;
   `weekdays` is 1.0's engine's, `ontario [from, to]` adds Ontario's nine statutory holidays (1.0's lab's rules).
3. **A network is numbers.** `network [activities, calendar, today]` puts activities (text ids, dates, after, with,
   lags by id, done) in an order where each comes after what it waits for, as records of numbers and cells of numbers;
   `early-starts`, `late-starts`, `finish-of` and `monte-carlo` work on those, so the numbers strategy wasm can run
   them. Links are finish to start and start to start (1.0's `after` and `with`), each with a lag; one done, started or
   not yet started is treated as 1.0's engine treats it. `schedule` and `forecast` give dates.
4. **`sqrt` joins `floor` in the core** (both engines and wasm's subset): triangular draws need it, and Newton's method
   in Sprout (experiment 11) is slower and not the correctly rounded root 1.0's engine uses. A question for the owner.
5. **Seeded, not 1.0's dice.** 1.0 hashes its draws with bit operations Sprout hasn't got; `draws seed` is plain
   arithmetic (squaring modulo a prime). `monte-carlo` takes its draws as a cell `[run k | …]`, so the parity test
   hands it 1.0's numbers and gets every run's finish the same.
6. **PERT** is a table of its cumulative turned round (`pert-table`, worked out once a network, with ring 2's new `ln`,
   `exp` and `raised-to`), read by a straight line between two points (`from-table`).
7. **wasm grew two things**: a cell with `|` handed in as an input is written into the module (the draws), and a
   number worked out gives back the room it took (before, 100 runs of 1,000 activities grew memory by copying, 3.2 s;
   now 41 ms).
## 82. Live both ways on the store's channel; the editor's drafts are rows only ever added (06DEC2026)

**Decided (the assistant's, round 12).** Every write already says which kinds it wrote on the `taskiap.store` channel
(CORE's store.js, 2.0's worker). Each side has one listener, and a burst (a tenth of a second) is taken as one: CORE reads
those kinds again from the store into its records, indexes again and redraws the page (waiting while a box is typed in);
a 2.0 app, when a kind it has read is among them, gets its begin event again, with the project it has in view, so its
own `opened` reads them anew (the editor ignores a begin marked `again`). The events CORE's own writes queue are done in
the same transaction when no 2.0 page listens for `changed`, so they no longer pile up. The editor's edits not saved go
to a table `drafts(name, n, at, base, source)`, only ever added: written when typing rests 1.5 s, a card closes, cells
move, another page opens, or the tab is hidden; a page's draft is its newest row, if it was made from the version now
latest and has a source; Discard adds a row with none, Save makes it old.

**Alternatives.** Drafts as versions marked draft (every reader of versions would have to skip them); as a record kind
(CORE would load them, and every keystroke would go to the change log and the search index); a draft each keystroke
(megabytes an hour). A new `heard` event every app handles (seven apps changed for what `begin` already does). CORE
reading only the records that changed (the channel names kinds, not ids; a kind is cheap to read again at this size).

**Why.** Nothing new in the protocol, one place each side, and the apps unchanged; drafts follow the store's rule
(only ever added) and survive a phone that leaves without asking, losing at most a second and a half of typing.

## 83. PATH revision 1, and a library word reaches WebAssembly from anywhere (06DEC2026)

**Decided (the assistant's, round 14; the owner may overturn any of it).**
1. **The numbers strategy wasm runs a library word wherever it is sent its message** (one with a note's example:
   `monte-carlo` inside `forecast`, `early-starts` inside `schedule`, the new `levels-pass` inside `network`), not only
   a run a page's own step starts. A page's inner cells still run in WebAssembly only at depth 1, since one sent its
   message inside a loop done in JavaScript would copy its message into the module every time; a library word is sent
   one message for a whole piece of work. Held to the referee: forecast on random networks gives the same P50, P80 and
   runs, with exactly one more run in WebAssembly than the network alone.
2. **The 2.0 host chooses the strategy** (`2/host/worker.js`, `prepare`), so apps in the browser get it; the shipped
   default stays `js`, so the editor's and the tests' other sets are unchanged.
3. **`network` finds its order by passes** (`levels-pass`, ring 3, numbers only, so WebAssembly runs it), repeated until
   nothing changes: one pass when activities come mostly in order, as 1.0's data does. Before, it stepped level by level
   and looked a field up by walking every field (`get`); `get` now has a faster version underneath, as `has` had.
   1,000 activities: 37 s to 0.9 s in Chromium (1.9 s in Node).
4. **1.0's assumed range** is `network`'s default: low and high not given are 0.9 and 1.4 times days, rounded, 1 at
   least (1.0's `compile`); before, no spread.
5. **No finish-to-finish or start-to-finish links**: 1.0's data and docs/spec/core.md have only after (finish to start)
   and with (start together), so neither is built until something needs it.
6. **PATH's runs are 2,000** (1.0 starts with 500 and refines toward 10,000 in the background): a change answers in
   about 200 ms on a project of 14 activities, and on every demonstration project the P80 from 2,000 runs is within one working day of the one from 10,000.
   Refining in the background is for when the host can run a turn's work after the view is drawn.
7. **A bar is text**: the view word `bar` is 40 places of ▇ (its days), ░ (its float) and │ (today), in a monospace
   label, so no new tag is needed in the tab and it fits a phone. Critical is red (class critical), never green.

**Alternatives.** Compile `forecast` whole as one module (dates and percentile aren't in the subset; the work is all
in `monte-carlo`). Wasm on by default everywhere (the editor recompiles page cells as you type; not measured). A
topological sort by depth-first search (needs a changing visited set; Sprout's cells are immutable). Real bars as a new
tag drawn by the tab (the tab is being changed by another round; text bars were enough to start).

**Why.** FMC is the core: the forecast must be fast where people use it, in the app, not only in a benchmark that calls
the runs itself.

## 84. Hedge in PATH: risks, open items and cost in the runs, refined in the background (06DEC2026)

**Decided (the assistant's, round 16; the owner may overturn any of it).**
1. **What goes into the runs is ring 3, by 1.0's rules** (`2/sprout/batteries.sp`): `risks-in` (open risks with days or
   cost, `risk-chance` of the likelihood, on the first activity not done each `bears-on`, else on the finish itself),
   `open-items` (procedure-07's `holds-work` rule over the `holding-kinds`, each clearing on `needed-by`: its Expected to
   clear, else the day its kind is needed by; none: dark, never given a date), `cost-basis` (base, what a working day
   later costs, the planned finish; 1.0's `delayOf` and `autoTime`). `bears-on` goes one step (links, from, wbs, cwp,
   pwp); 1.0's step through a requirement to the model's parts isn't read yet.
2. **An open item gates; it doesn't draw.** It is a network's `held-until` (not started: no sooner than the working day
   after it clears, as 1.0's engine), so the critical path shows it too. A risk is drawn: `hedge` puts the risks, in id
   order, as numbers only (four a risk) and each activity's own; `monte-carlo`, `risk-costs` and `activity-odds` draw
   risk j at `draw [run, activities + j]`, so 1.0's dice can be handed in and every run compared.
3. **Numbers only, so WebAssembly runs it**: risks as one cell of numbers, not records (a record handed in, or `=`,
   sends the whole word back to JavaScript: 500 runs of 14 activities took 364 ms there, 20 ms in WebAssembly). `length` takes the days added; `forecast` gives the P10 to
   P90 of finish and cost with the P80's band (ring 2's new `quantiles`: 1.0's order statistic); each activity's
   criticality and finish spread are counts in one cell (`activity-odds`, 65 for each activity: 1.0's 64 bins and one for critical), said by `odds-of`.
4. **Better than 1.0 in one place**: an activity's float is counted against the finish before the days of risks on the
   finish itself; 1.0 counts those days as everyone's float, so its last activity seldom looked critical. The parity
   test compares criticality only where no risk is on the finish.
5. **Refining is the app's own event after its view**: a host effect `[on : …] later` (2.0 host, a few lines) queues
   the app an event below a person's (priority −1), and the pump draws the view before running it, so the answer shows
   first and a tap goes before the next slice. PATH answers a
   change with 500 runs, then 500 a turn (each about 0.1 s) until 2,000 runs or more give the P80 to a working day and
   its cost to half a per cent (1.0's `settledEnough`), at most 10,000; then prices each open item, one a turn.
6. **`sort` of numbers least first has a faster version underneath** (`compile.js`): when the order is `[a b | a < b]`
   and every item is a number, nothing needs asking; 10,000 finishes sorted in about 30 ms, not 125.
7. **Money is ring 2's**: `dollars` (moved from change orders), `to-the-100` (a forecast, no cents) and `grouped`.

**Alternatives.** Gates as draws (they are dates; drawing them adds nothing until an item has a range). Risks as
records (clearer, but out of WebAssembly). A host loop that keeps running a page's word after its view (new protocol;
an event the app asks for is the loop's own rule). Weather now (1.0 draws its years with bit operations; next).

**Why.** FMC is the core: a project needs to know when to do what and how much it may cost, with what may go wrong in
it, and a person needs the answer at once, not after 10,000 runs.
## 85. PULSE drives the apps through their own pages; messages and reports are records and small values (06DEC2026)

**Decided (the assistant's, round 17, under decisions 66, 67, 69, 70 and 80; the owner may overturn any of it).**
1. **One model, many interfaces.** A `/` command is found from the app's own page, never listed by hand: the host word
   `"rfi" app` gives an app's page as it runs (its latest version), PULSE runs its `update` with the begin event it was
   sent, draws it (once as it opens, once with its Add form open) and reads what a person could press or type with the
   view word `controls`. An action is a button that isn't a choice (a choice's `on` says `is`); what it needs is the
   text boxes and choices drawn since the button before it. `/rfi rfi-004 answer "Use a lift"` sends the app's update
   the very events its own buttons send, in PULSE's turn, so the app's rules (an RFI needs a subject and a date) and its
   saves are the app's; its `note` is the reply. A page that `requires` `apps` has every app in the list of apps kept
   (seeded) as it opens, and after its own writes is sent its begin event again, so its cards read what it just did.
2. **Messages are records** of a kind `messages` in the one store (id, project, thread, who, at, text, kind, photo,
   place, cites, apply, report, base, reply-to), only ever added: a proposal is settled by a later message, never by
   changing it. A thread is a record's id or the project's (its channel). Read marks are each person's `seen` record.
   `at` is the demonstration's day with this device's time.
3. **Live cards**: an id named in a message shows as round 13's record line; PULSE reads only the kinds the messages
   name, so round 12's live channel sends it begin again when one changes.
4. **`?` the assistant** answers by plain rules when no model is connected, and says so on every answer: counts and
   reports by kind (late, open, closed, by CORE's rule), each record cited; a proposal when a record and one of its
   app's actions are named, applied (run as the person) or dismissed by a person. 1.0's model path (`workspace/ai.js`)
   runs in CORE's tab with the key there; joining it to PULSE's worker is the next revision.
5. **Reports (the owner, mid-round).** A report is one small value, `[kind, where, columns, sort, group, detail]`, run on
   its kind's records in view; each follow-up (less or more detail, add or remove a column, sort or group by, only
   someone, someone too with close forms, late or open, back) makes a changed copy with `..`, kept in a new message
   whose `base` is the last, so back works and every step stays in the thread. The card shows the report in one line,
   which forms matched, each column as a button that takes it off, the table (one card a row on a phone), Pin and CSV
   (as text, for now). A personal column (date of birth) shows only to a role that may see it (Human resources here);
   otherwise the card says why. People are CORE's contacts; three made-up ones (Steve, Stephen, Steven, with dates of
   birth) were added to the demonstration, which had none.

**Alternatives.** Each app listing its commands in a cell (a second description of what its buttons already say).
Commands calling the apps' inner cells (raise, give-answer) directly (skips the app's own event handling, and the names
differ app to app). Messages edited in place for a proposal's state (breaks only ever added). Reports as SQL text (not a
value a person or a model can change one field of). Every record kind loaded for cards (fine now; not at a giga project).

**Why.** The owner: one model, many applications, and PULSE a first-class interface to all of them. Driving the app's
own update is the only way a command can't drift from the button; reading the page is what makes a new app's actions
appear in the chat with no work. Small values changed by copy keep reports easy for people and models to reason about.
## 86. The editor runs over the app, in the same worker, only when Edit is tapped (06DEC2026)

**Decided (the owner: yes to an editor always available; the conditions the assistant's, agreed).** Every app's shell has
an Edit button. The worker fetches the editor only then, parks the app (code, state, views) and runs the editor as the
app, on the app's own page, with the parked state as its preview (a host word, `"rfi" live`). Done keeps edits not saved
as a draft (round 12's) and runs the app again as saved: a new version if Save made one. A page that came with the site
says it is shared whenever it is open. The console is one host word, `run-step`: a step with `state` and the page's cells
in reach, its effects listed and given true, or carried out by the editor's turn when the person presses Run it.

**Alternatives.** The editor in a second worker or an iframe (two copies of Sprout and the store's lock shared again);
the editor always loaded with the app (every start-up pays for it); Done running the draft for this tab (records written
by code no one saved); a records browser and an inspector as their own panes (the console already shows any value, and
records as a grid).

**Why.** The editor already is an app, so in place is parking one app and running another: no new protocol, start-up
unchanged, and nothing reaches anyone else except through Save.

## 87. The lab reorders the queue: queries and undo before our SQLite build (06DEC2026)

**Decided (the assistant's, from six experiments the owner asked for; the owner may overturn any of it).** The lab
(`2/lab/`, one page and one script each, on today's engines unchanged, made-up data) measured three of the
queue's items and three of Sprout's ideas, each to a verdict. Queries instead of loading (keep, sooner): at 10,000 RFIs
reading the kind into cells takes 122 ms in Chromium, an index a question answers in 1 to 7 ms, the same answers.
Undo and as-of from the change log (keep, sooner): a few queries over `changes` and its index as they are. Both need
nothing from our own SQLite build, so they move ahead of it (the queue's 3 and 4). Values as fixed bytes (keep, where it
is): 234 bytes an RFI against 1,185 as cells, a count over 100,000 in 0.28 ms. Scenarios as forks (keep, idea 6): a copy
of the store costs about as much as the forecast run on it. Uncertain numbers (change, idea 1): keep the writing, work
them out through the schedule's runs, not as cells of samples. Speaking to PULSE (keep, idea 8): the text path works;
the microphone is to be tried on the owner's iPhone.

**Alternatives.** The queue's order as agreed, our build first (both moved items run on the official build today);
measuring on Node only (Chromium is closer to the phone, though not one).

**Why.** The demonstration already crosses a response's 100 ms at ten thousand RFIs; queries fix that with SQLite as
it is, and as-of and undo give every app something visible for a few queries.

## 88. WHAT-IF: a what-if is a fork in the page's state; Apply is one turn with a decision (06DEC2026)

**Decided (the assistant's, for the owner's WHAT-IF in PATH, idea 6, decision 65's Hedge).** A what-if is a named series
of changes (an activity's working days, a start moved, a crew's size, a new risk, an open item clearing later) applied
to copies of the records PATH already holds; cells never change, so the fork costs nothing and the real records can't
be touched. It is worked out against the real schedule with the same dice (both in slices as PATH's refining draws
them), and shows both finishes, P50s, P80s and costs, what became or stopped being critical, both sets of bars over one
span, and the difference in a sentence. Several are kept side by side by name, in the page's state only. Apply, by a
person, with a why: the changed records go through the app's own saves (the same as the change by hand, held to it by
a test) in one turn, one transaction, plus a decision (CORE's `decisions`: what, by whom, when, why) linking them; the
loop now logs the person using the app as who. A second crew divides that crew's activities' working days (rounded up),
since the schedule doesn't level crews yet.

**Alternatives.** The lab's fork of the store (sqlite3_deserialize, 7 to 11 ms) or a savepoint rolled back: both safe,
but the app would read its records again from the copy, and a savepoint holds the store's write lock while a person
thinks. What-ifs kept as records of their own (they'd outlive a reload, but the owner said nothing on a fork reaches the
store until Applied). Apply with no record of why (TRACE gives who and when, not why).

**Why.** The app already holds the records as values that can't change, so the cheapest safe fork is no copy at all;
the store copy stays the way for a what-if that must run queries (a whole-store question, an overnight what-if).
## 89. TODAY: one thing that needs you at a time, with its app's own actions; the feed ends (06DEC2026)

**Decided (the assistant's, round 20, under decisions 66 and 85; the owner may overturn any of it).** TODAY is an app
(`2/apps/today.sp`) that asks five apps' records what needs you (an RFI with you or late, a submittal waiting on review,
a punch item done and waiting for your check, a change waiting for a decision, a meeting's action due) and PATH whether its
P80 finish moved since you last looked. Which records need you is TODAY's own small table, by the records' own words (the
ball, late, the status); what can be done with one is never TODAY's: its buttons are the app's, found from its page by the
view word `commands` (moved from PULSE, with `act` to do one, so both use one), an action item's after its meeting is
opened. A record is shown by one view word, `record-view`, under CORE's labels (the host's `"rfis" field-labels`). Later is
a record of kind `later` (id later-<record>-<person>, until the next working day); the forecast last looked at is a
record of kind `looked`. Skip lasts this sitting. The feed ends with counts by app; nothing more loads, and no person is
ranked (records are put in order by ring 3's `ranked`, as the apps do). PATH's P80 is read from PATH's own state as it
opens (its first runs, the same each time). Change orders' Approved and Rejected now send `result`, as submittals' do: a
button whose event says `is` is a choice (decision 85), and these are actions.

**Alternatives.** Each app listing what needs you (fifty copies of one idea, and a second description of the buttons);
one big query over every kind (fast, but the rules move out of the records' own words); Later as a field on the record
(changes CORE's record for one person's convenience); an endless feed with new items pulled in (the owner: lists end).

**Why.** The owner: one thing at a time on a phone, thumb-reach buttons, no second copy of any logic. Finding actions from
the apps' pages makes a new app's buttons appear on its cards with no work, and moving the finder into the view words is
the second app needing it.
## 90. The grid and the board: one sheet worked out in Sprout, looked at in the tab, changed through the app (06DEC2026)

**Decided (the assistant's; the owner asked for Excel's grid and Trello's board as shared view words).** An app gives
`grid` or `board` (2/host/view.sp) its records, its columns, a name for them and its own event for a field changed in
place; `shown-as` picks list, grid or board in one line. A column is a field (with a kind, options or `lock`) or a
formula: a step over the record, worked out in Sprout and shown read-only. Both are drawn from one sheet (each cell
its value and its text as shown). Looking is the tab's (2/host/sheet.js): sort, filter, choose cells, flip a card,
scroll; nothing of it is kept or sent. Every change goes back as the app's own event with id, part and text, so its
rules, its save and the change log apply as for any other edit; a change to several records at once (a paste, a fill
down) is shown first and applied as one event a cell. A card's back is the same columns, changed in place the same way.

**Alternatives.** Sort and filter in the app's state (kept and testable in Sprout, but every app would carry the same
fields and cases, and a tap would wait on the worker); a paste as one event the app takes apart (fewer turns, but every
app would need its own paste case); the board's back as the app's record page (richer, but not every app has one).

**Why.** One line an app, the rules in one place, and what's only looking stays instant on a phone.

## 91. A report is a notebook: figures as small values, live until issued, frozen in the record (06DEC2026)

**Decided (the assistant's, the monthly report's first revision; the owner may overturn any of it).** The monthly
report (`2/apps/report.sp`) is prose with live figures, after Jupyter. A figure is one small value, `[part, key, label,
value, rule, from]`: what it says, the rule it follows, and each record it counted, so the view word `live-figures`
shows any of them one tap from what it was worked out from. The figures are worked out again whenever a kind they read
changes (the host's begin again). The schedule's figures come from PATH's own page, run in the report's turn (decision
85), never a copy of its cells. Issuing keeps the figures, the finish and the words in the report's record (a kind of
2.0's own, `monthly-reports`), so later changes can't alter it; the next report compares its finish with the last
issued one, and lists what moved from the change log since that issue was logged (before any issue, each finish against
its baseline). The assistant proposes a paragraph as a card a person applies or dismisses.

**Alternatives.** Figures typed into the prose as `{finish}` holes (nicer to read, but a hole in a text needs an escape
for `{`, which Sprout's text uses); an issued report as a version of the page (the page is shared code, not a project's
record); the report's own copy of PATH's network and forecast (two schedules); as-of worked out from the change log
(its times are the device's clock, not the demonstration's dates: waits for undo and as-of).

**Why.** Every number an owner reads must be traceable and can't change after it's sent; small values make both a
matter of keeping the value.

## 92. The blocks palette is drawn in the tab; the page only answers what steps give; slot rules in the blocks (06DEC2026)

**Decided (the assistant's; the owner asked for a palette that teaches and opens well under 100 ms).** The palette is
completion, and completion for typing already lives in the tab (2/host/tab.js): both now use one `reachOf` over the
words the view carries, so a tap on a chip draws the palette at once with no turn of the page. What the tab can't know,
what a step gives here, it asks with one editor event, `peek` (texts run on their own against the preview's state with
`run-step`, nothing carried out); the answers fill in the palette's previews and a path's steps (inspect). An edit is
still the editor's (`block-edit`, checked by the reader and by `rules` in 2/sprout/blocks.js: a held slot takes a
cell, `if` keeps [when true, when false], `match` keeps its pairs), so the text stays the one truth.

**Alternatives.** The palette worked out in Sprout on each tap (round 18: 52 to 266 ms, a turn of the whole page for a
look); cached in the editor's state per page (still a turn per tap and per letter); slot rules as types on the reader
(a type system for three sentences).

**Why.** Looking stays instant and only changing goes through the page; one completion, not two.

## 93. 2.0's front page in five parts; the lab in one folder; where 2.0 stands against 1.0 in one file; the docs indexed (06DEC2026)

**Decided (the owner asked; the layout is the assistant's).** `2/index.html` is a front page in five parts (use it,
build with it, how it works, what's happening, the lab), one line a link. The measuring pages and the lab's
experiments live in `2/lab/` (`perf.html`, `wasm-bench.js`, `wasm-probe.js` and the six experiments that were in
`2/experiments/lab/`); `2/perf.html` stays as a page that sends on to `2/lab/perf.html`. The split of features between
1.0 and 2.0 is one file, `2/progress.json` (a row a feature: its 1.0 place, its 2.0 place, a status in plain words),
drawn on the front page as a table (cards on a phone); each round updates the rows it touched, and the site suite
opens every link in it. `docs/README.md` indexes the docs with their status; each round's entry is its own file in
`docs/rounds/`, with one line in ROUNDS.md's index.

**Alternatives.** The progress written into the page's HTML (a second place to keep true); worked out from the code (no
honest way to read "at 1.0's level" from code); a Sprout page for it (more than a list needs). `schedule-parity.js`,
`perf-real.js` and `2/experiments/` stay where they are for now: `2/sprout/tests.js` reads them by path.

## 94. The time machine: undo, as of a date and what changed since, for every app, from the change log (06DEC2026)

**Decided (the assistant's, from the owner's queue item 4 and the lab's experiment 3).** The host gives every 2.0 app the
time machine (decision 144: the date at the top is the way in, and one slim line at the top while looking back; the view
word `time-bar`, its events framed as the host's, never the app's): no app has code for it.
**Undo** takes back the last change you made (the newest turn whose changes name you): a turn of its own, routed like
any event, whose changes keep each record's version before that turn again; the log only grows, the undo's event holds
the turn it undid, and an undo is undone the same way. It is refused, saying why, when a record changed again since.
**As of a date**: the loop reads records as they were (each one's last version up to the log's place for that date, by
the changes index), the app's today is that day, and nothing is kept meanwhile (a save says why and what to do).
The log's own number orders it, never the clock: a date's place is just before the first change logged after it.
**What changed since** the day looked back to: the records of the app's kinds in the project in view, a sentence each
(ring 3's `change-said`). **The demonstration's
past**: CORE's seed logs each record's earlier versions, dated in the demonstration's own calendar (`workspace/demo.js`
`past`), so looking back shows something; the last version of each is the record as seeded.

**Alternatives.** Per-app Undo buttons and as-of code (fifty copies); undo by deleting the change (the log is only
added to); as of by the device's clock (a clock set back would reorder the past); a separate history table (the log
already is one); clocking people's changes in the demonstration's calendar (CORE's writes keep the real time).

**Why.** One place gives every app the receipt and Undo the RFI parity list asked for, and a past to look at, for a few
queries over the log and two partial indexes (by turn, by who).

## 95. The home page's 1.0 and 2.0 section is written at publish from the files that keep it true (06DEC2026)

**Decided (the owner asked for the section; the build is the assistant's).** `tools/home/build.mjs` writes the section
between `<!--two ...-->` and `<!--/two-->` in `index.html` from `2/progress.json` (each row now has an `area`: field
and records, schedule and FMC, model, money, the platform), `docs/SPROUT-BETA.md` (ticked of total, by part),
`2/log.html` (the newest day's first three lines, each its first sentence, and its first three phone screenshots that
aren't of the home page), `2/measured.json` (a few numbers as measured, with where, when and the source) and the
glossary in `workspace/apps.js` (acronyms with their full term on hover). The publish runs it before the other
generated files (`tools/publish/vp.sh`); the site suite runs it with `--check`. The old card that fetched
`progress.json` at run time (and was hidden in the one-file download) is gone.

**Alternatives.** Fetching at run time (nothing to rebuild, but empty offline and a flash while it loads); copying the
numbers by hand (stale by the next round); measuring live on the home page (slow for every visitor, and a cloud
machine's numbers aren't a phone's). The measured numbers are the one hand-kept part: each row cites where it came from,
and a round that measures again replaces its row.

## 96. How deep a page may go: 100 of its own calls, every one counted, the same on both engines (07DEC2026)

**Decided (the assistant's, round 29, asked to pick one rule; a question for the owner: is 100 the number?).** A run
may be at most 100 of the page's own calls deep: a cell sent a message, a lazy name or a gene's word written in the page.
Every such call counts, a tail call too. A library word's own calls don't count (each's spread, match's match-in), so
both engines count the same however a word is made underneath (the compiled engine's fast words, WebAssembly). Past
100 it is a Sprout error at the line of the call: "this goes more than 100 calls deep, a call inside a call …: give it a
case that stops … to go through many items, use each or fold". Brackets may be written at most 100 deep inside each
other; deeper is an error from the reader at the bracket. The referee keeps its generators on an array, not on
JavaScript's stack, so it can always reach the limit; the compiled engine still uses JavaScript's stack, and 100 leaves
it room: on a cold engine in Node it runs out between 150 and 200 calls through `match` (the worst path measured) and
past 300 otherwise. If it ever runs out first, the same error is given at the page's last call, never JavaScript's
own. A run that goes on long without going deep (a loop over far too many items) is stopped by the time limit, 5 s,
now on every turn as on every check (`within` in `compile.js`).

**Alternatives.** Tail calls free, as the compiled engine had them (a loop of a million by recursion): the referee would
need tail calls of its own, matched exactly to the compiler's idea of a tail position through `if`, `match` and the
library's boundary, and an endless tail call is then stopped only by the clock. Every call counting, the library's too,
at 200 (tried first): it agrees on plain recursion and `match`, but each, keep and fold differ by engine (the referee
counts spread's halving, which depends on how many items; the fast words don't), and `match` alone costs five a level,
so a page could go only 38 deep through it. Keep 400 and JavaScript's stack: the answer then depends on what ran before
(round 28, findings 4, 5, 9).

**Why.** A page's answer must not depend on how warm the engine is or which engine runs it; a rule a person can count
in their own page (my cell calls itself n deep) beats one that depends on how the library is written.

## 97. PULSE as Slack plus a command line: channels per trade, a record's commands found from its page, Undo from the answer (10DEC2026)

**Decided (the assistant's, the exploratory sprint).** PULSE has a channel for the project, one for each trade on it (a
subcontractor in CORE's organizations: its id is the channel) and a thread on every record; unread counts, @mentions
of the reader (counted apart), three plain reactions (Seen it, On it, Done) and a search in the channel. The box is a
command line: `/` lists the apps (the 21 registers that register.sp runs among them), `/issues issue-03 ` lists what can
be done to that record, found as decision 85 finds an app's commands: the app is sent `show` with the id (every app
shows a record found) and each choice drawn for that record becomes a command (`status Resolved`), each field changed in
place one that takes a value (`due 2027-05-01`). Tab completes (one way on, else what all ways on share, else the first);
an id being typed lists the records whose ids start with it; up and down go through what this person sent. An app may
be named as 1.0's glossary names it (`/RFI`, `/pco`, `/issue`) and an id written short (`rfi-4`, `pco-6`). A command's
answer cites the record, so it shows as a live card, and carries Undo: the host's undo (decision 94) of the turn that
kept that answer, the messages and read marks left as they are, so the talk stays and the record goes back.

**Alternatives.** A list of each app's commands kept in PULSE (a second copy of app logic, out of date the day an app
changes). Undo as PULSE saving the record as it was (it would need every app's idea of a record; the log already has
it). The host's Undo in the time bar (it takes back the whole turn, the command's own messages with it).

**Why.** Everything an app does stays on the app's own page; PULSE only presses its buttons. The host's two new pieces
are small: `id undo-of` (the undo effect by a message's id, skipping messages and read marks) and a text area's `tab`
and `up` events in tab.js.

## 98. PULSE 2.0 captures as 1.0 did: the steps in Sprout, the phone's sensors as host glue, the outbox and the clock as records (11DEC2026)

**Decided (the owner asked for 1.0's capture in 2.0's PULSE; the shape is the assistant's).** A big camera button in
the box opens 1.0's steps beside the talk (over it on a phone): the kind (1.0's ten, their words kept the same as
pulse/share.js by a test), a photo (the phone's camera, retaken as often as wanted), the details (1.0's fields; ids,
people and dates completed by CORE's complete.js) and where (the fix, how sure, the compass). It posts as a card in the
thread it was made in (a map pin, the heading, who and when; reactions, Reply, and the app's command put in the box) and
is kept as the field-reports record 1.0 keeps. With no signal it waits as a `pulse-outbox` record on the phone and posts
when the signal returns. Time books CORE `time` records; the running clock is the person's `pulse-clock` record. The
host's new pieces (2/host/capture.js): `ask` with `camera` and `fix` (and `first`, sent at the tap), and four view tags:
`pin`, `write`, `signal` and `home-hint`.

**Alternatives.** Loading 1.0's PULSE page in a frame (two apps, two outboxes, and 2.0 would run 1.0's code). The
outbox in the browser's own storage, as 1.0 keeps it (out of the one store, unseen by the log). Time in 1.0's
localStorage inbox for CORE to take in (a second door; the store is shared now).

**Why.** What PULSE decides stays Sprout; only what a page can't reach (the camera, the GPS, the compass, the signal, a
text box that colours as it's typed) is host glue, and it is 1.0's own code made into functions. Records are the one
door, so CORE's Field reports and Time see the reports and hours at once, and the time machine can take them back.
Sprout keeps no null: a fact a report hasn't (no fix, no compass) is left out of the record, not written as null.

## 99. Words found pure, and their answers remembered (10DEC2026)

**Decided (the owner's ruling of 10DEC2026, from Haskell; the details are the assistant's).** When a page is read
(`read.js`, `pureWords`), each word written at its top (a named cell with `|`) is found pure when it sends no effect
(the host's: save, swap, notify, later, wait, ask, print, records-or, begun-with), reads nothing that can change in a
turn (records, history, was, at-now and the host's other store and clock words, `READS`), names nothing the page makes
twice or changes with `:=`, and names no word of the page that isn't pure, to a fixed point, as the held-brackets
check already follows calls. Nobody writes anything. The compiled engine then remembers a pure word's answer for the
same message (`use.memo`, on): per word made, keyed by the message when it is a number, a text, a boolean or a cell of
only those, at most 256 fields looked at (cells never change, so by identity). Not while a debugger or the editor's
check watches each step, not for a held `[ ]` message (its fields may never be worked out), not for methods. Three
guards keep answers the same: a host word not marked pure (only the core's are) reached while an answer is worked
out keeps it from being remembered and takes the mark off; an answer is given again only where working it out
wouldn't go past the depth limit (decision 96); a word whose answers come back fewer than 1 in 8 after 512 calls stops
remembering. The editor shows a pure word with a small dot in the gutter at its line; its hover says what that buys.

**Measured** (Node, the real host, SQLite in memory, median of 7, interleaved, on a machine at load average about 21,
so differences under about 30 percent are noise): the 200-line notebook keystroke 122 ms off, 73 ms on (the check
watches every step, so remembering is off there in both: this is noise); PATH's keystroke check 25.1 s and 24.6 s; the
RFI app opened 689 and 731 ms; the RFI draw after a search 434 and 324 ms; PATH opened (its forecast) 15.0 and 14.8 s;
PATH's forecast again after a change 10.2 and 9.9 s; the register opened 157 and 143 ms. A recursive word (`fib 22`)
637 ms off, 1.2 ms on. The apps' own words are seldom called twice with the same message in a turn, so the win today
is small; the view is the visible one: a part drawn from a remembered answer is the same cell, so the host sends it to
the tab as `{ same: 1 }` and the tab keeps its elements. Parallel work in workers (PATH's Monte Carlo) is not built:
the forecast's runs are already in WebAssembly in one worker, and splitting them needs the forecast's word, its
records and the library sent to each worker; proposed as the next step, with a measurement first.

**Alternatives.** Purity written by the writer (`pure f : …`): a rule for people to keep. Remembering every call:
costs more than it saves for cheap words. A hash of every message's canonical text: slower than the call for most.

**Why.** Speed with no new rule for the writer, and the facts (what a word reads, what it sends) that parallel runs and
incremental redraws need anyway.

## 100. keep, sort, take, #count and sum-by over stored records run as SQL, when they translate exactly (10DEC2026)

**Decided (the owner's ruling of 10DEC2026, "yes, if it's fast"; the details are the assistant's).** `"rfis" records`
gives a cell whose items are read from SQLite only when something looks at them (`compile.js`, `stored`), its #count
counted in SQL when first wanted. The library's own keep, sort, take and sum-by (their fast words) hand a step to the
host when it translates exactly: `[r | r status = "Open" and (r n < 9) or (r id = id)]` (a record's own fields, the
core's comparisons, and/or, values fixed before it runs: a literal, a name, a name's fields), `[a b | a due > (b due)]`,
`take 20`, `sum-by [[r | r status], [r | r cost]]`. The host (`loop.js`) answers with SQL over `json_extract` on the
records table, or with nothing, and Sprout does it as before. Before each step it checks the very records the step
would see, and gives way when any is not plain enough for the answer to be the same: a field missing (one the kind
doesn't list), a type the comparison would fail on, a number not whole where `=` compares to 15 digits, text past ASCII
where it is ordered (JavaScript orders by UTF-16, SQLite by code point), integer totals past 2^53. A page that changed
the words used (its own `=` or `and`) gives way too. A cell kept past its turn answers as of when it was read: once its
kind changed, its rows come from the log as of then. 1,000 random programs (keep with and/or, sort, take, sum-by,
#count) give the same answers both ways, 0 different (`2/lab/stress/sql-harness.js`; 80 run in the suite).

**Measured** (Node, SQLite in memory, median of 5, load first and SQL second each time, load average about 21):

| RFIs | open ones counted | one by its id | open, latest due first, first 20 | cost by status (sum-by) | every record read |
|---|---|---|---|---|---|
| 100 | 12.6 / 1.2 ms | 19.3 / 1.0 | 28.8 / 28.9 | 115 / 5.1 | 10.1 / 11.5 |
| 10,000 | 725 / 146 ms | 674 / 32 | 988 / 610 | 3,358 / 313 | 688 / 746 |
| 100,000 | 6,968 / 988 ms | 7,936 / 203 | 9,603 / 6,335 | 28,953 / 3,284 | 6,893 / 7,188 |

It wins wherever a step translates, 5 to 39 times at 10,000 and 100,000; it loses 4 to 14 percent where every record
is read anyway (the count asked first, and the checks), and the sorted case wins least, since each of its steps checks
the records again (one scan each). It is built and tested but off by default (`use.query`, load) until the owner takes it up
again (12DEC2026: speed first); the next step is to fold the checks into one query.

**Alternatives.** Writing SQL in pages (against the standing rule: no ambient power). Translating any step by running
it in SQLite as a user function (each record still made a Sprout cell). An index per field (kept for when a field's
queries show up in measurements).

**Why.** One pass in the store instead of every record made a cell; the same answers always, because anything the
translation can't promise runs the old way.
## 101. 2.0 wears 1.0's look: one stylesheet of tokens and frame, one list of apps (12DEC2026)

**Decided (the owner, "1.0 looks so much nicer"; yes, mostly).** 1.0's colours, type (Barlow Condensed over Atkinson
Hyperlegible) and frame (the dark side menu with each app's icon, the bar with the project picker, search, light or
dark) move out of `workspace/ws.css` into `workspace/look.css`, which ws.css and 2.0's `2/host/tab.css` both import.
2.0's own names (`--fg`, `--card`, `--accent`) are 1.0's colours under another name; only what 1.0 hasn't (code's
colours, the time machine's old paper) is 2.0's. `2/host/frame.js` wraps every 2.0 page in the frame, its menu read
from `2/apps/index.html` (the list the host reads too) with 1.0's icons (`workspace/icons.js`), its picker filled by
the host (the projects and portfolios in the store) and kept in CORE's key, the look in CORE's theme key. 2.0 keeps
its editor, Find, the time machine bar, 44 px targets on a phone and 16 px boxes there (no zoom on an iPhone).

**Alternatives.** Linking ws.css itself from 2.0 (its plain class names, `.top`, `.tiles`, `.card`, `footer`, clash
with 2.0's). Copying 1.0's rules into tab.css (two looks to keep alike). Restyling 2.0's view words into 1.0's markup
(tables for lists): a bigger change, for later if the lists want it.

**Why.** One product to move through: the same frame, colours and type, from one file.

## 102. 2.0's pages as built: each app's first view in plain HTML, replaced by the live one (12DEC2026)

**Decided (the owner, "Make it load faster. No JS needed to show something").** `tools/prerender/build.mjs`, run by the
publish's rebuild of the generated files, runs each 2.0 app headless on the demonstration's records and writes its first
view, with the frame (bar, menu), into a page of its own: `2/apps/<name>.html` for every Sprout app in the list (app.html
with the view in it; the list marks them `data-sprout`), and the bodies of the plain pages whose first view is static
(budget, metrics, atlas, calculators, library) in their own files. Links across the site go to these pages;
`app.html?name=` still works. A phone shows the page at once, with JavaScript off or while it loads; then the same
JavaScript runs on the person's own store and its first live view replaces the snapshot in one step (tab.js; the plain
pages draw over `#app` as before), with a quiet line in a corner until then. frame.js wires a frame that is already there
instead of making it. Off-site pictures (map tiles) are left out. The `.sp` pages are now kept by the browser for the
host's 5 minutes, as the scripts are, and PULSE checks every other app's page in a turn after its first draw.

**Alternatives.** Drawing the first view in the worker and posting HTML (still needs JavaScript). Rendering on a server
(there is none yet). A snapshot kept in the browser from the last visit (nothing on a first visit, and JavaScript again).

**Why.** The page is readable as soon as the HTML arrives; the live app follows on the same records it will show.
Trade-offs: the snapshot is the demonstration's records, not yours, until the live view comes; a page just published
can take 5 minutes to show on a reload.

## 103. The org chart: a position is its own record, and approval follows the chart (12DEC2026)

**Decided (the owner, "We need an org chart", with a position as its own record).** A new kind, `positions`: id
(lowercase words, as `position-superintendent-riverside`), project (none: the company's), title, `reports-to` (another
position's id; none at the top), `held-by` (a contact's id; none: vacant), `held-from` and `held-to` for the holder now.
Who held it before is the change log's to keep: a new holder is a new version of the record, never an overwrite, and the
app reads the holders back from the versions. The company's own people are contacts with no organization (ids of
words, as `contact-marc-tremblay`). A delegation is a `grants` record in decision 59's shape: from a position, to a
contact, what for (as `time approval`), project, starts, ends, who gave it; honoured while today is within its dates,
taken back by ending it. Ring 3 answers who may approve (`approvers`, with `position-of`, `chain-above`,
`supervisor-of`, `grants-from`, `delegates-of`, `would-loop`): the holder of the first held position above the
person's own, walking up past vacancies, and anyone that position has delegated to in date; never the person
themselves. Time asks it (running Sprout's library in its page: one definition), so only they approve or send back a
week, and an approval by a delegate names its grant. The Org chart app (`2/apps/org-chart.sp`) draws a tree for the
company and one for each project, a vacancy said plainly, and changes go through the loop with who made them; a move
that would make the chain loop is refused. A store written before this gets the positions, grants and people once, added
by nobody, with nothing it holds touched (`workspace/demo.js` `orgMissing`). This answers TODO 1.4: a supervisor is a
position on the chart, or a grant from it.

**Alternatives.** A role field on the contact (one role a person, no vacancy, no place on a project, no history of the
seat). A typed supervisor's name (what Time had: anyone could approve). One tree across every project (the company's
seats and a project's read better apart; a project's top says who it reports to above). Everyone above on the chain may
approve (wider than a supervisor; a delegation says it on the record instead).

**Why.** A project needs to know who decides what, and it must survive people moving: the seat stays, the holder
changes, and the log says who sat where and who recorded it. Structure and who holds what only: the chart never ranks
people. Trade-offs: a person is matched to a contact by name (no sign-in yet), so the name typed in Time is trusted;
someone who holds no position has nobody to approve for them until the chart gives them one; a store topped up late
has no earlier holders in its log.
## 104. PULSE on a phone reads as a chat: three actions said whole, one box at the foot, a receipt in plain words (12DEC2026)

**Decided (the owner, "PULSE is not intuitive", from a screenshot of a real iPhone).** An empty channel offers the three
things a person does there, each with an example: Report from site, Ask about the project, Do something; they go once
there are messages and stay behind the + beside the box (with Photo and Place). The box is the last thing on a phone's
screen, + before it and Send after: the footer is not drawn under it (the licence line is in PULSE's menu) and the host's
time bar sits over it, shown only when it has a receipt. A line starting with / or ? works as before. The name is asked
once, in line, at the first send (never a pop-up), kept where CORE keeps it (`engine/trust.js`), and goes on the
messages. The header is the channel's name in full and one Menu (Threads, Search, Time, looking back). Three small host
additions carry it: a page may give `receipt : [quiet : kinds, said : [kind : words]]`, so the time bar leaves out the
page's bookkeeping (PULSE's read marks, clock and outbox; Undo leaves them too) and says an added record in the page's
words ("You sent a message"); a box whose event says `me : true` names the person to the host; and a talk that follows
its newest stays at its end as what's under it grows. Undo of a turn that added a record now takes the record out (it
failed before).

**Alternatives.** The host's bar hidden in PULSE (looking back and Undo lost on a phone). PULSE drawing its own receipt
(two things claiming to know the last change; only the host's log does). The box fixed to the window (the keyboard and
the growing box fight it on a phone; sticky in the page's own column needs nothing under it, which is what was wrong).

**Why.** A first-timer sees what PULSE is for before typing anything, and the screen says only what they did.
Trade-offs: on a phone looking back is behind Menu (Look back in time opens the calendar); the app commands still take their boxes as quoted text;
checked on an emulated iPhone only.

## 105. 1.0 is frozen; 2.0 is the reference and owns its store's shape (12DEC2026)
The owner, 12DEC2026: "Why do we care about 1.0 and 2.0 compatibility?" Decided, on the assistant's three points, yes to all:
1. 2.0 owns its own calculations. Where 2.0 copied 1.0's maths (budget, civil, metrics, library, charts), 2.0's copy is
   the one definition; a 2.0 number is judged on whether it is right, never on whether it matches 1.0.
2. 1.0 is frozen: its pages stay up at their addresses as the earlier version, with no more fixes, features or new tests.
3. 2.0 may change the shape of its data without keeping 1.0 working on the same records. This ends decision 80's
   one store shared by both: 1.0 runs on its own frozen demonstration data, 2.0 on its own store.
Alternatives: keep 1.0 as the reference (rejected: two definitions to keep in step, for a version nobody is to use);
delete 1.0 (rejected for now: it stays as a footnote and as context).
Supersedes: decision 80 (one store for 1.0 and 2.0), and the "import 1.0's code" rule in docs/TODO.md.

## 106. The cost of waiting: free while the work has float, one day counted once, one definition in ring 3 (12DEC2026)
The owner, 12DEC2026, on Riverside Tower site offices, where the home showed "$30,900 to $30,900 a day": three things
were wrong. Decided:
1. An open item holding work costs nothing a day until the work it holds would otherwise start late. Free until: the
   working day before the earliest late start of the activities it holds that have not begun, on the plan with no open
   item holding anything (an item clearing on a day lets its work start the working day after). From then each working
   day of waiting moves the finish a day and costs what a day of delay costs (the project's time-related cost: its own
   indirect cost a day plus what the delay moves, as a range when someone gave one).
2. Today's figure counts only the items past that day, and counts a day once however many of them wait: the finish
   moves one day a day, so items are never added.
3. An item is found through the links the records carry, one step: an activity or work package it names, the activity
   that builds a component it names, or a component of a requirement it names. Its line says what it holds and through what.
4. The range comes from the runs: each run draws what a day costs and has its own float (lengths drawn, risks that
   fire). When the P50 and P80 come to the same $100, one figure is printed; PATH adds its refining slices' runs first.
5. One definition, `cost-of-waiting` in `2/sprout/batteries.sp`, with the words that say it (`wait-line`, `wait-today`,
   `holds-said`, `money-range`). PATH works it out; the home, TODAY and the monthly report read PATH's.
Alternatives: a week's wait priced per item against the others as they stand (what it replaced: it charged from today,
and two items holding one activity each hid the other's cost); adding the items (rejected: counts one day twice);
a spread on the day an item clears (not built: the records carry one date, and no spread is invented).
By hand, Riverside Tower site offices on 19APR2027 (nothing holding): the lower office 21APR, the upper 22APR, the
stair 23 to 29APR, the inspection 30APR, open on its planned 03MAY. The inspection can slip to 03MAY, so the stair's
late start is 26APR: issue-01 (and the eight others holding the stair) is free until 23APR2027. The upper office's
late start is 23APR, the lower's 22APR: rfi-006, found through component-lower and component-upper, is free until
21APR2027. Nothing is past its float on 19APR, so today's figure is nothing. From then a day costs $14,000 to $23,000,
likely $18,000 (the project's time-related cost): its P50 is 23,000 - sqrt(0.5 x 9,000 x 5,000) = $18,257 and its P80
23,000 - sqrt(0.2 x 9,000 x 5,000) = $20,000; 500 runs give $18,255 and $20,181, printed $18,300 to $20,200. A check:
the stair's items clear on 07MAY, 10 working days past 23APR, and PATH's finish with them holding (14DEC2028) is 10
working days past the finish with nothing holding (30NOV2028).
Not yet: the figure on each record's own page, and growing live (TODO 5.1 stays open for those).

## 107. Uncertain numbers, the first step: a library, no core change (12DEC2026)

**Decided (the owner's rulings of 12DEC2026 in `docs/REVIEW-SPROUT-2.md`: yes to all four, the library part first; the
shape below is the assistant's).** An uncertain number is plain data, `[#kind : "uncertain", is-certain : false, samples : …]`: a cell of
500 plain numbers (`sample-count`, the one setting), each one way things could turn out. It says `is-certain : false`
itself; every other cell and every number answers true by its kind, so the library asks without reading anything. Ring 2 (`ext.sp`) holds the
general kind: `sampled xs` makes one from samples, and a gene, `uncertain`, joined onto the words cells answer as
`quantities` is, gives `- /`, `max`, `min` sample by sample (`*` and `+` sit in the quantities gene, since a cell has
one of each), a plain number mixing in on the right, and the reading words `p-50`, `p-80`, `p-at n`, `on-average`,
`odds-under x` (the share at x or under), `odds-over x` and `as-range` ("20.2 to 21.9 (P50 to P80)"). Ring 3
(`batteries.sp`), beside the schedule's curves and `draws`, makes them from shapes: `tri [low, likely, high]`,
`pert [low, likely, high]`, `normal [mean, sd]` and `x ± y`, each drawn with `draws seed` at the number's own stream,
keeping its curve, numbers, stream and seed; `drawn-as name` gives it a stream of its own (the name hashed), `seeded n`
another seed. Nothing moved between rings. The same name used twice is the same samples (`x - x` is exactly 0); the
same seed gives the same samples on both engines and under every set of strategies, WebAssembly included. No Infinity
or NaN: a sample of 0 to divide by is the error dividing by zero always is.
- **± is a triangle** from x - y to x + y, likeliest at x: "give or take 3" has ends, and a duration never goes below
  0 by accident. A bell curve is `normal [x, sd]`.
- **The seed** is 2026 unless `seeded` says. The owner ruled it comes from the host as a name; the host will give a
  page `seed` as it gives `today`, and until the core hands it to these words a page writes `seeded seed`.
- **Unnamed shapes written the same are the same samples** (the stream is the curve and its numbers hashed): a value
  is its text, as everywhere in Sprout. Each thing that can turn out differently takes a name with `drawn-as`. The
  core part should take the stream from the name a number is bound to (`pour : tri […]`).
- **Comparing.** `<`, `>`, `<=`, `>=` on an uncertain number are the gene's, and give the ruled error: "line 2: <: the
  number on the left is uncertain, so < 21 has no yes or no. Ask its odds: x odds-under 21, or compare a percentile:
  x p-80 < 21" (the gene can't know the name `finish`, so it says x). Before this a cell had no `<`: "… has no field <",
  which other cells still say.

**What needs the core** (each tested as it stands today, `tests.js`):
- The spellings `p50`, `p80`, `p`, `mean`, `shown` and `named`. A gene's words are words of every cell in every page,
  and a page's own name of the same spelling, sent after a cell, a function or a word still waiting, is taken for the
  word: PATH's `r .. shown` and `each named`, the Gantt bar's `i >= p50`, experiment 11's `round2 mean` all broke (or
  threw) when tried. Fix problem 11, or give uncertain numbers a kind of their own (`docs/SPROUT-PROBLEMS.md`, 17).
- A plain number on the left: `2 + x`, `2 < x`, `2 max x` are the number's own words ("+ takes a number, not […]").
  `100 certain / x` is the way round.
- `if` on one: the core's error for a cell sent a cell, which prints all 500 samples. `x = 21`: false, never an error.
  `x match […]`: falls to `any`. The library can't safely ask any value whether it's uncertain (problem 20).
- A bare one shown in a view shows its fields, samples and all: the range is `as-range` until views know the kind.
- The stream from the binding's name, and the seed from the host.

**Alternatives.** The words as fields of each number (the first experiment's way: no clash with any page's names, and
`p80` could be spelled as ruled): every sum would carry twenty fields, and the compiled engine works a held field out
as the cell is made, so each intermediate value would be sorted for a P50 nobody reads (about 0.7 ms each, more than
the sum itself). Reading words as plain names before the value (`p80 finish`): against the library's first rule, a
word is a message to the thing it's about. Everything in ring 2 with `draws`, `triangular` and `pert-table` moved
down: the catalogue puts distributions in ring 3, and nothing needed moving. ± as a normal with that standard
deviation: no ends, and a third of it outside the number written.

**Why.** FMC is the core of TaskIAP, so the language should speak it; a library proves the idea before the core
changes. Measured (Node 22, the cloud machine, 500 samples; the same digits on every engine): a sum of 100 drawn,
summed and read at P50 and P80: compiled 2.5 s (2.3 s of it the draws: each number is drawn when made and again when
named; the 100 sums 0.2 s), with numbers in WebAssembly, as 2.0's worker runs, 0.24 s (draws 0.22 s, sums 0.02 s), the
referee 24 s. A 14-activity path: 0.35 s, 0.03 s, 5.5 s. On Riverside Tower site offices (`2/lab/5-uncertain.html`):
the critical path summed (stair, inspect, open, operate, remove; the stair held by two open items until 07MAY2027) gives
P50 13FEB2029 and P80 10APR2029; every path merged with `+` and `max`, in whole days, P50 13FEB2029 and P80 11APR2029,
the same finish as ring 3's Monte Carlo in all 500 runs on the same draws; PATH says P50 12MAR2029 and P80 15MAY2029,
19 and 24 working days later, because its runs add the risks that fire (five, 24 working days in an average run);
against PATH's runs with the risks taken out the merged finish is within 5 working days at P50 and 1 at P80, which is
the dice (500 samples against 2,000 runs). Trade-offs: the names are longer than
ruled; the referee is slow at 500 samples (a second or more for each sort), so the suite's examples stay small; a
drawn number is drawn twice when named.

## 108. Sprout's first batch of fixes, tagged sprout-2.0-beta.0 (13DEC2026)

**Decided (the owner, 13DEC2026: "Fix Sprout.", the go for the batch, core files included; the choices where a problem
had no fix, or its fix was wrong, are the assistant's, each a row in `docs/REVIEW-SPROUT-2.md`).** Eighteen of the 22
problems in `docs/SPROUT-PROBLEMS.md` landed as one batch, in order of harm, each with a test that failed before and
that both engines and every set of strategies pass; then TaskIAP was fixed where it broke, both suites passed, and the
commit was tagged `sprout-2.0-beta.0`. TaskIAP builds against that tag; `2/sprout/RULES.md` is the one page of rules
every session reads.
- **Wrong answers and disagreements first.** A copy works out again a field that reads the fields above it through a
  `[ ]` it sends (18: the compiled engine kept the old value). A name after a word still waiting for its message is
  that name's value when it is in reach (11), which also lets the ruled `p50`, `p80`, `mean`, `shown` and `named`
  be library words (17); `p` stays `p-at`. A kind's word may name `true` (19); a gene's word missing a field says
  which, on both engines (21).
- **Silent failures.** A run's step left as a word still waiting is an error (3); an effect sent by a page's kind or
  gene word in a held step is the load error (5).
- **The uncertain-number core rulings of 12DEC2026.** Comparing one on either side, `=` against a number, `if` and
  `match` give the ruled error; a plain number on the left mixes in (made one of the same samples); a bare one shows
  its range in a view and in a text; the shapes draw from `page-seed`, which the host gives (2026 when none).
- **The rest.** `try [ … ]` (10), `when (test) [value]` (9), `x := x` an error (2), `a < f [x]` says how to bracket
  it (1), Sprout errors for a cell with `|` asked for fields (20), the missing comma between defaults (22), `-name`
  (16), `p wait` a field (13), `ask` the view word (8), `as-id` without punctuation (12), `count`'s note (4), and a
  `]` that would close a `(` names the one left open.
- **Left for the owner:** 6, 7, 14, 15, the stream from the name a number is bound to, a channel for warnings, and
  Bloom's wishes for `page get name`, `map-values`, `kind` and examples that aren't escaped strings.

**Alternatives.** One rule for every name after anything, a cell included (a page's name in reach before the cells'
words): it would let `p` be a library word, but every page's `xs count` with a `count` of its own would change
meaning. A kind of its own for uncertain numbers (`literal-uncertain`): a new idea in the core where fixing 11 was
enough. Warnings for problems 1 and 2: there is no channel for them yet, and `x := x` never means anything.

**Why.** The owner's rule (11DEC2026): language changes land in batches, each with a run showing what broke in
TaskIAP, then the tag moves. What broke, and the timings before and after, are in `docs/rounds/35-sprout-batch-1.md`.

## 109. Xtrůd 2.0 names faces by what made them, on Manifold's face ids (13DEC2026)

**Decided (the owner approved the idea from SolidCraft, 13DEC2026; written fresh, nothing of its source).** Each
solid a model makes (box, cylinder, extrude, revolve, fillet) takes the nearest name given above it (`named [thing,
"plate"]`), else its word; a pattern inside a solid numbers its copies (`hole-1`, `hole-2`), and a name used more than
once is numbered in order. Its faces are named by the word: a box's left, right, front, back, bottom, top; a
cylinder's bottom, top, wall; an extrude's bottom, top and `side-k` on the outline's k-th edge; a revolve's `side-k`;
a fillet's `face`. So `plate.top`, `hole-2.wall`, `fillet-1.face`. An edge is the two faces it joins: `fillet [body,
3, [["plate.side-2", "plate.side-3"]]]`; a point still picks the nearest edge. Each made solid is its own Manifold
original, its faces labelled once where they are plain, and Manifold carries each triangle's original and face id
through every boolean and move, so a name holds wherever the face goes. A name that is gone is an error that says so
and lists what there is (`fillet: nothing called slot-3 is left; there are plate, slot-1, slot-2`).

**Alternatives.** Matching faces by geometry after each boolean (fragile, and what Manifold's ids make unneeded); a
full topological naming history as in the B-rep kernels (far more than the seed needs); names by index in build order
(the problem this solves).

**Why.** A fillet picked by a point moves to another edge when a dimension moves the part under the point; picked by
its faces it stays on its edge (tested: the bracket's toe with the leg and plate changed, a slot's edge with the slot
count changed). The cost: copies in a pattern inside a solid are built one by one, so each has its own name.

## 110. Sprout coloured by meaning, one colouring on every page (13DEC2026)

**Decided (the owner approved the plan, 13DEC2026).** One small browser module, `2/host/colour.js`, colours Sprout in
the editor, the blocks, the code views and every `<pre><code class="sprout">` (with `colour.css`, which `tab.css`
imports). What a name is comes from what the compiler knows: the library's words and the page's own from the check's
`words`, and every name the page makes from a new field of the check, `names`; what a line shows itself (a bind, a
message's names, the target of `:=`) is read from the line. Following the highlighting experiment (06DEC2026: b's
underline with f's bold target, no blue on numbers): texts brown; notes, brackets and operators quiet; the library's
words purple, the page's own purple and bold; a name being made bold, a message's names bold in a quiet box; a path one
unit over a faint line; what `:=` changes bold over an amber line; a name nothing makes underlined with red dots
before the page runs; the bracket matching the caret's lit. A line is coloured once and kept, so a keystroke colours
only its own line; what's known changing (a check's answer with new names) colours them again.

**Alternatives.** Colour from the reader's tree with positions (exact, but it comes a check later than the keystroke
and can't keep a line's colouring); keeping the regex colouring (a path and a target look like any other words).

**Why.** Sprout has no dots, so only the editor can show where a path starts and ends and what a rebind changes. A
field and a word sent are told apart only as far as the page shows it: a step is a field when the page makes that
name (or no word has it), so a field named like a library word (`state find`) reads as a field.

## 111. The Sprout IDE at 2/ide/, replacing the editor when it's better (13DEC2026)

**Decided (the owner's brief, 13DEC2026).** A new IDE for Sprout 2.0, built in four steps: the shell, live coding, an
events slider and a command palette (step 1); errors and completion (2); the library browser and the architecture map
(3); VB6 drag-to-code and LLM hooks (4). It is a Sprout page, `2/ide/ide.sp`, run by the host as the editor is, so it
can be changed while it runs (Textadept's way); its look is `2/ide/ide.css` on 2.0's own tokens. One quiet screen: a
slim bar (the page's name is Go to anything, Run, Save, Commands), the library on the left in the side menu's dark,
the code in the middle (the host's `code-edit`, each cell's value at its end), the live zone on the right (the preview,
the events slider, the cell under the caret); the side zones fold away, and a phone shows one zone at a time. The
preview keeps the events it was sent this session; the slider replays the first n through the page's update as it
reads now (Elm's time travel; nothing saved, and a step back then a new event drops the ones after it). Every command
is in one list, `command-list`, which the palette (Mod-Shift-P) fuzzy-matches; Go to anything (Mod-P) finds cells,
pages and commands. The host gained only Mod-Shift keys and a palette's box taking the keys when it opens. The editor
(`2/editor/`) stays as it is until the IDE does all it does, then the IDE replaces it.
Step 3 (13DEC2026): the library browser and the page's map are two host views (`2/host/library.js`, tags `library` and
`page-map`) drawn in the tab from Sprout's own files, read where they live (the rings in `2/sprout/`, the view words),
never copied; the map is columns by depth in plain SVG (a band per depth where they don't fit). The IDE only places them
and takes their events (goto a line; Insert shows the code on a phone).

**Alternatives.** Growing the editor in place (its layout is a split of two panes, and every step would change what
people use now); an IDE in JavaScript (fast to build, but it couldn't be changed while it runs, and it would be a
second way of drawing pages); keeping each state the preview passes through instead of replaying (fewer turns, but a
change to update wouldn't show on the way back).

**Why.** The owner's brief: live coding, amazing errors, LLM hooks, visual aids for architecture, a library browser and
the best completion, very simple to look at. Being a page keeps it one way of drawing and one way of changing things.

## 112. Links, chosen columns and delete, built once for every 2.0 app (13DEC2026)
Three gaps repeated across most of 2.0's apps (parity batch 1). Each is built once and used everywhere:
- **Links** stay as CORE keeps them: a record's own `links` text, saved through the loop, so TRACE names who linked it.
  Ring 3 gives `link-refusal`, `link-added`, `link-taken-off` and `own-links`; `view.sp` gives `links-box` (both ways,
  Take off, a box to type an id). It sits in the record's own view, never on a list's rows.
- **Columns**: `column-menu` (a Columns menu of toggles beside Show as, for a grid or a board) sends the fields hidden;
  the tab keeps them per app in this browser and gives them back in the begin event (`columns`); `columns-shown`
  filters a sheet's columns.
- **Delete**: a page saves the record marked `removed : true`; the host's save takes it out of the records (the store's
  own delete), and the change log keeps every version and a removal row naming who did it. Undo is the log's. One ask
  first (`delete-ask`: "Delete rfi-004?"), in the record's own view.

**Alternatives.** A `removed` field left on the record (every list, count, backlink and search, in 2.0 and CORE, would
need to filter it); a new `remove` effect (a change to Sprout's effects list, outside a batch); links as records of
their own kind (a second shape for what CORE already keeps on the record).

**Why.** One piece each means one place to fix. The calm look holds: links and delete sit behind the record, columns
behind a menu.

## 113. A calendar, headline figures, the work held up and CSV, built once for every 2.0 app (13DEC2026)
Parity batch 2. Each is one piece in `2/host/view.sp`, used by every app that lacked it:
- **Calendar**: `month-view`, a fourth way beside list, grid and board (Show as: calendar), drawn by the host
  (`2/host/month.js`) from the same sheet as the grid. A record dragged to a day, or tapped and then the day tapped (a
  phone), sends the app's own `set` with the date field: its rules apply and the change goes through the loop. Only
  looking (which month, which record is picked) stays in the page. A register goes on the calendar by its date that can
  be late, else the first date its list shows.
- **Headline figures**: `headline`, one quiet row of [value, words] under the app's top line, in text inks, never green.
  The figures themselves are each app's (1.0's kpis), written in Sprout: `figures` in `register.sp` and the schedule's.
- **The work it holds up**: `holds-up`, in the record's own view, from ring 3's `holds-work` and `holds-through` (the
  links the records carry, one step, as PATH finds open items: decision 106); nothing when it holds none.
- **CSV**: `csv-export`, a quiet button that saves a sheet (each cell as a grid shows it); the file is made by the host
  when pressed, as the grid's Copy is, so no draw pays for it.

**Alternatives.** A calendar written in Sprout views (a month of rows and buttons: no drag, and the picked record would be
state in every app); dates moved by a new event (a second way to change a field; `set` already carries the app's rules);
headline figures as data in 1.0's generated register table (1.0's are JavaScript functions; Sprout says them in fewer lines);
the CSV text worked out in every draw (a cost on each turn for a button seldom pressed).

**Why.** One piece each, one place to fix; the calm look holds: the calendar and CSV sit behind Show as and a button,
the figures in one quiet line, the held work behind the record.

## 114. 2.0 wears PULSE 1.0's look (13DEC2026)
The owner: PULSE 1.0 is the best looking app; make 2.0 look like it. Done in the shared pieces only, so every app changes
at once: `2/host/look.css` takes PULSE's tokens (`pulse/app.css`: a white page, `--soft` panels, `--bar` with the
pink-to-teal line, `--hv` teal for actions, `--pk` pink for now and counts, and its dark set), and the frame becomes
PULSE's bar: dark, white buttons in Barlow Condensed capitals, Find a box in it; the side menu in the bar's colours, its
brand line running on under the bar's. `2/host/tab.css` takes PULSE's components: 17px/1.5 Atkinson Hyperlegible, 44px
targets, buttons with a 2px line on soft grey (chosen or primary: teal), segmented choices as separate buttons, inputs
with a 2px line and the teal focus ring, records as soft panels without a border, steps with a bar on top, pink count
badges, small uppercase Barlow labels and table heads, the dashed empty frame. The bar's height moved to `--barh`
(`--bar` is now the colour). One markup line: 1.0's registers draw their rows as the RFIs' calm row (`register.sp`).
Lists stop at 920px at a desk, the page at 1280px; tables and the Gantt use the page's width. Colour by meaning in code,
no green for a summary, the footer's disclaimer and the copyright line are unchanged; text is 4.5:1 or better in both themes.

**Alternatives.** PULSE's 640px column everywhere (a desk's grid, Gantt and board need the width); restyling app by app
(many lines, drift); keeping 1.0's grey page with white cards (the owner chose PULSE's).

**Why.** One look across the field app and the desk apps, from one set of tokens and one stylesheet.

## 115. A wall: the project home on a big screen, the fourth screen 2.0 is built for (13DEC2026)
2.0 is built for a phone, a desk and a tablet; the owner adds a wall: an 82-inch 4K screen in a site office, read from
3 to 5 m, with nobody touching it. Only the project home has a wall view. It is on when the window is landscape and
2560 CSS px wide or more, or forced with `?view=wall` (`2/apps/app.html` sets `data-view` before the first paint, dark
unless light was chosen). The page is the same page: `home.sp` only marks its blocks (home, head, knows, since, tiles),
and one block of `2/host/tab.css` lays them out on one 16:9 screen with no scroll: the top, the project, the day and a
ticking clock (the demonstration's day, the time now, as the host's `at-now`) and what changed since you last looked;
then the finish on the left, the site as built today large in the centre, what's holding work on the right (the item
whose float runs out first on top, with who holds it); the apps' figures as a strip of tiles across the foot. No side
menu, bar or time machine; the footer's disclaimer stays. Sizes come from the viewport (`--u`, a hundredth of a 16:9
screen's width), so 3840×2160 at 1x and 1920×1080 at 2x (how 4K TV browsers report themselves) look the same: body
text about twice a desk's, the headline figures huge, text 7:1 or better in both themes. Nothing needs input; with a
keyboard or a TV remote the arrow keys move a large focus ring to the nearest item that way and Enter opens it, and a
mouse works as at a desk (`2/host/tab.js`). It redraws on every change through the loop, as the home always has. Each
hour the page moves a few px against burn-in.

**Alternatives.** A separate wall page (a second home to keep in step); a CSS media query alone (no way to force it on a
smaller screen to try it); fixed px for a 4K screen (a TV browser that reports 1920×1080 at 2x would show it half
again too big); a clock drawn by the page (a turn of the loop every minute for a number on a screen).

**Why.** The project's state where the crew meets, at a glance from across the room, from the same page and the same
records as every other screen.

## 116. The IDE's examples are shipped pages; its libraries are copied in, word by word (13DEC2026)

**Decision.** The Sprout IDE's examples (`2/ide/examples/*.sp`, in the order of `index.json`) are about Sprout the
language only, each short, each starting with two notes (`#notice`, `#try`). The IDE's shell ships them as pages named
`example-…`, the one way the host already gives a page another page's text; Open an example (the commands, Go to
anything) lists them, and one picked opens as a page not saved yet under a name no kept page has, so nothing of the
person's is written over. The IDE's libraries (`2/ide/libraries/*.sp`: Text, Sequences, Statistics, Colour, Shapes) are
plain words, each with a note ending in an example, each file using only its own words and the rings'. They show in the
library browser after the rings, marked IDE, and Copy into the page puts a word, its note and the words of its file it
uses above the cell the caret is in. `2/ide/check.mjs` runs every example on both engines and through the host's own
check, and every library word's example; the browser suite runs it and opens one.

**Alternatives.** Loading a library into the scope every page runs in (the host's core, and every page would pay for
it); a library read and checked by the page itself (`"text" read source check`: the editor's words, run again on every
keystroke); joining a library's text in front of the page (problem 15: two notes of one name, and every line number
moved); the examples fetched by the tab and sent to the page as an event (a second way for text to reach a page);
the examples as kind words (`"tea" padded 5`), which reads better but can't be copied a word at a time.

**Why.** Nothing in the language or the host's core changes for it (the owner: log language problems, don't fix them
on the spot), and a copied word is plain Sprout the person can read and change. When a page can name the libraries it
uses (problem 23), the same files load by name and the copying goes.

## 117. The IDE plays: numbers slide, a phone is three zones a swipe apart, and less shows at once (14DEC2026)

**Decided (the owner, 14DEC2026: "Be bold. Don't waste screen real estate. Be fast as hell. Be beautiful."; then "Show less
crap at once but make the info available."; and of notes, "Why do comments show up weird looking?").**
- A number in the code slides. A drag sideways from it (mouse or thumb) changes it by a step the size of its last place
  (ten times finer with the hand 48 px off the line) and the page runs again as it moves. The text area keeps its own
  text until the hand lets go, the host painting and sending the text as it would be (`over`, tab.js); then the number
  is typed in once, so Undo takes a slide back in one step. A thumb's first move decides: sideways from a number
  slides, any other way scrolls or swipes as before; a long press still selects. With the keyboard down on a phone the
  text is set without waking it, and Undo is the IDE's own button.
- The IDE's code folds its lines at the zone's edge (`wrap` on `code-edit`, opt-in: the editor and the apps are as they
  were), in the text area and its colouring alike. A note (`#name : "…"`) is drawn as prose over its own letters: its
  name and quotes small, its text in the body face, a one-word note (`#puzzle`) a quiet tag; the caret's row shows the
  letters again, so editing is the text area's own. A text over several lines is coloured as one text.
- One slim bar, no band under it: what there is to say (a draft, a number just changed with Undo, the last thing done,
  the invitation on an example) is one line in the bar at a desk and a strip floating over the foot of a phone's
  screen, there only when it has something to say. The version is the name's hint; what isn't saved is Save's.
- On a phone the code, the result and the library are one strip that snaps (the browser's own scrolling, none of our
  work per frame), opened on the result; the foot holds their three names and Run, the biggest thing on it. Typing,
  the bars step aside for one key row (the words that fit, then Sprout's marks, then Done). Held sideways the code and
  the result share the screen and the foot is a rail under the right thumb. At a desk the zones sit side by side and
  the lines between them drag.
- It opens on something alive: the page the person had last (its name kept in this browser), else an example running,
  its first number marked Change me. Remix keeps an example as the person's own in one tap; Surprise me changes one
  number at random, with Undo.
- Calm by default: the library folded, no events row before an event, no line numbers on a phone (a dot marks a line
  with a problem; the commands turn numbers and live values on and off), no value beside a line that already says it,
  a long cell as how many it holds (whole in the inspector), a puzzle one line over the zones with its goal heading
  the result. An uncertain number's value shows its range, P50 to P80.
- The first time a page runs clean a shimmer crosses its result (not with reduced motion).
The part of the host only the IDE uses is `2/ide/play.js`; the page says what it needs in the bench's class (the zone,
clean, fresh, kept and its name, two counts that ask for a surprise and an undo) and hears back as events (`tell`). The
IDE no longer requires `apps`, so it fetches and keeps none of TaskIAP's pages as it opens.

**Alternatives.** Changing the text area's text as the number slides (its Undo history is cut by text set from code,
measured here); a slider popped open beside the number (a second thing to aim at, and nothing to do with a thumb
already on the number); panes moved by our own touch handling (work on every frame; the browser's snapping is free);
the band under the bar kept, or shown only when needed (wasted, or the code jumps); folding only the notes (a text
area folds all its lines or none, and the colouring must fold where it does); notes folded to one line with "more"
(the colouring's row must be as tall as the text area's, which holds the whole note); keeping the last page in SQLite
(a table for one name).

**Why.** A number that moves under the thumb is the shortest way from reading a page to changing it. A phone's screen
is the result first, with the code a swipe away and nothing standing that has nothing to say.

## 118. The IDE's puzzles are pages with a check; a page is sent as a link that holds it (14DEC2026)

**Decision.** Two things for the Sprout IDE, both kept out of its layout. *Puzzles* (`2/ide/puzzles/*.sp`, in the order
of `index.json`): twelve short challenges about Sprout itself, gentle to hard, on the examples' themes. A puzzle is a
plain page with a goal, a hint, `begin` (the code it opens with, which runs but doesn't meet the goal), a solution (the
suite's) and `check`, a cell that takes `[page, text]` and gives true once the goal is met: a contract the IDE runs,
not a language rule (the owner's earlier ruling). The shell ships them as pages named `puzzle-…`; one picked opens as
the person's own page, not saved, under a free name, its first line the note `#puzzle` naming it. From then on the page
itself says which puzzle it is, so the IDE runs the check after every check of the page (as a preview runs: `guard`),
whether the page was kept, reloaded or sent on. Satisfied, the check turns green, the one green there, with a short
animation that reduced motion drops. Nothing is counted, timed, ranked or compared, ever: which puzzles are done is a
set of names in this device's localStorage. *Send this page* makes a link holding the whole page, its name and text,
after the `#` of the address (`#page=c.…`, deflated with the browser's CompressionStream; `#page=p.…`, plain, where
there is none or plain is shorter; base64url either way), which no server sees. It is copied, or handed to the phone's
share sheet. A link holds 8,000 characters of address at most; a longer page says so plainly. Opened, the page shows
running, not saved, under a free name, so no kept page is written over, and the address is cleared. A link's text is
untrusted: it gets no more than any page the IDE checks and previews (every effect stood in for), its name is made a
plain id, what it inflates to is cut off at 400,000 bytes, and the IDE's page allows pictures only from this site, a
data address or the map's tiles, and follows only http and https links.

**Alternatives.** The puzzle kept in the IDE's state (lost on a reload or a save, and one more thing every way of
opening a page must clear); a check that reads only the page's text (a puzzle would then test spelling, not Sprout); a
check written in JavaScript (not the owner's ruling, and no use to a person writing their own puzzle); points, streaks
or a count of puzzles done (the owner: never). For sending: a server that keeps the page and gives a short link (the
first thing 2.0 would send anywhere, and a page that could be read by whoever runs it); the page in the address's query
(sent to the host with every request); a file to pass along (no share sheet, and nothing to tap).

**Why.** A page that names its own puzzle needs nothing from the IDE's layout, which is being rebuilt, and makes a
solved puzzle something to send a friend. A link that is the page keeps the promise that nothing leaves the device
unless the person sends it themselves. The only new thing the host gives is `send`, exported from `tab.js`, so the
IDE's own script (`more.js`) can hand the page an event; everything else is Sprout in `ide.sp` and two new files.

## 119. What a page may draw: pictures from this site only, links that can't run script (14DEC2026)

**Decision.** A Sprout page draws what it likes, so the host decides where its `image` may come from and its `link` may
go, in one helper (`allowed`, in `2/host/tab.js`) asked at the two places they are drawn. A picture comes from this
site, a `data:` or `blob:` address, or the map's tiles (`tile.openstreetmap.org`, the one other host 2.0 uses); any
other address is never asked for, and one plain sentence stands in its place. A link goes to an http, https, mailto or
tel address, or one on this site (relative addresses and fragments); any other (`javascript:` above all) is drawn as
its kids in plain text, with no address. Behind the check, every shell that runs Sprout carries the same picture policy
in its head (`<meta http-equiv="Content-Security-Policy" content="img-src 'self' data: blob: https://tile.openstreetmap.org">`):
`2/apps/app.html`, so every page `tools/prerender/build.mjs` writes from it, `2/editor/index.html` and
`2/ide/index.html`. The IDE's own click check (decision 118) is gone: the host's stands for it.

**Alternatives.** The policy alone (the browser refuses, but the page shows a broken picture and says nothing, and a
shell added later without the line has no cover); the check alone (one forgotten draw spot, or a host view that builds
its own `<img>`, and the hole is back); a full Content-Security-Policy with `script-src` and `connect-src` (wanted, but
the shells carry inline scripts and the host starts workers, so it is its own job); the check in Sprout's `image` and
`link` words in `view.sp` (a page can write the view by hand, `[tag : "image", …]`, and go round it).

**Why.** A page reads the project's records, and a picture's address is a way to send them anywhere without asking;
a link that runs script is a way out of everything the host stands in for. Pages now arrive in links (decision 118)
and people will write their own, so this belongs to every page, not only the IDE's. The photos 2.0 shows are data
addresses, the icons are this site's and the map draws its tiles itself, so nothing shown today changes. What it rules
out: a page showing a picture hosted elsewhere, until someone asks for that host by name.

## 120. 2.0 carries no demonstration disclaimer; the copyright line stays (14DEC2026)

**Decision.** No 2.0 screen says the demonstration is fictional or not production software: not the shell and its
prerendered app pages, not the project home or the wall, the IDE, the editor, the lab, the front page, About or the
download page. Each footer keeps the copyright line and nothing else: "© 2026 TaskIAP. Released under the MIT licence."
1.0 is frozen and keeps its own disclaimer on every workspace app (`workspace/`, `parametricIDE/`, `pulse/`,
`sproutsql/`, `sprout3/`, the games). The same change takes off the standing lines that said nothing: "Nothing new.",
the "Apps" label over the home's tiles, the IDE's result-pane tips (the example's `#notice` and `#try` stay in its code)
and the IDE's "Change me" sentence (the number itself is marked). Anything taken off stays a tap away.

**Alternatives.** One short line in each footer (the earlier rule); the disclaimer on About only (a reader of one app
would never see it); a shorter disclaimer ("Demonstration.", still a disclaimer and read the same way).

**Why.** The owner (14DEC2026): "Get rid of disclaimers and other screen real estate." The sentence wrapped to two
lines on a phone and sat under every screen. The copyright line is the one line 2.0 needs. Seed records keep their
names (CORE's demonstration) in the code's notes; only the sentences saying the data is made up leave the screen.

## 121. The library browser: every word of the libraries, grouped, searched, run and copied (14DEC2026)

**Decision.** The IDE's library browser (`2/host/library.js`, in the Library zone and under Find a word) lists every word
of Sprout's three rings (`lib.sp`, `ext.sp`, `batteries.sp`), the host's view words (`view.sp`, shown as Views), and the
IDE's five libraries, each once. A ring's words are grouped by kind as the files write them (a literal kind's words; a
gene's words under the gene's name; the top-level words with no label), and each ring's count is a small label. A word's
card has its note as prose, its examples with what each gives (run on Sprout's engine when the card opens, and marked
where the note disagrees), its uses and used by (computed from the source and from the words its examples name, the
top-level ones), its source read-only with its file and line, and the lines of this page that use it. Search finds a word
by its name or words in its note, ranked by name first; Enter opens the first, and Down moves into the words; the arrows
and Enter are the only keys. On a desk the words are on the left and the word on the right (the library widens to fit it);
on a phone a word is a sheet over the words with a back button. Copy into the page copies the word, above the cell the caret is in: a top-level word as its note and lines; a kind's or a gene's words as one join per literal kind, each changed in it (`name := …`), since the library already has those names. A Sprout word copies only itself: every page already has the words of the rings, so the words it uses are not copied (an IDE library's word also brings the words of its file it uses, which the page lacks). A word whose copy Sprout can't yet load in a page says so on its card (problem 26; thirteen words, the ones that read a record's field in a join). Insert puts the name at the caret.

**Alternatives.** Showing the words in the library's own order with no kinds (a flat run of about 350 to scroll); running
the examples in the worker that runs pages (a message per example, and an effect-free run is all the browser needs);
copying a kind's word as a new name (`boolean-and`), which a kind can't take, since a gene's words are joined onto the
cell; a separate page for each word (a second place to read the same note); a standing text for each word (the note is
the text, and the rest is a label).

**Why.** The library is what a person reads to learn Sprout, and a word that can't be run, searched and copied from the
place it is read makes them go to the files. The index is computed from the files the suite already checks (`node
2/ide/check.mjs` lists every word once, runs every example on both engines and copies every word into an empty page), so
a word added to a file appears without a line of the browser changing. Sprout's own files are not changed (the owner's
rule for 2.0: log a language problem, don't fix it on the spot); the words with no example yet (boolean and cell `match`,
the units' `*` and `+`) are listed in the check as owed, and the host's view words are listed apart because not all of
them have an example in the same form.

## 122. Tutorials in the IDE: a game built step by step, each step a whole page (14DEC2026)

**Decision.** The IDE has Tutorials (in the commands and Go to anything; `2/ide/tutorials/`, `tutorial.js`, `tutorial.css`).
A tutorial is an ordered series of steps, each described by a title and a one-line summary in `tutorials/index.json`; each
step is a whole Sprout page (`tutorials/<name>/NN-<step>.sp`) that runs by itself and holds every word of the step before
it, with its own `#notice` (what was added and why, two or three sentences) and `#try` (one thing to change). A step opens
as a page not saved yet, under a free name, as the examples and puzzles do, so nothing the person has is written over (a
page of theirs with changes is kept as its draft first). While the page is a step, one quiet line over the foot of a phone's
screen (where the thumb is) says where it is and holds Previous step and Next step (Tutorials at the last); under the result
are the step's notice and try, and What changed, on request, shows the lines the step adds to the one before, marked. The
IDE's side is Sprout in `ide.sp`; the tab only ships the steps as pages and tells the IDE the index (`tutorial.js`). The
first tutorial is Five Letters, a word game of the mechanics of a five-letter guessing game with its own name, look (the
IDE's vapour-wave palette, marks that are also signs, so colour is not the only clue) and its own 150 words, in eight
steps: a row of squares, typing into them, a secret word, right place or wrong place (a repeated letter is marked
elsewhere no more times than the secret has spare copies of it), six tries, a keyboard that remembers, real words with a
new one each day from the date, and polish (a shake for a refused word, a result to share as plain text, next ideas).
`node 2/ide/check.mjs` runs every step on both engines, checks each builds on the one before, plays the last through a
scripted win and loss, and opens the series in the IDE (Next and Previous, What changed, the person's page and draft as left).

**Alternatives.** One long page with the game finished and a reading order (no step runs by itself, and a person can't change
what an early step does); steps as a diff to apply to the page being edited (a step that can't be run alone, and it would
write over what the person is doing); a tutorial in prose with code blocks beside the IDE (it can't be run or tested here);
keeping the person's place in a tutorial between visits (a step is a free page, and Save keeps one as theirs).

**Why.** The owner asked for better examples, perhaps a tutorial that builds a game. A step that runs shows its result at once
and a person can break it, change it, and go on from it; a step that must hold the one before keeps the series honest, and
the check says when it doesn't. What a game needs that Sprout can't give yet is in `docs/SPROUT-PROBLEMS.md` (28 to 31: a held
item that follows a name, tappable coloured keys and key events, the clipboard, motion); each has a nearest thing that works
(a keyboard that is a picture, a text box, a result to copy by hand, a style inside the picture) rather than a change to Sprout.

## 123. See it work: one guided walk-through of 2.0, and the assistant's rules that propose in 2.0 (15DEC2026)

**Decision.** One page, `2/demo.html` ("See it work", about five minutes), walks a visitor with no setup through the four
ideas, each step a few plain sentences, one thing to do, and the app itself live under it (one iframe at a time, since the
tabs share the store under a Web Lock): the project (Home: the finish as P50 to P80, what waiting costs); one store, one
loop (RFIs: raise one, read its History, then the change log on the SQLite page); FMC (PATH: change an activity's working
days, try a what-if); AI proposes, people apply (Changes waiting); Sprout (the RFI page in Edit, one line changed live,
then the IDE). It is linked from the top of 2/ and from the site's front page. All the data is the demonstration's, made up.

Nothing in 2.0 proposed a change before: Changes waiting listed and applied 1.0's queue (localStorage, written by 1.0's
Ask Claude and procedures), so a visitor saw nothing waiting. Now 2.0 has the assistant's rules (`2/apps/assistant.js`):
written rules, no model, each with the why it gives; Look over the project, on Changes waiting, runs them over the project
in view. A proposal is a record of the kind `proposals` in the one store (not localStorage), made once (one waiting for
the same record and fields is not made again), listed beside 1.0's queue and applied the same way: the change is written
through the store as the person who applied it, the proposal record keeps who applied it and when, and TRACE records who
proposed and who applied. The first rule: an RFI with its answer recorded and still open is proposed closed. A change
applied in 2.0 no longer appends 1.0's `log` line to the record: the change log already names who and when, and the
record's History in its app reads "Sam Okafor: Status: Answered → Closed"; the why lives on the receipt and in TRACE.
The SQLite page writes the demonstration itself when nothing is kept yet, as the host does, so it shows records when
opened first.

**Alternatives.** A real model with the visitor's own key (5.4): no visitor has one, so the step would show nothing.
Proposals kept in 1.0's localStorage queue: an open 1.0 tab can overwrite it (1.2), and it isn't a record in the one
store. A tour drawn over each app's own page (4.5's three steps): more code in every app, and the walk-through's order is
the point. A rule that proposes a schedule change (an activity past its start at 0%): the demonstration has no such
activity, so it would propose nothing; add one when the data has a case.

**Why.** The owner (15DEC2026): "Just do it. Be fast." Rules anyone can read keep to the standing rule that figures and
proposals run on written assumptions, and a proposal in the store is one more record the loop, TRACE and SQL all see.

## 124. TaskIAP is one product, BETA; 1.0 and the rest are hidden (15DEC2026)

**Decision.** The owner (15DEC2026): "update taskiap to not be 2.0. All current stuff should be renamed to BETA (small
font). Hide everything else. Continue to use the old stuff as inspiration. Including the journal and Bootcamp." So the
pages under `2/` (the apps, the IDE, the SQLite page, the tour, the lab) read "TaskIAP" with a small BETA tag (one
`small.beta` style in `2/host/tab.css` and the front page's own), in titles, the app bar (`2/host/frame.js`) and the
menu; the visible links to 1.0 (the bar's 1.0 button, "Xtrůd (1.0)", "TaskIAP 1.0 (CORE)", "1.0's registers") are
gone, and so is the 1.0-to-2.0 progress table and its line on the front page (`tools/home/build.mjs` now writes
nothing). Everything else stays at its address, hidden as the field notes are: `<meta name="robots" content="noindex">`
and no link from a visible page: 1.0's workspace, PULSE, Xtrůd, Bootcamp (`/pmp-field-drill/`), the manual, perf, the
download, the source viewer and the games and experiments (56 entry pages). The front page's nav is Apps · Lab · About
and its footer About and Bloom's icon. The site suite's two front-page checks say so. Nothing hidden is deleted: the
journals and Bootcamp stay as material for what comes next. "2.0" stays where it names the language (Sprout 2.0) or an
experiment, in code comments, the log and the decisions.

**Alternatives.** Keeping 2.0 as the name until the new Sprout lands: the owner wants one product now. Deleting the
hidden folders: they are the inspiration the owner asked to keep. Blocking them in robots.txt: a crawler then never
reads the noindex, so the pages linger in an index.

**Why.** One product with one name, honest about its state, and nothing a visitor can reach that the owner no longer
stands behind.

## 125. The design of 15DEC2026 lands on the current engine in batches, each with a rewrite tool and a test run (15DEC2026)

**Decision.** The owner's `docs/SPROUT-DESIGN.md` is the target; the owner chose path A: its rules land on the current
engine (`2/sprout/`) one batch at a time, TaskIAP's pages as the test run of each batch, the compiler to WebAssembly
after, with the interpreter as referee. A batch is: the engine change, tests for the rule, `tools/sprout/batch.mjs`
rewriting every page the new rule would stop (the reader reports the spots through `FIX.spots`; the tool brackets them
round after round), `2/sprout/RULES.md` updated, and a round report with what broke in TaskIAP. No rule of the design
changes while building: questions go in `docs/SPROUT-PROBLEMS.md` as D-rows for the owner. Batch 1 (round 36): `--`
comments, and `:` and `:=` take one message, each side of a `..` counted on its own. The tag `sprout-2.0-beta.0` stays
until the owner moves it.

**Alternatives.** A blank-slate engine beside the old one (path B): two engines to keep agreeing for months, and
TaskIAP would run on the old one until the new one caught up. Landing the design in one change: nothing would run until
all of it did, and no run would say which rule broke what. Rewriting the pages by hand: 1,900 places in batch 1 alone.

**Why.** Every page keeps running after every batch, the suite and the IDE check say what each rule costs, and the
tool makes the rewrite mechanical and repeatable, so the design's rules arrive as a series of small, checked steps.

## 126. Bootcamp, the best half of the field notes and the lab are shown beside the product (16DEC2026)

**Decision.** The owner (16DEC2026): "Bring Bootcamp back to homepage", "Add the best half of the journal entries back:
show what journal-driven design means", "Bring back the Lab and redo/update the 10 best experiments". So the home page
keeps its hero and four tiles and gains three sections under them: Field notes (a paragraph on journal-driven
development, the three newest shown notes, a link to the list), The lab (three experiments, a link to the lab) and
Bootcamp (one card and a button); the nav on every visible page is Apps · Lab · Notes · Bootcamp · About. The notes
shown are the half that read best: every post was read and scored against the owner's rules for the notes (first
person, plain, no buzzwords or exclamation marks, humour never at people; a claim plain enough to check; standing alone
today), and `notes/shown.json` lists the chosen; `tools/notes/build.mjs` writes the posts' bars, the lists, the topic
pages, the feed and the search index from that list, and marks the rest noindex (the suite runs its `--check`). The
other half stays served at its addresses, unlisted. A shown note's body may still link to a 1.0 page (its subject was
1.0's screen): those links stay as written; the note is a record of its day. The 2.0 log and the architecture journal
stay hidden as decision 124 left them, and so do 1.0's workspace, PULSE, Xtrůd, the manual and the games. Bootcamp
loses its noindex and gets a layout for a wide screen. The lab's ten best experiments of 1.0 are redone as pages of
the BETA over its own store (decision 127).

**Alternatives.** All 121 notes back: the owner asked for the best half, and the weaker half (dated plugs for 1.0's
screens, one-paragraph tips) would sit beside the best. Deleting the unlisted half: the owner keeps the old work as
inspiration (decision 124). Rewriting the shown notes' links to 1.0 into 2.0's pages: 2.0 has no page for several of
them, and a rewritten note would no longer say what it said when it was written.

**Why.** The notes are the method (journal-driven development: the writing comes first and the software follows it),
and a visitor should see it; Bootcamp is a finished thing the owner is proud of; the lab is where TaskIAP tries ideas in
the open. Generated lists make a half-shown journal cheap to keep true.

## 127. The lab's ten best experiments of 1.0, redone as pages of the BETA (16DEC2026)

**Decision.** The owner (16DEC2026): "Bring back the Lab and redo/update the 10 best experiments". 1.0's lab had about
fifty experiments over 1.0's workspace (`docs/EXPERIMENTS-100.md`). Each was read against the BETA's own records and
store, and ten chosen that stand on them: two plain (holdback and prompt payment; working days to each milestone), five
useful (rentals against the work; people on site; lessons for what's next; the learning curve; carbon by component), one
odd (the job as a till receipt) and two beautiful (the records as a constellation; thirty years of weather). Eight are
Sprout pages in `2/apps/` like any app, read-only, each with a tests cell the Sprout suite runs; two are pages of plain
HTML and JavaScript in `2/lab/` over the lab's copy of the store in memory, as the lab's other pages are. They are
listed in `2/lab/index.html`, each with its verdict and the figure that settles it; that list is what
`tools/prerender/build.mjs` reads for them (beside `2/apps/index.html`), so each has a page as built. They are not in
the apps' lists: the menu, the quick switcher and the project home's tiles know nothing of them, so the product stays
the product.

**Alternatives.** Keeping 1.0's experiments as they were, pages over 1.0's workspace: hidden with 1.0 (decision 124),
and they show 1.0's screens. Writing the ten in plain JavaScript: the point of the BETA is that a page is a few dozen
lines of Sprout; only the two that draw thousands of lines or rings are not. Listing them in `2/apps/index.html`:
every app's begin event, the quick switcher and the home's tiles would take them for apps.

**Why.** The lab is where TaskIAP tries an idea in the open and says what it found; ten small pages over the
demonstration's records show the BETA's store and language doing that work, and each ends in a verdict a visitor can
check against the figure on the page.

## 128. The project home is the dashboard (16DEC2026)

**Decision.** The owner (16DEC2026), asked whether the slick wall screen should be the project home itself or a
separate Control centre app as 1.0 had: "Home Screen". So the home is the dashboard, in slices. The first: each
app's tile shows a small chart under its figures when the app's own page gives one (a word `chart`, drawn in the home's
spark style from the same state as the tile's figures: RFIs by age, punch items by trade, submittals by status, people
on site by week, milestones ahead, crews by trade on the latest daily report); the reader arranges the tiles (Up, Down,
Hide, Show; no drag) and the order and the hidden names are one record per person, kind `layouts`, saved through the
loop, so TRACE names who changed the wall and an assistant can later propose a layout through Changes waiting; and the
wall view gains 1.0's two best extras, a three-week look-ahead strip from the activities in view and an announcement
line a person types on the home, saved as a record, shown big on the wall. Everything stays inside the home's one turn
and its 5 s cap: each chart is the app's page's own work from a state the home already has. Presets and the assistant
proposing tiles are a second slice, after the owner has seen the first.

**Alternatives.** A separate Control centre app, as 1.0's (widgets picked from a catalogue, presets, the assistant
proposing tiles and layouts): a second page to keep in step with the home, and a second place a project's state is
summarized; the owner chose the home. Drag to arrange: more host code and worse on a phone than four buttons. Charts
drawn by the home from records: the apps own their figures (decision 85, one definition), so the charts are theirs too.

**Why.** One page for the project, on a phone, a desktop and a wall, that gets richer rather than a second page that
competes with it; and the arrangement is a record like everything else, so it is kept, attributed and proposable.

## 129. Games, the language and the whitepaper off the visitor's pages; plain copy (16DEC2026)

**Decision.** The owner (16DEC2026): "Remove games. Remove sprout stuff. Remove the cringe (ace white paper). I talk
in bullet points and simple direct language." So: the games (Bloom, Lily and Pony Milo), the editor, the IDE, Sprout
beside Python, the lab's measuring and language experiments and the whitepaper are off every visible page (no links,
noindex; the files stay, as 1.0 does, decision 124); the Edit button on an app shows only when asked for (`?edit`, or
`taskiap.edit` in local storage; the suite asks); the pinned note no longer points at the whitepaper; and the copy of
the home page, About, the front page under 2/, the apps list and the lab is short and direct: what it is, what it does,
where your data is. The language is still how the product is written, in code and docs; a visitor sees the apps.

**Alternatives.** Deleting the games and the language pages: the owner keeps old work as inspiration. Keeping the Edit
button: it is the one place a visitor meets the language, and the owner asked for none.

**Why.** The site is for people who run construction projects. The owner's voice is plain and direct; the pages should
read the same, and nothing on them should need the language explained.

## 130. Harbour Island is the demonstration's headline; the demonstration data is versioned (16DEC2026)

**Decision.** The owner (16DEC2026): a new portfolio, "a multi skyscraper island with a tunnel to the shore, something
very visually impressive", with sewage, natural gas, solar, wind turbines, a marine terminal and a small airport with
a helipad; asked whether it sits beside the two portfolios or becomes the headline: "It is the headline." So: Harbour
Island (`harbour-island`), eight projects (reclamation and seawall, the shore tunnel, five towers, the wastewater
plant and outfall, the gas main and district energy, solar and wind, the marine terminal, the airfield and helipad),
with their schedule and its logic, components, people and records across the apps, and one site model of 24 elements
seeded with the demonstration (the Riverside compound's model moves into the seed too: a page's samples are written
only when a kind has no records). The home, the demo and the project picker open on the portfolio (`PROJECT` in
`2/demo/demo.js`). Riverside Tower, the office portfolio and every existing row stay as they were. The demonstration
data carries a version (`DEMO_VERSION`): a browser whose store was seeded by an older version reseeds when its log
holds nothing of the person's, and otherwise keeps its records and offers Start again. The Site app's scene and map
fit the model's extent instead of a fixed 45 m lot.

**Alternatives.** Beside the others: the owner wants it first. One project of the island as the headline: the whole
island is the picture, so the portfolio is in view (PATH's cost of a day then asks for one project). Leaving returning
browsers on the old data: the headline would not reach them.

**Why.** The aim is a giga project ten people can run; a city on an island is that at demonstration size, and it
shows every engine at once: the schedule and its logic across eight projects, the finish, the site in 3D, the records
around them.

## 131. Nothing nuclear on the site; Bootcamp set on Harbour Island (16DEC2026)

**Decision.** The owner (16DEC2026): "Use this for Bootcamp and rename to just construction project management
Bootcamp. Remove nuclear references (too close to actual work and I need to avoid awkward conversations)." So:
Bootcamp is the Construction Project Management Bootcamp, set on Harbour Island, the PMP teaching kept and every
reactor, regulator and licence carried to the island's build; the demonstration's Northshore 1 is a pumped-storage
station (its ids stay: the suite reads them); the two shown notes lose their nuclear asides; nothing a visitor reaches
names a reactor. Then (the owner: "Take them down."): the hidden pages about nuclear work are taken down, their
files deleted: the whitepaper, ACE and ACT, the Nuclear Construction Tycoon game (kestrel), Scope Creep, the jtm
nuclear demos, the quality and Project IQ trivia (nuclear quality standards), the note on matching paperwork to risk,
1.0's Northshore model in Xtrůd (with the three suite checks that read it), Sprout 3's reactor site example and the
two bundles that carried it. Three notes that only linked to it or named it once keep their pages without the words.
1.0's demonstration data says pumped storage, as 2.0's does. Left as they are: games that joke about the word (the
Simpsons' plant, a nuke in Scorched Earth), dictionaries, a maths library, and engineering docs in `docs/` and
`parametricIDE/*.md`. Git history still holds every removed file; rewriting it is the owner's call.

**Alternatives.** A rename with the setting kept: the setting is the problem. Deleting Bootcamp: the owner likes it.

**Why.** The owner's work is close to that industry; a public site that reads like their job invites conversations
they do not want. A fictional build of another kind teaches the PMP as well.

## 132. taskiap.com opens on the dashboard; the saved line is one short line (16DEC2026)

**Decision.** The owner (16DEC2026), asked whether taskiap.com should open straight on the dashboard: "Yes. TaskIAP is
TaskIAP." So `/` sends the visitor to the project home (`/2/apps/home.html`; a script, a refresh and a link), keeping
the title, description and shared-link tags so a link still previews as TaskIAP. The old front page's links move into
the menu, a group Beside the apps after Apps: See it work, Lab, Notes, Bootcamp, About. The offline copy opens on the
project home. Then, on a phone, the line under every app listing what a page had written by itself ("This shit at
bottom of page is dumb"): the time bar's last change counts only an event the person caused (a tap or typing, or
Undo), never what a page writes by itself on a later event, and it reads "Saved at HH:MM" or "Undone at HH:MM" with
Undo, no list of ids; a page's own plain words (PULSE's) still win.

**Alternatives.** Serving the home's page at `/` itself: its relative addresses and its own address would need a
base, for a nicer address bar. A shorter list of ids: the ids say nothing to a person.

**Why.** The product is the site; a front page in front of it was a brochure. A line of ids is noise, and saying a
person saved what they did not is wrong.

## 133. No walkthrough; no Sprout, 1.0 or ACE on a visible page (17DEC2026)

**Decision.** The owner (17DEC2026): "Remove the walkthrough. It's annoying. Remove all references to sprout and 1.0
and ACe". So `2/demo.html` opens the project home (old links keep working) and leaves the menu and the 2/ page. The
apps lose their links into 1.0 (Procedures, Changes waiting, Time, 3D charts, the library, the calculators, metrics,
the Atlas): a record with no app here opens in the Atlas or nowhere. Procedures no longer shows a step's program. The
SQLite page leaves out `versions` and `drafts`, the tables of the pages' own source. Four shown notes are reworded in
place; Where the Records Live, all about 1.0, is unlisted (59 shown). The prerender serves the five plain pages
without their last frame, so the menu is drawn afresh (they still read "TaskIAP 2.0" and showed a 1.0 button). ACE
appeared nowhere visible.

**Alternatives.** Tucking Sprout under the hood (the plan before): the owner wants it gone from the front. Deleting
`2/demo.html`: shared links would break.

**Why.** A visitor sees the product, not how it is built or what came before it.

## 134. The old pages are hidden: noindex, and every visitor goes to the project home (17DEC2026)

**Decision.** The owner (17DEC2026): "Hide all the old shit", then "No secret link". Every page under a top-level folder
that isn't the product's (1.0's workspace, PULSE 1.0, Xtrůd, the languages, help, the source viewer, perf, the games,
2026experiments) is marked noindex, and every noindex page anywhere (the editor and IDE, the 2.0 log, the left-out
notes, the hidden lab pages) loads `/hidden.js` first, which hides the page and sends the visitor to the project home.
No address, parameter or setting lets a visitor in. The test suite's browsers set `window.taskiapKept` before a page
runs, so the suite still runs them; `tools/hide/build.mjs` adds the two lines (`--check` fails if any are missing).
Nothing is deleted: the files and git keep it all.

**Alternatives.** A way in with `?old`, like `?edit`: the owner said no secret link. robots.txt listing the folders: it
would publish the list of what is hidden. Deleting the files: the suite and the history read them.

**Why.** What a visitor can reach is the product; the rest is kept as inspiration, out of sight.

## 135. One design kit; light mode is all light (17DEC2026)

**Decision.** From the owner's design spec (17DEC2026): one file of tokens and components, `2/host/kit.css`, imported first
by `tab.css`, in light and dark. Its colours mean one thing each: teal acts, pink is now, red is late and only late, amber
is at risk, green is a constraint met, grey is closed; violet for the critical path is defined and left open. A type
scale of seven sizes, eight spaces, three corners, one shadow. Components carry a `k-` prefix, as the apps already use
`.card`, `.tile` and `.field`. The gallery `2/kit.html` shows every token and component, linked from the lab. The check
(`tools/design/check.mjs`, part "design kit") fails on any colour, font size, corner, root block or shadow outside the
kit, against a baseline of today's counts that may only go down (`--record` lowers it) and three exceptions (the site
model's colours, 3D charts, Bootcamp). Then the owner, on the frame: "Light mode should be all light". The bar and the
side menu use the page's colours in light (a hairline and the teal-to-pink line between them) and stay dark in dark.

**Alternatives.** Bare component names, as the prototype had: they would restyle the apps' own classes. A dark frame in
both themes (PULSE 1.0's look, decision 114): the owner wants light all light.

**Why.** One set of values, checked, is what lets the apps move onto the kit one at a time without drifting.

## 136. People may be ranked (18DEC2026)

**Decision.** The owner, asked whether Explore's pivot should leave out owner as a row or column: "We can rank ppl". A
view may list, sort, count or total by person: owner can be a row, a column or a filter. This replaces the people part of
decision 27 and the standing rule "never rank people". Then the owner: "Just not spy on them". So a ranking reads
work records (who holds an item, who signed what); nothing tracks or watches a person: no individual location trail, no
camera that identifies people, no measure of someone's activity. Location and cameras count by area and record the work.
Read narrowly: companies and disciplines are not named, so ask the owner when a view would rank them. Pages built under the old rule (PPC by area, metrics with no per-person sort) stay
as they are until a task changes them.

**Alternatives.** Owner as a filter only, so a count of open items per person never shows (the old rule, decision 27).

**Why.** The owner's call.

## 137. Everything runs on the records; shared views, no duplicate components (18DEC2026)

**Decision.** The owner, on a call: "So the main and don't like duplicate components. Use the records for everything,
right?" (a voice transcript), then "Yeah, like we could have like a card view, a spreadsheet view, a um, a Trello style
view. A bunch of other shit that is reused based on like all, everywhere, right?" And, earlier: "Action tracking is very
important. Think Trello but better. Reuse ui components and build libraries as needed." So: every app and lab reads and
writes the same CORE records, with no separate copy of any data; one shared set of views that any list of records can
switch between (cards, a sheet, a board, and a timeline and a map where they fit), built once in the host and used by
actions, RFIs, constraints, work packages, review comments and the labs; action tracking is their first user. Then, on
the call, the owner agreed ("Right. Good.") that views switch with one small switcher above the records, never big
page tabs: switching keeps the same records, filter and selection, and the switcher is one component everywhere. A black-hat
pass on each piece checks for both, and a duplicate found is folded into the shared one.

**Alternatives.** Each app with its own list, board or grid (what grew so far): near-copies that drift apart.

**Why.** The owner's call.

## 138. No 1.0 code in the product; the forecast is 2.0's own Monte Carlo, fixed, with weather (18DEC2026)

**Decision.** Asked which Monte Carlo the product should use, the owner, on a call: "We shouldn't use anything 1.0. We
only use that for inspiration." So the forecast is the Monte Carlo written in Sprout (`2/sprout/batteries.sp`), fixed
(dice by record id, the network in one pass) and with weather added; 1.0's engine (`engine/fmc.js`, `workspace/`,
`pulse/`, `parametricIDE/`) is never used by the product, only read for ideas. Engine additions that named
`engine/fmc.js` (weather beyond 800 working days) go into 2.0's forecast. The product still loads a few shared engine
files (`engine/time.js`, `geo.js`, `trust.js` and the SQLite build): they stay until a task touches them.

**Alternatives.** 1.0's `engine/fmc.js`: weather and hashed dice already, 10,000 runs at 600 activities in 0.6 s, but
frozen and 1.0's.

**Why.** The owner's call; decision 105 already made 2.0 own its calculations.

## 139. Sprout: bugs are fixed when found, no major language changes (18DEC2026)

**Decision.** The owner, on a call: "Well, don't make major changes to the language, but if you find a bug, fix it."
A bug in Sprout or its library (a wrong answer, a crash, a speed fault such as the network built in quadratic time) is
fixed when found, with a test, and listed in the report of the job that found it. New syntax or new meaning stays out:
those still go in `docs/SPROUT-PROBLEMS.md` for a batch.

**Why.** The owner's call.

## 140. taskiap.com opens on a short intro to what TaskIAP is; the dashboard comes after it (18DEC2026)

**Decision.** The owner, on a call: "So yeah, the main page, I wanted the dashboard, but the dashboard doesn't look good
on mobile. So I want it back to like an intro on what the fuck this is." Then "No cringe." This replaces the opening
in decision 132: the first page says plainly what TaskIAP is and does, on a full-quality render of Harbour Island,
and opens the project home (the dashboard) one tap later. Built by the front view job, from the mockups the owner sees
first; until it lands, / opens the project home.

**Why.** The owner's call.

## 141. The language is Sprout; Sprout BETA in the docs where the older Sprouts need telling apart (17DEC2026; numbered 133 when it landed, renumbered 141 on merging with 133 to 140)

**Decision.** The owner (16DEC2026, on a call) asked to change "Sprout 2.0" to Sprout BETA, and on 17DEC2026 chose
"Docs only": `CLAUDE.md`, `docs/README.md` and `docs/SPROUT-BETA.md` now say Sprout BETA where they named the current
language Sprout 2.0. Nothing a visitor sees changes, because the site is being cleared of the language (the owner,
17DEC2026). The code, `2/sprout/RULES.md` and `NOTES.md`, the folders, file names, URLs and the tag
`sprout-2.0-beta.0` keep their names. The 2.0 log, the rounds, the review, the experiments report and the earlier
decisions keep "Sprout 2.0" as history.

**Alternatives.** The same rename on the visible pages (the lab, the editor, the architecture page): it would put the
language's name back on pages being cleared of it. Renaming the tag: nothing on GitHub carries it yet, and the rules
file and the code name it.

**Why.** One product, one language, one name each, matching decision 124, without touching what a visitor sees.

## 142. Harbour Island is one project made of areas (18DEC2026)

**Decision.** The owner (18DEC2026): "Harbour island should be the only project. Make it amazing and no cringe. Very
accurate schedule." and "All shit needs to be based on the harbour project"; asked whether the island stays a
portfolio of eight projects or becomes one project made of areas, the default: one project. So `harbour-island` is a
project ($8.19B, 04MAR2024 to 30JUN2031, Dana Whitfield its manager) and the portfolio row of that name goes. Its WBS
has one root, the project, and the eight scopes (reclamation and seawall, the shore tunnel, the marine terminal, the
towers, the wastewater plant, solar and wind, gas and district energy, the airfield) at level 2, in path-of-construction
order. Every record of the eight names the project; activities, components and commitments keep their scope in their
WBS column, design packages in their CWP, the marine fleet in where it is (`at`); the rest keep it in their links
and titles. The eight project managers are area managers. One cost of a working day for the island (the eight areas'
rates added up, until the cost job sets it from the general conditions budget). Ids that name an area (`harbour-island-tunnel`, `milestone-harbour-island-tunnel-2`)
stay as ids. `DEMO_VERSION` 3. The other projects and portfolios stay until the job that removes them; the engine
additions the island needs (date constraints, a second calendar, weather beyond 800 working days) are logged in
`docs/TODO.md` and built later. This replaces the portfolio in decision 130.

**Alternatives.** A portfolio of eight projects (decision 130): PATH could not price a day of waiting with the
portfolio in view, and the schedule's logic crossed projects (T1 occupancy waits on the tunnel and the plant). Areas
as CWAs: CWAs are places, while the eight are scopes that cross places (the tunnel runs from the shore to the island).

**Why.** The owner's call; one project gives one schedule, one critical path, one finish and one cost of a day, which
is what a giga project needs to know.

## 143. three.js draws the 3D, behind one file: 2/host/scene.js (18DEC2026)

**Decision.** The owner, on the island's model: "Boring model. Zero wow factor", wants it at the quality of a modern
game, rendered first at full quality, and asked whether to use three.js: "Yes for now". So three.js (MIT, r187) draws
the 3D through one file, `2/host/scene.js`. There is one copy of three: `parametricIDE/vendor/three.min.js`, with its
LICENSE beside it, the copy `site.js`, `charts3d.js` and two lab pages already load; the two addons the scene uses
(OrbitControls, Water) are in `engine/vendor/three/` with their LICENSE, pointed at it (the older `sprout3/` and two
2026 experiments keep their own older copies). The scene gives a sky with
clouds, the sun, shadows, water and tone mapping; pieces from a model element's solids with a material for each
(glass with each panel's reflection a little different, a podium, concrete, fill, stone and the rest); the states a
piece can be in (hidden, a ghost, rising to a fraction, a tower's frame with its glass following, built, held with a
pin, painted, picked, a crane); the shore and a city on it; scenery a page draws for scale; a pick by tap; resize;
dispose. A new page asks the scene for pieces and states and never imports three; the older pages move behind it when
next touched. The first page on it is `2/lab/4d.html`, Harbour Island in 4D: each piece built by its component's
activity week by week (percent complete up to today, the plan's dates after), a tower's glass by its curtain wall; the
pieces an open item holds today marked in the kit's red (the library's `open-items`, the one rule for what holds work,
through the component's own activity as `holds-through` does); the finish from PATH's own words and runs; AWP mode,
today's, with each IWP done, released, held or planned. It draws at full quality first; on a slow device (its steady
frames over 40 ms) it draws only when something changes. What it draws is never chosen by the size of the screen.

**Alternatives.** Our own WebGL: the same look is months of shader work (sky, water, shadows) before anything about
construction. The 2D canvas the site view had: cheap and clear, and the owner's "zero wow factor". Babylon.js (Apache
2.0): larger, and a second way to do what three.js does for us. A second, newer copy of three for the scene alone:
two of one thing. Keeping three.js out of sight of everything but one file keeps the way open to swap it for our own
renderer later (the owner's "for now").

**Why.** The owner's call; the island's model is the first thing a visitor or a boss looks at, and three.js gets it
to a good look in days, MIT licensed, with one file to change if it goes.

## 144. The date at the top is the way into the past (18DEC2026)

**Decision.** The owner (18DEC2026): "The fucking when button is still annoying and lame." The When button under every
app and its bar go. The date at the top of an app ("today 19APR2027 ▾") is the one way into the past: tapped (or Enter
on it), the browser's own calendar opens, from the change log's first day to today, and the day picked goes straight to
the time machine (decision 94), which clamps it (before the log's first day is its first day; today or later is now).
Where there is no calendar to open, the same box shows in place to type a day (DDMMMYYYY). While looking back, one slim
line sits at the top of the app, under the frame's bar, in the kit's old-paper colour: As of the day (tapped, the
calendar again), a slider over the log's days up to yesterday, how many changes since (tapped, each as a sentence) and
Back to today; the app's own date is hidden and the app itself isn't tinted. It is first in the page, so first for the
keyboard and a screen reader too. At today nothing of the time machine shows but the receipt of your own last change on
this visit, Saved at 14:05 with Undo (decision 132). What the time machine does is decision 94's, unchanged: the loop
reads records as of that day, the app's today is that day, a save is refused saying why ("Tap Back to today, then make
the change"). What changed is now since the day looked back to; each app's "since I last looked" goes (the project home
keeps its own). PULSE's Look back in time opens the same calendar. The wall view has neither the calendar nor the line.

**Alternatives.** Keeping When behind a menu (still a button nobody asked for, and two ways in). A banner over the whole
app while looking back (alarming, and a tint makes every colour wrong). Dropping the receipt too (Undo would have nowhere
to live; the owner may still want it gone, and Undo can move then).

**Why.** The date is where a person already looks for "when", the calendar is the phone's own, and the past shows only
while you are in it.
## 145. The shared list: one filter bar, one row, one switcher; each kind keeps its own screen (18DEC2026)

**Decision.** From decision 137 and the owner (18DEC2026): "Yeah, just combine the obvious stuff" and "We'd obviously
need some filters", with his limit: kinds share the list, the filter bar, the views and the record base; each keeps its
own screen and fields (an RFI its question, answer, due date and cost of waiting; an action its owner and done-by; a
requirement its source and how it is verified); never one flattened form. So any list of records is drawn from four
parts in `2/host/view.sp`, each reading a record through the library's `record-facts`, which never stops on a field a
record lacks:
- `filter-bar`: find (as you type), then type, owner, area or work package, status, due (late, next 7 days, no date)
  and who it's waiting on; a drop-down only where there are two or more choices. It sits in the page's Filter fold.
- `shown-line`: outside the fold, only when the filter hides records: "12 of 30 shown" and Show all.
- `view-bar`: the switcher (List, Sheet, Board, Calendar), Columns for a sheet or a board, and CSV.
- `record-row`: one calm row: id, title, status, one due chip (red when late), who has the ball, the kind's own chips
  and buttons. A status a register flags gets an amber chip saying flagged: red is late only (decision 135).

The filter is the page's state, so switching views keeps it. The plain registers (the Action log, Issues, Requirements
and the rest) use it first; RFIs, the punch list, submittals and change orders follow, one job each. Opening a record
still opens that kind's own screen.

**Alternatives.** One record page for every kind: the owner's limit rules it out. Each app with its own filters and
row (what grew: four near-copies that drift apart).

**Why.** The owner's call (decision 137): one set of parts, so a fix or a new filter reaches every list at once.

## 146. The ground is records: surfaces the engine reads for heights, contours and cut and fill (18DEC2026)

**Decision.** The owner (18DEC2026): "Why doesn't harbour island have topology?" (read as topography). A site's ground
is records of kind `surfaces`, published with the model like its elements: each a square grid of heights in the site's
own metres from the anchor (x east, y north, z up from the water's datum), in decimetres, null where it has none, and
whether it is the ground as it is (`existing`, a survey) or as designed (`design`). Harbour Island has three: the
lakebed as surveyed (40 m grid, 1.5 m deep at the shore to 11.6 m offshore, a shoal of about 6.5 m under the island),
the finished grade (20 m grid: the island 3.0 m at its seawall to a 3.6 m crown, the airfield 2.0 to 2.3 m) and the
ferry channel dredged to 11.5 m. `engine/terrain.js` works out from them alone a height at any point, contour lines
and the cut and fill between two surfaces (5.93 million m³ of fill for the island over 54.2 ha, 1.75 million for the
airfield, 147,000 m³ dredged for the channel). Site's map draws the contours (the lakebed every metre over the water,
the finished grade every 0.2 m over the fill); the 4D view draws the lakebed under the water and a fill piece's card
says its fill. The fill, the seawall, the breakwater and the airfield's fill now start at the lakebed, not the water.
`DEMO_VERSION` up one.

**Alternatives.** Heights as a function in the page (not records, so not as of a day, not editable, not the engine's).
A mesh or TIN (more exact at breaks, but a grid is what a survey hands over and what any page can read). Contours
stored (derived, so the engine works them out).

**Why.** The ground is data a project measures and designs to; cut and fill is a quantity the estimate and the
schedule both need, from the same records.

## 147. 4D's facts worked out when the site is published (18DEC2026)

**Decision.** The owner (18DEC2026, through his other chat): precompute at publish time, so opening does no math. The 4D
lab reads a fresh copy of the demonstration on every visit, so what it works out (the records it draws, what holds work
by open-items, PATH's plan and PATH's settled runs) is the same for every visitor until the code changes.
`tools/fourd/kept.mjs` runs the same `2/lab/4d-facts.js` once in Node and writes `2/lab/4d-kept.js`, a generated file
like the pages prerender writes (`tools/prerender/build.mjs` runs it last, so a publish always remakes it). The page
opens with it: no SQLite, no Sprout, no runs before the island is drawn. The facts worker starts only when a held piece
is picked, for a what-if, and works from the store as before. With no kept file (not made yet), the worker works it all
out as before. On an emulated phone: holds, the critical path and the settled forecast at 0.4 s, was 8.7 s and 12.7 s.

**Alternatives.** The answer kept in the visitor's own browser after a first visit (already there, IndexedDB: the first
visit still waits). A server working it out (there is none yet). Packed binary instead of a script (the owner: "we
probably should never be using json"; that is the next step, item 3 of his speed list, with its own decision).

**Why.** A derived result the same for everyone is worked out once, by the same code, not on every phone. The store is
still the source of truth: the kept file is made from it and a what-if goes back to it.

## 148. Harbour Island is the only project; the others go (18DEC2026)

**Decision.** The owner (18DEC2026): "Remove all non HI stuff." The demonstration's seed holds one project, Harbour
Island, and no portfolio. The eleven other projects, the two portfolios and every record that named them go (their
RFIs, risks, activities, milestones, commitments, model and the rest); the company's own records stay (firms, people,
positions, procedures, standards, the library), their examples on island records. The company's trailers and modules
move onto the island's general conditions: the site offices, the solar field, the terminal and the office campus. The
project in view is always Harbour Island: the project picker in the top bar goes, and the plain pages (metrics, 3D
charts, Time, Changes waiting) read the one project; a pick kept in a browser from an earlier visit changes nothing.
Portfolio schedule shows the island's areas as bars under its heading, each from its first activity's start to its
last one's finish against the baseline, with its milestones; a tap opens Schedule on that area, with All areas to go
back. A milestone names the area it marks (`wbs`). The Expected to clear dates written for other projects' open items
(`EXPECT_LATER`) go with them. `DEMO_VERSION` 5. Two Sprout checks hold the line: the seed has one project and no
portfolio, every record the island's or no project's, and no other project's name or id is in 2.0's pages, host,
demonstration or lab. 1.0's frozen, hidden pages keep their own data. This finishes what decision 142 left.

**Alternatives.** Hiding the other projects from visitors only (18DEC2026, the worker's `onlyProject`): the suite and
any browser that kept a pick still saw them, and their records still turned up in company-wide views (RFIs by age, the
budget builder's sites). A project picker with one entry: a control that does nothing.

**Why.** The owner's call: one project is the demonstration, and the checks now read the records a visitor sees.

## 149. Names and homes from the owner's call (18DEC2026)

**Decision.** The owner, on a call (18DEC2026, relayed from his other chat):
- Names, each a backronym: CORE (Common Official Record Environment), SITE (Schedule In The Environment), PATH
  (Predicting All The Holdups), TODAY (The One Daily Agenda, Yours), SCOPE (Structured Cost Outline of Project Elements:
  the whole WBS plus cost), PACK (Packages Assembled, Constraints Known), TRACE (Trail of Records, Approvals, Changes and
  Evidence). Xtrůd stays a name. The glossary holds each; a visitor sees the short name, the long one on hover.
- One home each: the schedule lives in PATH only; SITE draws the same activities and keeps no copy.
- Record types (RFI, NCR, permit, actions, condition reports) live in CORE: one header, filter bar, links and history,
  and a middle screen of each type's own (an RFI is a question and answer thread; a permit is a zone on the map and a
  clock; an NCR is the defect, a photo and the disposition). Any type in any view; the sheet view works like a
  spreadsheet.
- Two Lab apps to come: ROUNDS (Real Observations, Up close, Not Desk Summaries), a walkdown planner with the day's 4D,
  watch points, exclusion zones and a route kept out from under loads; PROCS (Programmable Rules Of Controlled Steps), a
  procedure's words and its runnable steps kept in step, sign-offs in TRACE (first: a concrete pour with hold points,
  and RFI processing).
- PULSE screens what it captures the way a condition report is screened (raised, screened, owned, closed), each report
  pinned to a model piece.
- Programs and projects split the portfolio when the demonstration moves to Windsor, not before.

**Alternatives.** Plain names (Schedule, Records, Cost): clear but forgettable, and the owner wants the set to read as
one product. A copy of the schedule in SITE for speed: two copies drift; SITE reads PATH's records.

**Why.** One home for each fact (one of everything), and short names a visitor can learn in a day.

## 150. The home opens on a picture of the island drawn at publish (19DEC2026)

**Decision.** The owner (19DEC2026, relayed): "the home opens on a full-screen, high-quality render of Harbour Island
(GTA-level look, instant on a phone, from the offline 4D render), with the five war room figures floating over its
bottom edge, and the panels one scroll down. Keep it short, no paragraph intro."
- The picture is drawn by the 4D page itself in a hero look (`?poster=hero`): a low sun from the west-southwest, a blue
  sky, warm light, nothing held marked, closer than 4D's own view; tools/fourd/poster.cjs saves an upright one for
  phones and a wide one (2/lab/hero-tall.webp, hero-wide.webp), its colour lifted a little.
- The home's page asks for only the one its screen's shape needs before anything else loads (app.html), and the host's
  styles lay it out: the whole screen under the bar, the head fading over its top, the five figures in a card over its
  foot. The rest of the page is unchanged below it; the wall view and print leave it out.
- The one-line intro under the name is gone.

**Alternatives.** The live 3D as the first screen: seconds on a phone before anything shows, and a phone's battery. A
photo or a stock picture: not the project. A picture made by hand: it goes stale when the model or the seed changes.

**Why.** The first thing a visitor sees is the project itself, at once, and the figures that matter are on it.

**Changed (the owner, 19DEC2026: tiles you arrange, the animation as a tile, the render gone).** "The render isn't good
enough for main page. Maybe just a nice simple animation that shows all records being the same and FMC driven schedule
tied to Bim/gis", then "The dashboard with 5 things was lame. The 1.0 dashboard that could be moved around like windows 8
was better."
- The home is a grid of tiles (12 columns on a desk, 2 on a phone), each a live figure or list that opens its app: the
  finish, what needs you today, the cost, the share done, what waiting costs, the critical path, the next three weeks,
  the line for the wall and the apps' own tiles (RFIs by age, milestones ahead, risks, safety, the crew).
- Arrange: drag a tile to move it (a long press first on a phone), drag its corner to resize it, take it off with its
  cross, Add tile, Reset, Done; on a phone a tap picks a tile for Move earlier, Move later and four sizes; in focus, the
  arrows move it and shift and the arrows resize it. The layout is the person's layouts record (the order and each
  tile's size), kept on Done. home.sp holds the tiles and the rules; dash.js only turns the hand into events.
- How it fits together (fits.js, SVG, a 15 s loop) is the first tile, the whole width, and can be taken off: records of
  every kind become one card in one store, PATH's runs spread the finish from P50 to P80, the bars raise the island,
  the tunnel and the five towers on the plan, with the dates kept at publish (2/lab/4d-kept.js). It stops off screen
  and in a hidden tab; with reduced motion it shows its last frame.
- The render's styles and its preload are gone (the pictures stay in 2/lab/); the wall view shows the person's tiles.
- The owner's animation (20DEC2026, given as a page, with the tagline "Everything is connected -- Now you can see how.")
  is the first tile, the whole width, before how it fits together: six records of different kinds share one concept,
  the constraint, and join into a cube; a building rises from it; it ends on the name and the tagline (2/host/intro.js,
  a canvas; it starts on the page as built and the live tile carries on; a tap pauses, resumes or replays; reduced
  motion shows its last frame; left off the wall).
- The tiles show in their saved order (a gap can show, as on 1.0's grid), so a move always shows. The drawing fits its
  tile's shape, its words 12 px or more on a desk or phone and 1.6vh or more on the wall; so how it fits together is at
  least 4 columns by 3 rows.

## 151. The model has three looks: stylized (the default), blueprint and detailed (19DEC2026)

**Decision.** The owner (19DEC2026), with a screenshot of a stylized construction game: "I way visuals should work.
Simplified blueprint style works too". The shared scene (`2/host/scene.js`, decision 143) draws 4D, Site's 4D and the
Lab's FMC and ghosts in one of three looks, the reader's choice, kept in this browser (`taskiap.look`) for every page
with the scene and changed without reloading: 4D's Speed has Look beside detail, shadows and wireframe. Site's Model view
is drawn by `2/host/site.js`'s own renderer and keeps its look for now.
- Stylized, the default: three bands of sunlight on a few bright flat colours by kind (glass, concrete, fill, stone,
  steel, a crane's yellow), soft dark edges on every piece, crisp shadows from a sun at least 45 degrees up, a clear sky
  and calm flat water the shallows show through. Only the textures that draw a thing's parts are kept (a band at each
  floor, a storefront, a runway's marks, solar panels), with little grain.
- Blueprint: pale lines on a deep blue ground, faint fills (a tower's bare frame darker than the ground), a grid every
  25 m and 100 m, no shadows (Speed's Shadows rests), none of the scenery's colours; what is under the water shows
  faintly through the ground.
- Detailed: the textured look of decision 143, unchanged (the same pixels as before).
- Every surface is made from what it is, in the look; a new look makes each again. A piece's states read in every
  look: a ghost and its lines, rising, a tower's frame and its glass, held with its pin, painted (on the blueprint with
  a little of the ground in it, so its lines still read), picked (on the blueprint, the page's colour made light
  enough to read), a crane. The colours are what things look like, never a status: a status colour still comes from
  the page.
- Faster than detailed (software WebGL here, 1280 by 800, 4D today): the island's first frame about 1.1 s detailed,
  0.6 s stylized, 0.5 s blueprint; a still frame with its shadows 183 ms, 106 ms, 47 ms; a moving frame about 130 ms,
  70 to 110 ms, 30 ms. No water reflection, no sky light map and fewer textures and shaders.
- 4D's pictures shown at first paint (4d-wide.webp, 4d-tall.webp) are drawn again in the stylized look by
  `tools/fourd/poster.cjs 4d`; a reader in another look sees the live view without a picture first (4D and Site's 4D).
  The hero pictures (no longer on the home) stay in the detailed look, with decision 150's low sun.
  Nothing is copied from any game: style direction only.

**Alternatives.** A post-process outline pass (a second render of the depth and normals: slower, and the edges each
piece already has are free). An inverted hull per piece (a second draw of every piece). Stylized as a filter over the
detailed look (all its cost, and the textures still fight the flat colours). A look per page (one reader setting is
simpler, and the pages show the same island).

**Why.** The owner's direction: a stylized model reads faster than a photoreal one, the pieces and machines stand out,
and it is cheaper to draw on a phone. The blueprint reads as a drawing of the work.

## 152. Voxel simulators in the Lab: a shared base, and a soil plume first (24DEC2026)

**Decision.** The owner (24DEC2026): "Add a lab. Voxel based simulators". One small shared base, `2/lab/voxel.js`, and
one simulator on it done well: a diesel spill under Harbour Island's laydown pad, its plume and what it costs to clean up
(`2/lab/plume.html`, the model in `2/lab/plume-model.js`, its tests in `2/lab/plume.test.mjs`). Listed in the Lab's
Models and simulations as Soil plume · Voxel simulator.
- The base: a grid of cells in typed arrays (5 m by 5 m by 1 m here, 21 by 42 by 28); layers by depth, each with a
  hydraulic conductivity, a porosity and a colour per look; neighbours; steady groundwater in plan (heads solved once,
  fixed heads at the edges, wells as pumping); a tracer carried by upwind advection and spread by dispersion, slowed by
  retardation, broken down at a half-life and fed by a held store; totals over a threshold; an isometric cutaway with the
  corner nearest the viewer lifted out and the cells over the threshold drawn as blocks in it; a plan and a section.
- Stable and exact by construction: ten days are split into the fewest equal steps that no cell can give away more than
  it holds, so no cell goes below zero and the answer is the same however a run is split into tens of days; what leaves
  (to the lake, to the wells, broken down) is kept in a ledger, and the spill balances to a millionth of a kilogram.
- The plume: island fill (coarse or fine) over lakebed silt, clay, glacial till and shale, from the island's own lakebed;
  the water table at the lake's level falling 0.4 % to the south seawall, 170 m from the tank. Settings: spill size,
  days (to 730), fill, and one response: nothing, a sheet-pile wall on the shore side, or recovery wells (1 to 6).
  Results: soil over 150 mg/kg (m³ and tonnes), the day soil over it reaches the seawall, fuel to the lake and the day the
  first of it gets there (fuel under the threshold moves ahead of the soil over it), truckloads, cost at stated rates, a
  short timeline and the assumptions. Illustrative and fictional: not an environmental assessment, and the spread is
  exaggerated so it shows within two years.
- Two looks, from the site's setting (`taskiap.look`, decision 151; detailed falls back to stylized): stylized flat
  colours, or pale lines on a deep blue ground; both in light and dark. Drawn only when something changes and the canvas
  is on screen; the run goes one step of the carrying at a time, lets the page breathe after 40 ms of work and draws
  every 400 ms.
- Speed (Chromium here; the phone is emulated: CPU 4 times slower, pixel ratio 3; the figures move with the machine's
  load): the default page has its results in about 0.4 s at a desk and 1.9 to 2.5 s on the emulated phone. With the
  wall, 360 days take about 0.35 s at a desk and 2.1 to 3 s on the emulated phone; 730 days 0.6 to 0.8 s and 4.6 to
  8 s. On the emulated phone a change starts with a task of about 0.2 s (the ground and its water built); while it
  runs, a frame with a redraw takes 90 to 180 ms.

**Alternatives.** A full 3D head solve (more exact under the wall's ends, many times slower, and the island's ground is
thin and level enough for flow in plan). WebGL voxels (a second renderer to keep; a canvas cutaway with only the exposed
faces is enough at this size). A random-walk particle plume (noisy, not the same each run). A library (none needed).

**Why.** A voxel block is the simplest shared shape for what happens in the ground and the air around the work: the same
grid, layers, totals and cutaway can carry dewatering, noise and heat next. A plume shows why a spill near the water is
urgent, what each response buys, and what the dig and haul cost, in one picture.

## Next candidates (01DEC2026)

- What holds work: done (decision 31).
- Late, done and overdue for each kind of record (the statuses CORE treats as closed).
