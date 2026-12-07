# Chapter 2: Monte Carlo for schedules and cost

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

When a question cannot be solved with a formula, roll the dice many times and look at the pile. For a schedule, that means giving each activity a range of possible lengths, working the network out once with a random length drawn for each, writing down the finish date, and repeating a few thousand times. The pile of finish dates is the forecast: not one date but a shape, from which one reads P50 (a date the project beats half the time) and P80 (four times in five). Add a cost for each run and the same pile gives a spread of final costs, and the two together say how likely it is to finish by a date and under a budget at once.

The idea is simple. Most of the craft is in what is rolled: whether the ranges are honest, whether things that move together are made to move together, and whether the answer is fresh.

## 2. Where it came from

The method is named for work at Los Alamos in the 1940s. Nicholas Metropolis and Stanislaw Ulam published *The Monte Carlo Method* in the *Journal of the American Statistical Association* in 1949 (volume 44, number 247); Metropolis is generally credited with the name. We cite the paper from memory of the literature and did not open it for this chapter.

Applied to project networks, the key early paper is R. M. Van Slyke, *Monte Carlo Methods and the PERT Problem*, *Operations Research* 11(5), 1963, pages 839 to 860 (the volume, issue and pages were confirmed by the publisher's index entry on 07DEC2026, where it is listed as a Letter to the Editor; a Defense Technical Information Center copy is listed as an Operations Research Center report of May 1963). Van Slyke simulated PERT networks and showed that PERT's single-path arithmetic gives an optimistic answer. Later literature credits the paper with introducing simulation for stochastic project scheduling, including the idea of counting how often each activity is critical (a criticality index). MacCrimmon and Ryavec's 1964 *Operations Research* paper on PERT's assumptions is, as we remember it, another early reference (unchecked).

Commercial schedule risk tools followed once desktop computers could run thousands of iterations. Products documented by their vendors include Oracle's Primavera Risk Analysis (which grew from the Pertmaster product, as we recall; unchecked), Safran Risk, Deltek Acumen (which pairs schedule diagnostics with risk), and, for spreadsheets, Palisade's @RISK and Oracle's Crystal Ball. Each is described by its vendor as simulating schedules, cost, or both. We describe them; we do not compare them.

Practice guidance grew up beside the tools. AACE International publishes recommended practices, including ones on schedule risk modelling and on integrated cost and schedule risk analysis; the recommended practice numbers we associate with these (for instance 57R-09, described in a search result of 07DEC2026 as integrating cost and schedule risk analysis with Monte Carlo simulation of a resource-loaded CPM schedule) are partly confirmed. 41R-08 was range estimating and is now retitled Understanding Estimate Ranging; a newer practice, 123R-22, covers integrated cost and schedule risk analysis with Monte Carlo. AACE revises these, so check its catalogue for what is current before citing. The Project Management Institute publishes practice standards for scheduling and for risk. In the United Kingdom the Association for Project Management publishes a project risk analysis and management guide (the PRAM guide). We have not read any of these for this chapter.

## 3. How it works

### The loop

```
for run in 1..N:
    for each activity:  length = draw from its range
    for each risk:      fires = (draw < chance); if so add its days and cost to what it hits
    forward pass        -> finish of this run
    cost                -> cost of this run
sort the finishes; P50 is the middle one, P80 the one at 80 percent
count, for each activity, the runs in which it had no float: its criticality index
```

### Why the average of the parts is not the part of the average: the merge bias

Two activities start together and both must finish before the next job starts. Each takes 10 days or 20 days with equal chance. The expected length of each is 15. A deterministic schedule using the expected values says: 15 days to the merge.

Count the four equally likely cases: (10, 10) gives 10; (10, 20) gives 20; (20, 10) gives 20; (20, 20) gives 20. The merge happens at 10 days with chance one in four and at 20 days with chance three in four; the expected time is 17.5 days, and the chance of reaching the merge in 15 days or less is 25 percent, not 50. That is the merge bias (sometimes called the merge event bias): where paths join, the later one decides, so the project is on average later than the longest path on average. PERT, which follows only the longest expected path, misses it entirely. A schedule full of parallel work that finishes at the same few joints will be late far more often than its printed critical path suggests.

### Ranges: the three-point estimate and its curve

Most tools take a fastest, a likely and a slowest, and draw from a triangle or a beta shape. The shape matters less than where the ends are, and where the ends are is where people are least honest: slowest cases are set too kind. The field note `notes/activities-have-ranges.html` makes a related point from the crew's side: for uncertain work give the stopping point and the limit, and let the duration come from those.

### Duration uncertainty versus a risk register

Two different things get called risk.

- Duration uncertainty: this activity takes between 8 and 14 days, whatever happens. It is drawn on every run.
- A discrete risk event: a 15 percent chance that the pumps fail, costing 6 days and $40,000 if they do. It fires or does not.

A schedule risk analysis that only has the first misses the lumpy events a risk register is made of. One that only has the second treats the base durations as exact. The register is also where the double counting happens: if the slowest case already allows for a late delivery and the register lists late delivery as well, it is counted twice. The practice standards ask for both and for care about the overlap.

### Correlation

Independent draws assume that a long concrete pour tells you nothing about the long excavation next to it. On site the same storm hits every outdoor job at once, and one weak subcontractor slows several packages. Independent dice make the spread of the finish too narrow, because the bad and good draws cancel. The usual remedy is to draw correlated lengths (for example from a shared factor, or a correlation matrix on the activities' draws), or to model the common cause explicitly (a weather year drawn once per run and applied to every outdoor activity). The whitepaper lists correlation ignored as one of the three ways schedule risk analysis fails.

### The cost side, and the schedule-cost link

A cost range per line, drawn independently of the schedule, misses the main link: a delay costs money. In an integrated run the time-related costs (site supervision, hired equipment, liquidated damages if the contract has them) are multiplied by the run's own finish, so a long run is also an expensive one. Practice guides call this integrated cost and schedule risk analysis.

## 4. What it got right and where it falls short

**What it got right.** Monte Carlo replaces a point with a range, and shows the merge bias, the fat tails and the share of runs in which each job is critical. It prices a risk in days (see `notes/price-every-risk-in-days.html`: run the schedule with and without the risk and take the difference). It gives P50 and P80, which are the numbers a board or a lender can use, and a contingency that can be argued from.

**Where it falls short.**

- Garbage ranges in, confident-looking garbage out. A fixed spread (say minus 10 percent and plus 25 percent on every activity) produces a smooth, precise-looking curve that says nothing about the project.
- Run once a year, by a specialist, on a schedule that has changed since, it describes a project that no longer exists. The whitepaper calls this stale on arrival.
- Ignoring correlation makes the answer too confident.
- Logic that is wrong gives wrong criticality: a missing tie or a stale link moves every number.
- The result is a statistical model of a mental model; it is not evidence about next week.
- Some tools simulate duration only when asked, and risks and cost in a separate pass; the join between them is the user's job.

The critical path, run this way, is revealed to be unstable. The field note `notes/the-critical-path-is-a-coin-flip.html` puts it plainly: a path critical in 60 runs out of 100 needs attention every month, whatever the printout shows.

## 5. What TaskIAP took, changed or left alone

**Took.** The method, as is: draws, forward pass, sort, quantiles; per-activity criticality; risks that fire and add days and dollars; cost drawn alongside time. P10 to P90 of finish and cost are given.

**What we call it.** FMC, Full Monte Carlo. The name is the owner's, in the field note `notes/full-monte-carlo.html` (25NOV2026): every range, risk and weather assumption on show, run on every change, not at month end. The note says it gives a name to a way of forecasting (the method itself is Monte Carlo, as above); its difference is when it runs and what it runs on.

**What is ours, specifically.** These are rules, each in `docs/DECISIONS.md`:

- Decision 14: the forecast is worked out again whenever anything it rests on changes (300 ms after the last change). A first answer comes after 500 runs, refining toward a target (10,000; 4,000 on a phone) and stopping early once the P80 finish is known to a working day and the P80 cost to half a per cent. The test is `settledEnough` in `engine/fmc.js`.
- Decision 15: common random numbers by hashing. Each draw is a hash of the project's seed, the record's id, the run and what is being drawn, so the same inputs give the same result on any machine, however runs are split across workers, and editing one activity leaves every other activity's draws unchanged. Common random numbers are a known variance-reduction technique in simulation, so the idea is not ours; the use is in how a *difference* between two runs is made to mean something (decision 24, the cost of not acting).
- Weather correlation, the one correlation 1.0 models: the weather year is drawn once per run, so every outdoor activity in the run shares it (`engine/fmc.js`; decision 15). The weather history in `engine/fmc.js` is stated in the file to be illustrative, not measured: thirty years of generated daily flags for a southern Ontario site.
- Decisions 22 and 23: an open RFI, submittal or permit is a gate on the work it holds, and an item with no date is dark, never priced and never given a date.
- Decisions 24 to 26: the cost of not acting, found by re-running with an item cleared a number of days later, using the same dice, so the finish's difference is the item's alone.
- Decision 84: in 2.0's PATH, risks, open items and cost are in the runs.

**Ring 3 in Sprout.** `2/sprout/batteries.sp` has `triangular`, `pert-table`, `draws` (a seeded stream of plain arithmetic), `monte-carlo` (the finish of each run), `risk-costs`, `activity-odds`, `odds-of`, `forecast` and `forecast-said`. Decision 81 item 5 says the 2.0 dice are not 1.0's: 1.0 hashes with bit operations Sprout does not have. So `monte-carlo` takes its draws as a cell, and the parity test (`2/schedule-parity.js`) hands it 1.0's numbers and checks every run's finish matches. A faster path in WebAssembly exists for numbers-only inputs; risks are handed in as one cell of numbers for that reason (decision 84, item 3).

**Correlated draws are not built.** `docs/SPROUT-LIBRARY.md` lists correlated draws for Monte Carlo in ring 4, the specialty ring, and `2/sprout/specialty/README.md` says that ring is empty for now. The only correlation in the running code is the shared weather year. We say this because the whitepaper criticizes ignoring correlation, and a reader should not assume we model a general correlation matrix. We do not.

**Left alone.** We do not use the probability-impact matrix as the answer, but keep it as a quick screen (`docs/PMI.md`). Our risk is tied to the schedule: a risk hits the activities or cost lines it would move, and is carried into the odds (decision 65), not kept in a separate register nobody prices.

**What we did not do.** We have not benchmarked FMC against any of the products above, and we do not claim it is better. The point of difference is where the model lives (one store, with the open items in it) and when it runs.

## 6. Exercises

1. **Explain.** In the two-activity merge example, why is the chance of reaching the merge by day 15 only one in four, even though each activity has a 50 percent chance of being done by then? What would change if the two activities were perfectly correlated?
2. **Try.** Write a twenty-line program (any language, or the Sprout words `triangular` and `monte-carlo`) that simulates the merge example with 10,000 runs and prints P50 and P80. Then make the draws correlated by using one random number for both activities, and compare the two answers.
3. **Argue.** A scheduler says: our contractor's risk register has 80 risks and our duration ranges already include normal problems, so a Monte Carlo that uses both is double counting. Another says: leaving risks out makes the schedule look safer than it is. Which assumptions would you check first to decide who is right?

## 7. Sources

- Metropolis, N. and Ulam, S., *The Monte Carlo Method*, Journal of the American Statistical Association 44(247), 1949, pages 335 to 341 (checked by search 07DEC2026; not opened).
- Van Slyke, R. M., *Monte Carlo Methods and the PERT Problem*, Operations Research 11(5), 1963, 839 to 860: https://ideas.repec.org/a/inm/oropre/v11y1963i5p839-860.html ; report copy: https://apps.dtic.mil/sti/pdfs/AD0412731.pdf (the text was not read for this chapter; only the index entries; checked by search 07DEC2026).
- MacCrimmon, K. R. and Ryavec, C. A., *An Analytical Study of the PERT Assumptions*, Operations Research 12(1), 1964: from memory, not opened.
- AACE International recommended practices: the AACE library index, https://library.aacei.org/ ; 57R-09 and 123R-22 seen in search results of 07DEC2026; see text.
- Project Management Institute, *Alternatives to PERT for stochastic network analysis*: https://www.pmi.org/learning/library/program-evaluation-stochastic-network-analysis-5688
- Vendor documentation to be read as documented by each vendor (not read for this chapter): Oracle (Primavera Risk Analysis, Crystal Ball), Palisade (@RISK), Safran Software Solutions (Safran Risk), Deltek (Acumen).
- In this repository: `notes/full-monte-carlo.html`, `notes/the-critical-path-is-a-coin-flip.html`, `notes/price-every-risk-in-days.html`, `whitepaper/index.html` (chapter 2, Monte Carlo, Honestly), `engine/fmc.js`, `2/sprout/batteries.sp`, `docs/DECISIONS.md` (14, 15, 22 to 26, 65, 81, 84), `docs/SPROUT-LIBRARY.md`.
