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
21. Sprout: a word it doesn't know has its "did you mean" suggestion worked out only if the word is ever reached (a
    program can name many words its host gives later). Compile of the scale-4 source in Node: 1,507 → 420 ms.
22. Sprout: a cell's source key (a serialization of its syntax tree) is worked out the first time it is asked for,
    not for every cell up front, where it serialized each nested cell again inside every cell around it.
23. The plan compiled for the Monte Carlo is one function (compilePlan) that the CPU and the GPU both read.
24. WebGPU: FMC on the GPU (gpu-fmc.js), one thread a run, in batches so its scratch space stays bounded; the plan
    packed into one buffer (WebGPU guarantees eight storage buffers a shader). Its answers agree with the CPU's
    statistically (scale 4: P50 within a day, P80 within a day, 100,000 runs). Measured only on SwiftShader (the test
    browser's software Vulkan), 100,000 runs in 19 s with the pipeline compile; a real GPU is the point of it.
25. The Gantt's 100k button: 100,000 runs on the GPU for a steadier P80, falling back to the CPU's 5,000 when there
    is no WebGPU.
Not done, and why: WASM SIMD. The hot loops that remain are memory-bound walks over typed arrays (FMC, the estimate)
or already WebAssembly (Manifold, the geometry); a hand-written SIMD module would add a build step for no measured gain.
26. (fix to 17) A kept component takes its colour from the code again on every rebuild, so Reset puts a part's own colour back.
27. Sprout model: the index of which field sits on which line is kept for the last source text, so a rebuild of the
    same code doesn't parse it a second time.
28. View: drawn when something changed, not every frame. Any call into the view, the camera moving, a pointer over the
    picture, or anything animating marks it; idle, it draws twice a second as a net. Idle draws: 60 a second → 2
    (a phone's battery, and the CPU free for the rest).

## Tooling
29. The performance dump (code menu, PIDE.perfDump()): measures the open model now (rebuild cached and fresh, Sprout's
    compile and parse alone, a frame, the tree, the estimate and its spread, CPM, the forecast, the clash test, an
    inspect), records every rebuild's phases (Sprout and geometry, show, tree, schedule, compiled or cached) and the
    page's long tasks, and writes Markdown with the machine, the model's size (draw calls included), a brief and a
    code map, copied and saved as a .md file, for a language model to read. Sprout reports its loads (compiled,
    cached, last compile time) for it. On Northshore 1 it points straight at the next work: 900 draw calls a frame
    (instancing), and the clash test (3.6 s) as the slowest thing measured.
