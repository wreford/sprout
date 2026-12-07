# TaskIAP spec: the website around the program

What the site does today, for a rebuild with no sacred cows. Checked against the repository on 04DEC2026 (branch head f9e13ba7).
Counts are what the files hold now. Tests mean `parametricIDE/test.cjs` (the one suite, run by `tools/publish/vp.sh` in full mode).
Black hat items are proposals only.

---

## 1. Overview: the site as a visitor sees it

taskiap.com is a static site on GitHub Pages (`CNAME` = taskiap.com). Every page is plain HTML with its CSS inline; there is
no build step for pages. One look throughout: a dark sticky bar with the TaskIAP wordmark (IAP in cyan) and a cyan-to-pink
underline, a 720 px white column on a dark grid background, Barlow Condensed for headings, Atkinson Hyperlegible for text
(both from Google Fonts), cyan links and buttons, pink for accents.

**Desktop.** The column stays 720 px wide, centred; the grid background fills the sides. The bar's nav reads CORE · Xtrůd ·
Bootcamp · Field notes. The home page shows three app cards per row.

**Phone.** The same column at full width. Under 640 px the cards stack one per row; under 440 px the nav letters shrink so it
fits one line; under 420 px the hero buttons go full width. The bar respects the notch (`safe-area-inset-top`). The home page
can be added to the home screen (`manifest.webmanifest`, standalone, home icon), but there is no site-wide offline cache.

**Light and dark** follow the device setting (`prefers-color-scheme`). The CSS also honours `data-theme=light|dark` on the
root, but no site page sets it, so CORE's own theme choice does not carry over to the site pages.

**Motion.** Post drawings draw themselves on; `prefers-reduced-motion` and print show them finished.

**Where a visitor can go.**
- Home → the apps (CORE, Xtrůd, TaskIAP Interactive Planning, PULSE, the lab, Bootcamp), the pinned post, the three latest
  field notes, the download, the manual.
- Footer (home): Manual · Source code · About · Download · RSS · a small gauge icon to /perf/.
- Footer (all other site pages): About · Download · RSS.
- Not reachable from any nav or footer: the whitepaper (one post links it), the experiments hub (`/experiments/`), the
  2026 archive (`/2026experiments/`), Sprout's own pages (`/sprout3/`, reached from inside Xtrůd), the games.

---

## 2. Page types and features

### 2.1 Home page (`/index.html`)

- **What a visitor can do**
  - Read the pitch: "A project's records, its model and its schedule, linked"; open CORE, or jump to where 2.0 stands.
  - Read the note: a demonstration on fictional projects (Download and the manual are in the footer).
  - Read 1.0 and 2.0 (06DEC2026): the split in a sentence and four figures, every feature by area with its 1.0 and 2.0
    status and links, what 2.0 is, the Sprout beta checklist, the newest 2.0 log lines and screenshots, a few measured
    numbers with their sources, and links to 2.0's front page, architecture, log and lab.
  - Pick one of six apps (a list, one link each): PULSE, CORE, Xtrůd, TaskIAP Interactive Planning (`/parametricIDE/plan.html#demo`), the lab
    (`/workspace/#/lab`, "Fifty experiments"), Bootcamp (`/pmp-field-drill/`).
  - Open the pinned post (a Pinned heading above the latest list).
  - Open one of the three latest posts, or All posts.
- **Content and data**: hand-written HTML, except the 1.0 and 2.0 section, written between `<!--two ...-->` and
  `<!--/two-->` by `tools/home/build.mjs` at publish (decision 94). The pinned block sits between `<!--pinned-->` comments, the latest list between
  `<!--latest-->` and `<!--/latest-->` (both edited by hand or by an agent when a post is added). Share image
  `/notes/img/_site.png` (1200 × 630). RSS discovery link to `/feed.xml`. Icons from `/icons/`.
- **Rules**: copyright line and "Practice and opinion, not professional, legal or safety advice. Everything here is an
  experiment." in the footer. Dates DDMMMYYYY. Focus rings visible (`:focus-visible`), 48 px buttons.
- **Tests**: the single-file test opens the file's first page (the home page) and checks its title has TaskIAP and it
  links to the workspace. On a phone, the suite checks the 1.0 and 2.0 section: current with its files, five areas, every
  feature, the beta count, log lines, screenshots and numbers, above the apps, nothing green, no sideways scroll.
- **Black hat**
  - The lab count (fifty) is typed into the page; the test holds the lab at exactly 50, so they agree today, by hand.
  - The home footer has Manual, Source code and the perf icon; no other page's footer does. Three footer variants overall.
  - `manifest.webmanifest`'s description leaves out PULSE.

### 2.2 Field notes listing (`/all.html`, `/all-2.html` … `/all-12.html`)

- **What a visitor can do**
  - Read the series newest first, ten cards a page, 12 pages; Newer posts / Older posts and "Page N of 12".
  - Each card: category link, date, title, excerpt, Continue reading, topic chips, the post's drawing as a thumbnail.
  - Browse: one Categories row with a single chip, All (112); a Topics row of 13 topics with counts.
  - Links in the page head: spreadsheet templates (`/tag/templates.html`), the topic map, RSS.
  - Search (see 2.5).
  - Old links of the form `/all.html#slug` (the journal when it was one page) redirect to `/notes/slug.html`; a table of 19
    merged slugs sends old anchors to the post that replaced them.
- **Content and data**: 112 posts: 111 cards in the series plus the pinned post. Dates run 02JUN2025 to 01DEC2026; a commit
  on 01DEC2026 backdated 110 posts across that span. Every page is static HTML maintained by hand (or by an agent); there is
  no generator.
- **Rules**
  - Pinned post (CLAUDE.md): a `<section class="pinned">` holding a div card, not an `<article>`, above the series on page 1
    of all.html and category/field-notes.html, and above the latest list on index.html. It is outside the series, so new
    posts go beneath it and pagination is unchanged. The All and Field notes counts include it (112). How to unpin is in a
    comment in all.html. Checked: all four places agree.
  - The intro says "New posts most Sundays".
- **Tests**: the single-file test opens all.html inside the file and follows the first link to a post. Pagination, counts,
  the pinned block, the redirect script and the live pages: untested.
- **Black hat**
  - "New posts most Sundays": 2 of the 112 dates are Sundays (30 Mondays, 24 Fridays). The backdated dates make the claim
    plainly false.
  - The Categories row has one chip. A browse row for one category is noise.
  - The anchor-redirect script carries 112 slugs in every all.html load; it serves links from before the posts were split.

### 2.3 Category pages (`/category/field-notes.html` and `-2` … `-12`)

- **What a visitor can do**: exactly what all.html offers, under "Field notes … 112 posts".
- **Content and data**: 12 pages that repeat the 12 all.html pages card for card. Five stubs redirect to
  category/field-notes.html: `reports.html`, `reports-2.html`, `sticky-notes.html`, `-2`, `-3` (old categories, merged
  01DEC2026).
- **Rules**: the pinned block is on page 1 as on all.html.
- **Tests**: untested (the offline list includes the pages).
- **Black hat**
  - A full duplicate of the all.html series (12 pages × 10 cards) to maintain by hand. Drop it and redirect, or make all.html
    the only listing.
  - Its Categories chip marks All as the current page (`aria-current="page"`) while the visitor is on Field notes.

### 2.4 Topic pages (`/tag/<topic>.html`, paged `-2`, `-3` …)

- **What a visitor can do**: read one topic's posts, ten a page; chip counts match the pages.
- **Content and data**: 13 topics (scheduling 43, people 36, constraints 31, site work 29, measuring 24, tools 18, cost 10,
  quality 10, lessons learned 10, history 9, safety 7, risk 7, templates 3), 28 pages. Two stubs (`history-2`, `site-work-4`)
  redirect to page 1 after posts moved.
- **Rules**: same layout, footer and search box as all.html.
- **Tests**: untested (present in the offline list).
- **Black hat**: the search box on a topic page searches every post, not that topic.

### 2.5 Field notes search

- **What a visitor can do**: type in the box on any listing page; every word typed must appear in the post. Results replace
  the listing (count, up to 40 shown, title, category, date, excerpt). The words go in the address (`?q=`) so a search can be
  shared; Esc clears; `/` jumps to the box. If the index fails to load, a plain message says the posts are listed below.
- **Content and data**: `journal-search.js` (client), `journal-search.json` (112 entries, 142 KB: url, title, category,
  date, excerpt, lower-cased full text), maintained by hand alongside each post.
- **Rules**: search needs at least two characters.
- **Tests**: untested. The offline test only checks the JSON is in the single file's list.
- **Black hat**: both files still carry the old name, journal. The index is a third copy of every post's text to keep in step.

### 2.6 A post (`/notes/<slug>.html`)

- **What a visitor can do**: read the post; Print (button); follow topic chips; read Related posts (four, hand-picked);
  Previous / Next post (a complete chain from the oldest, sci-cci, to the newest, a-hundred-experiments-ten-kept).
- **Content and data**
  - 153 HTML files: 112 live posts, 28 Moved stubs (redirect to the post that absorbed them), 12 Removed stubs (redirect to
    all.html; the posts were cut on 01DEC2026), and `_template.html`.
  - Each post is self-contained: the site bar, its own 14.6 KB copy of the CSS, a large drawing under the title (inline SVG),
    optional doodles after paragraphs, topic chips, related posts, prev/next.
  - Share images: `notes/img/<slug>.png`, 1200 × 630, 153 files, 13 MB; every live post has its own and its `og:image` points
    to it. The 40 stubs keep theirs.
  - `notes/_template.html`: the style guide and the steps to publish (fill in the head, write, then add the card to all.html
    and its pages, category/field-notes.html and its pages, its tag pages, feed.xml, journal-search.json, and the previous
    post's Next link). The home latest list and the topic map are not in its list.
- **Rules** (CLAUDE.md and the template)
  - First person, plain, not cringey; no word ACE; no straight double quotes or exclamation marks in prose; no buzzwords;
    humour at most once a paragraph, never at people, trades or clients. Canadian spelling. Dates DDMMMYYYY (`<time
    datetime="YYYY-MM-DD">` carries the ISO date). No byline.
  - Drawings: strokes in currentColor (follow dark mode), the one thing pointed at in pink #d1007a, each path drawn on with
    `pathLength="1"`; doodles carry `role="img"` and an `aria-label`. Print shows the finished sketch with 0.6 in margins.
  - Copyright and not-advice line in the footer.
  - Checked by scan: no exclamation marks, no ACE, no maths, no US spellings found in post prose. Straight double quotes
    appear in 11 posts (for example activities-have-ranges, clear-expectations-include-tolerances, the-cost-of-asking), as
    quoted speech.
- **Tests**: the single-file test opens one post from the list inside the file and reads its h1. Nothing checks posts on the
  live site, their links, their chain, their images or the writing rules.
- **Black hat**
  - Adding one post touches about 8 hand-kept places (post, 2 listing series, its tag pages, feed, search JSON, home latest,
    previous post's Next link, the topic map). The map is already 10 posts behind. One generator from the posts (or posts as
    records, rendered) would remove the drift.
  - The template says "Spell an acronym out at first use"; CLAUDE.md says acronyms first, full term on hover, never spelled
    out. The posts follow the template (Full Monte Carlo, Advanced Work Packaging spelled out); no post uses a hover glossary.
  - The template's DRAWING paragraph is broken mid-sentence ("It goes under the title, in , and the same drawing…").
  - The straight double quotes in 11 posts break the CLAUDE.md rule.
  - "Journal-Driven Development" states "Today that's 354 checks" in the suite: a dated number that will go stale.
  - 40 stub pages and their 40 share images (roughly 3.5 MB) are kept for old links; a single redirect map would do.

### 2.7 RSS feed (`/feed.xml`)

- **What a visitor can do**: subscribe (linked from every footer and every page head).
- **Content and data**: RSS 2.0, 112 items, newest first, each with title, link, guid, pubDate (noon GMT, or 23:58 for the
  newest), category and the excerpt. No lastBuildDate, no self link. Hand-maintained.
- **Tests**: untested.
- **Black hat**: one item's category is `journal`, the other 111 `field notes`. The channel description ("construction
  project management") differs from the site's ("how construction projects run").

### 2.8 Topic map (`/map.html`)

- **What a visitor can do**: see posts as nodes in six themes with lines to the posts each links to; zoom in, out, fit;
  point at a post to light its links; click to read. Linked from all.html's intro.
- **Content and data**: 172 KB, one SVG plus a 59 KB inline data block (titles, themes, links). Hand-built: 102 posts, 251
  links. Titles match the posts.
- **Tests**: untested (in the offline list).
- **Black hat**: stale. The 10 posts from 20NOV2026 on are missing, the pinned post among them. Brand line says "TaskIAP ·
  Journal"; the title says Mind map, the heading Topic map.

### 2.9 Spreadsheet templates (`/kit/`)

Three .xlsx files (bad-news-latency-log, done-evidence-tracker, waiting-on-chains), each linked from one post, gathered under
the Templates topic. Untested. Not in the offline file (only reachable as downloads from posts).

### 2.10 About (`/about.html`)

- **What a visitor can do**: read what TaskIAP is; a list of what's here (CORE, 6D BIM, Xtrůd, the manual, PULSE, TaskIAP
  Interactive Planning, Bootcamp, Field notes); Your data; If the site is blocked at work (Download); Not advice.
- **Content and data**: hand-written. Anonymous, from Ontario.
- **Tests**: untested (in the offline list).
- **Black hat**
  - "There are no accounts and nothing tracks you … The one exception is TaskIAP Interactive Planning". The download page
    lists more that reach the network: the AI assistant, map tiles, Wikipedia summaries in the Bootcamp, and Google Fonts
    (which About does mention). "The one exception" is not accurate.
  - PULSE is spelled out (Project/Plant Update Live Sensor Evidence), against the acronym rule.
  - The whitepaper, the theory everything else follows, is not in About's list.

### 2.11 6D BIM (`/6d.html`)

One explainer page: how CORE ties model, schedule, cost and records to each component. Linked only from About. Untested.
Left out of the single file, so About's link goes online from the file.

### 2.12 The manual (`/help/`)

- **What a visitor can do**: read one long manual with a contents column (where you are is marked as you scroll), a Find
  box that hides sections without the words, Print or save as PDF, and an Open button per section. `/help/#core-<app>` lands
  on an app's section; every CORE app's Help link goes there.
- **Content and data**: `help/sections.json` lists parts (Start, PULSE, CORE, Xtrůd, TaskIAP Interactive Planning,
  Bootcamp) and which ids are `written`. Each written section is a fragment `help/<id>.html` (20 of them) fetched and joined
  in order; CORE's apps come from `workspace/apps.js`, and an app without a fragment gets a stub from its own blurb ("Fuller
  help for this section is coming"). 19 screenshots in `help/img/`. `help/README.md` says how to add a section.
- **Rules**: demonstration note at the top; copyright line in the footer.
- **Tests**: "the user manual: more than 40 sections, at least 15 with their own help file and 15 pictures, and core-rfi
  present" (iframe of `/help/#core-sops`).
- **Black hat**
  - Its bar is a third design (wordmark, "User manual", Source code, Print) without the site nav.
  - Bootcamp has no written section, only the blurb in sections.json.
  - Not in the single file, though the home page links "Read the manual" next to Download.

### 2.13 Source viewer (`/source/`)

- **What a visitor can do**
  - Browse every text file git tracks, in three sections: TaskIAP (CORE engine, CORE in groups, Xtrůd and the planning room,
    PULSE, Sprout, the manual, decisions and whitepaper), The website, Experiments and games (one folder each).
  - Open a file: coloured by kind, line numbers, imports as links, an outline, a summary; `#path:line` marks a line.
  - Markdown (DECISIONS.md and others) renders with a contents list.
  - Search the code, in TaskIAP or the whole site (`#search:…`); find a file by name.
  - An overview with an architecture diagram (lanes, each box a file, each arrow said again in words).
  - A file over 1 MB opens only when asked. Settings remembered in localStorage (`taskiap.source.*`).
  - On a phone, a Files button opens the tree.
- **Content and data**: `source/files.json` (1,770 files, 101 KB), generated by `node tools/source/build.mjs` from `git
  ls-files`; pictures, sound, fonts, 3D models and two large Markdown documents are left out and counted. The publish queue
  regenerates it on every publish.
- **Rules**: decisions 35 and 40. Footer: copyright and "read it, learn from it".
- **Tests**: two checks. The list matches the files (`build.mjs --check`); forecast.js opens at line 20 with more than 100
  lines, 4 or more import links, 4 or more token kinds, a summary and an outline; DECISIONS.md renders with more than 10
  entries; search finds `export function inputFor`; three sections in order, CORE in 5 or more groups, 15 or more diagram
  boxes all listed files, 12 or more arrows each said in words, every tracked code file listed, a 1.8 MB file opens on
  request.
- **Black hat**
  - Its nav is a fourth variant (CORE, Xtrůd, Field notes, Source; no Bootcamp).
  - The website part names `xtrud/` and `assets/` as the site; one is a redirect, the other unused (see section 3).
  - The Build tools part says "the download's list and this viewer's list" and leaves out the publish queue that lives
    beside them.

### 2.14 Download and the single file (`/download.html`, `offline/`, `tools/offline/`)

- **What a visitor can do**: press Download TaskIAP.html. The browser fetches about 309 files from the live site (8 at a time,
  each retried twice), shows progress, packs them and saves one HTML file of about 4.6 MB. Leaving mid-build asks first.
  Double-clicked, the file opens with no network: CORE (SQLite in memory with an IndexedDB copy and a banner, Save a backup),
  Xtrůd, the planning room, PULSE, Bootcamp, the field notes. `?open=<path>` in the file's address keeps the page across
  reloads and bookmarks.
- **Content and data**
  - `offline/site.js`: what goes in (IN_SCOPE: index, about, map, all pages, feed, search, notes, tag, category, Bootcamp,
    Xtrůd, CORE, PULSE, engine, offline, icons, a few Sprout files), how links are rewritten (root links made relative,
    folders to index.html, anything not in the file to taskiap.com, Google Fonts links removed), and the packing (one gzipped
    archive in base64 in the page).
  - `offline/single.js`: the runtime that unpacks with DecompressionStream, writes each page with a `<base>` in a made-up
    folder, serves scripts and pictures as blob URLs, answers `fetch()`, and maps modules through an import map. Module
    workers can't start from a file, so CORE runs SQLite on the page.
  - `offline/manifest.json` (generated by `node tools/offline/build.mjs`, which crawls links from the apps' start pages):
    309 files, 4,609,992 bytes. Regenerated by the publish queue.
  - `offline/relay.py`: run from a computer, serves the site and an ntfy-compatible mailbox so phones on the same Wi-Fi can
    join a planning room (messages in memory, 200 a topic, an hour).
  - The page lists what doesn't work offline: the AI assistant, sync, map tiles, web fonts, Wikipedia in Bootcamp, phones
    joining from elsewhere, links to other sites.
- **Rules**: decision 58 (the first of two numbered 58). The file's comment carries the build date and the copyright line.
- **Tests**: four checks. The list has every listed file on disk, includes the apps, SQLite, the field notes and search,
  and none of the games or experiments; the file (2 to 10 MB) opened from file:// with the network blocked shows CORE's
  records, keeps an edit across a reload, finds tiebacks in search, builds the site offices in Xtrůd, opens the planning room
  and PULSE, and opens a field note from the list; nothing but ntfy.sh asks the network and there are no page errors. A
  separate check runs relay.py with two phones joining (one through the relay).
- **Black hat**
  - The post `test-the-envelope-before-the-finishes` is missing from the file. SKIP drops any file whose name starts with
    `test`, meant for test scripts; the post's links in the file go online.
  - The manual, the whitepaper, 6D BIM, the source viewer, the topic templates in `/kit/` and /perf/ are left out, while the
    home page and About link them. The download page's list of what doesn't work offline doesn't say so.
  - `tools/offline/node_modules` (esbuild) is left from the zip and bundle era that decision 58 removed; vp.sh still links it
    into the clean copy. Nothing imports it.

### 2.15 Service workers

- **What exists**
  - `/sw.js` at the root: a kill switch. On activate it deletes every cache except those starting `sprout8-`, unregisters
    itself and reloads open tabs. No page registers it; it only reaches browsers still holding an old site-wide worker.
  - 15 games register their own worker scoped to their folder (`/fizz-jar/sw.js` and the like, written by
    `sprout3/freeze.js`), cache name `sprout8-<game>-<stamp>`, deleting only their own older caches.
  - `whitepaper/phone/sw.js` (cache `whitepaper-phone-v1`), `zebraremix/sw.js`, `2026experiments/zebra/sw.js`,
    `2026experiments/wordcrush/sw.js`.
  - The main site, CORE, Xtrůd and PULSE have no service worker: the offline answer is the single file.
- **Tests**: untested.
- **Black hat**: the whitepaper-phone, zebraremix, zebra and wordcrush workers delete every cache on the origin that isn't
  theirs when they activate. Caches are per origin, not per folder, so opening the phone whitepaper wipes the games' offline
  copies. The root kill switch also clears those workers' caches.

### 2.16 The whitepaper (`/whitepaper/`, `/whitepaper/phone/`)

- **What a visitor can do**: a 1920 × 1080 presentation of the construction theory ("One Man's Thoughts On Managing Massive
  Projects"): chapters, a running schedule bar, playback modes (manual or timed), a +6 minute late-start simulation, review
  margin notes, a narration draft, keyboard controls. Under 740 px a link offers the Phone Edition, a separate 262 KB page
  that installs as an app (own manifest, icons, worker).
- **Content and data**: two hand-written single files (225 KB and 262 KB) that repeat the content. `2026experiments/giga/`
  redirects here (its old name).
- **Rules**: CLAUDE.md makes it the theory to read before deciding anything; ask the owner before reversing it.
- **Tests**: untested.
- **Black hat**
  - Not linked from the home page, the nav, any footer or About; one field note and the source viewer link it.
  - No TaskIAP name, no link home, no copyright line, on either edition.
  - Two copies of the same text to keep in step.
  - It names ACE as a chapter (fine for the whitepaper, but it explains why the word keeps coming back).

### 2.17 The lab, as the site shows it (`/workspace/#/lab`)

- **What a visitor can do**: from the home card, open CORE's lab: 50 experiments in four tiers (Plain, Useful, Odd,
  Beautiful), numbered cards, each opening on its own page with prev/next. Built from `workspace/lab.js`, `lab-more.js`,
  `lab-sim.js`, `lab-art.js`, `lab-ten.js`. The manual has a Lab section; one post (A Hundred Experiments, Ten Kept)
  describes the last ten.
- **Tests**: exactly 50 experiments, the four tiers, each draws without breaking; Good Friday 2027 is 26MAR2027; the last
  ten read FTS5 search, toilets against the crew, rentals against the schedule.
- **Black hat**: the home page and its test both hard-code fifty; a new experiment breaks the test before it breaks the page.

### 2.18 Performance tests (`/perf/`)

- **What a visitor can do**: run SQLite in a worker on this device: 100,000 small records stored as JSON and directly as
  bytes in SQLite's memory, page–worker message timings, a SharedWorker try, and a fetched read-only SQLite file
  (`perf/demo.sqlite`, made by `perf/make-demo.py`). Run again; copy as text. Times are medians of three, stamped
  DDMMMYYYY HH:MM. Marked Experiment.
- **Content and data**: being edited by another agent at the time of writing (the demo file and its script are untracked).
- **Tests**: the table finishes, the direct path reads back what it wrote, 10 or more timing rows each with a number, no
  failed rows.
- **Black hat**: two unrelated things are called perf. `/perf/` is a visitor's device test; `parametricIDE/perf.cjs` with
  `parametricIDE/perf/history.json` is the publish queue's timing history. Linked only by an unlabelled icon in the home
  footer.

### 2.19 Publishing (`tools/publish/vp.sh`, CLAUDE.md Publishing)

- **What it does**: a merge queue. Under one lock (flock) it fetches the working branch as it is on GitHub, merges the given
  commit into a clean clone, rebuilds `offline/manifest.json` and `source/files.json` and commits them as "Generated files
  follow the merge", serves the copy on port 8895, runs the full suite (mode `full`) and expects "all passed", runs
  `perf.cjs` and commits the history, then pushes the result to the working branch and to main (main is taskiap.com).
  A merge conflict stops it with instructions; a push is retried four times.
- **Rules**: never push to the branch outside it; copy it to the session's scratchpad and set S, R, B, TR; don't overwrite a
  running bash script in place.
- **Tests**: the script is the gate; nothing tests the script.
- **Black hat**
  - The mode defaults to `quick`, which runs no tests (only perf). CLAUDE.md says it "runs the full suite on a clean copy";
    that holds only when `full` is passed.
  - `ns4-tmp.sp` (436 KB, a Northshore stress model) sits at the repository root, committed in a "Performance history"
    publish on 30NOV2026. It is published on the site and listed in the source viewer.
  - Field-note pages, feed, search index and map are not rebuilt by the queue; only the two generated lists are.

### 2.20 Sprout's blog (`/sprout3/blog.html`, `blog.xml`)

A second blog: one short post per change to Sprout 3 (27 Markdown files in `sprout3/blog/`), built by `node
sprout3/blog.js` into HTML and an Atom feed. Not linked from the site's field notes. Dates shown as "23 Nov 2026"
(en-GB), against the DDMMMYYYY rule. Untested. Belongs to the frozen Sprout 3.

### 2.21 Experiments and games (one line each)

- `/experiments/`: hub for Xtrůd, Sprout, its pocket-console games and older projects. No main-site page links it.
- `/2026experiments/`: archive of 295 entries ("245 apps built through 2026", "archived here on Sept 10"); calculators,
  games, early TaskIAP drafts (`taskiap2.html`, `taskiap-plan.html`, `ide.html`). Disallowed in robots.txt.
- `/sprout3/`: Sprout 3, the older runtime, its playground, guide, language comparisons, IDE, benchmarks and the games' build
  (`freeze.js`).
- `/sproutsql/`: SproutSQL, the current language (used by CORE's procedures and the single file).
- `/sproutlive/`: Sprout Live, an early live-coding page.
- `/ace/`: ACE, the Atomic Constraint Engine prototype; linked from Xtrůd's layers page.
- Sprout console games (frozen, each with an offline worker): basketball-legends, blade-beach, blended-zebra, brick-snap,
  comet-lance, crate-cove, fathom, fizz-jar, headstrong, lantern-keep, lily-and-chester, orbit-garden, sprig, starlane,
  tide-machine.
- Other games and toys: acre (Agriculture Tycoon), backrooms, backseat, bedroom, blendlab, blueberries, cookietycoon,
  decawordle, french (Baguette-Tube), fuzzbleed, hoops, kestrel (Nuclear Construction Tycoon), labyrinth, lucky,
  mathamagician, mercenary (Mercenary Keep, 900 files), octet, openra (OpenRA maps, 65 files), overrun, palm-city-8,
  science, scope-creep, silvereye (SilverEye, Pocket64), squirm, still, whowouldwin, zebraremix.

All of these are reached from `/experiments/` or `/sprout3/`, not from the main site. None are tested by the suite except
that the source viewer lists them and the offline test checks they stay out of the file.

---

## 3. Top-level folder inventory

Last change is the last commit touching the folder. 30NOV2026 is a bulk date for most of the archive. Linked from means a
main-site page (home, about, listings, posts, help, CORE, Xtrůd, PULSE, source, whitepaper, Bootcamp, perf).

| Folder | What it is | Linked from | Last change | State |
|---|---|---|---|---|
| (root files) | index, about, download, 6d, map, all-*.html, feed.xml, journal-search.*, manifest, sw.js, robots.txt, CNAME, README.md (one line), CLAUDE.md, ns4-tmp.sp | nav | 03DEC2026 | alive; ns4-tmp.sp stray, README empty |
| assets | journal.css, posts.js, two hand fonts | nothing (blueberries uses one font) | 30NOV2026 | dead |
| capture | redirect to /pulse/ | nothing | 01DEC2026 | stub |
| category | field-notes listing (12 pages) + 5 stubs | all.html, every card | 01DEC2026 | alive, duplicate of all.html |
| docs | DECISIONS, ARCHITECTURE, EVENT-LOOP, SYNC, proposals, EXPERIMENTS-100, IMPROVEMENTS | source viewer, one post | 03DEC2026 | alive |
| engine | CORE engine: store, loop, time, FMC, geo, trust, SQLite vendor | CORE | 02DEC2026 | alive |
| experiments | experiments hub page and screenshots | nothing on the main site | 01DEC2026 | orphaned |
| 2026experiments | archive of 295 early apps | experiments hub only | 01DEC2026 | archive |
| help | the manual and 19 screenshots | home, about, CORE apps | 02DEC2026 | alive |
| icons | app and game icons (142) | every page | 01DEC2026 | alive |
| kit | three .xlsx templates | three posts | 30NOV2026 | alive, small |
| notes | 112 posts, 40 stubs, template, 153 share images | listings, home | 02DEC2026 | alive |
| offline | single-file runtime, packer, manifest, LAN relay | download page | 03DEC2026 | alive |
| parametricIDE | Xtrůd, the planning room, the test suite, perf.cjs | nav | 03DEC2026 | alive |
| perf | device performance tests | home footer icon | 03DEC2026 | alive, in edit |
| pmp-field-drill | Bootcamp (PMP practice) | nav | 01DEC2026 | alive; no copyright line |
| pulse | PULSE field app | home, about, CORE | 01DEC2026 | alive |
| source | source viewer | home footer, posts, help, CORE | 03DEC2026 | alive |
| sprout3 | Sprout 3 runtime, games build, Sprout blog | Xtrůd | 01DEC2026 | frozen (CLAUDE.md) |
| sproutsql | SproutSQL, the language | CORE procedures | 01DEC2026 | alive |
| sproutlive | Sprout Live | experiments hub | 30NOV2026 | stale |
| tag | 13 topics, 28 pages + 2 stubs | listings, posts | 01DEC2026 | alive |
| tools | offline/build.mjs, source/build.mjs, publish/vp.sh | none (build) | 02DEC2026 | alive; stray node_modules |
| whitepaper | the theory, desktop and phone editions | one post, source viewer | 01DEC2026 | alive, hard to find |
| workspace | CORE, including the lab | nav | 02DEC2026 | alive |
| xtrud | redirect to /parametricIDE/ | nothing | 30NOV2026 | stub |
| ace | ACE prototype | Xtrůd layers page | 30NOV2026 | stale |
| acre, backrooms, backseat, bedroom, blendlab, blueberries, cookietycoon, decawordle, french, fuzzbleed, hoops, kestrel, labyrinth, lucky, mathamagician, mercenary, octet, openra, overrun, palm-city-8, science, scope-creep, silvereye, squirm, still, whowouldwin, zebraremix | games and toys | experiments hub | 30NOV2026 | archive |
| basketball-legends, blade-beach, blended-zebra, brick-snap, comet-lance, crate-cove, fathom, fizz-jar, headstrong, lantern-keep, lily-and-chester, orbit-garden, sprig, starlane, tide-machine | frozen Sprout console games, each offline | experiments hub, /sprout3/ | 30NOV2026 | archive |

`.claude/` holds agent worktrees (ignored by git).

---

## 4. Closing list

### Stale names
- **Journal**: `journal-search.js`, `journal-search.json`, the brand line on map.html ("TaskIAP · Journal"), one feed item's
  category, the template's history. The section was renamed Field notes on 01DEC2026.
- **GIGA**: only `2026experiments/giga/` (a redirect to the whitepaper) and archive games. None on the main site.
- **Reports, Sticky notes**: old categories, now five redirect stubs; 28 post slugs still start with `sticky-` or
  `report-` behind redirects.
- **Planroom**: the planning room's icon file (`icons/planroom-180.png`) on the home page; the product is TaskIAP Interactive
  Planning.
- **parametricIDE**: the folder name behind Xtrůd in every link; `xtrud/` only redirects there.
- **Mind map / Topic map**: the same page has both names.

### Dead or orphaned pages
- `assets/` (journal.css, posts.js, fonts): used by nothing; the template's own history says the site no longer uses them.
- `capture/`, `xtrud/`, 7 category and tag stubs, 28 Moved and 12 Removed posts: redirects only.
- `experiments/index.html`: no main-site page links it.
- `ns4-tmp.sp` at the root: a stress model committed by accident.
- `tools/offline/node_modules`: esbuild, no longer imported.
- `map.html`: 10 posts behind.

### What the single file or the service workers get wrong
- The single file drops the post `test-the-envelope-before-the-finishes` (its name trips the test-file filter).
- The single file leaves out the manual, whitepaper, 6D BIM, source viewer, templates and /perf/, all linked from pages
  inside it; the download page doesn't list them as online-only.
- Four workers (whitepaper phone, zebraremix, 2026experiments zebra and wordcrush) delete every other cache on the origin,
  including the games' offline caches.
- The root `sw.js` kill switch is registered by nothing and keeps only `sprout8-` caches.
- The site pages have no offline cache of their own; Add to Home Screen gives an app that needs the network.

### Contradicting CLAUDE.md or docs/DECISIONS.md
- CLAUDE.md says vp.sh runs the full suite; vp.sh runs it only with `full` (default `quick`).
- DECISIONS.md has two decisions numbered 58 (the download, 02DEC2026; procedures apply, 03DEC2026). CLAUDE.md says
  renumber after merging.
- Decision 58 (procedures) lets an approved procedure apply changes; CLAUDE.md's standing rule still reads "People apply; AI
  and procedures propose".
- The post template says spell acronyms out at first use; CLAUDE.md says acronyms first, never spelled out, full term on
  hover. Posts and About spell them out; the hover glossary is not built.
- 11 posts use straight double quotes in prose (CLAUDE.md forbids them).
- The Sprout blog prints dates as "23 Nov 2026"; the 2026 archive says "Sept 10". CLAUDE.md requires DDMMMYYYY.
- Pages without the copyright line: both whitepaper editions, the Bootcamp, the experiments hubs.
- CLAUDE.md's Open threads still list the pinned post as in flight; it is published.
- CLAUDE.md asks for no AI model identifiers in commits; the publish queue's commits carry the session's required
  attribution trailer, which names a model. The owner should settle which rule wins.
- `sprout3/Sprout3-for-Claude-Code.md` and `Sprout3-for-Fable.md` carry assistant names in file names (the suite excludes
  them from the source-list check).
- About says the planning room is the only thing that reaches the network; the download page lists five more.
