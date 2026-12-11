// The source viewer's list (source/files.json): every text file in the repository, organized the way the site is: the
// TaskIAP program (each part grouped by what its files do), the website around it, and the experiments and games.
// Run it after adding or removing a file:
//   node tools/source/build.mjs          (the suite runs it with --check, which changes nothing)
// It lists what git tracks (and new files not yet added), so installed packages never appear. Every text file is in
// the list, other people's libraries included and marked as theirs; only pictures, sound, fonts and 3D models (which
// aren't code) and very large reference documents are left out, and the list says how many.
import { readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { join, extname, basename } from "node:path";
import { execFileSync } from "node:child_process";
const ROOT = new URL("../../", import.meta.url).pathname;
const TEXT = new Set([".js", ".mjs", ".cjs", ".css", ".html", ".htm", ".md", ".sp", ".json", ".webmanifest", ".svg", ".txt", ".xml", ".py", ".sh", ".jtm", ".csv", ".yml", ".yaml", ".toml", ".glsl", ".frag", ".vert", ".c", ".h"]);
const REF_MAX = 1000 * 1024;   // a Markdown reference document bigger than this is left out (said so); big code is listed, shown on request

// one group: a name, what it's for, and which files (names in the part's folder, or a test on the path inside it)
// Sprout is SproutSQL: the one place that names its folder (the source viewer reads it from the list)
const SPROUT = "sproutsql";
const g = (name, about, test) => ({ name, about, test: Array.isArray(test) ? (p => test.includes(p)) : test });
const SECTIONS = [
  { name: "TaskIAP", about: "The program: CORE, Xtrůd, PULSE, the planning room and Sprout, the language they're written in.", parts: [
    { dirs: ["engine"], name: "CORE engine", about: "What every app stands on: the store (SQLite, the one source of truth for records, with a log of every change), the event loop, TRACE and permissions, time, and FMC.", groups: [
      g("The store", "SQLite in the browser's private file system, in a worker; localStorage where there's none.", p => /^store/.test(p)),
      g("Events and trust", "", ["loop.js", "trust.js"]),
      g("Time and FMC", "One calendar, one Monte Carlo, and its workers.", ["time.js", "fmc.js", "fmc-pool.js", "fmc-worker.js"]),
    ] },
    { dirs: ["workspace"], name: "CORE", about: "The project's records, linked: the apps, the event loop, TRACE, the procedures engine, FMC's forecast service and the assistant.", groups: [
      g("The shell", "The page, the menu and router, the apps as configuration, Home.", ["index.html", "main.js", "ws.css", "look.css", "apps.js", "views.js"]),
      g("Records", "One set of records for every app, linked both ways, and what fills it.", ["core.js", "data.js", "schedule-store.js", "schedule.js", "library-data.js", "sop-docs.js", "importers.js", "importers.css"]),
      g("The engine's outer ring", "What runs on the records by itself, always proposing: procedures and the forecast.", ["sop-engine.js", "sop-run.js", "forecast.js", "whatif.js"]),
      g("The assistant", "One assistant layer: it proposes; a person applies.", ["ai.js", "claude.js", "changes.js", "xtrud-bridge.js"]),
      g("Pages", "The apps that aren't plain registers.", ["fmc-view.js", "chase.js", "control.js", "control.css", "calendar.js", "reports.js", "atlas.js", "budget.js", "sops.js", "time.js", "planroom.js"]),
      g("Experiments", "Marked experimental on the page.", p => true),
    ] },
    { dirs: ["parametricIDE"], name: "Xtrůd and the planning room", about: "The parametric model (written in Sprout), its drawings, estimate and schedule; TaskIAP Interactive Planning; and the test suite for the whole site.", groups: [
      g("The editor and viewport", "The page, the code editor, the 3D view and walking through the model.", ["index.html", "app.js", "editor.js", "view.js", "walk.js", "custom.js", "icons.js", "screens.js", "pide.css", "styles.html", "layers.html", "icon.svg", "logo.svg"]),
      g("The model", "Sprout to solids: the kernel, ready-made models, parts, rates and requirements.", ["cad.js", "models.js", "sprout-model.js", "parts-library.js", "rates.js", "requirements.js", "bim.js", "gis.js", "quickstart.js"]),
      g("Cost and time", "The estimate, the schedule and who owns what.", ["estimate.js", "estimate-import.js", "schedule.js", "gantt.js", "dates.js", "accountability.js"]),
      g("Drawings and files", "Drawings, imports, the model as a folder, its save log, and files for other programs.", ["drawing.js", "imports.js", "outside.js", "folder.js", "zip.js", "usdz.js", "rename.js", "trace.js"]),
      g("TaskIAP Interactive Planning", "Pull planning on a shared screen, each trade on a phone.", p => /^plan|^qr\.js$|^demo-site-offices\.js$/.test(p)),
      g("Tests and performance", "Every change runs these before it's published.", p => /^(test|perf)\.cjs$|^perf\/|^stress\//.test(p)),
      g("Notes", "", p => /\.md$/.test(p)),
    ] },
    { dirs: ["pulse"], name: "PULSE", about: "The field app: structured reports with their photo and location, and time by scope." },
    { dirs: [SPROUT], name: "Sprout", about: "The language the models and procedures are written in, with SQLite as its truth (SproutSQL): the language, the store that keeps source, values and every version as rows, its tests and benchmarks.", groups: [
      g("The language", "Words, parsing, the standard library and kernels.", ["sprout3.js", "parse.js", "words.js", "stdlib.js", "libs.js", "kernels.js"]),
      g("The store", "Sprout over SQLite: a step is one transaction; files, fields and runs kept as rows with their versions.", ["sproutsql.js", "sqlite-host.js"]),
      g("Tests and benchmarks", "", p => /^test|^tests\/|^bench\//.test(p)),
      g("Notes", "", p => /\.md$/.test(p)),
    ] },
    { dirs: ["2"], name: "TaskIAP 2.0 (an experiment)", about: "Sprout 2.0 and the pieces 2.0 is built from: the language as one small reference evaluator, a host (SQLite and the loop in a worker, the page only draws), and an editor written in Sprout that edits itself.", groups: [
      g("The language", "The reference evaluator (the definition), the standard library in Sprout, its tests and notes.", p => /^sprout\//.test(p)),
      g("The host", "A worker that runs Sprout, the loop and SQLite; the page draws what it's sent.", p => /^host\//.test(p)),
      g("The editor", "A Sprout page that edits pages, itself included, and example pages.", p => /^editor\//.test(p)),
      g("The apps", "Each app one Sprout page, run by the host in one shell page.", p => /^apps\//.test(p)),
      g("The lab", "Real work measured, small experiments each ending in a verdict, and twenty experiments in Sprout.", p => /^(lab|experiments)\//.test(p) || /^(perf-real|schedule-parity)\.js$/.test(p)),
      g("The pages", "The front page, the architecture with its journal, and the log.", p => true),
    ] },
    { dirs: ["help"], name: "The manual", about: "One help file a section, collected by the manual." },
    { dirs: ["docs", "whitepaper"], name: "Decisions and the whitepaper", about: "Why the code is the way it is: the whitepaper; the decisions log beside it, with the design notes and the improvements list." },
  ] },
  { name: "The website", about: "The pages around the program: the home page, the field notes, the single-file download and this viewer.", parts: [
    { dirs: ["", "xtrud", "assets", "icons"], name: "The site", about: "The home page, the field notes' index pages and search, the service worker, shared styles and icons." },
    { dirs: ["notes"], name: "Field notes", about: "Every post, one page each." },
    { dirs: ["offline"], name: "The site as one file", about: "How the download page packs the site into one HTML file that opens with no connection, and the relay for planning rooms on the Wi-Fi." },
    { dirs: ["tools"], name: "Build tools", about: "The single-file download's list of files, this viewer's list, publishing, and the WebAssembly built from C (tools/wasm: the engine's kernels and our own SQLite build, with SQLite's amalgamation marked as theirs)." },
    { dirs: ["source"], name: "This viewer", about: "The page you're reading the code in." },
  ] },
  { name: "Experiments and games", about: "Everything else on the site, a folder each: earlier experiments, calculators and games.", parts: [
    { dirs: ["sprout3"], name: "Sprout 3, the earlier runtime", about: "The runtime the games and experiments still use: the interpreter, its words, its tests and examples. TaskIAP's Sprout is SproutSQL, in the TaskIAP section.", groups: [
      g("The interpreter", "", ["sprout3.js", "parse.js", "words.js", "stdlib.js", "run3.js", "kernels.js", "registry.js", "libs.js", "net.js", "freeze.js", "eight.js"]),
      g("Tests and benchmarks", "", p => /test|bench/.test(p) && !p.includes("/")),
    ] },
  ] },
];

const git = args => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 }).split("\0").filter(Boolean);
const tracked = [...new Set([...git(["ls-files", "-z"]), ...git(["ls-files", "-z", "--others", "--exclude-standard"])])].filter(p => existsSync(join(ROOT, p))).sort();
const isText = p => { const e = extname(p).toLowerCase(); if (TEXT.has(e)) return true; if (e && !/^\.[a-z]+rc$|^\.gitignore$/.test(basename(p))) return false;
  const b = readFileSync(join(ROOT, p)); return b.length < REF_MAX && !b.subarray(0, 4096).includes(0); };   // no extension (LICENSE, CNAME): text if it has no NUL bytes

// the parts each top-level folder not named above becomes: one an experiment (2026experiments: one a subfolder)
const named = new Set(SECTIONS.flatMap(s => s.parts.flatMap(p => p.dirs)));
const exp = SECTIONS[2], titleOf = dir => { for (const f of ["index.html", "README.md"]) { const p = join(ROOT, dir, f); if (existsSync(p)) { const t = readFileSync(p, "utf8"), m = /<title>([^<]*)<\/title>/i.exec(t) || /^#\s+(.+)$/m.exec(t); if (m) return m[1].trim().replace(/\s+/g, " ").slice(0, 120); } } return ""; };
const tops = new Set(); for (const p of tracked) { const i = p.indexOf("/"); if (i > 0) tops.add(p.slice(0, i)); }
for (const d of [...tops].sort()) { if (named.has(d)) continue; const t = titleOf(d); exp.parts.push({ dirs: [d], name: d + "/", about: t }); }

// which part a path is in: the longest folder that holds it ("" holds only the files at the top)
const parts = SECTIONS.flatMap(s => s.parts);
const partOf = p => { let best = -1, len = -1; parts.forEach((pt, i) => pt.dirs.forEach(d => { const hit = d === "" ? !p.includes("/") : p.startsWith(d + "/"); if (hit && d.length > len) { best = i; len = d.length; } })); return best; };

const files = [], left = { media: 0, refs: [] };
for (const p of tracked) {
  if (p === "source/files.json") continue;
  if (!isText(p)) { left.media++; continue; }
  const st = statSync(join(ROOT, p)), pi = partOf(p); if (pi < 0) continue;
  if (/\.md$/.test(p) && st.size > REF_MAX) { left.refs.push(p.slice(0, p.lastIndexOf("/") + 1)); continue; }
  const pt = parts[pi], d = pt.dirs.find(d => d === "" ? !p.includes("/") : p.startsWith(d + "/")), rel = d ? p.slice(d.length + 1) : p;
  const lib = /(^|\/)(vendor|node_modules|third_party)\//.test(p);
  let gi = -1; if (pt.groups && !lib) gi = pt.groups.findIndex(x => x.test(rel));
  const lines = st.size > 4 * REF_MAX ? 0 : readFileSync(join(ROOT, p), "utf8").split("\n").length;
  files.push([p, st.size, lines, pi, gi, lib ? 1 : 0]);
}
const refs = [...new Set(left.refs)].map(d => ({ path: d, why: `${left.refs.filter(x => x === d).length} large reference document${left.refs.filter(x => x === d).length === 1 ? "" : "s"} (Markdown, over 1 MB)` }));
const out = {
  sections: SECTIONS.map(s => ({ name: s.name, about: s.about, parts: s.parts.map(p => parts.indexOf(p)) })),
  parts: parts.map(p => ({ dirs: p.dirs, name: p.name, about: p.about, groups: p.groups ? p.groups.map(x => ({ name: x.name, about: x.about })) : null })),
  files,
  skipped: [...refs, { path: "", why: `${left.media.toLocaleString("en-CA")} pictures, sounds, fonts, 3D models and other files that aren't text` }],
};
const body = JSON.stringify(out) + "\n";
// --check: say whether the list on disk is current (the test suite runs this), and change nothing
if (process.argv.includes("--check")) { let was = ""; try { was = readFileSync(join(ROOT, "source/files.json"), "utf8"); } catch (e) {} if (was !== body) { console.log("source/files.json is out of date: run node tools/source/build.mjs"); process.exit(1); } console.log("source/files.json is current"); process.exit(0); }
writeFileSync(join(ROOT, "source/files.json"), body);
console.log(`${files.length} files, ${files.reduce((t, f) => t + f[2], 0).toLocaleString("en-CA")} lines, in ${parts.length} parts; ${left.media} not text`);
