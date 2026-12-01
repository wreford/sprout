# SproutSQL

An experiment: Sprout 3 with SQLite as the single source of truth between steps. The deliverable is the numbers in
[RESULTS.md](RESULTS.md), not a product.

- **The language** is a copy of Sprout 3's (`sprout3.js`, `words.js`, `parse.js`, `stdlib.js`, `libs.js`,
  `kernels.js`, `sqlite-host.js` from `../sprout3/`). The game layer (`live3.js`, drawing kits, the sound libraries)
  is left out. So, wrongly, is Sprout 3's built-in event loop (decision 11): it lives in `live3.js` and went with it.
  Restoring it is waiting on a short design of its rules. Nothing else in the language changed.
- **The store** is `sproutsql.js` (about 480 lines). A step (a write, a build, a procedure step) is one
  transaction. A file's text, every field of the file's cell, what each one reads and every change are rows. Nothing is
  changed in place: each of `files`, `fields` and `runs` is a current table kept in the same step as its table of
  versions (`file_versions`, `field_versions`, `run_versions`), which is only ever added to.
- **Values are kept once, by their hash.** A number, text or true/false sits in its row. Anything else is a node in
  `vals`: JSON whose parts are inline when they are numbers, text or true/false, and `{ "$h": hash }` otherwise. A list
  of 32 or more numbers, or of records of numbers, is a node of one blob (a `Float64Array`). A file's text is kept as
  pieces in `vals` too, so an edit adds one piece.
- **A cell written as an indented block is split.** `stairs : part "Stair"` with its fields indented under it gives a
  row for each field (`stairs·treads`), with its own dependencies, and a row for `stairs` itself.
- **Builds are incremental, with early cut-off.** A field runs again when its source changed, or when something it
  reads came out different. One that comes out as it was stops the rerun there. Code (cells that take an input) is never
  stored: it is built again from its source.
- **Query cells.** `query "select …"` reads rows when it is worked out. The SQL it ran and a hash of the answer are kept
  with the value, and it runs again only when that answer changes. `insert [table, record]` and
  `update [table, where, changes]` are effects. They land as the step commits, and each row they write is also a row of
  `table@v`.
- **Retention.** `db.keep(step)` marks a step. `db.prune(days)` drops versions older than that, except the current ones,
  those in force at a kept step and those in force at the last step of each month, then the values nothing reaches.

```js
const Q = require("./sproutsql.js");
const db = Q.open("model.db", { env });       // env: names every program sees (a vocabulary); not stored
db.write("a.sp", "a : 2\nb : a * 10");        // one step
db.build("a.sp");                             // another: only what changed runs
db.value("a.sp", "b");                        // 20, read back from its row
db.why("a.sp", "b");                          // b, then a: each with its line, source and the step that set it
db.prune(30);                                 // keep 30 days of versions, then only what is current or kept
```

In a browser, use `new Q.Store(Q.wasm(new sqlite3.oo1.DB(":memory:")))` with the official wasm build in
`engine/vendor/sqlite/`.

## Running the tests

Node 22 or later (it has `node:sqlite`). Playwright's Chromium is needed for the browser test and the WebGPU test.
Without it, they say so and skip.

```
node test.js           # Sprout 3's language tests three ways, the store's tests, the browser test
node test.js --bench   # and every measurement in RESULTS.md, at the demo's size and at 10x
```

Or run any one of these on its own:

| File | What it covers |
|---|---|
| `tests/lang.js` | Sprout 3's `test.js`: as it is, on this copy, and with every value built through SQLite |
| `tests/store.mjs [copies]` | persistence across processes, why, errors as values, a procedure stopped and resumed, a what-if on a savepoint, and each of the second round's fixes |
| `tests/browser.cjs` | the store on SQLite's wasm build in Chromium |
| `bench/model.mjs [copies]` | the site offices model, cold and incremental, against plain Sprout 3, and the database's growth. `SPROUTSQL=path/to/sproutsql.js` runs it against another copy of the store |
| `bench/procedure.mjs [copies]` | the constraint-logging procedure: CORE's way, plain JS, and query cells |
| `bench/columns.mjs [rows]` | a column as a `Float64Array` against row objects, the store's hot column, and JS and wasm SIMD loops over it |
| `bench/fmc-gpu.mjs [runs]` | FMC's runs in WGSL against `engine/fmc.js`, float32 against float64 |
| `bench/gpu-probe.cjs` | whether this Chromium offers WebGPU, under each set of flags |
