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
  return `<a href="#/forecast/${esc(c.id)}"><b>Forecast P80 ${FC.fd(c.finish.p80)}</b></a>${esc(FC.band(c.finish.p80band))} · P50 ${FC.fd(c.finish.p50)} · <span class="${c.state === "settled" ? "mut" : "warnline"}">${esc(FC.asOf(c))}</span>${m ? ` · <a href="#/forecast/${esc(c.id)}">what moved it</a>` : ""}`;
}
export function fill(root = document) { for (const el of root.querySelectorAll("[data-fmc-line]")) el.innerHTML = line(el.dataset.fmcLine); }

function card(p) {
  const c = FC.cellOf(p.id);
  if (!c || !c.finish) return `<section class="panel fmccard"><h2>${esc(p.title)}</h2><p class="mut">Working out the first forecast…</p></section>`;
  const f = c.finish, k = c.cost, b = c.basis || {}, hot = Object.entries(c.atoms || {}).sort((x, y) => y[1].critical - x[1].critical || x[1].float50 - y[1].float50).slice(0, 8);
  return `<section class="panel fmccard" id="${esc(c.id)}"><div class="fmchead"><h2>${esc(p.title)}</h2>${pill(c)}</div>
    <p class="small mut">${esc(FC.asOf(c))} · ${c.runs.toLocaleString("en-CA")} runs${c.state === "settled" && c.runs < c.target ? ` (stopped early: precise enough)` : ""} · inputs ${esc(c.fp)}</p>
    <div class="fmcgrid">
      <div><small>Finish, P80</small><b>${FC.fd(f.p80)}</b><span>${esc(FC.band(f.p80band))}</span></div>
      <div><small>Finish, P50</small><b>${FC.fd(f.p50)}</b><span>${esc(FC.band(f.p50band))}</span></div>
      <div><small>P10 to P90</small><b class="mid">${FC.fd(f.p10)} to ${FC.fd(f.p90)}</b><span>planned ${FC.fd(c.planned)} · ${Math.round(c.onTime * 100)}% of runs on time</span></div>
      <div><small>Cost, P80</small><b>${FC.money(k.p80)}</b><span>±${FC.money(k.p80band)} · P50 ${FC.money(k.p50)}</span></div></div>
    ${(c.moves || []).length ? `<h3>What moved it</h3><ul class="fmcmoves">${c.moves.slice(0, 6).map(m => `<li><b>${days(m.days80)} at P80</b> (${FC.fd(m.from.p80)} → ${FC.fd(m.to.p80)}; P50 ${days(m.days50)}${m.cost80 ? `; cost ${m.cost80 > 0 ? "+" : "−"}${FC.money(Math.abs(m.cost80))}` : ""}) <small class="mut">settled ${esc(FC.stamp(m.at))}</small>
        <ul>${m.causes.map(x => `<li>${esc(FC.causeText(x))}</li>`).join("")}</ul></li>`).join("")}</ul>${(c.moves[0].causes || []).length > 1 ? `<p class="small mut">With several changes at once, each is listed; which share each one had isn't worked out yet.</p>` : ""}` : `<p class="small mut">Nothing has moved it since it was first worked out.</p>`}
    <h3>Running hot</h3><div class="tablewrap"><table class="reg small"><thead><tr><th>Activity</th><th>Critical in</th><th>Float, P10 · P50 · P90</th></tr></thead><tbody>${hot.map(([id, a]) => `<tr><td>${rec(id) ? chip(id) : esc(id)}</td><td>${Math.round(a.critical * 100)}% of runs</td><td>${a.float10} · ${a.float50} · ${a.float90} working days</td></tr>`).join("")}</tbody></table></div>
    <details><summary>What it rests on</summary><ul class="small"><li>${b.activities} activities; ${b.assumed ? `${b.assumed} without a range of their own (assumed 90% to 140% of the planned length)` : "every one with its own range"}.</li><li>${b.weather} stopped by weather, using an illustrative 30-year history: each run replays one year for all of them.</li><li>${b.risks} open risks, each firing at a chance from its likelihood (1 to 5: 10%, 30%, 50%, 70%, 90%), adding its days to the activity it bears on and its cost.</li><li>Cost: ${FC.money(b.base)} as forecast, ${b.perDay ? `${FC.money(b.perDay).replace("k", "k")} a working day more for a later finish (less for an earlier one)` : "no time-related cost set"}.</li>${b.loops ? `<li class="warnline">${b.loops} loop${b.loops === 1 ? "" : "s"} in the logic, broken to work it out.</li>` : ""}<li>Worked out on ${esc(b.where || "")}; the same inputs give the same answer, run after run.</li></ul></details>
    ${(c.history || []).length ? `<details><summary>History (${c.history.length} day${c.history.length === 1 ? "" : "s"})</summary><div class="tablewrap"><table class="reg small"><thead><tr><th>Day</th><th>P50</th><th>P80</th><th>Cost P80</th></tr></thead><tbody>${c.history.slice(-30).reverse().map(h => `<tr><td>${FC.fd(h.date)}</td><td>${FC.fd(h.p50)}</td><td>${FC.fd(h.p80)}</td><td>${FC.money(h.cost80)}</td></tr>`).join("")}</tbody></table></div><p class="small mut">Kept once a day, so each forecast can be checked against what happened.</p></details>` : ""}</section>`;
}
export function forecastApp(host, header, open) {
  const draw = () => {
    const ps = inView().filter(p => db.activities.some(a => a.project === p.id));
    host.innerHTML = header + `<p class="labnote">Full Monte Carlo: every project's schedule and cost worked out thousands of times, again whenever anything it rests on changes. A first answer comes in about a second and refines until the P80 is known to within a working day. Every number says how precise it is and how current; while a change is being worked out, the last settled answer stays, marked <b>updating</b>.</p>
      <p class="row small">Runs to aim for <input type="number" min="1000" max="100000" step="1000" value="${FC.settings.target}" data-target aria-label="Runs to aim for" style="width:7em"> <span class="mut">(fewer on a phone; it stops sooner once precise enough)</span></p>
      ${ps.map(card).join("") || `<p class="mut">No project in view has a schedule.</p>`}`;
    if (open) { const el = host.querySelector("#" + CSS.escape(open)); if (el) el.scrollIntoView({ block: "start" }); open = null; }
  };
  draw();
  let t = null; const off = FC.onChange(() => { if (!host.isConnected || !host.querySelector(".fmccard, [data-target]")) return off(); clearTimeout(t); t = setTimeout(draw, 120); });
  host.onchange = e => { if (e.target.matches("[data-target]")) FC.setTarget(e.target.value); };
}
