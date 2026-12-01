// The lab's last ten, kept from a hundred ideas by arguing against every one (2026experiments/giga/EXPERIMENTS-100.md).
// Each reads the demo's own records, and some the forecast's engine, the Xtrůd model or SQLite. The ones that wait
// for something say so first, and give up quietly if their panel has gone; the ones that move stop when it has.
import { db, esc, fdate, fmonth, pdate, ctx, inProject, viewIds, index, linksOf, backlinks, titleOf, appOf, money } from "./core.js";
import { today, day } from "./apps.js";
import { TODAY, headcount, headcountMonths } from "./data.js";
import { css, f0, canvas, loop, calc, acts, DAY, dnum, iso, holidays } from "./lab.js";
import { weatherYears, maskOf } from "../engine/fmc.js";

// the records of the projects in view (not the portfolio's own); the site offices' when they have none
const mine = list => { const ids = viewIds(), r = list.filter(x => ids.has(x.project)); return r.length ? r : list.filter(x => x.project === "riverside-tower-site-offices"); };
const link = r => { const a = appOf(r.id); return a ? `<a href="#/${a.id}/${esc(r.id)}">${esc(r.id)}</a>` : esc(r.id); };
const waiting = (el, what) => { el.innerHTML = `<p class="labbig"><b>…</b> <span class="mut">${what}</span></p>`; };
const hol = new Map(), isWork = d => { const w = new Date(d * DAY).getUTCDay(), y = new Date(d * DAY).getUTCFullYear(); if (!hol.has(y)) hol.set(y, new Set(holidays(y).map(h => h[1]))); return w > 0 && w < 6 && !hol.get(y).has(d); };
const workdaysTo = (a, b) => { let n = 0; for (let d = a + 1; d <= b; d++) if (isWork(d)) n++; return n; };
const bars = (rows, fmt, W = 560) => { const H = rows.length * 24 + 8, m = Math.max(1e-9, ...rows.map(r => r[1]));
  return `<svg class="labsvg" viewBox="0 0 ${W} ${H}" role="img">${rows.map(([l, v, c], i) => `<text x="0" y="${i * 24 + 17}" class="tk">${esc(String(l).length > 34 ? String(l).slice(0, 33) + "…" : l)}</text><rect x="230" y="${i * 24 + 6}" width="${Math.max(2, v / m * (W - 300)).toFixed(1)}" height="15" rx="3" fill="${c}"/><text x="${236 + Math.max(2, v / m * (W - 300))}" y="${i * 24 + 17}" class="tk">${fmt(v)}</text>`).join("")}</svg>`; };

// ---------------------------------------------------------------- plain
function holdback(el) {
  const cs = mine(db.commitments).filter(c => +c.value > 0), inv = c => +c.invoiced || 0, s = { on: fdate(TODAY) };
  calc(el, s, [{ k: "on", label: "Proper invoice given on", text: true }], s => {
    const d0 = pdate(s.on); if (!d0) return `<p class="mut">Type a date like 19APR2027.</p>`;
    const at = n => fdate(iso(dnum(d0) + n)), all = cs.reduce((t, c) => t + inv(c), 0);
    return `<p class="labbig"><b>${at(28)}</b> <span class="mut">the owner pays by: 28 days after a proper invoice</span></p>
      <table class="reg small"><tbody><tr><td>${at(14)}</td><td>Last day for the owner's notice of non-payment, saying what's disputed and why</td></tr><tr><td>${at(28)}</td><td>The owner pays whatever isn't disputed</td></tr><tr><td>${at(35)}</td><td>The contractor pays its subcontractors: 7 days after it's paid</td></tr></tbody></table>
      <p><b>${money(all * 0.1)}</b> held back so far: 10% of the ${money(all)} invoiced on ${cs.length} commitments in view.</p>
      <div class="tablewrap"><table class="reg small"><thead><tr><th>Commitment</th><th class="n">Invoiced</th><th class="n">Held back</th></tr></thead><tbody>${cs.filter(inv).map(c => `<tr><td>${link(c)} ${esc(c.title)}</td><td class="n">${money(inv(c))}</td><td class="n">${money(inv(c) * 0.1)}</td></tr>`).join("")}</tbody></table></div>
      <p class="small mut">Ontario's Construction Act, for contracts from 01OCT2019: calendar days from a proper invoice. The holdback stays until the 60-day lien period after substantial performance is published runs out, and is paid if no lien is preserved. A demonstration: the contract and the Act decide, not this.</p>`; });
}
function milestones(el) {
  const ms = mine(db.milestones).filter(m => !m.done && day(m.date) >= today).sort((a, b) => a.date.localeCompare(b.date));
  if (!ms.length) { el.innerHTML = `<p class="mut">No milestones ahead in view.</p>`; return; }
  const n = m => workdaysTo(today, day(m.date));
  el.innerHTML = `<p class="labbig"><b>${n(ms[0])}</b> <span class="mut">working days to ${esc(ms[0].title)}, ${fdate(ms[0].date)}</span></p>
    <div class="tablewrap"><table class="reg small"><thead><tr><th>Milestone</th><th>On</th><th class="n">Working days</th><th class="n">Calendar days</th></tr></thead><tbody>${ms.map(m => `<tr><td>${esc(m.title)}${ctx.project === m.project ? "" : ` <span class="mut">${esc(m.project)}</span>`}</td><td>${fdate(m.date)}</td><td class="n">${f0(n(m))}</td><td class="n">${f0(day(m.date) - today)}</td></tr>`).join("")}</tbody></table></div>
    <p class="small mut">From the demo's today, ${fdate(TODAY)}: Monday to Friday, without Ontario's nine statutory holidays. A crew's collective agreement may add its own.</p>`;
}

// ---------------------------------------------------------------- useful
function rentals(el) {
  const on = db.fleet.filter(f => f.until && db.projects.some(p => p.id === f.at)), ids = viewIds(), rs = on.some(f => ids.has(f.at)) ? on.filter(f => ids.has(f.at)) : on;
  if (!rs.length) { el.innerHTML = `<p class="mut">Nothing rented on a site in view.</p>`; return; }
  const end = pid => db.activities.filter(a => a.project === pid).reduce((m, a) => a.finish > m ? a.finish : m, db.projects.find(p => p.id === pid).finish || "");
  const rows = rs.map(f => { const e = end(f.at), gap = day(f.until) - day(e); return { f, e, gap, cost: Math.abs(gap) * (+f.rate || 0) * 12 / 365 }; }), short = rows.filter(r => r.gap < 0), idle = rows.filter(r => r.gap > 0);
  const t0 = Math.min(...rows.map(r => day(r.f.since))), t1 = Math.max(...rows.map(r => Math.max(day(r.f.until), day(r.e)))), X = d => 10 + (d - t0) / (t1 - t0 || 1) * 540, H = rows.length * 34 + 10;
  el.innerHTML = `<p class="labbig ${short.length ? "warn" : ""}"><b>${short.length ? short.length : money(idle.reduce((t, r) => t + r.cost, 0))}</b> <span class="mut">${short.length ? `rental${short.length === 1 ? " goes" : "s go"} back before the work ${short.length === 1 ? "it serves ends" : "they serve ends"}` : "of rent after the work ends"}</span></p>
    <svg class="labsvg" viewBox="0 0 560 ${H}" role="img" aria-label="Each rental against the end of the work it serves">${rows.map((r, i) => { const y = i * 34 + 26; return `<text x="10" y="${y - 8}" class="tk">${esc(r.f.id)} · ${esc(r.f.at)}</text><line x1="${X(day(r.f.since))}" y1="${y}" x2="${X(day(r.f.until))}" y2="${y}" stroke="var(--hv)" stroke-width="6" stroke-linecap="round"/><line x1="${X(day(r.e))}" y1="${y - 7}" x2="${X(day(r.e))}" y2="${y + 7}" stroke="var(--pk)" stroke-width="3"/>`; }).join("")}</svg>
    <p>${rows.map(r => `${link(r.f)}: off hire ${fdate(r.f.until)}, the work there ends ${fdate(r.e)}: ${r.gap < 0 ? `<b>${-r.gap} days short</b>; extend it, about ${money(r.cost)}, or plan the move` : r.gap > 0 ? `<b>${r.gap} days</b> of rent after, about ${money(r.cost)}` : "together"}.`).join("<br>")}</p>
    <p class="small mut">Each rental (blue) from the fleet register, against the last day of work on the schedule where it stands (pink). Rent a month from the register, spread over the days; owned units cost nothing here.</p>`;
}
const STOP = new Set("and the for with from into set two one off its new all are site crew".split(" "));
async function lessons(el) {
  const next = acts().filter(a => a.pct < 100 && a.start).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 10), lsn = db.lessons;
  const terms = a => [...new Set(`${a.name} ${a.weather || ""}`.toLowerCase().match(/[a-z]{3,}/g) || [])].filter(w => !STOP.has(w));
  if (!next.length) { el.innerHTML = `<p class="mut">No work ahead in view.</p>`; return; }
  waiting(el, "asking SQLite"); let hits = [], how;
  try { const S = await import("../engine/store.js"), r = await S.sql("select q.aid, ft.id, -bm25(ft) as score from q join ft on ft match q.terms order by q.n, bm25(ft)",
      `create virtual table temp.ft using fts5(id unindexed, words, tokenize = 'porter');
       insert into temp.ft select id, concat_ws(' ', data->>'title', data->>'happened', data->>'learned') from main.records where kind = 'lessons';
       create temp table q as select key as n, value->>0 as aid, value->>1 as terms from json_each(?);`, [JSON.stringify(next.map(a => [a.id, terms(a).map(w => `"${w}"`).join(" OR ")]).filter(x => x[1]))]);
    if (!r.rows.length && !(await S.query("select 1 from records where kind = 'lessons' limit 1")).length) throw new Error("no lessons kept");
    hits = r.rows.map(([aid, id, score]) => ({ aid, id, score })); how = "SQLite's full-text search (FTS5, its words stemmed, ranked by BM25)";
  } catch (e) { how = `matching words here, because SQLite didn't answer (${esc(e.message)})`;
    for (const a of next) { const ws = terms(a).map(w => w.replace(/s$/, "")); for (const l of lsn) { const t = `${l.title} ${l.happened} ${l.learned}`.toLowerCase(), score = ws.filter(w => t.includes(w)).length; if (score) hits.push({ aid: a.id, id: l.id, score }); } }
    hits.sort((x, y) => y.score - x.score); }
  if (!el.isConnected) return;
  const of = a => hits.filter(h => h.aid === a.id).slice(0, 2).map(h => lsn.find(l => l.id === h.id)).filter(Boolean), n = next.filter(a => of(a).length).length;
  el.innerHTML = `<p class="labbig"><b>${n} of ${next.length}</b> <span class="mut">pieces of work coming up have a lesson from a job before that reads like them</span></p>
    <div class="tablewrap"><table class="reg small"><thead><tr><th>Starts</th><th>Work</th><th>Lessons that read like it</th></tr></thead><tbody>${next.map(a => `<tr><td>${fdate(a.start)}</td><td>${esc(a.name)}</td><td>${of(a).map(l => `${link(l)} <b>${esc(l.title)}</b> <span class="mut">${esc(l.learned)}</span>`).join("<br>") || `<span class="mut">none</span>`}</td></tr>`).join("")}</tbody></table></div>
    <p class="small mut">The next ten pieces of work, each one's name and the weather that stops it searched against every lesson learned, by ${how}. Words that match aren't lessons that apply: read them before the look-ahead meeting, and drop the ones that don't.</p>`;
}
async function toilets(el) {
  waiting(el, "reading the model");
  let code = ""; try { code = JSON.parse(localStorage.getItem("pide.code.compound") || "null") || ""; } catch (e) {}
  if (!code) code = (await import("../parametricIDE/models.js")).EXAMPLES.find(d => d.id === "compound").code;
  if (!el.isConnected) return;
  const num = k => +((new RegExp(`^${k} : ([\\d.]+)`, "m").exec(code) || [])[1] || 0), per = +((/^toilets-for : \[workers \| workers \/ (\d+) ceil\]/m.exec(code) || [])[1] || 15);
  const drawn = num("washroom-trailers") * num("toilets-each") + num("portable-toilets"), rent = num("rent-portable") || 220, crew = headcount["riverside-tower"], need = crew.map(w => Math.ceil(w / per));
  const shortAt = need.map((n, i) => n > drawn ? i : -1).filter(i => i >= 0), extra = Math.max(0, ...need) - drawn, months = shortAt.length * 2, pc = db.changes.find(c => c.id === "potential-change-01");
  const W = 560, H = 200, bw = 520 / need.length, top = Math.max(drawn, ...need) + 1, Y = v => H - 24 - v / top * (H - 40);
  el.innerHTML = `<p class="labbig ${extra ? "warn" : ""}"><b>${extra ? `${extra} short` : "Enough"}</b> <span class="mut">${extra ? `for about ${months} months, ${fmonth(headcountMonths[shortAt[0]])} to ${fmonth(headcountMonths[shortAt[shortAt.length - 1]])}: the model draws ${drawn}, the tower's crew needs up to ${Math.max(...need)}` : `the model's ${drawn} toilets cover the tower's crew every month`}</span></p>
    <svg class="labsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Toilets needed each month against the toilets the model draws">${need.map((n, i) => `<rect x="${(30 + i * bw).toFixed(1)}" y="${Y(n).toFixed(1)}" width="${(bw - 6).toFixed(1)}" height="${(H - 24 - Y(n)).toFixed(1)}" rx="3" fill="${n > drawn ? "var(--pk)" : "var(--hv)"}"><title>${fmonth(headcountMonths[i])}: ${crew[i]} workers, ${n} toilets</title></rect><text x="${(30 + i * bw + bw / 2 - 3).toFixed(1)}" y="${H - 8}" class="tk" text-anchor="middle">${fmonth(headcountMonths[i]).slice(0, 3)}</text>`).join("")}
      <line x1="26" x2="${W - 4}" y1="${Y(drawn)}" y2="${Y(drawn)}" stroke="var(--ink)" stroke-dasharray="5 4"/><text x="26" y="${Y(drawn) - 5}" class="tk">${drawn} drawn</text></svg>
    ${extra && pc ? `<p>${link(pc)} rents ${esc(pc.title.toLowerCase())} for 18 months, ${money(pc.value)}. The crew curve needs ${extra} more for about ${months} months: about ${money(extra * rent * months)}.</p>` : ""}
    <p class="small mut">The rule as the compound model writes it (toilets-for: workers ÷ ${per}, rounded up), run against the tower's crew every other month from the records; the drawn count is the model's ${num("washroom-trailers")} washroom trailer of ${num("toilets-each")} and ${num("portable-toilets")} portable toilets. Change them in Xtrůd and this follows.</p>`;
}

// ---------------------------------------------------------------- odd
async function critical(el) {
  waiting(el, "running the forecast's engine");
  const [{ inputFor }, F] = await Promise.all([import("./forecast.js"), import("../engine/fmc.js")]), pid = (acts()[0] || {}).project, input = pid && inputFor(pid);
  if (!el.isConnected) return; if (!input) { el.innerHTML = `<p class="mut">No schedule in view.</p>`; return; }
  const C = F.compile(input), N = 1000, s = F.summarize(C, F.merge(C, [F.runRange(C, 0, N)])), byId = new Map(db.activities.map(a => [a.id, a]));
  const rows = Object.entries(s.atoms).map(([id, x]) => [byId.get(id), x.critical]).filter(r => r[0]).sort((a, b) => b[1] - a[1]).slice(0, 16);
  const said = rows.filter(([a, c]) => a.critical && c < 0.5), unsaid = rows.filter(([a, c]) => !a.critical && c >= 0.25);
  el.innerHTML = `<p class="labbig ${said.length + unsaid.length ? "warn" : ""}"><b>${said.length + unsaid.length}</b> <span class="mut">surprises in ${f0(N)} runs: ${unsaid.length} the plan doesn't call critical often are, ${said.length} it does call critical mostly aren't</span></p>` +
    bars(rows.map(([a, c]) => [(a.critical ? "● " : "") + a.name, Math.max(0.004, c), a.critical ? css("--pk") : css("--hv")]), v => f0(v * 100) + "%") +
    `<p class="small mut">How often each unfinished piece of work is on the critical path across ${f0(N)} runs of the forecast for ${esc(titleOf(db.projects.find(p => p.id === pid)))}: the same engine, inputs and dice as the Forecast page. Pink with a dot: the plan marks it critical. The critical path of one plan is one run; this is all of them.</p>`;
}
function apart(el) {
  const xs = [...index.values()].filter(x => x.r.project && inProject(x.r)), ids = new Set(xs.map(x => x.r.id));
  if (xs.length < 2) { el.innerHTML = `<p class="mut">Not enough records in view.</p>`; return; }
  const nb = id => [...new Set([...linksOf(index.get(id).r), ...(backlinks.get(id) || [])])].filter(j => ids.has(j));
  const bfs = a => { const prev = new Map([[a, null]]), q = [a]; for (let i = 0; i < q.length; i++) for (const j of nb(q[i])) if (!prev.has(j)) { prev.set(j, q[i]); q.push(j); } return { prev, last: q[q.length - 1] }; };
  const hub = xs.reduce((m, x) => nb(x.r.id).length > nb(m.r.id).length ? x : m).r.id, a = bfs(hub).last, s = { a, b: bfs(a).last };
  const opts = xs.map(x => x.r.id).sort().map(id => [id, `${id} · ${String(titleOf(index.get(id).r)).slice(0, 24)}`]);
  calc(el, s, [{ k: "a", label: "From", options: opts }, { k: "b", label: "To", options: opts }], s => {
    const { prev } = bfs(s.a); if (!prev.has(s.b)) return `<p class="labbig"><b>Not linked</b> <span class="mut">nothing joins them, even the long way round</span></p>`;
    const p = []; for (let x = s.b; x; x = prev.get(x)) p.unshift(x);
    return `<p class="labbig"><b>${p.length - 1} link${p.length === 2 ? "" : "s"}</b> <span class="mut">from ${esc(s.a)} to ${esc(s.b)}</span></p><p>${p.map(id => `${link(index.get(id).r)} <span class="mut">${esc(titleOf(index.get(id).r))}</span>`).join(" → ")}</p>
      <p class="small mut">Each step is a link one record makes to the other, either way. It starts on the two records in view furthest apart. Far apart isn't wrong: it's how far a question about one travels before it reaches the other.</p>`; });
  el.querySelectorAll("select").forEach(x => { x.style.minWidth = "0"; x.style.width = "100%"; });   // (long titles mustn't widen the page on a phone)
}
function receipt(el) {
  const cs = mine(db.commitments).filter(c => +c.value > 0), pids = [...new Set(cs.map(c => c.project))], ch = db.changes.filter(c => pids.includes(c.project));
  if (!cs.length) { el.innerHTML = `<p class="mut">Nothing committed in view.</p>`; return; }
  const ok = ch.filter(c => c.status === "Approved"), pend = ch.filter(c => c.status !== "Approved" && c.status !== "Rejected"), sum = l => l.reduce((t, c) => t + (+c.value || 0), 0);
  const budget = pids.reduce((t, id) => t + (+(db.projects.find(p => p.id === id) || {}).budget || 0), 0), pre = sum(cs) + sum(ok), W = 34, rule = "-".repeat(W);
  const L = (l, v = "") => { v = typeof v === "number" ? money(v) : v; l = String(l).toUpperCase(); const room = W - v.length - 1; return (l.length > room ? l.slice(0, room - 1) + "…" : l.padEnd(room)) + " " + v; };
  const mid = t => { t = t.toUpperCase().slice(0, W); return " ".repeat(Math.floor((W - t.length) / 2)) + t; };
  const lines = [mid(pids.length === 1 ? titleOf(db.projects.find(p => p.id === pids[0])) : `${pids.length} projects`), mid(fdate(TODAY)), rule, ...cs.map(c => L(c.title, +c.value)), rule, L("Subtotal", sum(cs)),
    ...ok.map(c => L(c.title, +c.value)), L("Before tax", pre), L("HST 13%", pre * 0.13), L("Total", pre * 1.13), rule, L(`Pending, not rung up (${pend.length})`, sum(pend)), L("Budget, before tax", budget), L("Left", budget - pre), rule, mid("Keep for your records")];
  el.innerHTML = `<p class="labbig"><b>${money(pre)}</b> <span class="mut">committed and approved before tax, against a budget of ${money(budget)}</span></p>
    <pre class="labreceipt" style="font:12.5px/1.45 ui-monospace,Menlo,Consolas,monospace;background:#fffdf6;color:#222;width:max-content;max-width:100%;margin:6px auto;padding:16px 14px;box-shadow:0 1px 8px rgba(0,0,0,.2);overflow:hidden"></pre>
    <p class="small mut">Every commitment in view rung up as a line, the approved changes added, and Ontario's 13% HST on top. The budget is before tax, as estimates are: HST paid is mostly recovered as input tax credits.</p>`;
  const pr = el.querySelector("pre"); let shown = -1;
  loop(el, t => { const k = Math.min(lines.length, Math.floor(t * 14)); if (k !== shown) { shown = k; pr.textContent = lines.slice(0, k).join("\n"); } });
}

// ---------------------------------------------------------------- beautiful
function weather(el) {
  const Y = weatherYears(), tagged = acts().filter(a => a.weather && a.start && a.finish), size = Math.min(560, Math.max(300, el.clientWidth || 560)), { g, W, H } = canvas(el, size);
  const cx = W / 2, cy = H / 2, R1 = Math.min(W, H) / 2 - 30, R0 = R1 * 0.3, rw = (R1 - R0) / Y.length, ang = d => -Math.PI / 2 + 2 * Math.PI * d / 366, doy = d => d - dnum(iso(d).slice(0, 4) + "-01-01");
  const off = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1); off.width = W * dpr; off.height = H * dpr; const o = off.getContext("2d"); o.scale(dpr, dpr);
  o.fillStyle = "#101216"; o.fillRect(0, 0, W, H); const COL = { 4: "#e8eeff", 2: "#3a7bd5", 1: "#3ad7ea" };
  Y.forEach((yr, y) => { o.lineWidth = rw * 0.9; for (let d = 0; d < 366; d++) { const v = yr[d]; if (!v) continue; o.strokeStyle = COL[v & 4 || v & 2 || 1]; o.beginPath(); o.arc(cx, cy, R0 + (y + 0.5) * rw, ang(d), ang(d + 1)); o.stroke(); } });
  o.lineWidth = 4; o.strokeStyle = "#ff4fa8"; for (const a of tagged) { const s = dnum(a.start), f = dnum(a.finish); o.beginPath(); f - s >= 365 ? o.arc(cx, cy, R1 + 8, 0, 2 * Math.PI) : o.arc(cx, cy, R1 + 8, ang(doy(s)), ang(doy(s) + f - s + 1)); o.stroke(); }
  o.fillStyle = "rgba(255,255,255,.55)"; o.font = "11px sans-serif"; o.textAlign = "center"; o.textBaseline = "middle"; "JFMAMJJASOND".split("").forEach((m, i) => { const a = ang(i * 30.5 + 15); o.fillText(m, cx + (R1 + 20) * Math.cos(a), cy + (R1 + 20) * Math.sin(a)); });
  const lost = Y.map(yr => tagged.reduce((t, a) => { let n = 0; for (let d = dnum(a.start); d <= dnum(a.finish); d++) if (isWork(d) && yr[doy(d)] & maskOf(a.weather)) n++; return t + n; }, 0)), out = document.createElement("p");
  el.appendChild(out); let shown = -1;
  loop(el, t => { const d = Math.floor(t * 12) % 366, a = ang(d + 0.5); g.drawImage(off, 0, 0, W, H);
    g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + R0 * 0.6 * Math.cos(a), cy + R0 * 0.6 * Math.sin(a)); g.lineTo(cx + (R1 + 14) * Math.cos(a), cy + (R1 + 14) * Math.sin(a)); g.stroke();
    if (d === shown) return; shown = d; const k = b => Y.filter(yr => yr[d] & b).length;
    out.innerHTML = `<b>${fdate(iso(dnum("2027-01-01") + d)).slice(0, 5)}</b>: wind over a crane's limit in ${k(1)} of ${Y.length} years, rain that stops earthworks in ${k(2)}, cold that stops a pour in ${k(4)}.`; });
  el.insertAdjacentHTML("beforeend", `<p class="labkey"><span><i style="background:#3ad7ea"></i>wind</span><span><i style="background:#3a7bd5"></i>rain</span><span><i style="background:#e8eeff;outline:1px solid var(--line)"></i>cold</span><span><i style="background:#ff4fa8"></i>work in view that weather stops</span></p>
    <p>${tagged.length ? `The same work in the worst of the thirty years meets <b>${Math.max(...lost)}</b> working days of its weather; in the best, <b>${Math.min(...lost)}</b>.` : "No work in view is tagged with the weather that stops it."}</p>
    <p class="small mut">The thirty years of weather the forecast draws from, one ring a year from the centre out, one tick a day from January at the top. Illustrative, not measured: made the same way every time for a southern Ontario site. The forecast picks one whole year for each run.</p>`);
}
function carbon(el) {
  const cs = mine(db.components).filter(c => +c.carbon > 0).sort((a, b) => b.carbon - a.carbon);
  if (!cs.length) { el.innerHTML = `<p class="mut">No embodied carbon on the components in view.</p>`; return; }
  const total = cs.reduce((t, c) => t + +c.carbon, 0), unit = [20, 50, 100, 200, 500, 1000, 2000, 5000].find(u => total / u <= 600) || 10000, { g, W, H } = canvas(el, 360);
  const n = cs.length, colW = (W - 20) / n, cols = ["#ff4fa8", "#3ad7ea", "#f0b429", "#9b8cff", "#3a7bd5", "#ff7a59", "#e8eeff"], counts = cs.map(c => Math.max(1, Math.round(c.carbon / unit))), max = Math.max(...counts);
  let cell = 10, per = 1; for (; cell > 2; cell--) { per = Math.max(1, Math.floor((colW - 4) / cell)); if (Math.ceil(max / per) * cell <= H - 50) break; }
  const grains = []; counts.forEach((m, k) => { for (let i = 0; i < m; i++) grains.push({ k, x: 10 + k * colW + 2 + (i % per) * cell, ty: H - 14 - (Math.floor(i / per) + 1) * cell, y: -cell, v: 0, at: 0 }); });
  grains.sort((a, b) => b.ty - a.ty).forEach((q, i) => { q.at = i / grains.length * 6; });
  loop(el, (t, dt) => { g.fillStyle = "#101216"; g.fillRect(0, 0, W, H);
    for (const q of grains) { if (t < q.at) continue; if (q.y < q.ty) { q.v += 900 * dt; q.y = Math.min(q.ty, q.y + q.v * dt); } g.fillStyle = cols[q.k % cols.length]; g.fillRect(q.x, q.y, cell - 1, cell - 1); }
    g.fillStyle = "rgba(255,255,255,.55)"; g.font = "11px sans-serif"; g.fillText(`each grain ${f0(unit)} kg CO₂e`, 12, 18); });
  el.insertAdjacentHTML("beforeend", `<p class="labkey">${cs.map((c, k) => `<span><i style="background:${cols[k % cols.length]}"></i>${esc(c.part)} ${f0(c.carbon)} kg</span>`).join("")}</p>
    <p><b>${f0(total / 1000)} t</b> of embodied carbon in ${n} components; ${esc(cs[0].part)} alone is ${f0(cs[0].carbon / total * 100)}%.</p>
    <p class="small mut">The embodied carbon each component carries in the records, in kilograms of CO₂ equivalent, settling into a pile of its own. What's reused at the end (its own record says) is carbon the next site doesn't spend.</p>`);
}

export const TEN = [
  { id: "holdback", tier: "Plain", title: "Holdback and prompt payment", blurb: "The Construction Act's clocks from an invoice date, and the 10% held back on each commitment in view.", run: holdback },
  { id: "milestones", tier: "Plain", title: "Working days to each milestone", blurb: "Every milestone ahead, counted in working days from today, without Ontario's holidays.", run: milestones },
  { id: "rentals", tier: "Useful", title: "Rentals against the work", blurb: "Each rented trailer's off-hire date against the last day of work where it stands.", run: rentals },
  { id: "lessons", tier: "Useful", title: "Lessons for what's next", blurb: "The next ten pieces of work, searched against every lesson learned, with SQLite's full-text search.", run: lessons },
  { id: "toilets", tier: "Useful", title: "Toilets against the crew curve", blurb: "The compound model's own rule for toilets, run against the tower's crew month by month.", run: toilets },
  { id: "critical", tier: "Odd", title: "Critical, how often", blurb: "A thousand runs of the forecast: how often each piece of work is the one holding the finish.", run: critical },
  { id: "apart", tier: "Odd", title: "The long way round", blurb: "Any two records in view and the shortest chain of links between them, starting with the two furthest apart.", run: apart },
  { id: "receipt", tier: "Odd", title: "The job as a till receipt", blurb: "Every commitment in view rung up as a line, with the changes and the HST.", run: receipt },
  { id: "weather", tier: "Beautiful", title: "Thirty years of weather", blurb: "The forecast's thirty years of wind, rain and cold, a ring a year, with the work they stop.", run: weather },
  { id: "carbon", tier: "Beautiful", title: "Carbon, settling", blurb: "The embodied carbon of every component, falling grain by grain into piles.", run: carbon },
];
