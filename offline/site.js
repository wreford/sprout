// TaskIAP to take away: the whole site as a folder that opens from a double-click, inside a firewall or with no
// network at all. Shared by the build (tools/offline/build.mjs, in Node) and the download page (download.html, in the
// browser): which files make the site, and how each is changed so it works from file:// as well as from a server.
//   - links that start at the site's root (/notes/x.html) become relative (../notes/x.html), and links to a folder
//     go to its index.html, since a browser opening files has no server to do either;
//   - every page gets the shim (offline/shim.js), which answers fetch() and new Worker() from the packed data when
//     the page is a file, and the pack for its folder (offline/data/<folder>.js);
//   - Xtrůd and the planning room load as bundles (offline/xtrud.js, offline/plan.js) with the CAD kernel inside,
//     since browsers will not load JavaScript modules from files.

// what goes in: the main site only. TaskIAP's own pages, the journal, the Bootcamp, and Xtrůd with its planning room
// (and the two Sprout files Xtrůd runs on). The games and experiments stay online; links to them go to taskiap.com.
export const SITE = "https://taskiap.com/";
export const IN_SCOPE = p => /^(index|about|download|map|all(-\d+)?)\.html$|^(feed\.xml|journal-search\.(js|json)|manifest\.webmanifest|robots\.txt)$/.test(p)
  || /^(notes|tag|category|pmp-field-drill|parametricIDE|workspace|offline)\//.test(p) || /^icons\/(home|parametricide|pmp-field-drill)[^/]*$/.test(p) || /^sprout3\/(sprout3|words)\.js$/.test(p);
// the files read with fetch() from a page opened as a file, packed into a script per folder
export const PACKS = { "(root)": [/^journal-search\.json$/] };
// the pages that load JavaScript modules, and the bundle that stands in for them
export const BUNDLED = {
  "parametricIDE/index.html": { bundle: "offline/xtrud.js", before: ["offline/kernel-wasm.js"] },
  "parametricIDE/plan.html": { bundle: "offline/plan.js", before: [] },
};
// whole folders that go along entire (small, with files named in code)
export const WHOLE = top => top === "pmp-field-drill";
// never taken: the repository's own working files
export const SKIP = p => !IN_SCOPE(p) || /(^|\/)(\.git|node_modules|\.github)(\/|$)|(^|\/)(test|stress-test)[^/]*\.(c?js|mjs|html)$|\.(md|py|sh|map|psd|blend)$|(^|\/)(perf|tools)\//.test(p) || /^parametricIDE\/stress\/(?!northshore-model\.js$)/.test(p);

export const isText = p => /\.(html?|css|js|mjs|json|webmanifest|sp|txt|svg|xml|csv)$/i.test(p);
const topOf = p => p.includes("/") ? p.split("/")[0] : "(root)";
export const packOf = p => PACKS[topOf(p)] ? topOf(p) : null;
export const packRules = top => PACKS[top] || [];

// the links in a file, for finding the rest of the site (paths relative to the site's root)
export function linksIn(path, text) {
  const out = new Set(), dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
  let base = dir; const b = /<base\s+href=["']([^"']+)["']/i.exec(text); if (b) base = resolve(dir, b[1]);
  const add = (u, from) => { if (!u || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|data:|blob:|mailto:|javascript:)/i.test(u)) return; u = u.split(/[?#]/)[0]; if (!u || u.includes("${") || u.includes("+")) return; out.add(resolve(from, u)); };
  if (/\.html?$/i.test(path)) {
    for (const m of text.matchAll(/\b(?:href|src|poster|data-src)\s*=\s*["']([^"']+)["']/gi)) add(m[1], /^<link|<a\b/i.test(text.slice(Math.max(0, m.index - 200), m.index)) ? base : base);
    for (const m of text.matchAll(/\bsrcset\s*=\s*["']([^"']+)["']/gi)) for (const part of m[1].split(",")) add(part.trim().split(/\s+/)[0], base);
  }
  if (/\.(html?|css)$/i.test(path)) for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) add(m[1], path.endsWith(".css") ? dir : base);
  if (/\.(html?|js|mjs)$/i.test(path)) {
    for (const m of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimportScripts\(\s*|new\s+Worker\(\s*|\bfetch\(\s*)["'`]([^"'`]+)["'`]/g)) add(m[1], /\.html?$/i.test(path) ? base : dir);
    for (const m of text.matchAll(/["'`]((?:\.{1,2}\/|\/)?[\w\-./]+\.(?:png|jpe?g|webp|gif|svg|json|wasm|js|mp3|ogg|wav|glb|gltf|bin|txt|sp|csv|html|woff2?|ttf|mp4|webm|webmanifest))["'`]/gi)) add(m[1], /\.html?$/i.test(path) ? base : dir);
  }
  if (/\.webmanifest$|manifest\.json$/i.test(path)) for (const m of text.matchAll(/"src"\s*:\s*"([^"]+)"/g)) add(m[1], dir);
  return [...out];
}
export function resolve(dir, u) {
  const parts = (u.startsWith("/") ? u.slice(1) : dir + u).split("/"), out = [];
  for (const p of parts) { if (p === "..") out.pop(); else if (p !== "." ) out.push(p); }
  let r = out.join("/"); if (u.endsWith("/") || r === "") r += (r && !r.endsWith("/") ? "/" : "") + "index.html";
  return r.replace(/\/{2,}/g, "/");
}

// a page made to work from a file: relative links, folder links to index.html, the shim, its pack, and the bundles
export function rewriteHTML(path, html, has) {
  const depth = path.split("/").length - 1, docUp = "../".repeat(depth), docDir = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
  // a page with <base href> resolves its links from there: write them relative to it, and keep the base a folder
  const bm = /<base\s+href=(["'])([^"']+)\1/i.exec(html), baseDir = bm && !/^[a-z]+:/i.test(bm[2]) ? resolve(docDir, bm[2].endsWith("/") ? bm[2] : bm[2] + "/").replace(/index\.html$/, "") : null;
  const dir = baseDir ?? docDir, up = "../".repeat(dir.split("/").length - 1);
  if (baseDir !== null) html = html.replace(bm[0], `<base href=${bm[1]}${docUp}${baseDir}${bm[1]}`);
  const fix = (u, relTo = dir) => {
    if (!u || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|data:|blob:|mailto:|javascript:)/i.test(u)) return u;
    const [, main, tail = ""] = /^([^?#]*)(.*)$/.exec(u); if (!main) return u;
    { const target = main.startsWith("/") ? resolve("", main) : resolve(relTo, main); if (!IN_SCOPE(target)) return SITE + (main.startsWith("/") ? main.slice(1) : target.replace(/index\.html$/, "")) + tail; }   // outside the main site: online
    if (main.startsWith("/")) { let p = main.slice(1); if (!p || p.endsWith("/")) p += "index.html"; else if (has && !has(p) && has(p + "/index.html")) p += "/index.html"; return up + p + tail; }
    if (main.endsWith("/")) { const target = resolve(relTo, main); if (!has || has(target)) return main + "index.html" + tail; }
    return u;
  };
  // links before the <base> resolve from the page's own folder; those after it, from the base
  const baseAt = baseDir !== null ? html.search(/<base\b/i) : -1, fixDoc = u => { if (/^\//.test(u) && !/^\/\//.test(u)) { let [, main, tail = ""] = /^([^?#]*)(.*)$/.exec(u), p = main.slice(1); if (!p || p.endsWith("/")) p += "index.html"; return docUp + p + tail; } return u; };
  let out = html.replace(/\b(href|src|poster|data-src|action)\s*=\s*(["'])([^"']*)\2/gi, (m, a, q, u, at) => { const tagStart = html.lastIndexOf("<", at); if (/^<base\b/i.test(html.slice(tagStart, at))) return m; return `${a}=${q}${baseAt >= 0 && at < baseAt ? fixDoc(u) : fix(u)}${q}`; })
    .replace(/url\(\s*(["']?)(\/[^"')]+)\1\s*\)/gi, (m, q, u) => `url(${q}${fix(u)}${q})`)
    .replace(/(navigator\.serviceWorker\.register\(\s*["'])\/([^"']*)/g, (m, a, p) => a + docUp + p);
  const b = BUNDLED[path];
  if (b) out = out.replace(/<script type="importmap">[\s\S]*?<\/script>\s*/i, "").replace(/<link rel="modulepreload"[^>]*>/gi, "").replace(/<script>window\.__kernelWasm[\s\S]*?<\/script>\s*/i, "")
    .replace(/<script type="module" src="[^"]+"><\/script>/i, [...b.before, b.bundle].map(s => `<script src="${docUp}${s}"></script>`).join(""));
  const top = path.includes("/") ? path.split("/")[0] : "(root)", pack = packOf(path) || (top === "(root)" ? "(root)" : null);
  // the shim and the pack go first in <head>, before any <base>, so they are found from the page's own folder
  const head = `<script src="${docUp}offline/shim.js" data-root="${docUp || "./"}"></script>` + (pack && has && has(`offline/data/${pack === "(root)" ? "root" : pack}.js`) ? `<script src="${docUp}offline/data/${pack === "(root)" ? "root" : pack}.js"></script>` : "");
  return /<head[^>]*>/i.test(out) ? out.replace(/<head[^>]*>/i, m => m + head) : head + out;
}
export function rewriteCSS(path, css) { const up = "../".repeat(path.split("/").length - 1); return css.replace(/url\(\s*(["']?)\/(?!\/)([^"')]+)\1\s*\)/gi, (m, q, u) => `url(${q}${up}${u}${q})`); }

// what goes at the top of the folder: how to open it, and a launcher for each system for the few things a browser
// will not do from a file (a strict browser policy can stop pages working from files)
export const README = when => `TaskIAP, to take away (${when})
=====================================

Open "START HERE.html" (or index.html). Everything runs in your browser: the journal and its search, the Bootcamp,
Xtrůd (CAD, schedule, estimate, GIS, BIM) and the planning room. Nothing is sent anywhere, except that
phones joining a planning room over the internet find it through a public mailbox (below). The games and experiments
aren't in this copy; their links go to taskiap.com.

Your work (models, planning rooms, Bootcamp progress) is kept in this browser, for this folder. Move the folder and
the browser treats it as a new place.

What needs the internet, and quietly does without it: the map tiles under a model, fonts (the browser's own are used
instead), Wikipedia summaries in the Bootcamp, and links out to other sites.

Phones joining a planning room: on this computer, "Open a phone here" works from the file. Other phones scan the room's
code: through the internet (ntfy.sh carries the connection details; the plan goes phone to screen), or on the Wi-Fi
when the folder is served by the relay (below), or with an invite by hand (Other ways in).

To plan with phones on the same Wi-Fi with no internet, or if a page doesn't work from the file (a strict browser
policy can stop it), serve the folder instead:
  Windows: double-click "Start TaskIAP (Windows).cmd"
  macOS:   double-click "Start TaskIAP (Mac).command" (right-click > Open the first time)
  Linux:   run ./start-taskiap.sh
Each starts a small web server for this folder on http://localhost:8642 and opens it; close the window to stop it.
With Python installed it's the TaskIAP relay: a planning room opened from it shows a code that phones on the same
Wi-Fi scan to join. Without Python, Windows serves this computer only.
`;
export const START_HTML = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>TaskIAP</title><meta http-equiv="refresh" content="0; url=index.html"><p><a href="index.html">Open TaskIAP</a></p>`;
export const SERVE_PS1 = `# A small web server for this folder, on http://localhost:8642 (PowerShell, nothing to install). Close the window to stop it.
$port = 8642; $root = Split-Path -Parent $MyInvocation.MyCommand.Path
$types = @{ ".html"="text/html; charset=utf-8"; ".js"="text/javascript; charset=utf-8"; ".mjs"="text/javascript; charset=utf-8"; ".css"="text/css; charset=utf-8"; ".json"="application/json"; ".webmanifest"="application/manifest+json"; ".wasm"="application/wasm"; ".png"="image/png"; ".jpg"="image/jpeg"; ".jpeg"="image/jpeg"; ".webp"="image/webp"; ".gif"="image/gif"; ".svg"="image/svg+xml"; ".ogg"="audio/ogg"; ".mp3"="audio/mpeg"; ".woff2"="font/woff2"; ".sp"="text/plain; charset=utf-8"; ".txt"="text/plain; charset=utf-8" }
$listener = New-Object System.Net.HttpListener; $listener.Prefixes.Add("http://localhost:$port/"); $listener.Start()
Write-Host "TaskIAP is at http://localhost:$port/ - close this window to stop it."; Start-Process "http://localhost:$port/index.html"
while ($listener.IsListening) {
  $ctx = $listener.GetContext(); $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/')); if ($path -eq "" -or $path.EndsWith("/")) { $path += "index.html" }
  $file = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $path)); if ((Test-Path $file -PathType Container)) { $file = Join-Path $file "index.html" }
  if ($file.StartsWith($root) -and (Test-Path $file -PathType Leaf)) { $bytes = [IO.File]::ReadAllBytes($file); $ext = [IO.Path]::GetExtension($file).ToLower(); $ctx.Response.ContentType = $(if ($types.ContainsKey($ext)) { $types[$ext] } else { "application/octet-stream" }); $ctx.Response.ContentLength64 = $bytes.Length; $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length) }
  else { $ctx.Response.StatusCode = 404 }
  $ctx.Response.Close()
}
`;
export const SERVE_CMD = `@echo off\r\ncd /d "%~dp0"\r\nrem the relay (phones on the Wi-Fi can join rooms) when Python is here, else a server for this computer only\r\nwhere py >nul 2>nul && (start "" http://localhost:8642/index.html & py -3 offline\\relay.py 8642 & goto :eof)\r\nwhere python >nul 2>nul && (start "" http://localhost:8642/index.html & python offline\\relay.py 8642 & goto :eof)\r\npowershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"\r\n`;
export const SERVE_SH = `#!/bin/sh
# TaskIAP from this folder on http://localhost:8642, and to phones on the same Wi-Fi (the relay); Ctrl+C or close to stop.
cd "$(dirname "$0")"
open_it() { (sleep 1; if command -v open >/dev/null; then open "$1"; elif command -v xdg-open >/dev/null; then xdg-open "$1"; fi) & }
if command -v python3 >/dev/null 2>&1; then open_it http://localhost:8642/index.html; exec python3 offline/relay.py 8642
elif command -v ruby >/dev/null 2>&1; then open_it http://localhost:8642/index.html; exec ruby -run -e httpd . -p 8642 -b 127.0.0.1
else echo "No python3 or ruby here: opening the files directly instead."; if command -v open >/dev/null; then open index.html; else xdg-open index.html; fi; fi
`;
// fonts are refused to a page opened from a file (they need permission a file can't give), so the folder carries them
// inside the CSS that names them, as data
export function inlineFonts(path, text, bytesOf) {
  const dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "", type = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf" };
  return text.replace(/url\(\s*(["']?)([^"')]+\.(woff2?|ttf|otf))\1\s*\)/gi, (m, q, u, ext) => {
    if (/^(data:|[a-z]+:|\/\/)/i.test(u)) return m; const b = bytesOf(resolve(dir, u.split(/[?#]/)[0])); if (!b) return m;
    let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
    return `url(data:${type[ext.toLowerCase()]};base64,${btoa(s)})`; });
}
