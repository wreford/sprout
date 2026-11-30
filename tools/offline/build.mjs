// Builds offline/ (node tools/offline/build.mjs, after npm install in tools/offline): what the download page needs
// beyond the live site's own files.
//   offline/xtrud.js, offline/plan.js   Xtrůd and the planning room as plain scripts (browsers won't load modules from files)
//   offline/kernel-wasm.js              the CAD kernel's WebAssembly, inside a script
//   offline/data/<folder>.js            the files each app fetch()es or runs in a worker, packed (see PACKS in site.js)
//   offline/manifest.json               every file of the site, the packs, and a hash of what the bundles were built from
// The tests fail when the bundles are older than their sources, so the download never hands out a stale Xtrůd.
import * as esbuild from "esbuild";
import fs from "fs"; import path from "path"; import crypto from "crypto";
import { linksIn, isText, SKIP, WHOLE, packOf, packRules, PACKS, IN_SCOPE } from "../../offline/site.js";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../.."), OUT = path.join(ROOT, "offline");
const rel = f => path.relative(ROOT, f).split(path.sep).join("/"), exists = p => { try { return fs.statSync(path.join(ROOT, p)).isFile(); } catch (e) { return false; } };
const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d ? d + "/" + e.name : e.name) : [d ? d + "/" + e.name : e.name]);

// 1. the site: everything reachable from the home page, and the whole of each small app it reaches
const seen = new Set(), queue = ["index.html", "about.html", "download.html", "map.html", "all.html", "feed.xml", "robots.txt", "manifest.webmanifest", "parametricIDE/plan.html"].filter(exists);
while (queue.length) { const p = queue.pop(); if (seen.has(p) || SKIP(p) || !exists(p)) continue; seen.add(p);
  if (/\.(html?|css|js|mjs|webmanifest|json)$/i.test(p)) for (const q of linksIn(p, fs.readFileSync(path.join(ROOT, p), "utf8"))) if (!seen.has(q) && exists(q)) queue.push(q);
  const top = p.split("/")[0]; if (p.includes("/") && WHOLE(top) && !seen.has("__" + top)) { seen.add("__" + top); for (const q of walk(top)) if (!SKIP(q)) queue.push(q); } }
for (const k of [...seen]) if (k.startsWith("__")) seen.delete(k);
// what the packs need, found by pattern across the whole tree (names built in code, like examples/<name>.sp)
const all = walk("").filter(p => !SKIP(p)), packs = {};
const tops = new Set([...seen].map(p => p.includes("/") ? p.split("/")[0] : "(root)"));
for (const top of [...tops].filter(t => PACKS[t] || WHOLE(t))) { const rules = packRules(top), files = all.filter(p => rules.some(r => r.test(p)) && isText(p)); if (files.length) packs[top] = files; }
for (const f of Object.values(packs).flat()) seen.add(f);

// 2. the bundles, and a hash of everything they were built from
fs.mkdirSync(path.join(OUT, "data"), { recursive: true });
const inputs = new Set();
for (const [entry, out] of [["parametricIDE/app.js", "xtrud.js"], ["parametricIDE/plan.js", "plan.js"]]) {
  const r = await esbuild.build({ entryPoints: [path.join(ROOT, entry)], bundle: true, format: "iife", outfile: path.join(OUT, out), minify: true, target: "es2020", legalComments: "none", metafile: true,
    alias: { three: path.join(ROOT, "parametricIDE/vendor/three.min.js") }, external: ["node:*"], define: { "import.meta.url": '"file:///offline/"' }, logLevel: "error",
    banner: { js: `/* ${out}: built from ${entry} by tools/offline/build.mjs for TaskIAP's offline copy. Not for editing. */` } });
  for (const f of Object.keys(r.metafile.inputs)) inputs.add(rel(path.resolve(f)));
}
const wasm = fs.readFileSync(path.join(ROOT, "parametricIDE/vendor/manifold.wasm"));
fs.writeFileSync(path.join(OUT, "kernel-wasm.js"), `/* the CAD kernel (Manifold), for TaskIAP's offline copy */window.__kernelWasm=WebAssembly.compile(Uint8Array.from(atob("${wasm.toString("base64")}"),c=>c.charCodeAt(0))).catch(()=>null);\n`);
inputs.add("parametricIDE/vendor/manifold.wasm");
export const hashOf = files => { const h = crypto.createHash("sha256"); for (const f of [...files].sort()) { h.update(f); h.update(fs.readFileSync(path.join(ROOT, f))); } return h.digest("hex").slice(0, 16); };
// 3. the packs: each folder's fetched files as one script
for (const old of fs.readdirSync(path.join(OUT, "data"))) fs.unlinkSync(path.join(OUT, "data", old));
const packList = {};
for (const [top, files] of Object.entries(packs)) { const name = top === "(root)" ? "root" : top, data = {}; for (const f of files) data[f] = fs.readFileSync(path.join(ROOT, f), "utf8");
  fs.writeFileSync(path.join(OUT, "data", name + ".js"), `/* the files ${top} reads, for TaskIAP's offline copy */(window.__OFFLINE=window.__OFFLINE||{});Object.assign(window.__OFFLINE,${JSON.stringify(data)});\n`); packList[name] = files; }
// 4. the manifest
const files = [...seen].sort().map(p => ({ path: p, size: fs.statSync(path.join(ROOT, p)).size }));
const own = ["offline/site.js", "offline/shim.js", "offline/relay.py", "offline/xtrud.js", "offline/plan.js", "offline/kernel-wasm.js", ...Object.keys(packList).map(n => `offline/data/${n}.js`)];
const manifest = { built: new Date().toISOString(), bundleHash: hashOf(inputs), bundleInputs: [...inputs].sort(), packHash: hashOf(Object.values(packList).flat()), packs: packList, files, offline: own };
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 1) + "\n");
const total = files.reduce((t, f) => t + f.size, 0) + own.reduce((t, f) => t + fs.statSync(path.join(ROOT, f)).size, 0);
console.log(`offline: ${files.length} site files, ${own.length} offline files, ${(total / 1e6).toFixed(1)} MB before zipping; bundle ${manifest.bundleHash}, packs ${Object.keys(packList).join(", ")}`);
