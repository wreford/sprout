// What FMC says, on the page: the Forecast page (each project's finish and cost as a range, how precise, how current,
// what moved it, the activities that run hot, what it rests on, and its history), and the one-line forecast other pages
// show (Home's plan). It reads the forecast records and nothing else.
import { db, esc, ctx, isPortfolio, chip, rec } from "./core.js";
import * as FC from "./forecast.js";

const inView = () => { const c = ctx.project; return c === "ALL" ? db.projects : isPortfolio(c) ? db.projects.filter(p => p.portfolio === c) : db.projects.filter(p => p.id === c || p.host === c); };
const pill = c => `<span class="pill ${c.state === "settled" ? "open" : "warn"} fmcstate">${c.state === "settled" ? "settled" : c.state === "refining" ? "refining" : "updating"}</span>`;
const days = n => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${Math.abs(n)} day${Math.abs(n) === 1 ? "" : "s"}`;

// one line: P80 finish, its band, as of when, and a link to what moved it
export function line(pid) {
  const c = FC.cellOf(pid);
  if (!c || !c.finish) return `<span class="mut">Forecast (FMC): working it out…</span>`;
  const m = (c.moves || [])[0];
  return `<a href="#/forecast/${esc(c.id)}" title="P80: the date it finishes by in four runs out of five; P50, in half of them"><b>Forecast P80 ${FC.fd(c.finish.p80)}</b></a>${esc(FC.band(c.finish.p80band))} · P50 ${FC.fd(c.finish.p50)} · <span class="${c.state === "settled" ? "mut" : "warnline"}">${esc(FC.asOf(c))}</span>${m ? ` · <a href="#/forecast/${esc(c.id)}">what moved it</a>` : ""}`;
}
export function fill(root = document) { for (const el of root.querySelectorAll("[data-fmc-line]")) el.innerHTML = line(el.dataset.fmcLine); }

function card(p) {
  const c = FC.cellOf(p.id);
  if (!c || !c.finish) return `<section class="panel fmccard"><h2>${esc(p.title)}</h2><p class="mut">Working out the first forecast…</p></section>`;
  const f = c.finish, k = c.cost, b = c.basis || {}, hot = Object.entries(c.atoms || {}).sort((x, y) => y[1].critical - x[1].critical || x[1].float50 - y[1].float50).slice(0, 8);
  return `<section class="panel fmccard" id="${esc(c.id)}"><div class="fmchead"><h2>${esc(p.title)}</h2>${pill(c)}</div>
    <p class="small mut">${esc(FC.asOf(c))} · ${c.runs.toLocaleString("en-CA")} runs${c.state === "settled" && c.runs < c.target ? ` (stopped early: precise enough)` : ""}<span class="x-only"> · inputs ${esc(c.fp)}</span></p>
    <div class="fmcgrid">
      <div><small>Finish, P80</small><b>${FC.fd(f.p80)}</b><span>${esc(FC.band(f.p80band))}</span></div>
      <div><small>Finish, P50</small><b>${FC.fd(f.p50)}</b><span>${esc(FC.band(f.p50band))}</span></div>
      <div><small>P10 to P90</small><b class="mid">${FC.fd(f.p10)} to ${FC.fd(f.p90)}</b><span>planned ${FC.fd(c.planned)} · ${Math.round(c.onTime * 100)}% of runs finish by the planned date</span></div>
      <div><small>Cost, P80</small><b>${FC.money(k.p80)}</b><span>±${FC.money(k.p80band)} · P50 ${FC.money(k.p50)}</span></div></div>
    <p class="small"><a href="#/chase">What waiting on open items costs</a>${c.waiting ? `: ${esc(waitLine(c.waiting))}` : ""}</p>${histSvg(c)}
    ${(c.moves || []).length ? `<h3>What moved it</h3><ul class="fmcmoves">${c.moves.slice(0, 6).map(m => `<li><b>${days(m.days80)} at P80</b> (${FC.fd(m.from.p80)} → ${FC.fd(m.to.p80)}; P50 ${days(m.days50)}${m.cost80 ? `; cost ${m.cost80 > 0 ? "+" : "−"}${FC.money(Math.abs(m.cost80))}` : ""}) <small class="mut">settled ${esc(FC.stamp(m.at))}</small>
        <ul>${m.causes.map(x => `<li>${esc(FC.causeText(x))}</li>`).join("")}</ul></li>`).join("")}</ul>${(c.moves[0].causes || []).length > 1 ? `<p class="small mut">With several changes at once, each is listed; which share each one had isn't worked out yet.</p>` : ""}` : `<p class="small mut">Nothing has moved it since it was first worked out.</p>`}
    <h3>Running hot</h3><div class="tablewrap"><table class="reg small"><thead><tr><th>Activity</th><th>Critical in</th><th>Float, P10 · P50 · P90</th></tr></thead><tbody>${hot.map(([id, a]) => `<tr><td>${rec(id) ? chip(id) : esc(id)}</td><td>${Math.round(a.critical * 100)}% of runs</td><td>${a.float10} · ${a.float50} · ${a.float90} working days</td></tr>`).join("")}</tbody></table></div>
    <details><summary>What it rests on</summary><ul class="small"><li>${b.activities} activities; ${b.assumed ? `${b.assumed} without a range of their own (assumed 90% to 140% of the planned length)` : "every one with its own range"}.</li><li>${b.weather} stopped by weather, using an illustrative 30-year history: each run replays one year for all of them.</li><li>${b.risks} open risks, each firing at a chance from its likelihood (1 to 5: 10%, 30%, 50%, 70%, 90%), adding its days to the activity it bears on and its cost.</li><li>Cost: ${FC.money(b.base)} as forecast, ${b.perDay ? `${FC.money(b.perDay).replace("k", "k")} a working day more for a later finish (less for an earlier one)` : "no time-related cost set"}.</li>${b.loops ? `<li class="warnline">${b.loops} loop${b.loops === 1 ? "" : "s"} in the logic, broken to work it out.</li>` : ""}<li>Worked out on ${esc(b.where || "")}; the same inputs give the same answer, run after run.</li></ul></details>
    ${(c.history || []).length ? `<details><summary>History (${c.history.length} day${c.history.length === 1 ? "" : "s"})</summary><div class="tablewrap"><table class="reg small"><thead><tr><th>Day</th><th>P50</th><th>P80</th><th>Cost P80</th></tr></thead><tbody>${c.history.slice(-30).reverse().map(h => `<tr><td>${FC.fd(h.date)}</td><td>${FC.fd(h.p50)}</td><td>${FC.fd(h.p80)}</td><td>${FC.money(h.cost80)}</td></tr>`).join("")}</tbody></table></div><p class="small mut">Kept once a day, so each forecast can be checked against what happened.</p></details>` : ""}</section>`;
}
// what waiting on the open items costs a day, the costing ones together, as a range with what it counts
const waitLine = w => { const xs = w.items.filter(i => i.status === "costing"); if (!xs.length) return "nothing open is moving the finish today"; const s = xs.reduce((t, i) => ({ p50: t.p50 + i.perDay.p50, p80: t.p80 + i.perDay.p80 }), { p50: 0, p80: 0 }); return `about ${FC.dollarRange(s)} a day across ${xs.length} item${xs.length === 1 ? "" : "s"} (${FC.partsLabel(w)})`; };
// the daily history (P50 and P80 finish), once there are two days of it: a small line chart, neutral, labelled
function histSvg(c) {
  const h = (c.history || []).filter(x => x.p80); if (h.length < 2) return "";
  const d = s => Date.parse(s + "T12:00:00Z") / 864e5, ys = h.flatMap(x => [d(x.p50), d(x.p80)]), lo = Math.min(...ys), hi = Math.max(...ys), W = 320, H = 70, X = i => 8 + i * (W - 16) / (h.length - 1), Y = v => H - 14 - (v - lo) / (hi - lo || 1) * (H - 28);
  const path = k => h.map((x, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(d(x[k])).toFixed(1)}`).join(" ");
  return `<figure class="fmchist"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The forecast finish, day by day: P80 from ${FC.fd(h[0].p80)} to ${FC.fd(h[h.length - 1].p80)}"><path d="${path("p80")}" class="p80"/><path d="${path("p50")}" class="p50"/><text x="${W - 8}" y="${Y(d(h[h.length - 1].p80)) - 4}" text-anchor="end">P80</text><text x="${W - 8}" y="${Y(d(h[h.length - 1].p50)) + 12}" text-anchor="end">P50</text></svg><figcaption class="small mut">The finish as forecast each day, ${FC.fd(h[0].date)} to ${FC.fd(h[h.length - 1].date)}</figcaption></figure>`;
}
// the last receipts in this browser: each change and what it did (the moves above are per settle; these are per change)
const receiptList = () => FC.receipts.length ? `<section class="panel x-only"><h2>Recent changes, and what each did</h2>${FC.receipts.map(r => `<div class="fmcrlist">${receiptText(r).replace(/<button[^>]*data-undo-receipt[^>]*>Undo<\/button>/, "")}</div>`).join("")}<p class="small mut">This visit, in this browser.</p></section>` : "";
export function forecastApp(host, header, open) {
  const draw = () => {
    const ps = inView().filter(p => db.activities.some(a => a.project === p.id));
    host.innerHTML = header + `<p class="small basiconly">Each finish is a range: <b>P80</b> is the date it finishes by in four runs out of five, <b>P50</b> in half of them. Every number says how precise it is and how current.</p><p class="labnote">Full Monte Carlo: every project's schedule and cost worked out thousands of times, again whenever anything it rests on changes. A first answer comes in about a second and refines until the P80 is known to within a working day. Every number says how precise it is and how current; while a change is being worked out, the last settled answer stays, marked <b>updating</b>.</p>
      <p class="row small x-only">Runs to aim for <input type="number" min="1000" max="100000" step="1000" value="${FC.settings.target}" data-target aria-label="Runs to aim for" style="width:7em"> <span class="mut">(fewer on a phone; it stops sooner once precise enough)</span></p>
      ${ps.map(card).join("") || `<p class="mut">No project in view has a schedule.</p>`}${receiptList()}`;
    if (open) { const el = host.querySelector("#" + CSS.escape(open)); if (el) el.scrollIntoView({ block: "start" }); open = null; }
  };
  draw();
  const page = location.hash.split("/")[1]; let t = null; const off = FC.onChange(() => { if (!host.isConnected || location.hash.split("/")[1] !== page || !host.querySelector(".fmccard, [data-target]")) return off(); clearTimeout(t); t = setTimeout(() => location.hash.split("/")[1] === page && draw(), 120); });
  host.onchange = e => { if (e.target.matches("[data-target]")) FC.setTarget(e.target.value); };
}

// ---------------------------------------------------------------- FMC wherever something is done
import { drawerExtras, index, titleOf as tOf } from "./core.js";
import { setFmcAtom } from "./schedule.js";
import * as AI from "./ai.js";

const dd = n => n === 0 ? "no change" : `${n > 0 ? "+" : "−"}${Math.abs(n)} working day${Math.abs(n) === 1 ? "" : "s"}`;
const dm = n => Math.abs(n) < 50 ? "no change" : `${n > 0 ? "+" : "−"}${FC.money(Math.abs(n))}`;
const pname = pid => esc((db.projects.find(p => p.id === pid) || { title: pid }).title);

// the Gantt: each activity's P50 to P80 finish
setFmcAtom(a => { const c = FC.cellOf(a.project); return c && c.atoms ? c.atoms[a.id] || null : null; });

// a record's drawer: what the forecast says about it
const waitingItem = id => { for (const c of db.forecasts || []) { const it = c.waiting && c.waiting.items.find(x => x.id === id); if (it) return { c, it, w: c.waiting }; } return null; };
drawerExtras.push((id, x) => {
  const r = x.r;
  if (x.data === "activities") { if (r.pct >= 100) return `<section class="fmcbox"><h4>Forecast (FMC)</h4><p class="small">Done: the forecast takes it as it finished, and doesn't draw it again.</p></section>`; const c = FC.cellOf(r.project), a = c && c.atoms && c.atoms[id];
    if (!a) return `<section class="fmcbox"><h4>Forecast (FMC)</h4><p class="small mut">Working it out…</p></section>`;
    return `<section class="fmcbox"><h4>Forecast (FMC) <small class="mut">${esc(FC.asOf(c))}</small></h4><p class="small">Finishes by <b>${FC.fd(a.finish50)}</b> at P50 and <b>${FC.fd(a.finish80)}</b>${a.beyond ? " or later" : ""} at P80 (planned ${FC.fd(r.finish)}).${r.fixed ? " A fixed term: always its planned length." : r.fastest == null || r.slowest == null || r.fastest === "" || r.slowest === "" ? " Its range is assumed (90% to 140% of the planned length): set Fastest and Slowest to say what it really is." : ` Its range: ${esc(r.fastest)} to ${esc(r.slowest)} working days.`} On the longest chain in <b>${Math.round(a.critical * 100)}%</b> of runs; float ${a.float10} · ${a.float50} · ${a.float90} working days (P10 · P50 · P90).</p><p class="small x-only"><a href="#/forecast/${esc(c.id)}">The project's forecast</a></p></section>`; }
  if (x.data === "projects") return db.activities.some(a => a.project === id) ? `<section class="fmcbox"><h4>Forecast (FMC)</h4><p class="small">${line(id)}</p></section>` : "";
  const f = waitingItem(id); if (!f) return "";
  const { it, w, c } = f, parts = `<small class="mut">(${esc(FC.partsLabel(w))})</small>`;
  const said = it.status === "costing" ? `Waiting on it costs about <b>${FC.dollarRange(it.perDay)} a day</b> ${parts}${it.soFar ? `; it has cost about ${FC.dollarRange(it.soFar)} since ${FC.fd(it.soFar.since)}` : ""}.${it.verdict === "chase" ? " Worth chasing today." : it.reason ? ` ${esc(it.reason)}.` : ""}`
    : it.status === "free" ? `Costs nothing until <b>${FC.fd(it.freeUntil)}</b>, then about ${FC.dollarRange(it.after)} a day ${parts}.` : it.status === "never" ? "Waiting on it doesn't move the finish." : esc(it.reason || "");
  return `<section class="fmcbox"><h4>Cost of not acting (FMC) <small class="mut">${esc(FC.asOf(c))}</small></h4><p class="small">${said} <a href="#/chase">Why</a> · a forecast, not an invoice</p></section>`;
});

// a receipt for each change: working it out, then what it did
let box = null, hideT = null, hover = false;
function receiptHtml(r) {
  const cause = r.causes.slice(-2).map(x => esc(x.what)).join("; ") + (r.causes.length > 2 ? ` and ${r.causes.length - 2} more` : "");
  const undo = r.state === "done" && r.causes.length && r.causes.every(c => c.undo) ? ` <button type="button" class="linkish" data-undo-receipt="${r.id}">Undo</button>` : "";
  if (r.state === "working") return `<p><b>What that does to the forecast</b> <span class="cl-dot"></span> working it out…</p><p class="small mut">${cause}</p>${[...r.waiting].slice(0, 4).map(p => { const c = FC.cellOf(p); return `<p class="small">${pname(p)}: ${c && c.state === "refining" ? `${c.runs.toLocaleString("en-CA")} runs so far` : "starting"}</p>`; }).join("")}`;
  if (!r.results.size) return `<p><b>What that did to the forecast</b>: nothing.${undo}</p><p class="small mut">${cause}: nothing a forecast rests on moved.</p>`;
  const rows = [...r.results].filter(([, x]) => x.after).sort(([, x], [, y]) => Math.abs((y.before ? y.after.p80wd - y.before.p80wd : 0)) - Math.abs((x.before ? x.after.p80wd - x.before.p80wd : 0)));
  return `<p><b>What that did to the forecast</b>${undo}</p><p class="small mut">${cause}</p>${rows.slice(0, 4).map(([p, { before: b, after: a }]) => `<div class="fmcr"><b>${pname(p)}</b>
    <p class="small">P80 <b>${FC.fd(a.p80)}</b>${FC.band(a.band)}: ${b ? dd(a.p80wd - b.p80wd) : "first forecast"} · P50 ${FC.fd(a.p50)}${b ? ` (${dd(a.p50wd - b.p50wd)})` : ""} · cost P80 ${FC.money(a.cost80)}${b ? ` (${dm(a.cost80 - b.cost80)})` : ""}${a.waiting && b && b.waiting && FC.dollarRange(a.waiting) !== FC.dollarRange(b.waiting) ? ` · waiting now costs ${FC.dollarRange(a.waiting)} a day (was ${FC.dollarRange(b.waiting)})` : ""} <a href="#/forecast/forecast-${esc(p)}">What moved it</a></p></div>`).join("")}${rows.length > 4 ? `<p class="small mut">and ${rows.length - 4} more projects: <a href="#/forecast">the forecast page</a></p>` : ""}`;
}
export const receiptText = receiptHtml;
export function mountReceipts() {
  if (box) return; box = document.createElement("aside"); box.className = "fmcreceipt"; box.setAttribute("role", "status"); box.setAttribute("aria-live", "polite"); box.setAttribute("aria-label", "What the last change did to the forecast"); box.hidden = true; document.body.appendChild(box);
  box.onmouseenter = () => { hover = true; clearTimeout(hideT); }; box.onmouseleave = () => { hover = false; schedule(4000); };
  const draw = r => { box.innerHTML = `<button type="button" class="linkish fmcx" data-x aria-label="Close">×</button>` + receiptHtml(r); };
  box.onclick = async e => { if (e.target.closest("[data-x]")) { box.hidden = true; return; }
    const u = e.target.closest("[data-undo-receipt]"); if (u) { const r = FC.receipts.find(x => String(x.id) === u.dataset.undoReceipt) || FC.currentReceipt(); if (!r) return;
      const { undoChanges, toast } = await import("./core.js"); const res = undoChanges(r.causes.map(c => c.undo)); toast(res.said); } };
  addEventListener("keydown", e => { if (e.key === "Escape" && !box.hidden && !document.querySelector(".modal") && (!document.querySelector("#drawer") || document.querySelector("#drawer").hidden)) box.hidden = true; });
  const schedule = ms => { clearTimeout(hideT); hideT = setTimeout(() => { if (!hover) box.hidden = true; }, ms); };
  FC.onReceipt(r => { if (!r) return; draw(r); box.hidden = false; clearTimeout(hideT); if (r.state === "done") schedule(r.results.size ? 14000 : 5000); });
  FC.onChange(() => { const r = FC.currentReceipt(); if (r && r.state === "working" && !box.hidden) draw(r); });
}

// a proposal, before it's applied: what it would do to the forecasts (worked out once for each state of the forecasts)
const wiCache = new Map();
export function fillWhatIfs(root = document) {
  for (const el of root.querySelectorAll("[data-whatif]:not([data-filled])")) {
    const k = AI.queue.find(q => q.id === el.dataset.whatif); el.dataset.filled = "1"; if (!k) continue;
    const key = k.id + "|" + (db.forecasts || []).map(c => c.fp).join(",");
    const show = res => { el.innerHTML = !res || !res.projects ? `<p class="small mut">${esc((res && res.said) || "")}</p>` : !res.projects.length || res.projects.every(p => p.same)
      ? `<p class="small mut">If applied: no change to any forecast (FMC).</p>`
      : res.projects.every(p => p.same || (!p.days80 && !p.days50 && Math.abs(p.cost80) < 50)) ? `<p class="small mut">If applied: it changes what ${res.projects.length === 1 ? "the forecast rests" : "the forecasts rest"} on, but not the result (FMC, the same dice, 2,000 runs each).</p>`
      : `<p class="small"><b>If applied</b> (FMC, the same dice, ${(2000).toLocaleString("en-CA")} runs each, worked out ${FC.stamp(new Date().toISOString())}): ${res.projects.filter(p => !p.same && (p.days80 || p.days50 || Math.abs(p.cost80) >= 50)).map(p => `${pname(p.pid)}: P80 ${FC.fd(p.before.finish.p80)} → <b>${FC.fd(p.after.finish.p80)}</b> (${dd(p.days80)}), P50 ${dd(p.days50)}, cost P80 ${dm(p.cost80)}`).join("; ")}.</p>`; };
    if (wiCache.has(key)) { show(wiCache.get(key)); continue; }
    el.innerHTML = `<p class="small mut"><span class="cl-dot"></span> Working out what it would do to the forecast…</p>`;
    import("./whatif.js").then(W => W.whatIf(k.kind === "update" ? { kind: "update", id: k.target.id, fields: k.fields } : { kind: "add", app: k.target.app, fields: k.fields, project: ctx.project === "ALL" ? "" : ctx.project }))
      .then(res => { wiCache.set(key, res); if (el.isConnected) show(res); }).catch(e => { if (el.isConnected) el.innerHTML = `<p class="small mut">The what-if couldn't be worked out: ${esc(e.message || e)}</p>`; });
  }
}
