# Chapter 10: Project controls and BIM

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A building information model (BIM) is a set of data about a building, most of it geometry and most of the rest properties: a wall, its layers, its fire rating, its level. The model is useful to project controls for three reasons. It is where quantities come from (take them off the model, not the drawing). It gives each piece of work a place, so a schedule activity can point to the things it builds (4D, the model with time). And it gives each piece a cost, so the budget can follow the model (5D, the model with cost). Around the model sits the question of where the information lives and who may change it: the common data environment.

This chapter covers the standards and tools in that area, and where TaskIAP uses them. It also covers a licensing matter that affects what we may and may not do: several well-known open-source BIM libraries are under licences we have decided not to take code from.

## 2. Where it came from

**IFC.** The Industry Foundation Classes are a data schema for building and construction data, maintained by buildingSMART International (founded as the International Alliance for Interoperability in the mid-1990s; from memory). The schema's fourth edition is the international standard ISO 16739-1:2018. ISO 16739-1:2024 (edition 2, published March 2024, per the ISO catalogue page found by search on 07DEC2026) extends it to infrastructure facilities such as bridges, roads, railways, waterways and ports; that is the IFC 4.3 line. The standard describes a schema, and files come in several encodings: the most common is the STEP physical file (`.ifc`, text, defined by ISO 10303-21), with XML and JSON encodings also published. The schema is public and may be read; buildingSMART publishes the specification pages on its website.

**bSDD.** The buildingSMART Data Dictionary is an online service that holds definitions of classes, properties and units, in many languages, and maps between classification systems. Its design follows ISO 12006-3 (confirmed by a UK guidance document listed in a search on 07DEC2026). It has a public API.

**ISO 19650** is the international standard series for information management over the life of built assets using BIM, derived from the British standards BS 1192 and PAS 1192. Part 1 (concepts and principles) and Part 2 (the delivery phase), both published in 2018, introduce the vocabulary of the appointing party, appointed parties, information requirements, information containers and the **common data environment (CDE)**, which the standard defines as the agreed source of information for a project or asset, used to collect, manage and share each information container through a managed process (quoted from the text as given in a vendor's training article on 07DEC2026; the standard itself was not read). Further parts cover operations (Part 3), information exchange (Part 4), security-minded information management (Part 5) and health and safety information (Part 6), per secondary sources found on 07DEC2026; one of them says drafts amending Parts 1 and 2 were due in early 2026, so check which edition applies.

**openCDE.** buildingSMART's openCDE program publishes application programming interfaces so that different CDE products and tools can talk to each other: a foundation API for identity and discovery, a documents API, and the BIM Collaboration Format (BCF) API for issues (from memory; read buildingSMART's pages). BCF itself is an open format for exchanging issues between model viewers: a viewpoint, a comment and a topic.

**Speckle** is a data platform for AEC (architecture, engineering and construction) that moves geometry and properties between design tools over the web and keeps them in versioned streams. It is an open-source project with a hosted service. Its server repository says that, unless otherwise described, its code is under the Apache 2.0 licence, and some modules may be licensed otherwise (checked by search 07DEC2026; those exceptions were not identified). Check each package before taking anything in.

**4D and 5D.** Linking model elements to schedule activities (4D) goes back to research at Stanford's Center for Integrated Facility Engineering and to commercial tools of the 2000s (from memory). Linking elements to cost lines (5D) is the same move with money. Most commercial viewers offer a time slider that colours elements by the date the linked activity starts or finishes.

**Quantity takeoff from a model.** Each element has measures (a wall's area and volume, a pipe's length); a takeoff tool sums them by type and level and exports them to an estimating tool.

**Clash detection.** Testing whether two elements occupy the same space. A hard clash is two solids overlapping; a soft clash is a clearance or access violation; a workflow clash is one in time (the crane is in the way on the day the steel arrives). Geometric tests use bounding volumes in a spatial index (an R-tree, a bounding volume hierarchy) to cut the candidate pairs, then exact tests on those that remain.

**Licences of the open libraries.** IfcOpenShell, an open-source library for reading and writing IFC, is under the GNU Lesser General Public Licence (LGPL; most components are LGPL-3.0-or-later and some add-ons are GPL, per a search of 07DEC2026). web-ifc, a browser library for reading IFC, is under the Mozilla Public Licence (MPL); that one we have from the standing rule in `CLAUDE.md`, which names it, and a search did not confirm it. Under that rule, neither may be ported or copied into TaskIAP.

## 3. How it works

### IFC in a paragraph

A file lists entities. Each has a numbered identity, a type from the schema (IfcWall, IfcSlab, IfcDoor) and attributes. Entities point to each other: a wall points to its placement, its material layers, and the storey that contains it. Properties are grouped into property sets (a fire rating is a property in a wall's property set). Geometry may be an extrusion of a profile or a mesh of triangles. A model has a hierarchy: project, site, building, storey, elements. Every object has a globally unique identifier of 22 characters, so the same element can be tracked from one file revision to the next.

### A small round trip

Design software exports a file with 5,000 elements. A takeoff tool reads it, groups walls by type and level, and sums areas. An estimator attaches a unit rate to each type. A scheduler attaches each element to a pour or an erection activity. When the architect issues revision C, the elements are matched by identifier and the differences (new, removed, moved, changed) say which estimate lines and which activities must be revisited.

### CDE in practice

ISO 19650 describes information as moving among states (work in progress, shared, published, archived), with each state having owners and approvals. Products that call themselves CDEs implement some version of it, with a document register, workflows, naming rules and an audit trail.

## 4. What it got right and where it falls short

**What it got right.** IFC is an open, published schema that lets a model made in one tool be read in another. The identifiers make change detection possible. The bSDD gives a shared vocabulary instead of everyone's local names. ISO 19650 gives owners a way of saying what information they require and when. BCF replaced screenshots in email with an issue that carries a viewpoint. 4D and 5D reuse the model rather than re-keying.

**Where it falls short.**

- Exchange is lossy. An IFC export carries what the exporter chose to carry. Property sets differ between exporters, and a receiving tool may drop what it does not know.
- A model is often drawn for design and not for takeoff or sequencing: elements are split or merged in ways that suit the drawings, not the pours.
- 4D links are made by hand in most tools, and decay when the schedule or the model changes.
- A CDE is only as good as the discipline of the people filing to it. The standard says what states exist; it cannot make the information true.
- The schedule, the cost and the model are three data sets joined at export time, not three views of one.
- Quantities from a model are only as complete as its modelled scope. Things not modelled (formwork, temporary works) are missing.

## 5. What TaskIAP took, changed or left alone

**What exists.**

- *An IFC4 writer, not a reader.* `parametricIDE/bim.js` gives each model component an element record with an IFC4 class (`IfcDoor`, `IfcSlab`, `IfcValve` and so on), a UniFormat II code and title, the storey it sits in, and a level of development. `toIFC` writes an IFC4 file with real triangles and a site on the Earth, with a stable 22-character identifier made from a hash of a seed, so the same element keeps its GlobalId. It also writes a light COBie component, type and floor sheet as CSV with COBie 2.4's columns in order. `bimChecks` warns, for example, where two elements share a name. This was written against the published schema by us; we have not read IfcOpenShell's or any other library's code.
- *A reader is planned.* `docs/SPROUT-LIBRARY.md` lists IFC reading in ring 4, the specialty ring, which is empty today (`2/sprout/specialty/README.md`). The standing rule in `CLAUDE.md` is that the reader will be written by us from the published standard, not ported from web-ifc (MPL) or IfcOpenShell (LGPL). Learn from them and exchange files with them; keep attribution for what is ported (and nothing is).
- *Where quantities come from.* Xtrůd, the model app (decision 66), authors geometry and the elements; quantities are listed as an Xtrůd output in the architecture note. QUOTE (decision 74) reads model items and their versions for its quantity sources; QUOTE is not built (chapter 3).
- *4D.* Decision 74 and 66 tie cost lines to model items and to the activities that build them, and ring 3's `bears-on` follows `wbs`, `cwp` and `pwp` fields from a record to the activities it affects. There is a 4D idea at the level of records: an element is linked to an activity, and the activity has a date. We do not claim a 4D viewer with a time slider; we have not checked the Xtrůd views for one and make no claim.
- *5D.* The same links with cost; decision 66 says every cost belongs to something in the model, so the estimate follows the model. As built, 5D is a design, not a feature.
- *Clash detection.* Decision 48 says clash candidates are narrowed on the GPU; decision 52 lists R-trees in the store for elements; `docs/SPROUT-LIBRARY.md` lists a clash search on an R-tree in ring 4. We have not verified a working clash feature; treat it as in progress.
- *Common data environment.* Decision 68 says each contract has a small provider of our own; documents with revisions and stable links stand in for a document-management system, and a company's real system connects behind the same contract. Decision 72 designs SCOPE to keep documents as records with revisions kept. Decision 69 gives every conversation an explicit access list. So the main CDE properties, versions, owners, access lists and an audit trail (TRACE), are in the design. We have not mapped them to ISO 19650's states and make no claim of conformance.
- *One stored coordinate.* Decision 52: one stored coordinate per site (the model's anchor); everything spatial is derived by the engine (`engine/geo.js`). This is our rule, and it is also how many standards treat a project base point, not something new.

**Changed.** The model is not the centre; it is one of the apps over one model of records (decision 66). IFC is an exchange format at the edge, not the store. SQLite is the source of truth (decision 41). A file coming in is turned into records by a reader; a file going out is made from records.

**Left alone.** bSDD and openCDE are not used. We have not built to either, and we have not read the openCDE specification beyond its public overview. They are the likely routes for exchange with other tools (compare chapter 9). Speckle: not used; its server repository states Apache 2.0 with possible exceptions (see above), and we have read none of its code.

**What is ours.** Nothing in this chapter is a new idea. IFC writing, classification and a light COBie are our implementation of public standards. The combination of an element's class, a UniFormat II code, its package and its level of development in one place, tied to the schedule and cost through records, is how we apply them.

## 6. Exercises

1. **Explain.** Why does a stable global identifier matter more for a revision workflow than a name does? What breaks in a takeoff if two elements share a name?
2. **Try.** Read the `CLASSES` table at the top of `parametricIDE/bim.js` and say why the order of its rows matters (the comment above it gives examples). Then write a line that would classify a new kind of part, and decide which row it must come before.
3. **Argue.** A contractor says the model should be the single source of truth. A project controller says the schedule and cost must be. Using decisions 41 and 66, argue what the single source is and what the model is for.

## 7. Sources

- ISO 16739-1:2024 (edition 2, https://www.iso.org/standard/84123.html, checked by search 07DEC2026) and ISO 16739-1:2018, *Industry Foundation Classes (IFC) for data sharing in the construction and facility management industries, Part 1: Data schema*: https://www.iso.org/ (standard not read; buildingSMART publishes the schema pages at https://technical.buildingsmart.org/ ).
- buildingSMART International: https://www.buildingsmart.org/ (bSDD, openCDE and BCF are documented there; not read for this chapter).
- ISO 19650-1:2018 and ISO 19650-2:2018: not read; part titles from secondary sources (checked by search 07DEC2026: https://en.wikipedia.org/wiki/ISO_19650). UK BIM Framework guidance listing the CDE definition and bSDD's relation to ISO 12006-3: https://ukbimframework.org/wp-content/uploads/2020/09/Guidance-Part-B_Open-data-buildingSMART-and-COBie_Edition-1.pdf (listed by search on 07DEC2026; not read in full).
- Speckle: https://speckle.systems/ ; licence statement in the specklesystems/speckle-server repository README, reported by search 07DEC2026 and by https://opensource.construction/projects/speckle/ (checked by search 07DEC2026).
- IfcOpenShell: https://ifcopenshell.org/ ; web-ifc: https://github.com/ThatOpen/engine_web-ifc . Named for the licence rule only; IfcOpenShell's LGPL confirmed by search 07DEC2026, web-ifc's MPL not confirmed; their code must not be copied.
- In this repository: `parametricIDE/bim.js`, `docs/DECISIONS.md` (41, 48, 52, 66, 68, 69, 72, 74), `docs/SPROUT-LIBRARY.md`, `2/sprout/specialty/README.md`, `CLAUDE.md` (licence rule).
