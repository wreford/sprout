# Now: what's in flight and what's next (17DEC2026)

Read after CLAUDE.md. One page. Fix it when it drifts; delete what's done.

## In flight
- **Round 39: not saved.** Bootcamp naming and the list-style sample. It lives only in the workspace of the session
  "TaskIAP 2.0 demo walkthrough" (merged with the branch as 7f2b03a). It failed 4 checks in vp.sh on 16DEC2026, so it
  never reached GitHub. The branch's last push is e2c6e69. Save it first.
- **The four failing checks** (round 39 with the branch):
  - What's-new card: the "new" tag sits in a `<b>` inside an item, so the check counts it as an item. One item also
    looks dropped between One engine and Plan it (12 real items, the check wants 13). Owner: dropped on purpose?
  - PULSE, "? how many RFIs are late": says 2, cites 1. Cite every RFI it counts.
  - Quick switcher on a phone: the check didn't say which part failed (ramp, punch or Escape). Rerun it: the line under
    the failure now names the false term.
  - Org chart: the company shows 5 positions, the check wants 4. If the new position is meant, update the check; if
    not, find what added it.
- **Test tools: on branch `claude/taskiap-test-tools`, not merged.** Merge it after saving round 39 (below).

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
1. Save round 39, merge `claude/taskiap-test-tools`, fix the four checks with `--only`, then `precheck.sh`, then the
   full suite once through `vp.sh`.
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
