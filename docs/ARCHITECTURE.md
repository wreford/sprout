# Architecture (01DEC2026)

How TaskIAP (1.0) is put together, and where it is going. For TaskIAP 2.0, see 2/architecture.html (taskiap.com/2/architecture.html), kept up to date every round with a dated journal. The decisions behind each part are in DECISIONS.md; the code is
in the source viewer (/source/), which draws this same picture.

## The rings

1. **CORE engine** (`engine/`): the records and the only way to keep them. Everything an
   app needs to be correct, and nothing it needs to look right.
   - **The store**: SQLite, in the browser's private file system (OPFS), the source of truth for every record, with a
     log of every write (`changes`) for sync, audit and undo; in memory where there's no OPFS. `engine/store.js`,
     `engine/store-worker.js`. Decisions 41 and 55.
   - **The event loop**: something happened, who listens, why-chains, a depth limit, loop detection. (`engine/loop.js`)
   - **TRACE and permissions**: who did what, signed and chained; who may. (`engine/trust.js`)
   - **Time and the schedule's math**: dates and working days (`engine/time.js`, the only copy); the critical path
     (to come: Xtrůd and the planning room each still keep their own)
   - **FMC**: the Monte Carlo engine and its workers. (`engine/fmc.js`, `fmc-pool.js`, `fmc-worker.js`; the worker still runs Xtrůd's own forecast too)
2. **The engine's outer ring**: what runs on the records by itself, always proposing, never applying.
   - **Procedures (SOPs)**: written in Sprout, run by the procedures engine, approved by revision. (`sop-engine.js`, `sop-run.js`)
   - **The forecast service**: continuous FMC after every change. (`forecast.js`, `whatif.js`)
   - **The assistant's queue**: Changes waiting. (`ai.js`, `changes.js`)
3. **Apps**: actions, meetings and minutes, RFIs, the schedule, the budget, the planning room. Each full-featured on its
   own, standing on the engine and a small set of shared pieces (the record drawer, dates, lists, design tokens), never
   on another app and never on the shell. Not standalone pages.
4. **CORE UI**: the shell that hosts the apps: the menu, Home and what needs attention, the command bar. (`main.js`, `views.js`)
5. **Xtrůd**: the model, and only the model: Sprout to solids, the 3D view, drawings, BIM, quantities. It assumes the
   engine is there and keeps no schedule, owners, rates or log of its own. (moving: its schedule, Gantt, dates and save
   log are duplicates of the engine's)
6. **PULSE**: the field app. Standalone on a phone; it reads the engine's store on the same device to tag a report
   against real activities, even when CORE isn't open. Sync later; export by hand now.

## Rules that hold everywhere

- Engines talk only through records. An app never reaches into another app.
- AI proposes; people apply: by hand, through procedures they approved, or through AI they delegated to (decision
  59). TRACE names the person behind each change.
- One of everything: one store, one loop, one TRACE, one calendar, one critical path, one Monte Carlo.
- Fewer lines, not cleverer ones: a move that adds code to remove duplication must remove more than it adds.

## Where things are now (01DEC2026)

| Piece | Now | Target |
|---|---|---|
| Records kept | SQLite via `engine/store.js`, the only engine: in OPFS, or in memory (saved to IndexedDB, with a banner that says so) where OPFS isn't available; without WebAssembly CORE says it can't open. 2.0 has its own copy, `2/host/store-worker.js`, in its own database (OPFS pool `taskiap2`; decision 105), so 1.0 keeps its frozen one | done |
| Event loop, TRACE | `engine/loop.js`, `engine/trust.js` | done |
| Dates and working days | `engine/time.js`; the two date modules and about 25 one-line copies are gone | done |
| Critical path | three (`parametricIDE/schedule.js`, `plan-core.js`, `workspace/fmc.js`) | one, in `engine/` |
| Monte Carlo | three (`engine/fmc.js`, Xtrůd's `forecast`, the room's `chances`) | `engine/fmc.js` |
| Save log | two (CORE's TRACE, Xtrůd's `trace.js`) | TRACE over the store's change log |
| Planning room | `parametricIDE/` | an app over the engine |
| SQL | queries the store itself, read-only; changes are proposed (decision 44) | done |
| Search | an FTS5 index in the store, kept in step by every write; `search()` ranks records for the search box (decision 46) | done |
| PULSE's link to CORE | an outbox (email, share) and a field-reports record in the store for each report, raw fix kept (decision 52); CORE's Field reports app shows them, and a text-message dump pastes back in as proposals through PULSE's own reader, `pulse/share.js` (decision 57) | the store's change log (sync later) |
| GIS | one anchor per model in its Sprout; `engine/geo.js` for Xtrůd and the store's SQL functions; site rows, elements and R-trees in the store (decision 52) | QR tags placed by Xtrůd, scanned by PULSE |

## Next, in order

1. **One critical path**: `engine/` gets one forward and backward pass (finish-to-start, start-to-start, finish-to-finish, lags, gates, a calendar); Xtrůd's `plan`, the room's `cpm` and FMC's compile use it. Numbers must match today's to the day; the suite pins them.
2. **One Monte Carlo**: `engine/fmc.js` learns what Xtrůd's forecast does that it doesn't (drivers, link types, costing a run from an estimate), then Xtrůd's `forecast` and the room's `chances` call it. Their numbers will move (a different random stream); the decision records by how much.
3. **One log**: TRACE signs the store's change log; Xtrůd's save log (`trace.js`) becomes a view of it.
4. **The planning room** leaves `parametricIDE/` as an app over the engine.

Each step is published on its own, with the full suite, and must remove more lines than it adds.
