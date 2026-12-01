// The field notes' lists, made from the posts themselves: all.html and its pages, the category and topic pages,
// feed.xml, journal-search.json, the latest three on the home page, and in each post the category line, the topic
// chips with their counts, the related posts and the previous/next links. A post is the one file that is written by
// hand (notes/<slug>.html); everything that lists it follows from it. Run it after adding or changing a post:
//   node tools/notes/build.mjs          (the suite runs it with --check, which changes nothing)
// A post's category is the link in its meta line (/category/<slug>.html); its topics are the chips in its posttags.
// A post with a robots noindex tag (a Moved or Removed page) is not listed; if its canonical names another post,
// the old address still redirects there from all.html#<old-slug>.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
const ROOT = new URL("../../", import.meta.url).pathname;
const SITE = "https://taskiap.com";
const PER = 10;
const CHECK = process.argv.includes("--check");

// all.html lists the field notes themselves; every other category lists at /category/<slug>.html
const CATS = {
  "field-notes": { name: "Field notes", blurb: "Short notes from the field, each with a sketch.", base: "/all" },
  "building-taskiap": { name: "Building TaskIAP", blurb: "Notes on building the tools on this site: what was decided, what was measured, and what it cost.", base: "/category/building-taskiap" },
};
// the pinned paragraph at the top of the field notes
const INTRO = "Short notes on running construction projects: scheduling, constraints, crews, cost, and the paperwork that holds work up. Most come from sites in Ontario, and most fit on one screen. They are practice and opinion, not professional advice. New posts most Sundays. Notes on building the tools on this site are kept apart, under Building TaskIAP.";
const INTRO_LINKS = 'Also: <a href="/tag/templates.html">spreadsheet templates</a> · <a href="/map.html">the topic map</a> · <a href="/feed.xml">RSS</a>';

const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const fmt = (iso) => { const [y, m, d] = iso.split("-"); return `${d}${MON[+m - 1]}${y}`; };
const rfc = (iso) => new Date(iso + "T12:00:00Z").toUTCString().replace("GMT", "GMT");
const tagName = (t) => (t[0].toUpperCase() + t.slice(1)).replace(/-/g, " ");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const unesc = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const text = (html) => unesc(html.replace(/<(script|style|svg|figure)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const g = (re, s) => { const m = re.exec(s); return m ? m[1] : ""; };

// 1. read every post
const posts = [], moved = {};
for (const f of readdirSync(join(ROOT, "notes")).sort()) {
  if (!f.endsWith(".html") || f.startsWith("_")) continue;
  const slug = f.slice(0, -5), html = readFileSync(join(ROOT, "notes", f), "utf8");
  if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) {
    const to = g(/rel="canonical" href="https:\/\/taskiap\.com\/notes\/([a-z0-9-]+)\.html"/, html);
    if (to && to !== slug) moved[slug] = to;
    continue;
  }
  const article = g(/(<article class="[^"]*">[\s\S]*?<\/article>)/, html);
  const p = {
    slug, html,
    title: g(/<meta property="og:title" content="([^"]*)"/, html),
    desc: g(/<meta name="description" content="([^"]*)"/, html),
    date: g(/<time[^>]*datetime="(\d{4}-\d{2}-\d{2})"/, html),
    cat: g(/<div class="meta"><a href="\/category\/([a-z-]+)\.html"/, html),
    tags: [...g(/<div class="posttags">([\s\S]*?)<\/div><\/div>/, html).matchAll(/href="\/tag\/([a-z-]+)\.html"/g)].map((m) => m[1]),
    fig: g(/<figure class="postart"[^>]*>(<svg[\s\S]*?<\/svg>)<\/figure>/, html),
    links: new Set([...article.matchAll(/href="\/notes\/([a-z0-9-]+)\.html"/g)].map((m) => m[1])),
    body: text(article.replace(/<div class="meta">[\s\S]*?<\/div>/, "").replace(/<div class="posttags">[\s\S]*$/, "")),
  };
  for (const k of ["title", "desc", "date", "cat", "fig"]) if (!p[k]) throw new Error(`${slug}: no ${k}`);
  if (!CATS[p.cat]) throw new Error(`${slug}: unknown category ${p.cat}`);
  posts.push(p);
}
posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug < b.slug ? 1 : -1));   // newest first
const bySlug = Object.fromEntries(posts.map((p) => [p.slug, p]));
const tagCount = {}; for (const p of posts) for (const t of p.tags) tagCount[t] = (tagCount[t] || 0) + 1;
const tagsSorted = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a] || a.localeCompare(b));
const catCount = {}; for (const p of posts) catCount[p.cat] = (catCount[p.cat] || 0) + 1;

const changes = [];
const put = (rel, body) => {
  const path = join(ROOT, rel);
  if (existsSync(path) && readFileSync(path, "utf8") === body) return;
  changes.push(rel);
  if (!CHECK) writeFileSync(path, body);
};

// 2. each post: category line, topic chips with counts, related posts, previous and next
const metaOf = (p) => `<a href="/category/${p.cat}.html">${CATS[p.cat].name}</a> · <time datetime="${p.date}">${fmt(p.date)}</time>`;
const related = (p) => posts
  .filter((q) => q !== p)
  .map((q) => ({ q, s: 3 * q.tags.filter((t) => p.tags.includes(t)).length + 4 * ((p.links.has(q.slug) ? 1 : 0) + (q.links.has(p.slug) ? 1 : 0)) + (q.cat === p.cat ? 1 : 0) }))
  .filter((x) => x.s > 1)
  .sort((a, b) => b.s - a.s || (a.q.date < b.q.date ? 1 : -1))
  .slice(0, 4).map((x) => x.q);
for (const p of posts) {
  const inCat = posts.filter((q) => q.cat === p.cat), i = inCat.indexOf(p);
  const newer = inCat[i - 1], older = inCat[i + 1];
  let html = p.html;
  html = html.replace(/<div class="meta">[\s\S]*?<\/div>/, `<div class="meta">${metaOf(p)}</div>`);
  html = html.replace(/<div class="posttags">[\s\S]*?<\/div><\/div>/, `<div class="posttags">Topics<div class="chips">${p.tags.map((t) => `<a class="tagchip" href="/tag/${t}.html">${tagName(t)}<small>${tagCount[t]}</small></a>`).join("")}</div></div>`);
  const rel = related(p);
  const relHtml = rel.length ? `<section class="related"><h2>Related posts</h2><ul>${rel.map((q) => `<li><a href="/notes/${q.slug}.html">${q.title}</a><small>${CATS[q.cat].name} · ${fmt(q.date)}</small></li>`).join("")}</ul></section>\n` : "";
  const nav = `<nav class="postnav" aria-label="Posts">${older ? `<a class="prev" href="/notes/${older.slug}.html"><small>← Previous post</small><b>${older.title}</b></a>` : ""}${newer ? `<a class="next" href="/notes/${newer.slug}.html"><small>Next post →</small><b>${newer.title}</b></a>` : ""}</nav>`;
  html = html.replace(/(<section class="related">[\s\S]*?<\/section>\n)?<nav class="postnav"[\s\S]*?<\/nav>/, relHtml + nav);
  put(`notes/${p.slug}.html`, html);
}

// 3. the lists
const template = readFileSync(join(ROOT, "tools/notes/listing.html"), "utf8");
const card = (p) => `<article class="post card"><div class="cardtext"><div class="meta">${metaOf(p)}</div><h2><a href="/notes/${p.slug}.html">${p.title}</a></h2><p class="ex">${p.desc}</p><a class="more" href="/notes/${p.slug}.html">Continue reading →</a><div class="tags">${p.tags.map((t) => `<a class="mini" href="/tag/${t}.html">${tagName(t)}</a>`).join("")}</div></div><a class="thumbwrap" href="/notes/${p.slug}.html" tabindex="-1" aria-hidden="true">${p.fig.replace(/^<svg class="thumb"/, '<svg class="thumb" aria-hidden="true"')}</a></article>`;
const browse = (current) => {
  const chip = (href, name, n, cur) => `<a class="tagchip" href="${href}"${cur ? ' aria-current="page"' : ""}>${name}<small>${n}</small></a>`;
  return `<h2>Categories</h2><div class="chips">${Object.keys(CATS).map((c) => chip(`${CATS[c].base}.html`, CATS[c].name, catCount[c] || 0, current === "cat:" + c)).join("")}</div>\n` +
    `<h2>Topics</h2><div class="chips">${tagsSorted.map((t) => chip(`/tag/${t}.html`, tagName(t), tagCount[t], current === "tag:" + t)).join("")}</div>`;
};
const redirectScript = `<script>(function(){var id=decodeURIComponent(location.hash.slice(1)),ids=${JSON.stringify(posts.map((p) => p.slug))},moved=${JSON.stringify(moved)};if(moved[id])id=moved[id];if(ids.indexOf(id)>=0)location.replace('/notes/'+id+'.html')})();</script>\n`;
const made = new Set(), lastPage = {};
const listing = ({ items, base, title, ogtitle, desc, crumbs, pagehead, current, script }) => {
  const pages = Math.max(1, Math.ceil(items.length / PER));
  const href = (n) => (n === 1 ? `${base}.html` : `${base}-${n}.html`);
  lastPage[base] = pages;
  for (let n = 1; n <= pages; n++) {
    const slice = items.slice((n - 1) * PER, n * PER);
    const pagination = `<nav class="pagination" aria-label="Pages">${n > 1 ? `<a href="${href(n - 1)}">← Newer posts</a>` : "<span></span>"}<span>Page ${n} of ${pages}</span>${n < pages ? `<a href="${href(n + 1)}">Older posts →</a>` : "<span></span>"}</nav>`;
    const page = template
      .replace("{{title}}", n === 1 ? title : title.replace(" · TaskIAP", ` · page ${n} · TaskIAP`))
      .replace("{{ogtitle}}", n === 1 ? ogtitle : `${ogtitle} · page ${n}`)
      .replace(/\{\{desc\}\}/g, esc(desc))
      .replace(/\{\{url\}\}/g, SITE + href(n))
      .replace("{{script}}", script || "")
      .replace("{{crumbs}}", crumbs ? `${crumbs}\n` : "\n")
      .replace("{{pagehead}}", pagehead)
      .replace("{{browse}}", browse(current))
      .replace("{{entries}}", slice.map(card).join("\n"))
      .replace("{{pagination}}", pagination);
    made.add(href(n).slice(1)); put(href(n).slice(1), page);
  }
};
const pagehead = (h1, p) => `<span class="brand">TaskIAP · Field notes</span><h1>${h1}</h1><p>${p}</p>`;
listing({ items: posts.filter((p) => p.cat === "field-notes"), base: "/all", title: "Field notes · TaskIAP", ogtitle: "Field notes", desc: "Field notes on how construction projects run.", crumbs: "", current: "cat:field-notes", script: redirectScript,
  pagehead: pagehead("Field notes", `${INTRO} ${INTRO_LINKS}`) });
for (const c of Object.keys(CATS)) {
  if (c === "field-notes") continue;
  const items = posts.filter((p) => p.cat === c);
  listing({ items, base: `/category/${c}`, title: `${CATS[c].name} · TaskIAP`, ogtitle: CATS[c].name, desc: CATS[c].blurb, current: "cat:" + c,
    crumbs: '<p class="crumbs"><a href="/all.html">Field notes</a> › Category</p>', pagehead: pagehead(CATS[c].name, `${CATS[c].blurb} ${items.length} post${items.length === 1 ? "" : "s"}.`) });
}
for (const t of tagsSorted) {
  const items = posts.filter((p) => p.tags.includes(t)), name = tagName(t), lower = name.toLowerCase();
  listing({ items, base: `/tag/${t}`, title: `Topic: ${name} · TaskIAP`, ogtitle: `Topic: ${name}`, desc: `Posts about ${lower} in TaskIAP field notes.`, current: "tag:" + t,
    crumbs: '<p class="crumbs"><a href="/all.html">Field notes</a> › Topic</p>', pagehead: pagehead(`Topic: ${name}`, `${items.length} post${items.length === 1 ? "" : "s"} about ${lower}.`) });
}

// a list page that is no longer made (a page past the end, a category that was merged) redirects to where its posts are
const movedPage = (to) => `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Moved · TaskIAP</title><link rel="canonical" href="${SITE}${to}"><meta http-equiv="refresh" content="0; url=${to}"><meta name="robots" content="noindex"><script>location.replace("${to}")</script></head><body><p><a href="${to}">This page has moved.</a></p></body></html>\n`;
const lastOf = (base) => (lastPage[base] > 1 ? `${base}-${lastPage[base]}.html` : `${base}.html`);
const stale = [...readdirSync(ROOT).filter((f) => /^all(-\d+)?\.html$/.test(f)), ...readdirSync(join(ROOT, "category")).map((f) => "category/" + f), ...readdirSync(join(ROOT, "tag")).map((f) => "tag/" + f)];
for (const rel of stale) {
  if (made.has(rel) || !rel.endsWith(".html")) continue;
  const m = /^(.*?)(?:-(\d+))?\.html$/.exec(rel), base = "/" + m[1], n = +(m[2] || 1);
  let to;
  if (base === "/category/field-notes") to = n <= lastPage["/all"] ? (n === 1 ? "/all.html" : `/all-${n}.html`) : lastOf("/all");   // the field notes list at /all now
  else if (lastPage[base]) to = lastOf(base);
  else to = "/all.html";
  put(rel, movedPage(to));
}

// 4. the feed, the search index, the home page
put("feed.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>TaskIAP field notes</title><link>https://taskiap.com/all.html</link><description>Field notes on construction project management.</description><language>en</language>\n' +
  posts.map((p) => `<item><title>${p.title}</title><link>${SITE}/notes/${p.slug}.html</link><guid>${SITE}/notes/${p.slug}.html</guid><pubDate>${rfc(p.date)}</pubDate><category>${CATS[p.cat].name.toLowerCase()}</category><description>${p.desc}</description></item>`).join("\n") + "\n</channel></rss>\n");
const short = (s) => { s = unesc(s); if (s.length <= 160) return s; const cut = s.slice(0, 150); return cut.slice(0, cut.lastIndexOf(" ") > 100 ? cut.lastIndexOf(" ") : 150) + "…"; };
put("journal-search.json", JSON.stringify(posts.map((p) => ({ u: `/notes/${p.slug}.html`, t: unesc(p.title), c: CATS[p.cat].name, d: fmt(p.date), s: short(p.desc),
  x: [unesc(p.title), p.tags.map(tagName).join(" "), `${CATS[p.cat].name} · ${fmt(p.date)}`, p.body].join(" ").toLowerCase() }))) + "\n");
const index = readFileSync(join(ROOT, "index.html"), "utf8");
const latest = posts.filter((p) => p.cat === "field-notes").slice(0, 3);
put("index.html", index.replace(/<!--latest-->[\s\S]*?<!--\/latest-->/, `<!--latest--><section class="latest"><h2 class="sec">Latest field notes</h2>${latest.map((p) => `<a href="/notes/${p.slug}.html"><b>${p.title}</b><small>${CATS[p.cat].name} · ${fmt(p.date)}</small></a>`).join("")}<a class="all" href="/all.html">All posts →</a></section><!--/latest-->`));

console.log(`${posts.length} posts: ${Object.keys(CATS).map((c) => `${catCount[c] || 0} ${CATS[c].name}`).join(", ")}; ${tagsSorted.length} topics; ${Object.keys(moved).length} old addresses redirected`);
if (changes.length) { console.log((CHECK ? "would change " : "changed ") + changes.length + " files" + (changes.length <= 30 ? ":\n  " + changes.join("\n  ") : "")); if (CHECK) process.exit(1); }
else console.log("nothing to change");
