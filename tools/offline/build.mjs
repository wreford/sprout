// Builds offline/manifest.json (node tools/offline/build.mjs): what the download page puts in TaskIAP's single file
// (offline/site.js): every file reachable from the site's pages, and how big the file comes out.
import fs from "fs"; import path from "path"; import zlib from "zlib";
import { linksIn, isText, SKIP, WHOLE, START, PAGES, prepare, pack } from "../../offline/site.js";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const read = p => fs.readFileSync(path.join(ROOT, p)), has = p => { try { return !SKIP(p) && fs.statSync(path.join(ROOT, p)).isFile(); } catch (e) { return false; } };
const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + "/" + e.name) : [d + "/" + e.name]);
const got = new Map(), queue = [...PAGES];
while (queue.length) { const p = queue.pop(); if (got.has(p) || !has(p)) continue; const b = prepare(p, read(p), has); got.set(p, b);
  const top = p.split("/")[0], more = [...(isText(p) ? linksIn(p, new TextDecoder().decode(b)) : []), ...(p.includes("/") && WHOLE(top) ? walk(top) : [])];
  for (const q of more) if (!got.has(q)) queue.push(q); }
const files = new Map([...got].sort(([a], [b]) => a < b ? -1 : 1)), bytes = Buffer.byteLength(await pack(files, START, read("offline/single.js").toString(), b => zlib.gzipSync(b), ""));
fs.writeFileSync(path.join(ROOT, "offline/manifest.json"), JSON.stringify({ bytes, files: [...files.keys()] }, null, 1) + "\n");
console.log(`offline: the single file has ${files.size} files, ${(bytes / 1e6).toFixed(1)} MB`);
