# Chapter 10: Offline and the edge

> **Draft, not a reference.** Outside facts were checked by web search only, on 07DEC2026; no source was opened in full, and some claims are from memory or unconfirmed (see this part's `CHECK-LOG.md`). Not legal, engineering or financial advice. Descriptions of other people's products and projects are the authors' reading of public sources and may be out of date. Statements about TaskIAP describe the repository on 07DEC2026; some things named here are decided or proposed, not built. © 2026 TaskIAP. Released under the MIT licence.

## 1. The idea

A construction site is a poor place for a network. Basements, tunnels, rural roads, a crane blocking the signal, a phone left in a truck: the person who needs to log a pour or a delivery is often out of reach of a server exactly when they have something to record. An application meant for that person has to work with no connection and catch up later. The word for this is offline-first: the copy on the device is the working copy, and the network is a convenience for sharing it.

Three questions follow. How does the page itself load with no network? Where are the records kept, and for how long are they safe? And how do two copies of the same project, changed apart, come back together?

## 2. Where it came from

- **Service workers.** A service worker is a script the browser runs in the background for a site, between the page and the network. It can answer requests from a cache it manages, so a page opens with no connection. The specification is the W3C's Service Workers; the first browser release was in 2015 (from memory). A service worker is registered by a page, has its own lifecycle (install, activate), and controls pages within its scope.
- **Progressive web apps.** Alex Russell and Frances Berriman described progressive web apps in 2015 (from memory): ordinary sites that can be installed to a home screen, open full screen, and work offline, by using a web app manifest (a JSON file giving the name, icons and start page) and a service worker.
- **Browser storage.** localStorage (a small key and value store, synchronous), IndexedDB (a larger asynchronous database), and the Cache API (for network responses). Browsers limit them and may clear them. A site can ask for persistent storage with `navigator.storage.persist()`. Safari in particular has had rules that clear script-written storage for sites a person has not visited for some days, and treats private browsing as a place where nothing should last (as reported in WebKit bug threads and press found by search 07DEC2026: tracking prevention deletes script-writable storage, IndexedDB and local storage among it, after seven days without a visit, and a 2024 WebKit thread says OPFS is unavailable in Private Browsing windows; the rules have changed over versions, so check current WebKit documentation).
- **The Origin Private File System (OPFS).** A part of the File System standard (WHATWG): each site gets a private area of files that it can read and write fast and that is not visible to the person. In a worker, a file can be opened with a synchronous access handle, which is what makes a database possible on top of it.
- **SQLite in the browser.** The SQLite project publishes an official build for WebAssembly. It can store its database in OPFS through two virtual file systems: one called opfs, which needs the page to be cross-origin isolated (a pair of response headers) and which gives real file locking, and one called opfs-sahpool, which keeps a pool of pre-opened files, needs no special headers, and allows one connection at a time. (From the project's documentation, as we understand it; decision 41 records the same facts.)
- **Sync.** Making copies agree after being changed apart is a field of its own. The main families: last writer wins, operational transformation, and conflict-free replicated data types (CRDTs), plus the older practice of version control, which keeps a log of changes and merges them. A reader who wants the field's landscape can start with the papers that introduced CRDTs (Shapiro, Preguiça, Baquero and Zawirski, 2011) (from memory).

## 3. How it works

**Offline loading with a service worker.**

```
page asks for /app.js
  service worker: is it in my cache?  yes -> answer from cache
                                      no  -> fetch from network, store, answer
```

On the first visit, the worker installs and fills its cache. On later visits the page opens with no network. When the site is updated, the worker must be told which cached files are stale, and getting that wrong is the classic offline trap: a person keeps an old version of the code for weeks.

**Records in a local database.** The page talks to a worker; the worker owns the SQLite database in OPFS; the page never touches the file. Writes are small transactions. Another tab of the same site cannot open the same database at the same time, so tabs take turns under a Web Lock and tell each other of changes over a BroadcastChannel.

**Merging.** Changes travel, not databases: each side keeps a log of what it changed since the last meeting, and sends it. The questions are what to do when two people changed the same field, and when one deleted what the other edited.

## 4. What it got right, and where it falls short

**Service workers and a manifest** give a site the feel of an installed app, with no store, no review and no download. They also make the site responsible for its own caching, and a stale cache is hard to see and hard to fix from outside.

**OPFS and SQLite** give a real, queryable, transactional database that survives a reload, with no server. They need a modern browser, a worker, and, for one of the two file systems, special headers that not every host can send.

**The browser's storage promises are soft.** A site can be cleared, a private window forgets everything, and a person's phone is not a backup. The person must be told.

**Sync** is the hard part. Whatever rule is chosen will surprise someone in some case, so the safest rule is the one that loses nothing and shows the surprise to a person.

## 5. What TaskIAP took, changed or left alone

**Where the records live.** Decision 41 (01DEC2026): CORE's records are kept in SQLite in OPFS (the opfs-sahpool file system of the official WebAssembly build, version 3.54.1 as the decision states), in a worker, one row a record plus a change log of every write. The alternative `opfs` file system was rejected because it needs cross-origin isolation headers which the site's host (GitHub Pages) cannot send. The owner's direction was to try SQLite as the source of truth and measure. The measure (Chromium, with the processor slowed fourfold): at 100 times the demonstration's size (67,500 records), localStorage refused, sql.js rewrote the whole file each change (240 ms), and SQLite in OPFS kept one change in 9 to 13 ms at every size. Loading every record into memory cost 2.8 s at that size, so at scale apps are to query, not load everything.

**Keeping the database open (decision 60, 04DEC2026).** Measured on the owner's iPhone on 03DEC2026, a small write took 2.5 to 3.1 ms when the store opened the database for each operation and 0.39 to 0.43 ms with it kept open. The worker now holds it open and lets go a quarter second after its last operation, or as soon as another tab asks, under a Web Lock, with a BroadcastChannel telling tabs.

**Safari's private mode and the in-memory fallback (decision 55).** Where a browser has no private file system (Safari's private browsing, an old browser), the same SQLite runs with the database in memory. A second after each write, and as the page is hidden, the database's bytes are saved to IndexedDB, and restored at the next start; closing a private window wipes them, as the browser intends. Each tab has its own copy, with no coordination. A banner on every CORE page says so (the text begins Your current browser setup lacks persistence and coordination between tabs) and offers Save a backup, the same `.sqlite` file as the SQL app's Export. This was the owner's direction: one engine everywhere, so every feature works the same in a private window, and say plainly when nothing lasts, rather than quietly keeping less. Without WebAssembly (Lockdown Mode turns it off) CORE says it cannot open. The localStorage path was removed.

**The page itself offline.** We must be exact here. The repository's root `sw.js` is a retirement script: on activation it deletes all caches except those beginning `sprout8-` (the games' own), unregisters itself and reloads its pages. CORE and the apps do not register a service worker, as far as we found; the games in folders such as `sprig/` and `lantern-keep/` register their own, for playing with no connection. So CORE is not offline-first at the page level: the records are local, but the page's code is fetched from the web (and held by the browser's ordinary cache). The route we do have for working with no network is the download (decision 58, 02DEC2026): the main site packed into one HTML file of about 4.6 MB, unpacked in the browser by `offline/single.js` using the browser's DecompressionStream, which runs the same files the site serves. From a file a worker of modules cannot start, so the store falls back to SQLite on the page, in memory with its IndexedDB copy and its banner. `manifest.webmanifest` makes the site installable (start URL, standalone display, icons). It is a base for a progressive web app that is not yet one.

**What we measured about the network.** In Measured on My Phone (03DEC2026, iOS 26 Safari) one plan lost: leave a SQLite file on a server and query it over the network a page at a time. On the phone it took 0.3 to 0.8 s for one 4 KB page, and fetching the whole 1.2 MB file about 1.8 s; once it was on the phone an indexed query took 0.7 microseconds. The conclusion in the note: download once, keep it, query locally. A second plan failed: one worker shared by every tab (a SharedWorker) got slower every run (123, 140, 226, 348, 349, 463 and 631 ms, and on the last run no answer within 3 s), for a reason the note says it did not know; the design does not depend on it, and the fallback is a worker per tab with one tab leading (measured next).

**Tabs and bursts.** Round 28 tested another tab's burst of 1,000 writes: the RFI app read again once and showed all 1,018 RFIs, settled in 2.3 s.

**The project as a file (queued).** A whole project as one file that can be opened, mailed and opened again is a queued step; we have not found it built or specified in a document. What exists today is close: the SQL app's Export and the banner's Save a backup give the database as a `.sqlite` file (decisions 51 and 55), and a `.sqlite` file opens beside CORE (decision 51). A reader of this chapter should treat the project-as-a-file as a plan.

**Sync (docs/SYNC.md, a design of 01DEC2026, not built).** Every browser keeps its own SQLite copy; one server keeps the shared copy and puts changes in order. Changes travel, not databases: the change log is what goes up and down, live when online and queued when not. The unit of sharing is the project (one ordered log, permissions by project) inside a portfolio. Merging is field by field because records are JSON: two people changing different fields both stand. If the same field is changed by two, the one the server received first stands and the other is kept as a proposal in Changes waiting, for a person to apply or drop; a deletion beats an edit, and the edit is kept as a proposal too. Nothing is lost quietly. TRACE entries travel with their changes. Procedures run only in the browser where the change was made; changes that arrive are applied and shown, not acted on again (EVENT-LOOP.md rule 7). The forecast is worked out the same from the same records everywhere (Chapter 4), so it is not synced. The protocol is plain (HTTPS for changes since n, with an optional WebSocket), the server is one small program over SQLite that can run on a Cloudflare Durable Object or any small host, and sign-in sits in front of the server. The first steps in its stated order: the merge rules and a reference server tested locally with two simulated browsers, then persistent storage and versioned shapes (decision 78 has the latter), then a host the owner chooses.

**Changed or left alone.** We did not build a CRDT; the merge rule is first-received-wins plus a visible proposal, chosen because nothing is lost quietly and because the AI-proposes rule already has a place (Changes waiting) for a conflict. We did not use a service worker for CORE. We did not adopt IndexedDB as a store of record (only as the snapshot in the in-memory fallback).

**What is ours.** The resolution of a conflict as a proposal for a person (it follows from decision 2, assistants propose and people apply), and the plain banner. Offline-first, change-log sync and a local SQLite are well-known patterns.

## 6. Exercises

1. **Explain.** Why do changes travel and not databases, in SYNC.md? What would go wrong if two browsers swapped whole files?
2. **Try.** Open CORE in a private window in a browser that supports it and look for the banner. Use Save a backup, then open the `.sqlite` file in any SQLite tool and list the tables.
3. **Argue.** CORE has local records but loads its code from the network. Should it register a service worker and be offline-first at the page level, given the risk of people running stale code? Name what you would test before deciding.

## 7. Sources

Opened: docs/DECISIONS.md (41, 51, 55, 58, 60, 78), docs/SYNC.md, docs/EVENT-LOOP.md, sw.js, manifest.webmanifest, notes/measured-on-my-phone.html, docs/rounds/28-stress-test.md.

Cited from memory, not re-checked in this session: the W3C Service Workers specification (https://www.w3.org/TR/service-workers/); the WHATWG File System Standard (https://fs.spec.whatwg.org); SQLite WebAssembly and OPFS documentation (https://sqlite.org/wasm); MDN pages on storage quotas and `navigator.storage.persist()`; Alex Russell, Progressive Web Apps: Escaping Tabs Without Losing Our Soul, 2015; Marc Shapiro, Nuno Preguiça, Carlos Baquero and Marek Zawirski, Conflict-free replicated data types, 2011.
