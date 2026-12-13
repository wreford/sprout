// The 1.0-to-2.0 figures, written from the files that keep them true, so their numbers can't go stale and they work from
// the one-file download: one line on the home page (index.html), and the figures with the beta checklist on 2.0's page
// (2/index.html), each between <!--two ...--> and <!--/two-->.
//   2/progress.json (every feature, 1.0 and 2.0) and docs/SPROUT-BETA.md (the beta checklist).
//   node tools/home/build.mjs           (the publish's rebuild runs it; the suite runs it with --check, which changes nothing)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const ROOT = new URL("../../", import.meta.url).pathname, read = p => readFileSync(join(ROOT, p), "utf8");

// the split, from 2/progress.json
const { rows } = JSON.parse(read("2/progress.json"));
const old = rows.filter(r => r.one), only = rows.filter(r => !r.one), started = old.filter(r => r.status !== "not started");
const level = old.filter(r => r.status === "at 1.0's level"), better = old.filter(r => r.status === "better than 1.0");

// the beta checklist, from docs/SPROUT-BETA.md: ticked of total
let ticked = 0, boxes = 0;
for (const line of read("docs/SPROUT-BETA.md").split("\n")) { const b = line.match(/^- \[( |x)\]/); if (b) { boxes++; if (b[1] === "x") ticked++; } }

const blocks = {
  "index.html": `<p class="two" id="two"><a href="/2/#progress">${level.length} of ${old.length} features at 1.0's level →</a></p>`,
  "2/index.html": `<dl class="figs"><div><dt>Started in 2.0</dt><dd>${started.length}<small> of ${old.length}</small></dd></div><div><dt>At 1.0's level</dt><dd>${level.length}</dd></div><div><dt>Better than 1.0</dt><dd>${better.length}</dd></div><div><dt>Only in 2.0</dt><dd>${only.length}</dd></div></dl>
<p class="beta">Sprout, the language 2.0 is written in: ${ticked} of ${boxes} items on its <a href="/source/#docs/SPROUT-BETA.md">beta checklist</a> ticked.</p>` };

const check = process.argv.includes("--check"), stale = [];
for (const [file, body] of Object.entries(blocks)) {
  const page = read(file), at = page.indexOf("<!--two"), open = page.indexOf("-->", at) + 3, end = page.indexOf("<!--/two-->");
  if (at < 0 || end < open) { console.log(`${file} has no <!--two ...--> ... <!--/two--> block`); process.exit(1); }
  const out = page.slice(0, open) + "\n" + body + "\n" + page.slice(end);
  if (out !== page) { stale.push(file); if (!check) writeFileSync(join(ROOT, file), out); } }
if (check) { if (stale.length) { console.log(`the 1.0-to-2.0 figures are out of date in ${stale.join(", ")}: run node tools/home/build.mjs`); process.exit(1); } console.log("the 1.0-to-2.0 figures are current"); process.exit(0); }
console.log(`home: ${level.length} of ${old.length} at 1.0's level, ${started.length} started, ${only.length} only in 2.0; beta ${ticked} of ${boxes}`);
