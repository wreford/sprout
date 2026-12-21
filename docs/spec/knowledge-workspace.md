# Project knowledge workspaces

The assumption and lesson registers are two views of CORE's existing SQLite records. They do not have a parallel source of truth. They provide task-specific workflows that a generic record editor should not have to imitate.

## Assumptions

A reviewer can find open assumptions by due date, owner, missing inputs or the stated consequences. Date urgency is calculated against the displayed project data date, not the device's clock. An overdue verification is still open; it does not become invalid by passage of time.

The stored dispositions remain `Open`, `Validated` and `Invalidated`. An explicit disposition change or material change to a previously disposed assumption requires the reviewer's reason. A non-open disposition requires a basis, accountable owner and consequence. The source record is changed in place, preserving any unknown fields. The latest review stores `reviewNote`, `reviewedBy` and `reviewedOn` on that record; SQLite's own version history retains earlier reviews. Updating a date or adding a link does not automatically dispose the assumption.

A follow-up is an actual CORE action against a selected existing work record, with owner and due date. The action's `from` references the assumption and its `links` references the target. It is not silently created on invalidation.

## Lessons

Lesson discovery searches the selected source library by category, text, recorded application status and, optionally, meaningful terms shared with a selected work record. The terms are visible. Matching is a candidate search, not a claim of applicability or a prediction.

Existing `applied` text is narrative, not a Boolean. In the Harbour Island seed, most such notes explicitly say implementation was proposed and not verified; other older notes name context only. The workspace distinguishes a proposed note, a legacy application note, no note, and dated application feedback. It never invents an approval or a completed status.

A planner creates a real linked `actions` record when a lesson is to be applied. To report what actually happened, a reviewer selects an existing work record, enters the dated change made and the observed result. This is appended to the existing lesson's `applied` narrative and links the actual target. If the reviewer explicitly selects a matching open follow-up action to close, the lesson update and the action becoming `Done` are one guarded transaction. A reported result is not independently verified.

## Shared behaviour

The page reads the records and the store revision in one SQL query; only the source, projects, schedule activities and action rows need their full JSON, while the link directory is compact. Links store existing record IDs or safe HTTPS addresses without fetching or embedding outside content. Missing or ambiguous IDs are not resolved by guessing. Both outgoing and actual incoming relationships are displayed. The generic CORE editor remains reachable for all fields.

Every mutation uses the shared `guardedWrite` transaction with its exact source revision and a named reviewer; existing row positions remain unchanged. A competing edit rejects the stale draft rather than overwriting it. No dependent action is updated without its explicit selection. The current store's durable mode is required for saving.

Routes:
- `2/apps/knowledge-workspace.html?view=assumptions`
- `2/apps/knowledge-workspace.html?view=lessons`

Both accept `project`, `show` (record ID) and `date`. Phone and landscape direct links display a record detail with Back to records, while desktop retains a split list and inspector. Source editing is kept below the lesson's actual application workflow.

Test with `node --test 2/apps/knowledge-workspace.test.mjs`. The Chromium audit `tools/ui/knowledge-workspace-audit.py --chrome /path/to/chromium` runs a disposable browser store, not the user's project. It checks actual writes, preserved positions, stale-source rejection and four viewport sizes.
