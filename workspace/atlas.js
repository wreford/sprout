// The atlas: all the data, with room to breathe. One level at a time: the whole workspace as a map of tiles, each as
// big as the records in it and as pink as the share that needs attention; click a tile to go in (a group, then an app,
// then its statuses and records), and the trail at the top goes back out. Beside it, the projects against the kinds of
// record as a grid of dots, and every dated record on one strip of months. Nothing is shown that isn't asked for.
import { db, esc, fdate, fmonth, index, appOf, titleOf, inProject, statusOf, tone, ctx, isPortfolio, APPS, GROUPS, late } from "./core.js";

const st = { path: [], only: false };
const needs = (app, r) => late(r) || /^(bad|warn)$/.test(tone(app, statusOf(app, r)));
function records() { return [...index.values()].filter(x => x.r.project !== undefined ? inProject(x.r) : true).map(x => ({ r: x.r, app: appOf(x.r.id) })).filter(x => x.app && !x.app.special || (x.app && x.app.data)); }

// squarified treemap (Bruls, Huizing and van Wijk): tiles as close to square as they'll go
function squarify(items, x, y, w, h) {
  const out = [], total = items.reduce((a, b) => a + b.v, 0) || 1, scale = w * h / total, list = items.map(i => ({ ...i, a: i.v * scale })).sort((a, b) => b.a - a.a);
  let row = [], rx = x, ry = y, rw = w, rh = h;
  const worst = (r, side) => { const s = r.reduce((a, b) => a + b.a, 0), mx = Math.max(...r.map(i => i.a)), mn = Math.min(...r.map(i => i.a)); return Math.max(side * side * mx / (s * s), s * s / (side * side * mn)); };
  const lay = r => { const s = r.reduce((a, b) => a + b.a, 0); if (rw >= rh) { const cw = s / rh; let cy = ry; for (const i of r) { const ch = i.a / cw; out.push({ ...i, x: rx, y: cy, w: cw, h: ch }); cy += ch; } rx += cw; rw -= cw; } else { const chh = s / rw; let cx = rx; for (const i of r) { const cw = i.a / chh; out.push({ ...i, x: cx, y: ry, w: cw, h: chh }); cx += cw; } ry += chh; rh -= chh; } };
  for (const it of list) { const side = Math.min(rw, rh); if (!row.length || worst([...row, it], side) <= worst(row, side)) row.push(it); else { lay(row); row = [it]; } }
  if (row.length) lay(row); return out;
}

export function atlasApp(host, header) {
  const all = records().filter(x => !st.only || needs(x.app, x.r)), path = st.path;
  // what the map shows at this level
  let items, level;
  if (!path.length) { level = "groups"; items = GROUPS.map(g => { const rs = all.filter(x => x.app.group === g); return { key: g, label: g, v: rs.length, hot: rs.filter(x => needs(x.app, x.r)).length }; }).filter(i => i.v); }
  else if (path.length === 1) { level = "apps"; items = APPS.filter(a => a.group === path[0]).map(a => { const rs = all.filter(x => x.app.id === a.id); return { key: a.id, label: a.name, v: rs.length, hot: rs.filter(x => needs(a, x.r)).length }; }).filter(i => i.v); }
  else { level = "statuses"; const a = APPS.find(x => x.id === path[1]), rs = all.filter(x => x.app.id === a.id), by = {}; for (const x of rs) { const s = statusOf(a, x.r) || "No status"; (by[s] = by[s] || []).push(x); }
    items = Object.entries(by).map(([s, xs]) => ({ key: s, label: s, v: xs.length, hot: xs.filter(x => needs(a, x.r)).length, tone: tone(a, s) })); }
  const W = 1000, H = 520, tiles = squarify(items, 0, 0, W, H), app = path[1] && APPS.find(x => x.id === path[1]);
  const fill = t => t.tone ? `var(--${t.tone === "good" ? "s2" : t.tone === "bad" ? "pk" : t.tone === "warn" ? "warn" : t.tone === "open" ? "hv" : "mut"})` : `color-mix(in srgb, var(--pk) ${Math.round(t.hot / Math.max(1, t.v) * 85)}%, var(--hv))`;
  const recsHere = path.length >= 2 ? all.filter(x => x.app.id === path[1] && (path.length < 3 || (statusOf(x.app, x.r) || "No status") === path[2])) : [];
  // projects × groups, and every dated record by month
  const projs = db.projects.filter(p => inProject({ project: p.id })).slice(0, 14), cnt = (p, g) => all.filter(x => x.r.project === p.id && x.app.group === g).length, mx = Math.max(1, ...projs.flatMap(p => GROUPS.map(g => cnt(p, g))));
  const DATE = ["due", "start", "on", "raised", "planned", "need", "date", "verify", "review", "ship", "close"], dated = all.map(x => ({ x, d: DATE.map(k => x.r[k]).find(v => /^\d{4}-\d\d-\d\d$/.test(v || "")) })).filter(o => o.d);
  const months = [...new Set(dated.map(o => o.d.slice(0, 7)))].sort(), mcount = months.map(m => [m, dated.filter(o => o.d.startsWith(m)).length, dated.filter(o => o.d.startsWith(m) && needs(o.x.app, o.x.r)).length]), mm = Math.max(1, ...mcount.map(m => m[1]));
  host.innerHTML = header + `<div class="atlas">
    <p class="at-lead"><b>${all.length.toLocaleString("en-CA")}</b> records${st.only ? " that need attention" : ""} in ${new Set(all.map(x => x.app.id)).size} apps${ctx.project === "ALL" ? ", every portfolio" : isPortfolio(ctx.project) ? ", across the portfolio" : ""}. <label class="at-only"><input type="checkbox" data-only${st.only ? " checked" : ""}> Only what needs attention</label></p>
    <nav class="at-trail" aria-label="Where you are"><button class="linkish" data-path="0">Everything</button>${path.map((p, i) => ` › <button class="linkish" data-path="${i + 1}">${esc(i === 1 ? (APPS.find(a => a.id === p) || {}).name : p)}</button>`).join("")}</nav>
    <section class="panel at-map"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Records by ${level}: ${items.map(i => `${i.label} ${i.v}`).join(", ")}">${tiles.map(t => `<g class="at-tile" data-go="${esc(t.key)}" tabindex="0" role="button" aria-label="${esc(t.label)}: ${t.v} records, ${t.hot} need attention"><rect x="${t.x + 2}" y="${t.y + 2}" width="${Math.max(0, t.w - 4)}" height="${Math.max(0, t.h - 4)}" rx="10" style="fill:${fill(t)}"/>${t.w > 90 && t.h > 46 ? `<text x="${t.x + 16}" y="${t.y + 34}" class="at-l">${esc(t.label.length > t.w / 11 ? t.label.slice(0, Math.floor(t.w / 11) - 1) + "…" : t.label)}</text><text x="${t.x + 16}" y="${t.y + 60}" class="at-n">${t.v}${t.hot ? (t.w > 220 ? ` · ${t.hot} need attention` : ` · ${t.hot} to look at`) : ""}</text>` : ""}<title>${esc(t.label)}: ${t.v} records, ${t.hot} need attention</title></g>`).join("")}</svg>
      <p class="small mut">${level === "groups" ? "Each tile is a group of apps, as big as its records; pinker means more of them need attention (late, open, at risk). Click one to go in." : level === "apps" ? "The apps in this group. Click one to see its records by status." : "This app's records by status. Click a status to list them."}</p></section>
    ${recsHere.length ? `<section class="panel"><h2>${esc(app.name)}${path[2] ? `: ${esc(path[2])}` : ""} <small class="mut">${recsHere.length}</small></h2><ul class="at-list">${recsHere.slice(0, 200).map(x => `<li><a href="#/${x.app.id}/${esc(x.r.id)}">${esc(titleOf(x.r))}</a> <small class="mut">${esc(x.r.id)}${x.r.due ? ` · due ${fdate(x.r.due)}` : ""}</small>${needs(x.app, x.r) ? ` <span class="pill warn">needs attention</span>` : ""}</li>`).join("")}</ul>${recsHere.length > 200 ? `<p class="small mut">The first 200; open the app for the rest.</p>` : ""}</section>` : ""}
    <div class="cols"><section class="panel"><h2>Projects and kinds of record</h2><div class="tablewrap"><table class="at-grid"><thead><tr><th></th>${GROUPS.map(g => `<th><span>${esc(g)}</span></th>`).join("")}</tr></thead><tbody>${projs.map(p => `<tr><th>${esc(p.title)}</th>${GROUPS.map(g => { const n = cnt(p, g); return `<td>${n ? `<i style="width:${8 + 26 * Math.sqrt(n / mx)}px;height:${8 + 26 * Math.sqrt(n / mx)}px" title="${esc(p.title)}, ${esc(g)}: ${n}"></i>` : ""}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div><p class="small mut">Each dot as big as the records a project has of that kind. Gaps are as telling as dots.</p></section>
      <section class="panel"><h2>Everything with a date</h2><svg class="labsvg" viewBox="0 0 560 170" role="img" aria-label="Dated records by month">${mcount.map(([m, n, h], i) => { const bw = 520 / mcount.length, x = 30 + i * bw, bh = n / mm * 120, hh = h / mm * 120; return `<rect x="${x.toFixed(1)}" y="${(140 - bh).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="var(--hv)" opacity=".55"><title>${fmonth(m)}: ${n}, ${h} need attention</title></rect><rect x="${x.toFixed(1)}" y="${(140 - hh).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${hh.toFixed(1)}" rx="2" fill="var(--pk)"/>`; }).join("")}${months.length ? `<text x="30" y="160" class="tk">${fmonth(months[0])}</text><text x="550" y="160" class="tk" text-anchor="end">${fmonth(months[months.length - 1])}</text>` : ""}</svg><p class="small mut">Every record with a date (due, start, held, needed), month by month; pink is the part that needs attention. The tall months are the busy ones.</p></section></div>
  </div>`;
  const go = key => { if (path.length === 0) st.path = [key]; else if (path.length === 1) st.path = [path[0], key]; else st.path = [path[0], path[1], key]; atlasApp(host, header); };
  host.onclick = e => { const t = e.target.closest("[data-go]"); if (t) return go(t.dataset.go); const p = e.target.closest("[data-path]"); if (p) { st.path = path.slice(0, +p.dataset.path); atlasApp(host, header); } };
  host.onkeydown = e => { const t = e.target.closest("[data-go]"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(t.dataset.go); } };
  host.onchange = e => { if (e.target.hasAttribute("data-only")) { st.only = e.target.checked; atlasApp(host, header); } };
}
