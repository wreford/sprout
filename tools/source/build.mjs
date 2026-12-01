// The source viewer's list (source/files.json): every file of the program as published, by part, with its size and
// line count, so /source/ can show how the program is written. Run it after adding or removing a file:
//   node tools/source/build.mjs
// Left out, and said so in the list: other people's libraries (vendor/), generated stress models; skipped silently: installed packages, the offline copy (made by
// tools/offline from these same files) and very large reference documents.
import { readdirSync, statSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, extname } from "node:path";
const ROOT = new URL("../../", import.meta.url).pathname;
const PARTS = [
  ["workspace", "CORE", "The project's records, linked: the apps, the event loop, TRACE, the procedures engine, FMC's forecast service and the assistants."],
  ["parametricIDE", "Xtrůd and TaskIAP Interactive Planning", "The parametric model (written in Sprout), its drawings, estimate and schedule, the planning room, and the test suite for the whole site."],
  ["pulse", "PULSE", "The field app: structured reports with their photo and location, and time by scope."],
  ["sprout3", "Sprout", "The language the models and procedures are written in: the interpreter, its words and its examples."],
  ["help", "The manual", "One help file a section, collected by the manual."],
  ["tools", "Build tools", "The offline copy's builder, and this viewer's list."],
  ["source", "This viewer", "The page you're reading the code in."],
  ["2026experiments/giga", "Decisions", "Why the code is the way it is: the decisions log, kept next to the whitepaper, and the improvements list.", /\.md$/],
];
const CODE = new Set([".js", ".mjs", ".cjs", ".css", ".html", ".md", ".sp", ".json", ".webmanifest", ".svg", ".txt"]);
const SKIP_DIR = new Set(["node_modules", "vendor", ".git", "stress"]), MAX = 1000 * 1024;
const files = [], skipped = [];
function walk(dir) {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name), rel = relative(ROOT, p), st = statSync(p);
    if (st.isDirectory()) { if (SKIP_DIR.has(name)) { if (name === "vendor" || name === "stress") skipped.push({ path: rel + "/", why: name === "vendor" ? "other people's libraries" : "generated stress-test models" }); continue; } walk(p); continue; }   // (installed packages aren't in the repository at all: skipped without a mention)
    if (!CODE.has(extname(name))) continue;
    if (name === "files.json" && rel.startsWith("source/")) continue;
    if (st.size > MAX) { const d = relative(ROOT, dir) + "/", s = skipped.find(x => x.path === d && x.big); if (s) { s.n++; s.why = `${s.n} large reference documents`; } else skipped.push({ path: d, why: "a large reference document", big: true, n: 1 }); continue; }
    const text = readFileSync(p, "utf8"); files.push({ path: rel, bytes: st.size, lines: text.split("\n").length });
  }
}
for (const [dir, , , only] of PARTS) { const n = files.length; walk(join(ROOT, dir)); if (only) { const keep = files.splice(n).filter(f => only.test(f.path)); files.push(...keep); } }
const body = JSON.stringify({ parts: PARTS.map(([dir, name, about]) => ({ dir, name, about })), files, skipped: skipped.map(({ path, why }) => ({ path, why })) }, null, 0) + "\n";
// --check: say whether the list on disk is current (the test suite runs this), and change nothing
if (process.argv.includes("--check")) { let was = ""; try { was = readFileSync(join(ROOT, "source/files.json"), "utf8"); } catch (e) {} if (was !== body) { console.log("source/files.json is out of date: run node tools/source/build.mjs"); process.exit(1); } console.log("source/files.json is current"); process.exit(0); }
writeFileSync(join(ROOT, "source/files.json"), body);
console.log(`${files.length} files, ${files.reduce((t, f) => t + f.lines, 0).toLocaleString("en-CA")} lines; ${skipped.length} left out`);
