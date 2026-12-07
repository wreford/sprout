# Chapter 4: Conflict-free replicated data and local-first software

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Two people edit the same project while one of them is in a basement with no signal. Later both copies must become one, with nobody's work silently lost. There are three broad ways to get there. Lock: only one person may edit at a time, so there is nothing to merge. Server decides: every change goes to one server that puts changes in order and rejects or rewrites the losers. Merge by design: make the data type itself so that any two copies merge to the same result in any order. The third is the idea behind conflict-free replicated data types (CRDTs).

Local-first software is a set of aims that fit this. The person's own device holds the working copy, so the app is fast and works offline, and a network, when there is one, is used to share and back up rather than to be allowed to work.

## 2. Where it came from

Operational transformation, the older technique behind early collaborative editors, needs a central server to order operations. Marc Shapiro, Nuno Preguiça, Carlos Baquero and Marek Zawirski formalized CRDTs in Conflict-free Replicated Data Types (SSS 2011) and a longer INRIA research report the same year, A comprehensive study of Convergent and Commutative Replicated Data Types (RR-7506, January 2011). Their key condition: if updates commute (or states form a join semilattice), replicas that have seen the same updates agree, without coordination.

Martin Kleppmann, Adam Wiggins, Peter van Hardenberg and Mark McGranaghan published Local-first software: you own your data, in spite of the cloud at Onward! 2019 (October 2019, pages 154 to 178; Ink and Switch). It names seven ideals: fast, multi-device, offline, collaboration, longevity, privacy, and user control. The paper uses CRDTs, with Automerge as its example library.

Implementations and products around this, with licences as the projects' own pages state them (checked by search 07DEC2026): Automerge (Kleppmann and collaborators; MIT, per its npm package); Yjs (Kevin Jahns; MIT, per its documentation); cr-sqlite (vlcn.io, Matt Wonlaw; MIT on the repository by one index, Apache 2.0 on its npm package by another, so unresolved), which adds CRDT merge to SQLite tables as a loadable extension; Litestream (Ben Johnson), which streams SQLite's WAL to object storage as a continuous backup, not a merge system (Apache 2.0 now; versions up to 0.3.3 were GPL 3); Replicache (Rocicorp), a client-side sync framework with a server that decides order (now in maintenance mode and free of charge, with its team's focus on Zero; its licence was not confirmed); PowerSync, which syncs a server database into on-device SQLite (client SDKs Apache 2.0 and MIT; the server is source-available under the Functional Source License, which is not open source, though one release note says it moved to Apache 2.0, unconfirmed); and ElectricSQL, which syncs Postgres data to clients (Apache 2.0). We did not read any of their code, and we do not port from any of them.

## 3. How it works

**A counter that merges.** A grow-only counter (G-Counter) gives each replica its own slot. A replica only adds to its own slot. The value is the sum of slots. Merging takes the larger value per slot. Any order of merges gives the same answer.

```
replica A: [A:3, B:0]      replica B: [A:2, B:4]
merge (max per slot):      [A:3, B:4]  -> value 7
```

**A text or a list.** Sequences are harder: each character gets a unique, ordered identity (Yjs and Automerge differ in the details) so that inserts by two people between the same two characters both survive in a deterministic order. Deleted items often stay as tombstones, which is why such documents only grow.

**A register.** For a single field, last-writer-wins (LWW) picks the change with the larger timestamp. It always converges, and it can throw away a person's edit without telling them.

**The server-ordered alternative.** Replicache and PowerSync-style systems keep the client's changes as a queue of mutations, send them to a server which applies them in its own order, and tell clients the result. This needs a server but allows rules (permissions, validation) that a pure CRDT cannot enforce.

## 4. What it got right, and where it falls short

Got right: convergence without a central coordinator is a real result, the local-first ideals are a clear checklist, and CRDT text editing is now in everyday use. Letting people keep working offline is a plain gain for sites with poor signal.

Falls short: convergence is not the same as correctness. Two CRDT-merged edits can each be valid and together mean nothing sensible (two people change the same column of a schedule in different ways, and both survive). CRDT histories carry metadata that can grow large. Permissions and validation are hard to do without a coordinating server. The Local-first paper itself lists open problems, including the one about what a user sees when a merge result is surprising. For records of record, such as an approved change order, a merge with no human review is the wrong default.

## 5. What TaskIAP took, changed or left alone

Checked in the repo on 07DEC2026. Be exact: very little of this chapter is built.

**Built today: several tabs sharing one local store.**

- Every browser has its own SQLite copy (chapter 1); that is the local-first part, and it works with no signal.
- Tabs share the one database through a Web Lock named `taskiap.store`; whoever holds the lock has the store; another tab asks on the BroadcastChannel `taskiap.store.turn`, and the holder lets go within about a quarter second of its last operation (decision 60; `engine/store-worker.js` lines 46 to 62).
- After writing, a tab names the kinds it wrote on the BroadcastChannel `taskiap.store`; the others read those kinds again and redraw (decision 82; for CORE `engine/store.js` line 15). A burst of a tenth of a second counts as one.
- Where there is no OPFS (Safari private windows) each tab has its own in-memory copy and nothing is shared; the banner says so (decision 55).

This is not replication. It is one database with taking turns, between tabs of one browser on one device. It involves no merge, no conflict and no network.

**Not built: sync.** `docs/SYNC.md` is headed Not built yet, a design dated 01DEC2026, and a search of the repo's JavaScript for WebSocket and Durable Object (outside vendored code) found nothing, and there is no server or sync folder. The design says:

- Each browser keeps its SQLite copy; one server keeps the shared copy and puts changes in order. Changes travel as entries from the `changes` log, not databases.
- The unit is the project (one ordered log each), under a portfolio that holds shared records.
- Merging is field by field, since records are JSON. The same field changed by two people: the one the server received first stands, and the other becomes a proposal in Changes waiting for a person to apply or drop. A deletion beats an edit, and the edit is kept as a proposal. Nothing is lost quietly.
- The server's sequence number orders events; each machine replays in that order (EVENT-LOOP.md rule 5). Changes from other machines are applied and shown, not acted on again by procedures (rule 7).
- The protocol is plain HTTPS with an optional WebSocket; the server can be a small program over SQLite or a Cloudflare Durable Object, host-neutral.

**How this relates to the literature.** It is the server-decides family (like Replicache and PowerSync), not CRDTs. The rule that losers become proposals, not silent overwrites, is the interesting part: it moves the conflict to a person, which fits the standing rule that AI proposes and people apply and avoids the last-writer-wins problem above. Whether it is new we cannot say; it resembles review-queue merges in other tools. The design does not use cr-sqlite, Automerge or Yjs, and nobody has tested it with two simulated browsers: SYNC.md's Order section lists that test as step 1.

**Things the design leaves open.** What happens to a change made offline against a record that the server has since deleted and whose later versions others built on. Whether a field-by-field merge is enough when two fields must agree (a start and an end date). How the TRACE entries stay verifiable across machines (chapter 8). How a record that was merged from three sources is shown in the time machine (chapter 3). None of these has a decision number.

**Left alone.** We do not use Litestream (nothing replicates the file) and have not written about backup beyond the banner telling people to save backups (EVENT-LOOP.md rule 15). A project file can be exported by hand, and a `.sqlite` file can be opened beside CORE (decision 51).

## 6. Exercises

1. **Explain.** Why does last-writer-wins always converge, and why is that not enough for a change order?
2. **Try.** Implement the G-Counter above in ten lines of any language with three replicas, merge them in two different orders, and show they agree. Then try a register with two timestamps that tie and decide how to break it.
3. **Argue.** SYNC.md lets the server's order break ties and turns losers into proposals. Is that better or worse than a CRDT for a project where ten people edit one schedule? Name the person who must act in each case.

## 7. Sources

Checked by search 07DEC2026 where marked; the rest is as we remember it, unchecked. Licences are from the projects' own pages as seen in search results; the LICENSE file must still be read before any use.

- Kleppmann, Wiggins, van Hardenberg, McGranaghan, Local-first software, Onward! 2019: https://www.inkandswitch.com/essay/local-first/ (checked by search 07DEC2026; DOI 10.1145/3359591.3359737)
- Shapiro, Preguiça, Baquero, Zawirski, Conflict-free Replicated Data Types, SSS 2011; and A comprehensive study of Convergent and Commutative Replicated Data Types, INRIA RR-7506, 2011 (the longer report titled Conflict-free Replicated Data Types is RR-7686): https://inria.hal.science/inria-00555588 (address given from memory)
- Automerge: https://automerge.org/ ; Yjs: https://yjs.dev/ ; cr-sqlite: https://github.com/vlcn-io/cr-sqlite
- Litestream: https://litestream.io/ (Apache 2.0, checked by search 07DEC2026) ; Replicache: https://replicache.dev/ ; PowerSync: https://www.powersync.com/ ; ElectricSQL: https://electric-sql.com/
- In the repo: `docs/SYNC.md`; `docs/EVENT-LOOP.md` rules 5, 7, 15; `docs/DECISIONS.md` 41, 55, 60, 82; `engine/store-worker.js`; `engine/store.js`.

Previous: [Chapter 3](02-03-immutable-bitemporal.md). Next: [Chapter 5](02-05-derived-data.md).
