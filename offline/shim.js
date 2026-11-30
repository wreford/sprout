// TaskIAP from a folder: when a page is opened as a file, a browser will not fetch() other files, start workers from
// them, or follow links that start at the site's root. This answers fetch() and new Worker() from the packs
// (offline/data/*.js, which fill window.__OFFLINE with the files each app reads), and turns root links into relative
// ones as pages make them. On a web server it does nothing.
(function () {
  if (location.protocol !== "file:") return;
  const me = document.currentScript, root = new URL(me.getAttribute("data-root") || "./", location.href).href;
  const store = window.__OFFLINE = window.__OFFLINE || {};
  // a URL as a path from the site's root, or null when it is somewhere else
  const pathOf = u => { try { const s = String(u); const url = s.startsWith("/") && !s.startsWith("//") ? new URL(s.slice(1), root) : new URL(s, document.baseURI);
    if (url.protocol !== "file:" || !url.href.startsWith(root)) return null; let p = decodeURIComponent(url.pathname.slice(new URL(root).pathname.length)); if (!p || p.endsWith("/")) p += "index.html"; return p; } catch (e) { return null; } };
  const TYPES = { json: "application/json", js: "text/javascript", sp: "text/plain", txt: "text/plain", html: "text/html", css: "text/css", svg: "image/svg+xml", wasm: "application/wasm" };
  const bodyOf = v => typeof v === "string" && v.startsWith("base64:") ? Uint8Array.from(atob(v.slice(7)), c => c.charCodeAt(0)) : v;
  const realFetch = window.fetch && window.fetch.bind(window);
  window.fetch = function (input, init) {
    const p = pathOf(typeof input === "string" || input instanceof URL ? input : input && input.url);
    if (p === null) return realFetch(input, init);
    if (Object.prototype.hasOwnProperty.call(store, p)) return Promise.resolve(new Response(bodyOf(store[p]), { status: 200, headers: { "Content-Type": TYPES[(p.split(".").pop() || "").toLowerCase()] || "application/octet-stream" } }));
    return realFetch(input, init).catch(() => new Response("", { status: 404, statusText: "Not in the offline copy" }));
  };
  // a worker from a packed script: a blob that carries the pack, answers importScripts and fetch from it, then runs
  const RealWorker = window.Worker;
  if (RealWorker) window.Worker = function (url, opts) {
    const p = pathOf(url);
    if (p === null || !Object.prototype.hasOwnProperty.call(store, p) || (opts && opts.type === "module")) return new RealWorker(url, opts);
    const prelude = `self.__OFFLINE=${JSON.stringify(store)};self.__ROOT=${JSON.stringify(root)};self.__HERE=${JSON.stringify(new URL(p, root).href)};
      const __path=u=>{u=String(u);const a=u.startsWith("/")&&!u.startsWith("//")?new URL(u.slice(1),self.__ROOT):new URL(u,self.__HERE);return a.href.startsWith(self.__ROOT)?decodeURIComponent(a.pathname.slice(new URL(self.__ROOT).pathname.length)):null;};
      self.importScripts=function(){for(const u of arguments){const p=__path(u);if(p===null||!(p in self.__OFFLINE))throw new Error("Not in the offline copy: "+u);(0,eval)(self.__OFFLINE[p]+"\\n//# sourceURL="+p);}};
      const __f=self.fetch&&self.fetch.bind(self);self.fetch=function(i,o){const p=__path(typeof i==="string"?i:i.url);if(p!==null&&p in self.__OFFLINE)return Promise.resolve(new Response(self.__OFFLINE[p]));return __f?__f(i,o):Promise.reject(new Error("offline"));};\n`;
    return new RealWorker(URL.createObjectURL(new Blob([prelude, store[p]], { type: "text/javascript" })), opts);
  };
  // links made after the page loads (search results, menus): root links become relative, folders their index.html
  const fix = el => { for (const a of ["href", "src"]) { const v = el.getAttribute && el.getAttribute(a); if (v && v.startsWith("/") && !v.startsWith("//")) { let q = v.split(/([?#].*)/), p = q[0].slice(1); if (!p || p.endsWith("/")) p += "index.html"; el.setAttribute(a, root + p + (q[1] || "")); } else if (v && a === "href" && el.tagName === "A" && /\/(?:[?#].*)?$/.test(v) && !/^[a-z]+:/i.test(v)) { el.setAttribute(a, v.replace(/\/((?:[?#].*)?)$/, "/index.html$1")); } } };
  new MutationObserver(ms => { for (const m of ms) { if (m.type === "attributes") fix(m.target); for (const n of m.addedNodes || []) if (n.nodeType === 1) { fix(n); n.querySelectorAll && n.querySelectorAll("[href],[src]").forEach(fix); } } }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["href", "src"] });
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[href]"); if (a) fix(a); }, true);
  // service workers are for the web; from a folder there is nothing to cache
  try { if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.resolve({ unregister() {} }); } catch (e) {}
  window.TASKIAP_OFFLINE = { root, pathOf };
})();
