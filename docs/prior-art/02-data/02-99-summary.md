# What the whole part teaches

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

Part 2 followed one thread: a project's facts live in one place, change only by being added to, and carry who and when, so that every later question (what changed, what did we know then, who did it) is a query rather than an investigation.

**The lessons.**

1. One store beats many. SQLite as a single file is both format and engine, runs in the browser, and survives a power cut mid-write ([chapter 1](02-01-sqlite.md)). Decision 80 puts 1.0 and 2.0 on the same file.
2. A log of changes, with current state beside it, gives audit, undo and replay almost for free ([chapter 2](02-02-event-sourcing.md)). Ours holds whole-record versions, not commands, and `records` agrees with `changes` by convention, not by a check.
3. Time is two axes. We have one (the log's order); valid time is not built ([chapter 3](02-03-immutable-bitemporal.md)).
4. Local-first is built only as tabs taking turns on one store. Sync across machines is a design, not code ([chapter 4](02-04-local-first-crdt.md)). The design chooses a server's order and turns losers into proposals, not a CRDT.
5. Derived data is kept in step by code that is dull on purpose: triggers enqueue, enforce append-only and maintain derived tables, never decide ([chapter 5](02-05-derived-data.md)).
6. Ask the store instead of loading it. Full-text search is built; `sum-by` in Sprout is still one pass per key, and the one-pass fix is queued ([chapter 6](02-06-search-queries.md)).
7. Construction exchange is files and standards. Records as the one interface make import and export a query and a set of proposals, an intention, not yet verified for IFC or CSV ([chapter 7](02-07-construction-data.md)).
8. Do not overclaim audit. The change log has a name and a turn on every change but no hashes. TRACE has a signed chain, but it covers only proposals and approvals, lives in one browser, and names a browser, not a person ([chapter 8](02-08-audit.md)).
9. Layout work was measured and mostly shelved. The forward pass in WebAssembly with SIMD is kept; fixed-byte records and C functions in SQLite wait for a caller ([chapter 9](02-09-memory-layouts.md)).

**What is the project's own.** Very little of the technology, and the chapters say so. What is ours is a set of rules held together: one store, nothing writes except through the loop, a turn is one transaction, a person's name is on every change, triggers do no logic, AI proposes and people apply, and nothing is shown as current when it is not.

## Findings about the repo made while writing

- `sum-by` in `2/sprout/lib.sp` is still one pass per key; the queue item says make it one pass.
- The 1.0 change log can have rows deleted (the demonstration reset); the 2.0 tables refuse deletes.
- TRACE signs only some changes and is not linked to `changes` rows by any stored key that we found.
- `docs/SYNC.md` describes a server nobody has built; the only sharing built is between tabs.
- No `journal_mode` setting was found in the store worker.

## Glossary

- **Append-only**: rows are only ever added, never changed.
- **As-of read**: reading records as they were at a past point in the log.
- **Bitemporal**: keeping both when a fact was true and when the database learned it.
- **BM25**: a ranking formula for text search.
- **CDE (common data environment)**: the agreed source of project information in ISO 19650.
- **CQRS**: using one model to change data and another to ask about it.
- **CRDT**: a data type whose copies always merge to the same result.
- **Delta**: a change, used to update a derived value without redoing all of it.
- **Event sourcing**: keeping a log of events as the truth, with state derived.
- **FTS5**: SQLite's full-text search extension.
- **Hash chain**: entries each holding the hash of the one before.
- **IVM (incremental view maintenance)**: updating a stored query result from changes.
- **Local-first**: the device holds the working copy; the network shares it.
- **Merkle tree**: hashes of hashes, up to one root, with short proofs.
- **OPFS**: the browser's origin private file system.
- **Sahpool**: an OPFS-based SQLite file system that needs no special headers and allows one connection at a time.
- **SIMD**: one instruction acting on several values at once.
- **Tamper evidence**: edits show up when the log is checked.
- **TRACE**: the whitepaper's signed register of human testimony; `engine/trust.js` is its code.
- **Turn**: one event handled in one transaction by the 2.0 loop.
- **WAL**: write-ahead log, an SQLite journal mode.
