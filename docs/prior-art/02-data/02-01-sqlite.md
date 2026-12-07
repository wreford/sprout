# Chapter 1: SQLite as file format and engine, and in the browser

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

Most programs need to keep structured data between runs. The usual choices are a pile of files in a format the program invents, or a database server the program talks to over a network. SQLite is a third option: a database engine that is a library, with the whole database in one ordinary file. There is no server to install, start or secure. A program opens the file, runs SQL against it, and closes it. Because the file format is stable, documented and the same on every machine, the file itself can be the document a program saves, which is what the SQLite project calls using it as an application file format.

This is a good fit for a project tool for two reasons. Records, indexes, the change log and search tables sit together in one file that can be copied, emailed or opened in any SQLite tool. And a transaction either happens completely or not at all, even if the power goes out, which is the property a record of decisions needs most.

## 2. Where it came from

D. Richard Hipp started SQLite in 2000; Wikipedia gives the first release as 17AUG2000 (reported; not from sqlite.org's own pages). Hipp is reported to have designed it while working for a defence contractor on a US Navy contract, where he wanted a database that did not need a server to be running. The code is dedicated to the public domain, which is why it ends up inside phones, browsers and aircraft software. The project's team also wrote a short essay, the page named Appfileformat on the sqlite.org site, arguing that applications should use SQLite instead of inventing a file format. It lists the points that matter in practice: one file is easy to move, updates are atomic, content can be queried with SQL, old versions of a program can read newer files if columns are only added, and the format is stable and documented (the project says on its version-numbers and long-term-support pages that it plans to support the file format through at least 2050; the Appfileformat page itself was not seen to say so).

Write-ahead logging (WAL) arrived in SQLite 3.7.0, released 21JUL2010 (sqlite.org/wal.html). In the default rollback mode, SQLite copies pages it is about to change into a journal so it can put them back. In WAL mode it appends changed pages to a separate log file and readers keep reading the old pages, so one writer and many readers stop blocking each other. FTS5, the full-text search extension we use in chapter 6, shipped in 3.9.0 on 14OCT2015, at first marked experimental (the release log), and is switched on at compile time by SQLITE_ENABLE_FTS5.

SQLite in the browser has its own short history. Early browsers offered Web SQL, based on SQLite, which the W3C stopped as a standard (a Working Group Note of 18NOV2010) because every implementation used the same SQLite library and a standard needs independent ones. Then the SQLite team built an official WebAssembly build (the sqlite-wasm project) and, with the Origin Private File System (OPFS), a way to keep the file on disk, not just in memory.

## 3. How it works

**The file.** A database file is an array of fixed-size pages (4,096 bytes by default). The first 100 bytes are a header that begins with the text `SQLite format 3` and holds the page size, a file change counter and a schema version, among other things. Tables and indexes are B-trees stored in these pages. The SQLite team documents the format in full, which is why other programs can read the file without the library.

**Transactions.** `begin` and `commit` wrap changes. If anything fails, `rollback` puts back every page. This is what lets us say, in chapter 2, that an event loop turn is all or nothing: it is one SQLite transaction.

**In the browser.** The page cannot own a file the way a desktop program does. Two pieces make it possible. WebAssembly runs the C library compiled once for all browsers. OPFS is a private, per-origin file system the page can read and write quickly, with a synchronous API available inside a worker. SQLite's wasm build offers several ways to use it:

| Method | Needs | Notes |
|---|---|---|
| In memory | nothing | Fast; gone on reload unless you save bytes yourself |
| `opfs` VFS | cross-origin isolation headers (COOP/COEP), SharedArrayBuffer | Real locking; many connections |
| `opfs-sahpool` VFS | a worker only | No special headers; keeps files in a pool of pre-opened handles; one connection at a time, so tabs must take turns |

The sahpool trade is the one that matters to us: you give up concurrent connections and get a VFS that works on hosts that cannot send the isolation headers, such as static hosting.

**Example.** A small slice of what the repo's store does, in SQL:

```sql
create table records(kind text, id text, pos integer, data text, primary key(kind, id)) without rowid;
create table changes(n integer primary key, at integer, kind text, id text, data text, who text, turn integer);
begin;
  insert or replace into records values ('rfis', 'rfi-019', 7, '{"title":"Slab edge"}');
  insert into changes(at, kind, id, data, who) values (1765000000000, 'rfis', 'rfi-019', '{"title":"Slab edge"}', 'Sam');
commit;
```

Both rows exist, or neither does.

## 4. What it got right, and where it falls short

Got right: it is small, extremely well tested (the project publishes how many test cases it runs; we did not check the figure), has a stable file format, and has a public-domain licence with no strings. Using one file removes a whole class of install and security problems. SQL gives every tool a shared way to ask questions.

Falls short, for our purposes:

- It has one writer at a time. A page that wants several tabs to write needs a way to take turns; chapter 4 covers what we do.
- In the browser, durability depends on the browser's storage policy. Browsers may evict storage for sites not used for a long while, and private windows may have no OPFS at all (Safari private windows, as CLAUDE.md records). A file the browser keeps is not a backup.
- The wasm build is about 0.9 MB to download (decision 41 and the field note measured this), which is real on a phone.
- SQL is an old language with quirks (dynamic typing by default, null handling), and JSON in a text column is not checked by the database.

## 5. What TaskIAP took, changed or left alone

Checked in the repo on 07DEC2026.

**Took.** SQLite itself, unmodified, as the only engine for records (decisions 41 and 55). We run the official wasm build (3.54.1 per decision 41, and `tools/wasm/vendor/sqlite3.c` is the same version) in a worker, on the opfs-sahpool file system, with `preserveOnInitFailure: true` because the default deletes a database that fails to start (`engine/store-worker.js` line 46; CLAUDE.md gotchas). Where there is no OPFS, the same SQLite runs in memory and the database's bytes are saved to IndexedDB a second after each write (decision 55), with a banner that says nothing is kept beyond that.

**The reasons are measured, not assumed.** Decision 41 compared localStorage, sql.js (SQLite in memory, whole file saved each change) and SQLite in OPFS at 675 records, ten times and a hundred times that, in Chromium. One change kept took 8.7 ms in OPFS at the demo size and between 9 and 13 ms at every size, while localStorage refused at a hundred times and sql.js took 240 ms. The caveat is in the field note `notes/where-the-records-live.html`: Chromium numbers, with the iPhone to be measured. Decision 60 later measured it on the owner's iPhone: a small write took 2.5 to 3.1 ms when the database was opened per operation and 0.39 to 0.43 ms with it kept open.

**One store for everything (decision 80).** TaskIAP 2.0 has no database of its own; its worker opens 1.0's store through `engine/store-worker.js`. One file, `/core.db`, holds the records, the change log, the full-text index, the event queue, the pages' Sprout source (as versions) and the editor's drafts. The principle is in CLAUDE.md: SQLite is the source of truth for everything, and nothing writes records except through the loop. The practical result is that every reader (the SQL console, search, PULSE, the planning room) sees the same rows.

**Changed or added.** Tabs share the file by taking a Web Lock named `taskiap.store`; a tab that wants the store announces itself on a BroadcastChannel (`taskiap.store.turn`), and the tab holding it lets go a quarter second after its last operation or as soon as nothing is in hand (decision 60). The shape of the 2.0 tables is numbered in `pragma user_version` (`SHAPE` in `2/host/loop.js`, now 2); when it differs, a table whose columns do not match is renamed `<table>_before_shape_<n>` with its rows, never deleted (decision 78). We also use SQLite's authorizer to make SQL typed by a person read-only and to turn writes into proposals (decisions 44 and 51), and run an experimental build of our own SQLite with SQL functions in C (decision 62), which is not yet the store's because it has no OPFS file system.

**Left alone.** WAL mode is not something we configure; the repo does not set it (we found no `journal_mode` setting in `engine/store-worker.js`). The sahpool VFS has its own constraints. A SQLite check-in is reported to allow WAL with it only when `locking_mode=exclusive` is set, and older writing says no browser VFS supported WAL; we did not test it, so do not assume it. Litestream-style replication of the file is not used.

**What is ours.** Not SQLite and not the idea of one file. Ours is the discipline: a single store that every ring reads and writes only through the loop, a rule that the 2.0 pages are rows in it, and a shape number that sets aside old tables instead of deleting them. Decision 80's answers to its own seven questions were the assistant's, and the owner may overturn any of them.

## 6. Exercises

1. **Explain.** Why did decision 41 reject keeping the whole database in memory and saving it to IndexedDB after each change, even though it was simpler? Use the 100-times figures.
2. **Try.** Install any SQLite shell. Create the two tables from the example, insert a record and a change in one transaction, then force an error halfway (insert a duplicate key) and check that neither row exists. Then run `pragma journal_mode;` on the file.
3. **Argue.** The sahpool VFS allows one connection at a time and we hand the store from tab to tab. Is that a sound base for ten people on one giga project, or only for one person per device? Say what would change your mind.

## 7. Sources

Checked by search 07DEC2026 where marked; the rest is as we remember it, unchecked. Search results only; no page was opened whole.

- SQLite, Appfileformat page: https://www.sqlite.org/appfileformat.html (address given from memory; its text was not seen)
- SQLite, version numbers (support through 2050): https://www.sqlite.org/versionnumbers.html (checked by search 07DEC2026)
- SQLite, release 3.9.0: https://sqlite.org/releaselog/3_9_0.html (checked by search 07DEC2026)
- W3C, Web SQL Database Note: https://www.w3.org/TR/2010/NOTE-webdatabase-20101118/ (checked by search 07DEC2026)
- SQLite, Database File Format: https://www.sqlite.org/fileformat2.html
- SQLite, Write-Ahead Logging: https://www.sqlite.org/wal.html (checked by search 07DEC2026)
- SQLite, Public domain statement: https://www.sqlite.org/copyright.html
- SQLite WebAssembly, persistence (OPFS, opfs-sahpool): https://sqlite.org/wasm/doc/trunk/persistence.md (checked by search 07DEC2026)
- MDN, Origin private file system: https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system
- In the repo: `docs/DECISIONS.md` 41, 44, 51, 55, 60, 62, 78, 80; `docs/ARCHITECTURE.md`; `notes/where-the-records-live.html`; `engine/store-worker.js`; `2/host/loop.js`.

Next: [Chapter 2: Event sourcing and CQRS](02-02-event-sourcing.md).
