# SproutSQL: results

These were measured in this container (Node 22.23, SQLite 3.54.1, Chromium 158 headless) on 1 December 2026, with
`node test.js --bench`. A time is one run unless a line says best of several, so expect ±20% between runs. Plain
Sprout 3 is the same language copy loaded the usual way, with no store: `load` the file, then read every field.

**The short version.** Everything works, and every check passes. SQLite as the truth costs about 1.7× on a cold
build. After a one-number edit, SproutSQL is a little slower than plain Sprout 3 on the demo model (60 ms against
49 ms) and 3.4× quicker at 10× (83 ms against 285 ms). The time goes on one thing: JSON. The model's assembly is one
519 KB row, because shared values are written out again everywhere they appear.

## The table

| # | Test | Result | Demo size | 10× |
|---|---|---|---|---|
| 1 | Sprout 3's language tests | **passed** | Fork: 399 of 399 reached pass. Through SQLite: 399 of 399 pass, with 3,073 values built, stored and read back from their rows. 28 tests are not reached (the game layer) | — |
| 2 | Persistence across processes | **passed** | Files, fields, log, deps and versions identical after the process exits and another opens the file. A build in the new process reruns 0 values (29 ms) | identical; 0 rerun (84 ms) |
| 3 | Site offices model, incremental | **passed** (no geometry) | Cold 104 ms (Sprout 3: 62). After `design-rise : 200 → 180`: 6 of 102 values rerun, 60 ms (Sprout 3: 49) | cold 716 ms (Sprout 3: 362). After the edit: 6 of 1,020 rerun, 83 ms (Sprout 3: 285) |
| 4 | Why is this value what it is | **passed** | `rise` back to `design-rise`, its line and the step that set it: 7 rows, 0.8 ms. `compound`: 70 rows, 2.3 ms | 1.5 ms; 11.5 ms |
| 5a | Errors are values | **passed** | One broken line: 2 error rows (the line, and `compound`, which reads it). The other 100 build. Fixing it reruns those 2 (41 ms). A step that fails partway leaves nothing | 2 of 1,020; 55 ms |
| 5b | A procedure stopped and restarted | **passed** | Killed (SIGKILL) inside its slow step and again while it waited. Each time it carried on from the step it was on, and each step's effects landed once | — |
| 6 | A column as a typed array | **passed** | 100k rows: row objects 38 ms, arrays into a `Float64Array` 14 ms, the column as one blob 0.4 ms. Sum over the array: JS 0.06 ms, wasm SIMD 0.024 ms, SQLite `sum()` 2.8 ms | 1M: 984 / 310 / 2.3 ms; sum 0.73 / 0.37 / 29 ms |
| 7 | FMC on WebGPU | **ran, on SwiftShader** (Vulkan on the CPU, not a GPU) | 100k runs: `fmc.js` 114 ms, WGSL 39 ms. float32 against float64: 0 runs differ | 1M runs: 816 ms against 392 ms. 1 run in 1M is a day later (cost +$1,800); P50 and P80 are the same |
| 8 | What-if on a savepoint | **passed** | 26 ms, against 52 ms to build a copy from nothing, or 51 ms to copy the file and rebuild | 65 ms against 552 or 114 ms |
| 9 | The constraint-logging procedure in Sprout over SQLite | **passed** | Same 62 holds in the same order all three ways. CORE's way 14.8 ms (3.6 ms again), plain JS 0.4 ms, SproutSQL 12.3 ms (1.3 ms with nothing changed, 4.9 ms after one record changes) | 620 holds; 33 / 1.0 / 15 ms (1.3; 9.8 ms) |

## 1. Sprout 3's language tests

`tests/lang.js` reads `../sprout3/test.js` and runs it three ways, each in its own Node process. It does not copy the
file. It points the file's `require`s at the copy being tested, and swaps the game layer for a stub that says it is
gone.

- **Sprout 3 as it is:** 427 pass, 0 fail.
- **The fork:** 399 pass, 0 fail, 28 not reached. 27 of the 28 play a game (`makeGame`, kits, keys, rewind, hot-swap,
  particles). One, `104 [| ...] is code, run later`, is a language test, but it comes after a game in the same block,
  so the block stops before it.
- **Through SQLite:** every `val` writes `result : …` to a file, builds it in a step, and formats the value decoded
  from its row. 399 pass, 0 fail, the same 28 not reached. 3,073 values went through the store: 2,368 numbers,
  365 JSON, 181 true/false, 155 text and 4 code. A code row is shown as its stored text.

The SQLite route found three differences, and all three are fixed:

1. **Map keys that look like whole numbers.** `[3, 1, 4, 1] frequencies` came back as `[1 : 2, 3 : 1, 4 : 1]`,
   because JSON objects put integer keys first. A cell with such keys is now stored as pairs.
2. **Money over $999.** `$1,234,567.50` didn't parse back from its text (the commas). Money is now stored without
   them.
3. **Notes.** What Sprout says while a value is built is kept on that value's row (`notes`). It was no longer reaching
   the log sink. It now reaches both.

## 2. Persistence

`tests/store.mjs` starts a child process. The child writes and builds the model into a file and prints everything the
database holds. Then the child exits. A second process opens the file, prints the same, and builds again.

| | Demo | 10× |
|---|---|---|
| Build, in its own process | 97.5 ms (the whole process: 306 ms) | 716 ms (1,367 ms) |
| Read everything back in a new process | 10.6 ms | 98 ms |
| Build again in the new process | 0 rerun, 29 ms | 0 rerun, 84 ms |
| Database | 1.4 MB, 103 log rows | 13.8 MB, 1,021 log rows |

Fingerprints hold across sessions: the new process reruns nothing.

## 3. The site offices model (`compound`), incremental

The model is the featured one in `parametricIDE/models.js`, built in Node with Xtrůd's vocabulary and default rates.

**What is not built.** The CAD kernel isn't used. A part is the record its cell writes, as Xtrůd's own Print reads
one. So the model's numbers, parts (as records), requirements, activities, risks and estimate inputs are built, but
its geometry is not. Three requirements need a measure of the geometry or the schedule (`gap-between`, `plan-area`,
`peak-workers`), and they stay open.

After a build, a results step writes a `requirements` table by SQL straight from the stored assembly (`json_each`).
It finds 27 requirements: 18 met, 3 not met, 3 open, and 3 that need geometry or the schedule. Requirement-201 (risers
of 180 mm or less) is not met at `design-rise : 200` (have 197.6) and met at 180 (have 172.9).

**Times, in ms.** At the demo size the model is 386 lines and 102 values. At 10× it is ten copies side by side
(3,860 lines, 1,020 values), with every name suffixed.

| | Sprout 3, demo | SproutSQL, demo | Sprout 3, 10× | SproutSQL, 10× |
|---|---|---|---|---|
| Cold build | 61.6 | 104.4 | 362 | 716 |
| The same text again | 2.5 (its compile cache) | 4.9 (0 rerun) | 16 | 35 |
| After reopening the database | — | 5.2 (0 rerun) | — | 34 |
| After `design-rise : 200 → 180` | 49.3 (the whole file compiled and run again) | 60.2 | 285 | 83 |

**What reran after the edit.** `design-rise`, `steps`, `rise`, `stair-run`, `stairs` and `compound`: 6 of 102, or
6 of 1,020 at 10×. The recursive query over `deps` found them, and its answer agrees with the fingerprints every time.
The program that ran held 9 units: the 6, plus 3 blocks of code they read (code is source, so it is compiled again).
40 values were lent from their rows.

**Where a cold build's time goes (demo).** Plan 9.2, compile 18.4, run 24.4, encode to JSON 38.5, write 10.9.

**The cost of storing a value.** Encoding plus writing averages 0.49 ms over a cold build's 102 values (0.22 ms at
10×). One value dominates: `compound`, a 519 KB row of 549 KB in all. After the edit, storing the 6 values averages
5.5 ms each, almost all of it `compound`. The next biggest rows are `stairs` at 11 KB and `crane` at 4 KB.

**Storage.** The database is 3.4 MB after the four builds in the bench (16.7 MB at 10×). The store only appends, so
each build of `compound` adds another half megabyte.

**Kinds of row (demo).** 49 numbers, 47 JSON, 5 code (the blocks, such as `site-trailer` and `toilets-for`) and
1 partial. `compound` is partial: it is a record that holds code (its `on-click` and `when` handlers), so those parts
are stored as text. The record can be queried, but a value that reads it has to build it again from source.

## 4. "Why is this value what it is"

`db.why(file, name)` is one recursive query. It walks the latest `deps` from a value back to the values it reads, and
gives each one's line, source, value, and the step (with its cause and who) that last set it. After the edit,
`why("rise")` gives:

```
rise (line 45) = 172.91666666666666, step 4: build after the stair change
  upper-floor (line 43) = 4150, step 2: build compound.sp
  steps (line 44) = 24, step 4: build after the stair change
    design-rise (line 23) = 180, step 4: build after the stair change
    upper-base (line 42) = 3950, step 2: build compound.sp
      office-height (line 16) = 3050, step 2: build compound.sp
      blocking (line 17) = 900, step 2: build compound.sp
```

The log row for step 3 holds the edit itself (cause: "the stair redesigned for a 180 mm rise"). `why("rise")` takes
0.8 ms at the demo size and 1.5 ms at 10×. `why("compound")` returns 70 rows in 2.3 ms and 11.5 ms.

The first version of `why` walked the views and took 93 ms at 10×. Looking up each value's latest version by its key
fixed that.

## 5. Errors, and a procedure that resumes

**A line that doesn't parse.** The bench breaks one line: `ramp-slope : ramp-length / (ramp-rise`.

- That line gets an error row, with its message and line.
- `compound` reads it, so it gets an error row too, saying that it reads `ramp-slope`, which has an error.
- The other 100 values build (1,018 at 10×).
- Fixing the line reruns exactly those 2 values: 41 ms (55 ms at 10×).

Units are split at the left margin, so an unclosed bracket can't swallow the rest of the file.

**A miss is not an error.** Under Sprout 3's decision 28, a miss gives false. The value is stored as false, with what
Sprout said kept in its `notes`.

**A step that fails partway.** The test runs one step that writes a file, builds it, and has an effect whose insert
can't land (no such table). Afterwards there is no new file version, no value, no log row and no step row: nothing of
it was applied.

**A procedure stopped midway.** The procedure is a file whose `steps` are records, each with a `do : [| …]` or an
`until : [| …]`. Each `advance` is one transaction: it carries out the step's effects and moves the run on together.

1. Step 1 notes the start. A child process ran it.
2. Step 2 is slow (about two seconds of Sprout). The child was killed with SIGKILL 0.4 s into it. Afterwards the run
   was still at step 2, and only "started" was in `notes`.
3. A new process carried on from step 2, finished it, and then waited at step 3 for an approval. It was killed again
   while it waited.
4. An approval was inserted, and a third process finished the run.

Each step's effects landed exactly once: `started`, `counted 40000000`, `approved by the project manager`. The run's
history is 5 versions, one per step.

## 6. Columns as typed arrays

`node:sqlite` has no columnar read. The times below are the best of 7 for fetches and the best of 21 for sums, in ms.

| | 100k rows | 1M rows |
|---|---|---|
| Rows as objects (`all()`) | 38.2 | 984 |
| … then copied into a `Float64Array` | 43.1 | 1,025 |
| Rows as arrays (`setReturnArrays`) into a `Float64Array` (`db.column(sql)`) | 14.0 | 310 |
| The column kept as one blob, read as a `Float64Array` view | **0.39** | **2.3** |
| Sum: SQLite `sum(x)` | 2.8 | 28.7 |
| Sum: JS loop over row objects | 4.2 | 50.9 |
| Sum: JS loop over the `Float64Array` | 0.061 | 0.73 |
| Sum: the same loop with four accumulators | 0.415 | 5.1 |
| Sum: wasm SIMD, `f64x2` (a hand-assembled 90-byte module) | **0.024** (plus 0.02 to copy in) | **0.37** (plus 0.63) |

All the sums agree. The `Float64Array` and the blob agree with the rows bit for bit.

## 7. FMC on WebGPU

**Does this Chromium offer WebGPU?** Only to a secure context: `about:blank` and `setContent` get no `navigator.gpu`,
so `bench/gpu-probe.cjs` serves a page from localhost.

- With no flags, there is `navigator.gpu` but no adapter.
- With `--enable-unsafe-webgpu`, alone or with `--enable-features=Vulkan`, `--use-webgpu-adapter=swiftshader` or ANGLE
  on SwiftShader, there is an adapter: vendor `google`, architecture `swiftshader`.

So WebGPU runs, but on Vulkan emulated on the CPU. These numbers are not a GPU's.

**The kernel.** The schedule is the model's own: 11 activities and milestones, their links, and 2 risks, read from the
built assembly. `engine/fmc.js` compiles it. The WGSL kernel runs one run per thread with FMC's own hashed dice (the
same fmix, the same seed/atom/run/slot), so run r is the same run in both. A JS copy of the kernel matches
`fmc.runRange` exactly on every run.

The kernel does less than `runRange`: no float pass backwards, no histograms, no weather. Its times are therefore an
upper bound on what the GPU would save.

| | 100k runs | 1M runs |
|---|---|---|
| `fmc.runRange` (float64) | 114 ms | 816 ms |
| WGSL on SwiftShader: dispatch and read back (shader compile 77 ms, once) | 39 ms | 392 ms |
| Runs whose finish differs (float32 against float64) | 0 | 1 (a day later; cost +$1,800) |
| P50 / P80 finish, mean cost | identical | identical |

The drift is small because lengths are rounded to whole working days. float32 only shows when a triangle draw lands
within about 1e-6 of a half day.

## 8. What-if on a savepoint

The what-if is one step:

1. `savepoint`.
2. Write the model with `design-rise : 180` and build it. Only the 6 affected values rerun.
3. Compare the requirements against the base. It finds requirement-201 going from not met to met.
4. `rollback to` the savepoint.

Afterwards, nothing new is in `field_versions`, and the file's text is as it was.

| | Demo | 10× |
|---|---|---|
| Savepoint, incremental build, compare, roll back | 26 ms | 65 ms |
| Build a copy from nothing, in memory | 52 ms | 552 ms |
| `vacuum into` a copy file, then rebuild incrementally | 51 ms | 114 ms |

All three find the same change.

## 9. The constraint-logging procedure, querying records directly

The procedure is `procedure-07`, "Log every constraint", in `workspace/sop-run.js`. The records come from
`workspace/data.js`. In SproutSQL they are loaded into `records(kind, id, pos, data)`, the shape CORE's store keeps,
through logged inserts.

| | Demo (244 records) | 10× (2,440) |
|---|---|---|
| CORE's way: each list made into Sprout values (`toSprout`), then the program run | 14.8 ms (3.6 ms again) | 33.2 ms (21.2 ms) |
| Plain JS filters | 0.42 ms | 1.04 ms |
| SproutSQL: query cells, built as a file | 12.3 ms | 15.0 ms |
| … built again, nothing changed | 1.3 ms (0 rerun) | 1.3 ms |
| … after one RFI is answered (an `update`, logged) | 4.9 ms (13 rerun) | 9.8 ms (13 rerun) |
| Loading the records (one logged insert each) | 4.7 ms | 29.5 ms |
| Holds | 62, identical in content and order all three ways | 620, identical |

The answered RFI drops out of the holds (62 → 61).

**Lines of code.** CORE's procedure is 15 lines of Sprout, and it needs 22 lines of JS in `sop-run.js` to make the
records into Sprout values (`toSprout`, `derived`, `hostIn`). The SproutSQL procedure is 14 lines and needs nothing
beyond the store. Each kind's test is a line of SQL written into a query cell:
`rfi : of ["rfis", "instr([st], 'Open') or instr([st], 'Draft')"]`. Plain JS is 9 lines.

**The catch.** Every query cell reads `records`, so any record change reruns all 13 values. A table is the unit of
dependency.

## What changed after the correction about Sprout 3

The first cut was built from spec sections 1–15, but already used none of Sprout 2's `:=`, dots or `{ }`. The
language copy is Sprout 3's own code, and its tests pass. After the correction:

- **The store only appends.** `file_versions`, `field_versions`, `dep_versions` and `run_versions` are only ever
  inserted into. `files`, `fields`, `deps` and `runs` are views of the latest version of each. A value that a build
  recomputes gets a new version. One that moves line gets a new version with the same value. A removed name gets a
  `removed` version. `db.at(file, name, step)` reads a field as it stood at any step (decision 13's parked idea).
- **Versions come from the log.** A table's version is now its last change in the log, instead of a counter table
  that was updated in place.
- **Sprout 3's cells don't change**, so a cell that takes no input is stored as data: its parts are values, worked
  out once. It is read with effects muted.
- **What hasn't changed: tables a program writes to.** `update` changes the current row there, and the log holds
  every version (before and after). Making those versioned too is the next step.

## What surprised me

- **JSON duplicates shared values, and that is the cost.** The assembly's activities each hold the activities they
  wait for, which hold theirs, and so on. A part is copied into every place it is added. So `compound` is 519 KB of
  JSON for a 31 KB program, encoding it is most of an incremental build, and each rebuild appends another copy.
- **SproutSQL beats plain Sprout 3 after an edit at 10×, and loses at 1×.** Sprout 3 compiles and runs the whole file
  again for any edit (285 ms at 10×). SproutSQL compiles 9 units and lends 40 values (83 ms). At the demo size the
  file is small enough that compiling it whole is cheaper than storing one big row.
- **The views of versions were fine for reading one row, and terrible in recursion.** The recursive `deps` query over
  the view took 690 ms at 10×, because the latest version was worked out again at each step of the recursion. Taking
  the latest deps into a table for the step brought it to 2.4 ms.
- **`json_extract` on a scalar from `json_each` is an error, not a null.** Use `json_extract(doc, r.fullkey || '.x')`.
- **WebGPU is only offered to a secure context.** The first probe said "no WebGPU" because the page was about:blank.
- **In V8, four accumulators made the sum 7× slower** than the plain loop. wasm SIMD was 2.5× quicker than plain JS.
- **The vocabulary has `x`, `y` and `z`**, so a test that read a missing field `y` quietly read the direction instead.

## Where it is slower or worse than plain Sprout 3

- **Cold build:** 1.7× slower (104 ms against 62 ms; 716 ms against 362 ms), mostly JSON encoding.
- **A build that changes nothing:** 4.9 ms against Sprout 3's 2.5 ms with its compile cache (35 ms against 16 ms at
  10×). Every unit is split and hashed, and the stored rows are read.
- **After an edit at the demo size:** 60 ms against 49 ms.
- **Space:** 3.4 MB for a 31 KB program after four builds, and it only grows, because the store appends.
- **Partial values:** a record that holds code (the assembly) can't be lent from its row. Anything that reads it
  builds it again.
- **The procedure** is 30× slower than plain JS at the demo size (12 ms against 0.4 ms), though quicker than CORE's
  way (14.8 ms) and almost flat at 10×.
- **Effects:** a cell whose unit names an effect word (`print`, `insert`…) is kept as code. A deeper effect, a
  function that prints called inside a list, is stored as the list of its answers. This is a heuristic.
- **Unnamed expressions:** a top-level expression that names nothing is not kept (there is no row to keep it in).

## What I'd change in the design

1. **Store values by structure, not as text.** Put each distinct sub-value once in a `values` table, keyed by its
   hash, and have records point at their parts' hashes. This removes the 519 KB duplication and makes each version
   cheap. It also gives early cutoff for free: fingerprint a value's inputs by their value hashes, so a recomputed
   value that comes out the same stops the rerun there.
2. **Make a field that is a cell a file of its own.** The assembly's 89 fields would then be rows with their own deps,
   and the stair edit would rerun `r-rise`, not the whole assembly.
3. **Keep a current table beside the versions.** A `current(file, name, step)` index, maintained in the same
   transaction, would replace the correlated `max(step)` views that recursion can't afford.
4. **Narrow query dependencies.** A table is too coarse a unit. Use the `kind` a query's SQL fixes, or SQLite's
   session extension to see which rows a step changed.
5. **Keep hot columns as blobs.** A column read as one blob is 400× quicker than row objects at 1M rows. Number
   columns that the hot paths read should be written that way as well as row by row.
6. **Version the tables a program writes to as well,** to finish making the store append-only.

## What I couldn't do, and why

- **Geometry.** I did not try to run `cad.js` in Node, so the model's three measures of geometry and schedule stay
  open, and parts are records, not solids.
- **Xtrůd's own schedule and estimate code** (`schedule.js`'s `plan`, `estimate.js`) were not run. The schedule
  appears only as FMC's input in test 7, read from the model.
- **A real GPU.** The container's Chromium has only SwiftShader, so the WebGPU numbers are a CPU emulating one.
- **Persistence in the browser.** The browser test runs on the wasm build in memory, as the brief asked. OPFS was not
  tried.
- **Sprout 3's event loop.** It went with the game layer. The procedure runner stands in for it: each event (each
  `advance`) is one step, one transaction.
- **Test 1's 28 game tests.** These are not run (the game layer is gone), and that includes one language test that
  sits behind a game in its block.
