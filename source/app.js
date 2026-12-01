// The source viewer: every text file of the site as published (the list is tools/source/build.mjs's), read in place,
// organized as the site is: the TaskIAP program (each part grouped by what its files do), the website, the experiments.
// The address names the file and line (#workspace/forecast.js:120). Code is coloured by a small tokenizer per kind
// of file; an import of another file is a link to it. Search reads every file once and finds the lines.
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let LIST = null, byPath = new Map();
const cache = new Map();
const text = async path => { if (!cache.has(path)) cache.set(path, fetch("../" + path).then(r => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.text(); })); return cache.get(path); };
const BIG = 1024 * 1024;   // a file bigger than this is shown only when asked, and search passes over it
const kb = n => n >= 1024 * 1024 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
const num = n => n.toLocaleString("en-CA");

// ---------------------------------------------------------------- colouring
const KEYS = new Set("await async break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while with yield true false null undefined".split(" "));
const kindOf = p => { const e = p.slice(p.lastIndexOf(".") + 1); return /^(js|mjs|cjs)$/.test(e) ? "js" : e === "css" ? "css" : /^(html|svg)$/.test(e) ? "html" : e === "sp" ? "sp" : /^(json|webmanifest)$/.test(e) ? "json" : e === "md" ? "md" : "txt"; };
function tokens(src, kind) {
  const out = [], push = (c, t) => { if (t) out.push([c, t]); };
  const rules = {
    js: [["t-com", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y], ["def", /(?:function\*?|class)\s+[A-Za-z_$][\w$]*|(?:const|let|var)\s+[A-Za-z_$][\w$]*(?=\s*=)/y], ["t-str", /`(?:\\[\s\S]|[^\\`])*`|'(?:\\.|[^\\'\n])*'|"(?:\\.|[^\\"\n])*"/y], ["t-num", /\b(?:0x[\da-f]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)\b/iy], ["id", /[A-Za-z_$][\w$]*/y]],
    css: [["t-com", /\/\*[\s\S]*?\*\//y], ["t-str", /'[^'\n]*'|"[^"\n]*"/y], ["t-key", /@[\w-]+/y], ["t-num", /#[\da-f]{3,8}\b|-?\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|vmin|s|ms|deg|fr)?/iy], ["t-att", /[\w-]+(?=\s*:[^:{;]*[;}])/y]],
    html: [["t-com", /<!--[\s\S]*?-->/y], ["tag", /<\/?[A-Za-z][^>]*>/y]],
    sp: [["t-com", /--[^\n]*/y], ["t-str", /"(?:\\.|[^\\"\n])*"/y], ["t-num", /\b\d+(?:\.\d+)?\b/y], ["t-def", /^[ \t]*[A-Za-z][\w-]*(?=\s*:)/my]],
    json: [["t-str", /"(?:\\.|[^\\"])*"/y], ["t-num", /-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/iy], ["t-key", /\b(?:true|false|null)\b/y]],
    md: [["t-def", /^#{1,6} [^\n]*/my], ["t-str", /`[^`\n]+`/y], ["t-com", /^```[\s\S]*?^```/my]],
  }[kind];
  if (!rules) return [["", src]];
  let i = 0, plain = "";
  while (i < src.length) {
    let hit = false;
    for (const [c, re] of rules) { re.lastIndex = i; const m = re.exec(src); if (!m || !m[0]) continue;
      push("", plain); plain = "";
      if (c === "id") push(KEYS.has(m[0]) ? "t-key" : "", m[0]);
      else if (c === "def") { const k = /^\S+/.exec(m[0])[0]; push("t-key", k); push("", m[0].slice(k.length, m[0].search(/[A-Za-z_$][\w$]*$/))); push("t-def", /[A-Za-z_$][\w$]*$/.exec(m[0])[0]); }
      else if (c === "tag") { const t = m[0], name = /^<\/?[A-Za-z][\w-]*/.exec(t)[0]; push("t-tag", name); let rest = t.slice(name.length), j = 0; const at = /([\w:-]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)?|[^\w]+/y;
        while (j < rest.length) { at.lastIndex = j; const a = at.exec(rest); if (!a) { push("t-tag", rest.slice(j)); break; } if (a[1]) { push("t-att", a[1]); push("", a[2]); push("t-str", a[3] || ""); } else push("t-tag", a[0]); j = at.lastIndex; } }
      else push(c, m[0]);
      i = re.lastIndex; hit = true; break; }
    if (!hit) { plain += src[i]; i++; }
  }
  push("", plain); return out;
}
// lines of coloured html; a string naming another listed file (an import) becomes a link to it
function render(src, path) {
  const kind = kindOf(path), dir = path.slice(0, path.lastIndexOf("/") + 1), lines = [""];
  const resolve = s => { const q = s.slice(1, -1); if (!/^\.{1,2}\//.test(q)) return null; const parts = (dir + q).split("/"), outp = []; for (const p of parts) { if (p === "..") outp.pop(); else if (p !== ".") outp.push(p); } const full = outp.join("/"); return byPath.has(full) ? full : null; };
  for (const [c, t] of tokens(src, kind)) {
    const link = c === "t-str" && kind === "js" && t.length < 120 ? resolve(t) : null;
    t.split("\n").forEach((piece, k) => { if (k) lines.push(""); if (!piece) return; const h = esc(piece); lines[lines.length - 1] += link ? `<a class="imp t-str" href="#${esc(link)}" title="Open ${esc(link)}">${h}</a>` : c ? `<span class="${c}">${h}</span>` : h; });
  }
  return lines;
}

// ---------------------------------------------------------------- what a file says about itself
const LANG = { js: "JavaScript", css: "CSS", html: "HTML", sp: "Sprout", json: "JSON", md: "Markdown", txt: "Text" };
// its opening comment, as its summary (none, if it doesn't open with one)
function summaryOf(src, kind) {
  const s = src.replace(/^\uFEFF/, "").replace(/^#!.*\n/, ""), lines = [];
  if (kind === "js" || kind === "css") { if (/^\s*\/\*/.test(s)) return (/^\s*\/\*([\s\S]*?)\*\//.exec(s) || [, ""])[1].replace(/^\s*\*\s?/gm, "").trim(); for (const l of s.split("\n")) { const m = /^\s*\/\/\s?(.*)$/.exec(l); if (!m) break; lines.push(m[1]); } }
  else if (kind === "sp") for (const l of s.split("\n")) { const m = /^\s*--\s?(.*)$/.exec(l); if (!m) break; lines.push(m[1]); }
  else if (kind === "html") { const m = /<meta name="description" content="([^"]*)"/.exec(s); if (m) lines.push(m[1]); }
  return lines.join(" ").replace(/\s+/g, " ").trim();
}
// its outline: plain declarations (function, class, exported or top-level const), with their lines
function outlineOf(src, kind) {
  const out = []; if (kind !== "js") return out;
  src.split("\n").forEach((l, i) => { const m = /^(?:export\s+)?(?:async\s+)?(?:function\*?\s+([A-Za-z_$][\w$]*)|class\s+([A-Za-z_$][\w$]*)|(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=)/.exec(l); if (m) out.push([m[1] || m[2] || m[3], i + 1, /^export/.test(l)]); });
  return out;
}
// a Markdown file as a page (headings, lists, tables, code, links), and its contents from its headings
function mdHtml(src) {
  const inl = t => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, h) => `<a href="${/^(https?:|\/|#)/.test(h) ? h : "#" + h}">${a}</a>`);
  const out = [], toc = []; let list = null, table = null, code = null;
  const flush = () => { if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; } if (table) { out.push(`<div class="mdtable"><table>${table.map((r, i) => `<tr>${r.map(c => i ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`).join("")}</tr>`).join("")}</table></div>`); table = null; } };
  for (const l of src.split("\n")) {
    if (code !== null) { if (/^```/.test(l)) { out.push(`<pre class="mdcode">${esc(code)}</pre>`); code = null; } else code += l + "\n"; continue; }
    if (/^```/.test(l)) { flush(); code = ""; continue; }
    const h = /^(#{1,4})\s+(.*)/.exec(l); if (h) { flush(); const id = "h-" + toc.length; toc.push([h[1].length, h[2], id]); out.push(`<h${h[1].length + 1} id="${id}">${inl(h[2])}</h${h[1].length + 1}>`); continue; }
    if (/^\|/.test(l)) { if (/^\|[\s|:-]+\|$/.test(l)) continue; (table = table || []).push(l.replace(/^\||\|$/g, "").split("|").map(c => c.trim())); continue; }
    const li = /^\s*[-*]\s+(.*)/.exec(l); if (li) { if (table) flush(); (list = list || []).push(`<li>${inl(li[1])}</li>`); continue; }
    flush(); if (l.trim()) out.push(`<p>${inl(l)}</p>`);
  }
  flush(); return { html: out.join(""), toc };
}
const pageOf = p => /\.html$/.test(p) && !/^help\/(?!index)/.test(p) ? "../" + p : null;   // a file that is a page (help fragments aren't)
const remember = (k, v) => { try { localStorage.setItem("taskiap.source." + k, JSON.stringify(v)); } catch (e) {} };
const recall = (k, d) => { try { const v = localStorage.getItem("taskiap.source." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };

// ---------------------------------------------------------------- the tree: sections, their parts, each part's groups
const inPart = (x, part) => x.part === part;
function tree(filter = "") {
  const f = filter.trim().toLowerCase(), cur = (location.hash.slice(1).split(":")[0]) || "";
  const link = (x, base) => `<a href="#${esc(x.path)}"${x.path === cur ? ' aria-current="page"' : ""}${x.lib ? ' class="lib"' : ""} title="${esc(x.path)} · ${num(x.lines)} lines${x.lib ? " · someone else's library" : ""}">${esc(x.path.slice(base.length))}</a>`;
  const byDir = (xs, part) => { const dirs = new Map(); for (const x of xs) { const base = part.dirs.find(d => d === "" ? !x.path.includes("/") : x.path.startsWith(d + "/")), b = base ? base + "/" : "", d = x.path.slice(b.length, x.path.lastIndexOf("/") + 1); (dirs.get(d) || dirs.set(d, { b, xs: [] }).get(d)).xs.push(x); }
    return [...dirs].map(([d, { b, xs }]) => d ? `<details class="dir"${f || cur.startsWith(b + d) ? " open" : ""}><summary>${esc(d)} <small>${xs.length}</small></summary>${xs.map(x => link(x, b + d)).join("")}</details>` : xs.map(x => link(x, b)).join("")).join(""); };
  $("#tree").innerHTML = LIST.sections.map(sec => {
    const body = sec.parts.map(pi => { const part = LIST.parts[pi], fs = LIST.files.filter(x => inPart(x, pi) && (!f || x.path.toLowerCase().includes(f))); if (!fs.length) return "";
      const open = f || fs.some(x => x.path === cur);
      let inner;
      if (part.groups) { inner = part.groups.map((gr, gi) => { const xs = fs.filter(x => x.group === gi); return xs.length ? `<details class="grp"${f || xs.some(x => x.path === cur) ? " open" : ""}><summary title="${esc(gr.about)}">${esc(gr.name)} <small>${xs.length}</small></summary>${byDir(xs, part)}</details>` : ""; }).join("");
        const rest = fs.filter(x => x.group < 0); if (rest.length) inner += `<details class="grp"${f || rest.some(x => x.path === cur) ? " open" : ""}><summary>${rest.every(x => x.lib) ? "Other people's libraries" : "The rest"} <small>${rest.length}</small></summary>${byDir(rest, part)}</details>`; }
      else inner = byDir(fs, part);
      return `<details class="pt"${open ? " open" : ""}><summary>${esc(part.name)} <small>${fs.length}</small></summary>${inner}</details>`; }).join("");
    return body ? `<details class="sec"${f || sec === LIST.sections[0] || body.includes('aria-current') ? " open" : ""}><summary>${esc(sec.name)}</summary>${body}</details>` : "";
  }).join("") || `<p class="small mut">No file matches.</p>`;
  const a = $("#tree a[aria-current]"); if (a) a.scrollIntoView({ block: "nearest" });
}

// ---------------------------------------------------------------- the architecture, drawn
// Each box is a file (click to read it); each arrow says what passes. Lanes from top to bottom: what people see, the
// records, the engines that run on them, what sits under the engines, and the checks. Other apps on the right.
const ARCH = {
  lanes: [["What you see", 20, 78], ["Records", 140, 92], ["Engines", 280, 96], ["Underneath", 420, 84], ["Checks", 552, 60]],
  boxes: [
    ["shell", 110, 20, 240, 78, "The shell", "workspace/main.js", ["Menu, router, basic and expert modes"]],
    ["apps", 365, 20, 240, 78, "Apps", "workspace/apps.js", ["Each app is configuration over", "one register (core.js)"]],
    ["fview", 620, 20, 240, 78, "Forecast pages", "workspace/fmc-view.js", ["The forecast, receipts, what-if,", "the cost of not acting"]],
    ["rec", 110, 140, 750, 92, "Records", "workspace/core.js", ["One set for every app, linked both ways, kept in this browser.", "Engines talk only through records: nothing writes behind them."], "rec"],
    ["data", 560, 158, 140, 56, "Demo data", "workspace/data.js", []],
    ["sched", 710, 158, 140, 56, "The schedule", "workspace/schedule-store.js", []],
    ["loop", 110, 280, 142, 96, "Event loop", "workspace/loop.js", ["Events, why-chains,", "a depth limit"]],
    ["sop", 262, 280, 142, 96, "Procedures", "workspace/sop-engine.js", ["SOPs that run: checks,", "holds, proposals"]],
    ["fc", 414, 280, 142, 96, "Forecast", "workspace/forecast.js", ["Continuous FMC after", "every change"]],
    ["ai", 566, 280, 142, 96, "Assistant", "workspace/ai.js", ["One picker, one queue;", "it only proposes"]],
    ["trust", 718, 280, 142, 96, "TRACE", "workspace/trust.js", ["Who, what they may do,", "a signed chain"]],
    ["sprout", 262, 420, 142, 84, "Sprout", "sprout3/sprout3.js", ["The language the", "procedures are in"]],
    ["pool", 414, 420, 142, 84, "Workers", "workspace/fmc-pool.js", ["fmc.js, run in a pool", "off the page"]],
    ["queue", 566, 420, 142, 84, "Changes waiting", "workspace/changes.js", ["A person applies it,", "or turns it down"]],
    ["model", 718, 420, 142, 84, "Language model", "workspace/claude.js", ["Anthropic's API (your", "key) or Chrome's own"]],
    ["tests", 110, 552, 750, 60, "The test suite", "parametricIDE/test.cjs", ["Every page in a real browser, before any change is published"], "dash"],
    ["pulse", 890, 140, 190, 92, "PULSE", "pulse/app.js", ["The field app on a phone:", "reports, photos, time"]],
    ["xtrud", 890, 280, 190, 96, "Xtrůd", "parametricIDE/app.js", ["The model, in Sprout:", "requirements, cost, time"]],
    ["room", 890, 420, 190, 84, "Planning room", "parametricIDE/plan.js", ["Pull planning on a shared", "screen, a phone each"]],
  ],
  // [from, to, what passes, both ways]: from/to are box ids; the line runs between their nearest edges
  arrows: [["shell", "rec", "reads, edits"], ["apps", "rec", "registers"], ["fview", "rec", "reads forecast records"],
    ["loop", "rec", "events", 1], ["sop", "rec", "checks, proposals", 1], ["fc", "rec", "forecast records", 1], ["ai", "rec", "reads what's in view"], ["trust", "rec", "signs each change", 1],
    ["sop", "sprout", "runs steps"], ["fc", "pool", "runs"], ["ai", "queue", "proposes"], ["ai", "model", "asks"],
    ["pulse", "rec", "progress, via its outbox"], ["xtrud", "sched", "the schedule, requirements", 1], ["room", "xtrud", "the plan", 1]],
};
function architecture() {
  const B = new Map(ARCH.boxes.map(b => [b[0], b]));
  const edge = (a, b) => { const [, ax, ay, aw, ah] = a, [, bx, by, bw, bh] = b, lo = Math.max(ax, bx) + 12, hi = Math.min(ax + aw, bx + bw) - 12, x = Math.max(lo, Math.min(hi, ax + aw / 2));
    if (by >= ay + ah) return lo <= hi ? [x, ay + ah, x, by] : [ax + aw / 2, ay + ah, bx + bw / 2, by];   // below: straight down where they overlap, else corner to corner
    if (ay >= by + bh) return lo <= hi ? [x, ay, x, by + bh] : [ax + aw / 2, ay, bx + bw / 2, by + bh];
    return bx >= ax + aw ? [ax + aw, ay + ah / 2, bx, by + bh / 2] : [ax, ay + ah / 2, bx + bw, by + bh / 2]; };
  const box = ([id, x, y, w, h, t, f, d, cls]) => `<a href="#${esc(f)}" aria-label="${esc(t)}: ${esc(f)}"><title>${esc(t)} · ${esc(f)}${d.length ? " · " + esc(d.join(" ")) : ""}</title><rect class="b ${cls || ""}" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>
    <text x="${x + 12}" y="${y + 22}" class="t">${esc(t)}</text><text x="${x + 12}" y="${y + 38}" class="f">${esc(f.replace(/^workspace\//, ""))}</text>${d.map((l, i) => `<text x="${x + 12}" y="${y + 58 + i * 15}" class="d">${esc(l)}</text>`).join("")}</a>`;
  const arrow = ([a, b, what, both]) => { const [x1, y1, x2, y2] = edge(B.get(a), B.get(b));
    return `<g class="ar"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ah)"${both ? ' marker-start="url(#ah)"' : ""}/><title>${esc(B.get(a)[5])} → ${esc(B.get(b)[5])}: ${esc(what)}</title></g>`; };
  const words = ARCH.arrows.map(([a, b, what, both]) => `<li><a href="#${esc(B.get(a)[6])}">${esc(B.get(a)[5])}</a> ${both ? "↔" : "→"} <a href="#${esc(B.get(b)[6])}">${esc(B.get(b)[5])}</a>: ${esc(what)}</li>`).join("");
  return `<p class="small mut">Each box is a file: select it to read it. Arrows show what passes, and a two-headed arrow goes both ways. Everything runs in the browser; the only thing that leaves it is a question to a language model, if you choose one.</p>
  <p class="small mut archhint">On a narrow screen, the diagram scrolls sideways.</p><div class="arch"><svg viewBox="0 0 1100 625" role="img" aria-labelledby="arch-t"><title id="arch-t">TaskIAP's architecture: pages over one set of records, engines that talk only through the records, and the other apps beside</title>
    <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs>
    ${ARCH.lanes.map(([n, y, h]) => `<text x="8" y="${y + h / 2 + 4}" class="lane">${esc(n.toUpperCase())}</text>`).join("")}<text x="890" y="130" class="lane">OTHER APPS</text>
    ${ARCH.arrows.map(arrow).join("")}${ARCH.boxes.map(box).join("")}</svg></div>
  <details class="archwords"><summary>The diagram in words</summary><ul>${words}</ul></details>`;
}

// ---------------------------------------------------------------- pages: the overview, a file, a search
function overview() {
  const total = LIST.files.reduce((t, x) => t + x.lines, 0), last = recall("last", null);
  const stat = xs => `${num(xs.length)} files · ${num(xs.reduce((t, x) => t + x.lines, 0))} lines`;
  const card = pi => { const p = LIST.parts[pi], fs = LIST.files.filter(x => x.part === pi), first = fs.find(x => /(^|\/)index\.html$|main\.js$/.test(x.path)) || fs[0];
    return `<a class="part" href="#${esc(first ? first.path : "")}"><b>${esc(p.name)}</b><span class="small mut">${esc(p.dirs.filter(Boolean).map(d => d + "/").join(" ") || "the top folder")} · ${stat(fs)}</span><p>${esc(p.about)}</p>${p.groups ? `<p class="grps">${p.groups.filter((g, gi) => fs.some(x => x.group === gi)).map(g => esc(g.name)).join(" · ")}</p>` : ""}</a>`; };
  const [prog, site, exp] = LIST.sections;
  $("#main").innerHTML = `<h1>The source code</h1>${last && byPath.has(last.path) ? `<p class="cont">Continue reading: <a href="#${esc(last.path)}:${last.line || 1}">${esc(last.path)}</a></p>` : ""}
    <p>Every text file of this site as it's published: ${num(LIST.files.length)} files, ${num(total)} lines. Plain JavaScript, HTML and CSS, with no build step for the apps: what you read here is what your browser runs. The models and the procedures are written in Sprout, the language in <a href="#sprout3/sprout3.js">sprout3</a>.</p>
    <h2 id="architecture">How it fits together</h2>${architecture()}
    <h2>${esc(prog.name)}</h2><p class="mut">${esc(prog.about)}</p><div class="parts">${prog.parts.map(card).join("")}</div>
    <h2>Where to start</h2><ul><li><a href="#workspace/main.js">workspace/main.js</a>: CORE's shell, the menu and the router.</li><li><a href="#workspace/core.js">workspace/core.js</a>: the records, their links, the register and the record drawer.</li><li><a href="#workspace/loop.js">workspace/loop.js</a> and <a href="#workspace/sop-engine.js">workspace/sop-engine.js</a>: the event loop, and procedures that run.</li><li><a href="#workspace/fmc.js">workspace/fmc.js</a> and <a href="#workspace/forecast.js">workspace/forecast.js</a>: Full Monte Carlo, and the forecast that never stops.</li><li><a href="#workspace/ai.js">workspace/ai.js</a>: the one assistant layer.</li><li><a href="#parametricIDE/test.cjs">parametricIDE/test.cjs</a>: the test suite every change passes before it's published.</li><li><a href="#2026experiments/giga/DECISIONS.md">2026experiments/giga/DECISIONS.md</a>: every architecture decision, with what else was considered.</li></ul>
    <h2>${esc(site.name)}</h2><p class="mut">${esc(site.about)}</p><div class="parts">${site.parts.map(card).join("")}</div>
    <h2>${esc(exp.name)}</h2><p class="mut">${esc(exp.about)} ${stat(LIST.files.filter(x => exp.parts.includes(x.part)))}.</p>
    <ul class="exps">${exp.parts.map(pi => { const p = LIST.parts[pi], fs = LIST.files.filter(x => x.part === pi); return fs.length ? `<li><a href="#${esc(fs[0].path)}">${esc(p.name)}</a> <span class="small mut">${fs.length}${p.about ? " · " + esc(p.about) : ""}</span></li>` : ""; }).join("")}</ul>
    <h2>Left out</h2><ul class="small">${LIST.skipped.map(s => `<li>${s.path ? `<code>${esc(s.path)}</code>: ` : ""}${esc(s.why)}</li>`).join("")}<li>Other people's libraries are listed, marked <span class="libmark">lib</span> in the file list.</li></ul>`;
}
async function file(path, line) {
  const meta = byPath.get(path); if (!meta) { $("#main").innerHTML = `<p>There's no file <code>${esc(path)}</code> in the list. <a href="#">All the files</a></p>`; return; }
  if (meta.bytes > BIG && !file.big?.has(path)) { $("#main").innerHTML = `<div class="crumbs"><a href="#">source</a> / ${esc(path)}</div><p>This file is ${kb(meta.bytes)}${meta.lib ? ", someone else's library" : ""}: big enough to slow a phone down. <button class="btn small" id="showbig" type="button">Show it anyway</button> <a class="btn alt small" href="../${esc(path)}" target="_blank" rel="noopener">Raw</a></p>`;
    $("#showbig").onclick = () => { (file.big = file.big || new Set()).add(path); file(path, line); }; return; }
  $("#main").innerHTML = `<p class="mut">Loading ${esc(path)}…</p>`;
  let src; try { src = await text(path); } catch (e) { $("#main").innerHTML = `<p>It couldn't be loaded: ${esc(e.message)}</p>`; return; }
  const kind = kindOf(path), lines = render(src, path), crumbs = path.split("/").map((p, i, a) => i < a.length - 1 ? `${esc(p)}/` : `<b>${esc(p)}</b>`).join(""), sum = summaryOf(src, kind), outl = outlineOf(src, kind), page = pageOf(path), asPage = kind === "md" && recall("mdsource", false) !== true;
  const md = kind === "md" ? mdHtml(src) : null, wrap = recall("wrap", false);
  if (line > lines.length) line = lines.length;
  $("#main").innerHTML = `<div class="filehead"><div><div class="crumbs"><a href="#">source</a> / ${crumbs}</div><div class="small mut">${esc(LANG[kind] || kind)} · ${num(meta.lines)} lines · ${kb(meta.bytes)} · ${esc(LIST.parts[meta.part].name)}${meta.group >= 0 ? " · " + esc(LIST.parts[meta.part].groups[meta.group].name) : ""}${meta.lib ? ` · <span class="libmark">someone else's library</span>` : ""}</div></div>
    <div class="tools">${md ? `<button class="btn alt small" id="mdtoggle" type="button">${asPage ? "Show the source" : "Read it as a page"}</button>` : `<input type="search" id="find" placeholder="Find in this file" aria-label="Find in this file"><span class="small mut" id="found"></span><label class="small"><input type="checkbox" id="wrap"${wrap ? " checked" : ""}> Wrap</label>`}
      ${outl.length ? `<select id="outline" aria-label="Jump to a definition"><option value="">Jump to…</option>${outl.map(([n, l, ex]) => `<option value="${l}">${ex ? "↗ " : ""}${esc(n)} · ${l}</option>`).join("")}</select>` : ""}
      <button class="btn alt small" id="copypath" type="button">Copy the path</button>${page ? `<a class="btn alt small" href="${esc(page)}" target="_blank" rel="noopener">Open the page</a>` : ""}<a class="btn alt small" href="../${esc(path)}" target="_blank" rel="noopener">Raw</a></div></div>
    ${sum ? `<p class="summary">${esc(sum.length > 600 ? sum.slice(0, 599) + "…" : sum)}</p>` : ""}
    ${md && asPage ? `${md.toc.length > 3 ? `<nav class="toc" aria-label="Contents"><b>Contents</b><ol>${md.toc.filter(([lv]) => lv <= 2).map(([lv, h, id]) => `<li><a href="#${esc(path)}" data-to="${id}">${esc(h.replace(/[*`]/g, ""))}</a></li>`).join("")}</ol></nav>` : ""}<article class="mdpage">${md.html}</article>`
      : `<pre class="code${wrap ? " wrap" : ""}" id="code">${lines.map((h, i) => `<span class="l" id="L${i + 1}"><a class="n" href="#${esc(path)}:${i + 1}" aria-label="Line ${i + 1}">${i + 1}</a>${h}</span>`).join("")}</pre>`}`;
  remember("last", { path, line: line || 1 });
  const tog = $("#mdtoggle"); if (tog) tog.onclick = () => { remember("mdsource", asPage); file(path, line); };
  for (const a of document.querySelectorAll(".toc [data-to]")) a.onclick = e => { e.preventDefault(); document.getElementById(a.dataset.to).scrollIntoView({ block: "start" }); };
  const ol = $("#outline"); if (ol) ol.onchange = () => { if (ol.value) location.hash = `${path}:${ol.value}`; };
  $("#copypath").onclick = async () => { try { await navigator.clipboard.writeText(path); $("#copypath").textContent = "Copied"; } catch (e) { $("#copypath").textContent = path; } };
  const wr = $("#wrap"); if (wr) wr.onchange = () => { remember("wrap", wr.checked); $("#code").classList.toggle("wrap", wr.checked); };
  if (!$("#code")) { document.title = `${path} · Source code · TaskIAP`; window.scrollTo(0, 0); return; }
  document.title = `${path} · Source code · TaskIAP`;
  if (line) { const el = document.getElementById("L" + line); if (el) { el.classList.add("on"); el.scrollIntoView({ block: "center" }); } } else window.scrollTo(0, 0);
  // find in this file: every line that has it, Enter for the next
  let hits = [], at = -1; const find = $("#find"); if (!find) return;
  find.oninput = () => { const q = find.value.toLowerCase(); for (const el of document.querySelectorAll(".code .l.hit")) el.classList.remove("hit"); hits = []; at = -1;
    if (q.length > 1) src.split("\n").forEach((l, i) => { if (l.toLowerCase().includes(q)) { hits.push(i + 1); document.getElementById("L" + (i + 1)).classList.add("hit"); } });
    $("#found").textContent = q.length > 1 ? `${hits.length} line${hits.length === 1 ? "" : "s"}` : ""; };
  find.onkeydown = e => { if (e.key === "Enter" && hits.length) { e.preventDefault(); at = (at + 1) % hits.length; document.getElementById("L" + hits[at]).scrollIntoView({ block: "center" }); $("#found").textContent = `${at + 1} of ${hits.length}`; } };
}
async function grep(q) {
  q = q.trim(); if (q.length < 2) return; location.hash = ($("#grep").scope.value === "all" ? "searchall:" : "search:") + encodeURIComponent(q);
}
async function searchPage(q, all) {
  document.title = `Search: ${q} · Source code · TaskIAP`; $("#grep").q.value = q; $("#grep").scope.value = all ? "all" : "prog";
  const pool = LIST.files.filter(x => x.bytes <= BIG && (all || LIST.sections[0].parts.includes(x.part)));
  $("#main").innerHTML = `<h1>Search</h1><p class="small mut">${all ? "The whole site" : `${esc(LIST.sections[0].name)} only`} (${num(pool.length)} files; files over ${kb(BIG)} aren't searched). <a href="#${all ? "search:" : "searchall:"}${encodeURIComponent(q)}">${all ? `Search ${esc(LIST.sections[0].name)} only` : "Search the whole site"}</a></p><p class="mut" id="gs">Reading the files… 0 of ${pool.length}</p><div class="results" id="res"></div>`;
  const ql = q.toLowerCase(), found = []; let done = 0;
  const queue = pool.slice(), worker = async () => { while (queue.length) { const x = queue.shift(); try { const t = await text(x.path); t.split("\n").forEach((l, i) => { if (l.toLowerCase().includes(ql)) found.push([x.path, i + 1, l]); }); } catch (e) {} done++; if (done % 20 === 0 && $("#gs")) $("#gs").textContent = `Reading the files… ${done} of ${pool.length}`; } };
  await Promise.all(Array.from({ length: 6 }, worker));
  if (!$("#res")) return;
  const byFile = new Map(); for (const f of found) (byFile.get(f[0]) || byFile.set(f[0], []).get(f[0])).push(f);
  const mark = l => { const i = l.toLowerCase().indexOf(ql), s = Math.max(0, i - 50), part = l.slice(s, i + q.length + 70).trimStart(); const j = part.toLowerCase().indexOf(ql); return esc(part.slice(0, j)) + `<b>${esc(part.slice(j, j + q.length))}</b>` + esc(part.slice(j + q.length)); };
  $("#gs").textContent = `“${q}”: ${num(found.length)} line${found.length === 1 ? "" : "s"} in ${byFile.size} file${byFile.size === 1 ? "" : "s"}${found.length > 400 ? " (the first 400 shown)" : ""}.`;
  let shown = 0; $("#res").innerHTML = [...byFile].map(([p, ls]) => { if (shown >= 400) return ""; const take = ls.slice(0, Math.max(0, 400 - shown)); shown += take.length;
    return `<h3><a href="#${esc(p)}">${esc(p)}</a> <small class="mut">${ls.length}</small></h3>${take.map(([, n, l]) => `<a href="#${esc(p)}:${n}">${String(n).padStart(5)}  ${mark(l)}</a>`).join("")}`; }).join("");
}

// ---------------------------------------------------------------- the address is the page
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  document.body.classList.remove("tree"); $("#treebtn").setAttribute("aria-expanded", "false");
  if (h.startsWith("search:")) { searchPage(h.slice(7), false); return; }
  if (h.startsWith("searchall:")) { searchPage(h.slice(10), true); return; }
  tree($("#filter").value);
  if (h === "architecture") { overview(); document.title = "Architecture · Source code · TaskIAP"; $("#architecture").scrollIntoView({ block: "start" }); return; }
  if (!h) { document.title = "Source code · TaskIAP"; return overview(); }
  const m = /^(.*?)(?::(\d+))?$/.exec(h); file(m[1], m[2] ? +m[2] : 0);
}
fetch("files.json").then(r => r.json()).then(j => { j.files = j.files.map(([path, bytes, lines, part, group, lib]) => ({ path, bytes, lines, part, group, lib: !!lib })); LIST = j; byPath = new Map(j.files.map(x => [x.path, x])); route(); })
  .catch(e => { $("#main").innerHTML = `<p>The list of files couldn't be loaded: ${esc(e.message)}</p>`; });
addEventListener("hashchange", route);
$("#filter").oninput = e => tree(e.target.value);
$("#grep").onsubmit = e => { e.preventDefault(); grep(e.target.q.value); };
addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $("#grep").q.focus(); } });
$("#filter").onkeydown = e => { if (e.key === "Escape") { e.target.value = ""; tree(""); } };
$("#treebtn").onclick = () => { const on = document.body.classList.toggle("tree"); $("#treebtn").setAttribute("aria-expanded", String(on)); };
