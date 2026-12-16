// The home page's Field notes cards: the three newest notes of the shown half (notes/shown.json, the list
// tools/notes/build.mjs works from), each its title, its description's first sentence and its date, written between the
// markers inside <div id="notes-now"> on index.html. Run: node tools/home/build.mjs (writes) or --check (exit 1 when the
// page would change; the publish's rebuild and the suite's --check both run it). The 1.0-to-2.0 figures this tool wrote
// before left the pages on 15DEC2026 (the owner: TaskIAP is BETA, nothing of 1.0 on its pages).
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const ROOT = new URL("../../", import.meta.url).pathname, read = p => readFileSync(ROOT + p, "utf8"), check = process.argv.includes("--check");
const esc = t => t.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const unesc = t => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
if (!existsSync(ROOT + "notes/shown.json")) { console.log("home: notes/shown.json is missing, so the Field notes cards can't be written"); process.exit(1) }
const note = slug => { const h = read(`notes/${slug}.html`), m = re => (h.match(re) || [, ""])[1];
  const description = unesc(m(/<meta name="description" content="([^"]*)"/)), first = description.match(/^.{20,140}?[.?](?=\s|$)/)?.[0] || description;
  return { slug, title: unesc(m(/<title>(.*?)(?: · TaskIAP)?<\/title>/)), when: m(/<time datetime="([^"]+)"/), shown: m(/<time datetime="[^"]+">([^<]+)<\/time>/), first } };
const newest = JSON.parse(read("notes/shown.json")).filter(s => s !== "journal-driven-development").map(note).sort((a, b) => b.when.localeCompare(a.when)).slice(0, 3);   // (the pinned post has its own link in the paragraph above the cards)
const cards = newest.map(n => `<a class="app" href="/notes/${n.slug}.html"><b>${esc(n.title)}</b><span>${esc(n.first)}</span><small>${esc(n.shown)}</small></a>`).join("\n");
const page = read("index.html"), out = page.replace(/(<div class="apps notes" id="notes-now">\n)[\s\S]*?(\n<\/div>)/, `$1${cards}$2`);
if (out === page) console.log("home: nothing to write");
else if (check) { console.log("home: index.html would change (the Field notes cards): run node tools/home/build.mjs"); process.exit(1) }
else { writeFileSync(ROOT + "index.html", out); console.log(`home: the Field notes cards written (${newest.map(n => n.slug).join(", ")})`) }
