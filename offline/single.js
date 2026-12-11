// The runtime of TaskIAP's single file (packed by site.js): it unpacks the archive in the page and shows one page of
// the site from it, in this same window. The page is in the address, TaskIAP.html?open=workspace/index.html#/rfi (the
// file's first page when there's none), so a reload, Back and a bookmark keep their place.
// A page is written into this document with a <base> that puts it in a made-up folder named after the file
// (TaskIAP.html/workspace/index.html), so its relative links resolve as they do on the site. Nothing is ever loaded
// from there: scripts, styles and pictures are blob: URLs of the packed files, fetch() answers from them, and links,
// history and frames are turned back into this file's own address. Modules import each other by their full address in
// the made-up folder (a blob has no folder for ./x.js to be in), and an import map turns those into blob: URLs.
// Workers of modules can't start from a file: 1.0's fail as a worker that didn't load would, and the apps carry on
// without them (CORE runs SQLite on the page); 2.0's host runs in a hidden frame instead, its SQLite in memory (its
// banner says so).
(async function () {
  const wait = document.getElementById("taskiap-wait"), SITE = "https://taskiap.com/";
  if (typeof DecompressionStream !== "function") { wait.textContent = "This browser is too old to open TaskIAP from a file. A current Chrome, Edge, Firefox or Safari opens it."; return; }
  const bin = atob(document.getElementById("taskiap-files").textContent), gz = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) gz[i] = bin.charCodeAt(i);
  const all = new Uint8Array(await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const nl = all.indexOf(10), files = new Map(); let at = nl + 1;
  for (const [p, n] of JSON.parse(new TextDecoder().decode(all.subarray(0, nl)))) { files.set(p, all.subarray(at, at + n)); at += n; }
  const FILE = location.href.split(/[?#]/)[0], ROOT = window.TASKIAP_ROOT = FILE + "/", ask = new URLSearchParams(location.search);
  const page = files.has(ask.get("open")) ? ask.get("open") : TASKIAP_START; ask.delete("open");
  const BASE = ROOT + page + (ask.toString() ? "?" + ask : "");
  // a URL as a path in the archive, or null when it isn't in the made-up folder (one from the site's root, /x, is)
  const abs = (u, base = document.baseURI) => { u = String(u); return /^\/(?!\/)/.test(u) ? new URL(u.slice(1), ROOT) : new URL(u, base); };
  const pathOf = (u, base) => { try { const url = abs(u, base); if (!url.href.startsWith(ROOT)) return null;
    let p = decodeURIComponent(url.pathname.slice(new URL(ROOT).pathname.length)); if (!p || p.endsWith("/")) p += "index.html"; return p; } catch (e) { return null; } };
  // this file's address for a page in it; a page that isn't in it is on taskiap.com; anything else stays as it is
  const addr = (p, search, hash) => { const q = new URLSearchParams(search); q.delete("open"); if (p !== TASKIAP_START) q.set("open", p); const s = q.toString().replace(/=(?=&|$)/g, "").replace(/%2F/gi, "/"); return FILE + (s ? "?" + s : "") + hash; };
  const real = (u, base) => { const url = abs(u, base), p = pathOf(url.href); return p === null ? url.href : files.has(p) ? addr(p, url.search, url.hash) : SITE + p.replace(/(^|\/)index\.html$/, "$1"); };
  const TYPES = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", json: "application/json", webmanifest: "application/manifest+json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", wasm: "application/wasm", woff2: "font/woff2", mp3: "audio/mpeg", ogg: "audio/ogg", sp: "text/plain", txt: "text/plain", xml: "application/xml", csv: "text/csv" };
  const typeOf = p => (TYPES[p.split(".").pop().toLowerCase()] || "application/octet-stream") + (/^(text|application\/(json|xml))/.test(TYPES[p.split(".").pop().toLowerCase()] || "") ? ";charset=utf-8" : "");
  // a packed file as a blob: URL (a style sheet's own url()s first made blob: URLs too, as a blob has no folder)
  const blobs = new Map(), urlOf = p => { if (!blobs.has(p)) { let b = files.get(p); if (/\.css$/i.test(p)) b = urls(new TextDecoder().decode(b), ROOT + p); if (/\.m?js$/i.test(p)) b = mod(new TextDecoder().decode(b), ROOT + p);
    blobs.set(p, URL.createObjectURL(new Blob([b], { type: typeOf(p) }))); } return blobs.get(p); };
  // a script's imports of the files beside it, and import.meta.url, as full addresses
  const mod = (js, at) => js.replace(/\bimport\.meta\.url\b/g, JSON.stringify(at)).replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"'\n]+)\2/g, (m, a, q, u) => a + q + new URL(u, at).href + q);
  const map = (v, base, frame) => { const p = v && !/^(blob:|data:|#)/i.test(v) ? pathOf(v, base) : null; return p === null || !files.has(p) ? v : frame ? real(v, base) : urlOf(p); };
  const urls = (text, base) => text.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (m, q, u) => { const v = map(u, base); return v === u ? m : `url(${q}${v}${q})`; });
  // fetch() from the archive; the rest of the network as usual (offline, it fails as it would anywhere)
  const realFetch = window.fetch.bind(window);
  window.fetch = (input, init) => { const p = pathOf(input instanceof Request ? input.url : String(input)); if (p === null) return realFetch(input, init);
    return Promise.resolve(files.has(p) ? new Response(files.get(p), { headers: { "Content-Type": typeOf(p) } }) : new Response("", { status: 404, statusText: "Not in this file" })); };
  const RealWorker = window.Worker, blob = js => URL.createObjectURL(new Blob([js], { type: "text/javascript" }));
  // 2.0's host: a worker of modules can't start from a file, so its modules run in a hidden frame of this page instead,
  // with this page's import map and fetch(); its messages go both ways as a worker's would (copied, and later), and the
  // ones sent before it has loaded wait for it
  const frameWorker = p => { const f = document.createElement("iframe"), me = new EventTarget(), wait = []; let ready = false;
    f.hidden = true; f.title = "TaskIAP 2.0's host"; document.documentElement.appendChild(f); const w = f.contentWindow;
    const send = d => setTimeout(() => w.dispatchEvent(new MessageEvent("message", { data: structuredClone(d) })));
    me.postMessage = d => ready ? send(d) : wait.push(d); me.terminate = () => f.remove(); me.onmessage = null;
    w.postMessage = d => setTimeout(() => { const e = new MessageEvent("message", { data: structuredClone(d) }); if (me.onmessage) me.onmessage(e); me.dispatchEvent(e); });
    w.fetch = window.fetch; w.taskiapReady = () => { ready = true; wait.splice(0).forEach(send); };
    w.document.open(); w.document.write(`<script type="importmap">${JSON.stringify({ imports })}<\/script><script type="module">import ${JSON.stringify(ROOT + p)}; taskiapReady();<\/script>`); w.document.close();
    return me; };
  window.Worker = function (u, o) { const p = pathOf(String(u)); if (p === null) return new RealWorker(u, o);
    return /^2\//.test(p) && files.has(p) && o && o.type === "module" ? frameWorker(p) : new RealWorker(blob("throw new Error(\"a worker can't start from a single file\")"), o); };
  // scripts, pictures, style sheets and frames made by the apps as they run
  const TAGS = { SCRIPT: "src", IMG: "src", LINK: "href", IFRAME: "src", SOURCE: "src", AUDIO: "src", VIDEO: "src" };
  const fix = (el, a, v) => TAGS[el.tagName] === a.toLowerCase() ? map(String(v), document.baseURI, el.tagName === "IFRAME") : v;
  for (const C of [HTMLScriptElement, HTMLImageElement, HTMLLinkElement, HTMLIFrameElement, HTMLSourceElement, HTMLMediaElement]) { const a = C === HTMLLinkElement ? "href" : "src", d = Object.getOwnPropertyDescriptor(C.prototype, a);
    Object.defineProperty(C.prototype, a, { ...d, set(v) { d.set.call(this, fix(this, a, v)); } }); }
  const setAttr = Element.prototype.setAttribute; Element.prototype.setAttribute = function (a, v) { return setAttr.call(this, a, fix(this, a, v)); };
  for (const k of ["pushState", "replaceState"]) { const f = history[k].bind(history); history[k] = (s, t, u) => u == null ? f(s, t) : f(s, t, real(u)); }
  const open = window.open; window.open = (u, ...r) => open.call(window, u ? real(u) : u, ...r);
  // the page, its files' addresses made blob: URLs, written into this document
  let html = new TextDecoder().decode(files.get(page)).replace(/<(link|script|img|iframe|source|video|audio)\b[^>]*>/gi, tag => tag.replace(/\b(src|href|poster)\s*=\s*(["'])([^"']*)\2/gi,
    (m, a, q, v) => a.toLowerCase() === "href" && !/^<link/i.test(tag) ? m : `${a}=${q}${map(v, BASE, /^<iframe/i.test(tag))}${q}`));
  // 2.0's pages: from a file, the records are in memory (the host's banner, shown when they are, says why)
  if (/^2\//.test(page)) html = html.replace(/(<p id="banner"[^>]*>)[\s\S]*?(<\/p>)/, "$1Opened from a file: the records are in memory, and a copy is saved in this browser a second after each change.$2");
  // every script by its full address, and the page's own import map (three, for Xtrůd) the same way
  const imports = {}; for (const p of files.keys()) if (/\.m?js$/i.test(p)) imports[ROOT + p] = urlOf(p);
  html = html.replace(/<script type="importmap">([\s\S]*?)<\/script>/i, (m, j) => { for (const [k, v] of Object.entries(JSON.parse(j).imports || {})) imports[k] = map(v, BASE); return ""; }).replace(/<link rel="modulepreload"[^>]*>/gi, "");
  html = urls(html, BASE).replace(/^(\s*<!doctype[^>]*>)?/i, `$1<base href="${BASE.replace(/"/g, "&quot;")}"><script type="importmap">${JSON.stringify({ imports })}<\/script>`);
  document.open();
  // links: a page of the file opens the file again at that page; one that isn't in it, on taskiap.com
  const go = (to, e, tab) => { e.preventDefault(); if (tab) open.call(window, to, tab); else location.href = to; };
  addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[href]"), h = a && a.getAttribute("href"); if (!a || a.hasAttribute("download") || e.button || pathOf(h) === null) return;
    const tab = a.target && a.target !== "_self" ? a.target : e.ctrlKey || e.metaKey || e.shiftKey ? "_blank" : ""; if (tab || !window.navigation || h[0] === "/") go(real(h), e, tab); }, true);
  // the rest where the browser says where a page is going (after the page's own handlers), as for a script's
  // location.href = "plan.html": Chrome, Edge and the newest Safari and Firefox; elsewhere links are caught as clicked
  if (window.navigation) navigation.addEventListener("navigate", e => { if (e.cancelable && pathOf(e.destination.url) !== null) go(real(e.destination.url), e); });
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) for (const el of [n, ...n.querySelectorAll("[src],link[href]")]) { const a = TAGS[el.tagName], v = a && el.getAttribute(a); if (v && fix(el, a, v) !== v) el.setAttribute(a, v); } })
    .observe(document, { childList: true, subtree: true });
  document.write(html); document.close();
  // once a session: what this is, and what needs the network
  try { if (sessionStorage.getItem("taskiap.single.seen")) return; } catch (e) {}
  const n = document.createElement("div"); n.setAttribute("role", "status");
  n.style.cssText = "position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;max-width:760px;margin:0 auto;padding:10px 14px;border-radius:10px;background:#2b2f36;color:#fff;font:14px/1.45 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.3)";
  n.innerHTML = `<b>TaskIAP from a file.</b> A demonstration, not production software: every project, company, person and number in it is fictional. It runs with no network; what needs one doesn't work here: the AI assistant, sync, map tiles, web fonts and links to other sites. <button type="button" style="font:inherit;margin-left:6px;border:0;border-radius:6px;padding:2px 12px;cursor:pointer;background:#fff;color:#1c1f24">OK</button>`;
  n.querySelector("button").onclick = () => { n.remove(); try { sessionStorage.setItem("taskiap.single.seen", "1"); } catch (e) {} };
  (document.body || document.documentElement).appendChild(n);
})();
