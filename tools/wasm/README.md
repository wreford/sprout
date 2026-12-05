# C to WebAssembly

`bash tools/wasm/build.sh` builds `perf/vendor/kernels.wasm`, `kernels-simd.wasm` and `sqlite-taskiap.wasm` from the C here, with clang 18 and wasm-ld; our SQLite also needs wasi-libc (on Ubuntu: `apt-get install wasi-libc libclang-rt-18-dev-wasm32`). The .wasm files are committed: visitors never build anything.

- `kernels.c`: the engine's kernels (time.js, fmc.js, geo.js, the perf page's direct layout), no libc, no data, no stack, so they can run over SQLite's own memory.
- `sqlite.c`: our SQLite build's in-memory VFS and TaskIAP's SQL functions in C. Its compile options are in `build.sh`.
- `vendor/sqlite3.c`, `vendor/sqlite3.h`: SQLite's amalgamation, 3.54.1, public domain, from the npm package better-sqlite3 13.2.0 (`deps/sqlite3/`). Not ours.
- `vendor/sqlite3-wasm.c`: SQLite's own C for its browser JS (`ext/wasm/api/` at version-3.54.1, public domain). Not ours. With it `build.sh` also builds `engine/vendor/sqlite/sqlite3-taskiap.wasm`, the store's candidate: the same functions on every connection, run under the official `sqlite3.js` unchanged by `engine/sqlite-taskiap.js`, so opfs-sahpool keeps the files as it does now (each build reads the other's). Not switched on: on Chromium here it starts no faster than the official build and is about as big (403 KB gzipped against 406 KB; the JS, 179 KB, is the same), so the reason to switch would be the C functions, not start-up.
- `test.mjs`: every kernel against the JS it mirrors, to the bit, and our SQLite against the official build (`node tools/wasm/test.mjs`; the suite runs it). Decision 62 says what's kept and why.

## On the shelf

Still in `kernels.c`, built, and checked to the bit by `test.mjs`; no app loads them yet (decision 62).
- Working days (`wd_of`, `day_of_wd`, `add_work`): 2 to 3 times JS on a million days; worth loading when a calendar works on whole columns at once (a schedule of many thousands of activities rebuilt as one step). `add_work`'s one-step formula could also go into time.js.
- The triangle (`tri`): slower than JS alone; it pays inside the forward pass, and would alone only with SIMD over many draws.
- Metres between (`metres_between`): no faster here, since sine and arcsine call back into JS; in our SQLite (native libm) it is 4.8 times the official build, so load it there.
- The direct-layout reader (`sum_field`, and `field()` in our SQLite): 17 times the official build as an SQL function; worth loading if records move to the direct layout.
