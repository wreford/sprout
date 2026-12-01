// CORE reaching Xtrůd: reading a model (its numbers, what it's made of, its requirements, schedule and cost, as Xtrůd
// works them out) and changing it, one named number at a time. Xtrůd runs in a hidden frame on this same site, the way
// the 3D pictures are made; a change is written into the model's draft (what Xtrůd opens next time) and built, and what
// it did to the requirements and the schedule comes back. The model you last had open in Xtrůd stays your last one.
let frame = null;
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(test, ms = 60000, what = "Xtrůd") { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (test()) return true; } catch (e) {} await sleep(120); } throw new Error(`${what} took too long to answer`); }
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

export async function models() { const m = await import("../parametricIDE/models.js"); return m.EXAMPLES.filter(d => d.code != null || d.lazy).map(d => ({ id: d.id, title: d.title || d.id, edited: store.get("pide.code." + d.id, null) != null })); }

// Xtrůd, hidden, with a model open and built
async function xtrud(id) {
  if (!frame) { frame = document.createElement("iframe"); frame.src = "../parametricIDE/?render#" + encodeURIComponent(id); frame.title = "Xtrůd, working for CORE"; frame.setAttribute("aria-hidden", "true"); frame.tabIndex = -1;
    frame.style.cssText = "position:fixed;left:0;top:0;width:900px;height:600px;border:0;opacity:0;pointer-events:none;z-index:-1"; document.body.appendChild(frame); }
  const P = () => frame.contentWindow && frame.contentWindow.PIDE;
  const last = store.get("pide.lastDoc", null);
  await until(() => P() && P().ready, 60000, "Xtrůd's kernel");
  const known = (await models()).some(m => m.id === id); if (!known) throw new Error(`There's no model called ${id}. The models: ${(await models()).map(m => m.id).join(", ")}`);
  const P0 = P(); if (!P0.model || !frame.contentWindow.location.hash.includes(id) || (P0.docId && P0.docId !== id)) { frame.contentWindow.location.hash = "#" + id; await sleep(300); }
  await until(() => P().model && P().built, 60000, `Xtrůd building ${id}`);
  if (last != null) store.set("pide.lastDoc", last);
  return P();
}
const reqs = P => (P.requirements || []).map(r => ({ id: r.id || r.name, text: r.text || r.what || r.title || "", status: r.status, said: r.said || "" }));
const finish = P => { const s = P.schedule; return s && s.rows && s.rows.length ? new Date(Math.max(...s.rows.map(r => r.finish)) * 864e5).toISOString().slice(0, 10) : null; };

// what Claude can read: summary, numbers, requirements, schedule, everything (the whole worked-out model as data), code
export async function read(id, what = "summary") {
  const P = await xtrud(id); if (P.broken) return `${id} doesn't build right now: ${P.broken.message || P.broken}`;
  const cap = (s, n = 18000) => s.length > n ? s.slice(0, n) + `\n… (${s.length - n} more characters)` : s;
  if (what === "numbers") return JSON.stringify(P.numbersOut());
  if (what === "requirements") return JSON.stringify(reqs(P));
  if (what === "schedule") { const s = P.schedule; return s ? JSON.stringify({ finish: finish(P), rows: s.rows.map(r => ({ name: r.name, area: r.area, start: new Date(r.start * 864e5).toISOString().slice(0, 10), finish: new Date(r.finish * 864e5).toISOString().slice(0, 10), days: r.days, float: r.slack, critical: !!r.critical })) }) : "This model has no schedule."; }
  if (what === "everything") return cap(P.modelSprout());
  if (what === "code") return cap(P.code, 24000);
  return P.summary() + (finish(P) ? `\nFinishes ${finish(P)}` : "") + `\nRequirements: ${reqs(P).map(r => `${r.id} ${r.status}`).join(", ") || "none"}`;
}

// a change to one named number: where it is, and the line before and after
const lineOf = (code, name) => { const re = new RegExp(`^(\\s*)(${name.replace(/[-]/g, "\\-")})(\\s*:\\s*)(-?\\d+(?:\\.\\d+)?)(.*)$`, "m"); const m = re.exec(code); return m ? { m, re } : null; };
export async function proposeNumber(id, name, value) {
  const P = await xtrud(id), code = P.code, hit = lineOf(code, String(name || ""));
  if (!Number.isFinite(+value)) return { error: `${value} isn't a number` };
  if (!hit) { const nums = Object.entries(P.numbersOut()).filter(([, v]) => typeof v === "number").map(([k]) => k); return { error: `${id} has no number called ${name} written as a plain number. Its numbers: ${nums.slice(0, 60).join(", ")}` }; }
  return { model: id, name, was: +hit.m[4], value: +value, lineWas: hit.m[0].trim(), lineNow: `${hit.m[1]}${hit.m[2]}${hit.m[3]}${+value}${hit.m[5]}`.trim() };
}
// apply it: build the changed model, keep it as the model's draft if it builds, and say what moved
export async function applyNumber(card) {
  const P = await xtrud(card.model), code = P.code, hit = lineOf(code, card.name); if (!hit) return { ok: false, said: `${card.name} isn't in ${card.model} any more` };
  const before = { reqs: reqs(P), finish: finish(P) }, next = code.replace(hit.re, `$1$2$3${card.value}$5`);
  await P.setCode(next); await until(() => P.built, 60000, "Xtrůd rebuilding");
  if (P.broken) { await P.setCode(code); return { ok: false, said: `With ${card.name} at ${card.value}, ${card.model} doesn't build (${P.broken.message || P.broken}); left as it was` }; }
  store.set("pide.code." + card.model, next);
  const after = { reqs: reqs(P), finish: finish(P) }, moved = after.reqs.filter(r => { const b = before.reqs.find(x => x.id === r.id); return b && b.status !== r.status; }).map(r => `${r.id} ${before.reqs.find(x => x.id === r.id).status} → ${r.status}`);
  return { ok: true, prev: code, said: `${card.model}: ${card.name} ${card.was} → ${card.value}.${moved.length ? ` Requirements: ${moved.join("; ")}.` : " No requirement changed."}${before.finish !== after.finish ? ` Finish ${before.finish} → ${after.finish}.` : ""}` };
}
export async function undoCode(model, code) { const P = await xtrud(model); await P.setCode(code); await until(() => P.built, 60000, "Xtrůd rebuilding"); store.set("pide.code." + model, code); }
