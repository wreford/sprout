// Experimental: the component library. Components, and assemblies made of components and of other assemblies, as deep
// as the work goes: a door and four cribbing stacks make an office unit, two office units and a stair make an office
// stack, the office stack, the washroom block and the perimeter make the standard compound, and two compounds make a
// campus. Cost, labour and the bill of materials roll up through every level; a change to one piece moves everything
// that uses it. Any assembly can be built in Xtrůd as a model: each piece a block of its own size where it sits.
import { db, esc, money, short$, persist, reindex, toast } from "./core.js";
import * as C3 from "./chart3d.js";

const st = { sel: "assembly-standard-compound", q: "", pic: null };
export const item = id => db.library.find(x => x.id === id);
const isA = x => x && x.kind === "Assembly";
const nameOf = id => (id || "").replace(/^(component|assembly)-/, "");

// everything an item adds up to: cost, hours, pieces, how many levels deep, and its bill of materials (component → how many)
export function roll(id, memo = new Map(), path = new Set()) {
  if (memo.has(id)) return memo.get(id);
  const x = item(id); if (!x || path.has(id)) return { cost: 0, hours: 0, pieces: 0, depth: 0, bom: new Map() };
  if (!isA(x)) { const r = { cost: +x.cost || 0, hours: +x.hours || 0, pieces: 1, depth: 0, bom: new Map([[id, 1]]) }; memo.set(id, r); return r; }
  path.add(id); const r = { cost: 0, hours: +x.hours || 0, pieces: 0, depth: 1, bom: new Map() };
  for (const p of x.parts || []) { const c = roll(p.use, memo, path), n = +p.qty || 0;
    r.cost += c.cost * n; r.hours += c.hours * n; r.pieces += c.pieces * n; r.depth = Math.max(r.depth, c.depth + 1);
    for (const [k, v] of c.bom) r.bom.set(k, (r.bom.get(k) || 0) + v * n); }
  path.delete(id); memo.set(id, r); return r;
}
// does a's tree use b anywhere (so b can't take a, or it would hold itself)
const uses = (a, b, seen = new Set()) => { if (a === b) return true; const x = item(a); if (!x || !x.parts || seen.has(a)) return false; seen.add(a); return (x.parts || []).some(p => uses(p.use, b, seen)); };
export const usedIn = id => db.library.filter(x => isA(x) && (x.parts || []).some(p => p.use === id));

// every component of an assembly where it sits: its size turned when a run is turned through 90°
export function placed(id, at = [0, 0, 0], turn = false, out = [], guard = 0) {
  const x = item(id); if (!x || guard > 12) return out;
  if (!isA(x)) { const [l, h, w] = x.size || [1000, 1000, 1000]; out.push({ id, at, size: turn ? [w, h, l] : [l, h, w], turn }); return out; }
  for (const p of x.parts || []) for (let i = 0; i < (+p.qty || 0); i++) {
    const s = p.step || [0, 0, 0], o = [p.at[0] + s[0] * i, p.at[1] + s[1] * i, p.at[2] + s[2] * i], r = turn ? [o[2], o[1], o[0]] : o;
    placed(p.use, [at[0] + r[0], at[1] + r[1], at[2] + r[2]], turn !== !!p.turn, out, guard + 1); }
  return out;
}
// the assembly as Sprout: one part for each kind of piece (and each way it's turned), each placed where it sits
export function sprout(id) {
  const x = item(id), all = placed(id), q = s => String(s).replace(/"/g, "'"), r = roll(id), kinds = new Map();
  for (const p of all) { const k = nameOf(p.id) + (p.turn ? "-turned" : ""); if (!kinds.has(k)) kinds.set(k, p); }
  const L = [`-- Experimental: ${q(x.title)}, from TaskIAP's component library (fictional demo data).`, `-- ${r.pieces} pieces, ${r.depth} level${r.depth === 1 ? "" : "s"} of assembly, ${money(r.cost)} and ${Math.round(r.hours)} labour hours as the library rolls it up.`,
    `-- Each piece is a block of its size where the library sets it. Change the library and build it again; change it here to try a layout.`];
  for (const [k, p] of kinds) { const c = item(p.id); L.push(`${k} : part "${q(c.title)}"`, `  colour : ${c.colour || "#9aa5b1"}`, `  body : block [[0, 0, 0], [${p.size.join(", ")}]]`, `  kind : "${q(c.category || "piece")}"`, `  price : per-piece [${+c.cost || 0}, source : "library"]`); }
  L.push("", `whole : assembly "${q(x.title)}"`);
  all.forEach((p, i) => L.push(`  p-${i + 1} : add ${nameOf(p.id)}${p.turn ? "-turned" : ""}`, `  p-${i + 1}-at : set-out [p-${i + 1}, [${p.at.map(Math.round).join(", ")}]]`));
  if (all.length) L.push(`  grounded : fixed p-1`);
  // a floating name over each of the assembly's own parts
  const top = Math.max(0, ...all.map(p => p.at[1] + p.size[1]));
  (x.parts || []).forEach((p, i) => { if (!isA(item(p.use))) return; const sub = placed(p.use, p.at, !!p.turn); if (!sub.length) return;
    const cx = (Math.min(...sub.map(s => s.at[0])) + Math.max(...sub.map(s => s.at[0] + s.size[0]))) / 2, cz = (Math.min(...sub.map(s => s.at[2])) + Math.max(...sub.map(s => s.at[2] + s.size[2]))) / 2;
    L.push(`  name-${i + 1} : label ["${q(item(p.use).title)}", [${Math.round(cx)}, ${Math.round(top + 800)}, ${Math.round(cz)}], size : 700, anchor : "bottom"]`); });
  return L.join("\n") + "\n";
}

const hrs = h => (Math.round(h * 10) / 10).toLocaleString("en-CA");
function tree(id, depth = 0, memo, path = new Set()) {
  const x = item(id); if (!isA(x) || path.has(id) || depth > 12) return ""; path = new Set(path).add(id);
  return `<ul class="ltree">${(x.parts || []).map((p, i) => { const c = item(p.use), r = roll(p.use, memo), n = +p.qty || 0, sub = isA(c);
    const row = `<span class="lt-q">${depth === 0 ? `<input type="number" min="0" step="1" value="${n}" data-qty="${i}" aria-label="How many ${esc(c ? c.title : p.use)}">` : `${n} ×`}</span>
      <span class="lt-w"><button class="linkish" data-pick="${esc(p.use)}">${esc(c ? c.title : p.use + " (missing)")}</button>${sub ? ` <small class="pill open">assembly</small>` : ""}</span>
      <span class="lt-n">${money(r.cost * n)}</span><span class="lt-n mut">${hrs(r.hours * n)} h</span>${depth === 0 ? `<button class="x" data-drop="${i}" title="Take it out of this assembly" aria-label="Take ${esc(c ? c.title : p.use)} out">×</button>` : ""}`;
    return sub ? `<li><details${depth < 1 ? " open" : ""}><summary>${row}</summary>${tree(p.use, depth + 1, memo, path)}</details></li>` : `<li><div class="lt-row">${row}</div></li>`; }).join("")}</ul>`;
}

export function libraryApp(host, header, open) {
  if (open && item(open)) st.sel = open;
  if (!item(st.sel)) st.sel = (db.library[0] || {}).id;
  const memo = new Map(), x = item(st.sel), r = x ? roll(x.id, memo) : null;
  const match = y => !st.q || (y.title + " " + (y.category || "")).toLowerCase().includes(st.q.toLowerCase());
  const asms = db.library.filter(y => isA(y) && match(y)).sort((a, b) => roll(b.id, memo).depth - roll(a.id, memo).depth || roll(b.id, memo).cost - roll(a.id, memo).cost);
  const comps = db.library.filter(y => !isA(y) && match(y)), cats = [...new Set(comps.map(c => c.category || "Other"))];
  const navRow = y => { const ry = roll(y.id, memo); return `<button class="lrowbtn${y.id === st.sel ? " on" : ""}" data-pick="${esc(y.id)}"><span>${esc(y.title)}</span><small>${isA(y) ? `${ry.depth} level${ry.depth === 1 ? "" : "s"} · ` : ""}${short$(ry.cost)}</small></button>`; };
  const can = x && isA(x) ? db.library.filter(y => y.id !== x.id && !uses(y.id, x.id)) : [];
  const bom = r ? [...r.bom].map(([k, n]) => ({ c: item(k), n })).filter(b => b.c).sort((a, b) => b.c.cost * b.n - a.c.cost * a.n) : [];
  const parents = x ? usedIn(x.id) : [];
  host.innerHTML = header + `<div class="lib">
    <nav class="panel libnav" aria-label="The library"><input type="search" placeholder="Find in the library" value="${esc(st.q)}" data-q aria-label="Find in the library">
      <h4>Assemblies</h4>${asms.map(navRow).join("") || `<p class="small mut">None match.</p>`}
      ${cats.map(cat => `<h4>${esc(cat)}</h4>${comps.filter(c => (c.category || "Other") === cat).map(navRow).join("")}`).join("")}
      <p class="row"><button class="btn" data-new="Assembly">New assembly</button><button class="btn" data-new="Component">New component</button></p></nav>
    <div class="libmain">${!x ? `<p class="mut">The library is empty.</p>` : `
      <section class="panel"><small class="mut">${esc(x.kind)}${x.category ? " · " + esc(x.category) : ""}</small><h2><input class="ttl" value="${esc(x.title)}" data-f="title" aria-label="Name"></h2>
        ${x.notes || x.basis ? `<p>${esc(x.notes || x.basis)}</p>` : ""}
        <div class="tiles small"><div class="tile"><small>Cost</small><b>${short$(r.cost)}</b><span>${money(r.cost)}</span></div><div class="tile"><small>Labour</small><b>${hrs(r.hours)} h</b><span>${hrs(r.hours / 8)} ${r.hours / 8 === 1 ? "day" : "days"} for one person</span></div>
          <div class="tile"><small>Pieces</small><b>${r.pieces}</b><span>${r.bom.size} kinds</span></div><div class="tile"><small>Levels</small><b>${r.depth}</b><span>${r.depth ? "of assembly" : "a component"}</span></div></div>
        ${parents.length ? `<p class="small">Used in ${parents.map(p => `<button class="linkish" data-pick="${esc(p.id)}">${esc(p.title)}</button>`).join(", ")}. A change here moves ${parents.length === 1 ? "it" : "each of them"} and everything above.</p>` : `<p class="small mut">Nothing in the library uses this yet.</p>`}</section>
      ${isA(x) ? `<section class="panel"><h2>What it's made of</h2><p class="small mut">Open a sub-assembly to see inside it; pick any line to go to it. Quantities are this assembly's own.</p>
        <div class="lt-head"><span>How many</span><span>What</span><span class="lt-n">Cost</span><span class="lt-n">Labour</span></div>${tree(x.id, 0, memo)}
        <div class="lt-row"><span class="lt-q"></span><span>Putting it together</span><span class="lt-n"></span><span class="lt-n mut"><input type="number" min="0" step="0.5" value="${+x.hours || 0}" data-f="hours" aria-label="Hours to put it together"> h</span></div>
        <form class="row ladd" data-add><select name="use" aria-label="Add from the library">${can.map(y => `<option value="${esc(y.id)}">${esc(y.title)}${isA(y) ? " (assembly)" : ""}</option>`).join("")}</select><input type="number" name="qty" min="1" value="1" aria-label="How many"><button class="btn">Add</button></form></section>`
      : `<section class="panel"><h2>The component</h2><form class="cform" data-comp>
        <label><span>Cost for one job</span><input type="number" min="0" step="10" value="${+x.cost || 0}" data-f="cost"></label><label><span>Labour hours to install</span><input type="number" min="0" step="0.5" value="${+x.hours || 0}" data-f="hours"></label>
        <label><span>Size, mm (length, height, width)</span><input value="${esc((x.size || []).join(", "))}" data-f="size"></label><label><span>Category</span><input value="${esc(x.category || "")}" data-f="category"></label>
        <label class="wide"><span>Basis</span><input value="${esc(x.basis || "")}" data-f="basis"></label></form></section>`}
      ${isA(x) && bom.length ? `<details class="panel"><summary><b>Bill of materials</b> <small class="mut">every component, all levels flattened (${bom.length} kinds, ${r.pieces} pieces)</small></summary>
        <div class="tablewrap"><table class="reg"><thead><tr><th>Component</th><th class="n">How many</th><th class="n">Each</th><th class="n">Cost</th><th class="n">Labour</th></tr></thead><tbody>
        ${bom.map(b => `<tr><td><button class="linkish" data-pick="${esc(b.c.id)}">${esc(b.c.title)}</button></td><td class="n">${b.n}</td><td class="n">${money(b.c.cost)}</td><td class="n">${money(b.c.cost * b.n)}</td><td class="n">${hrs(b.c.hours * b.n)} h</td></tr>`).join("")}
        <tr class="tot"><td><b>Components</b></td><td class="n">${r.pieces}</td><td></td><td class="n"><b>${money(bom.reduce((t, b) => t + b.c.cost * b.n, 0))}</b></td><td class="n">${hrs(bom.reduce((t, b) => t + b.c.hours * b.n, 0))} h</td></tr></tbody></table></div>
        <p class="row"><button class="btn" data-csv>Download as CSV</button></p></details>` : ""}
      ${isA(x) ? `<section class="panel"><h2>In 3D</h2><p class="small mut">Xtrůd builds the assembly as a model, every piece a block of its size where the library sets it, and renders it. The model opens in Xtrůd to change like any other.</p>
        <p class="row"><button class="btn main" data-pic>See it in 3D</button><button class="btn" data-xtrud>Open in Xtrůd</button><span class="small mut" data-said></span></p><div data-picout>${st.pic && st.pic.id === x.id ? st.pic.html : ""}</div></section>` : ""}`}
    </div></div>`;

  const redraw = () => libraryApp(host, header), save = said => { persist(); reindex(); if (said) toast(said); redraw(); };
  const qi = host.querySelector("[data-q]"); if (qi) qi.oninput = e => { st.q = e.target.value; const pos = e.target.selectionStart; redraw(); const n = host.querySelector("[data-q]"); n.focus(); n.setSelectionRange(pos, pos); };
  host.onchange = e => { const t = e.target; if (!x) return;
    if (t.dataset.qty != null) { x.parts[+t.dataset.qty].qty = Math.min(1000, Math.max(0, Math.round(+t.value || 0))); return save(); }
    const f = t.dataset.f; if (!f) return;
    if (f === "size") { const s = t.value.split(/[,×x\s]+/).map(Number).filter(n => n > 0 && n <= 1e6); if (s.length === 3) x.size = s; else return toast("A size is three numbers: length, height, width"); }
    else x[f] = f === "cost" || f === "hours" ? Math.max(0, +t.value || 0) : t.value.trim() || x[f];
    save(f === "cost" || f === "hours" ? `Changed. ${usedIn(x.id).length ? "Everything that uses it follows." : ""}` : ""); };
  host.onsubmit = e => { e.preventDefault(); const fd = new FormData(e.target), u = fd.get("use"); if (!u || !x) return;
    if (uses(u, x.id)) return toast("That would put the assembly inside itself");
    const last = (x.parts || []).slice(-1)[0], at = last ? [last.at[0] + 2000, last.at[1], last.at[2] + 2000] : [0, 0, 0];
    (x.parts = x.parts || []).push({ use: u, qty: Math.min(1000, Math.max(1, Math.round(+fd.get("qty") || 1))), at }); save(`Added ${item(u).title}`); };
  host.onclick = async e => { const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.pick) { e.preventDefault(); st.sel = t.dataset.pick; history.replaceState(null, "", "#/library/" + encodeURIComponent(st.sel)); redraw(); host.querySelector(".libmain").scrollIntoView({ block: "nearest" }); return; }
    if (t.dataset.drop != null) { e.preventDefault(); const p = x.parts.splice(+t.dataset.drop, 1)[0]; save(`Took ${(item(p.use) || {}).title || p.use} out`); return; }
    if (t.dataset.new) { const kind = t.dataset.new, title = (prompt(kind === "Assembly" ? "Name the new assembly" : "Name the new component") || "").trim().slice(0, 120); if (!title) return;
      const slug = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "new", base = (kind === "Assembly" ? "assembly-" : "component-") + slug; let id = base, n = 2; while (item(id)) id = base + "-" + n++;
      db.library.push(kind === "Assembly" ? { id, kind, title, project: "project-office-construction", category: "New", hours: 0, parts: [] } : { id, kind, title, project: "project-office-construction", category: "New", size: [1000, 1000, 1000], colour: "#9aa5b1", cost: 0, hours: 0, unit: "each" });
      st.sel = id; save(`${title} is in the library`); return; }
    if (t.hasAttribute("data-csv")) { const q = v => `"${String(v).replace(/"/g, '""')}"`, rows = [["component", "how many", "each", "cost", "labour hours"], ...bom.map(b => [b.c.title, b.n, b.c.cost, b.c.cost * b.n, b.c.hours * b.n])];
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(q).join(",")).join("\n")], { type: "text/csv" })); a.download = `taskiap-demo-${nameOf(x.id)}-bill-of-materials.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); return; }
    if (t.hasAttribute("data-xtrud")) { C3.openInXtrud(sprout(x.id)); return; }
    if (t.hasAttribute("data-pic")) { const said = host.querySelector("[data-said]"), out = host.querySelector("[data-picout]"); t.disabled = true;
      const dark = document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
      try { const url = await C3.picture(sprout(x.id), { dark, said: s => { said.textContent = s; }, boxes: placed(x.id).map(p => ({ x: p.at[0], y: p.at[1], z: p.at[2], w: p.size[0], h: p.size[1], d: p.size[2], colour: (item(p.id) || {}).colour })) }); said.textContent = "";
        st.pic = { id: x.id, html: `<figure class="c3fig"><img src="${url}" alt="${esc(x.title)}, built in Xtrůd from the library: ${r.pieces} pieces"><figcaption>${esc(x.title)} · ${r.pieces} pieces, ${r.depth} levels · <a href="${url}" download="taskiap-${nameOf(x.id)}.png">Save the picture</a></figcaption></figure>` };
        out.innerHTML = st.pic.html; } catch (er) { said.textContent = ""; out.innerHTML = `<p class="mut">${esc(er.message || er)}</p>`; }
      t.disabled = false; } };
}
