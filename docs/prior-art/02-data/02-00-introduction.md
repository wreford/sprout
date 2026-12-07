# Part 2: Data, the store, the log and time

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

This part is about where a project's facts live, how they change, and how anyone can later say what was true on a given day and who changed it. A construction project is a long argument about what was decided, by whom, and when. Software that cannot answer those three questions in seconds will be rebuilt by hand in a spreadsheet the night before a dispute meeting.

TaskIAP's answer is short to state. There is one store, SQLite, and it is the source of truth for everything: records, Sprout source, derived results and the change log. Records are current state. A second table, `changes`, only ever grows, and holds every version of every record, with the person who made the change and the turn of the event loop that made it. Everything else (undo, as-of reads, search, the sync design) is a few queries over those two tables. The shortness is deliberate. The owner's aim, written at the top of CLAUDE.md, is that ten people with some help from language models can run a very large project, so the data has to be very manageable and easy for people and models to reason about.

None of the ideas in this part is ours. SQLite is D. Richard Hipp's. Keeping an append-only log of facts and deriving the current state from it is old database practice, named and argued by many writers. Immutable and bitemporal databases, conflict-free replication and local-first software, incremental views, full-text indexes, hash chains and columnar memory all have bodies of work behind them. What we did was choose a small set, put them in one place, and write down the rules that stop them drifting apart. Each chapter says which is which, and says plainly where what we have is thinner than the thing it is named after.

## How to read the chapters

Each chapter has seven sections: the idea, where it came from, how it works, what it got right and where it falls short, what TaskIAP took (checked against the repo on 07DEC2026), three exercises, and sources. Section 5 cites decision numbers in `docs/DECISIONS.md` and files in the repo, so you can check us.

| Chapter | Subject | The one thing to carry away |
|---|---|---|
| [1](02-01-sqlite.md) | SQLite as file format and engine, in the browser | One file, one engine, no server needed |
| [2](02-02-event-sourcing.md) | Event sourcing and CQRS | A log of what happened, and current state as a view |
| [3](02-03-immutable-bitemporal.md) | Immutable and bitemporal databases | Time is two questions, not one |
| [4](02-04-local-first-crdt.md) | Local-first software and CRDTs | Built: tabs sharing a store. Planned: a server |
| [5](02-05-derived-data.md) | Derived data and incremental computation | Triggers keep step; they never decide |
| [6](02-06-search-queries.md) | Full-text search and queries | Ask the store; do not load everything |
| [7](02-07-construction-data.md) | How construction data moves today | Files and standards; records as our one interface |
| [8](02-08-audit.md) | Audit, hash chains, TRACE | What our log proves, and what it does not |
| [9](02-09-memory-layouts.md) | Scale and memory layouts | Teach the idea; mostly not built |

## A note on sources

The authors of this part could not reach the web when writing, so the first drafts were from memory. On 07DEC2026 the claims were checked by web search (search results only; no page was read whole). A source marked checked by search 07DEC2026 was confirmed by a result; anything else is as we remember it, unchecked. CHECK-LOG.md in this folder lists the corrections. Statements about the repo were checked against the files directly. Where a licence is mentioned for an outside project, it comes from the project's own page as seen in a result; read the LICENSE file before any use. The rule that nothing copyleft is ported into the repo stands whatever the licence turns out to be.

Glossary of the terms this part introduces is at the end of [the summary](02-99-summary.md).
