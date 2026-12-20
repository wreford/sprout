# SCOPE + PATH · Estimate workbench

SCOPE's source WBS budget is a rolled-up authorization context, not an estimate by quantity. PATH's canonical network can date explicitly allocated lines. Commitment values and invoice values are separate commercial measures, and component costs are estimates; none is combined with the WBS roll-up as if it were additional scope.

The first estimating pass provides:

- Project/WBS branch selected from the current browser's SQLite records. Descendant records are included once; ancestor commitments are not silently allocated into child scope.
- Stored WBS roll-up, commitment values, invoice values, and component estimates shown separately, with coverage counts. Forecast dates calculated using SITE + PATH's canonical PATH/Schedule worker and open-item rules; stored current dates explicitly identified if calculation fails. Baseline dates require source baselines.
- Browser-local draft rows, entered by the estimator: cost category, quantity, unit, rate, allowance %, basis and optional exact schedule activity. Standard first-unit rates are copied only on explicit selection; no implicit learning, market pricing, cost escalation, quantity invention or rate uplift.
- Draft base/allowance/total, difference to the stored WBS budget clearly labelled a draft comparison. Missing/invalid inputs excluded and counted.
- Monthly calendar-day straight-line distribution within each allocation activity (inclusive date edges, cents conserved), separately reporting unallocated amount and incomplete lines. Baseline/forecast selectable. Not an earned-value or cash flow forecast.
- CSV carries explicit assumption and schedule timing basis.

Draft estimates are local browser data, not a write to CORE's financial/control records. The empty store seeds the existing fictional demonstration in exactly the usual way.

Next depth: construction quantity takeoff and measured quantities by component/classification; cost codes and estimate assemblies with labour/plant productivity and standard-item rates; estimate revisions/approval and audit trail; working-calendar resource loading, time-related cost and escalation; forecast vs approved estimate and booked actuals; quantity reconciliation and uncertainty modelling using explicit ranges and correlation. No actual cost or measured quantity currently exists in the source WBS schema.

Regression: `node tools/scope-path-estimate-test.mjs` covers roll-ups, no cross-project leakage, zero values, missing dates, explicit unit/rate validation, inclusive month boundaries and cent conservation.
