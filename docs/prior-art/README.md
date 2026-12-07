# Prior art for TaskIAP and Sprout: a textbook

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

Status: **draft, checked by web search on 07DEC2026; not a final reference.** Written by five authors in parallel at the owner's request. The authors could not open outside websites, so a second pass checked each part's outside claims by search (search results only: no page or paper was opened in full). Each part has a `CHECK-LOG.md` with its counts, its corrections and what stays unconfirmed; a source list marks what was `checked by search 07DEC2026`, what is from memory, and what an address was given from memory. Where a claim could not be confirmed it is marked in the text or removed. What the chapters say about this repository was checked against the files. Where a licence matters (we take in only MIT, Apache 2.0, BSD or public domain) the chapters give what the project's own pages say; two things to note: XTDB 2.x is under the Mozilla Public Licence 2.0 and Clojure and Nix are copyleft or weak-copyleft, so ideas only. The Ontario statute text itself was never visible to the checkers; its day counts and section numbers come from summaries and are marked. This is education, not legal advice.

The aim: for every idea TaskIAP and Sprout stand on, say where it came from, how it works, what it got right and where it falls short, what we took, changed or left alone, and why; and say plainly where something is not new. Every chapter ends with three exercises and its sources. Language rulings are the owner's; proposals are the assistant's; the chapters keep that distinction.

Chapters name acronyms in the part glossaries; see each part's summary.

## Contents

### Part 1. The language: ideas Sprout stands on
- [Part 1: The language, ideas Sprout stands on](01-language/01-00-introduction.md)
- [Part 1 summary: what the whole part teaches](01-language/01-99-summary.md)
- [Chapter 1: Smalltalk and Self](01-language/01-smalltalk-and-self.md)
- [Chapter 2: Lisp, Scheme and Clojure](01-language/02-lisp-scheme-clojure.md)
- [Chapter 3: APL, J and K, and the question of order](01-language/03-apl-j-k-and-evaluation-order.md)
- [Chapter 4: Rebol, Red and Tcl](01-language/04-rebol-red-tcl.md)
- [Chapter 5: Erlang, Elixir and the actor model](01-language/05-erlang-elixir-actors.md)
- [Chapter 6: Elm, and the architecture its descendants copied](01-language/06-elm-and-descendants.md)
- [Chapter 7: Lua and Io](01-language/07-lua-and-io.md)
- [Chapter 8: Types, genes and duck typing](01-language/08-types-genes-duck-typing.md)
- [Chapter 9: Spreadsheets, reactive and dataflow languages](01-language/09-spreadsheets-reactive-dataflow.md)
- [Chapter 10: Error messages](01-language/10-error-messages.md)
- [Chapter 11: Visual and live programming](01-language/11-visual-and-live-programming.md)
- [Chapter 12: Content-addressed and versioned code, and time-travel debugging](01-language/12-versioned-code-and-time-travel.md)
- [Chapter 13: Programming for language models](01-language/13-programming-for-language-models.md)

### Part 2. Data: the store, the log and time
- [Part 2: Data, the store, the log and time](02-data/02-00-introduction.md)
- [Chapter 1: SQLite as file format and engine, and in the browser](02-data/02-01-sqlite.md)
- [Chapter 2: Event sourcing and CQRS](02-data/02-02-event-sourcing.md)
- [Chapter 3: Immutable and bitemporal databases](02-data/02-03-immutable-bitemporal.md)
- [Chapter 4: Conflict-free replicated data and local-first software](02-data/02-04-local-first-crdt.md)
- [Chapter 5: Derived data, triggers and incremental computation](02-data/02-05-derived-data.md)
- [Chapter 6: Full-text search and structured queries](02-data/02-06-search-queries.md)
- [Chapter 7: Data in the construction industry](02-data/02-07-construction-data.md)
- [Chapter 8: Auditability and who did what](02-data/02-08-audit.md)
- [Chapter 9: Scale and memory layouts](02-data/02-09-memory-layouts.md)
- [What the whole part teaches](02-data/02-99-summary.md)

### Part 3. Construction theory: when to do what and how much to spend
- [Part 3: Construction theory: when to do what and how much to spend](03-construction/03-00-introduction.md)
- [Chapter 1: The critical path method and PERT](03-construction/03-01-critical-path-and-pert.md)
- [Chapter 2: Monte Carlo for schedules and cost](03-construction/03-02-monte-carlo-schedules-and-cost.md)
- [Chapter 3: Estimating](03-construction/03-03-estimating.md)
- [Chapter 4: The Last Planner System and lean construction](03-construction/03-04-last-planner-and-lean.md)
- [Chapter 5: Location-based scheduling](03-construction/03-05-location-based-scheduling.md)
- [Chapter 6: Earned value management](03-construction/03-06-earned-value.md)
- [Chapter 7: Work breakdown and scope](03-construction/03-07-breakdown-structures-and-scope.md)
- [Chapter 8: Contracts and project delivery in Canada and Ontario](03-construction/03-08-contracts-and-delivery-in-ontario.md)
- [Chapter 9: Documents and field processes](03-construction/03-09-documents-and-field-processes.md)
- [Chapter 10: Project controls and BIM](03-construction/03-10-project-controls-and-bim.md)
- [Chapter 11: Forecasting software and research that uses data](03-construction/03-11-forecasting-software-and-research.md)
- [Chapter 12: Cash flow, escalation and money](03-construction/03-12-cash-flow-escalation-and-money.md)
- [What the whole of Part 3 teaches](03-construction/03-99-summary.md)

### Part 4. Interfaces: how people and models work with it
- [Chapter 0: Introduction to Part 4, Interfaces: how people and models work with it](04-interfaces/04-00-introduction.md)
- [Chapter 1: Chat as an interface to apps](04-interfaces/04-01-chat-as-interface.md)
- [Chapter 2: Boards and cards](04-interfaces/04-02-boards-and-cards.md)
- [Chapter 3: Notebooks and the spreadsheet](04-interfaces/04-03-notebooks-and-spreadsheets.md)
- [Chapter 4: Outlook, email and the inbox](04-interfaces/04-04-inbox-and-today.md)
- [Chapter 5: Short feeds and phone interfaces](04-interfaces/04-05-feeds-and-mobile.md)
- [Chapter 6: HyperCard, Smalltalk and end-user programming](04-interfaces/04-06-end-user-programming.md)
- [Chapter 7: Code editors](04-interfaces/04-07-code-editors.md)
- [Chapter 8: Time machines and undo](04-interfaces/04-08-time-machines-and-undo.md)
- [Chapter 9: Notifications, calendars and the day](04-interfaces/04-09-calendars-and-the-day.md)
- [Chapter 10: Design critiques of AI-era interfaces](04-interfaces/04-10-design-critiques.md)
- [Chapter 11: Accessibility and phones in the field](04-interfaces/04-11-accessibility-and-the-field.md)
- [Chapter 12: Human-AI collaboration](04-interfaces/04-12-human-ai-collaboration.md)
- [Chapter 99: What the whole of Part 4 teaches](04-interfaces/04-99-summary.md)

### Part 5. The runtime: speed, scale and trust
- [Part 5: The runtime: speed, scale and trust](05-runtime/05-00-introduction.md)
- [Chapter 1: Compiling a small language in the page, and the referee that checks it](05-runtime/05-01-compile-and-referee.md)
- [Chapter 2: WebAssembly and SIMD](05-runtime/05-02-webassembly.md)
- [Chapter 3: WebGPU and parallel work](05-runtime/05-03-webgpu.md)
- [Chapter 4: Random numbers and reproducibility](05-runtime/05-04-random-numbers.md)
- [Chapter 5: Recursion, tail calls and limits](05-runtime/05-05-recursion-and-limits.md)
- [Chapter 6: Budgets, deadlines and runaway protection](05-runtime/05-06-budgets-and-deadlines.md)
- [Chapter 7: Numeric trust](05-runtime/05-07-numeric-trust.md)
- [Chapter 8: Time and dates](05-runtime/05-08-time-and-dates.md)
- [Chapter 9: Building trust in software that decides money](05-runtime/05-09-trust.md)
- [Chapter 10: Offline and the edge](05-runtime/05-10-offline-and-edge.md)
- [Chapter 11: Measuring honestly](05-runtime/05-11-measuring.md)
- [Part 5 summary: what the whole part teaches](05-runtime/05-99-summary.md)

## Where our own notes overstated what is built
The authors found these while checking the repository; they are stated plainly in the chapters and listed here so the notes can be corrected.
- WebGPU: decision 48 assumes it; the shipped forecast runs on CPU workers; only benchmarks and a probe use it.
- Money, quantities and dates as kinds (library rule 9) are a plan in Sprout 2.0; in 2.0 as built money is a plain number, dates are texts, quantities are metres only.
- Sprout 2.0's random draws differ from 1.0's, so a 2.0 and a CORE forecast give different numbers; no statistical-quality test yet.
- Decision 96's limit of 100 was proposed by the assistant; the owner's answer to whether 100 is right is not recorded.
- The change log is not strictly append-only (deletes allowed for the demonstration reset); `records` follows `changes` by convention; TRACE's chain is not tied to `changes` and signs for a browser, not a person.
- Sync (docs/SYNC.md) is a design only. The project as a file, supervisors, structural sharing, library-defined literals, `ask`, the time-travel debugger, the right-click senders and implementors menu, SCOPE, QUOTE, ring 4, grants (decision 59) and the error catalogue file are decided or proposed, not built.
- Ring 3 links are finish-to-start only; the weather history in `engine/fmc.js` is illustrative.
- docs/SYNC.md says Porkbun hosts the static site; CLAUDE.md says GitHub Pages.

## Licence and attribution
© 2026 TaskIAP. Released under the MIT licence. Ideas from other projects are described, never copied; code under copyleft licences was not read for this work or ported into TaskIAP.
