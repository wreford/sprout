# Chapter 1: The critical path method and PERT

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A construction schedule is a set of jobs with an order between them: the walls cannot go up before the slab is poured. The critical path method (CPM) treats those jobs as a network, gives each one a length in working days, and asks one question: what is the longest chain of jobs from the start to the finish? That chain sets the earliest the whole project can end. Any job on it that slips by a day moves the finish by a day. Any job off it has float: time it can use up without moving the finish.

PERT (the program evaluation and review technique) is a sibling built for the same network but with a different problem in mind: the lengths are not known. PERT gives each job three estimates (a fastest, a most likely and a slowest) and turns them into one expected length and a spread, so a manager can say something about the odds of finishing by a date.

Both are older than most of the software that now carries them. They are the base that the next chapter ([Monte Carlo for schedules and cost](03-02-monte-carlo-schedules-and-cost.md)) tries to repair, so it pays to learn exactly what they assume.

## 2. Where it came from

CPM came out of industry in the late 1950s. James E. Kelley Jr. of Remington Rand and Morgan R. Walker of DuPont worked together from December 1956 on a way to schedule DuPont's plant construction and maintenance work with a computer (a Remington Rand UNIVAC). Their paper, *Critical-Path Planning and Scheduling*, was presented at the Eastern Joint Computer Conference in December 1959 (a reprint shows it opening on page 160 of the proceedings; one source gives 01 to 03DEC1959 in Boston, and another source's March date appears to be an error). The Project Management Institute's own library carries a personal history of the origins, which is a good place to read what the authors say about themselves (links below). The early method was deterministic: each job had one duration, and the paper also discussed the cost of speeding a job up (the time and cost trade-off, called crashing).

PERT was developed for the US Navy's Special Projects Office on the Polaris missile program, with the consulting firm Booz Allen Hamilton and the contractor Lockheed involved; by the latter half of 1958 the Navy had a network system called PERT (PMI history pages, found by search on 07DEC2026; one 2020 paper argues the two methods were less separate than the usual account says). The first published description is Malcolm, Roseboom, Clark and Fazar, *Application of a Technique for Research and Development Program Evaluation*, in *Operations Research* 7(5), 1959, pages 646 to 669 (citation checked against a publisher index entry by search on 07DEC2026; we did not open the paper). PERT used three time estimates per activity and a beta-distribution shortcut.

The two methods were soon merged in practice: most schedules today are CPM networks, and many carry three-point estimates, which is PERT's contribution. The first serious criticism of PERT's arithmetic came in 1963 from Van Slyke, who ran a simulation of PERT networks and showed that the method's answer was biased; chapter 2 takes that up.

## 3. How it works

### The network

Each job (an activity) has an id, a length and a list of jobs it waits for (its predecessors). The common link types are:

- finish to start (FS): B cannot start until A finishes; this is the usual one;
- start to start (SS): B cannot start until A has started, often with a lag;
- finish to finish (FF) and start to finish (SF): rarer, and the main source of arguments about what a schedule means.

A lag adds a gap (a lead is a negative lag). Every link may carry one. The field note `notes/lags-hide-reasons.html` says a five-day lag usually means curing, a wait on a permit or inspection, or somebody's old guess, and that the schedule does not say which.

### The forward pass and the backward pass

Take four jobs: A (3 days), B (4 days, after A), C (2 days, after A) and D (3 days, after B and C). Count days from 0.

Forward pass: each job starts at the latest finish among what it waits for.

| Job | Length | Early start | Early finish |
|---|---|---|---|
| A | 3 | 0 | 3 |
| B | 4 | 3 | 7 |
| C | 2 | 3 | 5 |
| D | 3 | 7 | 10 |

The project takes 10 days. Backward pass: start from the finish and work back; each job's late finish is the earliest late start among what waits for it.

| Job | Late finish | Late start | Total float |
|---|---|---|---|
| D | 10 | 7 | 0 |
| C | 7 | 5 | 2 |
| B | 7 | 3 | 0 |
| A | 3 | 0 | 0 |

Total float is late start minus early start. A, B and D have none: they are the critical path, A to B to D, 10 days. C has 2 days of float.

A second kind of float, free float, is how long a job can slip without delaying the early start of anything after it. Here C's free float is also 2 days. In a larger network the two differ, and a job that shares its float with a neighbour can use it only once, which is the first hint that float is a property of the network and not of the job (see `notes/float-is-never-accurate.html`).

### PERT's three estimates

For a job with fastest a, most likely m and slowest b, PERT takes the expected length as (a + 4m + b) / 6 and the standard deviation as (b - a) / 6. A job with a = 2, m = 4, b = 12 has an expected length of (2 + 16 + 12) / 6 = 5 days, and a standard deviation of 10 / 6, about 1.7 days. Note that the expected length (5) is longer than the most likely (4): the right tail pulls it. PERT then treats the project's length as the sum of the expected lengths along the critical path, and the variance as the sum of the variances along it, and reads probabilities off a normal curve.

### The assumptions, listed

CPM and PERT assume, usually without saying so:

1. The logic is complete and right: every real dependency is a link, and every link is a real dependency.
2. Resources are available when the logic says so, or resource limits have been handled elsewhere.
3. A job's length is known (CPM) or is well described by a three-point estimate (PERT).
4. Jobs do not interact except through the links (their lengths are independent).
5. There is one calendar, or a few well-defined ones.
6. For PERT: the project is as long as the one path that is longest on expected values.

The last assumption is the weak one, and the next chapter is about it.

## 4. What it got right and where it falls short

**What it got right.** CPM gave a project a computed answer where there had been a drawn one. A planner can change a length and see at once whether the finish moves. Float told people where they could afford to be late, which is the useful half of the idea. The method is simple enough to check by hand on a small network, and to teach, and it is cheap enough that the 1959 computers could run it. Nearly every scheduling product since carries it, so a CPM network is the common language between an owner, a contractor and a scheduler.

**Where it falls short.**

- One number for each job is a claim of certainty nobody believes. The finish date it produces is the date when everything goes exactly right in the way estimated.
- Parallel paths of near-equal length each carry a chance of being the longest. The deterministic path hides that the project is later than the longest path on average; see chapter 2.
- Float is a derived number, and it depends on every other number. A change anywhere moves it, and it is shared along a chain. See `notes/float-is-never-accurate.html`.
- The critical path as printed is one of many. Run the schedule with realistic ranges and different paths come out critical in different runs; `notes/the-critical-path-is-a-coin-flip.html` shows a path critical in 60 runs out of 100, and another in 34.
- The method does not know about things outside the network: an open RFI, a permit, a person on holiday. They are either put in as fake jobs or left out.
- PERT's beta shortcut, its weights of one to four to one, and its sum-along-one-path rule are conventions from 1958, not laws. The rule that the project's variance is the critical path's variance ignores every other path.

## 5. What TaskIAP took, changed or left alone

**Took.** The whole of CPM: a forward and backward pass, float, finish-to-start and start-to-start links with lags, and a working-day calendar. TaskIAP 1.0's engine does this in JavaScript. The architecture note (`docs/ARCHITECTURE.md`) lists three copies of the critical path in 1.0 (`parametricIDE/schedule.js`, `plan-core.js` and `workspace/fmc.js`) and sets the target as one, in `engine/`. FMC's compile step in `engine/fmc.js` builds the network for the runs; its links are finish to start (`after`) and start together (`with`). Finish-to-finish and start-to-finish are not in 1.0's engine.

**Took, in Sprout.** TaskIAP 2.0 writes the schedule's core in Sprout, in ring 3 of the library (`2/sprout/batteries.sp`). Decision 81 (06DEC2026) says what it does: the working calendar, the critical path and the Monte Carlo are words of that ring, and they give what 1.0's engine gives on the same network; a test runs both (`2/schedule-parity.js`). The pieces:

- `calendar` and `ontario [from, to]`: a working-day calendar, with Ontario's nine statutory holidays added by the second.
- `network [activities, calendar, today]`: turns a list of activities (id, start, days, low and high, `after`, `with`, lags by id, `done`, `held-until`) into numbers, each activity placed after those it waits for (`levels-pass` does the ordering).
- `early-starts` and `late-starts`: the forward and backward pass. The word note gives a worked case: two activities of lengths 3 and 4, linked finish to start with a lag of 2, start on days 1 and 6.
- `schedule` and `forecast` turn the numbers back into dates.

Links in ring 3 are finish to start and start to start, each with a lag, as 1.0's `after` and `with`. We left out finish-to-finish and start-to-finish on purpose, to match 1.0; whether to add them is not decided anywhere in `docs/DECISIONS.md`.

**Changed.** We did not keep PERT's arithmetic. PERT's curve exists in ring 3 (`pert-table`, a beta weighted four to one toward the likely value, worked out once as a table and read by straight line between points), but only as a way to draw a length; the project's finish is never computed by summing expected values along one path. 1.0's default curve is a triangle (`triangular`), with a fastest of 0.9 and a slowest of 1.4 times the planned length when nobody has given them (`engine/fmc.js`, `network` in the ring 3 note). The project's distribution comes from running the network many times.

A float is counted against the finish *before* the days of risks that sit on the finish itself are added; decision 84 item 4 says this is better than 1.0 in one place (1.0 counts those days as everyone's float, so its last activity seldom looked critical).

**Left alone.** The notion that a schedule's job is to say what is critical was kept, but the whitepaper treats one critical path as the thing to retire: in its words, CPM answers one question, which chain is longest if every number is exactly right. What replaces it is a criticality index, the share of runs in which each activity is critical (`activity-odds` and `odds-of` in ring 3). We do not claim the idea of a criticality index is ours; chapter 2 gives its history.

**What is ours.** The combination: the same network read three ways (dates, odds, cost of waiting), kept as records in one store, with open RFIs, submittals and permits entering the network as gates (decision 22) and never given an invented date (decision 23).

## 6. Exercises

1. **Explain.** In the example network, C has 2 days of float. Explain, in two sentences, why that does not mean C can slip 2 days if B also slips by 1 day, and name the kind of float that answers the question.
2. **Try.** Take the four-job network above and compute the PERT expected length and standard deviation for each job if every job has a fastest of 0.9 times and a slowest of 1.4 times its length and the likely value is the length. Add up along A-B-D. Then compare with the Sprout note for `network` in `2/sprout/batteries.sp`, which says these are the defaults 1.0 uses.
3. **Argue.** A site superintendent says: the printed critical path is useless, because we shift crews to whatever is red every month anyway. Argue both for and against dropping float from the weekly report, using the field note on the critical path as one of your sources.

## 7. Sources

Primary and near-primary (links surfaced by search on 07DEC2026; the full texts of the 1959 papers were not opened for this chapter, so page-level claims are not made):

- Kelley, J. E. and Walker, M. R., *Critical-Path Planning and Scheduling*, Proceedings of the Eastern Joint Computer Conference, 1959. Checked by search 07DEC2026: a reprint at https://mosaicprojects.com.au/PDF/PM-History_Critical_Path_Planning_&_Scheduling_Kelley_and_Walker_1959.pdf shows the paper starting on page 160; we did not read it, and do not give the end page.
- Project Management Institute, *The origins of CPM: a personal history*: https://www.pmi.org/learning/library/origins-cpm-personal-history-3762 (checked by search 07DEC2026: December 1956 start with DuPont and Remington Rand UNIVAC)
- Project Management Institute, *Project network models: past, present and future*: https://www.pmi.org/learning/library/project-network-models-past-present-future-5685
- Malcolm, D. G., Roseboom, J. H., Clark, C. E. and Fazar, W., *Application of a Technique for Research and Development Program Evaluation*, Operations Research 7(5), 1959, 646 to 669, DOI 10.1287/opre.7.5.646: https://ideas.repec.org/a/inm/oropre/v7y1959i5p646-669.html (checked by search 07DEC2026; not opened).
- Van Slyke, R. M., *Monte Carlo Methods and the PERT Problem*, Operations Research 11(5), 1963, pp. 839 to 860: https://ideas.repec.org/a/inm/oropre/v11y1963i5p839-860.html (checked by search 07DEC2026; the publisher lists it as a Letter to the Editor)

In this repository: `docs/ARCHITECTURE.md`, `docs/DECISIONS.md` (decisions 22, 23, 81, 84), `2/sprout/batteries.sp`, `2/schedule-parity.js`, `engine/fmc.js`, `notes/float-is-never-accurate.html`, `notes/the-critical-path-is-a-coin-flip.html`.
