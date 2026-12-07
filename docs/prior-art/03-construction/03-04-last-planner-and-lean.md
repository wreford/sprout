# Chapter 4: The Last Planner System and lean construction

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A master schedule says what should happen in the next year. A foreman decides what will happen on Monday. Between the two sits a gap where plans become wishes: the schedule says the framing starts on the 14th, but the drawings are not issued, the lumber is not in, and the area is still full of another trade's stuff. The Last Planner System (LPS) is a way of closing that gap. It makes the people who control the work (the last planners: foremen, superintendents, trade leads) the ones who commit to what will be done, and it lets work into the next week's plan only when it is ready: nothing it needs is missing. It then measures how often the promises were kept.

Two pieces of the idea matter most for a forecast. First, readiness is a property of a job at a time, not a date on a bar. Second, a promise kept or broken is data: what share of weekly promises were kept (the percent plan complete, PPC), and why the rest were not.

## 2. Where it came from

LPS grew out of lean production thinking applied to construction. Lauri Koskela's 1992 report from Stanford's Center for Integrated Facility Engineering, *Application of the New Production Philosophy to Construction*, is the usual starting point for lean construction as an idea (Stanford's repository lists it as technical report TR072 by Lauri Koskela, September 1992; a copy elsewhere shows August 1992; not opened). Glenn Ballard and Gregory Howell developed the Last Planner System from the early 1990s onward (as we recall), and they co-founded the Lean Construction Institute (LCI) in 1997. Ballard's doctoral thesis at the University of Birmingham, *The Last Planner System of Production Control* (May 2000), is the standard full description (listed in the university's repository; not opened). The Institute and the International Group for Lean Construction (whose annual conference proceedings are free to read) carry most of the literature.

LPS is described in the literature as a production control system for the project's operations, which sits beside the project's contract and cost control. It was not invented by a software company, and it has no single copyright holder for the method. LCI offers training and its own descriptions; we have not read those for this chapter.

## 3. How it works

The common description has these layers, from far to near.

1. **Master schedule and milestones.** What must happen by when; set by the project team.
2. **Phase (pull) planning.** The trades that do a phase of work meet, with sticky notes on a wall, and plan backward from the phase's end milestone: what must be done before this, and what do you need from whom? A trade says what it needs handed off to it, and the planning is a negotiation between the people doing the hand-offs. Pulling means that work is done because the next trade needs it, not because a bar says it is that day.
3. **Make-ready (the look-ahead).** A rolling window, often about six weeks, in which the team screens each job for constraints: design information, material, equipment, permits, space, labour, the previous work. Each constraint has an owner and a date, and it is chased until released. A job whose constraints are all released is ready.
4. **Weekly work plan.** The last planners select, from ready work, what they will promise to do next week. The rule that matters: only ready work is promised.
5. **Daily huddle** and coordination.
6. **Learning.** At the week's end, percent plan complete is the number of promised tasks finished divided by the number promised. Tasks not finished get a reason category (late material, unclear drawing, a prior trade was not done, weather, labour), and the commonest reasons are worked on.

### A small example

A trade promises 10 tasks next week and completes 7: PPC is 70 percent. Of the three missed, two lacked an inspection sign-off and one was stopped by rain. That tells the team to chase the inspection booking and to stop promising outdoor work on the forecast's wet days. PPC of 100 percent is not the aim: a team promising only what it is sure of will be at 100 percent and be slow. Practitioners generally look for a trend and a sensible band.

### Ready work as a buffer

Keeping a store of ready work ahead of a crew (the field note `notes/keep-two-weeks-of-ready-work.html` suggests about two weeks, counted in crew-days for each area) makes a crew less sensitive to a late delivery. The count of ready work falls before productivity does, so it warns.

## 4. What it got right and where it falls short

**What it got right.**

- It moved planning toward the people with the information. The foreman knows the site's truth; a remote scheduler does not.
- It made readiness explicit. Most production delays on site come from work started or planned before it could be done; naming the constraint and its owner brings the cause into the open.
- It measures commitments. PPC is simple, and the reasons for variance are a record of what actually gets in the way.
- It is tool-light. It can run on a wall of sticky notes, which is part of why people actually do it.
- It treats a schedule as something re-made, not defended.

**Where it falls short.**

- The method is a social practice, and it needs people to speak up. Where a promise failing is punished, PPC becomes a lie.
- Done on paper, the constraint logs, ready lists and PPC history are scattered over walls, spreadsheets and notebooks, and cannot be joined with the master schedule or the cost.
- PPC says nothing about the *value* of a missed task. Ten small tasks done and the one on the critical path missed is 90 percent and a late project.
- It says how often promises are kept, not when the project will finish. LPS is a production control system; a forecast of the finish date and cost is a separate thing, usually the master schedule's, often stale.
- Reasons for non-completion are chosen by hand, in categories; the shape of those categories varies by firm.

## 5. What TaskIAP took, changed or left alone

**Took.** The ideas of ready work, constraints with owners and dates, a look-ahead, and the share of promises kept. They appear, sometimes by name, in several places:

- *The whitepaper*, chapter 6, calls the Last Planner a truth every site already knew (only the plan that the foreman commits to this week matters) and says PULSE is that conversation, kept and attributed, feeding the model.
- *Procedure text.* `workspace/sop-docs.js` (line 226 at this writing) carries a procedure scope that runs from the phase pull session to close-out and covers the phase pull plan, the six-week look-ahead, the constraint log and the weekly work plan.
- *PPC.* The control centre in 1.0 (`workspace/control.js`) has a PPC tile (`ppc: { label: "PPC last week" ...}`), against demo data in `workspace/data.js`, with a mark that a user can set. Its status words follow decision 29 and 38: no green for a summary; a quiet PPC says no known issues.
- *Readiness.* The whitepaper's readiness view says no known blockers, not ready (quoted in decisions 29 and 38). Decision 22 puts open items (RFIs, submittals, permits, deliveries) into FMC as gates on the work they hold. A job whose gates are all cleared is ready in the LPS sense; one with a gate is held until it clears. Ring 3's `holds-work` (the rule of procedure-07, Log every constraint) says which open records hold work, and `open-items` turns them into gates (decision 84).
- *Ready work counts.* The field note `notes/keep-two-weeks-of-ready-work.html` (26AUG2026) says to count ready work in crew-days per area. We have not found code for this count in 1.0 or 2.0; it is a practice recommended in a post, not a built feature. Say so if someone asks.

**Changed, and this is the main point.** An LPS team's constraint log and a forecast are normally separate. We join them. Under decision 22, an open item is a gate on the activities it holds, and under decision 23 an item with no date is dark: never priced, never given an invented date. FMC then re-runs on every change (decision 14), so when a constraint is released the forecast moves at once, and when a promise fails and the reason is logged, the next run sees the slower pace. So:

- the make-ready screen answers *is this job ready*;
- FMC answers *what does the next unready item cost for each day it waits* (decisions 24 to 26, the cost of not acting; see `notes/the-cost-of-not-acting.html`);
- percent plan complete and its reasons feed back as the calibration of the ranges (the whitepaper's calibration section: bias belongs to the type of work, not the person).

The point of this is that a forecast that updates needs a way to say when a thing is truly ready, and LPS's make-ready is that way. Without it, a schedule's bar says a job starts on the 14th whether or not it can.

**What we do not do.** We do not rank people or crews by PPC. The whitepaper's chapter 6, What the System Will Not Do, and decision 27 say costs and trends attach to constraints and classes of work, never to individuals. LPS in its own literature is also about learning, not blame, so this follows its spirit. We have not built the phase pull planning wall as an app; no app in `2/apps` does it at the time of writing.

**Left alone.** The practice of pull planning in a room, with people, is not something software replaces. Our part is to keep what comes out of it (the sequence, the hand-off commitments) as records and links in the network, which the schedule reads.

**What is not new.** Ready work, constraints and PPC are Ballard and Howell's and the Lean Construction Institute's. What is ours is the join: the same record that is a constraint in the make-ready log is a gate in the forecast and an item with a priced cost of waiting.

## 6. Exercises

1. **Explain.** Why does LPS promise only ready work? Give an example in which promising work that is not ready makes the weekly plan look busy and the project slower.
2. **Try.** Take ten tasks you planned for last week (a home project will do). Mark which were ready on Monday morning (everything needed was in hand), which you did, and why any were missed. Compute your PPC and the PPC of the ready subset. Then read ring 3's `holds-work` note in `2/sprout/batteries.sp` and write down which of your missing items it would count as holding work.
3. **Argue.** A project executive wants PPC reported by trade contractor and shown as a league table on the site wall. Argue for it, then argue against, using decision 27 as one of your sources. Which result would you accept, and what would you ask a trade to do differently under either?

## 7. Sources

- Ballard, G., *The Last Planner System of Production Control*, PhD thesis, University of Birmingham, 2000: https://etheses.bham.ac.uk/4789/ (checked by search 07DEC2026; not opened).
- Ballard, G. and Howell, G., *Implementing Lean Construction* (1990s papers by the two authors; exact titles and years not checked, as we remember it, not opened).
- Koskela, L., *Application of the New Production Philosophy to Construction*, CIFE Technical Report 72, Stanford, 1992: https://purl.stanford.edu/kh328xt3298 (checked by search 07DEC2026; not opened).
- Lean Construction Institute: https://www.leanconstruction.org/ (not read for this chapter).
- International Group for Lean Construction proceedings: https://iglc.net/ (not read for this chapter).
- In this repository: `whitepaper/index.html` (chapter 6, The Last Planner), `workspace/control.js`, `workspace/sop-docs.js`, `notes/keep-two-weeks-of-ready-work.html`, `notes/the-cost-of-not-acting.html`, `docs/DECISIONS.md` (14, 22 to 27, 29, 38, 84), `2/sprout/batteries.sp` (`holds-work`, `open-items`).
