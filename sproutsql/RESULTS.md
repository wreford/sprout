# SproutSQL: results

Measured in this container (Node 22.23, SQLite 3.54.1, Chromium 158 headless) on 1 December 2026, with
`node test.js --bench`. Other work was running in the container at the same time, so expect ±20% between runs.
In `bench/model.mjs` each time is now the median of 5, after one run to warm up, and each edit is a text not seen
before. "Before" is the first round's store (`git show 969309e:sproutsql/sproutsql.js`) run through the same bench
(`SPROUTSQL=… node bench/model.mjs`), so both columns were measured the same way, on the same day. Plain Sprout 3 is
the same language copy with no store: `load` the file, then read every field.

**A correction first.** The first round dropped Sprout 3's built-in event loop (decision 11) together with the game
layer, and used the procedure runner as a stand-in. That was wrong: the loop is core, and only the game-specific parts
(drawing, input devices, the frame library for games, sound) were meant to go. Restoring it, kept in SQLite, is
pending a short design of its rules (who listens to what, ordering, limits, remote events, long work). A draft that
passes its own tests is on the local branch `sproutsql-loop-draft`, not merged. Nothing about the loop changed here.

## The short version

All seven proposed fixes are in, and every test passes (34 store checks, 399 of 399 language tests through SQLite,
the browser test). The 519 KB row is gone: the assembly is now 89 rows of its own, and a value shared by many parts
is stored once. Against plain Sprout 3, SproutSQL is now quicker after an edit (5× at 10×, 3× at the demo size) and
on a rebuild with nothing changed (as long as the process has built the file before). It is still slower on a
cold build (1.2× to 1.5×), and slower than the first round on the first build in a new process, because there are now
three times as many units to read. The database is 4× to 22× smaller, and grows 40× to 100× more slowly.

## Before and after

Demo: 386 lines. 10×: ten copies side by side, 3,860 lines. ms unless marked.

| | Sprout 3 | Before | After | Sprout 3, 10× | Before, 10× | After, 10× |
|---|---|---|---|---|---|---|
| Units of dependency (values) | — | 102 | 292 | — | 1,020 | 2,920 |
| Cold build | 38 (first in process: 54) | 62 | 55 | 327 (403) | 760 | 471 |
| … of which encode + write | — | 20 | 13 | — | 257 | 104 |
| … JSON written | — | 560 KB | 74 KB | — | 5.5 MB | 273 KB |
| Rebuild, nothing changed (same process) | 1.8 (its compile cache) | 2.9 | **1.0** | 11.8 | 30 | **9.3** |
| Rebuild, nothing changed, database reopened | — | 5.5 | 4.2 | — | 32 | 34 |
| Rebuild, nothing changed, in a new process (test 2) | — | 27 | 41 | — | 104 | 138 |
| After `design-rise : 200 → 180` | 38 (the whole file again) | 55 | **12** | 327 | 85 | **62** |
| … values that ran | all | 6 of 102 (one was the whole assembly) | 23 of 292 | all | 6 of 1,020 | 23 of 2,920 |
| … bytes written | — | 530 KB | 16 KB | — | 530 KB | 16 KB |
| An edit whose value doesn't change (`toilets-each : 2 * 2`) | 38 | 2 ran (the assembly too) | 1 ran, 3.4 | 327 | 2 ran | 1 ran, 32 |
| Database after 1 build | — | 1.41 MB | 0.38 MB | — | 13.8 MB | 2.45 MB |
| Database after 11 builds (an edit before each) | — | 10.3 MB | 0.47 MB | — | 31.5 MB | 2.90 MB |
| … grown by, per build | — | 890 KB | 9 KB | — | 1.8 MB | 44 KB |
| … after pruning (keep 1 day, seen a month on) and vacuum | — | — | 0.34 MB | — | — | 2.26 MB |
| Fix a broken line (test 5) | — | 42 (2 ran) | 13 (3 ran) | — | 65 | 53 |
| What-if on a savepoint (test 8) | — | 34 | 15 | — | 72 | 64 |
| `why("rise")` / `why("compound")` (test 4) | — | 1.1 / 2.9 | 0.4 / 3.0 (260 rows) | — | 1.7 / 14 | 0.6 / 3.7 |
| Procedure: one record changes (test 9) | — | 3.6, 13 ran | 2.9, 3 ran | — | 8.7, 13 ran | 10.6, 3 ran |
| A hot column, 1M rows, as a `Float64Array` | — | 314 (rows as arrays) | 3.0 (its blob) | | | |
| `sproutsql.js` | — | 372 lines | 480 lines | | | |

## What each fix bought

1. **Values kept once, by their hash.** A number, text or true/false stays in its row. Anything else is a node in
   `vals`, whose parts are inline when they are scalars and `{ "$h": hash }` when not, so a part shared by many
   (an activity every later activity waits for, a part added in several places) is stored once. A hash is two cyrb53s,
   106 bits. Cold JSON fell from 560 KB to 74 KB (5.5 MB to 273 KB at 10×) and encode from 17 ms to 8 ms. Since a
   value already met in a step is known by what it is (a `WeakMap`), a value lent from its row and stored again inside
   a record costs a lookup, not a walk. **Early cut-off** comes with it: a value that comes out with the same hash is
   not a new version, and what reads it doesn't run. `toilets-each : 2 * 2` runs one value and stops. The file's text
   is kept the same way, as pieces (a line at the margin starts one), so an edit adds one piece, not a copy of the file.
   This, more than anything, is why the database now grows by 9 KB a build rather than 890 KB.
2. **A block's fields as rows.** A unit written as `name : head` with its fields indented under it is split into a
   row per field (`compound·r-rise`) and a row for the head, which reads all of them. A field reads its siblings and
   the file's names. The program for a build has the block as `fields·compound :` with each field that doesn't run
   lent as one line (`r-fence : compound·r-fence`), and `compound : assembly "Site Offices" fields·compound` after it.
   After the stair edit, 23 values run: the 4 of the stair's chain (`design-rise`, `steps`, `rise`, `stair-run`), 3 of
   the stair part's 13 fields and the part, 14 of the compound's 89 fields that read the stair (every requirement that `applies : [stair]`, the activities
   that install it, the milestones after them) and the compound. Not `compound·r-fence`. The stair's own requirement
   is a row SQL can read straight: `json_extract(j, '$.have')` on one small node, where the first round needed
   `json_each` over 519 KB. Three times as many units is also the cost: see below.
3. **A current table beside each table of versions.** `files`, `fields` and `runs` are real tables, written in the same
   step as `file_versions`, `field_versions` and `run_versions`. The views over `max(step)` are gone, and so is the
   temporary table the recursive query needed. `why` walks `fields.reads` (a JSON list per field) and takes 0.4 ms.
   Field changes are no longer written to `log` as well: their versions are their history (the persistence test's
   log went from 103 rows to 1).
4. **A query depends on its answer.** When a value runs, every `query` it makes is kept with it: the SQL, its
   parameters, a hash of the rows it got, and the versions of the tables it names. A build asks again only the queries
   whose tables have moved on, and runs a value again only when its answer changed. In the procedure, answering one RFI
   now runs 3 values (`rfi`, `holds`, `says`) instead of all 13. This is finer than by table or by kind: by the rows a
   query actually returns. The price is that every query over a changed table is asked again at the next build
   (10 queries: about 2 ms at 10×, which is why that row did not get quicker at 10×).
5. **Hot columns as blobs.** A list of 32 or more numbers, or of 32 or more records holding only numbers (Sprout's
   `NumberList` and `ColumnCell`), is one node holding a `Float64Array`, and comes back as the same kind of list. And
   `db.hotColumn(table, column)` keeps a numeric column as one blob beside its table, made again once the table has
   moved on: the first read costs what a read of the rows costs (405 ms at 1M), each one after it 3.0 ms (0.64 ms at
   100k). The model has no list that big, so this changes nothing in its numbers. It pays only where a column is read
   more often than it is written.
6. **Tables a program writes to are versioned.** `insert` and `update` write each row they leave behind to
   `table@v` as well (with the step, and `insert` or `update`), so a table's history is rows, not JSON in the log. One
   gap: a row put in by plain SQL has no version until the store writes it.
7. **Retention.** `db.keep(step, why)` marks a step. `db.prune(days)` deletes every version older than `days` unless
   it is the current one, or it was in force at a kept step or at the last step of a month (the snapshots). Then it
   deletes every value no version, event or file piece reaches (a recursive query over `json_tree`). Vacuum to give the
   space back. The test keeps the first build, makes two more edits, prunes: the kept step's `design-rise` and file
   text still come back, the current values are untouched, 83 values go, and a build afterwards runs nothing.

## Still worse than Sprout 3, and why

- **A cold build:** 55 against 38 ms (1.5×), and 471 against 327 ms at 10× (1.4×). Against Sprout 3's first load in a
  process, 55 against 54 and 471 against 403. Running the program is the same work in both. The rest is SproutSQL's
  own: reading every unit (7 ms; 25 at 10×), hashing and encoding 292 values (8 ms; 70), and writing their rows (5 ms;
  34). Content addressing made the last two small but not free.
- **The first build in a new process:** 41 ms against the first round's 27 (138 against 104 at 10×), and the same is
  true after reopening the database (34 against 32 at 10×). With nothing in memory, every unit is split, tokenised,
  parsed and hashed again before the store can see that nothing changed, and there are three times as many units now.
  Sprout 3 has no such case: it has nothing to keep.
- **An edit at 10× still costs 62 ms, and an edit that changes nothing 32 ms.** Running is 12 ms of it. Planning is
  32 ms: a new text means splitting and working out the dependencies of all 2,920 units again, although only one
  unit's text changed. Each unit's meaning is cached by its text, but the plan for the whole file is not reused.
- **Eight programs instead of one.** Early cut-off needs to know whether a value came out the same before deciding
  whether its readers run, so the stair edit runs in 8 waves, each its own small program (5 ms of compiling).
- **Code can't be compared.** A field that is code (a handler, a function) prints as `[cell]` whatever it closes over,
  so when one runs, what reads it always runs too. The compound holds 5 such fields, so it is partial, and anything
  that reads the compound builds it again.
- **Effects:** a unit that names an effect word is kept as code, as before. A heuristic.

## What I'd do next

1. **Keep the plan in the database.** The parse of each unit (its words, names, key) is a function of its text: store
   it in `vals` by the text's hash. A new process would then read the plan rather than parse 3,860 lines, and an edit
   would parse one unit. That is the first build in a new process and most of an edit at 10×.
2. **Refresh a query's table versions when its answer didn't change,** so the next build doesn't ask again.
3. **Compare code by its source and what it closes over** (the values of the names it reads), so a function whose
   inputs came out the same stops the rerun too.
4. **The event loop,** once its rules are agreed. The draft keeps each event as a row and each handler run as one step.

## The tests

| # | Test | Result |
|---|---|---|
| 1 | Sprout 3's language tests | **passed**: 399 of 399 on the fork and through SQLite (3,073 values stored and read back), 28 not reached (the game layer) |
| 2 | Persistence across processes | **passed**: files, fields, log, deps, versions and values identical in a new process; it reruns 0 |
| 3 | The site offices model, incremental | **passed** (no geometry): the table above; `rise` agrees with plain Sprout 3 |
| 4 | Why is this value what it is | **passed**: `rise` back to `design-rise`, its line and step: 7 rows, 0.4 ms |
| 5a | Errors are values | **passed**: one broken line gives 3 error rows (the line, `compound·r-ramp`, `compound`); fixing it runs those 3 |
| 5b | A procedure stopped and restarted | **passed**: killed inside its slow step and while it waited, it carried on; each step's effects landed once |
| 6 | A column as a typed array | **passed**: see below |
| 7 | FMC on WebGPU | **ran, on SwiftShader**: see below |
| 8 | What-if on a savepoint | **passed**: 15 ms; finds requirement-201 met; leaves nothing behind |
| 9 | The constraint-logging procedure as query cells | **passed**: the same 62 holds in the same order all three ways |
| 10 | The second round's fixes | **passed**: one node for the stair in two places; the stair edit runs `compound·r-rise`, not `compound·r-fence`; early cut-off; blobs read back; text at an earlier step; a query's answer as its dependency; `records@v`; the hot column; retention |

## 1. Sprout 3's language tests

`tests/lang.js` reads `../sprout3/test.js` and runs it three ways, each in its own Node process, pointing its
`require`s at the copy being tested and swapping the game layer for a stub.

- **Sprout 3 as it is:** 427 pass, 0 fail.
- **The fork:** 399 pass, 0 fail, 28 not reached. 27 of the 28 play a game. One, `104 [| ...] is code, run later`, is a
  language test behind a game in its block.
- **Through SQLite:** every `val` writes `result : …` to a file, builds it in a step, and formats the value read back
  from its row (now through its nodes). 399 pass, 0 fail. 3,073 values: 2,368 numbers, 365 JSON, 181 true/false,
  155 text and 4 code.

The first round's three fixes (whole-number map keys as pairs, money without commas, notes on the row and in the log)
still hold.

## 2. Persistence

| | Demo, before | Demo, after | 10×, before | 10×, after |
|---|---|---|---|---|
| Build, in its own process (the whole process) | 95 (305) | 115 (449) | 782 (1,382) | 548 (737) |
| Read everything back in a new process | 9.8 | 1.4 | 118 | 13.5 |
| Build again in the new process | 0 ran, 27 | 0 ran, 41 | 0 ran, 104 | 0 ran, 138 |
| Database | 1.41 MB | 0.38 MB | 13.8 MB | 2.47 MB |

## 3. The site offices model

As before, the CAD kernel isn't used: a part is the record its cell writes. After a build, a results step writes a
`requirements` table by SQL straight from the field rows (`REQUIREMENTS` in `bench/model.mjs`): 27 requirements. At
`design-rise : 200`: 17 met, 4 not met, 3 open, 3 that need geometry or the schedule (the first round reported 18 and
3 because it judged them at 180). Requirement-201 is not met at 200 (197.6) and met at 180 (172.9).

**Where a cold build's time goes (demo, after).** Plan 6.9, compile 10.6, run 19.9, encode 8.4, write 4.9.
**After the stair edit:** plan 3.4, compile 5.3 (8 programs), run 3.3, encode 2.1, write 0.6.

**Kinds of row (demo).** 49 numbers, 14 text, 219 JSON, 5 code and 5 partial (the compound, and records that hold a
handler).

## 4. "Why is this value what it is"

`db.why(file, name)` is one recursive query over `fields.reads`. After the stair edit, `why("rise")` gives the same
chain as before:

```
rise (line 45) = 172.91666666666666, step 4: build after the stair change
  upper-floor (line 43) = 4150, step 2: build compound.sp
  steps (line 44) = 24, step 4: build after the stair change
    design-rise (line 23) = 180, step 4: build after the stair change
    upper-base (line 42) = 3950, step 2: build compound.sp
      office-height (line 16) = 3050, step 2: build compound.sp
      blocking (line 17) = 900, step 2: build compound.sp
```

`why("compound")` now returns 260 rows (each field of the compound is a row) in 3.0 ms, 3.7 ms at 10×.

## 5. Errors, and a procedure that resumes

A broken line (`ramp-slope : ramp-length / (ramp-rise`) gives an error row on its line; `compound·r-ramp`, which reads
it, and `compound` get rows saying so; the other 289 build. Fixing it runs exactly those 3. A miss gives false with its
note on the row. A step that fails partway leaves nothing. The procedure is still the first round's runner
(`start`/`advance`), killed with SIGKILL inside its slow step and while it waited, carrying on each time, each step's
effects landing once. It is meant to move onto the event loop once that is restored.

## 6. Columns as typed arrays

Best of 7 for fetches, best of 21 for sums, in ms.

| | 100k rows | 1M rows |
|---|---|---|
| Rows as objects (`all()`) | 40.6 | 1,006 |
| Rows as arrays into a `Float64Array` (`db.column(sql)`) | 16.1 | 314 |
| The column kept as one blob, read as a `Float64Array` view | 0.19 | 2.4 |
| `db.hotColumn` the first time (reads the rows, writes the blob) | 19.3 | 405 |
| `db.hotColumn` after that | 0.64 | 3.0 |
| Sum: SQLite `sum(x)` | 2.8 | 28.9 |
| Sum: JS loop over the `Float64Array` | 0.061 | 0.72 |
| Sum: wasm SIMD, `f64x2` | 0.031 (plus 0.02 to copy in) | 0.36 (plus 0.61) |

All agree. In V8, four accumulators are still 6× slower than the plain loop.

## 7. FMC on WebGPU

Unchanged by this round (the store isn't involved), run again: Chromium offers WebGPU only to a secure context, and
only on SwiftShader, so these are a CPU emulating a GPU.

| | 100k runs | 1M runs |
|---|---|---|
| `fmc.runRange` (float64) | 91 ms | 844 ms |
| WGSL on SwiftShader: dispatch and read back (shader compile 75 ms, once) | 47 ms | 428 ms |
| Runs whose finish differs (float32 against float64) | 0 | 1 (a day later; cost +$1,800) |
| P50 / P80 finish, mean cost | identical | identical |

## 8. What-if on a savepoint

Savepoint, write `design-rise : 180`, build (23 values run), compare the requirements by SQL, roll back: 15 ms
(64 ms at 10×), against 59 ms to build a copy in memory (388 ms) and 32 ms to `vacuum into` a copy and rebuild (74 ms).
Nothing is left behind. Each step forgets the values it has met, so a savepoint rolled back can't leave the store
believing a node is there when it isn't.

## 9. The constraint-logging procedure, querying records directly

| | Demo (244 records) | 10× (2,440) |
|---|---|---|
| CORE's way: records made into Sprout values, then the program | 17.4 ms (2.1 again) | 27.2 ms (13.3) |
| Plain JS filters | 0.27 ms | 0.91 ms |
| SproutSQL: query cells, built as a file | 8.5 ms | 19.7 ms |
| … built again, nothing changed | 0.42 ms (0 ran) | 0.33 ms |
| … after one RFI is answered (an `update`, versioned) | 2.9 ms (3 ran; before: 13) | 10.6 ms (3 ran; before: 13) |
| Loading the records (one insert each, each versioned) | 2.5 ms | 19.7 ms |
| Holds | 62, identical all three ways | 620, identical |

## What surprised me

- **Splitting the assembly tripled the units, and that, not the values, became the cost.** Once values were small,
  the time went on reading 292 units, and on the first build in a new process it is now worse than before.
- **Code compares equal when it isn't.** Early cut-off nearly broke a test: a function whose closed-over value had
  changed prints the same `[cell]`, so a reader of it would have been skipped. Code now always counts as changed.
- **A function's queries need to be pinned to the value that called it.** Sprout 3's top-level fields are worked out
  lazily, one at a time when read, so reading them in dependency order attributes each query to the value that made it,
  with no separate program per value.
- **The file's text was the biggest thing left.** With values content-addressed, the next largest growth was the
  whole text written again on each edit (and twice more in the log). Keeping it as pieces fixed that.

## What I couldn't do, and why

- **Geometry**, **Xtrůd's own schedule and estimate code**, **a real GPU** and **persistence in the browser (OPFS)**:
  as in the first round.
- **Sprout 3's event loop:** removed in the first round by mistake; restoring it waits on the design of its rules.
- **Test 1's 28 game tests** are not run (the game layer is gone).
- **`sproutsql.js` got bigger** (372 to 480 lines), not smaller: splitting blocks, nodes and blobs, query answers,
  versioned tables and retention each cost 10 to 30 lines, and the views they replace were only a few.

## 04DEC2026: three speed outliers in the compiler, and what else was tried

A benchmark on 03DEC2026 found three places where Sprout was far slower than it should be. All three are fixed in
`sprout3.js`, with every answer the same. Measured on a shared cloud machine, median of 9 after 3 warm-ups, so the
numbers are indicative, not exact (other work was running; repeated runs of the real model moved by ±25%).

| | Before | After | Plain JS |
|---|---|---|---|
| Text-key lookup, 1e5 reads of a 1,000-field record | 111 ms | 4.5 ms | 0.8 ms |
| Tail recursion with two inputs, 1e6 steps | 51.5 ms | 5.0 ms | 0.5 ms |
| Generated JS, folds nested 7 deep | 737 KB | 2.2 KB | |
| Compile, folds nested 7 deep | 87 ms | 10 ms | |
| Generated JS, the 10,908-line compile benchmark | 2.01 MB | 1.65 MB | |
| Generated JS, all 20 Xtrůd models | 1.49 MB | 1.44 MB | |
| The site offices model, loaded and every field read (no kernels) | 44 to 76 ms | 49 to 76 ms | |
| Procedure-07 over 10× the records, run again (no kernels) | 23 to 68 ms | 23 to 41 ms | |

- **Lookup:** a record's shape scanned its keys one by one. Past 8 keys it now makes a Map the first time it is asked.
  Real records often have more than 8 fields (CORE's records, a model's parts), but on the model and the procedure
  the change is inside the noise: their reads mostly hit the inline cache, which skips the lookup.
- **Tail recursion:** a cell that calls itself in tail position with one value per input (`sq [n - 1, t + n]`) now
  runs as a loop: the call sets the next inputs and the step goes round, with no list or tail call built. Each step
  is still a call of its own, so a cell made in one step keeps that step's inputs. Any other call with a plain list
  of one value per input skips unpacking it. Today's models don't recurse (they use range and collect); 11 cells in
  the standard library do (graph walk, gcd, Bézier, grid search), and the store's procedure test does.
- **Nested code:** a cell sent to `xs fold` was written twice (once inline, in case `xs fold` gave true or false,
  and once as a cell); a known method that takes a value can't give either, so it is written once. A cell of parts
  only whose last part is one plain term is run from its slots, so its code is written once, not twice. Code that
  grew 3× per level of nesting now grows by a constant; on the real models it is 3% smaller.
- One test changed: the store's slow procedure step counted to 40,000,000 to take about a second, and now finishes
  in a tenth of that, so it counts to 600,000,000.
- Still to look at: with `kernels.js` loaded, compiling deep nesting still doubles per level (10 ms at depth 7,
  22 ms at depth 9; 1 ms without it), so something in the library's analysis repeats work.

**Optimizations on the shelf.** The owner's rule: switch a speed-up on only if it is about 2× on real code (the
models, the procedures, the library's list walks) or makes the code shorter. These are kept for the day real code
needs them.

- *f x straight to f* (built, off by default: `directCalls(true)`, or `SPROUT3_INLINE=1` in Node). A word given to
  a cell of one input and no fields of its own, where the word isn't a method of cells, is sent straight to the
  cell, skipping the checks for a field or method of that name. Safe because names are bound once, so `f` is that
  cell literal, and a cell's fields are fixed where it is written. 77 ms to 13 ms on a million calls without kernels;
  used 90 times in the models, 91 in the library, 16 in the procedures, but the site offices model and
  procedure-07 were no faster within the noise. Worth switching on when a procedure or library word calls small
  cells inside a loop that kernels.js can't fuse.
- *Constant folding* (not built). A field whose chain uses only literals and other constant fields, with
  arithmetic or text operators, is worked out at compile time and written as its value. Safe because names are bound
  once and before use, and these operators have no effects. Measured best case: a loop of a million steps adding
  `60 * 60 * 24`, 9.9 ms against 6.6 ms for adding a number (1.5×, without kernels; kernels already fuse it), and a
  model works each constant field out once anyway. Worth it if models grow loops over literal arithmetic that
  kernels can't fuse.
- *Field reads resolved at compile time* (not built). `p w`, where `p` names a record literal, becomes a read of
  slot k of p, with no lookup. Safe because a record's shape is fixed by its `:` fields and cells are immutable (a
  field with left would still be bound). Measured: a million reads, 15.7 ms (record) and 21.8 ms (cell) against
  6.6 ms for no read; real models read each field once, and the inline cache already makes a repeated read cheap.
  Worth it if a hot loop reads a constant record's fields.
- *A repeated subexpression worked out once* (not built). `(n * 3 + 1) * (n * 3 + 1)` computes `n * 3 + 1` once.
  Safe in a chain of pure operators on names, which can't change between the two. Measured: 8.5 ms for a million
  steps, a few percent above the same work written once. Worth it only for heavy numeric code written by hand.

**Tests.** `tests/optimize.js` (run by `node test.js`) runs 32 hand-written programs and 200 made at random from a
small grammar (numbers, names, arithmetic, small cells, loops, folds, records, tests, text, prints), each in a Node
of its own with the fast paths off, on, and on with the shelf switched on (`fastPaths(false)` now turns the
compiler's shortcuts off too), and requires the same fields, printed lines and log every way: 470 checks, all passing with and without kernels.js. The
edge cases: prints in order, a part read without running the rest, misses on their lines, a field named like a
method holding true or false, fewer values than inputs, a default input, a cell made in a loop step, two cells
calling each other, a million steps in flat stack. It also checks that each shortcut is taken where it should be.
