# Shared project views, not shared-looking copies

## User-facing model

- **PULSE** is the field log for observations, photos and notes. Map and timeline are alternate views of those same observations. ROUNDS plans work; it is reachable from PULSE and PACK, not a second report inbox. The old field-report register still exists in CORE for structured editing and inspection. The design articles are the Journal, not a field log.
- **ROUNDS** projects work-package T−3/T−1 checks and recurring preventative maintenance, monthly JHSC tours, operations checks and other walkdowns into one list. A named planner explicitly creates a real open CORE action. Its ID identifies the occurrence; re-opening the target reveals that action, not another save button. The existing action remains open until someone completes it in CORE. Capture in PULSE uses that action as the observation's source; it does not complete the action.
- The long interactive presentation remains Lab-only. Existing bookmarks and old register routes are retained; ROUNDS + PACK is the package-check mode of ROUNDS, not another app.

## Interfaces

| Module | Input | Output / invariants |
| --- | --- | --- |
| `engine/time.js` | ISO date string or stored timestamp | `dateMS` strict UTC date-only milliseconds (NaN if invalid); `validDate` boolean; `datePart` recorded calendar date, not timezone conversion; `shiftDate` calendar days, not working days. |
| `2/host/schedule-logic.js` | Stored activity `after` and `with` fields, comma-separated or arrays | FS and SS edges. Duplicates remain visible for validation. The canonical Sprout CPM engine remains the only forecast calculator. |
| `2/host/project-graph.js` | Project-scoped WBS rows and selected model's elements/components | Cycle-tolerant hierarchy; deterministic branch and ancestor enumeration. Geometry binding only on a unique exact stored name at both ends. Ambiguous records remain unmapped; no guessed link. |
| `2/host/field-events.js` | Shared register and capture messages, project ID | One observation per ID. Stored report wins. First valid attached message, metadata-only list queries, lazy project-scoped photo retrieval and bounded cache. Capture-only observations retained; unrelated conversation photos remain map-only. No inferred GPS. PULSE's native view follows the same rule. |
| `2/host/core-directory.js` | Record kind and ID | Select the exact owner record if supported, otherwise exact CORE detail. Field-facing observation links go to PULSE, register stays available. |
| `2/host/workspace-views.js` | Typed page context | Related views organized by family, project and selected record retained only where supported. Map/timeline share date, type, and photo filters; old timeline from/to URLs are accepted. |
| `2/host/csv.js` | Rows of scalar fields | Escaped CSV with spreadsheet formula protection, retaining numeric values and optional all-cell quoting. |

## Recurring checks

`round-plans` is the schedule rule, not an observation nor a new task register. Fields: ID, project, title, category, location/asset label, owner, instructions, first due, cadence (daily/weekly/monthly/quarterly/yearly), optional inclusive end date, active. Monthly dates use the original day-of-month, clamped in shorter months; it does not drift to the 28th. Projections use the chosen review date/horizon. "All package dates" shows 90 days of repeating checks; other windows and dates can be selected. No background notification or automatic approval exists in the browser-only model.

An occurrence uses stable `action-rounds-<plan-id>-<date>`; T-offset targets use a stable package/activity/offset ID. Both write to the ordinary actions register with source references. Revision-guarded transactions protect the reviewed source and duplicate occurrence. Pausing or changing a schedule does not alter existing actions. A PULSE note attached to a check stores `from` and `links` referencing the actual action. Capture and plan actions do not release work, authorize entry or mark inspection/compliance complete.

Source data and derived views remain separate. Geometry boxes are not surveyed surfaces or verified clearance. The goal is shared rules and fewer controls, not one oversized app or a second copy of project records.
