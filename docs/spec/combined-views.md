# Combined views and demo parity

**Decision (20 Dec 2026):** TaskIAP is modular and integrated. A combined view is a query and interaction over one project store, not another database or two complete app dashboards placed beside each other. Use the apps' shared records, source IDs, project, spatial anchor and calendar; keep the owning app responsible for edits. A user should be able to begin with a project, activity, package or observation and change views without losing context.

## First views

| View | What it answers | Evidence and limits |
| --- | --- | --- |
| SITE + PATH | What is scheduled to develop at this location over time? | Canonical scheduling logic; baseline only where recorded. Interpolated model extent is not measured physical progress. |
| SITE + PULSE | What was observed here? | Recorded GPS and uncertainty, actual locally attached photos; unlocated reports stay visible without invented pins. |
| SITE + PACK | Which mapped work packages might overlap in space and time? | Recorded model/laydown bounds and activity dates; distinguish spatial-only, temporal-only and concurrent potential overlaps. No automated clearance or work release. |
| PULSE + PATH | What did the field report relative to the plan? | Explicit activity references are direct links; common WBS is context; unlinked observations stay separate. A photograph does not by itself establish completion. |
| ROUNDS + PACK | What needs a foreman's walkdown before planned execution? | Calendar-day or calendar-week T−3/T−1 offsets are explicit; source links and responsible owner go into the open action. A planned walkdown does not authorize work or establish a safe route. |
| SCOPE + PATH | What is the estimated cost of planned work, and when might it be incurred? | WBS and activity IDs link the estimate. Quantities and rates are explicit assumptions unless measured; budget, invoiced costs, model estimates and scenarios remain separate. Time phasing is a forecast, not an actual or an earned-value measurement. |

Additional views should earn a place by answering a real construction question. Keep the model or timeline dominant, with compact, contextual controls and details on demand. Phone portrait and landscape are first-class; do not reserve the useful screen for giant headers, duplicate controls, or idle empty panes. Avoid requiring a keyboard for ordinary photo capture.

## Demonstration-driven acceptance

The guided film's fictional Harbour Island scenario is intentionally isolated. Hands-on scenes can simulate a shift, but the capability being demonstrated should also exist in a working app using the project store. Do not silently substitute a prototype, demand an animation before normal use, or let a demo perform a real approval, completion, report issue, or work release. Distinguish a guided fixture from a person's data and show limitations (such as browser-local room participation, unconnected AI providers, missing local photo bytes or unmapped components) explicitly.

For a combined view or demonstration capability, verify:

- The actual entry route and source record links, not merely a stand-alone visual fixture.
- The same selected project, activity/package/observation and date context are carried when meaningful.
- A controlled test record or source edit updates the derived result, with original data preserved unless a person explicitly edits its owning tool.
- Missing dates, links, positions, photo bytes and source data remain missing; no invented evidence.
- Phone portrait, short landscape, desktop layout, and ordinary interaction without horizontal overflow.
- Existing deep links and underlying working tools remain usable after navigation cleanup.
- Demo narration and captions agree with what can actually be done; clearly distinguish local from cross-device collaboration.

CORE is the record workspace, not dozens of competing apps. Keep register actions available through CORE and direct deep links; reserve primary launcher entries for first-class workflows. Reporting and handoff should share the same data and source history, rather than fork into competing reporting systems.
