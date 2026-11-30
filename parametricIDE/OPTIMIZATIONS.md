# Optimizations, numbered

The owner asked (30 November) for a hundred optimizations: JavaScript, WASM SIMD and WebGPU where they help, improving
Sprout along the way. Each is measured on Northshore 1 at scale 4 (1,778 components, 1,382 packages, 1,407 estimate
lines) unless it says otherwise, in the test browser (software WebGL) or Node. Numbers before → after; answers are
the same before and after unless it says so.

1. FMC forecast, 5,000 runs: compiled once into typed arrays (lengths, links as flat arrays, risks by row, driver
   rows), each run plain arithmetic. 4,835 → 321 ms (15×). Same random draws in the same order: P50, P80 identical.
2. FMC with cost (time and cost in the same runs): the estimate compiled likewise, one pass a run. 11,008 → 501 ms
   (22×), identical results.
3. The forecast's finish spread: the working-day conversion done once per distinct finish, not once per run.
4. On-time share: compared as working-day numbers, with no conversion back to dates.
5. Cost spread, 5,000 runs: compiled typed arrays and driver lists per row. 2,590 → 177 ms (14×), identical P50/P80.
6. The tornado: each range's swing worked out directly (a row's change carried up by every markup, an allowance's by
   the markups after it), not by re-totalling the estimate twice per range. Identical swings.
7. Sprout: load keeps compiled programs by source and the names in reach (12 most recent): a rebuild with nothing
   changed skips parse, code generation and the JavaScript compile. Rebuild 1,632 → 280 ms. Each load still runs the
   program afresh. Sprout's own 368 tests pass.
8. Inspector: values printed only so deep and so long. A package's after list printed whole grew with the whole plan
   (each predecessor's own after list, and so on). Inspect hot-functional-test: 150,031 → 973 ms.
9. Inspector: the model is loaded once per version of its text (the image); each expression is a small program of its
   own with the model's names lent for that one load and taken back. 973 → 45 ms (31 ms again).
10. Where-used and where-defined: their patterns made once per name, not per line, and lines without the name skipped
    before any pattern runs.
11. Clash test: each mesh made a solid once per test, however many components share it (shared part geometry).
12. Clash test: sweep and prune along X instead of comparing every pair of 1,778 boxes.
13. Clash test: a pair whose boxes share less than the tolerance is passed over (its overlap can't be larger).
    With 11 and 12: 74,106 → 2,170 ms, and with the model's own clashes fixed (see IMPROVEMENTS.md) the test is clean.
14. Editor: only the lines that changed are drawn again (the unchanged run at the start and the end kept). A one-number
    edit of a 1,631-line model: paint 454 ms → under 15 ms.
15. Editor: the line-number gutter grows or shrinks by the lines added or removed, not redrawn whole.
16. Editor: marks (the selected line, the error, fresh lines) touch only the lines that carried or now carry one.
17. View: a component whose shape and colour are unchanged keeps its objects and materials across a rebuild and is only
    moved (1,778 components were made afresh, three materials each, every rebuild).
18. Schedule: where two crews share a place (clashes in time) is worked out when something asks, not every rebuild
    (51 ms a rebuild at scale 4).
19. Tree: a part's feature rows are built once a redraw, not once for every component of that part.
20. Tree: in an assembly of more than 40 components, components start shut and their rows are drawn only when opened;
    selecting a feature opens the first component that has it. Tree 169 → under 30 ms. A one-number edit at scale 4,
    synchronous: 1,743 → 1,243 ms.
