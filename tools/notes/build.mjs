// The field notes' lists, built from the posts themselves. Each post is one page, notes/<slug>.html, and is the source
// of truth for its title, description, date, topics and drawing. notes/shown.json lists the shown posts, oldest first
// (same-day posts keep the order they are listed in); every other post stays served at its address, noindex, linked
// from nowhere. On every post this rewrites the bar, the footer and the noindex line (shown: the light and dark switch's
// script); on shown posts also the topic counts, the related posts (up to four sharing the most topics, newest first)
// and the previous/next links. Then, from
// the shown posts only, newest first, ten cards a page, it writes all.html and all-N.html, category/<name>.html and
// tag/<topic>.html (from tools/notes/listing.html; a page left with no shown post keeps its file, noindex and empty),
// journal-search.json and feed.xml (the 20 newest). Pages past the last are deleted. The pinned post sits above the
// series on page 1 of all.html and of its category, and is left out of the series.
// `node tools/notes/build.mjs` writes; `--check` writes nothing and exits 1 with the files that would change.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const check = process.argv.includes("--check");
const pinned = "journal-driven-development"; // empty to unpin
const perPage = 10;
const site = "https://taskiap.com";
const bar = `<header class="bar"><a href="/"><span>Task<b class="iap">IAP</b> <small class="beta">BETA</small></span></a><nav aria-label="Site"><a href="/2/apps/">Apps</a><a href="/2/lab/">Lab</a><a href="/all.html" aria-current="page">Notes</a><a href="/pmp-field-drill/">Bootcamp</a><a href="/about.html">About</a></nav></header>`;
const footer = `<footer>© 2026 TaskIAP. Released under the MIT licence. Practice and opinion, not professional, legal or safety advice. <a href="/about.html">About</a> · <a href="/feed.xml">RSS</a></footer>`;
const theme = `<script src="/2/host/theme.js"></script>\n`;   // light or dark before the first paint, and the switch in the bar (2/host/theme.js)
const noindex = `<meta name="robots" content="noindex"><script src="/hidden.js"></script>\n`;   // a hidden page sends visitors home (decision 134; tools/hide/build.mjs)
const betaRule = `.bar .beta{font:600 11px/1 "Atkinson Hyperlegible",system-ui,sans-serif;letter-spacing:2px;color:#ffffff99;vertical-align:middle;margin-left:2px}\n`;
const pinnedRule = `/* pinned: a card in <section class="pinned"> sits above the series on the first page and is not part of it */\n.pinlabel{display:inline-block;margin-left:8px;padding:0 8px;border:1px solid var(--line);border-radius:999px;background:var(--soft);color:var(--ink);font:700 12px/18px "Barlow Condensed",sans-serif;letter-spacing:1.2px;text-transform:uppercase;vertical-align:1px}\n`;
const pinnedNote = `<!--pinned: this post is pinned. It sits here, above the series, on the first page only, and is left out of the series (the article cards below), so new posts go beneath it and pagination is unchanged. The All and Field notes counts include it. To unpin: empty \`pinned\` in tools/notes/build.mjs and run it.-->\n`;

const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const files = (dir, pattern) => fs.readdirSync(path.join(root, dir)).filter((f) => pattern.test(f)).sort();
const unique = (list) => [...new Set(list)];
const titleCase = (slug) => slug[0].toUpperCase() + slug.slice(1).replace(/-/g, " ");
const unescape = (s) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " })[e]);
const text = (html) => unescape(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

// Every page under notes/: a post (an article), or a stub that moved to another post.
const posts = [], moved = {};
for (const file of files("notes", /^[^_].*\.html$/)) {
  const slug = file.slice(0, -5), html = read(`notes/${file}`);
  const pick = (pattern) => (html.match(pattern) || [])[1] || "";
  const target = pick(/<title>Moved · TaskIAP<\/title>.*?url=\/notes\/([^"]+)\.html/);
  if (target) moved[slug] = target;
  if (!/<article class="single/.test(html)) continue;
  const chips = pick(/<div class="posttags">Topics<div class="chips">([\s\S]*?)<\/div><\/div>/);
  posts.push({
    slug, html,
    title: pick(/<title>(.*?) · TaskIAP<\/title>/),
    description: pick(/<meta name="description" content="([^"]*)">/),
    date: pick(/<time datetime="([^"]+)">/),
    dateText: pick(/<time datetime="[^"]+">([^<]+)<\/time>/),
    category: pick(/<div class="meta"><a href="\/category\/([^"]+)\.html">/),
    categoryName: pick(/<div class="meta"><a href="\/category\/[^"]+\.html">([^<]+)<\/a>/),
    drawing: pick(/<svg class="(?:doodle in|thumb)"[^>]*>([\s\S]*?)<\/svg>/),
    topics: [...chips.matchAll(/href="\/tag\/([^"]+)\.html">([^<]+)<small>/g)].map((m) => ({ slug: m[1], name: m[2] })),
  });
}
const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
posts.sort(byDate);
const post = Object.fromEntries(posts.map((p) => [p.slug, p]));

const shownSlugs = JSON.parse(read("notes/shown.json"));
const missing = shownSlugs.filter((slug) => !post[slug]);
if (missing.length) { console.error(`notes: shown.json names posts that do not exist: ${missing.join(", ")}`); process.exit(2); }
const shown = shownSlugs.map((slug) => post[slug]).sort(byDate);
const newest = shown.slice().reverse();
const pin = newest.find((p) => p.slug === pinned);
const series = newest.filter((p) => p !== pin);

const topicName = {}, topicCount = {};
for (const p of posts) for (const t of p.topics) topicName[t.slug] = t.name;
for (const p of shown) for (const t of p.topics) topicCount[t.slug] = (topicCount[t.slug] || 0) + 1;
const topicsShown = Object.keys(topicCount).sort((a, b) => topicCount[b] - topicCount[a] || topicName[a].localeCompare(topicName[b]));
const chip = (href, name, n, current) => `<a class="tagchip" href="${href}"${current ? ' aria-current="page"' : ""}>${name}<small>${n}</small></a>`;

const changes = [];
function write(file, content) {
  const full = path.join(root, file);
  if (fs.existsSync(full) && fs.readFileSync(full, "utf8") === content) return;
  changes.push(file);
  if (!check) fs.writeFileSync(full, content);
}
function remove(file) {
  changes.push(`${file} (deleted)`);
  if (!check) fs.unlinkSync(path.join(root, file));
}

// The posts: bar, footer and noindex on every one; counts, related and previous/next on the shown ones.
const shared = (a, b) => a.topics.filter((t) => b.topics.some((u) => u.slug === t.slug)).length;
const related = (p) => newest.filter((q) => q !== p && shared(p, q) > 0).sort((a, b) => shared(p, b) - shared(p, a)).slice(0, 4);
const item = (q) => `<li><a href="/notes/${q.slug}.html">${q.title}</a><small>${q.categoryName} · ${q.dateText}</small></li>`;
const navLink = (q, kind, label) => (q ? `<a class="${kind}" href="/notes/${q.slug}.html"><small>${label}</small><b>${q.title}</b></a>` : "");
for (const p of posts) {
  const isShown = shown.includes(p);
  let html = p.html.replace(/<header class="bar">[\s\S]*?<\/header>/, bar).replace(/<footer>[\s\S]*?<\/footer>/, footer).replace(/<meta name="robots" content="noindex">(<script src="\/hidden.js"><\/script>)?\n/, "").replace(theme, "");
  html = isShown ? html.replace(/<link rel="stylesheet" href="\/fonts\/fonts.css">\n/, `${theme}$&`) : html.replace(/<meta charset="UTF-8">\n/, `$&${noindex}`);
  if (!html.includes(".bar .beta{")) html = html.replace(/\.bar \.iap\{[^}]*\}\n/, `$&${betaRule}`);
  if (isShown) {
    const at = newest.indexOf(p), older = newest[at + 1], newer = newest[at - 1];
    const chips = p.topics.map((t) => chip(`/tag/${t.slug}.html`, t.name, topicCount[t.slug])).join("");
    const kin = related(p);
    const tail = (kin.length ? `<section class="related"><h2>Related posts</h2><ul>${kin.map(item).join("")}</ul></section>\n` : "")
      + (older || newer ? `<nav class="postnav" aria-label="Posts">${navLink(older, "prev", "← Previous post")}${navLink(newer, "next", "Next post →")}</nav>\n` : "");
    html = html.replace(/(<div class="posttags">Topics<div class="chips">)[\s\S]*?(<\/div><\/div>)/, (m, open, close) => `${open}${chips}${close}`)
      .replace(/<section class="related">[\s\S]*?<\/section>\n/, "").replace(/<nav class="postnav"[\s\S]*?<\/nav>\n/, "").replace("</main>", () => `${tail}</main>`);
  }
  p.out = html;
  write(`notes/${p.slug}.html`, html);
}

// The lists: cards from the shown posts, newest first, ten a page.
const template = read("tools/notes/listing.html");
const card = (p, tag, mark = "") => `<${tag} class="post card"><div class="cardtext"><div class="meta"><a href="/category/${p.category}.html">${p.categoryName}</a> · <time datetime="${p.date}">${p.dateText}</time>${mark}</div><h2><a href="/notes/${p.slug}.html">${p.title}</a></h2><p class="ex">${p.description}</p><a class="more" href="/notes/${p.slug}.html">Continue reading →</a><div class="tags">${p.topics.map((t) => `<a class="mini" href="/tag/${t.slug}.html">${t.name}</a>`).join("")}</div></div><a class="thumbwrap" href="/notes/${p.slug}.html" tabindex="-1" aria-hidden="true"><svg class="thumb" aria-hidden="true" viewBox="0 0 360 180">${p.drawing}</svg></a></${tag}>`;
const written = new Set();
function paginate(base, list, page) {
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  for (let n = 1; n <= pages; n++) {
    const file = n === 1 ? `${base}.html` : `${base}-${n}.html`, previous = n === 2 ? `${base}.html` : `${base}-${n - 1}.html`;
    const cards = list.slice((n - 1) * perPage, n * perPage).map((p) => card(p, "article")).join("\n");
    const values = {
      ...page,
      noindex: list.length ? "" : noindex,
      title: n === 1 ? page.title : `${page.title} · page ${n}`,
      path: file,
      ids: JSON.stringify(posts.map((p) => p.slug)),
      moved: JSON.stringify(moved),
      pinnedcss: n === 1 && page.pinned ? pinnedRule : "",
      pinned: n === 1 && page.pinned ? `${pinnedNote}<section class="pinned" aria-label="Pinned post">${card(page.pinned, "div", ' <span class="pinlabel">Pinned</span>')}</section>\n` : "",
      categories: chip("/all.html", "All", shown.length, page.current),
      topics: topicsShown.map((t) => chip(`/tag/${t}.html`, topicName[t], topicCount[t], base === `tag/${t}`)).join(""),
      cards: cards ? `${cards}\n` : "",
      pagination: `${n === 1 ? "<span></span>" : `<a href="/${previous}">← Newer posts</a>`}<span>Page ${n} of ${pages}</span>${n === pages ? "<span></span>" : `<a href="/${base}-${n + 1}.html">Older posts →</a>`}`,
    };
    written.add(file);
    write(file, template.replace(/\{\{(\w+)\}\}/g, (m, key) => values[key]));
  }
}
const count = (n, what) => (n ? `${n} post${n === 1 ? "" : "s"}${what}.` : "There is nothing here yet.");
paginate("all", series, {
  title: "Field notes", description: "Field notes on how construction projects run.", heading: "Field notes", crumbs: "", current: true, pinned: pin,
  lede: `Notes on how construction projects run. New posts most Sundays. Also: ${topicCount.templates ? '<a href="/tag/templates.html">spreadsheet templates</a> · ' : ""}<a href="/feed.xml">RSS</a>`,
});
for (const c of unique([...shown.map((p) => p.category), ...files("category", /^[^-]*(-[a-z]+)*\.html$/).map((f) => f.slice(0, -5))])) {
  const n = shown.filter((p) => p.category === c).length, name = (posts.find((p) => p.category === c) || {}).categoryName || titleCase(c);
  const description = c === "field-notes" ? "Short notes from the field, each with a sketch." : `${name} among the field notes.`;
  paginate(`category/${c}`, series.filter((p) => p.category === c), {
    title: name, description, heading: name, lede: n ? `${description} ${count(n, "")}` : count(0), current: true, pinned: pin && pin.category === c ? pin : null,
    crumbs: `<p class="crumbs"><a href="/all.html">Field notes</a> › Category</p>`,
  });
}
for (const t of unique([...topicsShown, ...files("tag", /^[^-]*(-[a-z]+)*\.html$/).map((f) => f.slice(0, -5))])) {
  const name = topicName[t] || titleCase(t);
  paginate(`tag/${t}`, series.filter((p) => p.topics.some((u) => u.slug === t)), {
    title: `Topic: ${name}`, description: `Posts about ${name.toLowerCase()} in TaskIAP field notes.`, heading: `Topic: ${name}`, current: false, pinned: null,
    lede: count(topicCount[t] || 0, ` about ${name.toLowerCase()}`), crumbs: `<p class="crumbs"><a href="/all.html">Field notes</a> › Topic</p>`,
  });
}
for (const dir of ["", "category/", "tag/"]) for (const f of files(dir || ".", /-\d+\.html$/)) if (!written.has(dir + f) && (dir || f.startsWith("all-"))) remove(dir + f);

// Search index and feed, from the shown posts, newest first.
const summary = (d) => (d.length > 160 ? `${d.slice(0, 150).trimEnd()}…` : d);
const article = (p) => (p.out.match(/<article class="single[^"]*">([\s\S]*?)<\/article>/) || [])[1] || "";
write("journal-search.json", JSON.stringify(newest.map((p) => ({
  u: `/notes/${p.slug}.html`, t: p.title, c: p.categoryName, d: p.dateText, s: summary(unescape(p.description)),
  x: `${p.title} ${p.topics.map((t) => t.name).join(" ")} ${text(article(p))}`.toLowerCase(),
}))));
const entry = (p) => `<item><title>${p.title}</title><link>${site}/notes/${p.slug}.html</link><guid>${site}/notes/${p.slug}.html</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${p.description}</description></item>`;
write("feed.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>TaskIAP field notes</title><link>${site}/all.html</link><description>Field notes on construction project management.</description><language>en</language>\n${newest.slice(0, 20).map(entry).join("\n")}\n</channel></rss>\n`);

if (!changes.length) console.log(`notes: ${shown.length} of ${posts.length} posts shown; nothing to write`);
else console.log(`notes: ${shown.length} of ${posts.length} posts shown; ${check ? "would change" : "wrote"} ${changes.length} files${check ? `:\n  ${changes.join("\n  ")}` : ""}`);
process.exit(check && changes.length ? 1 : 0);
