// Our SQLite build (tools/wasm/build.sh: FTS5, R-tree, JSON and TaskIAP's SQL functions in C) under SQLite's own JS:
// vendor/sqlite/sqlite3.js runs unchanged, opfs-sahpool and all; only its WebAssembly is swapped for ours, through the
// hook its start offers (instantiateWasm). Ours is built with clang and wasi-libc, not Emscripten, so the few WASI calls
// Emscripten's glue doesn't answer get a "not here" (52) and the clock reads Date.now(). Nothing loads this yet.
import init from "./vendor/sqlite/sqlite3.js";
export default (wasm = new URL("./vendor/sqlite/sqlite3-taskiap.wasm", import.meta.url)) => init({ print() {}, printErr() {},
  instantiateWasm(imports, done) { const mem = imports.env.memory, no = () => 52;
    const wasi = { ...imports.wasi_snapshot_preview1, fd_fdstat_set_flags: no, fd_prestat_get: () => 8, fd_prestat_dir_name: no, path_open: no, proc_exit: c => { throw new Error(`SQLite exited (${c})`); },
      clock_time_get: (id, precision, at) => { new DataView(mem.buffer).setBigInt64(at, BigInt(Date.now()) * 1000000n, true); return 0; } };   // the glue's own reads a stale view once memory grows
    const all = { env: imports.env, wasi_snapshot_preview1: wasi };
    (wasm instanceof URL || typeof wasm === "string" ? WebAssembly.instantiateStreaming(fetch(wasm), all) : WebAssembly.instantiate(wasm, all)).then(r => done(r.instance, r.module));
    return {}; } });
