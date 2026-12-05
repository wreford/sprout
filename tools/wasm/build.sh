#!/bin/bash
# Builds the WebAssembly in perf/vendor/ from the C here (README.md). Needs clang and wasm-ld (18 or later).
set -e; cd "$(dirname "$0")"; OUT=../../perf/vendor; mkdir -p $OUT
# the kernels: no libc, memory imported (its own, or SQLite's), no data and no stack (checked: they'd write over SQLite's)
K="--target=wasm32 -O2 -nostdlib -ffp-contract=off -Wl,--no-entry,--import-memory,--strip-all"
clang $K -mno-simd128 kernels.c -o $OUT/kernels.wasm
clang $K -msimd128 kernels.c -o $OUT/kernels-simd.wasm
! clang --target=wasm32 -O2 -msimd128 -S kernels.c -o - | grep -q __stack_pointer || { echo "the kernels use the stack"; exit 1; }
ls -l $OUT/kernels*.wasm
# our SQLite: the amalgamation (SQLite's, vendor/), no OS, in memory, small; TaskIAP's SQL functions in C (sqlite.c)
O="-DSQLITE_OS_OTHER=1 -DSQLITE_THREADSAFE=0 -DSQLITE_DQS=0 -DSQLITE_DEFAULT_MEMSTATUS=0 -DSQLITE_MAX_ATTACHED=125 -DSQLITE_TEMP_STORE=3
 -DSQLITE_ENABLE_FTS5 -DSQLITE_ENABLE_RTREE -DSQLITE_OMIT_LOAD_EXTENSION -DSQLITE_OMIT_DEPRECATED -DSQLITE_OMIT_SHARED_CACHE -DSQLITE_OMIT_WAL
 -DSQLITE_OMIT_UTF16 -DSQLITE_OMIT_PROGRESS_CALLBACK -DSQLITE_OMIT_COMPLETE -DSQLITE_OMIT_GET_TABLE -DSQLITE_OMIT_TCL_VARIABLE -DSQLITE_OMIT_AUTOINIT
 -DSQLITE_LIKE_DOESNT_MATCH_BLOBS -DSQLITE_MAX_EXPR_DEPTH=0 -DSQLITE_OMIT_TRACE -DSQLITE_OMIT_EXPLAIN -DSQLITE_OMIT_SEH -DSQLITE_UNTESTABLE
 -DSQLITE_OMIT_INTROSPECTION_PRAGMAS -DSQLITE_OMIT_COMPILEOPTION_DIAGS -DSQLITE_OMIT_DECLTYPE -DSQLITE_OMIT_AUTOVACUUM -DSQLITE_OMIT_AUTHORIZATION -DSQLITE_OMIT_SHUTDOWN_DIRECTORIES"
E=$(printf -- "-Wl,--export=%s " malloc free taskiap_functions sqlite3_initialize sqlite3_open sqlite3_close_v2 sqlite3_exec sqlite3_errmsg sqlite3_prepare_v2 sqlite3_step \
  sqlite3_reset sqlite3_finalize sqlite3_bind_double sqlite3_bind_text sqlite3_bind_blob sqlite3_column_double sqlite3_column_int sqlite3_column_type sqlite3_column_count sqlite3_libversion)
clang --target=wasm32-wasi -Oz -ffp-contract=off -mbulk-memory -nostartfiles -Ivendor $O sqlite.c vendor/sqlite3.c -Wl,--no-entry,--strip-all,--gc-sections $E -o $OUT/sqlite-taskiap.wasm
ls -l $OUT/sqlite-taskiap.wasm ../../engine/vendor/sqlite/sqlite3.wasm
# the store's SQLite: the same amalgamation and functions, under SQLite's own JS (engine/sqlite-taskiap.js). vendor/sqlite3-wasm.c is SQLite's
# (ext/wasm/api, 3.54.1, public domain): the C its JS expects, including sqlite3.c. SQLite's key-value VFS is the default (in memory, so
# no OS); opfs-sahpool, in its JS, keeps the files. Every sqlite3_ function is exported, as its JS binds them; memory comes from its JS.
S="-DSQLITE_OS_KV=1 -DSQLITE_WASM_EXTRA_INIT -DSQLITE_ENABLE_FTS5 -DSQLITE_ENABLE_RTREE -DSQLITE_ENABLE_MATH_FUNCTIONS -DSQLITE_DEFAULT_MEMSTATUS=0 -DSQLITE_MAX_ATTACHED=125
 -DSQLITE_OMIT_SEH -DSQLITE_OMIT_PROGRESS_CALLBACK -DSQLITE_OMIT_GET_TABLE -DSQLITE_OMIT_TCL_VARIABLE -DSQLITE_OMIT_SHUTDOWN_DIRECTORIES -DSQLITE_MAX_EXPR_DEPTH=0 -DSQLITE_UNTESTABLE"
clang --target=wasm32-wasi -Oz -ffp-contract=off -mbulk-memory -nostartfiles -Ivendor -fvisibility=hidden '-DSQLITE_API=__attribute__((visibility("default")))' $S sqlite.c vendor/sqlite3-wasm.c \
  -Wl,--no-entry,--strip-all,--gc-sections,--export-dynamic,--export=malloc,--export=free,--export=realloc,--export=__wasm_call_ctors,--export-table,--growable-table \
  -Wl,--import-memory,--initial-memory=8388608,--max-memory=2147483648,-z,stack-size=524288 -o ../../engine/vendor/sqlite/sqlite3-taskiap.wasm 2>&1 | { grep -v warning || true; }
ls -l ../../engine/vendor/sqlite/sqlite3-taskiap.wasm
