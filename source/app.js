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
const kindOf = p => { const e = p.slice(p.lastIndexOf(".") + 1); return /^(js|mjs|cjs)$/.test(e) ? "js" : e === "css" ? "css" : /^(html|svg)$/.test(e) ? "html" : e === "sp" ? "sp" : /^(json|webmanifest)$/.test(e) ? "json" : e === "md" ? "md" : /^(c|h)$/.test(e) ? "c" : "txt"; };
function tokens(src, kind) {
  const out = [], push = (c, t) => { if (t) out.push([c, t]); };
  const rules = {
    js: [["t-com", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y], ["def", /(?:function\*?|class)\s+[A-Za-z_$][\w$]*|(?:const|let|var)\s+[A-Za-z_$][\w$]*(?=\s*=)/y], ["t-str", /`(?:\\[\s\S]|[^\\`])*`|'(?:\\.|[^\\'\n])*'|"(?:\\.|[^\\"\n])*"/y], ["t-num", /\b(?:0x[\da-f]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)\b/iy], ["id", /[A-Za-z_$][\w$]*/y]],
    css: [["t-com", /\/\*[\s\S]*?\*\//y], ["t-str", /'[^'\n]*'|"[^"\n]*"/y], ["t-key", /@[\w-]+/y], ["t-num", /#[\da-f]{3,8}\b|-?\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|vmin|s|ms|deg|fr)?/iy], ["t-att", /[\w-]+(?=\s*:[^:{;]*[;}])/y]],
    html: [["t-com", /<!--[\s\S]*?-->/y], ["tag", /<\/?[A-Za-z][^>]*>/y]],
    sp: [["t-com", /--[^\n]*/y], ["t-str", /"(?:\\.|[^\\"\n])*"/y], ["t-num", /\b\d+(?:\.\d+)?\b/y], ["t-def", /^[ \t]*[A-Za-z][\w-]*(?=\s*:)/my]],
    json: [["t-str", /"(?:\\.|[^\\"])*"/y], ["t-num", /-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/iy], ["t-key", /\b(?:true|false|null)\b/y]],
    c: [["t-com", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y], ["t-key", /^[ \t]*#\s*\w+/my], ["t-str", /'(?:\\.|[^\\'\n])*'|"(?:\\.|[^\\"\n])*"/y], ["t-num", /\b(?:0x[\da-f]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)[uUlLfF]*\b/iy], ["id", /[A-Za-z_]\w*/y]],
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
const LANG = { js: "JavaScript", css: "CSS", html: "HTML", sp: "Sprout", json: "JSON", md: "Markdown", c: "C", txt: "Text" };
// its opening comment, as its summary (none, if it doesn't open with one)
function summaryOf(src, kind) {
  const s = src.replace(/^\uFEFF/, "").replace(/^#!.*\n/, ""), lines = [];
  if (kind === "js" || kind === "css" || kind === "c") { if (/^\s*\/\*/.test(s)) return (/^\s*\/\*([\s\S]*?)\*\//.exec(s) || [, ""])[1].replace(/^\s*\*\s?/gm, "").trim(); for (const l of s.split("\n")) { const m = /^\s*\/\/\s?(.*)$/.exec(l); if (!m) break; lines.push(m[1]); } }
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
// The rings of ARCHITECTURE.md: CORE UI and the apps over the engine's outer ring, which holds the CORE engine; the
// other apps below it; outside the rings, the language model and the tests. Each box is a file (a dashed one is to come,
// and links to where it's designed or lives now); each arrow says what passes. One grid of three columns, drawn at the
// page's own width, so a phone gets the same picture, narrower, read top to bottom, with nothing to scroll sideways.
const sproutDir = () => ((LIST.parts || []).find(p => p.name === "Sprout") || { dirs: ["sproutsql"] }).dirs[0];   // Sprout's folder, as the list names it
const ARCH = {
  // id: [title, file, what it is, look]: look is rec (the truth), dash (to come) or rt (the runtime)
  boxes: {
    shell: ["CORE UI", "workspace/main.js", "The shell that hosts the apps: the menu, Home and what needs attention, the command bar (views.js)"],
    reg: ["Registers", "workspace/apps.js", "Actions, RFIs, minutes and the rest: each app is configuration over one register"],
    sched: ["The schedule", "workspace/schedule.js", "Activities, their links and the critical path"],
    tests: ["The test suite", "parametricIDE/test.cjs", "Every page in a real browser, before any change is published"],
    sql: ["SQL", "workspace/sqlapp.js", "Queries the store itself; what it would change waits as a proposal"],
    room: ["Planning room", "parametricIDE/plan.js", "Pull planning on a shared screen, a phone each; opened from CORE (planroom.js)"],
    model: ["Language model", "workspace/claude.js", "Outside, and optional: Anthropic's API with your key, or the browser's own"],
    sop: ["Procedures", "workspace/sop-engine.js", "SOPs written in Sprout: checks, holds, proposals (sop-run.js)"],
    fc: ["Forecast", "workspace/forecast.js", "FMC again after every change, and what-if (whatif.js)"],
    ai: ["Assistant", "workspace/ai.js", "One picker and one queue (changes.js); it only proposes"],
    loop: ["Event loop", "engine/loop.js", "Events as rows; one step an event, one transaction; triggers only enqueue"],
    fmc: ["FMC", "engine/fmc.js", "Full Monte Carlo, run by workers off the page (fmc-pool.js, fmc-worker.js)"],
    trust: ["TRACE", "engine/trust.js", "Who did what, signed and chained, and who may"],
    store: ["The store", "engine/store.js", "SQLite in the browser: the one source of truth for every record and for Sprout source, with a log of every change and a full-text search index", "rec"],
    time: ["Time", "engine/time.js", "Dates and working days: the one copy"],
    geo: ["Site and elements", "parametricIDE/gis.js", "To come in the engine: the site frame from one stored anchor, the element register, spatial indexes and SQL functions. Now in Xtrůd (gis.js, bim.js)", "dash"],
    rt: ["One hybrid runtime", "docs/DECISIONS.md", "SQLite for the truth, queries and search · WebAssembly SIMD for dense work · WebGPU for parallel work, such as FMC · JavaScript as glue (decision 48)", "rt"],
    xtrud: ["Xtrůd", "parametricIDE/app.js", "Authoring the model in Sprout: solids, drawings, BIM, quantities"],
    pulse: ["PULSE", "pulse/app.js", "Capture on a phone: reports, photos, time"],
    sync: ["Sync server", "docs/SYNC.md", "To come: one shared copy, feeds such as weather, the morning procedures", "dash"],
    sprout: ["Sprout", () => sproutDir() + "/README.md", "The language the models and procedures are written in, with SQLite as its truth"],
  },
  // id: [name in words, label on a narrow screen, label on a wide one]
  frames: { apps: ["Apps", "Apps", "Apps · each on the engine"], ring: ["The engine (its outer ring)", "Outer ring", "The engine's outer ring · only proposes"], core: ["CORE engine", "CORE engine", "CORE engine"] },
  // top to bottom: a row of [box, column, columns]; "gap" leaves room for arrows; [frame, column, columns, depth] opens a
  // frame and "/frame" closes it
  grid: [[["shell", 0, 3]], "gap", ["apps", 0, 2, 1], [["reg", 0], ["sched", 1], ["tests", 2]], [["sql", 0], ["room", 1], ["model", 2]], "/apps", "gap",
    ["ring", 0, 3, 2], [["sop", 0], ["fc", 1], ["ai", 2]], "gap", ["core", 0, 3, 1], [["loop", 0], ["fmc", 1], ["trust", 2]], "gap", [["store", 0, 3]], [["time", 0], ["geo", 1, 2]], [["rt", 0, 3]], "/core", "/ring", "gap",
    [["xtrud", 0], ["pulse", 1], ["sync", 2]], "gap", [["sprout", 0]]],
  // [from, to, on the arrow, both ways, in words when it needs more]
  arrows: [["shell", "apps", "hosts"], ["apps", "ring", "records, events", 1, "records, read and changed only through the engine"], ["ai", "model", "asks, if you choose", 0, "asks, only if you choose one"],
    ["sop", "loop", "events; proposals", 1, "events in, proposals out"], ["fc", "fmc", "runs", 0, "runs, in workers"], ["ai", "trust", "applied, signed", 0, "proposals, which a person applies and TRACE signs"],
    ["loop", "store", "events as rows", 1, "events as rows, one step a transaction"], ["trust", "store", "signs each change"],
    ["xtrud", "core", "schedule, rows", 1, "the schedule both ways; its builds will publish derived rows (elements, the site)"], ["pulse", "core", "reports", 0, "reports, through its outbox for now"],
    ["sync", "core", "change log", 1, "the store's change log, both ways (to come)"], ["sprout", "xtrud", "models", 0, "models, written in Sprout and kept in the store"]],
};
function architecture() {
  const name = id => ARCH.boxes[id] ? ARCH.boxes[id][0] : ARCH.frames[id][0], fileOf = id => { const f = ARCH.boxes[id][1]; return typeof f === "function" ? f() : f; };
  const who = id => ARCH.boxes[id] ? `<a href="#${esc(fileOf(id))}">${esc(name(id))}</a>` : `<b>${esc(name(id))}</b>`;
  const words = ARCH.arrows.map(([a, b, what, both, more]) => `<li>${who(a)} ${both ? "↔" : "→"} ${who(b)}: ${esc(more || what)}</li>`).join("");
  return `<p class="small mut">The rings: the CORE engine at the centre, its outer ring around it, the apps and CORE UI over it, and the other apps beside. Each box is a file: select it to read it; a dashed one is to come. Arrows show what passes, and a two-headed arrow goes both ways. Everything runs in the browser; the only thing that leaves it is a question to a language model, if you choose one.</p>
  <div class="arch" id="arch"></div><details class="archwords"><summary>The diagram in words</summary><ul>${words}</ul></details>`;
}
// drawn once the page is there, at its width, and again when that changes (a phone turned) or the fonts arrive
function drawArch(force) {
  const el = document.getElementById("arch"); if (!el) return;
  const W = Math.max(300, Math.min(1100, Math.floor(el.clientWidth))), narrow = W < 640;
  if (!force && +el.dataset.w === W && el.firstChild) return; el.dataset.w = W;
  const P = narrow ? 7 : 10, GAP = narrow ? 12 : 20, ROW = narrow ? 8 : 12, ARGAP = narrow ? 30 : 34, LH = 18, x0 = 2 * P + 3;
  const cw = (W - 2 * x0 - 2 * GAP) / 3, colX = c => x0 + c * (cw + GAP), spanW = n => n * cw + (n - 1) * GAP;
  const F = narrow ? { t: 13.5, f: 10, d: 11.5, lh: 14.5, pad: 8, c: 10.5 } : { t: 15, f: 11, d: 12.5, lh: 16, pad: 11, c: 11.5 };
  const SANS = '"Atkinson Hyperlegible",system-ui,sans-serif', ctx = drawArch.ctx = drawArch.ctx || document.createElement("canvas").getContext("2d");
  const width = (s, font) => { ctx.font = font; return ctx.measureText(s).width; };
  const wrap = (s, font, max) => { const out = []; let line = ""; for (const w of s.split(" ")) { const t = line ? line + " " + w : w; if (line && width(t, font) > max) { out.push(line); line = w; } else line = t; } return line ? [...out, line] : out; };
  const fileOf = id => { const f = ARCH.boxes[id][1]; return typeof f === "function" ? f() : f; }, shown = f => narrow ? f.split("/").pop() : f.replace(/^(workspace|engine)\//, "");
  const R = new Map(), frames = []; let y = 2, sp = 0;
  for (const r of ARCH.grid) {
    if (r === "gap") sp = ARGAP;
    else if (typeof r === "string") { const fr = R.get(r.slice(1)); y += P; fr.h = y - fr.y; sp = ROW; }
    else if (typeof r[0] === "string") { const [id, c, n, d] = r, fr = { id, x: colX(c) - d * P, y: y + sp, w: spanW(n) + 2 * d * P, frame: 1 }; R.set(id, fr); frames.push(fr); y = fr.y + P + LH; sp = 0; }
    else { const top = y + sp; let h = 0;
      for (const [id, c, n = 1] of r) { const [t, , d] = ARCH.boxes[id], w = spanW(n), inner = w - 2 * F.pad, b = { id, x: colX(c), y: top, w, tl: wrap(t, `700 ${F.t}px ${SANS}`, inner), dl: wrap(d, `${F.d}px ${SANS}`, inner) };
        b.h = 2 * F.pad + b.tl.length * (F.t + 3) + F.f + 6 + b.dl.length * F.lh; h = Math.max(h, b.h); R.set(id, b); }
      for (const [id] of r) R.get(id).h = h; y = top + h; sp = ROW; }
  }
  const H = Math.ceil(y + 2);
  // an arrow runs straight between the facing edges where they overlap, else centre to centre
  const edge = (a, b) => { const lo = Math.max(a.x, b.x) + 12, hi = Math.min(a.x + a.w, b.x + b.w) - 12, x = Math.max(lo, Math.min(hi, a.x + a.w / 2));
    if (b.y >= a.y + a.h) return lo <= hi ? [x, a.y + a.h, x, b.y] : [a.x + a.w / 2, a.y + a.h, b.x + b.w / 2, b.y];
    if (a.y >= b.y + b.h) return lo <= hi ? [x, a.y, x, b.y + b.h] : [a.x + a.w / 2, a.y, b.x + b.w / 2, b.y + b.h];
    return b.x >= a.x + a.w ? [a.x + a.w, a.y + a.h / 2, b.x, b.y + b.h / 2] : [a.x, a.y + a.h / 2, b.x + b.w, b.y + b.h / 2]; };
  const lines = ARCH.arrows.map(([a, b, what, both]) => ({ l: edge(R.get(a), R.get(b)), a, b, what, both }));
  const name = id => ARCH.boxes[id] ? ARCH.boxes[id][0] : ARCH.frames[id][0];
  const arrows = lines.map(({ l: [x1, y1, x2, y2], a, b, what, both }) => `<g class="ar"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ah)"${both ? ' marker-start="url(#ah)"' : ""}/><title>${esc(name(a))} ${both ? "↔" : "→"} ${esc(name(b))}: ${esc(what)}</title></g>`).join("");
  // what passes, on the line just past where it starts (where it fits)
  const chips = lines.map(({ l: [x1, y1, x2, y2], what }) => { const fnt = `700 ${F.c}px ${SANS}`, wd = width(what, fnt);
    if (x1 === x2) return `<text class="chip" x="${x1}" y="${y1 + (y2 > y1 ? 21 : -12)}" text-anchor="middle">${esc(what)}</text>`;
    return Math.abs(x2 - x1) > wd + 10 ? `<text class="chip" x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 5}" text-anchor="middle">${esc(what)}</text>` : ""; }).join("");
  // a frame's name at its top left, moved along past any arrow that crosses it
  const labels = frames.map(fr => { const s = ARCH.frames[fr.id][narrow ? 1 : 2].toUpperCase(), ly = fr.y + P + 11, wd = width(s, `700 11px ${SANS}`) + s.length; let lx = fr.x + 10;
    for (const { l: [x1, y1, x2, y2] } of [...lines].sort((p, q) => p.l[0] - q.l[0])) if (x1 === x2 && Math.min(y1, y2) < ly && Math.max(y1, y2) > ly - 11 && x1 > lx - 8 && x1 < lx + wd + 8) lx = x1 + 10;
    return `<text class="lane" x="${lx}" y="${ly}">${esc(s)}</text>`; }).join("");
  const boxes = Object.keys(ARCH.boxes).map(id => { const b = R.get(id), [t, , d, cls] = ARCH.boxes[id], f = fileOf(id); let ty = b.y + F.pad + F.t;
    const tl = b.tl.map((s, i) => `<text x="${b.x + F.pad}" y="${ty + i * (F.t + 3)}" class="t">${esc(s)}</text>`).join(""), fy = ty + (b.tl.length - 1) * (F.t + 3) + F.f + 6;
    return `<a href="#${esc(f)}" aria-label="${esc(t)}: ${esc(f)}"><title>${esc(t)} · ${esc(f)} · ${esc(d)}</title><rect class="b ${cls || ""}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="9"/>${tl}<text x="${b.x + F.pad}" y="${fy}" class="f">${esc(shown(f))}</text>${b.dl.map((s, i) => `<text x="${b.x + F.pad}" y="${fy + 4 + (i + 1) * F.lh}" class="d">${esc(s)}</text>`).join("")}</a>`; }).join("");
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="arch-t" style="--t:${F.t}px;--f:${F.f}px;--d:${F.d}px;--c:${F.c}px"><title id="arch-t">TaskIAP's architecture: the CORE engine at the centre, its outer ring around it, the apps and CORE UI over it, Xtrůd, PULSE and the sync server to come below</title>
    <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs>
    ${frames.map(fr => `<rect class="fr fr-${fr.id}" x="${fr.x}" y="${fr.y}" width="${fr.w}" height="${fr.h}" rx="14"/>`).join("")}${arrows}${boxes}${chips}${labels}</svg>`;
}
addEventListener("resize", () => { clearTimeout(drawArch.t); drawArch.t = setTimeout(drawArch, 120); });
if (document.fonts) document.fonts.ready.then(() => drawArch(true));

// ---------------------------------------------------------------- pages: the overview, a file, a search
function overview() {
  const total = LIST.files.reduce((t, x) => t + x.lines, 0), last = recall("last", null);
  const stat = xs => `${num(xs.length)} files · ${num(xs.reduce((t, x) => t + x.lines, 0))} lines`;
  const card = pi => { const p = LIST.parts[pi], fs = LIST.files.filter(x => x.part === pi), first = fs.find(x => /(^|\/)index\.html$|main\.js$/.test(x.path)) || fs[0];
    return `<a class="part" href="#${esc(first ? first.path : "")}"><b>${esc(p.name)}</b><span class="small mut">${esc(p.dirs.filter(Boolean).map(d => d + "/").join(" ") || "the top folder")} · ${stat(fs)}</span><p>${esc(p.about)}</p>${p.groups ? `<p class="grps">${p.groups.filter((g, gi) => fs.some(x => x.group === gi)).map(g => esc(g.name)).join(" · ")}</p>` : ""}</a>`; };
  const [prog, site, exp] = LIST.sections;
  $("#main").innerHTML = `<h1>The source code</h1>${last && byPath.has(last.path) ? `<p class="cont">Continue reading: <a href="#${esc(last.path)}:${last.line || 1}">${esc(last.path)}</a></p>` : ""}
    <p>Every text file of this site as it's published: ${num(LIST.files.length)} files, ${num(total)} lines. Plain JavaScript, HTML and CSS, with no build step for the apps: what you read here is what your browser runs. The models and the procedures are written in Sprout, the language in <a href="#${esc(sproutDir())}/README.md">${esc(sproutDir())}/</a>, with SQLite as its truth.</p>
    <h2 id="architecture">How it fits together</h2>${architecture()}
    <h2>${esc(prog.name)}</h2><p class="mut">${esc(prog.about)}</p><div class="parts">${prog.parts.map(card).join("")}</div>
    <h2>Where to start</h2><ul><li><a href="#workspace/main.js">workspace/main.js</a>: CORE's shell, the menu and the router.</li><li><a href="#workspace/core.js">workspace/core.js</a>: the records, their links, the register and the record drawer.</li><li><a href="#engine/loop.js">engine/loop.js</a> and <a href="#workspace/sop-engine.js">workspace/sop-engine.js</a>: the event loop, and procedures that run.</li><li><a href="#engine/fmc.js">engine/fmc.js</a> and <a href="#workspace/forecast.js">workspace/forecast.js</a>: Full Monte Carlo, and the forecast that never stops.</li><li><a href="#workspace/ai.js">workspace/ai.js</a>: the one assistant layer.</li><li><a href="#engine/store.js">engine/store.js</a>: the store, SQLite in the browser, the one source of truth.</li><li><a href="#${esc(sproutDir())}/README.md">${esc(sproutDir())}/</a>: Sprout, the language the models and procedures are written in.</li><li><a href="#parametricIDE/test.cjs">parametricIDE/test.cjs</a>: the test suite every change passes before it's published.</li><li><a href="#docs/DECISIONS.md">docs/DECISIONS.md</a>: every architecture decision, with what else was considered.</li></ul>
    <h2>${esc(site.name)}</h2><p class="mut">${esc(site.about)}</p><div class="parts">${site.parts.map(card).join("")}</div>
    <h2>${esc(exp.name)}</h2><p class="mut">${esc(exp.about)} ${stat(LIST.files.filter(x => exp.parts.includes(x.part)))}.</p>
    <ul class="exps">${exp.parts.map(pi => { const p = LIST.parts[pi], fs = LIST.files.filter(x => x.part === pi); return fs.length ? `<li><a href="#${esc(fs[0].path)}">${esc(p.name)}</a> <span class="small mut">${fs.length}${p.about ? " · " + esc(p.about) : ""}</span></li>` : ""; }).join("")}</ul>
    <h2>Left out</h2><ul class="small">${LIST.skipped.map(s => `<li>${s.path ? `<code>${esc(s.path)}</code>: ` : ""}${esc(s.why)}</li>`).join("")}<li>Other people's libraries are listed, marked <span class="libmark">lib</span> in the file list.</li></ul>`;
  drawArch();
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
