# Part 3: Construction theory: when to do what and how much to spend

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## What this part is for

TaskIAP's core, FMC, exists to answer two questions that every project has and few can answer well: when should each thing be done, and how much money should be spent on it. The owner's aim (in `CLAUDE.md`) is that ten people, with some help from language models, should be able to run a very large project, so the data has to be very manageable and the calculations very large. This part is the theory under that aim: what the construction industry has already worked out about schedules, risk, estimating, production planning, earned value, scope, contracts, field documents, models and money, who worked it out, what it got right and where it stops.

It is written for a newcomer. A construction project manager who has not met Sprout can read it to see where our ideas sit among the ones they know. A programr who has never been on a site can read it to learn what the words mean. Each chapter has the same seven sections: the idea, where it came from, how it works, what it got right and where it falls short, what TaskIAP took or changed or left alone, three exercises, and sources.

## The twelve chapters

1. [The critical path method and PERT](03-01-critical-path-and-pert.md): the network, float, the forward and backward pass, and what 1.0's engine and Sprout's ring 3 do.
2. [Monte Carlo for schedules and cost](03-02-monte-carlo-schedules-and-cost.md): the simulation, the merge bias, risk registers against duration ranges, correlation, FMC.
3. [Estimating](03-03-estimating.md): estimate classes, the basis of estimate, contingency and reserve, escalation, QUOTE.
4. [The Last Planner System and lean construction](03-04-last-planner-and-lean.md): ready work, percent plan complete, and why a forecast that updates needs them.
5. [Location-based scheduling](03-05-location-based-scheduling.md): line of balance, flowline and takt, where the critical path method does not fit, and the specialty ring's plan.
6. [Earned value management](03-06-earned-value.md): the indices, earned schedule, and what a forecast tells you that earned value does not.
7. [Work breakdown and scope](03-07-breakdown-structures-and-scope.md): WBS and its cousins, classification systems, work packaging, SCOPE and NoBS.
8. [Contracts and project delivery in Canada and Ontario](03-08-contracts-and-delivery-in-ontario.md): the Construction Act, standard contracts, delay, and why the log matters.
9. [Documents and field processes](03-09-documents-and-field-processes.md): RFIs, submittals, minutes, daily reports, change orders, punch lists, toolbox talks, and the ball-in-court gene.
10. [Project controls and BIM](03-10-project-controls-and-bim.md): IFC, bSDD, the common data environment, 4D and 5D, clash detection, and the licence line.
11. [Forecasting software and research](03-11-forecasting-software-and-research.md): data-trained forecasts and schedule search, as the vendors and papers describe them.
12. [Cash flow, escalation and money](03-12-cash-flow-escalation-and-money.md): S-curves, holdback, present value, and what exists in the code.

Then [what the whole part teaches](03-99-summary.md), with a glossary.

## How to read the status statements

Chapter section 5 says what TaskIAP does. We were strict about three levels and you should read them that way:

- **Built and running**: something in the repository that runs, named by file. For example the schedule's core in Sprout (`2/sprout/batteries.sp`), FMC (`engine/fmc.js`), the control centre's PPC, CPI and SPI tiles (`workspace/control.js`).
- **Decided, not built**: a decision in `docs/DECISIONS.md` that has not been turned into code we could find. SCOPE (decision 72) and QUOTE (decision 74) are the main ones. We say so each time. The owner's decisions are marked as the owner's; proposals as the assistant's, as `docs/DECISIONS.md` and `docs/REVIEW-SPROUT-2.md` record them.
- **Catalogued**: a word listed in the library's catalogue (`docs/SPROUT-LIBRARY.md`) with no code yet. Ring 4, the specialty ring, is empty today, so location-based scheduling, earned value words, correlated draws, an IFC reader and clash search are all catalogued, not built.

## Rules we held ourselves to

- Nothing here is legal advice (chapter 8 says so once, where it matters), and nothing ranks or recommends a product or a company. Vendor products are described as their vendors document them, on the day they were read.
- A source we could not open is said to be unopened. Several primary sources (the 1959 papers, standards that are sold, the Ontario statute text) could not be fetched in the session that wrote this part, so statements resting on them are marked and the reader is asked to check. The list is in the summary.
- We say plainly when an idea is not ours. Critical path, Monte Carlo, estimate classes, last planner, line of balance, earned value, work packaging, IFC and holdback are other people's. What we claim is a combination and a few rules, each cited to a decision.

## A note on the whitepaper

`whitepaper/index.html` settles the theory TaskIAP is built on, and this part does not reverse anything in it. Where the whitepaper uses its own names (for example, chapter 2's constraint model), we use plain terms and refer to the chapter.
