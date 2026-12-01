// The search engines' view of the site: sitemap.xml, robots.txt and the noindex tag on the experiments.
// Run it after adding a page, a post or a folder:
//   node tools/sitemap/build.mjs          (the suite runs it with --check, which changes nothing)
// One list below says which folders are experiments and games. Those folders are disallowed in robots.txt and every
// HTML page in them carries <meta name="robots" content="noindex">, so a crawler that still reaches one drops it. Every
// other page goes in the sitemap unless it already says noindex or is a redirect (a "Moved" page with a refresh).
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
const ROOT = new URL("../../", import.meta.url).pathname;
const SITE = "https://taskiap.com";
const CHECK = process.argv.includes("--check");

// Folders that are not TaskIAP: games, toys, old copies, the family's things. Hidden from search, still served.
const HIDDEN = [
  "2026experiments", "acre", "backrooms", "backseat", "basketball-legends", "bedroom", "blade-beach", "blended-zebra",
  "blendlab", "blueberries", "brick-snap", "capture", "comet-lance", "cookietycoon", "crate-cove", "decawordle",
  "experiments", "fathom", "fizz-jar", "french", "fuzzbleed", "headstrong", "hoops", "kestrel", "labyrinth",
  "lantern-keep", "lily-and-chester", "lucky", "mathamagician", "mercenary", "octet", "openra", "orbit-garden",
  "overrun", "palm-city-8", "science", "scope-creep", "silvereye", "sprig", "sprout3", "sproutlive", "sproutsql",
  "squirm", "starlane", "still", "tide-machine", "whowouldwin", "xtrud", "zebraremix",
];
// Folders whose pages are not pages: code, data, fonts, icons, the offline copy's parts.
const NOT_PAGES = new Set(["assets", "engine", "icons", "kit", "offline", "tools", "node_modules", ".git"]);

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { if (!NOT_PAGES.has(name)) walk(p, out); }
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
};
const top = (rel) => rel.split("/")[0];
const hasNoindex = (html) => /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
const isRedirect = (html) => /http-equiv="refresh"/i.test(html);

const changes = [];
const note = (what) => changes.push(what);

// 1. noindex on every page in a hidden folder
for (const file of walk(ROOT)) {
  const rel = relative(ROOT, file);
  if (!HIDDEN.includes(top(rel))) continue;
  const html = readFileSync(file, "utf8");
  if (hasNoindex(html)) continue;
  const tag = '<meta name="robots" content="noindex">';
  let out;
  if (/<head[^>]*>/i.test(html)) out = html.replace(/<head[^>]*>/i, (m) => m + tag);
  else if (/<meta\s+charset[^>]*>/i.test(html)) out = html.replace(/<meta\s+charset[^>]*>/i, (m) => m + tag);
  else out = tag + "\n" + html;
  note(`noindex: ${rel}`);
  if (!CHECK) writeFileSync(file, out);
}

// 2. the sitemap: every indexable page outside the hidden folders
const urls = [];
for (const file of walk(ROOT).sort()) {
  const rel = relative(ROOT, file);
  if (HIDDEN.includes(top(rel)) || rel.endsWith("_template.html")) continue;
  const html = readFileSync(file, "utf8");
  if (hasNoindex(html) || isRedirect(html)) continue;
  let loc = "/" + rel.replace(/(^|\/)index\.html$/, "$1");
  const date = rel.startsWith("notes/") && html.match(/<time[^>]*datetime="(\d{4}-\d{2}-\d{2})/);
  urls.push({ loc: SITE + loc, lastmod: date ? date[1] : null });
}
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => `<url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ""}</url>`).join("\n") +
  "\n</urlset>\n";

// 3. robots.txt: the hidden folders, then where the sitemap is
const robots = "User-agent: *\n" + HIDDEN.map((d) => `Disallow: /${d}/`).join("\n") + `\n\nSitemap: ${SITE}/sitemap.xml\n`;

for (const [name, text] of [["sitemap.xml", sitemap], ["robots.txt", robots]]) {
  const path = join(ROOT, name);
  if (existsSync(path) && readFileSync(path, "utf8") === text) continue;
  note(`${existsSync(path) ? "rewrite" : "write"}: ${name}`);
  if (!CHECK) writeFileSync(path, text);
}

console.log(`${urls.length} pages in the sitemap, ${HIDDEN.length} hidden folders`);
if (changes.length) {
  console.log((CHECK ? "would change:\n  " : "changed:\n  ") + changes.join("\n  "));
  if (CHECK) process.exit(1);
} else console.log("nothing to change");
