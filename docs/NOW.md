# Now: what's in flight and what's next (17DEC2026)

Read after CLAUDE.md. One page. Fix it when it drifts; delete what's done.

## In flight
- **Round 39: publishing (17DEC2026).** The island, the takedown, taskiap.com on the dashboard, the saved line, with
  the test tools merged. The four checks that stopped it on 16DEC2026, each fixed:
  - What's-new card: the reactor item was taken down on purpose (decision 131), so 12 items; "The walkthrough, new"
    is one title with a comma in it, not a tag (the check now joins with " | ").
  - PULSE's late RFIs: it cited both; the check counted only ids like rfi-004, not rfi-hi-01.
  - Quick switcher: island records filled the 12 results for "ramp". The switcher now lists the project in view first
    (a portfolio's projects with it), then the rest (2/host/worker.js find).
  - Org chart: the company has 5 positions since the island's VP, development (decision 130): meant.
  - The Riverside pin for older checks now sits before the first part, so `--only` runs them as the full run does.
- **The list-style sample** (small text with popups, the toolbox talk): half built, set aside as a stash in the
  session's workspace; it folds into the design system (part 1, step 3 of the owner's plan).

## Test tools (17DEC2026)
- `node test.cjs --only "org chart"`: runs only that part. Words match a part's name first, then its code, comments
  and sentences (`--only org-chart.html` works). Repeat `--only` for more.
- `node test.cjs --at 3945`: the part holding that line of test.cjs.
- `node test.cjs --list`: the 22 parts. `--which`: what would run. Neither opens a browser.
- A failed check prints a second line: its part, and the first term of its `&&` chain that was false.
  `--plain` runs test.cjs as written, without that line.
- `tools/publish/precheck.sh <commit>`: in a scratch copy, merges the commit onto the live branch and runs only the
  parts the merge touches. A conflict shows in seconds. Pushes nothing. Then `vp.sh <commit> full` as before.
- The code: `parametricIDE/test-tools.cjs`. A part is a block guarded by `part("name")` in test.cjs; a new
  self-contained block of checks gets one.

## Next
1. The design system: one set of blocks, a gallery page, a check that fails on any colour or size outside the set.
2. A fresh session for PATH and FMC. It reads CLAUDE.md and this page, not the old session's history.
3. PATH and FMC, as agreed with the owner on 16DEC2026. Design pass first, read only, shown to the owner.
   - FMC is one shared service: one forecast record per project (decision 16), rerun on every change (decision 14),
     every app reads it. Today PATH runs the forecast inside its own page and TODAY reads it from PATH.
   - PATH takes all scheduling: Gantt, pull plan, baseline and variance, portfolio timeline, next three weeks,
     milestones. One menu entry. The old Schedule and Portfolio addresses open the matching view in PATH.
   - Dates show P50 to P80; each bar shows how often it ends up critical.
   - Home, milestones and the monthly report read dates and cost from the record. RFIs, submittals and change orders
     show what a day of delay costs.
   - The portfolio's finish comes from the same record: closes TODO 1.5. TODO 5.2 (FMC on every change) fits here.
   - WBS stays its own app, renamed SCOPE (name to follow). PATH reads it.
   - Jobs: (a) the forecast service and record first; then (b) PATH's views and the redirects and (c) the other apps
     moving to the record, side by side.
