// The stress kit's shared pieces (round 27): both engines with the library, a program run on either with what it printed
// and its last value, each heavy case in its own child process with a time limit and a memory cap (so a hang, a crash or
// running out of memory is a result, not the end of the run), the budgets, and the results file. Node only; the browser
// page (index.html) brings in what it needs itself. Made-up data only.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
export const here = new URL('./', import.meta.url), root = new URL('../../../', import.meta.url);
export const read = p => readFileSync(new URL(p, root), 'utf8');
export const BUDGET = { response: 100, background: 5000 };   // EVENT-LOOP.md rule 16: 100 ms for a response; seconds for background work

// the referee (core.js) and the compiled engine (compile.js), each with the library, rings 1 to 3
let engines;
export async function both() {
  if (engines) return engines;
  const S = await import('../../sprout/core.js'), C = await import('../../sprout/compile.js'), { library } = await import('../../sprout/rings.js');
  const lib = f => readFileSync(new URL('../../sprout/' + f, import.meta.url), 'utf8');
  const out = []; S.hooks.log = s => out.push(s); C.hooks.log = s => out.push(s);
  const L = { S: library(S, lib), C: library(C, lib) };
  return engines = { S, C, out, L, up: { S: L.S.up, C: L.C.up } };
}
// a program on one engine: what it printed and its last value (or 'stopped: …'), the time; a JavaScript error (not a
// Sprout one) is 'CRASH: …', the engine's own fault
export function runOn(e, k, src, { canon = false } = {}) {
  const E = e[k]; e.out.length = 0; const t = performance.now(); let last;
  try { last = E.show(E.exec(E.load(src), e.up[k]).last, 1, canon ? 1 : undefined) }
  catch (x) { last = x instanceof E.Fail ? 'stopped: ' + x.message : 'CRASH: ' + (x?.constructor?.name ?? '') + ': ' + String(x?.message ?? x).slice(0, 200) }
  return { out: [...e.out], last, ms: performance.now() - t };
}
export const said = r => [...r.out, r.last].join(' | ');

// a case run alone: node run.js --case suite name json, in a child with a time limit (and gently: nice, a memory cap)
const me = fileURLToPath(new URL('./run.js', import.meta.url));
export function child(suite, name, args = {}, { limit = 120000, mb = 2048 } = {}) {
  const t = performance.now();
  const r = spawnSync('nice', ['-n', '15', process.execPath, '--expose-gc', `--max-old-space-size=${mb}`, '--stack-size=984', me, '--case', suite, name, JSON.stringify(args)],
    { encoding: 'utf8', timeout: limit, maxBuffer: 256e6, killSignal: 'SIGKILL' });
  const ms = performance.now() - t, line = (r.stdout || '').trim().split('\n').filter(l => l.startsWith('{"result"')).at(-1);
  if (line) return { ...JSON.parse(line).result, wall: ms };
  if (r.error?.code === 'ETIMEDOUT' || r.signal === 'SIGKILL') return { hang: true, error: `no result in ${limit / 1000} s`, wall: ms };
  const err = (r.stderr || '').split('\n').filter(Boolean);
  return { crash: true, error: (err.find(l => /heap out of memory|Maximum call stack|Error/.test(l)) || err.at(-1) || `exit ${r.status}`).slice(0, 300), wall: ms };
}
export const timed = f => { const t = performance.now(), v = f(); return [performance.now() - t, v] };
export const timedAsync = async f => { const t = performance.now(), v = await f(); return [performance.now() - t, v] };
export const heap = () => { globalThis.gc?.(); globalThis.gc?.(); return process.memoryUsage().heapUsed };
export const ms = t => t == null || Number.isNaN(t) ? '—' : t < 10 ? t.toFixed(2) + ' ms' : t < 1000 ? t.toFixed(0) + ' ms' : (t / 1000).toFixed(2) + ' s';
export const MB = b => (b / 1048576).toFixed(1) + ' MB';
export function seeded(s) { return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

// results: one file, each suite's rows replaced when it runs again
const FILE = new URL('results.json', here);
export function keep(suite, rows, merge = false) {
  const all = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
  if (merge && all[suite]) rows = [...all[suite].rows.map(r => rows.find(x => x.name === r.name) ?? r), ...rows.filter(x => !all[suite].rows.some(r => r.name === x.name))];
  all[suite] = { at: new Date().toISOString().slice(0, 16), where: `Node ${process.versions.node}, the cloud machine (4 cores, shared with other agents' suites)`, rows };
  writeFileSync(FILE, JSON.stringify(all, null, 1) + '\n');
}
