// AN EXPERIMENT: this prototype does not follow docs/REVIEW-SPROUT-2.md section 2 (effects written where they happen, a
// turn all or nothing, a wait ends the turn). It is kept to measure pausing, not as the design.
// The loop's runs, pausable by default (the owner, 04DEC2026). A run's items are worked out in order and kept; between any
// two the loop may pause it when the step's time is up (EVENT-LOOP rule 16: 16 ms) and go on in a later step. Item code is
// unchanged; the cost is a clock check between items. A run reads the store as of the version it began on (pinned); its
// work orders are carried out only when it finishes; if something it read changed meanwhile, only the items that depend on
// it are worked out again (twice at most, then the rest at once), then it commits. Plain JS, so it runs in Node too.
import * as S from '../sprout/core.js';

// the page's names an item's code mentions (at any depth): what it depends on
export const words = (ts, out = new Set()) => { for (const t of ts) { if (t.w) out.add(t.w); if (t.g) words(t.g, out); if (t.parts) t.parts.forEach((p, k) => k % 2 && words(p, out));
  if (t.c) { t.c.items.forEach(it => words(it.chain, out)); t.c.inputs.forEach(x => x.dflt && words(x.dflt, out)) } } return out };

// a versioned store in memory (the worker's is SQLite): every write is a new version; nothing is thrown away
export function memStore() {
  const rows = new Map(); let v = 0;
  return { version: () => v, read: (k, at = v) => (rows.get(k) || []).findLast(r => r[0] <= at)?.[1],
    changed: (k, since) => (rows.get(k) || []).some(r => r[0] > since), write: (k, x) => { (rows.get(k) || rows.set(k, []).get(k)).push([++v, x]); return v } };
}

let current = null; const live = new Set();
export const oldestPin = () => Math.min(Infinity, ...[...live].map(r => r.pin));   // retention: versions from here on stay readable

// the loop's words for a scope: get (a read, pinned inside a run), put (a work order), at-once (a cell worked out whole, now)
export function loopWords(store, scope) {
  const js = x => S.fromJS(x, S.top(scope));
  return {
    get: S.word(true, (l, a) => { const k = S.show(S.force(a)), r = current, x = r ? r.store.read(k, r.pin) : store.read(k);
      if (r) (r.reads.get(k) || r.reads.set(k, new Set()).get(k)).add(r.at); return js(x ?? false) }, false),
    put: S.word(true, (l, a) => { const o = js({ effect: 'put' }); S.define(o, 'cell', S.force(a)); return o }, false),
    'at-once': S.word(true, (l, a) => { const v = S.force(a); S.toJS(v); return v }, false),
  };
}

// a run begun: its cell opened, nothing worked out yet, its reads pinned to the store's version now
export function begin(d, scope, store, carry = () => {}) {
  const names = new Set(d.items.map(it => it.name).filter(Boolean));
  const r = { s: S.open(d, S.top(scope)), store, carry, pin: store.version(), reads: new Map(), at: -1, todo: null, reworks: 0, reworked: [], steps: 0, done: false,
    uses: d.items.map(it => [...words(it.chain)].filter(w => names.has(w) && w !== it.name)) };
  live.add(r); return r;
}
// one step: items until the budget is used (ms, or a function saying whether to go on to item i; Infinity: at once). At
// least one item a step. True once the run has finished and committed.
export function step(r, budget = 16) {
  const end = performance.now() + budget, first = r.todo ? r.todo[0] : r.s.next; r.steps++; current = r;
  const go = typeof budget === 'function' ? budget : budget === Infinity ? () => true : () => performance.now() < end, more = i => r.atOnce || i === first || go(i);
  try {
    for (;;) {
      if (!r.todo) { if (!S.go(r.s, i => more(i) && ((r.at = i), true))) return false }
      else { const t = performance.now(); try { while (r.todo.length) { const i = r.todo[0]; if (!more(i)) return false; r.at = i; r.todo.shift(); S.force(r.s.slots[i]) } }
        finally { r.reworkMs = (r.reworkMs || 0) + performance.now() - t } r.s.result = undefined; S.go(r.s) }
      const changed = [...r.reads].filter(([k]) => r.store.changed(k, r.pin));
      if (!changed.length) return commit(r);
      rework(r, changed); if (r.reworks > 2) r.atOnce = true;   // twice at most; then the rest at once
    }
  } finally { current = null }
}
function rework(r, changed) {   // the items that read what changed, and every item that uses them, all the way down
  const redo = new Set(changed.flatMap(([, at]) => [...at])), slots = r.s.slots, gone = new Set([...redo].map(i => slots[i].name));
  for (let i = Math.min(...redo); i < slots.length; i++) if (!redo.has(i) && r.uses[i].some(n => gone.has(n))) { redo.add(i); gone.add(slots[i].name) }
  for (let grew = true; grew;) { grew = false; r.uses.forEach((u, i) => { if (!redo.has(i) && u.some(n => gone.has(n))) { redo.add(i); gone.add(slots[i].name); grew = true } }) }   // functions reach names below them
  for (const [k, at] of r.reads) { for (const i of redo) at.delete(i); if (!at.size) r.reads.delete(k) }
  for (const i of redo) Object.assign(slots[i], { done: false, val: undefined });
  r.todo = [...redo].sort((a, b) => a - b); r.reworked.push(r.todo.length); r.reworks++; r.pin = r.store.version();
}
// finished: the work orders (items whose value is one, or a list of them) carried out, in order; puts written to the store
export function orders(r) {
  const isOrder = v => v?.names?.has('effect');
  return r.s.slots.filter(f => f.done && f.name?.[0] !== '#').flatMap(f => isOrder(f.val) ? [f.val] : f.val?.parts?.length && f.val.parts.every(p => isOrder(S.force(p))) ? f.val.parts.map(S.force) : []);
}
function commit(r) {
  for (const o of orders(r)) { const kind = S.get(o, 'effect').s, c = S.get(o, 'cell');
    if (kind === 'put') r.store.write(S.show(S.force(c.parts[0])), S.toJS(S.force(c.parts[1]))); else r.carry(o) }
  r.done = true; live.delete(r); return true;
}
// a run from start to finish, a step at a time, letting the page or the worker breathe between steps
export async function finish(r, budget = 16, between = () => new Promise(ok => setTimeout(ok)), took = () => {}) {
  for (;;) { const t = performance.now(), done = step(r, budget); took(performance.now() - t); if (done) return r; await between(r) } }
