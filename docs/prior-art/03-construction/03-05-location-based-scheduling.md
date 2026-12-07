# Chapter 5: Location-based scheduling

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A tower has forty floors and a crew for each trade. The framers do floor 1, then floor 2, and so on; the electricians follow them, a few floors behind; then drywall, then paint. On a bar chart that is four hundred bars, each with a link to the one before and one to the trade ahead. It reads like a wall of tiles and says nothing about the thing the superintendent cares about: does each crew keep moving, or does one wait for another?

Location-based scheduling draws the same work as lines on a chart whose vertical axis is place (floor, station along a road, bay) and whose horizontal axis is time. Each trade is a sloped line. When two lines cross, one crew has caught the other and one must wait. When the lines are parallel and a sensible gap apart, the trades flow. The aim of the planner is rhythm: crews that move at about the same rate, from place to place, without stopping.

## 2. Where it came from

The line of balance (LOB) technique came from industrial production. As we remember the standard accounts, it began at the Goodyear company in the early 1940s, was developed further by the US Navy in the 1950s for programs of repeated units, and was taken into construction (the Goodyear origin is unconfirmed; a search on 07DEC2026 found Navy line-of-balance publications of 1958 and 1962, which agree with the Navy part). Lumsden, in *The Line-of-Balance Method* (Pergamon, 1968), is the usual reference for the method as taught (as we remember it; a search found no catalogue record, so treat the citation as unchecked). In road and pipeline work, a related form is called linear scheduling, and a time-and-distance chart (the flowline or time-location chart) has been drawn by hand for railways and roads for far longer than computers existed.

More recently Russell Kenley (a professor of construction at Unitec in New Zealand) and Olli Seppänen (Finnish; developer of flowline planning software) published *Location-Based Management for Construction: Planning, Scheduling and Control* (Spon Press, 2010) and wrote about location-based management as a full system, with a location breakdown structure (publisher and library catalogues, found by search on 07DEC2026, give 554 pages; book not opened). Takt time, a term from manufacturing that means the rhythm set by demand, was adapted to construction as takt planning. A well-known early construction paper is Frandson, Berghede and Tommelein, *Takt Time Planning for Construction of Exterior Cladding*, at the 21st conference of the International Group for Lean Construction, Fortaleza, Brazil, 2013, pages 527 to 536 (checked by search 07DEC2026; its abstract reports a four-day takt on a healthcare facility's cladding cutting 11 months to 5.5 months, which is the authors' own result; not opened beyond the abstract). The Lean Construction Institute's community (chapter 4) has since taken up takt planning as a way of doing pull planning with places and rhythm.

## 3. How it works

### The picture

```
 place
 floor 4 |            B.....   C..
 floor 3 |        B...C...
 floor 2 |    B...  C..
 floor 1 | B..  C..
         +----------------------------> time
```

Trade B and trade C each take about 2 units of time per floor, and C follows B with a buffer of one unit. Lines are parallel; nobody waits. If C needed 3 units a floor, its line would be steeper, and by floor 4 it would be on top of B: C would have to stop, or B would have to be slowed.

### The planning steps

1. **Break the site into locations** (zones, floors, stations) of roughly equal work. This is the location breakdown structure.
2. **List the tasks** each location needs, and the quantity of work in each (so many square metres of drywall per floor).
3. **Choose productivities and crew sizes**, so each task's duration per location is the quantity over the rate. A learning curve may be applied: the first floors are slower (see `notes/the-first-floor-is-the-slowest.html`).
4. **Choose the rhythm.** In takt planning, one takt time (a day, a week) is set for all trades, and crews are sized so each task fits it. In flowline methods the trades keep their own slopes and the planner watches for crossings.
5. **Add buffers** between trades, in time or in space, to absorb variation.
6. **Control** by measuring progress by location, so the chart shows where a crew actually is.

### Line of balance, with numbers

A program of 20 identical houses must be handed over at a rate of 2 a week. A trade whose cycle is 5 days per house needs 2.5 crews of a certain size, which rounds up to 3, to meet the rate. The LOB chart shows cumulative units against time with a target line and each trade's actual line; a line below the target is behind. The technique tells the planner how many crews each trade needs and where the bottleneck is.

## 4. What it got right and where it falls short

**What it got right.**

- It makes flow visible. A critical path calculation tells you the longest chain. A flowline tells you whether a crew has been waiting, and why.
- On repetitive work, it needs far fewer rows than a CPM network and tells you something CPM does not: the rate each trade must hold.
- It treats location as a first-class idea. Many real constraints are about space (no two trades in one room), and a network with only finish-to-start links has no vocabulary for that.
- It rewards stable crews and rhythm, which suits the lean thinking of chapter 4 and keeps the learning curve working for the project.

**Where it falls short, and where CPM falls short for linear projects.**

- On a road, pipeline or tunnel, a CPM bar chart divides the work into sections and chains them. The critical path then shows only the longest chain, while the real question is the rate at which each crew moves along the corridor. One slow crew limits all that follow, and CPM does not show the crossing until the bars are laid against a distance axis.
- Float is a poor idea on linear work. A crew with float in a bar chart may still be too slow to keep ahead of the one behind it.
- Location-based methods need regular work. Where locations differ greatly (a hospital with a mechanical room and a lobby) the method needs a lot of care and may not suit.
- Location-based plans and CPM schedules are usually separate documents, held by different people, with a translation step (and drift) between them.
- Takt in its strictest form pushes every trade to one rhythm. Where the work does not divide evenly, buffers and loose rhythms are needed, and that is a judgement.
- As with any plan, variation matters. A takt plan with no ranges is a point estimate, and a crew that is late once breaks the train.

## 5. What TaskIAP took, changed or left alone

**Status first.** There is no location-based scheduling in the code. The library's catalogue (`docs/SPROUT-LIBRARY.md`, ring 4, the specialty ring) lists location-based scheduling and line of balance as intended words, together with learning curves and resource levelling, and `2/sprout/specialty/README.md` says that ring is empty for now. The only item in this chapter that exists in the repository today is the field note on the learning curve for repeated work (`notes/the-first-floor-is-the-slowest.html`, 21MAY2026) and the whitepaper's chapter 2 passage about Liberty ships, which is about learning curves in general. The assistant proposed the catalogue; the owner accepted the ring structure (`docs/SPROUT-LIBRARY.md`); the individual specialty words are to be settled word by word as each is built.

**What the plan is.** The word is not yet specified. From the structure of the library we can say what it will rest on:

- *It will be Sprout in ring 4*, running inside ring 3's cell, so it sees the calendar, the network, `triangular` and `monte-carlo`, and nothing beside it.
- *It will read the same records as the CPM network.* Decision 72's NoBS tags give single-value tags such as area and level. A location breakdown is any single-value tag shown as a tree (`area: north`, then `podium`, then `level 2`), so the location structure would be a tag, not a new structure.
- *The result should be a network.* We would compile a location-based plan into activities and links (finish-to-start and start-to-start with lags, as ring 3 has them), so FMC can run it. We have not worked out how the rhythm and buffers become links and ranges. This is open. A start-to-start link with a lag is the standard way of saying crew C starts a location after crew B has started it; the ring 3 network supports that (`2/sprout/batteries.sp`, `network`).
- *Variation matters more here than anywhere.* A flowline with draws would show how often two trades cross, which is a question the deterministic chart cannot answer. This follows from chapter 2 and from the weather year shared by every outdoor activity in a run (decision 15).

**Took.** The idea that on repetitive work the learning curve is real, and that judging a job on its first month is a mistake (the field note above); the idea that location is a thing to say, not an after-thought.

**Changed or not yet decided.** Where a flowline view will live. 2.0's PATH app (decision 65) has Plan, Assess, Track and Hedge as its four parts; no view there is a time-location chart. We do not claim that PATH has one.

**Left alone.** We do not replace CPM with a location-based method. We think the right place for it is a way of *authoring* the network (a place by trade grid) and a way of *viewing* it (the sloped lines), and not a second engine. The architecture's rule applies: one of everything (one calendar, one critical path, one Monte Carlo; `docs/ARCHITECTURE.md`).

**What is not ours.** Line of balance, flowline, linear scheduling and takt planning are established. If the specialty ring one day has a word for them, it will be a Sprout implementation of published methods, with credit to the authors above; we claim no part of them.

**An honest limit.** We have not studied how any location-based product models its logic and so do not compare. Location-based planning tools exist from several vendors; read each vendor's documentation.

## 6. Exercises

1. **Explain.** In the picture, why do lines that cross mean trouble, and what are three ways a planner could respond (slow one, speed one, add a buffer, change the sequence)? Which of those could a CPM bar chart not show?
2. **Try.** Draw, on graph paper, a flowline for three trades on six floors, with rates of 2, 2 and 3 days per floor and a buffer of one day. Where do the lines cross? How many days must the slowest trade's crew be doubled to remove the crossing?
3. **Argue.** A road project manager says CPM is enough: the road is a chain of sections. A colleague says CPM hides the crew rates. Which risks does each choice leave, and what would you want to see in a weekly report to settle it?

## 7. Sources

- Lumsden, *The Line-of-Balance Method*, Pergamon Press, 1968: from memory; a search of 07DEC2026 found no record; unchecked (the author's first name was not checked).
- Kenley, R. and Seppänen, O., *Location-Based Management for Construction: Planning, Scheduling and Control*, Spon Press, 2010: https://www.routledge.com/Location-Based-Management-for-Construction-Planning-scheduling-and-control/Kenley-Seppanen/p/book/9780415370509 (checked by search 07DEC2026; not opened).
- Frandson, A., Berghede, K. and Tommelein, I. D., *Takt Time Planning for Construction of Exterior Cladding*, Proceedings of the 21st Annual Conference of the International Group for Lean Construction, 2013, pages 527 to 536: https://iglc.net/Papers/Details/902 (checked by search 07DEC2026; not opened beyond the abstract).
- In this repository: `docs/SPROUT-LIBRARY.md` (ring 4), `2/sprout/specialty/README.md`, `notes/the-first-floor-is-the-slowest.html`, `docs/DECISIONS.md` (15, 65, 72), `2/sprout/batteries.sp` (`network`).
