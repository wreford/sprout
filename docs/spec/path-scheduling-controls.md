# PATH scheduling controls

The construction-first schedule is one set of activity records, not a separate risk schedule, model schedule or resource schedule. Schedule Studio previews edits against the native Sprout CPM engine. PATH/FMC, Gantt, SITE development, and the schedule controls consume the same graph and project store.

## Implemented
- Four relationship types: FS (finish to start), SS (start to start), FF (finish to finish), SF (start to finish). Positive and negative integer working-day lag uses a common relationship offset in forward and backward passes and Monte Carlo. The inclusive finish convention retains existing FS and milestone date behavior.
- Start-no-earlier-than gates unstarted work. Finish-no-later-than limits backward-pass dates, producing negative float when the deadline cannot be met. It does not falsify the calculated finish.
- Studio has explicit planned dates, reported progress, actual start and finish, trade/crew and crew size, WBS, responsible planner, and budget/actual cost. Completed work cannot be rescheduled; cost and assignment metadata can be updated. Actual dates do not overwrite planned inputs.
- Named SQLite baseline snapshots, compare date variances and scope changes, optionally adopt a reviewed snapshot while archiving the previous baseline. No forecast dates are changed when adopting a baseline.
- Resource loading is daily forecast crew demand, summarized by week and trade. Capacity is an analysis input, not invented availability. The levelling proposal explores bounded moves on not-started tasks within float, calls native CPM for each candidate, rejects increased project finish/negative float, and requires explicit review and guarded commit. It is not a globally optimal solver.
- Quality checks identify missing logic, unresolved relationships, leads/lags, non-FS links, long/high-float work, deadline pressure, missing baselines and crew sizes. They are diagnostics, not compliance certification.
- The physical progress curve is weighted by baseline working days; only one reported actual point is shown. Earned value uses explicit activity budget/actual costs, tracks coverage, and assigns straight-line baseline planned value. No missing costs are silently replaced by zero.
- Editable planning CSV preserves stable activity IDs, allows staged bulk changes, and rejects cross-project, unknown or duplicate IDs, invalid dates, cyclic dependencies and malformed data. No project writes until preview and reviewer commit.

## Limits and follow-up
- One shared weekday calendar, no per-resource or mixed calendars, shift calendars, intermittent/suspended effort, or holiday imports yet.
- Started work uses progress override rather than P6 retained logic. Remaining duration is estimated from reported progress and planned duration; named multi-resource assignments, units/time, resource curves, labour rate tables, fixed-units/duration types and role levelling remain future work.
- Primavera XER/XML import/export, exact P6 resource/expense interchange, multi-project cross-dependencies and full EPS/OBS/security administration are not implemented. CSV is explicitly TaskIAP's own format.
- Scope/earned value reports are demonstration controls, not certified accounting or work authorization.

## Verification
Use the native reference tests in path-analysis-model.test.mjs, schedule-studio-model.test.mjs, the existing PATH WASM parity suite and the real browser UI audit. The source store is a fictional, disposable project during tests, never a visitor's project.
