# Chapter 3: Immutable and bitemporal databases

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Time in a database is two questions that people run together. The first: when was this true in the world? A concrete pour happened on 12MAR2027; the RFI's answer was dated 15MAR2027. This is valid time. The second: when did the database learn it? The pour was entered on 14MAR2027, and corrected on 20MAR2027 after someone found the ticket. This is system time (also called transaction time). A database that keeps both is bitemporal. It can answer what did we think on 16MAR2027 about what happened on 12MAR2027, which is the exact question in a claim.

An immutable database goes with this. It never overwrites; a change adds a new fact, and old facts stay readable. A version-controlled database applies the same idea to whole tables and gives you commits and branches.

## 2. Where it came from

Richard Snodgrass and Ilsoo Ahn published A taxonomy of time in databases at SIGMOD in 1985 (pages 236 to 246), separating valid, transaction and user-defined time. Snodgrass led the TSQL2 language proposal (1995) and wrote Developing Time-Oriented Database Applications in SQL (1999), a book he later made freely available. Parts of this work reached the standard as SQL:2011 (ISO/IEC 9075:2011), which added application-time period tables and system-versioned tables; products such as DB2, SQL Server, MariaDB and Oracle implement versions of them, differently in detail.

Rich Hickey's Datomic was announced in 2012: a database of immutable facts (datoms: entity, attribute, value, transaction), with as-of and since views and a log. Its maker Cognitect was acquired by Nubank in 2020 (announced 23JUL2020), and Datomic was made free of licensing fees in April 2023, with the binaries released under Apache 2.0 (Nubank says this does not make it open source; development stays in house). Crux, from the company JUXT, released as open source in April 2019 as a bitemporal document database, was renamed XTDB in 2021; its 2.x line moved to SQL as the main interface. XTDB 2.x is under the Mozilla Public License 2.0, a copyleft licence, so nothing from it can be ported here (some older pages show MIT, apparently for the 1.x line).

Git, written by Linus Torvalds in 2005, stores content-addressed immutable objects and commits as a chain of hashes. Fossil, by D. Richard Hipp (begun in the mid-2000s; the project's history has it hosting itself in July 2007), is a version control and project-tracking system that keeps its repository in a SQLite file. Dolt (DoltHub, from 2018, Apache 2.0 per DoltHub's own posts and package listings) gives a SQL database with git-style commits, branches and merges.

## 3. How it works

A row in a bitemporal table has four times, two per axis:

| Item | valid from | valid to | known from | known to |
|---|---|---|---|---|
| pour date | 12MAR2027 | forever | 14MAR2027 | 20MAR2027 |
| pour date, corrected | 11MAR2027 | forever | 20MAR2027 | forever |

Asking as of system time 16MAR2027, what was the pour date, returns the first row. Asking as of today returns the second. A correction never destroys the earlier belief; it closes the old row's known-to and adds a new row.

An as-of query on an immutable log is simpler. If every version is a row with an increasing number, the state at number N is, for each record, its latest version at or before N:

```sql
select r.* from changes r
join (select kind, id, max(n) m from changes where n <= :N group by kind, id) x
  on r.kind = x.kind and r.id = x.id and r.n = x.m
where r.data is not null;
```

That is one time axis (the order the system learned things). A date input is mapped to a log number by finding the first change after that date.

## 4. What it got right, and where it falls short

Got right: separating what was true from what was known is the correct model for disputes, restated figures and late-entered facts, and the as-of idea is easy to teach. Immutability makes caching, replication and audit simpler. Git showed that content-addressed history is practical at scale, and Datomic showed that a query language can read the past as cheaply as the present.

Falls short: bitemporal modelling is hard to get right. Queries on two axes are easy to write wrongly, and the SQL:2011 syntax is verbose and unevenly supported. Immutable databases grow, so they need retention rules. Deleting data you must delete (privacy, a mistake like a leaked secret) conflicts with immutability. Git and Dolt version snapshots of files or tables, which suits code and datasets but is coarse for fine-grained, many-author records. Valid time is the user's claim, not a thing the system can check.

## 5. What TaskIAP took, changed or left alone

Checked in the repo on 07DEC2026.

**Took: the time machine (decision 94).** The host draws a time bar under every 2.0 app, with three powers, all from the log (`2/host/worker.js`, around lines 355 to 410):

- **Undo** takes back the last change you made: the newest turn whose changes name you. It is a new turn, routed like any event, that keeps each record's earlier version again. The log only grows; the undo's event holds the turn it undid, and an undo can be undone. It is refused, with the reason, when a record has changed again since (the `undoing` function names who changed it).
- **As of a date**: the loop reads each record's last version up to the log's number for that date, found through the `changes(kind, id, n)` index. The app's today is that date, and nothing can be saved meanwhile.
- **What changed since** the last time you looked, or since a date, as a sentence per record.

The order is by the log's number, never the device's clock, so a clock set back cannot reorder the past (decision 94's reason). The lab's third experiment (`2/lab/3-as-of.*`, decision 87) measured it: 0.1 ms for a record as of a date, 28 ms for a project's open RFIs over 100,000 changes, and an undo in 2 to 3 ms on the official SQLite build, so it did not wait for our own build.

**What this is, in the vocabulary of this chapter.** It is a single-axis (system-time) immutable log with as-of reads. It is Datomic's as-of idea in a SQLite table. It is not bitemporal.

**What a bitemporal model would add that we do not have.**

1. Valid time as a separate axis. Today a record's own date fields (raised, answered, due) are ordinary data, and the log's order is when we learned it. An as-of query asks what the database held then, which is not always what was true then. A claim about the pour date as it was understood on 16MAR2027 can be answered; a claim about what was true on 12MAR2027 as best known now has to be derived from the record's own date fields.
2. Retroactive correction as a first-class act. Entering a late fact today appends a version at the current end of the log. We do not mark a version as correcting the past, so a schedule as it was at the time of a baseline cannot be told from a schedule corrected later, except by log order.
3. The demonstration's past is simulated: CORE's seed logs earlier versions dated in the demonstration's own calendar (decision 94), which shows the idea but is not real history.

Whether we need valid time is an open question that no decision settles. The repo has a field note on baselines (`notes/baselines-rot.html`); we did not read it for this chapter, so we do not say here what it argues.

**Left alone.** No SQL:2011 temporal tables (SQLite has none). No branches or merges of the whole store (the lab's fork experiment, `2/lab/4-fork.*`, copies state for what-ifs, decision 88). Git-style content hashes: 2.0 keeps a page's source keyed by hash (`code(hash, source)`), but the change log itself has no hashes (chapter 8).

**A caution on the claim in decision 80.** The 1.0 log permits deletes for the reset, so as-of reads are exact only if nobody has used the reset; the 2.0 tables refuse deletion.

## 6. Exercises

1. **Explain.** Give an example from a project where valid time and system time differ, and say which question a delay claim would ask.
2. **Try.** In SQLite, make a `changes` table with ten versions of three records. Write the as-of query above for N = 5, then write one that lists what changed between N = 5 and N = 9.
3. **Argue.** Is a baseline schedule better kept as a saved snapshot, or as a point on a valid-time axis? Think about who has to explain it to a new project controls person.

## 7. Sources

Checked by search 07DEC2026 where marked; the rest is as we remember it, unchecked.

- R. T. Snodgrass and I. Ahn, A taxonomy of time in databases, SIGMOD 1985, pp. 236-246: https://ulp.cs.arizona.edu/people/rts/pubs/SIGMOD85.pdf (checked by search 07DEC2026)
- R. T. Snodgrass, Developing Time-Oriented Database Applications in SQL, Morgan Kaufmann, 1999 (checked by search 07DEC2026; a PDF copy sits on the author's university server, but whether it is licensed for free distribution is unconfirmed).
- Kulkarni and Michels, Temporal features in SQL:2011, SIGMOD Record 41(3), 2012, pp. 34-43, DOI 10.1145/2380776.2380786 (checked by search 07DEC2026).
- Datomic, free licensing: https://blog.datomic.com/2023/04/datomic-is-free.html (checked by search 07DEC2026); Datomic documentation, https://docs.datomic.com/ ; Rich Hickey, The Database as a Value (talk, 2012).
- XTDB documentation, https://docs.xtdb.com/ ; XTDB repository https://github.com/xtdb/xtdb (MPL 2.0 for 2.x, checked by search 07DEC2026).
- Dolt: https://github.com/dolthub/dolt ; Fossil: https://fossil-scm.org/ ; Git: https://git-scm.com/book
- In the repo: `docs/DECISIONS.md` 80, 87, 88, 94; `2/lab/3-as-of.html`; `2/host/worker.js`.

Previous: [Chapter 2](02-02-event-sourcing.md). Next: [Chapter 4](02-04-local-first-crdt.md).
