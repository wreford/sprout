// CORE's event loop. Something happens (a record is added, changed or deleted, an app is opened, a new day starts) and
// CORE says so here, once; procedures that listen for it run their steps. The loop stays in CORE, not in a procedure,
// with the three rules that keep it safe:
//   a chain: every event carries why it happened (the event before it, and the procedure step that caused it), and a
//            record a procedure makes keeps that chain, so anyone can ask "why does this exist?";
//   a depth limit: a procedure's action may set off another procedure, and that one another, but no further than
//            MAX_DEPTH steps from the person or the clock that started it;
//   loop detection: a step that already appears in an event's chain doesn't run again on it (A makes B makes A).
// What was stopped, and why, is kept (the last 50), and shown on the procedures page.
export const MAX_DEPTH = 3;
const handlers = [], queue = [];
let running = false;
const SKEY = "taskiap.loop.stops";
export const stops = (() => { try { return JSON.parse(localStorage.getItem(SKEY) || "[]"); } catch (e) { return []; } })();

// listen for every event: f(event) may be async
export function on(f) { handlers.push(f); }

// an event: { type: "added" | "changed" | "deleted" | "opened" | "daily", app, id, by, what, why: [link, …] }
// a link in the chain: { at, what, id?, sop?, rev?, step? }
export const EVENTS = { added: "a record added", changed: "a record changed", deleted: "a record deleted", opened: "an app opened", daily: "a new day" };
// what an event carries, for the words that read one ('changed by): its fields, their types, and the last of each type
export const EVENT_FIELDS = [["type", "text", "what happened"], ["app", "text", "the app"], ["id", "ref", "the record"], ["fields", "list", "the fields changed"], ["by", "person", "who"], ["what", "text", "in words"], ["trace", "num", "its TRACE entry"]];
export const last = {};
export function emit(ev) {
  last[ev.type] = ev; ev.why = Array.isArray(ev.why) ? ev.why : [];
  queue.push(ev);
  if (!running) drain();
}
async function drain() {
  running = true;
  try { while (queue.length) { const ev = queue.shift(); for (const h of handlers) { try { await h(ev); } catch (e) { console.error("CORE event loop", e); } } } }
  finally { running = false; }
}
// for tests and for anything that must wait until the loop is quiet
export async function settled() { for (let i = 0; i < 200 && (running || queue.length); i++) await new Promise(r => setTimeout(r, 25)); }

// may this step run on this event? A step is { sop, rev, step }.
export function guard(ev, link) {
  const steps = ev.why.filter(l => l.sop);
  if (steps.some(l => l.sop === link.sop && l.step === link.step)) return stop(ev, link, "loop", `${link.sop}, step "${link.step}", is already in this chain: it would set itself off again`);
  if (steps.length >= MAX_DEPTH) return stop(ev, link, "depth", `${steps.length} procedure steps deep already; the limit is ${MAX_DEPTH}`);
  return { ok: true };
}
function stop(ev, link, kind, said) {
  stops.push({ at: new Date().toISOString(), kind, said, sop: link.sop, step: link.step, chain: ev.why.length ? ev.why.map(l => l.what) : [describe(ev)] });
  if (stops.length > 50) stops.splice(0, stops.length - 50);
  try { localStorage.setItem(SKEY, JSON.stringify(stops)); } catch (e) {}
  return { ok: false, kind, said };
}
// what started an event, said in a few words, as the first link of a chain
export const describe = ev => ev.what || ({ added: `${ev.id} added`, changed: `${ev.id} changed`, deleted: `${ev.id} deleted`, opened: `${ev.app} opened`, daily: "a new day" }[ev.type] || ev.type) + (ev.by ? ` by ${ev.by}` : "");
