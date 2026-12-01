# 100 experiments, black-hatted down to 10 (01DEC2026)

A hundred ideas for the lab, things a project team building in Ontario might find useful, revealing, odd or beautiful,
made from CORE's own records, the forecast, the Xtrůd model, SQLite or WebGPU, and none of them one of the forty already there.
Each was attacked before anything was built: **Black hat** is the strongest case against it; **Verdict** is what happened.

The cutting went in three rounds, each with a harder question:

- **Round 1, 100 to 40: does it read the records and answer something?** Cut: repeats of the forty or of an app, ideas with no record behind them, anything that ranks or watches people or trades, and safety numbers a page should not give (60 cut).
- **Round 2, 40 to 20: is the data there to make it honest?** Cut: ideas resting on inputs the demo doesn't hold (positions, crash costs, an index), ones that would be mistaken for something real, and ones better merged into another (20 cut).
- **Round 3, 20 to 10: would a site team open it twice, and is it the plainest way?** Cut: ones empty on a fresh demo, ones a product feature is about to replace, and pictures that hide or invent the answer (10 cut).

**Tally.** 60 cut in round 1, 20 in round 2, 10 in round 3; 10 kept and built in `workspace/lab-ten.js`: 2 plain, 3 useful, 3 odd, 2 beautiful. Two read SQLite, two the forecast's engine, one the Xtrůd model; every one reads the demo's records.

**WebGPU.** None survived. At the demo's size (675 records, a few dozen activities) a canvas draws each picture in well under a frame, so a shader only adds lines; the one idea with real arithmetic in it (a million forecast runs) would be a second Monte Carlo engine, which decision 42 rules out. WebGPU earns its place when the records are a hundred times bigger.

## Plain: calculators that read the records

| # | Idea | Black hat | Verdict |
|---|---|---|---|
| 1 | Excavation slopes by soil type (O. Reg. 213/91) | Reads no records, and a slope that's wrong in a lab is a hazard on site: the regulation and the competent person are the tool | Cut in round 1: No records; safety |
| 2 | Holdback and prompt payment: the Construction Act's clocks from an invoice, and 10% held on each commitment | Legal dates invite people to rely on them; contracts differ | **Kept.** With the Act named, calendar days said, and the contract and the Act said to decide |
| 3 | Working days to each milestone, without Ontario's holidays | Boring; the schedule shows the dates already | **Kept.** Boring is the Plain tier's job, and nobody counts working days in their head correctly over a Good Friday |
| 4 | Cold-weather protection for a pour (CSA A23.1 temperatures) | No records; Concrete maturity already covers curing | Cut in round 1: Repeat |
| 5 | Crane load chart reader | Only the manufacturer's chart for that crane and configuration is right; a generic one is dangerous | Cut in round 1: Safety |
| 6 | Fall-protection clearance | Same: a number a worker might trust, from a page that says it is a demonstration | Cut in round 1: Safety |
| 7 | WSIB premium estimate | Rates change every year and by class; no records to read | Cut in round 1: No records |
| 8 | Trailer propane from degree-days | lesson-09 already has the real figure; the lab's weather is illustrative, so the litres would be too | Cut in round 2: Made-up input |
| 9 | Hours and overtime under the Employment Standards Act | Collective agreements govern most construction hours; it would be wrong more often than right | Cut in round 1: Wrong more than right |
| 10 | Washrooms for a crew (O. Reg. 213/91, one for each 15) | The records already hold requirement-101; a calculator repeats it | Cut in round 2: Merged into Toilets against the crew curve, which reads the rule from the model |
| 11 | Formwork pressure on a wall | No records; the formwork engineer owns it | Cut in round 1: No records |
| 12 | Asphalt by the tonne | Aggregate by the tonne already does it with another density | Cut in round 1: Repeat |
| 13 | Paint and coverage | Not a construction-team question worth a slot | Cut in round 1: Too small |
| 14 | HST on a change order | Thirteen per cent of a number; no one needs a page for it | Cut in round 2: Merged into the till receipt |
| 15 | Escalating a unit price by a cost index | No index in the records, so it would rest on an invented one | Cut in round 1: Made-up input |

## Useful: questions the records answer

| # | Idea | Black hat | Verdict |
|---|---|---|---|
| 16 | Rentals against the work: each off-hire date against the last day of work where the unit stands | The fleet register has only five rented units on site | **Kept.** Three of the five go back a month before the work they serve ends, which nothing else in CORE shows |
| 17 | Permits that expire before their work ends | The permits app already sorts by expiry; a second list of the same dates | Cut in round 3: Repeat of a sort |
| 18 | Lessons for what is next: upcoming work searched against every lesson learned | Word matches are not lessons that apply, and twelve lessons is a small library | **Kept.** Searching the store's own full-text index (SQLite FTS5, stemmed, ranked by BM25), with a note to drop the matches that don't apply |
| 19 | Toilets against the crew curve: the model's rule run against the tower's headcount | requirement-101 already says 10 needed and 8 rented | **Kept.** Month by month it shows two more are needed for about four months, not the eighteen potential-change-01 rents them for |
| 20 | Submittals due against the work they hold | Three weeks out already lists every open item against work starting soon | Cut in round 2: Repeat |
| 21 | Requirement gap gauge: need against have | The requirements app shows both numbers; a gauge is the same number, rounder | Cut in round 2: Repeat |
| 22 | Commitments against budget by work package | The budget app does it | Cut in round 1: Repeat |
| 23 | Invoiced against schedule progress | Most commitments are invoiced at $0 in the demo, so the chart would say the job is behind on spending, which means nothing | Cut in round 3: Misleading on this data |
| 24 | RFI response time by discipline | A near-repeat of How old the RFIs are, and it slides into ranking designers | Cut in round 1: Ranks people |
| 25 | Who's busiest next week | Ranks people | Cut in round 1: Ranks people |
| 26 | Changes by reason | Nine changes: a pie of nine | Cut in round 1: Too little data |
| 27 | Inventory reorder points | The inventory app shows needed against received | Cut in round 1: Repeat |
| 28 | Deliveries by day at the gate | Trucks at the gate exists, and most delivery dates are blank | Cut in round 1: Repeat; blank data |
| 29 | Overdue actions by meeting | The action log does it | Cut in round 1: Repeat |
| 30 | Safety observations as a heat map of the site | Eight records, and a heat map of where things went wrong becomes a map of whose area it was | Cut in round 1: Too little data; blame |
| 31 | Punch items by trade | Ranks trades | Cut in round 1: Ranks trades |
| 32 | Days since the last incident | The sign rewards not reporting | Cut in round 1: Discourages reporting |
| 33 | Constraint-free work in the look-ahead (Last Planner) | PPC is in the records, and Three weeks out covers the constraints | Cut in round 2: Repeat |
| 34 | Earned schedule from the earned value | Earned value is there; with four points this is a second answer to the same question | Cut in round 1: Repeat |
| 35 | Cash flow S-curve from the activities | Budget isn't loaded on activities; spreading it evenly invents the curve | Cut in round 3: Made-up input |

## The forecast

| # | Idea | Black hat | Verdict |
|---|---|---|---|
| 36 | Critical, how often: a thousand runs of the forecast, and how often each piece of work holds the finish | The Forecast page has criticality | **Kept.** The Forecast page gives a number per activity; this sets it beside what the plan calls critical, and four disagree |
| 37 | Crane-lift windows for the next two weeks | The weather is illustrative; it would look like a real forecast of real weather | Cut in round 2: Would be mistaken for a weather forecast |
| 38 | Forecast drift: the P50 and P80 day by day | History fills only as the demo is used; a fresh one shows one point | Cut in round 3: Empty on arrival |
| 39 | Which risk moves the P80 most | The Forecast page's cost of not acting already prices each item; one more ranking of the same numbers | Cut in round 3: Repeat |
| 40 | The forecast if every RFI were answered today | What waiting costs already does it, item by item | Cut in round 2: Repeat |
| 41 | How fast the forecast converges, phone against desktop | A test, not something a project team asks | Cut in round 1: Not for a team |
| 42 | Thirty years of weather: the forecast's years as rings, with the work they stop | Illustrative weather drawn beautifully may be read as measured | **Kept.** Saying on the page that it is illustrative and made the same way every time |
| 43 | The best and worst weather year for this job | One number pair, better beside the rings | Cut in round 2: Merged into Thirty years of weather |
| 44 | Monte Carlo of the cost | The finish, two thousand ways already draws runs; the cost is the Forecast page's | Cut in round 1: Repeat |
| 45 | Crew size against the finish | A crew comes up short covers it | Cut in round 1: Repeat |
| 46 | A crash-cost curve for compressing the schedule | Needs crash costs the records don't have | Cut in round 2: Made-up input |

## The model (Xtrůd)

| # | Idea | Black hat | Verdict |
|---|---|---|---|
| 47 | The model's named numbers as sliders, rebuilt live | Xtrůd does this better; through the bridge it loads Xtrůd in a hidden frame, seconds on a phone | Cut in round 2: Repeat; slow |
| 48 | The model's code as a treemap of its parts | Pretty, and tells a site team nothing | Cut in round 1: No question answered |
| 49 | The model's requirement flags over time | One point in time in the demo | Cut in round 1: Empty on arrival |
| 50 | Carbon, settling: the embodied carbon of every component, grain by grain | A bar chart that moves | **Kept.** It is a bar chart that moves, and the one in the lab with carbon in it; the pad is 31%, which reads at a glance |
| 51 | Quantities from the model against the estimate | Xtrůd's estimate does it | Cut in round 1: Repeat |
| 52 | A maintenance calendar from each component's service | The service field is prose (‘weekly walk’), not dates; it would parse sentences | Cut in round 2: Data is prose |
| 53 | Where each component goes at the end, as a map | Twelve short strings | Cut in round 2: Merged into the carbon note |
| 54 | Trailer clearance from the overhead line | Xtrůd's requirements already check it; a 2D copy could disagree with the model | Cut in round 1: Two answers |
| 55 | The delivery truck's turning circle (lesson-12) | The demo doesn't hold the lot's geometry | Cut in round 1: No data |
| 56 | The model's parts, exploded | Xtrůd draws it | Cut in round 1: Repeat |
| 57 | The tower's shadow on the compound by month | Sun and shadow does it | Cut in round 1: Repeat |

## SQLite

| # | Idea | Black hat | Verdict |
|---|---|---|---|
| 58 | Search every word, with full-text search | Search came to CORE itself while this list was being cut: the store now keeps a full-text index; a lab copy would be a second one | Cut in round 3: Repeat; Lessons for what is next uses the store's index for a question the search box does not ask |
| 59 | The change log as a heartbeat | In a fresh demo the log is one burst of seeding writes; nothing to watch | Cut in round 3: Empty on arrival |
| 60 | An undo history explorer | Undo exists, and the log is raw JSON | Cut in round 1: Repeat |
| 61 | Records by kind, as a pivot made in SQL | The SQL app's examples do it | Cut in round 1: Repeat |
| 62 | Database size and row counts | A diagnostic, not a team's question | Cut in round 1: Not for a team |
| 63 | Time travel: the records as they were on a day | The log starts when this browser started; the past is a few minutes long. It belongs in the product, with sync | Cut in round 2: Belongs in the product |
| 64 | Near-duplicate records by their words | The demo has no duplicates; it would find none or false ones | Cut in round 2: Nothing to find |
| 65 | Links that point nowhere | A check, not an experiment: it belongs in the tests | Cut in round 1: A test |
| 66 | A Gantt drawn from SQL | The schedule draws one | Cut in round 1: Repeat |

## WebGPU

| # | Idea | Black hat | Verdict |
|---|---|---|---|
| 67 | A million forecast runs on the GPU | The forecast settles within a working day at 10,000 runs; a million answers a question nobody asked, with a second Monte Carlo engine (decision 42: one of each) | Cut in round 1: Duplicate engine |
| 68 | Every record as a particle, a hundred thousand of them | The demo has 675 records; setting up the GPU costs more than a canvas spends drawing them | Cut in round 1: Wrong scale |
| 69 | Noise as a field across the site | Noise at the neighbour's exists, and no record places the machines | Cut in round 1: Repeat; no data |
| 70 | Rain on the pad, on the GPU | Rain on the pad exists and runs fine | Cut in round 1: Repeat |
| 71 | Crew density as a heat map over the compound | No record says where anyone stands | Cut in round 2: No data |
| 72 | Daylight inside a trailer, ray traced | No window geometry outside Xtrůd: beautiful and wrong | Cut in round 1: No data |
| 73 | Delivery paths found on the GPU | No site map in the records | Cut in round 1: No data |
| 74 | The constellation at a hundred times the records | There aren't a hundred times the records: a benchmark, not an experiment | Cut in round 1: Not for a team |
| 75 | Wind around the tower, as a fluid | An unvalidated flow picture invites decisions it cannot support | Cut in round 1: Misleading |
| 76 | Snow drifting on trailer roofs | Same, and the structural engineer owns snow load | Cut in round 1: Misleading |

## Odd

| # | Idea | Black hat | Verdict |
|---|---|---|---|
| 77 | The long way round: the shortest chain of links between any two records, starting with the two furthest apart | A puzzle, not a tool | **Kept.** Thirteen links from a box of cylinder chains to a stair kit says how far a question travels, which is the point of linking |
| 78 | The job as a till receipt | A gimmick; the budget app has the numbers | **Kept.** It reads in ten seconds on a phone and must reconcile to the records; HST shown, the budget compared before tax |
| 79 | The project as a newspaper front page | Writing headlines from records is the assistant's work, and the assistant only proposes | Cut in round 2: Belongs to the assistant |
| 80 | The records read aloud | A novelty, and the music one already makes sound | Cut in round 1: Novelty |
| 81 | The schedule as a knitting pattern | Cute; no question answered | Cut in round 1: Novelty |
| 82 | The budget as a pizza | A pie chart | Cut in round 1: Novelty |
| 83 | The work breakdown as a family tree | The WBS view does it | Cut in round 1: Repeat |
| 84 | A day on site as a comic strip | Needs drawing nobody will check | Cut in round 1: Novelty |
| 85 | The mood of the project's notes | Scoring the tone of people's writing turns into judging the people | Cut in round 1: Judges people |
| 86 | Who talks to whom, from the interactions | Few interactions, and it measures people | Cut in round 1: Measures people |
| 87 | The project's age in dog years | No | Cut in round 1: No |
| 88 | The schedule as a crossword of record ids | Nobody will finish it | Cut in round 1: Novelty |
| 89 | The project as a playlist | The schedule, played already makes music | Cut in round 1: Repeat |
| 90 | The finish as a betting slip | A gambling frame for the forecast; P80 says it plainer | Cut in round 2: Wrong frame |
| 91 | Records by the hour they were written | It watches people's hours | Cut in round 1: Watches people |
| 92 | An escape room: find the record that holds the job | Fun once | Cut in round 1: Fun once |

## Beautiful

| # | Idea | Black hat | Verdict |
|---|---|---|---|
| 93 | The crews as a tide chart | People, flowing and the crew histogram exist | Cut in round 1: Repeat |
| 94 | The compound as a woodcut | A style, with the records not showing through | Cut in round 1: No records showing |
| 95 | The schedule on a wheel of seasons | The weather rings do it with the weather that matters | Cut in round 2: Merged into Thirty years of weather |
| 96 | Commitments falling as coins | One falling-grain picture is enough | Cut in round 2: Merged with Carbon, settling |
| 97 | The forecast's finishes as an aurora | The finish, two thousand ways says it plainly; an aurora hides the P80 | Cut in round 3: Hides the answer |
| 98 | Risks spreading through the links like ink | Links aren't causes: it would draw a contagion that isn't there | Cut in round 3: Draws something false |
| 99 | The portfolio as a garden, each project a plant | The portfolio as a city does it | Cut in round 1: Repeat |
| 100 | Milestones as a night sky | A milestone list with stars; Working days to each milestone says it better | Cut in round 3: Plainer version kept |

## The ten, as built

| Tier | Experiment | What it reads |
|---|---|---|
| Plain | Holdback and prompt payment | commitments (invoiced) |
| Plain | Working days to each milestone | milestones, Ontario's holidays |
| Useful | Rentals against the work | fleet, the schedule |
| Useful | Lessons for what's next | activities, lessons, through SQLite FTS5 |
| Useful | Toilets against the crew curve | the compound model's text, headcount, changes |
| Odd | Critical, how often | the forecast's engine (FMC), a thousand runs |
| Odd | The long way round | every record and link in view |
| Odd | The job as a till receipt | commitments, changes, budget |
| Beautiful | Thirty years of weather | the forecast's weather years, activities' weather tags |
| Beautiful | Carbon, settling | components (embodied carbon) |
