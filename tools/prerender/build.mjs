// 2.0's pages as built: each app run headless on the demonstration's records, its first view written into a page of its
// own as plain HTML, with the frame (the bar, the side menu), so a phone shows the real page at once, with JavaScript
// off or while it loads; then the same JavaScript starts on the person's own store and its first live view replaces
// the one built (tab.js, frame.js). A quiet line in a corner says so until then.
//   the Sprout apps (2/apps/index.html, the links marked data-sprout) and the lab's experiments written as Sprout pages
//   (2/lab/index.html, the same mark): 2/apps/<name>.html, app.html with the view in it
//   the plain pages whose first view is static (PLAIN): their own file, its body written again from the page as built
//   node tools/prerender/build.mjs [names…]   (the publish's rebuild runs it; needs Playwright's Chromium, NODE_PATH)
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { createServer } from "node:http";
import { createRequire } from "node:module";
const ROOT = new URL("../../", import.meta.url).pathname, APPS = join(ROOT, "2/apps/"), read = p => readFileSync(join(ROOT, p), "utf8");
import { rewriteUnscopedSelfLinks } from "./links.mjs";
const PLAIN = ["budget", "metrics", "atlas", "calculators", "library"];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// the apps, from the one list, and the lab's experiments from its list: name, title and what it is (for the page's description)
const list = read("2/apps/index.html"), only = process.argv.slice(2);
const sprout = [...[...list.matchAll(/<li><a href="([a-z][a-z0-9-]*)\.html" data-sprout>([^<]*)<\/a>:?\s*([^\n]*)<\/li>/g)].map(m => ({ name: m[1], title: m[2], about: m[3].replace(/<[^>]+>/g, "") })),
  ...[...read("2/lab/index.html").matchAll(/<li><a href="\.\.\/apps\/([a-z][a-z0-9-]*)\.html" data-sprout>([^<]*)<\/a><p>([^<]*)<\/p>/g)].map(m => ({ name: m[1], title: m[2], about: m[3] }))]
  .filter(a => !only.length || only.includes(a.name));
const plain = PLAIN.filter(n => !only.length || only.includes(n));

// the site served as the host serves it (but .js as JavaScript: the browser runs it as a module)
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".wasm": "application/wasm", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const server = createServer((req, res) => { let f = normalize(join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  try { if (!f.startsWith(ROOT)) throw 0; if (statSync(f).isDirectory()) f = join(f, "index.html"); let b = readFileSync(f);
    // The build uses fresh, disposable browser contexts. Keep their SQLite
    // store in memory, avoiding repeated private-file imports of the huge
    // public demonstration for each page. Runtime worker code is unchanged.
    if (f.endsWith("/2/host/store-worker.js")) {
      const source = String(b), from = "export async function open(opfs, bootstrap) {";
      if (!source.includes(from)) throw new Error("Prerender SQLite bootstrap changed");
      b = source.replace(from, from + " opfs = false;");
    }
    // a plain page is served without the frame its last build wrote, so frame.js draws the menu afresh (else an old one stays for good)
    if (PLAIN.some(n => f.endsWith(`/2/apps/${n}.html`))) b = String(b).replace(/<div class="shell"><aside[\s\S]*?<\/aside><div class="mainwrap">/, "");
    res.writeHead(200, { "Content-Type": TYPES[extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); res.end(b) }
  catch (e) { res.writeHead(404); res.end() } });
await new Promise(r => server.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${server.address().port}/2/apps/`;
const { chromium } = createRequire(import.meta.url)("playwright");
const browser = await chromium.launch(process.env.TASKIAP_CHROME ? { executablePath: process.env.TASKIAP_CHROME } : existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {});

// in the page, once its first view is drawn: the frame and the view as HTML, values in their attributes, the site's own
// addresses from its root, nothing that reaches off the site, and nothing the live page adds again (Find, the notes)
function capture(note) {
  const shell = document.querySelector(".shell"), copy = shell.cloneNode(true), mine = location.origin;
  const was = [...shell.querySelectorAll("input, textarea, select")], now = [...copy.querySelectorAll("input, textarea, select")];
  was.forEach((el, i) => { const c = now[i];
    if (el.tagName === "SELECT") [...c.options].forEach((o, k) => o.toggleAttribute("selected", el.options[k]?.selected));
    else if (el.tagName === "TEXTAREA") c.textContent = el.value;
    else if (el.type === "checkbox" || el.type === "radio") c.toggleAttribute("checked", el.checked);
    else c.setAttribute("value", el.value) });
  copy.querySelectorAll("#find, script, .keybar, iframe").forEach(el => el.remove());
  copy.querySelectorAll(".v-intro").forEach(el => el.textContent = "");   // the home's animation: drawn by its script on the page as built (app.html), not kept as a blank canvas   // (a frame is a page of its own: the live view starts it; Site's 4D shows its picture till then, tab.css)
  copy.querySelectorAll('[title=""]').forEach(el => el.removeAttribute("title"));   // (the views set every title, most of them empty)
  copy.querySelectorAll("[data-ms]").forEach(el => el.removeAttribute("data-ms"));   // how long a draw took
  const notes = copy.querySelector("#notes"); if (notes) notes.textContent = "";
  const edit = copy.querySelector("#edit"); if (edit) { edit.hidden = true; edit.textContent = "Edit" }
  for (const el of copy.querySelectorAll("[href], [src]")) for (const a of ["href", "src"]) { const v = el.getAttribute(a); if (v == null) continue;
    if (v.startsWith(mine)) el.setAttribute(a, v.slice(mine.length));
    else if (a === "src" && /^(https?:)?\/\//.test(v)) el.remove() }
  for (const el of copy.querySelectorAll("[style*='url(']")) if (/url\(["']?(https?:)?\/\//.test(el.getAttribute("style"))) el.removeAttribute("style");
  const app = copy.querySelector("#app"), snap = document.createElement("div"); for (const k of Object.keys(app.dataset)) delete app.dataset[k];
  snap.className = "snap"; snap.append(...app.childNodes);
  snap.querySelectorAll("input, textarea, select, button").forEach(el => el.disabled = true);   // nothing typed or tapped into it is lost: the live view's own come with it
  snap.insertAdjacentHTML("beforeend", note); app.append(snap);
  return copy.outerHTML.replaceAll(location.host, "taskiap.com");   // (PULSE's line to open it on a phone)
}
// the view as built, in the page: replaced by the first live one; a quiet line says so (another, with JavaScript off)
const NOTE = `<p class="snapnote" role="status">Loading your records…</p>`;
const PRELOAD_BEFORE = `<link rel="preload" href="../host/look.css" as="style"><link rel="preload" href="../../fonts/fonts.css" as="style">`, PRELOAD = `<link rel="preload" href="../host/kit.css" as="style">${PRELOAD_BEFORE}`;   // what tab.css imports, asked for at once (the kit first)
const THEME = `<script>try { const t = localStorage.getItem('taskiap.workspace.theme'); if (t) document.documentElement.dataset.theme = t } catch (e) {}</script>`;   // light or dark before the first paint
// Fixed published previews always depict Harbour. Before script hydration,
// never show those records or tools to an explicitly selected other portfolio.
const PREVIEW_SCOPE = `<script id="preview-scope">(()=>{let p=new URLSearchParams(location.search),w=p.get("workspace")||p.get("project");if(!["harbour-island","longlac-camp","cedar-creek-trail"].includes(w)){try{w=sessionStorage.getItem("taskiap.workspace.selected")}catch{} }if(w!=="harbour-island")document.documentElement.dataset.previewMismatch="1"})()</script><style>html[data-preview-mismatch] #app>.snap{display:none!important}html[data-preview-mismatch] #nav:not([data-launcher=tree]){visibility:hidden}</style>`;
function scopedPreview(page){return page.includes('id="preview-scope"')?page:page.replace("</head>",PREVIEW_SCOPE+"\n</head>")}


async function built(url, ready) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce", serviceWorkers: "block" }), page = await ctx.newPage();
  try { await page.goto(BASE + url); await page.waitForFunction(ready, null, { timeout: 60000, polling: 100 });
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 300)))));
    return await page.evaluate(capture, NOTE) }
  catch (e) { throw new Error(`${url}: ${e.message.split("\n")[0]}`) } finally { await ctx.close() }
}
const out = [], failed = [];
const jobs = [...sprout.map(a => async () => {
    const ready = a.name === "schedule" ? () => document.body.dataset.views && document.body.dataset.idle === "1" && document.querySelector("#nav a") && document.querySelector(".gt-wrap .gt-bar") : () => document.body.dataset.views && document.body.dataset.idle === "1" && document.querySelector("#nav a");
    const html = await built(`app.html?name=${a.name}&project=harbour-island`, ready);
    const style = { wbs: "scope", requirements: "trace" }[a.name];
    const page = read("2/apps/app.html").replace("</head>", style ? `<link rel="stylesheet" href="../host/${style}.css">\n</head>` : a.name === "home" ? `<link rel="stylesheet" href="home-qc.css">\n</head>` : a.name === "today" ? `<link rel="stylesheet" href="today-compact.css">\n</head>` : a.name === "people-on-site" ? `<link rel="stylesheet" href="people-on-site.css">\n</head>` : "</head>").replace(/<title>[^<]*<\/title>/, `<title>${esc(a.title)} · TaskIAP BETA</title>`)
      .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(a.about.length > 200 ? a.about.slice(0, 199) + "…" : a.about)}`)
      .replace(/<body>[\s\S]*?(?=<script type="module" src="..\/host\/frame.js">)/, `<body class="framed">\n<!-- written by tools/prerender/build.mjs from app.html and ${a.name}'s first view on the demonstration's records: edit app.html -->\n${rewriteUnscopedSelfLinks(html, a.name)}\n`);
    out.push([`2/apps/${a.name}.html`, scopedPreview(page)]) }),
  ...plain.map(n => async () => {
    const html = await built(`${n}.html?project=harbour-island`, () => { const a = document.querySelector("#app"), f = a?.firstElementChild; return a && document.querySelector("#nav a") && !a.querySelector(":scope > .snap") && f && !(a.children.length === 1 && f.tagName === "P" && /…$/.test(f.textContent)) });
    let page = read(`2/apps/${n}.html`); if (!page.includes(THEME)) page = page.replace(/(<link rel="icon"[^>]*>\n)/, `$1${THEME}\n`);
    if (!page.includes(PRELOAD)) page = page.includes(PRELOAD_BEFORE) ? page.replace(PRELOAD_BEFORE, PRELOAD) : page.replace(/(<link rel="stylesheet" href="..\/host\/tab.css">\n)/, `$1${PRELOAD}\n`);
    page = page.replace(/<body[^>]*>[\s\S]*?(?=<script type="module" src="..\/host\/frame.js">)/, `<body class="framed">\n<!-- the frame and the first view below are written by tools/prerender/build.mjs from the page as built (edit the bar and the footer in place) -->\n${html}\n`);
    out.push([`2/apps/${n}.html`, scopedPreview(page)]) })];
// four at a time, each in a browser context of its own (a store of its own)
const pool = async () => { for (let j; (j = jobs.shift());) try { await j() } catch (e) { failed.push(e.message) } };
await Promise.all([pool(), pool(), pool(), pool()]);
await browser.close(); server.close();
for (const [p, page] of out) if (!existsSync(join(ROOT, p)) || read(p) !== page) writeFileSync(join(ROOT, p), page);
const kb = out.map(([p, page]) => [p.split("/").pop(), Math.round(Buffer.byteLength(page) / 1024)]).sort((a, b) => b[1] - a[1]);
console.log(`prerender: ${out.length} pages (largest ${kb.slice(0, 3).map(([p, k]) => `${p} ${k} kB`).join(", ")})`);
if (failed.length) console.error(`prerender: ${failed.length} not built, their pages left as they were: ${failed.join("; ")}`);   // (a publish isn't held up by one)
if (!out.length) process.exit(1);
if (!only.length) await import('../fourd/kept.mjs');   // 4D's facts, worked out once for every visitor (tools/fourd/kept.mjs)
