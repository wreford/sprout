// SproutSQL in a browser, on the official SQLite wasm build (engine/vendor/sqlite), in memory: a program written,
// built, changed and built again, its values and why read back. Needs Playwright's Chromium; skipped without it.
const http = require("http"), fs = require("fs"), path = require("path");
let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.log("browser test skipped: Playwright isn't installed"); process.exit(0); }
const ROOT = path.join(__dirname, "../.."), TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm" };
const PAGE = `<!doctype html><meta charset="utf-8">
${["sprout3.js", "words.js", "parse.js", "stdlib.js", "sproutsql.js"].map(f => `<script src="/sproutsql/${f}"></script>`).join("\n")}
<script type="module">
import init from "/engine/vendor/sqlite/sqlite3.js";
const sqlite3 = await init(), Q = window.SproutSQL;
const db = new Q.Store(Q.wasm(new sqlite3.oo1.DB(":memory:")));
db.write("a.sp", "a : 2\\nb : a * 10\\nf : [x | x + a]\\nc : f b\\nd : [p : 1, q : [1, 2, \\"x\\"]]");
const first = db.build("a.sp");
db.write("a.sp", "a : 3\\nb : a * 10\\nf : [x | x + a]\\nc : f b\\nd : [p : 1, q : [1, 2, \\"x\\"]]");
const second = db.build("a.sp");
window.result = { version: sqlite3.version.libVersion, first: first.reran.length, second: second.reran.sort(), c: db.value("a.sp", "c"), d: Q.S.format(db.value("a.sp", "d")),
  why: db.why("a.sp", "c").map(r => r.name), versions: db.get("select count(*) as n from field_versions").n };
</script>`;
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") { res.writeHead(200, { "content-type": "text/html" }); res.end(PAGE); return; }
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" }); fs.createReadStream(file).pipe(res);
});
server.listen(0, async () => {
  const browser = await chromium.launch(), page = await browser.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message)); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("http://localhost:" + server.address().port + "/");
  const r = await page.waitForFunction(() => window.result, null, { timeout: 20000 }).then(h => h.jsonValue()).catch(e => ({ failed: e.message }));
  const good = !errors.length && r.first === 5 && JSON.stringify(r.second) === '["a","b","c","f"]' && r.c === 33 && r.d === "[p : 1, q : [1, 2, x]]" && r.why.join() === "c,b,f,a" && r.versions === 8;
  console.log((good ? "ok   " : "FAIL ") + "SproutSQL builds in a browser on SQLite " + r.version + " (wasm), in memory, and builds again only what changed", JSON.stringify(r), errors.join(" | "));
  await browser.close(); server.close(); process.exit(good ? 0 : 1);
});
