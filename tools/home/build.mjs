// The home page's 1.0 and 2.0 section (index.html, between <!--two--> and <!--/two-->), written from the files that
// keep it true, so its numbers can't go stale and it works from the one-file download:
//   2/progress.json (every feature, 1.0 and 2.0, by area), docs/SPROUT-BETA.md (the beta checklist),
//   2/log.html (the newest day's first lines and screenshots), 2/measured.json (a few measured numbers, with sources),
//   and the glossary in workspace/apps.js (acronyms with their full term on hover).
//   node tools/home/build.mjs           (the publish's rebuild runs it; the suite runs it with --check, which changes nothing)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const ROOT = new URL("../../", import.meta.url).pathname, read = p => readFileSync(join(ROOT, p), "utf8");
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const text = h => h.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const glossary = new Map([...read("workspace/apps.js").matchAll(/^\s*\["([A-Z]{2,})", "([^"]+)"/gm)].map(m => [m[1], m[2]]));
const ab = h => h.replace(new RegExp(`\\b(${[...glossary.keys()].join("|")})(s?)\\b`, "g"), (_, s, p) => `<abbr title="${esc(glossary.get(s))}">${s}</abbr>${p}`);
const src = p => `/source/#${p}`;

// the split, from 2/progress.json
const { rows } = JSON.parse(read("2/progress.json"));
const AREAS = ["field and records", "schedule and FMC", "model", "money", "the platform"];
const old = rows.filter(r => r.one), only = rows.filter(r => !r.one), started = old.filter(r => r.status !== "not started");
const level = old.filter(r => r.status === "at 1.0's level"), better = old.filter(r => r.status === "better than 1.0");
const n = (k, one, many = one + "s") => `${k} ${k === 1 ? one : many}`;
const place = (u, two) => u ? (two ? "/2/" + u : u) : null;
const status = r => { const k = r.status === "not started" ? "not" : r.status === "2.0 only" ? "only" : /level|better/.test(r.status) ? "level" : "on";
  const s = esc(r.status === "2.0 only" ? "in 2.0" : r.status), u = place(r.two, true); return `<td class="st ${k}">${u ? `<a href="${esc(u)}">${s}</a>` : s}</td>`; };
const area = a => { const rs = rows.filter(r => (AREAS.includes(r.area) ? r.area : "the platform") === a), o = rs.filter(r => r.one), on = o.filter(r => r.status !== "not started").length, x = rs.length - o.length;
  return `<details><summary><b>${esc(a[0].toUpperCase() + a.slice(1))}</b><span>${on} of ${o.length} started${x ? `, ${x} only in 2.0` : ""}</span></summary>
<table><thead><tr><th>Feature</th><th>1.0</th><th>2.0</th></tr></thead><tbody>
${rs.map(r => `<tr><td>${ab(esc(r.name))}</td><td class="one">${r.one ? `<a href="${esc(r.one)}">live</a>` : `<span class="none">none</span>`}</td>${status(r)}</tr>`).join("\n")}
</tbody></table></details>`; };

// the beta checklist, from docs/SPROUT-BETA.md: ticked of total, and each part's
const beta = [], md = read("docs/SPROUT-BETA.md");
for (const line of md.split("\n")) { const h = line.match(/^## \d+\. (.+?)(?: \(.*\))?$/); if (h) beta.push({ name: h[1], done: 0, all: 0 });
  const b = line.match(/^- \[( |x)\]/); if (b && beta.length) { beta.at(-1).all++; if (b[1] === "x") beta.at(-1).done++; } }
const ticked = beta.reduce((s, p) => s + p.done, 0), boxes = beta.reduce((s, p) => s + p.all, 0);

// the log's newest day: its first lines (each its first sentence) and its first phone screenshots of something other than this page
const log = read("2/log.html"), day = log.match(/<h2>(\d\d[A-Z]{3}\d{4})<\/h2>([\s\S]*?)(?=<h2>|$)/), lines = [...day[2].matchAll(/<p>([\s\S]*?)<\/p>/g)].map(m => text(m[1]).trim()).filter(Boolean).slice(0, 3)
  .map(t => { const m = t.match(/^.+?\.(?=\s+[A-Z(]|$)/); const s = m ? m[0] : t; return s.length > 170 ? s.slice(0, s.lastIndexOf(" ", 165)).replace(/[,;:]$/, "") + " …" : s; });
const shots = [...day[2].matchAll(/<figure><img src="([^"]+)" alt="([^"]*)"[^>]*><figcaption>([\s\S]*?)<\/figcaption><\/figure>/g)].filter(m => !/site-home|home-2-0|desktop/.test(m[1])).slice(0, 3);

// a few measured numbers, from 2/measured.json
const measured = JSON.parse(read("2/measured.json")).rows, phone = measured.some(m => m.phone);

const body = `<section class="two" id="two" aria-labelledby="two-h">
<h2 class="sec" id="two-h">1.0 and 2.0</h2>
<p class="split">1.0 is the live site: the apps below work today. 2.0 is being rebuilt beside it, one feature at a time. Of 1.0's ${old.length} features, ${started.length} are started in 2.0 and ${n(level.length + better.length, "is", "are")} at 1.0's level${better.length ? ` (${better.length} better)` : ""}; ${n(only.length, "thing is", "things are")} only in 2.0.</p>
<dl class="figs"><div><dt>Started in 2.0</dt><dd>${started.length}<small> of ${old.length}</small></dd></div><div><dt>At 1.0's level</dt><dd>${level.length}</dd></div><div><dt>Better than 1.0</dt><dd>${better.length}</dd></div><div><dt>Only in 2.0</dt><dd>${only.length}</dd></div></dl>
<p>2.0 keeps one store with 1.0: the same SQLite database in the browser, so the two can't drift apart. Each app is a Sprout page, compiled to JavaScript in the browser, and the editor opens over any app with its live records as the preview. PULSE, the project's chat, is the way in: a question, a command or a record starts there. Why: fewer lines to keep true, in one language people and language models can both read.</p>
<h3>Feature by feature</h3>
<div class="areas">
${AREAS.map(area).join("\n")}
</div>
<h3>Where 2.0 stands now</h3>
<p class="beta"><b>The Sprout beta checklist: ${ticked} of ${boxes} ticked.</b> <a href="${src("docs/SPROUT-BETA.md")}">What done means</a></p>
<table class="parts-done"><tbody>${beta.map(p => `<tr><td>${esc(p.name[0].toUpperCase() + p.name.slice(1))}</td><td>${p.done} of ${p.all}</td></tr>`).join("")}</tbody></table>
<h4>Latest in the log, ${day[1]}</h4>
<ul class="log">${lines.map(l => `<li>${ab(esc(l))}</li>`).join("")}</ul>
<div class="shots">${shots.map(m => `<figure><a href="/2/${esc(m[1])}"><img src="/2/${esc(m[1])}" alt="${m[2]}" loading="lazy" onerror="this.closest('figure').hidden=true"></a><figcaption>${m[3]}</figcaption></figure>`).join("")}</div>
<h4>Measured</h4>
<dl class="nums">${measured.map(m => `<div><dt>${ab(esc(m.what))}</dt><dd><b>${esc(m.value)}</b><small>${esc(m.where[0].toUpperCase() + m.where.slice(1))}, ${esc(m.date)} · <a href="${src(m.source)}">source</a></small></dd></div>`).join("")}</dl>
<p class="note">As measured, not measured again on your device. Most are from Chromium on a cloud machine with software graphics, not a phone${phone ? "; the one that says so is from the owner's iPhone" : ""}. <a href="/2/lab/perf.html">Measure on this device</a>.</p>
<p class="more"><a href="/2/">TaskIAP 2.0 →</a><a href="/2/architecture.html">Architecture</a><a href="/2/log.html">The log</a><a href="/2/lab/">The lab</a><a href="/2/#progress">Every feature</a></p>
<p class="from">Written from <a href="${src("2/progress.json")}">2/progress.json</a>, <a href="${src("docs/SPROUT-BETA.md")}">docs/SPROUT-BETA.md</a>, <a href="${src("2/log.html")}">2/log.html</a> and <a href="${src("2/measured.json")}">2/measured.json</a> each time the site is published.</p>
</section>`;

const page = read("index.html"), at = page.indexOf("<!--two"), open = page.indexOf("-->", at) + 3, end = page.indexOf("<!--/two-->");
if (at < 0 || end < open) { console.log("index.html has no <!--two ...--> ... <!--/two--> block"); process.exit(1); }
const out = page.slice(0, open) + "\n" + body + "\n" + page.slice(end);
if (process.argv.includes("--check")) { if (out !== page) { console.log("index.html's 1.0 and 2.0 section is out of date: run node tools/home/build.mjs"); process.exit(1); } console.log("index.html's 1.0 and 2.0 section is current"); process.exit(0); }
if (out !== page) writeFileSync(join(ROOT, "index.html"), out);
console.log(`home: ${started.length} of ${old.length} started, ${only.length} only in 2.0; beta ${ticked} of ${boxes}; ${lines.length} log lines, ${shots.length} screenshots, ${measured.length} numbers`);
