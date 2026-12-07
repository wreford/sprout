# Chapter 5: Derived data, triggers and incremental computation

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Most of what a project shows on screen is not stored; it is worked out. The total of approved change orders, the list of RFIs where the ball is with the designer, the critical path, the forecast. Each is a function of stored facts. Two questions follow. When a fact changes, how much has to be worked out again? And who is allowed to decide how, and where does that logic live?

The first question is the subject of incremental computation: recompute only what is downstream of the change. The second is a question of discipline. If any part of the system can write a derived value, derived values drift away from the facts they come from, and nobody can say which is right.

## 2. Where it came from

The spreadsheet is the oldest and most used form. VisiCalc (1979) and its successors keep a graph of which cell reads which, and when a cell changes they recalculate what depends on it. Excel recalculates dirty cells in dependency order; the idea of marking what is downstream is the same one that applies below.

Databases have had materialized views for a long time (Oracle's from the 1990s, as we remember it, unchecked): a stored query result, refreshed fully or incrementally. Incremental view maintenance (IVM) became a research field in the 1980s and 1990s (Gupta and Mumick's 1995 survey is the usual starting point). Datalog, a logic language of rules over facts, gives a clean model of derived data (a rule says what follows from what), and its evaluation strategies, such as semi-naive evaluation, are the classical way to compute only the new consequences.

More recent: Differential Dataflow, by Frank McSherry and colleagues from the Naiad research (Naiad was published at SOSP 2013; Differential Dataflow itself at CIDR 2013), computes and updates results as inputs change, and underlies Materialize, a streaming SQL database founded in 2019 (its licence is the Business Source License, which is source-available and not open source; a licence key has been required for self-managed use since v26.0.0, November 2025). DBSP, by Mihai Budiu, Tej Chajed, Frank McSherry, Leonid Ryzhyk and Val Tannen, PVLDB 16(7), 2023, gives a small mathematical framework for incremental views over streams and is used in the Feldera engine. Build systems (Make; Bazel) and reactive front-end frameworks use the same pattern.

## 3. How it works

The core trick is to work with changes (deltas), not whole results. Take a total of amounts by tag.

```
stored rows:    (t1, 50) (t2, 20) (t1, 10)        totals: t1=60  t2=20
change:         insert (t2, 5)
delta rule:     totals[t2] += 5                   -> t2=25
change:         delete (t1, 10)
delta rule:     totals[t1] -= 10                  -> t1=50
```

No pass over all the rows was made. Sums and counts have simple delta rules; joins and min or max need more care (a deleted maximum means looking again at the rest), and recursion (a critical path through a graph) needs the whole machinery. A system of this kind has to track, for each derived value, what it was computed from.

A cheaper idea does most of the work in practice: mark, then compute on demand. When a fact changes, mark every value downstream as stale (cheap, if the dependency graph is known). Compute a stale value only when someone reads it. A value that comes out the same as before stops the chain: nothing past it needs to run.

Two cautions. Incremental code is more code than the plain recompute and has more places to be wrong, so it only pays where the plain version is too slow. And a derived value kept in step with a trigger or an event must be testable against the plain recompute: that comparison is the test.

## 4. What it got right, and where it falls short

Got right: the dependency graph is a clear explanation of why a number is what it is, and the delta idea scales when changes are small against the data. Spreadsheets taught a whole profession to think this way without knowing it. DBSP and Differential Dataflow made it general and gave correctness arguments, not just tricks.

Falls short: full IVM engines are large systems with their own operations and cost. Materialized views in conventional databases often refresh only wholly, or only on a schedule, or restrict the SQL they accept. Spreadsheets hide their graph and allow circular references that nobody checks. Triggers, the oldest way to keep things in step inside a database, are famous for hiding business logic where no one looks for it, and for cascading in ways nobody planned.

## 5. What TaskIAP took, changed or left alone

Checked in the repo on 07DEC2026.

**The rule (decision 49, EVENT-LOOP.md rule 14).** SQLite triggers may do three things only: keep derived tables in step, enforce append-only, and add events to the loop's queue. Never logic. The reasoning given is that a trigger that only enqueues cannot hide a rule, and it catches every change, so nothing escapes the loop. The owner agreed this with the assistant before building, and CLAUDE.md states it as a standing rule.

**What the triggers are, in the code.** They are small enough to list:

- `changes_kept` (`engine/store-worker.js`): refuses an update to the change log. Enforces append-only.
- `change_heard` (same file, line 17): after each insert into `changes`, adds a `changed` event to the queue, unless the demonstration is being seeded (a row in `now` with depth below zero), so the seed is one event, not seven hundred.
- `kept1`, `kept2`, `drafts_kept1`, `drafts_kept2` (`2/host/worker.js` lines 26 to 30): refuse update and delete on page versions and drafts.
- `version_added` (same file, line 31): after a page version is inserted, keeps a derived row in step; we did not read what it writes, so we do not claim more.

Remote changes are tagged remote and replays and derived tables add no events (rule 14).

**The full-text index** is the clearest derived table. Decision 46: `search` is an FTS5 table kept in step by every write, inside the write's own transaction, so it cannot drift from the records in any tab. It is done in `keep`, in code, not in a trigger (the SQL in `engine/store-worker.js` function `keep`), and a database kept before there was an index has it built once on first open. The cost is measured and stated: a change kept takes 46 ms instead of 20 in the demonstration.

**The loop's own approach to waste (EVENT-LOOP.md rule 17, proposed 04DEC2026).** Everything that can be derived is, and each step recomputes as little as it simply can: only what is downstream of a change is marked (the wiring is compiled from Sprout when a procedure is saved, decision 49, so the graph is known before anything runs); a value recomputed to the same result stops there; a derived value nobody shows is only marked stale; several events in one step mark once. The unit is the field. It then says the important restraint: where working something out whole is cheap (a critical path of 50,000 constraints takes milliseconds), do it whole, and write finer incremental code only where the whole would break the step's time budget. This is marked proposed, not decided, and we did not find it implemented as written; the loop counts same-result recomputes in its measurements only as an intention here.

**What is not built.** No IVM engine, no Datalog, no DBSP. Totals by tag, the latest revision, links both ways and a record's history are on the queue as item 6, derived data kept by SQLite itself (`docs/ROUNDS.md`, queue), not yet done. 2.0's pages are Sprout cells, and a cell reads other cells; whether the evaluator tracks dependencies as a spreadsheet does is a question for `2/sprout/NOTES.md`, which we did not read for this chapter.

**What is ours.** Not the ideas. The specific rule, stated flatly in one line with the three allowed jobs, is a choice we made for readability by people and models: all the logic is in Sprout or JavaScript where it can be tested and reviewed, and the database layer is dull on purpose. The restraint on incremental code (whole when cheap) follows the owner's standing rule of fewer lines, not cleverer ones.

## 6. Exercises

1. **Explain.** Why is a trigger that enqueues an event safer than a trigger that updates a total? What goes wrong when two triggers update each other's tables?
2. **Try.** In SQLite, make a `records` table and a `totals(tag, sum)` table. Write the totals once as a query, and once as triggers that apply deltas on insert, update and delete. Compare their results over a few hundred random edits.
3. **Argue.** EVENT-LOOP rule 17 says compute whole where it is cheap. At what size of project would you change that, and what measurement would you want first?

## 7. Sources

Checked by search 07DEC2026 where marked; the rest is as we remember it, unchecked.

- Budiu, Chajed, McSherry, Ryzhyk, Tannen, DBSP: Automatic Incremental View Maintenance for Rich Query Languages, PVLDB 16(7), 2023, pp. 1601-1614: https://www.vldb.org/pvldb/vol16/p1601-budiu.pdf (checked by search 07DEC2026)
- McSherry, Murray, Isaacs, Isard, Differential Dataflow, CIDR 2013: https://github.com/TimelyDataflow/differential-dataflow
- Materialize: https://materialize.com/ ; Feldera: https://www.feldera.com/
- Gupta and Mumick, Maintenance of Materialized Views: Problems, Techniques, and Applications, IEEE Data Engineering Bulletin 18(2), 1995 (checked by search 07DEC2026).
- Ceri, Gottlob, Tanca, What You Always Wanted to Know About Datalog (And Never Dared to Ask), IEEE TKDE, 1989 (as we remember it, unchecked).
- In the repo: `docs/DECISIONS.md` 46, 49; `docs/EVENT-LOOP.md` rules 14 and 17; `docs/ROUNDS.md` queue; `engine/store-worker.js`; `2/host/worker.js`.

Previous: [Chapter 4](02-04-local-first-crdt.md). Next: [Chapter 6](02-06-search-queries.md).
