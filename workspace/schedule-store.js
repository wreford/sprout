// The schedule belongs to TaskIAP. Every app reads it here and changes it here: the workspace (which keeps it), Xtrůd
// (which shows it against the model and can move it), and the planning room (where the crews build it). A change
// made outside the workspace is queued in this browser's storage; the workspace takes the queue in, records each
// change in the activity's history, and keeps it. Reading always sees the queue, so every app agrees at once.
const KEY = "taskiap.workspace.v1", QUEUE = "taskiap.schedule.edits", V = 4;
let defaults = null;
async function base() { if (!defaults) defaults = (await import("./data.js")).activities; return defaults; }
const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
// the activities as the project has them now: the workspace's (as saved, or the demo's own), with the queue on top
export async function activities() {
  const saved = read(KEY, null), acts = (saved && saved.v === V && saved.db && saved.db.activities) || await base();
  const out = acts.map(a => ({ ...a })), byId = new Map(out.map(a => [a.id, a]));
  const q = read(QUEUE, []); for (const e of Array.isArray(q) ? q : []) { const a = e && byId.get(e.id); if (!a || !e.set || typeof e.set !== "object") continue;
    for (const k of ["start", "finish", "after", "with", "pct"]) if (Object.hasOwn(e.set, k)) a[k] = e.set[k]; }
  return out;
}
// a change from Xtrůd or the room: { id, set: { start, finish, after, … }, said, from }
export function change(id, set, said, from) {
  const q = queued(); q.push({ id, set, said, from, at: Date.now() }); try { localStorage.setItem(QUEUE, JSON.stringify(q.slice(-500))); } catch (e) {}
}
export const queued = () => { const q = read(QUEUE, []); return Array.isArray(q) ? q : []; };
export const clearQueue = () => { try { localStorage.removeItem(QUEUE); } catch (e) {} };
export const KEYS = { saved: KEY, queue: QUEUE };
// working days (Monday to Friday) from one ISO date to another, both counted
// (holidays as day numbers, days since 1970, the way Xtrůd and the room count)
export function workdays(start, finish, holidays = []) { const off = new Set(holidays); let n = 0; for (let d = new Date(start + "T00:00:00Z"); d <= new Date(finish + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) { const w = d.getUTCDay(); if (w && w < 6 && !off.has(Math.floor(d.getTime() / 864e5))) n++; } return n; }
