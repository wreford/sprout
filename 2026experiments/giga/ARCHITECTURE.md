# Architecture (01DEC2026)

How TaskIAP is put together, and where it is going. The decisions behind each part are in DECISIONS.md; the code is
in the source viewer (/source/), which draws this same picture.

## The rings

1. **CORE engine** (`engine/`, moving there from `workspace/`): the records and the only way to keep them. Everything an
   app needs to be correct, and nothing it needs to look right.
   - **The store**: SQLite, in the browser's private file system (OPFS), the source of truth for every record, with a
     log of every write (`changes`) for sync, audit and undo. `engine/store.js`, `engine/store-worker.js`. Decision 41.
   - **The event loop**: something happened, who listens, why-chains, a depth limit, loop detection. (`workspace/loop.js`)
   - **TRACE and permissions**: who did what, signed and chained; who may. (`workspace/trust.js`)
   - **Time and the schedule's maths**: dates, working days, the critical path. One of each. (to come: today Xtrůd and
     the planning room each keep their own)
   - **FMC**: the Monte Carlo engine and its workers. (`workspace/fmc.js`, `fmc-pool.js`; the worker is still in `parametricIDE/`)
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
- AI and procedures propose; people apply. TRACE keeps which.
- One of everything: one store, one loop, one TRACE, one calendar, one critical path, one Monte Carlo.
- Fewer lines, not cleverer ones: a move that adds code to remove duplication must remove more than it adds.

## Where things are now (01DEC2026)

| Piece | Now | Target |
|---|---|---|
| Records kept | SQLite (OPFS) via `engine/store.js`; localStorage only where OPFS isn't available | done |
| Event loop, TRACE | `workspace/` | `engine/` |
| Dates and working days | four copies (`parametricIDE/dates.js`, `schedule.js`, `plan-core.js`, `workspace/fmc.js`) | one, in `engine/` |
| Critical path | three (`parametricIDE/schedule.js`, `plan-core.js`, `workspace/fmc.js`) | one, in `engine/` |
| Monte Carlo | three (`fmc.js`, Xtrůd's `forecast`, the room's `chances`) | `fmc.js`, in `engine/` |
| Save log | two (CORE's TRACE, Xtrůd's `trace.js`) | TRACE over the store's change log |
| Planning room | `parametricIDE/` | an app over the engine |
| PULSE's link to CORE | an outbox in localStorage | the store's change log (sync later) |
