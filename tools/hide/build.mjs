// Hides the old pages (the owner, 17DEC2026: "Hide all the old shit", "No secret link"; decision 134). Every page under a
// top-level folder that isn't the product's is marked noindex, and every noindex page anywhere loads /hidden.js first,
// which sends a visitor to the project home. Run it after adding an old page: node tools/hide/build.mjs (it only adds);
// --check writes nothing and fails if anything is left to do (the suite runs it).
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
const ROOT = new URL("../../", import.meta.url).pathname;
// the product and what it is built from; every other top-level folder is old (1.0, Xtrůd, the languages, help, the games…)
export const KEEP = ["2", "notes", "category", "tag", "pmp-field-drill", "icons", "fonts", "assets", "docs", "tools", "engine", "offline", "kit", "node_modules", ".git"];
// Explicit currently playable games; the direct collection is deliberately
// noindex but must not be redirected. All other old pages remain gated.
const PUBLIC_GAME_ENTRIES = new Set([
  "experiments/index.html",
  "experiments/games/index.html",
  "experiments/sprout-ide/index.html",
  "experiments/games/figures-of-fate/index.html",
  "chronicle/index.html",
  "atlas-parametric/index.html",
  "atlas-jackson/index.html",
  "basketball-legends-2027/index.html",
  "lilys-candy-drop/index.html"
]);
const NOINDEX = /<meta name="robots" content="noindex[^>]*>/, GATE = '<script src="/hidden.js"></script>';
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [] });
const top = readdirSync(ROOT).filter(n => statSync(join(ROOT, n)).isDirectory());
const pages = [...readdirSync(ROOT).filter(n => n.endsWith(".html")).map(n => join(ROOT, n)),
  ...top.filter(n => !["offline", "node_modules", ".git", "tools"].includes(n)).flatMap(n => walk(join(ROOT, n)))];
const check = process.argv.includes("--check"); let marked = 0, gated = 0;
for (const p of pages) {
  if (PUBLIC_GAME_ENTRIES.has(relative(ROOT, p))) continue;
  let s = readFileSync(p, "utf8"); const was = s, old = !KEEP.includes(relative(ROOT, p).split("/")[0]) && relative(ROOT, p).includes("/");
  // a fragment with no head (help's sections, read into help/index.html, where a script put in by innerHTML never runs) gets the two lines on top
  if (old && !NOINDEX.test(s)) { s = /<head[^>]*>/i.test(s) ? s.replace(/<head[^>]*>/i, m => `${m}\n<meta name="robots" content="noindex">`) : `<meta name="robots" content="noindex">\n${s}`; marked++ }
  if (NOINDEX.test(s) && !s.includes(GATE)) { s = s.replace(NOINDEX, m => m + GATE); gated++ }
  if (s !== was && !check) writeFileSync(p, s);
}
console.log(`hide: ${pages.length} pages read; ${marked} ${check ? "to mark" : "marked"} noindex, ${gated} ${check ? "to send" : "sent"} home`);
if (check && marked + gated) process.exit(1);
