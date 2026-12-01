# SproutSQL

An experiment: Sprout 3 with SQLite as the single source of truth between steps. The deliverable is the numbers in
[RESULTS.md](RESULTS.md), not a product.

- **The language** is a copy of Sprout 3's (`sprout3.js`, `words.js`, `parse.js`, `stdlib.js`, `libs.js`,
  `kernels.js`, `sqlite-host.js` from `../sprout3/`). The game layer (`live3.js`, drawing kits, the sound libraries)
  is left out. Nothing else in the language changed.
- **The store** is `sproutsql.js` (about 370 lines). A step (a write, a build, a procedure step) is one
  transaction. A file's text, every field of the file's cell, what each one reads and every change are rows. The store
  only appends: `files`, `fields`, `deps` and `runs` are views of the latest version of each.
- **Builds are incremental.** A field runs again only when its source changed, or when something it reads did. A
  recursive query over `deps` finds which fields those are. Everything else a dirty field reads is lent from its row.
  Code (cells that take an input) is never stored. It is built again from its source.
- **Query cells.** `query "select …"` reads rows when it is worked out. `insert [table, record]` and
  `update [table, where, changes]` are effects. They land as the step commits, and each one is logged.

```js
const Q = require("./sproutsql.js");
const db = Q.open("model.db", { env });       // env: names every program sees (a vocabulary); not stored
db.write("a.sp", "a : 2\nb : a * 10");        // one step
db.build("a.sp");                             // another: only what changed runs
db.value("a.sp", "b");                        // 20, read back from its row
db.why("a.sp", "b");                          // b, then a: each with its line, source and the step that set it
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
| `tests/store.mjs [copies]` | persistence across processes, why, errors as values, a procedure stopped and resumed, a what-if on a savepoint |
| `tests/browser.cjs` | the store on SQLite's wasm build in Chromium |
| `bench/model.mjs [copies]` | the site offices model, cold and incremental, against plain Sprout 3 |
| `bench/procedure.mjs [copies]` | the constraint-logging procedure: CORE's way, plain JS, and query cells |
| `bench/columns.mjs [rows]` | a column as a `Float64Array` against row objects, and JS and wasm SIMD loops over it |
| `bench/fmc-gpu.mjs [runs]` | FMC's runs in WGSL against `engine/fmc.js`, float32 against float64 |
| `bench/gpu-probe.cjs` | whether this Chromium offers WebGPU, under each set of flags |
