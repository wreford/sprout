# Chapter 7: Work breakdown and scope

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Before a project can be scheduled, priced or assigned, someone has to say what it is made of. The usual tool is a tree: the project at the top, then phases or areas, then deliverables, then work packages, down to pieces small enough to estimate and give to a person. That tree is the work breakdown structure (WBS). The same project is cut other ways for other purposes: by who is responsible (the organization breakdown structure, OBS), by what could go wrong (the risk breakdown structure, RBS), and by where the money is booked (the cost breakdown structure, CBS). Each is a tree. Each has its own list of nodes. On a large project the four are kept by four groups in four tools and do not quite agree.

There are also standard vocabularies that give a common cut of building work: CSI MasterFormat by trade section, UniFormat by building element, OmniClass by many tables. And there is a way of slicing work to suit the field: construction work packages, which gather what a crew needs to do a defined piece of work.

## 2. Where it came from

**The WBS** came out of United States defence program management in the 1960s. The Department of Defense's military standard MIL-STD-881, *Work Breakdown Structures for Defense Materiel Items*, has been revised several times. A search on 07DEC2026 found revision C (2011), D (2018, dated 09APR2018), E (06OCT2020) and F (13MAY2022, listed as current and superseding E; a store page still labelled E current, which looks stale). A 1968 first issue is as we remember it: one catalogue history lists an entry dated 01NOV1968, and we found no second source. A military handbook of the same number carries guidance, as we recall (unchecked). The Project Management Institute publishes the *Practice Standard for Work Breakdown Structures*, whose third edition we recall as 2019 (from memory, unchecked; not opened). Both define the WBS as a deliverable-oriented hierarchical decomposition of the work, and the PMI text adds the rule usually called the 100 percent rule: the WBS includes all the work of the project, and the children of a node add up to it. PMI's own documents are copyrighted; we use its terms and not its text (decision 73, `docs/PMI.md`).

**MasterFormat** is the specifications classification published by the Construction Specifications Institute (CSI) and Construction Specifications Canada (CSC). It began in the 1960s as a list of sixteen divisions and was expanded in its 2004 edition to fifty (from memory; check the current publisher's page). Its numbering (for instance a six-digit number such as 03 30 00 for cast-in-place concrete) is what most North American project manuals and many cost databases are organized by. It is organized by work results and trades, the way a specification is written.

**UniFormat** classifies by building element (substructure, shell, interiors, services, equipment and furnishings, and special construction and demolition) and is used in early design, when the details are unknown, to carry budgets. It is published by CSI and CSC and was standardized by ASTM (as ASTM E1557; from memory). **OmniClass** is a set of classification tables (products, elements, work results, phases and others) built on the international framework ISO 12006-2, also published by CSI and CSC. Another standard in the same family, ISO 12006-3, is the framework the buildingSMART data dictionary follows (chapter 10; the relationship was confirmed by a search summary on 07DEC2026).

**Construction work packaging.** The Construction Industry Institute (CII, at the University of Texas at Austin) did research in the 2000s and 2010s on a way of planning that starts from the work packages in the field, working backward through procurement and engineering. The Construction Owners Association of Alberta (COAA) took it up in Canada under the name advanced work packaging (AWP). The terms most used: a construction work package (CWP) is a defined, bounded, self-contained portion of construction work, usually by area and discipline; an installation work package (IWP) is a small package a crew can pick up and finish in a short time, with everything it needs; and engineering and procurement work packages (EWP, PWP) are the matching packages upstream. Our knowledge of the exact definitions and the dates is from the general literature; neither CII's nor COAA's documents were read for this chapter.

## 3. How it works

### A WBS as a tree

```
Project: Riverside office tower
  1 Substructure
    1.1 Excavation and shoring
    1.2 Foundations
  2 Superstructure
    2.1 Podium
    2.2 Tower
  3 Envelope
  ...
```

Rule of thumb: the tree divides by deliverable (things you will have), not by action; the lowest level is a work package, small enough that someone owns it, someone can estimate it, and its progress can be measured. A dictionary describes each package: scope, assumptions, responsible party, budget.

### Four trees, one project

- WBS: what is built.
- OBS: who does it (owner, general contractor, trade contractors, departments).
- RBS: categories of risk (technical, external, management).
- CBS: cost codes or accounts, often MasterFormat sections.

A responsibility matrix (who is responsible, accountable, consulted and informed for each package) is the grid at the crossing of WBS and OBS. The cost code of a work package is where WBS meets CBS. Work in these tools stays in step only while someone does the matching by hand, and the usual state of the four is almost right.

### Work packaging, in short

On a large industrial or infrastructure project, a CWP gathers all the construction in an area and discipline and breaks into IWPs. Each IWP is released to the field only when it is ready: its drawings issued, its materials on site, its permits and prerequisites met. A constraint log tracks what blocks release. The ideas are close to the Last Planner System of chapter 4, but at the scale of project planning and with an emphasis on engineering and procurement coming in the order the field needs.

## 4. What it got right and where it falls short

**What it got right.** The WBS is the mind's way of making a large job manageable, and the 100 percent rule is a strong check. A common vocabulary (MasterFormat, UniFormat, OmniClass) lets people exchange specifications and costs. UniFormat suits early cost planning, MasterFormat suits tendering and spec writing. Work packaging makes the field the unit of planning, and ties engineering and procurement to when a crew will need things.

**Where it falls short.**

- A tree forces each item into one parent. Concrete is a structure item, a trade item, a cost code, a pour in a zone, and a risk. Pick one parent and the other cuts must be built and maintained as separate lists.
- Four breakdown structures drift. A change in one is not a change in the others, unless somebody makes it.
- Totals are asked of every level, and the data is kept at every level, so numbers at a middle level can disagree with the sum of those below.
- A trade classification (MasterFormat) is not a deliverable breakdown; many project teams use it as a WBS because it is at hand, which gives a schedule by trade rather than by what is delivered.
- Standards change by edition; the tools and the cost databases lag.
- Work packaging as practised needs a lot of up-front engineering discipline, and studies from owners show it works best where that discipline exists.

## 5. What TaskIAP took, changed or left alone

**The design is decided; the app is not built.** Decision 72 (04DEC2026) records SCOPE and NoBS. We found no scope app among the apps in `2/apps` on 07DEC2026. What is running is smaller: ring 3's `bears-on` word reads a record's `wbs`, `cwp` and `pwp` fields and the packages it names to say which activities it bears on (`2/sprout/batteries.sp`); `holds-work` counts an installation work package that is Constrained as holding the work it names; and experiment 04 in `2/experiments/04-nobs-totals.sp` computes totals by tag on 1,200 synthetic cost lines and proves that, for each tag, every line falls in exactly one group and the groups add back to the whole. So the totals idea has been tested on made-up data in Sprout; the SCOPE app has not been built.

**What decision 72 says.**

- SCOPE is an app, required because huge contracts have to be traced back to requirements, authorized funding and who does what. The name is the owner's; the backronym is open.
- SCOPE owns the scope documents as records (contracts, scope statements, requirements and funding authorizations, split into clauses, every revision kept, the PDF attached as the original); the traces (requirement to clause to model item to activity to cost line to payment; authorization to release to packages; risk or issue to scope and to the contingency that paid, decision 71); and who is responsible for each clause and package along the contract chain.
- The owner's position (04DEC2026): scope and the WBS are the same kind of thing, influenced by MasterFormat and UniFormat but using neither; one tree plus tags, unless tags alone work; the owner chose tags only, and called it NoBS, no breakdown structure.
- Two rules (the assistant's) make it work: money and quantities live only on the smallest items and every total is derived; a tag used for totals takes exactly one value per item, enforced by the store, and can be required. A tag with many values only filters. Nesting lives in a tag's values (for example area: north, then podium, then level 2). Each tag has its own list of allowed values kept in SCOPE.
- A breakdown is any single-value tag shown as a tree. The WBS sent to P6 or EcoSys is whichever tag that system needs. Moving an item is changing a tag, one recorded change. A gap report lists items missing a required tag.
- The tagline, which the assistant offered and the owner agreed to: most projects run a WBS, OBS, RBS and CBS; we run NoBS. The owner's joke, and a literal design statement: the four breakdowns are single-value tags.

**Why it is a serious design and not a joke.** The weakness of four trees is that each is a separate list that is kept in step by hand. In NoBS each of the four is a tag on the same smallest records. Totals by any tag add up exactly once because a single-value tag puts every item in one group, and the store rejects an item with two values for a total tag. Moving an item is one change, recorded. A breakdown is a view. There is nothing to reconcile. This follows the whitepaper's chapter 5, One WBS, Worn Four Ways (whitepaper/index.html, `CH 5 · ONE SPINE`), which we read as already settled, and the rule in `docs/PMI.md`: the WBS, WBS dictionary, OBS, RBS and CBS are kept as views, as single-value tags on the smallest items.

**Taken, changed, left alone.**

- *Taken:* the WBS's purpose (deliverables made small enough to own and estimate) and the 100 percent rule, which a required single-value tag keeps (the gap report lists what is missing). The CWP and IWP idea of packages tied to readiness, which appears as the `cwp`, `pwp` and `wbs` fields and the `holds-work` rule.
- *Changed:* four trees become tags on one set of records; nesting is in the values of a tag, not a tree structure kept as a thing in itself.
- *Left alone:* MasterFormat, UniFormat and OmniClass as the structure of scope. We are influenced by them (the owner's words in decision 72) and do not use them as the WBS. One place where UniFormat does appear, and it should be said: Xtrůd's BIM view (`parametricIDE/bim.js`) gives each model component an IFC4 class and a UniFormat II code, read from what the part says it is, so UniFormat labels model elements there. It labels; it is not the breakdown. A project may keep MasterFormat as a tag if its contract needs it. We have not mapped any of them to a tag list, and this is not decided.
- *Not claimed:* the idea of using tags (or facets) instead of a tree is old in classification theory; library science calls it faceted classification. We claim the combination with the store's one-value rule and the traces to scope documents, not the idea.

**Honest open points.** Tags used for totals must be single-valued; a real item that sits in two places (a pour that spans two areas) must be split into two items or given a tag value that names both. We have not worked out how the assistant will propose the split. Whether sending a WBS to P6 or EcoSys works as the decision says is not tested; no connector exists for either in the repo.

## 6. Exercises

1. **Explain.** Give three different breakdowns that a single concrete pour belongs to (by trade, by area, by cost code), and say why a single tree cannot hold all three without copying.
2. **Try.** Run or read `2/experiments/04-nobs-totals.sp`. Change one line so it has two values for a tag instead of one. Which check in the proof fails, and what does that tell you about why the store must enforce a single value?
3. **Argue.** A cost controller says the cost breakdown must be a tree, because the client's accounts are a tree and auditors read trees. A colleague says a tree is a view of a tag. Which would you accept and what would you check first: that the totals agree, or that the view can be filtered the way the auditor needs?

## 7. Sources

- US Department of Defense, MIL-STD-881 (and handbook), *Work Breakdown Structures for Defense Materiel Items*: revision F (13MAY2022) listed as current by a store and a government-hosted copy at https://cade.osd.mil:443/Content/cade/files/coplan/MIL-STD-881F_Final.pdf (checked by search 07DEC2026); first issued 1968 as we recall, unconfirmed.
- Project Management Institute, *Practice Standard for Work Breakdown Structures*: not opened; terms only.
- Construction Specifications Institute and Construction Specifications Canada, MasterFormat, UniFormat, OmniClass: https://www.csiresources.org/ and https://www.csc-dcc.ca/ (home pages; the standards were not opened).
- Construction Industry Institute (University of Texas at Austin), advanced work packaging research: https://www.construction-institute.org/ ; Construction Owners Association of Alberta, advanced work packaging: https://www.coaa.ab.ca/ . Not read for this chapter.
- In this repository: `docs/DECISIONS.md` (71, 72, 73), `docs/PMI.md`, `2/experiments/04-nobs-totals.sp`, `2/sprout/batteries.sp` (`bears-on`, `holds-work`), `whitepaper/index.html` (chapter 5).
