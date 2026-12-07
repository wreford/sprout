# Chapter 7: Data in the construction industry

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A building project is produced by many firms, each with its own software, and the data between them moves in a small number of ways: someone attaches a file, someone exports a spreadsheet, someone opens a portal run by another party, or two systems exchange messages in an agreed format. The industry has also built standards for the harder cases: a standard for a shared project information space, standards for the structure of a building model, and shared vocabularies for what things are called. This chapter describes what each does, in plain terms, and what licence it comes with, because a project tool must be able to exchange files with all of them and must not copy the code of those that are copyleft.

## 2. Where it came from, and how it works

**Spreadsheets and CSV.** Comma-separated values date from the early days of computing, and are described in RFC 4180 (October 2005, Informational), which documents the usual practice rather than setting a strict standard. Excel's .xlsx is an Open Packaging Convention zip of XML files, standardized as ECMA-376 and ISO/IEC 29500 (as we remember it, unchecked). These carry most day-to-day exchange: an RFI log, a submittal register, a cost report. They are easy and flexible, and weak in identity (rows have no stable id), history (an old copy is a different file) and meaning (a column header is free text).

**EDI.** Electronic data interchange, such as ANSI X12 in North America and UN/EDIFACT internationally, defines messages for purchase orders, invoices and shipping notices. It is used mainly in supply chains for materials, and less on the project side. It is rigid and well defined, and old.

**The common data environment (CDE) and ISO 19650.** ISO 19650 (parts 1 and 2 carry the year 2018; the month was not confirmed, and one source puts the UK adoption in January 2019) is the international standard for managing information over the life of a built asset using building information modelling (BIM). It grew from the UK's BS 1192 and PAS 1192 (BS 1192:2007 and PAS 1192-2:2013 are named as its foundations). Its central idea is the CDE, a single agreed source of information for a project where documents move through states (work in progress, shared, published, archived) with named owners and a record of who approved what. It does not prescribe software. A CDE is a role that a product can play; there is no single CDE file format.

**IFC.** Industry Foundation Classes, from buildingSMART International (earlier the International Alliance for Interoperability, begun in 1994 as an industry consortium and renamed buildingSMART in 2005), is a data schema for building models, standardized as ISO 16739-1 (edition of 2018; ISO's page now lists that edition as withdrawn and replaced by a later one). It is written in the EXPRESS language, and a model is exchanged most often as a STEP physical file (.ifc), with XML and JSON encodings also defined. IFC describes spatial structure, elements, properties, relations and quantities. The specification is published by buildingSMART; readers must check its terms.

**bSDD.** The buildingSMART Data Dictionary is an online service that lists classes and properties, with their names in several languages, and maps between classification systems, so that two parties mean the same thing by a name. It has an API.

**COBie.** Construction Operations Building information exchange, developed by Bill East at the US Army Corps of Engineers in 2007 (the report ERDC/CERL TR-07-30, June 2007, by E. William East), asks for a set of spreadsheet-like tables (facility, floor, space, type, component, system and so on) to hand over to an owner at the end of a job. It can be carried as a spreadsheet or in IFC.

**Speckle.** An open-source platform for exchanging parts of models between design tools, built around objects sent to a server and received by other tools (Dimitrie Stefanescu and others; from the 2018 era). The main server repository is under Apache 2.0 per Speckle's own page, with some enterprise directories reported to be under a separate licence; the older v1 server was MIT. Check the LICENSE files before relying on this.

**OpenProject and other open tools.** OpenProject is an open-source project management system, licensed under GPL v3 (its repository README says so), with work packages, Gantt charts and, through a BIM edition, IFC viewing. It is a useful reference for what open tools do. Because it is GPL we have not read its code and do not port from it. Other open or low-cost tools exist for estimating, scheduling and punch lists; we do not describe them here because we did not check their current state.

**Vendor platforms.** Most large firms use one of several commercial project-management and document-control systems with their own APIs and export formats (RFI logs, submittal registers, drawings). Their products and licences change, and we did not read them for this chapter. The point for us is only that they hand out CSV, PDF and API data in forms that a tool can import.

## 3. Licence notes in one table

Checked by search 07DEC2026 where marked in the sources; the rest is as we remember it, unchecked.

| Thing | What it is | Licence or terms (to confirm) | Our use |
|---|---|---|---|
| CSV (RFC 4180) | text format | an IETF informational RFC | read and write |
| xlsx (ECMA-376, ISO 29500) | zipped XML | open standard | read and write, by hand-written code |
| IFC (ISO 16739-1) | model schema | buildingSMART publishes the schema; check terms | exchange files; no code ported |
| bSDD | dictionary service | buildingSMART terms | a source of names |
| COBie | handover tables | US government origin (Army Corps of Engineers report, 2007); licence not confirmed | export and import |
| Speckle | exchange platform | Apache 2.0 for the main server; enterprise parts separate | learn from; exchange |
| OpenProject | project tool | GPL v3 | not read, nothing ported |
| web-ifc, IfcOpenShell | IFC readers | MPL / LGPL (as CLAUDE.md records) | not ported |

## 4. What it got right, and where it falls short

Got right: these standards agree on names for the things that matter at handover, give owners a lasting file when the contract ends, and have made it possible to open one party's model in another party's tool. ISO 19650 put the responsibility for information management into the contract. CSV and xlsx are universal.

Falls short: the common files hold snapshots, not history, so a dispute must reconstruct what was known when. Standards are broad and tools implement subsets, so exchange quality varies. A CDE says who approves what, but the record of who changed what is usually inside a vendor's system and leaves with the vendor. Most of the data in a project (the daily conversation, the field note, the verbal approval) is in none of them.

## 5. What TaskIAP took, changed or left alone

Checked in the repo on 07DEC2026.

**Records are the only way engines talk (CLAUDE.md standing rules; ARCHITECTURE.md).** Engines talk only through records; an app never reaches into another app. The reason this chapter matters: the same discipline that makes a model's solver, the schedule, the budget and PULSE interoperate inside TaskIAP is what makes exchange with the outside world tractable. Every thing that goes in or out is a record with a kind, an id and fields, in one store with a log, rather than a bespoke call between programs.

**Contracts and providers (decision 68, summarized from its heading).** Every contract has a small built-in provider; legacy systems plug in behind the same contract. We did not read the body of this decision for the chapter beyond its title, so this is its stated shape only.

**Exchange files in use or intended.** A `.sqlite` file can be opened beside CORE and read (decision 51); a page or a project is to leave as one SQLite file and come back (queue item 12, not built). PULSE exports by hand today: an outbox of email or share, and a text-message dump pastes back in as proposals (decisions 52 and 57). The repo's plans for IFC are for the engine's geometry and BIM work (ring one lists geo/BIM); CLAUDE.md names IFC map units and NAD83(CSRS) fixes as next work. We learn from IFC and exchange files with it and do not use web-ifc or IfcOpenShell code. We did not check how far IFC import or export has been built, and make no claim.

**Not taken.** We did not adopt ISO 19650's CDE states as a model; a record's status and the proposals rule carry some of the same work (who approved what) but we have not mapped them against 19650's vocabulary, and we do not claim to implement it. We did not build COBie output; whether it is planned is not recorded in the files we read.

**Why the one-store design helps.** The standards above are about files that cross organizations. Because TaskIAP keeps the full record and its change log in one SQLite file, an export is a query, and an import is a set of proposals with their source named, in the same way an assistant's work is. That is a design intention consistent with decisions 51 and 57, not a feature we have verified for CSV or IFC.

## 6. Exercises

1. **Explain.** What is a common data environment, and why is it a role rather than a file format?
2. **Try.** Export any project list to CSV from a free tool, then write a short script that turns it into rows with a stable id, and list what information the CSV could not carry (history, who changed it).
3. **Argue.** The repo declines to port code from GPL, LGPL and MPL projects but will exchange files with them. Is exchanging files a sufficient route to compatibility with IFC for a small team? What would force a different answer?

## 7. Sources

Checked by search 07DEC2026 where marked; the rest is as we remember it, unchecked.

- ISO 19650-1 and 19650-2 (2018): https://www.iso.org/standard/68078.html
- buildingSMART, IFC: https://technical.buildingsmart.org/standards/ifc/ ; bSDD: https://www.buildingsmart.org/users/services/buildingsmart-data-dictionary/
- COBie, Whole Building Design Guide: https://www.wbdg.org/bim/cobie (checked by search 07DEC2026)
- Speckle: https://speckle.systems/ ; code: https://github.com/specklesystems/speckle-server (licence checked by search 07DEC2026) ; OpenProject: https://www.openproject.org/ (GPL 3, checked by search 07DEC2026)
- RFC 4180: https://www.rfc-editor.org/rfc/rfc4180 (checked by search 07DEC2026)
- ECMA-376: https://ecma-international.org/publications-and-standards/standards/ecma-376/
- In the repo: `CLAUDE.md` (standing rules); `docs/ARCHITECTURE.md`; `docs/DECISIONS.md` 51, 52, 57, 68; `docs/ROUNDS.md` queue.

Previous: [Chapter 6](02-06-search-queries.md). Next: [Chapter 8](02-08-audit.md).
