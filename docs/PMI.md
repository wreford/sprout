# How TaskIAP uses PMI, and where it improves on it

The owner, 04DEC2026: we should document how we incorporate PMI and improve. This page does that. Its sorting of the
documents is mine (the assistant's) unless marked otherwise; the open items need the owner's word.

## The position
PMI's Body of Knowledge (PMBOK) sets practice and vocabulary, not mechanism. The whitepaper already says so: nothing
here replaces it; the engine is a data model underneath the practices PMBOK asks for. We keep PMI's practices and its
terms, so a PMP can find their way around and a client can be shown what they expect.

What we change is how its documents are kept. Most of PMI's documents are views of a handful of records, kept by hand
and drifting apart. We keep the records once (in SQLite, append-only, traced by TRACE) and generate the views. A
document a client needs is printed from the records on the day; it is never the place the truth lives.

We use PMI's terms, never its text (PMBOK is copyrighted). This list is from PMBOK 6 and 7 as remembered, not checked
against the books.

## Kept as records (they hold information nothing else has)
| PMI document | In TaskIAP |
|---|---|
| Project charter, agreements (contracts) | Documents in SCOPE, split into clauses, every revision kept (decision 72) |
| Change requests | A set of tag and flag changes plus its approval |
| Risk register, issue log, assumption log | Records, traced to scope and to the contingency they draw on (decision 71) |
| Decision log | docs/DECISIONS.md for the software; decision records in the store for projects |
| Stakeholder register | Roles, interests and what each approves; no scoring (see below) |

## Kept as views (generated from records, never kept by hand)
| PMI document | In TaskIAP |
|---|---|
| Requirements traceability matrix | SCOPE's traces, both ways (decisions 71, 72) |
| WBS, WBS dictionary, OBS, RBS, CBS | Single-value tags on the smallest items: NoBS (decision 72) |
| Responsibility matrix (RACI) | The responsible-party tag on clauses and packages |
| Scope statement, procurement statement of work | Generated from the model and the source clauses |
| Activity list, milestone list, schedule | PATH, driven by FMC |
| Basis of estimate | Fields on each cost line, citing their source |
| Cost baseline, performance measurement baseline | A query as of a date; the store keeps every version |
| Earned value (CPI, SPI) | Derived; FMC does the forecasting |
| Change log | TRACE |
| Status and performance reports | Queries, summarized by the assistant on request |
| Lessons learned register | The knowledge base from the threads (decision 70) |

## Broken
| PMI document | Instead | Status |
|---|---|---|
| Stakeholder power/interest grid | Dropped: it ranks people | Decided by the standing rule: never rank people |
| Communications management plan | PULSE access lists by role and person (decision 69) | Follows decision 69 |
| Configuration management plan | Append-only versions | Follows the store's design |
| Quality metrics | Constraints, shown satisfied or not | Proposed (mine) |
| Probability-impact matrix | Kept as a quick screen; FMC's Monte Carlo, tied to the schedule, gives the number | Proposed (mine) |
| Subsidiary management plans (scope, schedule, cost, quality, risk, procurement and the rest) | Procedures that run once approved, printed as a plan when a contract demands one | Open: the biggest break, to talk through with the owner |

## Where this improves on PMI
- One record, many views: the traceability matrix, the WBS and the RACI can't disagree, because they are one set of records.
- Several breakdowns at once, each adding up exactly once (NoBS).
- Baselines for free: any document as of any date.
- A process is a procedure that runs, not a plan that describes one.
- Risk and contingency are traced item by item to what they paid for.
- Nobody is ranked.
