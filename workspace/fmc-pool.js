// FMC's workers: a pool sized to the machine, each one Xtrůd's fmc-worker.js (which keeps its old jobs and gains
// CORE's batches). A network is sent once per job; each batch is a range of runs. Where workers can't start (a page
// opened from a file, an old browser), the runs are worked on the page in small slices, so it never freezes.
// The door stays open for a GPU engine: anything with batch(C, key, from, to) can stand in for this pool.
import { runRange, priceGates } from "./fmc.js";

const mobile = typeof navigator !== "undefined" && /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent || "");
export const SIZE = Math.max(1, Math.min(mobile ? 2 : 8, ((typeof navigator !== "undefined" && navigator.hardwareConcurrency) || 4) - 1));
export const PHONE = mobile;
const pool = [], idle = [], queue = [];
let broken = typeof Worker === "undefined" || (typeof location !== "undefined" && location.protocol === "file:"), next = 1;
function make() {
  try { const w = new Worker(new URL("../parametricIDE/fmc-worker.js", import.meta.url), { type: "module" }), me = { w, key: null, job: null };
    w.onmessage = ({ data }) => { const j = me.job; me.job = null; if (j && j.id === data.id) data.error ? j.no(new Error(data.error)) : j.ok(data.result); free(me); };
    w.onerror = e => { e.preventDefault && e.preventDefault(); const j = me.job; me.job = null; broken = true; if (j) j.retry(); };
    return me; } catch (e) { broken = true; return null; }
}
function free(me) { const q = queue.shift(); if (q) send(me, q); else idle.push(me); }
function send(me, j) { me.job = j; let msg; if (j.task) { msg = { id: j.id, ...j.task }; } else { msg = { id: j.id, kind: "batch", key: j.key, from: j.from, to: j.to }; if (me.key !== j.key) { msg.net = j.C; me.key = j.key; } } try { me.w.postMessage(msg); } catch (e) { me.job = null; broken = true; j.retry(); } }
// on the page, in slices of 250 runs, giving the page a turn between them
async function onPage(C, from, to) { const parts = []; for (let a = from; a < to; a += 250) { parts.push(runRange(C, a, Math.min(to, a + 250))); await new Promise(r => setTimeout(r, 0)); }
  if (parts.length === 1) return parts[0];
  const n = to - from, out = { from, to, finish: new Float64Array(n), cost: new Float64Array(n), crit: new Uint32Array(C.n), hist: new Uint32Array(parts[0].hist.length), fin: new Uint32Array(parts[0].hist.length) };
  for (const p of parts) { out.finish.set(p.finish, p.from - from); out.cost.set(p.cost, p.from - from); p.crit.forEach((v, k) => { out.crit[k] += v; }); p.hist.forEach((v, k) => { out.hist[k] += v; }); p.fin.forEach((v, k) => { out.fin[k] += v; }); }
  return out; }
// one batch: runs from..to of the network C (key names the network: same key, same network)
export function batch(C, key, from, to) {
  if (broken) return onPage(C, from, to);
  if (!pool.length) for (let i = 0; i < SIZE; i++) { const m = make(); if (!m) break; pool.push(m); idle.push(m); }
  if (!pool.length) return onPage(C, from, to);
  return new Promise((ok, no) => { const j = { id: next++, C, key, from, to, ok, no, retry: () => onPage(C, from, to).then(ok, no) };
    const me = idle.shift(); if (me) send(me, j); else queue.push(j); });
}
// every open item of a network priced, off the page's thread (on the page, in one go, where workers can't start)
export function price(C, comps, runs, n, key) {
  const here = () => new Promise(r => setTimeout(r, 0)).then(() => priceGates(C, comps, runs, n));
  if (broken) return here();
  if (!pool.length) for (let i = 0; i < SIZE; i++) { const m = make(); if (!m) break; pool.push(m); idle.push(m); }
  if (!pool.length) return here();
  return new Promise((ok, no) => { const j = { id: next++, key, task: { kind: "price", net: C, comps, runs, n }, ok, no, retry: () => here().then(ok, no) };
    const me = idle.shift(); if (me) send(me, j); else queue.push(j); });
}
// stop what hasn't started (a newer change made it moot); a batch already running finishes and is ignored
export function drop(key) { for (let i = queue.length - 1; i >= 0; i--) if (queue[i].key === key) { const j = queue.splice(i, 1)[0]; j.no(Object.assign(new Error("cancelled"), { cancelled: true })); } }
export const where = () => broken ? "this page" : `${pool.length || SIZE} worker${(pool.length || SIZE) === 1 ? "" : "s"}`;
