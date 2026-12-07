# Chapter 2: Event sourcing and CQRS

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

An ordinary database keeps the current state: the RFI is Answered, the budget line says 40,000. When a value changes, the old one is gone unless someone built a history table. Event sourcing turns this around. The truth is a log of things that happened (RFI raised, RFI answered, budget line changed), only ever added to. The current state is what you get by reading the log from the start, and can be thrown away and rebuilt. CQRS, command query responsibility segregation, is the companion idea: the model you use to change things (commands) need not be the model you use to ask questions (queries). A query side can be a different table, index or store, kept in step with the log.

The appeal for a project is plain. A log keeps the order of events, so you can ask why a number is what it is, replay to a past day, and add a new report later that reads history nobody planned to ask about. The cost is that every reader has to agree on what the log means, and that the log grows for ever.

## 2. Where it came from

The ideas are older than the names. Double-entry bookkeeping is an append-only ledger with balances derived from it, and database write-ahead logs have always been logs from which state is rebuilt. In software, Martin Fowler wrote up Event Sourcing on his site in the mid-2000s (2005 as we remember it; the year was not confirmed), and his bliki entry on CQRS refers to Greg Young, who named and promoted CQRS in talks and in his CQRS documents around 2010. Eric Evans' domain-driven design (2003) is the context both grew from. Bertrand Meyer's command-query separation, a rule for single methods, is the older relative of the name.

The log as a general tool for data systems was argued by Jay Kreps in The Log: What every software engineer should know about real-time data's unifying abstraction (LinkedIn Engineering, December 2013, reported), which led to Apache Kafka as a distributed log. Martin Kleppmann's talk Turning the database inside out with Apache Samza (Strange Loop, September 2014) argued that a database's replication log is its real centre and tables, caches and search indexes are views of it. His book Designing Data-Intensive Applications (O'Reilly, 2017) puts event sourcing, change data capture and log-based replication in one frame, and also lists the problems.

## 3. How it works

A command is checked against current state and, if accepted, produces events. The events are appended. Projections read the events and update the query side.

```
command: answer RFI 19 ("Slab edge is 150 mm")
   |  check: RFI 19 is Open, the person may answer
   v
event appended:  n=412  rfi-019  Answered  by Sam
   |
   +--> projection: records table, current row for rfi-019
   +--> projection: search index row
   +--> projection: who-has-the-ball list
```

To rebuild, you start with empty projections and read events from n = 1. To read the past, you stop at some n.

Practical details every real system meets:

- **Ordering.** One total order (a sequence number) is easy on one machine and a hard problem across machines.
- **Event shape changes.** Old events stay as written, so readers must still understand old shapes (upcasting), or the log is migrated.
- **Snapshots.** Replaying a million events at start-up is slow, so projections are saved and replay resumes from there.
- **Side effects.** Replaying must not send the email again, so effects are kept apart from the facts.
- **Deleting.** An append-only log fights privacy law and mistakes; systems use compensating events or, rarely, rewrite history.

## 4. What it got right, and where it falls short

Got right: the audit trail comes free; debugging is replay; new views can be added late; the log is a natural thing to ship to another machine. Kleppmann's point that a log of changes is the simplest honest interface between systems is widely accepted.

Falls short: event sourcing is often adopted where a plain table would do. Fowler and others have warned that it adds work: versioning events, rebuilding projections and explaining the model to new people. Querying current state needs a projection, and eventual consistency between command and query sides surprises users who expect to read what they just wrote. Young has said that CQRS does not require event sourcing and the reverse, and many projects that claim one are using only the other.

## 5. What TaskIAP took, changed or left alone

Checked in the repo on 07DEC2026.

**What exists.** The store has two tables that matter here (`engine/store-worker.js`, line 9 and 10):

- `records(kind, id, pos, data)`: the current state, one JSON text per record.
- `changes(n, at, kind, id, data, who, turn)`: every version of every record, in order, with `data` null for a deletion. A trigger, `changes_kept`, refuses any update to it with the message that the change log is only ever added to.

One writer function, `keep`, writes the record row, the log row and the search-index rows inside a transaction that the caller already opened. Decision 80 states the intent: records only ever added holds in `changes`, and `records` is derived from it.

**Honest limits on that claim.**

1. `records` is derived by convention, not by construction. `keep` writes both; there is no code that rebuilds `records` from `changes`, and we did not find a check that they agree. If a bug writes one without the other, they would diverge. A test or a rebuild command would close this; we found neither in the files read.
2. The 1.0 log is not strictly append-only. The trigger blocks updates, but deletes from `changes` are allowed for the demonstration's reset (decision 80, point 4; stated there as the one exception, for demonstration data). The 2.0 `versions` and `drafts` tables refuse both update and delete (`2/host/worker.js` lines 26 to 30).
3. The log holds states (the whole record JSON after each change), not commands or intents. It is closer to change data capture than to an event stream with names like AnswerRFI. What the person meant is in the event queue and the `turns` table, not in `changes`.

**The loop.** Beside the log is a queue of events. `docs/EVENT-LOOP.md` sets the rules agreed with the owner: an event is a row; one event, one step, one transaction (rule 4), so what a step does, its follow-up events and its writes commit together or not at all; a cascade goes at most 3 deep with runaway detection (rule 6); replay re-runs events with effects dropped (rule 9). Decision 49 makes triggers add each committed change to the queue, so no change escapes the loop. In `2/host/loop.js`, `commit` opens a transaction with `begin`, writes the event's row, the turn and its changes, and issues `commit`, or `rollback` on error (lines 118 to 126). Decision 77 folds a person's keystroke event into its own turn's transaction, so a keystroke costs one commit, not two; the stated cost is that a keystroke whose turn a crash cuts short is not in the log at all.

**Who and turn.** `changes` has `who` (the person, from `trust.me()` for 1.0 writes) and `turn` (the 2.0 turn that wrote it; its row in `turns` says the page, the hash of the version of the page, and a grant if AI acted on delegation). That joins a change to the code that made it.

**CQRS in our terms.** Commands are events handled by Sprout pages; the query side is `records`, the FTS5 `search` table, and the partial indexes `changes_by_turn` and `changes_by_who`. The 2.0 reads the log directly (`"submittals" history`). We did not set out to do CQRS; the shape follows from the owner's aim that one store holds everything, and people and models can reason about it.

**What is not built.** There is no projection rebuild from `changes`, no snapshot machinery, and no event versioning (the `SHAPE` number in decision 78 versions the tables, not the events). Kafka-style partitioned logs are not used and not needed at this size. The 1.0 loop in `engine/loop.js` still keeps its own stops list in localStorage; the SQLite loop is the 2.0 one.

**What is ours.** The combination in one SQLite file with the rules: triggers may only enqueue and enforce append-only (decision 49), a turn is a transaction (EVENT-LOOP rule 4), a person's name is on every change, and AI proposes while people apply (decision 59). The owner agreed the loop rules. Decisions 77 and 78 were the assistant's, round 3, and say so.

## 6. Exercises

1. **Explain.** Why does a person's name sit on each row of `changes` rather than only on the turn? Give a case where the difference matters.
2. **Try.** In any SQLite shell, make `records` and `changes` as in chapter 1, plus the `changes_kept` trigger. Write a query that rebuilds `records` from `changes` (latest version per record, dropping those whose data is null). Compare the result with a table you edited by hand.
3. **Argue.** The log stores whole records, not intents. Should it store commands such as AnswerRFI instead? Consider what a construction dispute needs from it.

## 7. Sources

Checked by search 07DEC2026 where marked; the rest is as we remember it, unchecked.

- Martin Fowler, Event Sourcing: https://martinfowler.com/eaaDev/EventSourcing.html (checked by search 07DEC2026)
- Martin Fowler, CQRS: https://martinfowler.com/bliki/CQRS.html
- Greg Young, CQRS Documents (2010), and his talks on event sourcing; a stable URL was not confirmed.
- Jay Kreps, The Log: https://engineering.linkedin.com/distributed-systems/log-what-every-software-engineer-should-know-about-real-time-datas-unifying
- Martin Kleppmann, Turning the database inside out with Apache Samza (Strange Loop 2014): https://martin.kleppmann.com/2015/03/04/turning-the-database-inside-out.html (checked by search 07DEC2026)
- Martin Kleppmann, Designing Data-Intensive Applications, O'Reilly, 2017: https://dataintensive.net/
- In the repo: `docs/EVENT-LOOP.md`; `docs/DECISIONS.md` 49, 59, 77, 78, 80; `engine/store-worker.js`; `2/host/loop.js`; `2/host/worker.js`.

Previous: [Chapter 1](02-01-sqlite.md). Next: [Chapter 3](02-03-immutable-bitemporal.md).
