import { readFileSync } from 'node:fs';
import * as E from '../host/store-worker.js';
const here = f => new URL(f, import.meta.url), read = f => readFileSync(here(f), 'utf8');
globalThis.onmessage ??= null; globalThis.postMessage ??= () => {};
const warn = console.warn; console.warn = () => {};
const sq = await (await import('../../engine/vendor/sqlite/sqlite3.js')).default({ print() {}, printErr() {}, wasmBinary: readFileSync(here('../../engine/vendor/sqlite/sqlite3.wasm')) }); console.warn = warn;
const W = await import('../host/worker.js'); await W.prepare(async u => readFileSync(new URL(u), 'utf8'), new sq.oo1.DB(':memory:'));
const { seedRows, past } = await import('../demo/demo.js');
{ const rows = seedRows(null); E.write(W.store(), { put: rows.map(([k, id, r, pos]) => [k, id, JSON.stringify(r), pos]), seed: true, past: past(rows) }) }
const t0 = Date.now(), lap = s => console.log(s, ((Date.now() - t0) / 1000).toFixed(1) + 's');
const src = readFileSync(process.argv[2], 'utf8');
try {
const one = await W.opened('path', src, '2027-04-19', 'Priya Raman'); lap('opened ' + String(one).slice(0, 60));
const r = await W.sent({ on: 'try' }); lap('try');
} catch (e) { lap('THREW ' + e.message.slice(0, 300)) }
process.exit(0);
