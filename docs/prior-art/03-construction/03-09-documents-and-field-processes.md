# Chapter 9: Documents and field processes

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A construction project runs on a small set of recurring documents, each of which is really a process: a question is asked, a person has to answer, and the answer changes something. Seven of them cover most of the daily traffic: the request for information (RFI), the submittal, the meeting minutes, the daily report, the change order, the punch list and the toolbox talk. Each has the same bones. Something is raised by one party. Somebody else has to act. A date is attached. When the action is done the item closes, and the record of how long it took is the useful by-product.

The question that cuts across all seven is: whose move is it? The old name for the answer, from the courts, is the ball. Whoever has the ball in court is the person the project is waiting on.

## 2. Where it came from

None of these documents has an inventor. Each grew out of the drawing-and-specification system of design-bid-build contracts, and each is described, with its names and steps, in the standard forms (for Canada the CCDC documents of chapter 8; for the United States the AIA documents) and in the specification's own front-end sections. What changed over the past thirty years is where they live. From the 1990s, project web portals replaced the shared drawer and the courier; from the 2000s, cloud platforms added forms, workflows and mobile apps.

Products that carry these processes today, as their vendors document them (we did not read any vendor's documentation for this chapter; the descriptions are from general knowledge, and each is to be checked against its vendor on the day you read it):

- **Procore**: a construction management platform with modules for RFIs, submittals, meetings, daily logs, change management, punch lists and others. A company founded in the United States in 2002, as we remember it (a search of 07DEC2026 did not confirm the year).
- **Autodesk Construction Cloud**: Autodesk's platform, which includes Autodesk Build and related products. PlanGrid, a field drawings product, was acquired by Autodesk in 2018 (Autodesk's press release says the purchase closed on 19DEC2018; checked by search 07DEC2026) and its functions were folded into the Autodesk platform.
- **Oracle Aconex**: a project collaboration and document-management product with roots in Australia, now part of Oracle's construction products.
- **Trimble**: a construction technology company whose products span field, model and project management software.
- **Fieldwire**: a field task and drawings application, owned by Hilti (the product is listed as Fieldwire by Hilti; the year 2021 is as we recall, unconfirmed).
- **OpenProject**: an open-source project management application. Its repository states it is licensed under the GNU General Public License version 3 (checked by search 07DEC2026: https://github.com/opf/openproject), so we may exchange files with it but must not port its code; its community and enterprise editions share a codebase, with enterprise features enabled by a key.
- Others exist: Bluebeam, Buildertrend and many regional products. We list products to say what carries these processes, not to rank them.

Where a document is carried by a platform, it is stored in that vendor's database, in a form the vendor documents. Exchange between platforms is by export, by a published API (many offer one, and each is documented by its vendor), or by the openCDE and BCF standards in chapter 10.

## 3. How it works

Each process below is described by what it is, who has the next move, and what closes it. We have not found a public figure for the typical cycle time of any of them that we could verify, so we give none. Practitioners often report numbers, and some trade bodies have published surveys; we leave those to the reader to find and to treat with care.

### RFI

*What.* A question from the contractor (or a subcontractor through the contractor) to the design team about something the drawings or specification do not settle. *Next move.* The contractor sends it; the consultant, who is the designer of record, answers; the answer may need the owner. *Ball.* The party it is addressed to, until it is answered; then the asker, to confirm that the answer solves it or has a cost or schedule effect. *Closes* when the answer is accepted. An answer that changes cost or time starts a change process.

### Submittal

*What.* A contractor's package (shop drawings, product data, samples, mock-ups) for the consultant to review against the design intent before something is bought or built. *Next move.* Subcontractor to contractor to reviewer, and back. *Ball.* In turn: subcontractor, contractor's review, designer, and again. A reviewer typically returns one of a few results (approved, approved as noted, revise and resubmit, rejected). A resubmittal is the next revision of the same submittal. *Closes* when approved. Long-lead items make submittals a schedule item, since fabrication cannot start before approval.

### Minutes

*What.* A record of a meeting: who attended, what was decided and what actions were assigned, each to a person with a date. *Next move.* An action belongs to its owner, and its due date is the next meeting's first question. *Ball.* The person who owns each action. *Closes* when the action is done. The minutes are weak evidence unless each action is followed.

### Daily report

*What.* One day on site: the weather, the crews and their numbers by trade, the work done, delays and their causes, visitors, safety events. *Next move.* The superintendent writes it; the project manager reads it. *Ball.* None at first; it becomes a record. It is the main primary source for a claim about what happened on a given day (chapter 8).

### Change order

*What.* A written change to scope, price or time. A potential change starts as an observation: an owner request, a design change, a site condition, an RFI answer that adds work. It is priced, reviewed, and approved or rejected; if approved it becomes a change to the contract. *Next move.* The contractor prices; the consultant reviews; the owner approves. *Ball.* Whoever the price or the approval is waiting on. *Closes* when signed. Time is as important as cost: days added.

### Punch list

*What.* A list of defects and unfinished items near completion: what and where, which trade, by when. *Next move.* The trade does the item and marks it done; the inspector checks it. *Ball.* The trade, until done; then the inspector. *Closes* when the inspector accepts. Its length and age at substantial completion feed the timing of holdback release (chapter 8).

### Toolbox talk

*What.* A short safety talk, held on site before work, on one topic. *Next move.* The supervisor gives it; the workers sign to say they attended. *Ball.* None after the signing. Its value is the record that the topic was discussed and who was there.

### A cycle time as a number

For any of these, the clock starts when the item is raised and stops when the next move is made. The sum of the times each person held the ball is the cycle time. A useful figure is the share of the cycle in each pair of hands. We do not publish typical numbers.

## 4. What it got right and where it falls short

**What it got right.** Writing questions down, dating them, and naming the person who answers cut a very large number of misunderstandings. Every one of the seven is a form that both sides understand. Platforms that carry them have made the forms searchable, put them on phones and drawings, and given each a status. A standard process lets a new person find their way around. Vendors' dashboards show counts of open and overdue items, which is a useful first look.

**Where it falls short.**

- Each process lives in its own module, with its own statuses, and its own list. A late submittal, an open RFI, a permit not issued and a delivery slipped each hold up the same activity, and no module sees the others. The question of what is holding this activity cannot be answered from one list.
- The status field is chosen by hand. An RFI sits Open when the answer has been given by phone.
- The open count is reported without the effect: 40 open RFIs says nothing about which one holds the critical path.
- A schedule rarely carries the dates of these items. The date a submittal is due is a milestone in the document log and not in the schedule.
- When a project changes platform, the history is exported as files and its structure is lost.
- Daily reports and minutes are free text, and cannot be queried for who was holding what.

## 5. What TaskIAP took, changed or left alone

**What exists.** In 2.0, each of the seven has an app in `2/apps`: `rfi.sp`, `submittals.sp`, `minutes.sp`, `daily.sp`, `change-orders.sp`, `punch.sp` and `toolbox-talks.sp`. Their own headers say they are CORE's own records (one store, decision 80): the same records the 1.0 apps in `workspace/` keep. The 1.0 apps were built through the revision rounds in `docs/rounds/` (RFI revisions 1 to 3, minutes, punch list, submittals, daily site report, change orders). The change-orders app, for instance, says a change starts as a potential change in draft with its cause (an owner request, a design change, a site condition or an RFI, linked by its number), is priced in dollars and in days added to the schedule, and goes through approval. Several of the header texts say who has the ball. All of it is demonstration data (the workspace's demonstration disclaimer applies).

**The ball-in-court gene.** The owner's rule (06DEC2026) for ring 3, written in its note on genes: a gene is a composable behaviour, not a classification: a plain cell of words that read the fields they need. A record with those fields answers the word, whatever kind it is. `ball-in-court` (`2/sprout/batteries.sp`) says who has to act next, from the fields the record has. For an RFI it reads who it is with (`court`) and to whom it is addressed; for others it reads status and as needed the trade, the reviewer or the owner of an action item. Its note gives four records and the four answers, in order: an RFI with court Designer, to Rui Costa gives Rui Costa; a punch item Open, trade Carpentry gives Carpentry; a submittal Under review with no reviewer gives the reviewer; an action item Open, owner Marc Tremblay gives Marc Tremblay. The same word works on all of them, because it asks the record what fields it has. The sibling words `is-late`, `dated`, `ranked`, `held`, and the shape of records in `2/sprout/batteries.sp`, follow the same approach. The effect is that the RFI, submittal, punch item and action share one answer to whose move it is, and a screen that asks it for all open items (a TODAY app, decision 89, shows one thing that needs you at a time) does not need to know each kind. The proposal behind it (`docs/PROPOSAL-NUMBERED-FIELDS.md` lists three separate `ball` words as repetition it would remove) is the assistant's, and the owner's rule is that genes are behaviours, not classes.

**Joined to the forecast.** Decision 22 makes each open item a gate in FMC on the work it holds; decision 84's `open-items` takes them from the records by the procedure-07 rule `holds-work`. So the RFI, submittal, permit and delivery lists, which vendors keep in separate modules, are one list of things that hold work, with dates and priced cost of waiting (decisions 24 to 26). That is the thing the vendors' separate lists do not do. We have not examined how each vendor's product treats this and we do not say any of them cannot; the claim is about what a module-per-document layout leaves to the user.

**Changed.** The status of an item is not a free choice where it can be derived. Done is calculated where possible (the field note `notes/done-should-be-calculated.html`). A record keeps every version (append-only), so how long each hand held the ball can be read from the log, not asked about.

**Left alone.** We do not replace the paper or PDF that a contract requires. The tools of chapter 10 (BCF, openCDE) are the likely route for exchange with vendor platforms; connectors, per decision 68, are the provider-behind-a-contract design, with legacy systems plug in behind it. We have not built a connector to any product named above, and have not read their API documentation. Whether any exports into a form we can ingest is a question for each vendor's documentation.

**What is ours, and what is not.** The seven processes are the industry's. The ball-in-court idea is the legal phrase applied to a project, and many tools show it. What is specific to us is that it is one word across kinds of record and that it feeds a forecast.

## 6. Exercises

1. **Explain.** For a submittal that goes subcontractor, contractor, designer, contractor, subcontractor, say who has the ball at each step, and which step a platform's overdue count is most likely to blame wrongly.
2. **Try.** Open `2/apps/rfi.sp` and `2/apps/punch.sp` and find how each says who has the ball. Then read the note of `ball-in-court` in `2/sprout/batteries.sp` and write a fifth record (a permit, say) with the fields it needs for the word to answer.
3. **Argue.** A project executive wants every open item, whatever its kind, on one list sorted by the days it has been open. Another wants it sorted by what each is costing per day. Which would you build first, and what would you do about the item with no date?

## 7. Sources

- Vendor documentation, each to be read as documented on the day you read it (none were read for this chapter): https://www.procore.com/ ; https://construction.autodesk.com/ ; https://www.oracle.com/construction-engineering/aconex/ ; https://construction.trimble.com/ ; https://www.fieldwire.com/ ; https://www.openproject.org/ .
- Standard forms: CCDC (https://www.ccdc.org/) and the AIA contract documents (https://www.aia.org/); not read.
- In this repository: `2/apps/*.sp` (rfi, submittals, minutes, daily, change-orders, punch, toolbox-talks), `docs/rounds/`, `2/sprout/batteries.sp` (`ball-in-court`, genes), `docs/DECISIONS.md` (22, 24 to 26, 68, 80, 84, 89), `docs/PROPOSAL-NUMBERED-FIELDS.md`, `notes/done-should-be-calculated.html`.
