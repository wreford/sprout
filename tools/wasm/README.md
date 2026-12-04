# C to WebAssembly

`bash tools/wasm/build.sh` builds `perf/vendor/kernels.wasm`, `kernels-simd.wasm` and `sqlite-taskiap.wasm` from the C here, with clang 18 and wasm-ld; our SQLite also needs wasi-libc (on Ubuntu: `apt-get install wasi-libc libclang-rt-18-dev-wasm32`). The .wasm files are committed: visitors never build anything.

- `kernels.c`: the engine's kernels (time.js, fmc.js, geo.js, the perf page's direct layout), no libc, no data, no stack, so they can run over SQLite's own memory.
- `sqlite.c`: our SQLite build's in-memory VFS and TaskIAP's SQL functions in C. Its compile options are in `build.sh`.
- `vendor/sqlite3.c`, `vendor/sqlite3.h`: SQLite's amalgamation, 3.54.1, public domain, from the npm package better-sqlite3 13.2.0 (`deps/sqlite3/`). Not ours.
- `test.mjs`: every kernel against the JS it mirrors, to the bit, and our SQLite against the official build (`node tools/wasm/test.mjs`; the suite runs it). Decision 60 says what's kept and why.
