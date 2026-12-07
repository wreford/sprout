# Chapter 6: Earned value management

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Money spent is not progress. If a project has spent half its budget, it may be half done, or a third done, or two thirds done; the bank balance cannot tell you. Earned value management (EVM) fixes this by measuring three quantities in the same unit, money:

- **planned value (PV)**: the budget for the work that was planned to be done by now;
- **earned value (EV)**: the budget for the work actually done by now;
- **actual cost (AC)**: what has actually been spent.

Compare EV to AC and you know whether you are getting what you pay for (cost performance). Compare EV to PV and you know whether you are getting it on time (schedule performance). From the two ratios you can project where the cost will end.

## 2. Where it came from

EVM comes from US defence contracting. The United States Department of Defense issued its Cost/Schedule Control Systems Criteria in 1967 for contractors on large programs (as the standard accounts have it; from memory). Search results of 07DEC2026 add that the criteria were set out in DoD Instruction 7000.2 and numbered 35, that they were cut to 32 guidelines in the mid-1990s as ownership passed to industry, that ANSI/EIA-748 was approved in May 1998, and that the DoD accepted it in place of the criteria in 1999 (sources differ on exact dates). The standard has been revised since: Revision D (2019) is marked historical by the ANSI store, which lists SAE EIA-748E-2026 as the most recent edition; one consultancy reports that Revision E has 27 guidelines. Check the edition a contract names. The standard names guidelines grouped into organization, planning and budgeting, accounting, analysis and management reports, and revisions. It is a standard for the management system, not a formula book: the formulas below are older than it and are common to the practice guides of PMI and others.

Earned schedule was proposed by Walt Lipke, who published the idea in March 2003 in *The Measurable News* (the journal of the College of Performance Management; checked by search 07DEC2026, though some of Lipke's later papers cite it as Summer 2003), as a response to a flaw in the schedule performance index: that it drifts toward 1.0 as a project ends, even when the project is late. Later papers by Lipke and others extended it (cited from memory; not opened).

## 3. How it works

### The standard quantities and indices

| Quantity | Meaning |
|---|---|
| BAC | budget at completion: the total budget |
| PV | planned value to date |
| EV | earned value to date |
| AC | actual cost to date |
| CV = EV - AC | cost variance |
| SV = EV - PV | schedule variance, in money |
| CPI = EV / AC | cost performance index |
| SPI = EV / PV | schedule performance index |
| EAC = BAC / CPI | estimate at completion, if the cost performance so far continues |
| TCPI = (BAC - EV) / (BAC - AC) | the cost performance needed from now to finish on budget |

### A worked example

Using the default numbers of the earned value experiment in `workspace/lab-more.js`: BAC $486,000; PV $210,000; EV $188,000; AC $204,000.

- CPI = 188 / 204 = 0.92: each dollar spent has earned 92 cents.
- SPI = 188 / 210 = 0.90: 90 percent of the planned value is done.
- EAC = 486,000 / 0.92 = about $527,000: the project is heading for $41,000 over.
- TCPI = (486 - 188) / (486 - 204) = 298 / 282 = 1.06: from here the project would need 1.06 of cost efficiency to finish on budget.

How EV is credited matters and is a source of argument: 0/100 (nothing until done), 50/50, percent complete as the manager judges it, or measured units installed. A percent complete judged by the person who also reports to the client is the weak link.

### Earned schedule

SPI in money has a quirk: if a project is finished late, EV at the end equals PV at the end (both equal BAC), so SPI is exactly 1.0 whatever happened. Earned schedule (ES) repairs this by measuring time. ES is the time at which PV equalled today's EV. Let planned value (cumulative, in thousands) be 50 after month 1, 120 after month 2, 210 after month 3, 310 after month 4, and EV at the end of month 3 be 188. EV 188 sits between months 2 (120) and 3 (210), so ES = 2 + (188 - 120) / (210 - 120) = 2.76 months. The project has earned 2.76 months of progress in 3 months of actual time: SPI(t) = ES / actual time = 0.92. A time-based variance SV(t) = ES minus actual time = minus 0.24 months. These behave sensibly near the project's end, where SPI in money does not.

## 4. What it got right and where it falls short

**What it got right.**

- It is a discipline for measuring progress in the same unit as cost, and it makes people say what done means for each piece of work.
- It gives a small set of numbers a board can follow, and trends of CPI over time are among the better early warnings known in project management (the literature reports that CPI seldom improves much after a project is a fifth or so complete; we have not checked that claim and mention it as a claim).
- It has a long track record on large programs, and a standard to audit against.
- Earned schedule gives a usable time view with almost no extra data.

**Where it falls short.**

- It looks backward. CPI and SPI describe the work done; EAC assumes the future will resemble the past by a rule (BAC over CPI, or another variant). It says nothing about the risks coming, the open RFIs, or what is held up.
- SPI and SV are about money's worth of work done, not about the critical path. A project can have SPI above 1.0 (lots of easy non-critical work done) and a late finish. Even earned schedule does not know which work is critical; it treats progress as a single curve.
- It needs a baseline, and a baseline that nobody believes any more is a known failing (see the field note `notes/baselines-rot.html`, which says to keep every forecast and rebaseline when needed). Change the baseline and the indices change meaning.
- It yields a single estimate, not a range: EAC is a number, though everyone knows it is uncertain.
- The cost of a delay (what each day costs at the end) is not in it.
- It does not say what to do. A CPI of 0.9 tells you something is wrong and nothing about where.
- Where progress is reported by percent complete, EV can be inflated early (the project looks fine until the last 10 percent takes as long as the first 90).

## 5. What TaskIAP took, changed or left alone

**Took.** The terms and the arithmetic, kept as PMI's practice and vocabulary (decision 73, `docs/PMI.md`). In `docs/PMI.md`, earned value (CPI, SPI) is listed among the things kept as views: derived, with FMC doing the forecasting.

**What exists in 1.0.**

- A CPI and SPI tile in the control centre (`workspace/control.js`, the `cpispi` metric). It reads monthly planned, earned and spent figures for the projects in view (`D.evm` in the demo data), adds them, and shows CPI = EV / AC and SPI = EV / PV with a mark of 1.00 and a warning band below it. Its status words follow decisions 29 and 38: a quiet result says no known issues and never on track; CPI and SPI at or over 1.00 are neutral, not green.
- An experiment in the lab (`workspace/lab-more.js`, `earned`, tier Useful) that computes CPI, SPI, EAC and TCPI from four entered numbers and states the formulas on the page. The defaults are the site-office project partway through.
- The demonstration disclaimer applies as everywhere in the workspace: the numbers are made up.

**What is planned.** `docs/SPROUT-LIBRARY.md` lists earned value among ring 4's specialty words. The ring is empty today (`2/sprout/specialty/README.md`) and its first example file name is `earned-value.sp`. There is no earned schedule word, and no 2.0 app computes EV. We do not know how a 2.0 EV would credit work; the natural source is progress records from PULSE (decision 19, progress from PULSE is TRACE testimony), but that is not decided.

**What FMC tells you that EVM does not.** This is the whole argument for the core of TaskIAP, so we state it carefully, as claims about method and not about any tool.

- *The odds, not a point.* EVM gives an estimate at completion; FMC gives a P50 and P80 of finish and cost, together (decisions 14, 74, 84), from ranges and risk events that EVM does not see.
- *Forward-looking constraints.* An open RFI, a late submittal or a permit not yet issued does not appear in CPI or SPI until the work it holds has failed to happen. In FMC they are gates on the activities they hold, priced in dollars per day of waiting (decisions 22 to 26).
- *The critical path.* EVM's schedule index counts value of work, not whether the work was on the path. FMC reads the network and shows the criticality of each activity.
- *Cost of time.* A day's delay cost, in parts with their basis (decisions 25, 45), is part of every run, so time and cost come out together; EVM's EAC projects cost by a ratio.
- *Recency.* EVM's indices are worked out when the baseline and the progress are updated, normally monthly. FMC is run again after every change (decision 14).

**What EVM tells you that FMC alone does not.** It is a clear, audited summary of how much work has been done for how much money, in a form a client and a standard recognize. We do not propose to drop it; its numbers are derived, from the same records.

**Left alone.** ANSI/EIA-748 certification of a management system is a compliance matter for contractors on certain government programs. TaskIAP makes no claim to meet it, and we have not studied the standard's text.

**What is not ours.** EVM and earned schedule belong to the defence and cost-engineering communities and to Lipke. We keep the indices as views of records.

## 6. Exercises

1. **Explain.** A project is complete and late by three months, and its final SPI (money) is 1.00. Explain why, and how earned schedule gives a different answer during the project.
2. **Try.** Open the earned value experiment in `workspace/lab-more.js` (or the lab page of the site) and enter BAC 1,000,000, PV 400,000, EV 300,000, AC 450,000. Compute CPI, SPI, EAC and TCPI by hand first. Is a TCPI of that size plausible to achieve?
3. **Argue.** A project executive says: we do not need a Monte Carlo, we have EVM and it has been reliable. Argue the case for and against, naming one situation (such as a long-lead delivery or a permit) where EVM gives no signal until it is too late.

## 7. Sources

- ANSI/EIA-748, *Earned Value Management Systems*, SAE International: https://webstore.ansi.org/standards/sae/saeeia748e2026 (Revision E, 2026, listed as most recent; Revision D, 2019, listed as historical; checked by search 07DEC2026; the standard's text was not read).
- Lipke, W., *Schedule is Different*, The Measurable News, March 2003: https://www.earnedschedule.com/Docs/Schedule%20is%20Different.pdf (checked by search 07DEC2026 as the address of a PDF; not opened).
- Project Management Institute, *Practice Standard for Earned Value Management*: not read; terms only.
- In this repository: `workspace/control.js`, `workspace/lab-more.js`, `workspace/data.js` (demo data), `docs/PMI.md`, `docs/DECISIONS.md` (14, 19, 22 to 26, 29, 38, 45, 73, 74, 84), `docs/SPROUT-LIBRARY.md`, `notes/baselines-rot.html`.
