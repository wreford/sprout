# Chapter 12: Cash flow, escalation and money

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A project has a budget, and it also has a cash flow, which is a different thing. The budget says how much will be spent. The cash flow says when money goes out and when it comes in, and the gap between the two is what a contractor finances and what an owner must have ready. A project can be on budget and still run out of cash in month seven, because the owner pays 28 days after a proper invoice, 10 percent of every invoice is held back until long after the work, and the subcontractors and suppliers have been paid already.

Four ideas make up the money half of project controls. The S-curve describes how spending accumulates. Holdback (called retainage in the United States) describes what is withheld and when it is released. Escalation describes how prices rise between the estimate and the day of purchase. And the time value of money (present value and internal rate of return) lets one compare a dollar now with a dollar later.

## 2. Where it came from

**The S-curve.** Cumulative cost against time for almost any project is shaped like a stretched S: slow at the start (mobilization, design, long-lead orders), fast in the middle (the bulk of the work) and slow again at the end (commissioning, deficiencies, closeout). The shape was described in the project management literature in the 1960s and 1970s (from memory; no single source is named here). It is the normal output of a resource- or cost-loaded schedule, and is often used as a baseline against which earned value (chapter 6) is plotted.

**Retainage and holdback.** Withholding part of every payment as security for completion and for those lower in the chain is old practice. In Ontario it is a statutory rule of the Construction Act (R.S.O. 1990, c. C.30): a basic holdback of 10 percent of the value of services or materials supplied under each contract and subcontract (the Act's definition of holdback, as shown in an e-Laws result on 07DEC2026, and the project's own procedure text, which cites section 22). Chapter 8 gives the release steps: substantial performance is certified and published, a lien period runs, and the holdback is paid if no lien is preserved. Law-firm summaries found on 07DEC2026 give 60 days after publication of the certificate of substantial performance under the 2018 amendments; check the Act. Other provinces and the United States have their own rules and percentages; we do not cover them.

**Escalation.** The rise of construction prices over time is tracked by price indexes. Statistics Canada publishes building construction price indexes by city and building type (from memory; not opened), and the United States and many other countries publish similar series; commercial cost databases publish their own. Estimators apply an index (or a forecast of one) from the base date of the estimate to each line's expected date of spending. Labour is often escalated by the steps in a collective agreement and not by an index.

**Time value of money.** Present value, net present value and the internal rate of return are corporate finance, in textbooks since the early twentieth century. They enter construction in the choice of what to build, the cost of financing a project, and the comparison of a lump sum now with payments later.

**Billing versus earned value.** A contractor's invoice (the amount billed to date) is not the value of the work done. Billing ahead of earned value (overbilling) holds cash for the contractor and becomes a liability if the contractor fails; billing behind (underbilling) means the contractor is financing the work. A work-in-progress schedule compares the two for each job and is a standard accounting report of contractors. A bonding company or a lender reads it.

## 3. How it works

### Building a cash flow from a schedule

1. Take each cost line and spread its cost over its activity's dates: evenly, front-loaded or by a profile that follows the activity's resources.
2. Sum by period to give cost per month, and cumulate to give the S-curve.
3. Convert cost to billings: apply the contractor's mark-up, then the billing rule (monthly, on percentage complete, on milestones).
4. Subtract the holdback from each payment and add its release at its own date.
5. Shift each payment by the payment lag: invoice date plus 28 days under Ontario's prompt payment rule (more if the contract allows and the Act does not override).
6. Compare cash in with cash out, period by period. The most negative cumulative position is the peak financing the contractor needs.

### A worked example

A job bills $200,000 a month for five months: $1,000,000. Holdback is 10 percent, so each payment is $180,000, and the holdback totals $100,000. Payment arrives about a month after the invoice (28 days plus mail time). At the end of month 5 the contractor has billed $1,000,000 but has received only the first four months' net payments: 4 times $180,000 = $720,000. Still to come are month 5's $180,000 (a month later) and the $100,000 holdback (months later still). If the contractor has paid its own costs as they were incurred, say $850,000 on a job that makes 15 percent, the position is cash in $720,000 against cost out $850,000: $130,000 out of pocket, though the job is fully billed. Of the $150,000 margin, $100,000 sits in the holdback. That is why a field note says that for many trades the holdback is most of the profit on the job (`notes/holdback-is-a-schedule-item.html`).

### Present value, NPV and IRR

The present value of an amount C received t years from now at a discount rate r is C divided by (1 + r) to the power t. The net present value (NPV) of a series of cash flows is the sum of their present values, with outflows negative. The internal rate of return (IRR) is the rate at which the NPV is zero.

Example. Pay 100 now and receive 60 at the end of year 1 and 60 at the end of year 2. At 8 percent: 60 / 1.08 = 55.56 and 60 / 1.1664 = 51.44, so the present value of the receipts is 107.00 and the NPV is 7.00. IRR is the rate at which 60 / (1 + r) + 60 / (1 + r)^2 equals 100, which is about 13.1 percent. IRR has no closed form for more than two periods and is found by search; with cash flows that change sign more than once there may be more than one answer or none, a known weakness.

### Escalation, applied

A line has a base cost of $100,000 at the estimate date of 01JAN2027, spent on 01JUL2028, with an index rising 4 percent a year. Escalated cost = 100,000 times 1.04 to the 1.5 = about $106,060. If the schedule moves that line to 01JUL2029, the same line costs about $110,310. The schedule decides the escalation.

## 4. What it got right and where it falls short

**What it got right.** The S-curve is a plain, honest picture of how money accumulates and lets an owner arrange funding. Holdback and prompt payment rules give a floor of protection to those lower in the chain. Present value and IRR make options comparable. An escalation index applied by date makes an estimate's year part of its meaning, not a footnote.

**Where it falls short.**

- An S-curve drawn by spreading each line evenly over its activity invents a smooth shape. Real spending is lumpy: a long-lead delivery is paid in one go; a deposit comes before the work.
- A cash flow built without the schedule's uncertainty is a single line. The real curve is a band, wide at the end.
- Holdback release is conditional on events (publication of a certificate, the lien period, no liens preserved) and dates that move with the schedule, but it is usually modelled as one amount on one date.
- Payment lag compounds: a late invoice, a late notice, a disputed amount.
- Escalation indices are averages for a place and a type. A project's own price changes may be quite different.
- IRR, NPV and a discount rate bring in a choice (the rate) that is a judgement, often the dominant one.
- Reports of billing against earned value depend on a percent complete that someone judges.

## 5. What TaskIAP took, changed or left alone

**Status, honestly.** There is no cash flow engine in TaskIAP today. What exists is a small set of parts, and a list of words that are planned.

**What exists.**

- *Time-related cost in the runs.* FMC costs every line in every run with that run's durations and dates (decision 66): a delay costs money in the same run. A day of delay is priced in parts with their basis (decisions 25 and 45).
- *Holdback and prompt payment calculator.* The 1.0 lab's Holdback and prompt payment experiment (`workspace/lab-ten.js`) gives the 14, 28 and 35 day clocks from an invoice date and totals the 10 percent held back on each commitment from its invoiced amount. It says it is a demonstration. Chapter 8 describes it.
- *The funding gate experiment.* `2/experiments/07-funding-gate.sp` spreads each of 150 activities' cost evenly over its months, sums the cash flow per month and to date, compares it with funding released per month and to date (200,000 a month in the first year, 300,000 after) and holds any month in which spending to date passes funding to date. It is an experiment on made-up data. It exists because decision 71 says funding releases are a scope flag plus a cash ceiling per period, and that FMC holds back unfunded scope and prices the wait.
- *Money words.* Ring 2 (`2/sprout/ext.sp`) has `dollars` (Canadian format, with a minus sign for a credit), `to-the-100` (a forecast to the nearest $100, no cents, 1.0's way) and `grouped`, and `exp`, `ln` and `raised-to`, the ingredients of compounding. Decision 84 item 7 notes that money moved to ring 2.
- *Escalation by date.* Decision 74 (QUOTE): escalation by year, labour rates by agreement period, and time-related and seasonal costs all come from the dates, so cash flow per period falls out and SCOPE's funding releases are checked against it. QUOTE is not built (chapter 3).

**What is only on paper.**

- `docs/SPROUT-LIBRARY.md` lists finance (present value, IRR) in ring 2, and escalation and cash flow in ring 3. We checked on 07DEC2026: neither ring's file defines a present value, an IRR, an escalation or a cash flow word. The catalogue is the assistant's proposal, to be settled word by word as each is built.
- The S-curve from the activities was cut in round 3 of the experiments (`docs/EXPERIMENTS-100.md`, item 35): the budget is not loaded on activities, so spreading it evenly invents the curve. This is the first of the weaknesses above, and the reason is recorded; we agree with it. The funding gate experiment spreads evenly too, on made-up data, and says so.
- Billing against earned value (a work-in-progress view) is not built. The control centre's CPI and SPI tile (chapter 6) uses demonstration figures.

**Changed.** The point of the design is that cost is tied to the model and the dates, so that cash flow can be derived from the same runs as the finish (decision 66, 74). Where a payment depends on an event (a certificate published, a lien period over), that event is a date in the schedule; the field note puts holdback on the schedule for the same reason. Combined with FMC, the intention is that the cash flow becomes a band (P50 and P80 of the cumulative position) and not a line. We have not built it.

**Left alone.** No discount rate is chosen for the user. No accounting treatment (revenue recognition, work-in-progress rules) is attempted. Taxes, financing terms, bonding and foreign exchange are out of scope.

**What is not ours.** S-curves, retainage, indexes, NPV and IRR are standard. If the ring 2 finance words are ever written, they will be Sprout versions of textbook formulas, and the notes on each will say so.

## 6. Exercises

1. **Explain.** In the five-month example, why is the contractor $130,000 out of pocket at the end of month 5 though the job is 100 percent billed? Which two items account for the gap (hint: the payment lag and the holdback)?
2. **Try.** In a spreadsheet, take the 07-funding-gate idea: ten activities with a cost and a start and finish month, spread evenly, and a funding release of your choice. Plot spending to date against funding to date. Then spread one large activity as a single payment in its first month and see what changes.
3. **Argue.** The experiment log cut an S-curve from the activities because the budget was not loaded on them. A colleague says an invented S-curve is better than none because owners need something to plan funding. Argue both sides. What would make the curve honest?

## 7. Sources

- Construction Act, R.S.O. 1990, c. C.30 (holdback and prompt payment): https://www.ontario.ca/laws/statute/90c30 (text not fetched in this session; see chapter 8).
- Statistics Canada, building construction price indexes: cited from memory; not opened.
- Standard finance: NPV and IRR are in any corporate finance text; not cited to one source.
- In this repository: `workspace/lab-ten.js`, `2/experiments/07-funding-gate.sp`, `2/sprout/ext.sp`, `docs/EXPERIMENTS-100.md` (items 2 and 35), `docs/DECISIONS.md` (25, 45, 66, 71, 74, 84), `docs/SPROUT-LIBRARY.md`, `notes/holdback-is-a-schedule-item.html`.
