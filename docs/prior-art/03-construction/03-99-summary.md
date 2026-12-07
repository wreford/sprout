# What the whole of Part 3 teaches

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## The short version

A project needs to know two things: when each piece of work will be done and how much money it will cost. The industry's tools answer each with one number, and each number is too exact. The critical path says when, if every duration is right. An estimate says how much, if every rate and quantity is right. Earned value says how the project has done, which is the past. The standard repairs (Monte Carlo, estimate classes, last planner, earned schedule) each add part of the missing honesty, but they are usually done by different people, at different times, from different files.

What the chapters add up to is an argument for one thing: keep the facts once, as records with owners and dates, and let the schedule, the estimate, the risks, the open questions and the money all read them, so that a change anywhere shows up everywhere on the same day. That is TaskIAP's position, and this part tried to show how much of it is borrowed.

## What each chapter taught, in one line

1. The critical path method computes the longest chain and the float; PERT adds three-point estimates; both assume exact, independent, complete logic.
2. Simulation replaces one finish with a distribution, and shows the merge bias, but only as well as its ranges and correlations; stale or invented ranges give confident nonsense.
3. An estimate is quantity times rate plus time-related cost plus an allowance, whose class says how defined the project was; its cost depends on its dates.
4. Work is ready or it is not; the Last Planner System makes readiness explicit and measures promises kept.
5. On repetitive or linear work, place and rhythm matter more than the longest chain, and a flowline shows what a bar chart hides.
6. Earned value measures progress in money and looks backward; earned schedule repairs its time measure; neither sees what is held up.
7. Breakdown structures are trees of one kind each; four trees drift apart; single-value tags on small items do the same job with totals that add once.
8. Contracts set when money moves and who bears delay; the Ontario Construction Act sets payment clocks and holdback; notice and records decide claims; none of this is advice.
9. The seven daily documents are processes with a ball; one word can say whose move it is across all of them.
10. A model is the source of quantities and places; IFC and the common data environment are the exchange and the discipline; several useful open libraries carry licences we do not accept for code.
11. Data-trained forecasts and schedule search exist as products and research; their published validation is thin; we do not train on other people's schedules.
12. Cash flow is not budget; holdback and payment lag decide who is out of pocket; the S-curve is only as honest as the loading behind it.

## What TaskIAP does, in three lists

**Built and running (in the repository).**

- FMC in 1.0, run again on every change, with hashed common random numbers, shared weather, open items as gates, risks and cost in the runs, and the cost of not acting (`engine/fmc.js`; decisions 14 to 26, 33, 37, 45).
- The schedule's core in Sprout, ring 3: calendar with Ontario holidays, network, forward and backward pass, triangular and PERT draws, Monte Carlo, forecast, risks, open items, cost basis, the ball-in-court gene (`2/sprout/batteries.sp`; decisions 81, 84), checked against 1.0 by `2/schedule-parity.js`.
- Control centre tiles for PPC, CPI and SPI (demonstration data); lab experiments for earned value, holdback and prompt payment, and look-ahead (`workspace/control.js`, `workspace/lab-more.js`, `workspace/lab-ten.js`).
- Apps for RFIs, submittals, minutes, daily reports, change orders, punch lists and toolbox talks in 2.0 (`2/apps`), PATH for the schedule (decision 65).
- An IFC4 writer, UniFormat II classification of model elements and a light COBie sheet in Xtrůd (`parametricIDE/bim.js`).
- A tested NoBS totals experiment on made-up data (`2/experiments/04-nobs-totals.sp`) and a funding-gate experiment (`2/experiments/07-funding-gate.sp`).

**Decided, not built.**

- SCOPE and the NoBS tags (decisions 71, 72), QUOTE (decision 74), funding releases held in FMC (decision 71), the PMI document sorting (decisions 73), connectors behind each contract (decision 68).
- Calibration of ranges by class of work from the forecast history (the whitepaper; decision 21 keeps the history; grading is a later step).

**Catalogued, ring 4 empty.**

- Location-based scheduling and line of balance, earned value, learning curves, resource levelling, correlated draws, IFC reading, clash search, concrete maturity and others; finance (present value, IRR), escalation and cash flow words in rings 2 and 3, none yet written.

## What is ours and what is not

Nearly every method in this part belongs to someone else, and the chapters name them. What we claim, narrowly:

- The combination: one store of append-only records from which the schedule, risk, cost, scope and field documents are all read, and one Monte Carlo run on every change that prices the wait.
- Specific rules, each with a decision number: open items as gates and dark when undated (22, 23), common random numbers by hashing (15), costs on items and never on people (27), no green for a summary (29, 38), scope and the breakdowns as single-value tags (72), every cost belonging to something in the model (66), AI proposes and people apply (2, 59).
- The owner's names and jokes, where they serve as design statements (FMC, PATH, SCOPE, QUOTE, NoBS).

## What we could not verify

The session that wrote this part could reach a web search but not fetch most pages. So these were not read (several were checked against search results on 07DEC2026; see CHECK-LOG.md) and are marked in each chapter: the 1959 papers of Kelley and Walker and of Malcolm and others; Metropolis and Ulam (1949); the text of AACE's recommended practices (57R-09 and 123R-22 were seen in search results); ANSI/EIA-748 (Revision E, 2026, listed as most recent by one store); MIL-STD-881 (revision F, 2022, listed as current); the PMI standards; the CCDC forms; the text of the Ontario Construction Act (secondary summaries and the project's own procedure text were used; the 60-day lien and holdback period and section numbers should be checked); ISO 16739-1, ISO 19650 and the openCDE specifications; the licences of Speckle (Apache 2.0 with possible exceptions) and OpenProject (GPL 3), seen in repository statements reported by search; any vendor documentation; the nPlan technical document beyond its search summary; anything about Hexagon, for which we found no source. Reader: check these before relying on them.

## Corrections to claims about the repository

Found while checking and not matching the notes we started from: the library catalogue lists finance words (present value, IRR) in ring 2 and escalation and cash flow in ring 3, and none is written; ring 4 is empty although the catalogue describes it in the present tense; no scope app or estimating app exists in `2/apps`; 1.0's engine links are finish to start and start together only, and ring 3 matches that; the correlated draws of the specialty ring are catalogued only, the one correlation that runs is the shared weather year; the weather history in the engine is illustrative, not measured.

## Glossary

Acronyms are expanded here, not in the chapters.

- **AACE**: AACE International, the cost-engineering association (formerly the Association for the Advancement of Cost Engineering).
- **APM**: the Association for Project Management (United Kingdom).
- **AWP**: advanced work packaging.
- **BAC, PV, EV, AC**: budget at completion, planned value, earned value, actual cost.
- **BCF**: BIM Collaboration Format.
- **BIM**: building information model, or modelling.
- **BOE**: basis of estimate.
- **CBS**: cost breakdown structure.
- **CCDC**: Canadian Construction Documents Committee.
- **CDE**: common data environment (ISO 19650).
- **CII**: Construction Industry Institute.
- **COAA**: Construction Owners Association of Alberta.
- **COBie**: Construction Operations Building information exchange.
- **CPI, SPI**: cost performance index, schedule performance index.
- **CPM**: critical path method.
- **CSC, CSI**: Construction Specifications Canada, Construction Specifications Institute.
- **CWP, IWP, EWP, PWP**: construction, installation, engineering and procurement work packages.
- **EAC, TCPI**: estimate at completion, to-complete performance index.
- **EVM**: earned value management.
- **FMC**: full Monte Carlo, TaskIAP's forecast engine.
- **IFC**: Industry Foundation Classes (ISO 16739).
- **IRR, NPV**: internal rate of return, net present value.
- **LCI**: Lean Construction Institute.
- **LOB**: line of balance.
- **LPS**: Last Planner System.
- **NoBS**: no breakdown structure (decision 72).
- **OBS, RBS, WBS**: organization, risk and work breakdown structures.
- **ODACC**: Ontario Dispute Adjudication for Construction Contracts (the designated authority named in the Act's regulations).
- **P50, P80**: the value met or beaten half, or four times in five, of the runs.
- **PATH**: Plan, Assess, Track, Hedge: TaskIAP's schedule app (decision 65).
- **PERT**: program evaluation and review technique.
- **PPC**: percent plan complete.
- **PULSE**: TaskIAP's field app.
- **QUOTE**: Quantities, Unit rates, Odds, Time, Escalation: TaskIAP's estimating app (decision 74).
- **RFI**: request for information.
- **SCOPE**: TaskIAP's scope app (decision 72; the owner's name, backronym open).
- **SRA**: schedule risk analysis.
- **TRACE**: TaskIAP's signed record of who did what and when.
- **Xtrůd**: TaskIAP's model app.
- **Ball in court**: whose move it is.
- **Float**: how long an activity can slip without moving the finish (total float) or the next activity (free float).
- **Gate**: an open item that holds the work depending on it until it clears.
- **Merge bias**: the lateness added where parallel paths join.
- **Holdback**: Ontario's term for the part of each payment withheld (10 percent).
