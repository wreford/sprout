// Component library, in 2.0 (1.0's workspace/#/library): the portfolio's components and the assemblies built from them,
// assemblies of assemblies, with their data and costs; find and filter; each with where it's used. Cost, labour and the
// bill of materials roll up through every level, worked out the same way as 1.0 (roll and usedIn copied from
// workspace/library.js, which loads 1.0's core, so it isn't imported). Read from 1.0's own records (kind library) in the
// shared store. Read-only here: a change is made in 1.0's library, which records who. Plain JavaScript: no Sprout runs here.
import * as St from "../../engine/store.js";
import { seedRows, past } from "../../workspace/demo.js";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const money = v => (v < 0 ? "−$" : "$") + Math.abs(Math.round(v)).toLocaleString("en-CA");
const short$ = v => v >= 1e9 ? "$" + (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : v >= 1e3 ? "$" + Math.round(v / 1e3) + "k" : money(v);
const hrs = h => (Math.round(h * 10) / 10).toLocaleString("en-CA");

let lib = [], byId = new Map();
const st = { sel: decodeURIComponent(location.hash.slice(1)) || "assembly-standard-compound", q: "", only: "" };
const item = id => byId.get(id);
const isA = x => x && x.kind === "Assembly";

// (workspace/library.js's roll and usedIn, as they are there)
function roll(id, memo = new Map(), path = new Set()) {
  if (memo.has(id)) return memo.get(id);
  const x = item(id); if (!x || path.has(id)) return { cost: 0, hours: 0, pieces: 0, depth: 0, bom: new Map() };
  if (!isA(x)) { const r = { cost: +x.cost || 0, hours: +x.hours || 0, pieces: 1, depth: 0, bom: new Map([[id, 1]]) }; memo.set(id, r); return r; }
  path.add(id); const r = { cost: 0, hours: +x.hours || 0, pieces: 0, depth: 1, bom: new Map() };
  for (const p of x.parts || []) { const c = roll(p.use, memo, path), n = +p.qty || 0;
    r.cost += c.cost * n; r.hours += c.hours * n; r.pieces += c.pieces * n; r.depth = Math.max(r.depth, c.depth + 1);
    for (const [k, v] of c.bom) r.bom.set(k, (r.bom.get(k) || 0) + v * n); }
  path.delete(id); memo.set(id, r); return r;
}
const usedIn = id => lib.filter(x => isA(x) && (x.parts || []).some(p => p.use === id));
// everything above an item: what uses it, and what uses those, to the top
const allAbove = (id, seen = new Set()) => { for (const p of usedIn(id)) if (!seen.has(p.id)) { seen.add(p.id); allAbove(p.id, seen); } return seen; };

function tree(id, memo, depth = 0, path = new Set()) {
  const x = item(id); if (!isA(x) || path.has(id) || depth > 12) return ""; path = new Set(path).add(id);
  return `<ul class="l-tree">${(x.parts || []).map(p => { const c = item(p.use), r = roll(p.use, memo), n = +p.qty || 0, sub = isA(c);
    const row = `<span class="l-q">${n} ×</span><span class="l-w"><a href="#${esc(p.use)}">${esc(c ? c.title : p.use + " (missing)")}</a>${sub ? ` <small class="l-pill">assembly</small>` : ""}</span><span class="l-n">${money(r.cost * n)}</span><span class="l-n l-mut">${hrs(r.hours * n)} h</span>`;
    return sub ? `<li><details${depth < 1 ? " open" : ""}><summary>${row}</summary>${tree(p.use, memo, depth + 1, path)}</details></li>` : `<li><div class="l-row">${row}</div></li>`; }).join("")}</ul>`;
}

function draw() {
  if (!item(st.sel)) st.sel = (lib[0] || {}).id;
  const memo = new Map(), x = item(st.sel), r = x ? roll(x.id, memo) : null;
  const cats = [...new Set(lib.filter(y => !isA(y)).map(c => c.category || "Other"))];
  const match = y => (!st.q || (y.title + " " + (y.category || "") + " " + (y.basis || "")).toLowerCase().includes(st.q.toLowerCase()))
    && (!st.only || (st.only === "assemblies" ? isA(y) : st.only === "components" ? !isA(y) : !isA(y) && (y.category || "Other") === st.only));
  const asms = lib.filter(y => isA(y) && match(y)).sort((a, b) => roll(b.id, memo).depth - roll(a.id, memo).depth || roll(b.id, memo).cost - roll(a.id, memo).cost);
  const comps = lib.filter(y => !isA(y) && match(y));
  const navRow = y => { const ry = roll(y.id, memo), u = usedIn(y.id).length;
    return `<a class="l-item${y.id === st.sel ? " on" : ""}" href="#${esc(y.id)}"><span>${esc(y.title)}</span><small>${isA(y) ? `${ry.depth} level${ry.depth === 1 ? "" : "s"} · ` : ""}${short$(ry.cost)} · ${u ? `used in ${u}` : "not used"}</small></a>`; };
  const shown = asms.length + comps.length;
  const list = (asms.length ? `<h3>Assemblies</h3>${asms.map(navRow).join("")}` : "") + cats.map(cat => { const cs = comps.filter(c => (c.category || "Other") === cat); return cs.length ? `<h3>${esc(cat)}</h3>${cs.map(navRow).join("")}` : ""; }).join("");
  const bom = r ? [...r.bom].map(([k, n]) => ({ c: item(k), n })).filter(b => b.c).sort((a, b) => b.c.cost * b.n - a.c.cost * a.n) : [];
  const parents = x ? usedIn(x.id) : [], above = x ? allAbove(x.id) : new Set();
  $("#app").innerHTML = `<h1>Component library</h1>
    <p class="l-lede">The components a site office is built from, and the assemblies made of them, as deep as the work goes. Cost, labour and the bill of materials roll up through every level; a change to one piece moves everything that uses it. Read-only here: change a piece in <a href="/workspace/#/library/${esc(st.sel || "")}">1.0's library</a>.</p>
    <div class="l-find"><input type="search" placeholder="Find in the library" value="${esc(st.q)}" data-q aria-label="Find in the library">
      <select data-only aria-label="Show"><option value="">Everything</option><option value="assemblies"${st.only === "assemblies" ? " selected" : ""}>Assemblies</option><option value="components"${st.only === "components" ? " selected" : ""}>Components</option>${cats.map(c => `<option value="${esc(c)}"${st.only === c ? " selected" : ""}>${esc(c)}</option>`).join("")}</select>
      <span class="l-mut" data-count>${shown} of ${lib.length}</span></div>
    <div class="l-cols"><nav class="l-nav" aria-label="The library">${list || `<p class="l-mut">Nothing matches.</p>`}</nav>
    <div class="l-main">${!x ? `<p class="l-mut">The library is empty.</p>` : `
      <section class="l-panel"><small class="l-mut">${esc(x.kind)}${x.category ? " · " + esc(x.category) : ""} · ${esc(x.id)}</small><h2>${esc(x.title)}</h2>
        ${x.notes || x.basis ? `<p>${esc(x.notes || x.basis)}</p>` : ""}
        <div class="l-tiles"><div><small>Cost</small><b>${short$(r.cost)}</b><span>${money(r.cost)}</span></div><div><small>Labour</small><b>${hrs(r.hours)} h</b><span>${hrs(r.hours / 8)} ${r.hours / 8 === 1 ? "day" : "days"} for one person</span></div>
          <div><small>Pieces</small><b>${r.pieces}</b><span>${r.bom.size} kind${r.bom.size === 1 ? "" : "s"}</span></div><div><small>Levels</small><b>${r.depth}</b><span>${r.depth ? "of assembly" : "a component"}</span></div></div>
        ${isA(x) ? "" : `<dl class="l-data"><dt>Cost for one job</dt><dd>${money(+x.cost || 0)}${x.unit ? ` ${esc(x.unit)}` : ""}</dd><dt>Labour to install</dt><dd>${hrs(+x.hours || 0)} h</dd><dt>Size, mm (length, height, width)</dt><dd>${esc((x.size || []).map(n => n.toLocaleString("en-CA")).join(" × "))}</dd><dt>Colour in the model</dt><dd><i class="l-sw" style="background:${esc(x.colour || "#9aa5b1")}"></i> ${esc(x.colour || "")}</dd></dl>`}</section>
      <section class="l-panel"><h2>Where it's used</h2>${parents.length ? `<ul class="l-used">${parents.map(p => { const n = (p.parts || []).filter(q => q.use === x.id).reduce((t, q) => t + (+q.qty || 0), 0); return `<li><a href="#${esc(p.id)}">${esc(p.title)}</a> <small class="l-mut">${n} in each</small></li>`; }).join("")}</ul>
        <p class="l-mut">A change here moves ${parents.length === 1 ? "it" : "each of them"} and everything above: ${above.size} assembl${above.size === 1 ? "y" : "ies"} in all${above.size > parents.length ? ` (${[...above].filter(id => !parents.some(p => p.id === id)).map(id => esc((item(id) || {}).title || id)).join(", ")} further up)` : ""}.</p>`
        : `<p class="l-mut">Nothing in the library uses this yet.</p>`}</section>
      ${isA(x) ? `<section class="l-panel"><h2>What it's made of</h2><p class="l-mut">Open a sub-assembly to see inside it; pick any line to go to it.</p>
        <div class="l-row l-head"><span class="l-q">How many</span><span class="l-w">What</span><span class="l-n">Cost</span><span class="l-n">Labour</span></div>${tree(x.id, memo)}
        <div class="l-row"><span class="l-q"></span><span class="l-w">Putting it together</span><span class="l-n"></span><span class="l-n l-mut">${hrs(+x.hours || 0)} h</span></div></section>` : ""}
      ${isA(x) && bom.length ? `<section class="l-panel"><h2>Bill of materials</h2><p class="l-mut">Every component, all levels flattened: ${bom.length} kinds, ${r.pieces} pieces.</p>
        <div class="l-tablewrap"><table class="l-table"><thead><tr><th>Component</th><th class="n">How many</th><th class="n">Each</th><th class="n">Cost</th><th class="n">Labour</th></tr></thead><tbody>
        ${bom.map(b => `<tr><td><a href="#${esc(b.c.id)}">${esc(b.c.title)}</a></td><td class="n">${b.n}</td><td class="n">${money(b.c.cost)}</td><td class="n">${money(b.c.cost * b.n)}</td><td class="n">${hrs(b.c.hours * b.n)} h</td></tr>`).join("")}
        <tr class="tot"><td>Components</td><td class="n">${r.pieces}</td><td></td><td class="n">${money(bom.reduce((t, b) => t + b.c.cost * b.n, 0))}</td><td class="n">${hrs(bom.reduce((t, b) => t + b.c.hours * b.n, 0))} h</td></tr></tbody></table></div>
        <p><button class="v-button" data-csv>Download as CSV</button></p></section>` : ""}`}
    </div></div>`;
  $("#app").dataset.figures = x ? `sel=${x.id};cost=${Math.round(r.cost)};pieces=${r.pieces};used=${parents.length};shown=${shown}` : "";
  $("#app").onclick = e => { if (!e.target.closest("[data-csv]")) return;
    const q = v => `"${String(v).replace(/"/g, '""')}"`, rows = [["component", "how many", "each", "cost", "labour hours"], ...bom.map(b => [b.c.title, b.n, b.c.cost, b.c.cost * b.n, b.c.hours * b.n])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(q).join(",")).join("\n")], { type: "text/csv" }));
    a.download = `taskiap-demo-${x.id.replace(/^(component|assembly)-/, "")}-bill-of-materials.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); };
}

$("#app").addEventListener("input", e => { if (e.target.dataset.q == null) return; st.q = e.target.value; const pos = e.target.selectionStart; draw(); const n = $("[data-q]"); n.focus(); n.setSelectionRange(pos, pos); });
$("#app").addEventListener("change", e => { if (e.target.dataset.only == null) return; st.only = e.target.value; draw(); });
addEventListener("hashchange", () => { st.sel = decodeURIComponent(location.hash.slice(1)); draw(); const m = $(".l-main"); if (m) m.scrollIntoView({ block: "nearest" }); });

// 1.0's records, read from the shared store (the demonstration seeded once, as 2.0's host does, where nothing is kept yet)
async function read() {
  if (!(await St.query("select 1 from records where kind = 'meta' limit 1")).length) { const rows = seedRows({}); St.seed(rows, past(rows)); await St.idle(); }
  lib = (await St.query("select data from records where kind = 'library'")).map(r => JSON.parse(r.data)); byId = new Map(lib.map(x => [x.id, x]));
}
St.heard(kinds => { if (kinds.includes("library")) read().then(draw); });   // a change made in 1.0, in another tab
read().then(draw, e => { $("#app").innerHTML = `<h1>Component library</h1><p class="l-bad">The store didn't open: ${esc(e.message || e)}</p>`; });
