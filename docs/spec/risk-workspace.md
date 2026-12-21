# Risk workspace

`2/apps/risk-workspace.html` is a specialist view of the shared `risks` records, not a second register. CORE can still inspect or update all fields. Existing records retain their IDs, list positions, arbitrary extra fields and audit history; the route accepts `project`, `show`, `date`, and `assessment`.

## Assessment vocabulary

- **Current**: existing `p` (likelihood rating), `i` (consequence rating), `cost` (conditional CAD amount), and `days` (conditional working days). This is what PATH reads today, regardless of whether a former treatment had already been applied. Do not backfill an inherent assessment from this rating.
- **Inherent**: optional `inherentP`, `inherentI`, `inherentCost`, `inherentDays`, before response. Unknown values remain unknown.
- **Target**: optional `targetP`, `targetI`, `targetCost`, `targetDays`, anticipated residual after response. It is not the actual/current residual until reviewed and explicitly copied into current. Never feed target values automatically to PATH. Copying an assessed target requires both ratings; missing target amounts leave current estimates unchanged. An explicitly assessed zero may be adopted as zero.
- `treatment`, `reviewDue`, and `reviewNote` supplement existing `response`, `owner`, `status`, and `trend`.

The matrix is 5×5, likelihood and impact independently rated 1–5, with numeric product and explicit bands. High is ≥15, moderate 8–14, low 1–7. An unrated pair remains outside the matrix. Rows include active watch/open items by default, with closed risks accessible through filters. KPI indicators use active records for selected project, while matrix and register use the current selected filters. Review as-at date defaults to the demonstration project status date; editing this analysis filter does not set any project's data date.

The expected-cost estimate uses PATH's `risk-chance` (category midpoints 0.1, 0.3, 0.5, 0.7, 0.9), not the older generic register's p/5 approximation. This is a sum of known conditional cost × likelihood; not reserve, P50/P80, or measured probability. Conditional workdays are never summed as forecast delay. Quantitative PATH events are non-closed risks with nonzero `cost` or `days`. Zero/missing impacts are not inferred from the ordinal score; a qualitative workface risk is not made into another independent event. A direct link to the earliest unfinished matching activity or WBS selects the PATH attachment; otherwise PATH uses project finish. Incoming links are shown as context without pretending that PATH uses them to attach a risk.

## Change path

The workspace reads its risks, projects, activities, position and revision from shared SQLite. The draft preserves unmapped fields; new links must resolve to a unique stored ID, while existing unresolved links are shown rather than silently removed. On review it validates the draft and displays exact before/after fields. A named reviewer commits one risk via `store.guardedWrite` using the source revision and position, keeping the event/change log. Any concurrent change invalidates the pending review. A missing durable store allows browse only. New records use unique IDs in the selected project. Existing records and target assessments are not modified by filtering, navigation, CSV exports, or drafts.

Tests: `node --test 2/apps/risk-workspace.test.mjs` exercises qualification, scoring, native probability alignment, staging, linked schedule targets and CSV. `tools/ui/risk-workspace-audit.py` exercises matrix drill-through, project risk record write/reload, target adoption, creation/linking, responsive layouts, and CSV in a disposable Chromium database.
