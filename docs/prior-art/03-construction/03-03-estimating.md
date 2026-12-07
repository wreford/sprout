# Chapter 3: Estimating

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

An estimate is a prediction of what work will cost, made before the work is done. It has a fixed shape in construction: take the quantities (how much concrete, how many metres of pipe), multiply each by a unit rate (dollars per cubic metre, hours per metre and a wage), add the costs that depend on time (site supervision, hired equipment), add the owner's and contractor's mark-ups, and then add an allowance for what you do not know. The last part is the hard one, and it is where a number gets dressed up as more certain than it is.

Estimating is also the oldest place in a project where somebody has to put a range on a thing and say why. That makes it the natural neighbour of the forecast in chapter 2.

## 2. Where it came from

Estimating by quantity and rate is as old as building by contract; no single inventor is named. What is documented is the way the trade writes down how sure it is.

AACE International (the Association for the Advancement of Cost Engineering, now AACE International) published its Recommended Practice 17R-97, *Cost Estimate Classification System*, and an industry addendum 18R-97 for the process industries (the numbers carry the year 1997; 17R-97 is the generic matrix with five classes, and 18R-97 supplements it for process industries, as search results of 07DEC2026 describe). The idea is that an estimate's class depends mainly on how far the project has been defined (what share of design is done), and that accuracy follows from class. Addenda exist for other industries, including building and general construction (we saw it listed as 56R-08, but a second source gave a different revision year, so check). A search on 07DEC2026 confirmed that 18R-97 sets class from the maturity of project definition, gives Class 5 a maturity of about 0 to 2 percent and an accuracy range of roughly minus 20 to minus 50 percent on the low side and plus 30 to plus 100 percent on the high side, and says explicitly that ranges overlap between classes and depend on project-specific risks. We have not read the documents themselves; AACE's practices are sold, and the copies found were not authorized.

Contingency and reserve vocabulary comes from project management practice. The Project Management Institute's body of knowledge separates a contingency reserve (for identified risks, sometimes called known unknowns) from a management reserve (for unforeseen work, held by the sponsor or the organization). We keep PMI's terms and none of its text (`docs/PMI.md`).

Cost data books are a trade of their own. RSMeans, now published by Gordian (as we recall; check), has long been a source of unit costs and city cost indexes in North America; a Canadian contractor may use it, an in-house database from past jobs, or a quotation from a supplier. Statistics Canada publishes building construction price indexes (quarterly, by city and building type), which are a public source for escalation; we cite it from memory and did not open it.

## 3. How it works

### The parts of an estimate

1. **Takeoff**: counting and measuring from drawings or a model. Done by hand from PDFs with a scale tool, by on-screen takeoff in estimating software, or directly from a building model (chapter 10).
2. **Quantity** with a unit (m3, m2, each) and a waste or overbuild factor.
3. **Unit rate**: a price per unit, built from labour (crew, hours per unit, wage rate including burden), material (with delivery and waste), equipment, and a subcontractor quote when the work is let out.
4. **Direct cost** = quantity times unit rate, summed.
5. **Indirect and time-related costs**: general conditions or general requirements (supervision, temporary offices, cranes, hoarding and winter heat), insurance and bonds (priced as a percentage or a lump sum), and the contractor's overhead and fee.
6. **Escalation**: the rise in prices between the estimate date and when the money is spent, by year and material; labour by collective agreement period.
7. **Contingency**: money for what is not yet known inside the scope.
8. **Management reserve**: money outside the estimate, held by the owner.

### A small example

A slab of 400 m3 of concrete at $310 per m3 supply and place gives $124,000. Finishing at 1,600 m2 and $7.50 per m2 gives $12,000. Formwork, rebar and curing are added as their own lines. Say direct cost is $410,000. Add site time-related costs of $2,400 a working day for 60 working days ($144,000), insurance and bond at 1.8 percent, and a fee. The estimate depends on the 60 days: if the schedule says 70, the time-related line moves by $24,000 and the estimate is wrong without anyone changing a unit rate. That dependency is the reason an estimate cannot be built without dates.

### The basis of estimate

A basis of estimate (BOE) is the written record of how the number was made: what is included and excluded, the drawings and revision used, the sources of the rates and their dates, the productivity assumed, the schedule assumed, the allowances, the escalation indices, the risk method, and the class. A reviewer who has the BOE can check; one who has only the total can only believe. AACE and PMI both treat it as a standard part of an estimate.

### Classes, in a table

| Class | Maturity of project definition (typical) | Typical purpose |
|---|---|---|
| 5 | about 0 to 2 percent | screening, concept |
| 4 | about 1 to 15 percent | study, feasibility |
| 3 | about 10 to 40 percent | budget authorization |
| 2 | about 30 to 75 percent | control, bid check |
| 1 | about 65 to 100 percent | bid or check estimate |

The accuracy ranges given in the AACE tables become narrower as class falls from 5 to 1 (Class 5: about minus 20 to minus 50 percent to plus 30 to plus 100 percent, as above; the other classes' numbers we have not re-verified and so do not reproduce). AACE itself says these are indicative, and a range should come from a risk analysis of the project at hand, not from a table.

### Contingency: two ways of getting it

- By rule: add a percentage that the organization's history suggests for that class. Simple, auditable, and blind to the project.
- By analysis: put ranges on the quantities, rates and productivity, add risk events, run a Monte Carlo (chapter 2), and read the contingency as the gap between the base estimate and a chosen confidence level (P80 is common). Cost and schedule can be run together so that a delay costs money in the same run.

### Escalation

An index (for example a construction price index for a city) is applied from the base date to each line's expected spending date. Which means the cash-flow dates matter: a line spent in year three escalates for three years.

## 4. What it got right and where it falls short

**What it got right.** Quantity times rate is auditable at the line. Classes tell a reader how much trust to place in a number before the design has been done. The BOE makes a total checkable. Cost databases and takeoff packages save a great deal of arithmetic, and a company's own history of past jobs is the best source of rates there is when it is kept.

**Where it falls short.**

- An estimate is often one number with a percentage on top. The contingency has no named sources, so nobody can say what it paid for later.
- The estimate and the schedule are built by different people at different times. The estimate assumes a duration; the schedule shows another. Time-related cost then comes from the estimate's assumption, not the schedule's.
- Risk in the estimate is often a lump added at the end, and risk in the schedule is run separately; the join between them is manual.
- Rates in a purchased database are averages for a place and time. They are a starting point, not a quote.
- The BOE is written after the number, as a document. It goes out of date at the first change.
- A class label can be mistaken for a promise. The range is a statement about project definition and method, not a guarantee.

Industry estimating software, described factually: products used in Canada and the United States include on-screen takeoff tools and estimating packages that hold cost databases, assemblies and crews, produce bid forms and track revisions. Vendors publish what each does; we have not compared them, and we do not rank them here. A pragmatic reader should note what each carries: some are tied to one set of cost data, some import from building models, some are built for subcontractors and some for general contractors. None of them, as far as their public documentation says, runs a Monte Carlo of cost and schedule together on a live schedule; some pair with separate risk tools (chapter 2). We have not tested this claim; treat it as a question to put to each vendor.

## 5. What TaskIAP took, changed or left alone

**Status first, so nobody is misled.** QUOTE (the estimating app) is a decided design, not a shipped app. Decision 74 (05DEC2026) records it. A search of `2/apps` on 07DEC2026 finds no estimating app there (the apps present include `path.sp`, `rfi.sp` and `submittals.sp`); the older `workspace/budget.js` of TaskIAP 1.0 builds a site-office budget from a design and is not QUOTE. What follows is what the decision says, labelled as design.

**Took.** The quantity times rate shape; the AACE class terms (decision 74: class terms, not AACE's text); the contingency and reserve vocabulary, split the way PMI does it and the way decision 71 has it: known contingency (allowances tied to identified risks) and unknown contingency (the reserve), with each draw on either traced item by item.

**QUOTE, the name.** The owner's choice from names the assistant offered: Quantities, Unit rates, Odds, Time, Escalation (shown on hover from the glossary).

**What decision 74 sets out.**

- *Dates.* A cost line belongs to model items and to the activities that build them. Move the schedule and the estimate moves. Escalation by year, labour rates by agreement period, time-related indirects and seasonal costs all come from the dates. Cash flow per period falls out, and SCOPE's funding releases are checked against it.
- *Risk.* QUOTE supplies uncertainty on quantities, rates and productivity; PATH supplies duration uncertainty; the risk register supplies events tied to activities. FMC runs cost and schedule together in its one Monte Carlo and gives the joint P50 and P80 and the contingency, known and unknown.
- *Audit.* Each line cites its quantity source (model item and version), rate source (quote, database or past project, with dates), productivity, crew, escalation index and assumptions. Totals by any tag (NoBS, decision 72; chapter 7). Any past estimate rebuilds exactly from the append-only records; TRACE names who changed what; a comparison of two versions explains every dollar as quantity, rate, scope or time.
- *Basis of estimate generated from the records*: scope included and excluded, the schedule version, method, sources, assumptions, exclusions, allowances, escalation, risk results, contingency, the class and accuracy range. The assistant drafts the narrative; a person signs it.
- *Contract.* QUOTE writes cost lines and rate records; it reads model items, scope tags and the schedule; FMC owns the math for time and risk.

**Decision 66** (04DEC2026) adds the rule that every cost belongs to something in the model: a cost per working day belongs to an activity (it follows the duration), a quantity cost to the elements it measures (it follows the model), a fixed cost to the project or a package. Nothing floats. The reason given is that a cost tied to the model can be explained and forecast, and a floating one can only be typed in.

**What already runs.** Time-related cost is already in 1.0's FMC. Decisions 25 and 45 say what a day of delay costs, in parts (site time-related costs; liquidated damages, optional; lost revenue, optional and off by default), each a range with a basis note. When nobody has given a figure, decision 45 works it out by a written rule: general conditions at 6, 9 and 12 percent of budget (low, likely, high) spread over the working days; 50, 65 and 80 percent for temporary facilities serving another project. The rule's numbers are the assistant's standard assumptions, shown as such. Ring 3's `cost-basis` word gives the 9 percent and 65 percent likely values and states them in its note.

**Changed.** The estimate is a view of records tied to the schedule and the model, not a document built apart from them, and the BOE is generated, not written after. This is the combination, not any one part: classes, a BOE, and integrated cost and schedule risk analysis all exist in practice, and the AACE and PMI literature describes them.

**Left alone.** We do not ship a cost database. Rates come from quotes, a company's own past jobs or a database a user supplies. We do not rank estimating products, and decision 74 does not name one. RSMeans or any other source is a data source a user may hold; that is all.

**Not decided.** How QUOTE reads a model's quantities is tied to the model work (chapter 10) and the planned IFC reader.

## 6. Exercises

1. **Explain.** In the slab example, why does lengthening the schedule from 60 to 70 working days change the estimate when no unit rate has changed? Which costs follow time and which follow quantity?
2. **Try.** Take a small renovation you know. Build a ten-line estimate with quantity, unit, rate and source. Mark each line as time-related, quantity-related or fixed. Then give each rate a low, likely and high and add up P50 and P80 by 1,000 random draws in a spreadsheet. How much of the P80 is contingency?
3. **Argue.** A client asks that an estimate state a single price with a five percent contingency because ranges frighten the board. Argue for and against giving the class and range with the number.

## 7. Sources

- AACE International, Recommended Practice 17R-97 and 18R-97, *Cost Estimate Classification System*: https://library.aacei.org/ (index only; the documents were not read; Class 5 range and the maturity concept confirmed from a search summary on 07DEC2026).
- Project Management Institute, *A Guide to the Project Management Body of Knowledge* (terms used, text not): https://www.pmi.org/
- Statistics Canada, building construction price indexes: cited from memory, not opened.
- Gordian, RSMeans data: vendor documentation not read for this chapter.
- In this repository: `docs/DECISIONS.md` (25, 45, 66, 71, 72, 74), `docs/PMI.md`, `2/sprout/batteries.sp` (`cost-basis`), `workspace/budget.js`.
