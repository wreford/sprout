// TaskIAP to take away: the main site as a single HTML file that opens from a double-click, inside a firewall or with
// no network at all. Shared by the build (tools/offline/build.mjs, in Node: which files go in, and how big the file
// comes out) and the download page (download.html, in the browser: it fetches those files from the live site and packs
// them, so the file is always current):
//   - links that start at the site's root become relative, links to a folder go to its index.html, and links to
//     pages that aren't in the file go to taskiap.com;
//   - the files are packed into one gzipped archive inside the page, with offline/single.js, which unpacks it and
//     serves each page, script and file from it (see there).

// what goes in: the main site only. TaskIAP's own pages, 2.0's apps (their pages, the host, Sprout 2.0 and the editor),
// the field notes, the Bootcamp, and 1.0: CORE, Xtrůd with its planning room, PULSE, and the engine and Sprout files they
// run on, and the hidden pages' gate (/hidden.js, decision 134). The games, the experiments, 2.0's lab and this download
// page stay online.
export const SITE = "https://taskiap.com/";
export const IN_SCOPE = p => /^(index|about|map|all(-\d+)?)\.html$|^(feed\.xml|journal-search\.(js|json)|manifest\.webmanifest|robots\.txt|hidden\.js)$/.test(p)
  || /^(notes|tag|category|pmp-field-drill|parametricIDE|workspace|pulse|engine|offline)\//.test(p) || /^(icons|fonts)\/[^/]+$/.test(p)
  || /^2\/(index\.html|progress\.json)$|^2\/(apps|host|sprout|editor|demo)\//.test(p)
  || /^2\/log\/[^/]+\.jpg$/.test(p)   // the 2.0 screenshots the home page shows (only those it links are taken)
  || /^sprout3\/(sprout3|words)\.js$/.test(p) || /^sproutsql\/(sprout3|words|parse|stdlib|sproutsql)\.js$/.test(p);
// whole folders that go along entire (small, with files named in code, as 2.0's pages are: `${name}.sp`): the folder a file is in, if its folder goes whole
export const WHOLE = p => (/^(pmp-field-drill|2\/(apps|host|sprout|editor))(?=\/)/.exec(p) || [])[0];
// never taken: the repository's own working files
export const SKIP = p => !IN_SCOPE(p) || /(^|\/)(\.git|node_modules|\.github)(\/|$)|(^|\/)(test|stress-test)[^/]*\.(c?js|mjs|html)$|\.(md|py|sh|map|psd|blend)$|(^|\/)(perf|tools)\//.test(p) || /^parametricIDE\/stress\/(?!northshore-model\.js$)/.test(p);
export const isText = p => /\.(html?|css|js|mjs|json|webmanifest|sp|txt|svg|xml|csv)$/i.test(p);
// where the file starts (the project home, as the site does: its entry, index.html, only sends there), and where the
// build starts looking for the rest: the apps' pages, and files only named in code
export const START = "2/apps/home.html", PAGES = [START, "index.html", "workspace/index.html", "parametricIDE/index.html", "parametricIDE/plan.html", "pulse/index.html", "all.html", "pmp-field-drill/index.html", "2/apps/index.html", "2/apps/app.html",
  ...["sprout3", "words", "parse", "stdlib", "sproutsql"].map(f => `sproutsql/${f}.js`)];

// the links in a file, for finding the rest of the site (paths relative to the site's root)
export function linksIn(path, text) {
  const out = new Set(), dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
  const add = u => { if (!u || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|data:|blob:|mailto:|javascript:)/i.test(u)) return; u = u.split(/[?#]/)[0]; if (!u || u.includes("${") || u.includes("+")) return; out.add(resolve(dir, u)); };
  if (/\.html?$/i.test(path)) {
    for (const m of text.matchAll(/\b(?:href|src|poster|data-src)\s*=\s*["']([^"']+)["']/gi)) add(m[1]);
    for (const m of text.matchAll(/\bsrcset\s*=\s*["']([^"']+)["']/gi)) for (const part of m[1].split(",")) add(part.trim().split(/\s+/)[0]);
  }
  if (/\.(html?|css)$/i.test(path)) for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) add(m[1]);
  if (/\.(html?|js|mjs)$/i.test(path)) {
    for (const m of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimportScripts\(\s*|new\s+Worker\(\s*|\bfetch\(\s*)["'`]([^"'`]+)["'`]/g)) add(m[1]);
    for (const m of text.matchAll(/["'`]((?:\.{1,2}\/|\/)?[\w\-./]+\.(?:png|jpe?g|webp|gif|svg|json|wasm|js|mp3|ogg|wav|glb|gltf|bin|txt|sp|csv|html|woff2?|ttf|mp4|webm|webmanifest))["'`]/gi)) add(m[1]);
  }
  if (/\.webmanifest$|manifest\.json$/i.test(path)) for (const m of text.matchAll(/"src"\s*:\s*"([^"]+)"/g)) add(m[1]);
  return [...out];
}
export function resolve(dir, u) {
  const parts = (u.startsWith("/") ? u.slice(1) : dir + u).split("/"), out = [];
  for (const p of parts) { if (p === "..") out.pop(); else if (p !== ".") out.push(p); }
  let r = out.join("/"); if (u.endsWith("/") || r === "") r += (r && !r.endsWith("/") ? "/" : "") + "index.html";
  return r.replace(/\/{2,}/g, "/");
}

// a page made for the file: relative links, folder links to index.html, links to what isn't in it go online, and no
// web fonts. has(path): whether the file has it.
export function rewriteHTML(path, html, has) {
  const dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "", up = "../".repeat(dir.split("/").length - 1);
  const fix = u => {
    if (!u || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|data:|blob:|mailto:|javascript:)/i.test(u)) return u;
    const [, main, tail = ""] = /^([^?#]*)(.*)$/.exec(u); if (!main) return u;
    let target = resolve(main.startsWith("/") ? "" : dir, main); if (!has(target) && has(target + "/index.html")) target += "/index.html";
    if (!has(target)) return SITE + target.replace(/(^|\/)index\.html$/, "$1") + tail;   // not in the file: online
    return main.startsWith("/") || main.endsWith("/") || target.endsWith("/index.html") && !main.endsWith("index.html") ? up + target + tail : u;
  };
  return html.replace(/\b(href|src|poster|data-src|action)\s*=\s*(["'])([^"']*)\2/gi, (m, a, q, u) => `${a}=${q}${fix(u)}${q}`)
    .replace(/url\(\s*(["']?)(\/[^"')]+)\1\s*\)/gi, (m, q, u) => `url(${q}${fix(u)}${q})`)
    .replace(/<link[^>]*\/\/fonts\.(googleapis|gstatic)\.com[^>]*>/gi, "");   // web fonts need the network: the browser's own stand in
}
export function rewriteCSS(path, css) { const up = "../".repeat(path.split("/").length - 1); return css.replace(/url\(\s*(["']?)\/(?!\/)([^"')]+)\1\s*\)/gi, (m, q, u) => `url(${q}${up}${u}${q})`); }
// a file as it goes in: pages and style sheets rewritten, the rest as it is
export const prepare = (p, bytes, has) => /\.html?$/i.test(p) ? new TextEncoder().encode(rewriteHTML(p, new TextDecoder().decode(bytes), has))
  : /\.css$/i.test(p) ? new TextEncoder().encode(rewriteCSS(p, new TextDecoder().decode(bytes))) : bytes;

// the single file: every file (path → bytes) in one archive (a line of [path, length] pairs, then the bytes in order),
// gzipped, in base64, in a page with the runtime (offline/single.js) that opens it at start (a path)
export async function pack(files, start, runtime, gzip, when) {
  const head = new TextEncoder().encode(JSON.stringify([...files].map(([p, b]) => [p, b.length])) + "\n");
  const all = new Uint8Array(head.length + [...files.values()].reduce((t, b) => t + b.length, 0)); all.set(head); let at = head.length;
  for (const b of files.values()) { all.set(b, at); at += b.length; }
  const gz = await gzip(all); let b64 = "";
  for (let i = 0; i < gz.length; i += 0x6000) b64 += btoa(String.fromCharCode.apply(null, gz.subarray(i, i + 0x6000)));
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>TaskIAP</title>
<!-- TaskIAP (${when}), the site as one file: open it in a browser; it needs no network. © 2026 TaskIAP. All rights reserved. -->
<p id="taskiap-wait" style="font:17px system-ui,sans-serif;margin:40px auto;max-width:640px;padding:0 16px">Opening TaskIAP…</p>
<script id="taskiap-files" type="application/octet-stream">${b64}</script>
<script>var TASKIAP_START=${JSON.stringify(start)};${runtime}</script>
</html>`;
}
