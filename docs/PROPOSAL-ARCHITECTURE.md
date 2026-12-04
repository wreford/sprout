# Proposal: a server and a client, both in the browser (03DEC2026)

**Status: proposal, for the owner to read. Nothing here is built.** It comes out of a survey of how the apps talk
today, and a day of talking through the architecture with no sacred cows. Where it holds up, it replaces parts of
decisions 41, 42, 49 and 55 and ARCHITECTURE.md; each is named below. Sprout's side is the companion proposal,
`PROPOSAL-SPROUT-CORE.md`.

## In one breath

The browser holds a server and a client. The server is a worker: SQLite, the Sprout runtime, the event loop and
everything that runs by itself (procedures, the forecast, TRACE, search). The client is the page: the apps, as thin
UI. Between them is one message API, shaped so a real server can answer it later. Apps never talk to each other,
only to the server. Values have one format in memory, in SQLite, on the wire and under the hash.

## Why: what the survey found (03DEC2026)

The rule "apps talk only through records" isn't true yet.

- **Eleven imports between apps.** Xtrůd imports CORE's schedule store and planning room; CORE imports Xtrůd's
  models; PULSE imports CORE's `data.js`. The engine's FMC worker imports from Xtrůd (`schedule.js`, `estimate.js`),
  so the core ring depends on an app.
- **Side channels:** at least 15 localStorage keys shared between apps, each with its own `storage` listener; window
  globals (`PIDE`, which CORE drives through hidden frames; `TASKIAP`; `PulseShare`; `PulseTime`); who you are, kept
  in four places.
- **The event loop is an in-memory bus for one tab.** No events table, no subscriptions, no triggers that enqueue;
  every listener hears every event; Xtrůd, the room and PULSE neither emit nor listen. Other tabs' writes are
  broadcast, but CORE doesn't listen, so they appear only after a reload. Redraws are done by faking `hashchange`.
- **People apply, but not everywhere.** Xtrůd's model rows, PULSE's reports, procedures' automatic adds, the
  forecast and imports write with no event. The proposal queue lives in localStorage, not SQLite. 29 modules change
  one shared in-memory `db` and call `persist()`.
- **Code written twice:** TRACE signing (two chains, two IndexedDB stores), the XER reader, the Gantt, working days,
  QR, ZIP; small helpers many times over (eight `esc`, seven `slug`, five `money`).

SQLite isn't the problem; everything that goes around it is.

## The shape

| | The server (a worker) | The client (the page) |
|---|---|---|
| Holds | SQLite (the one truth), the Sprout runtime, the event loop | The apps, the editor, the 3D view |
| Does | Every read, write, rebuild, procedure, forecast, search, TRACE | Draws, takes input, sends requests |
| Never | Touches the page | Touches the store or another app |

- **One worker for every tab** (a SharedWorker): one database, one loop, one truth across tabs. Where there's no
  SharedWorker, one tab leads (Web Locks) and the others talk to it.
- **No build step.** The official `sqlite3.wasm` as shipped; Sprout compiled in the browser at run time (to JS now,
  to WebAssembly bytes written by the compiler later; WGSL text for the GPU). The repository stays plain files on
  GitHub Pages.

## The message API

A small set of requests, shaped like REST so that the sync server (SYNC.md) answers the same ones:

| Request | Gives |
|---|---|
| `read` (a kind, an id, a query) | Cells, as values |
| `run` (a command line) | Its result, or the change it would make |
| `propose` / `apply` / `undo` | The change in Changes waiting, and what applying it did |
| `listen` (kinds of event, ids) | A stream of events, until stopped |
| `edit` (a unit of Sprout source) | The values that changed, for live values beside each line |
| `who` | The one identity |

A person's own edit is an `apply` of their own change, so every write goes through one path and the loop hears it.

## The app standard

- **An app is a folder** with a manifest: its name, its icon, the kinds it reads, the kinds it proposes, the events
  it listens for, and its commands. The manifest is a cell, kept in the store, so "what touches RFIs" is a query.
- **Apps import nothing but the client API and one shared UI kit** (the record drawer, dates, lists, design
  tokens). No app imports another; no localStorage between apps; no window globals.
- **Every action is a command**, listed in the manifest, so the command line, menus and assistants share one way in.
- **The engine imports no app.** FMC's worker gets its schedule and estimate math from the engine, not from Xtrůd.

## Events

The rules in EVENT-LOOP.md stand. What changes is where they run and what feeds them:

- **Every committed change enqueues its event by a trigger**, in the same transaction (decision 49, finally built),
  into an events table. Subscriptions are rows. No change escapes the loop.
- **Errors are events.** The default handler logs a note; a host can rebind it (a model stops at the line; a game
  carries on).
- **The loop measures.** It counts and samples each step; the counts are derived rows, so "what's slow" is a query;
  hot code is sent to the optimizer when there's time (PROPOSAL-SPROUT-CORE.md).

## Values: one format

- **A value is a fixed layout of bytes**: typed memory, the same bytes in a SQLite blob, on the wire for sync, and
  under the hash. No JSON and no serialization layer.
- **Cells never change, so memory management is small**: values can't form loops (no cycle collector); nothing old
  points to something new; each loop step's temporary values live in an arena thrown away at the end of the step,
  except what the new state keeps; text is interned (equal text is one id).
- **The end of a step is the commit.** The values that survive a step go to SQLite; SQLite is the old generation,
  with the hot values cached in memory.
- **Zero-copy, without a custom build:** the Sprout heap lives inside SQLite's own wasm memory (`sqlite3_malloc`),
  writes bind blobs in place (`SQLITE_STATIC`) and reads use `sqlite3_column_blob` in place. Writing a page is still
  SQLite's own copy, which is the database doing its job.

## Live coding

Typing stays on the page and never waits. Each edit is one message: the worker compiles that one unit, reruns what
depends on it and sends back the values that changed. A half-typed line breaks only its own unit; the worker keeps the
last good one. Games and anything animated draw from the worker (`OffscreenCanvas`); Xtrůd's orbiting and grip
dragging stay on the page and send one message on commit. Budget: a keystroke to new values on screen in under 16 ms
for a 1,000-line model, under 50 ms at 10,000 lines, measured in the suite.

## Features that span apps (04DEC2026, talked through with the owner)

A feature more than one app needs is an engine service with a declared interface: the kinds it reads, the one kind
it writes. Apps author its inputs and show its outputs; the workflow over its outputs belongs to the people who do it.
If two apps would both compute something, neither does: the engine does, once.

- **Phasing (4D):** element rows from Xtrůd and element-to-activity links authored in Schedule give each element its
  lifespan; the model on any date is a query.
- **FMC:** reads constraints, cost lines and rates, risk events (to be defined), weather years and phasing; writes
  `forecast`. Schedule, Commercial, the cost of not acting, Home and Xtrůd read it and never compute their own.
- **Clashes, two kinds, both writing `clash` records with their fidelity:**
  - *Detailed*, in Xtrůd, part of the solver: exact solids to the millimetre, from the geometry kernel.
  - *Low fidelity, for AWP*: envelopes in space and time (crews' work areas, crane swings, laydown, access, exclusion
    zones). The owner: hard conflicts first; congestion can be derived from the same data later. First way: SQLite's
    R-tree in four dimensions (x, y, z, time), so one query finds every overlap. Later, when irregular shapes or
    congestion need it: a small C library of voxels at several sizes, as bitsets per time slot.
  - What counts as a clash is written by each project as procedure SOPs (clearances, crane swing, access), with hard
    overlap as the standard library's default rule. Reviewing clashes is an app.

## To check before relying on it

1. SharedWorker on iPhone Safari (back since Safari 16; test it).
2. `OffscreenCanvas` and WebGPU inside a worker on iPhone Safari (recent there; the fallback is a draw list sent to
   the page).
3. The keystroke-to-values number through the worker.
4. Refreshing typed views when SQLite's memory grows (one place, done right).
5. The private-window path: in-memory SQLite in the worker, as now.

## How we get there

A new skeleton built to this standard, with the apps moved in one at a time, each working before the next; the site
stays live throughout.

1. The worker: SQLite, the events table and triggers, the message API, one identity.
2. CORE's records over the API (the shared `db` and `persist()` go).
3. PULSE and Field reports over the API (their localStorage inboxes go).
4. Xtrůd split into modules (model, sketch and 2D, drawings, estimate, schedule) as clients; its save log becomes
   TRACE over the store's change log.
5. The planning room as an app.
6. The duplicates removed as each move lands (one TRACE, one XER reader, one Gantt, one QR, one ZIP).

Each step is published on its own, with the full suite, and must remove more lines than it adds.

## Decisions this would change

- **41, 55:** SQLite stays the one truth; it moves behind the worker's API, and the page holds no copy.
- **42:** the rings stay; "apps" become clients of the worker, with a manifest.
- **49:** triggers enqueue; built here.
- **ARCHITECTURE.md:** rewritten once this is agreed.

## Questions for the owner

1. The skeleton-and-move plan, rather than untangling in place?
2. The manifest as a cell in the store, or a file in each app's folder?
3. The order of moves above?
