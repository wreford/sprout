# Working notes for the assistant (read first, every session)

TaskIAP (taskiap.com): construction project software and a field-notes site, built by its owner with an AI assistant.
These notes are what a new session needs before touching anything. Keep them short and true; fix them when they drift.

A second coding assistant will be helping with TaskIAP. We’ll coordinate through the existing decision log and task list to avoid overlapping work.

## How to work with the owner (the owner, 11DEC2026)
Talking
- Answer the owner's message first, before starting or continuing any work; never make them wait on a build for a reply.
- Short replies: the answer first, in plain words, a few lines unless asked for more.
- One question at a time, and only when the answer changes what you do next.
- Talk through design changes before building them. Don't edit or rewrite anything not asked for.
- If the owner changes direction, stop the job it affects right away and say so.
Building
- Work in the background while chatting: two jobs at once, more where their files don't overlap (the owner, 11DEC2026).
- Each job is one small, single-purpose task. No large fan-outs of agents.
- One line when a job starts (what it is), one when it ends (what changed, what broke). No step-by-step narration.
- If a job grows beyond what was agreed, stop and ask before going further.
Tokens
- Read only the files a task needs; don't re-read what you already have.
- No speculative builds, extra features or unasked cleanup.
- Run the tests that cover what changed; the full suite only before publishing.
Sprout and TaskIAP
- Sprout is frozen (the owner, 17DEC2026: "Freeze sprout for now"): no rule changes and no new batches (bugs and
  speed faults are still fixed: decision 139). Language ideas go in `docs/SPROUT-IDEAS.md`, problems in `docs/SPROUT-PROBLEMS.md`.
- TaskIAP builds against the tag `sprout-2.0-beta.0` (13DEC2026): its rules are `2/sprout/RULES.md`, one page; read it before any task that writes Sprout.
- While working on TaskIAP, never change Sprout's rules: log each language problem in one list instead. A bug in Sprout
  or its library is fixed when found, with a test, and listed in the report; no major language changes (decision 139).
- Land language changes in batches, each with a test run showing exactly what broke in TaskIAP, then move the tag.
- `2/sprout/RULES.md` is the one short file of the current rules; it changes only with a batch. Language problems go in `docs/SPROUT-PROBLEMS.md`.
- No cryptic names in Sprout (the owner, 13DEC2026): whole words (`durations`, `predecessor`, `latest`), not `ds`, `q`,
  `m`, `x`. Rename as you go: fix the names in whatever Sprout a task touches; no sweeping rename.

## Naming and what is shown (the owner, 15DEC2026; decision 124)
- taskiap.com is to open on a short intro to what TaskIAP is, the dashboard one tap after (decision 140; until the front view job lands, it opens on the project home, decision 132). The product is TaskIAP, shown with a small BETA tag; never "2.0" in anything a visitor sees (the language is Sprout,
  called Sprout BETA in the docs where the older Sprouts need telling apart; decision 141). The pages under `2/` are the product. Shown beside it (the owner, 16DEC2026; decision
  126): Bootcamp at `/pmp-field-drill/`, the best half of the field notes (`notes/shown.json` lists them;
  `node tools/notes/build.mjs` writes their lists, feed and search index) and the lab's experiments. Everything else
  (1.0's workspace, PULSE, Xtrůd, the manual, the games, the editor and the IDE, the language pages, the other half of
  the notes) is hidden: noindex, no links, kept as inspiration (decisions 124, 129). The whitepaper, ACE and the pages
  about nuclear work are taken down (decision 131); git history keeps them. The Edit button on an
  app shows only with `?edit` or `taskiap.edit` in local storage.
- No walkthrough, and no Sprout, 1.0 or ACE on any visible page, link or note (the owner, 17DEC2026; decision 133).
- The old pages are hidden with no way in (decision 134): every noindex page loads `/hidden.js`, which sends a visitor to the
  project home; run `node tools/hide/build.mjs` after adding one. The suite's browsers set `window.taskiapKept` to open them.
- The owner's voice (16DEC2026; decision 129): bullet points and simple direct language on every visible page. Short
  sentences. What it is, what it does, where the data is. No flourish.
- Sprout's target design is `docs/SPROUT-DESIGN.md` (the owner's doc of 15DEC2026). Path A: its rules land on the
  current engine in batches, TaskIAP's pages as the test run of each; `tools/sprout/batch.mjs` rewrites pages where a
  new rule would stop them. Don't change a rule of the design while building: log problems in `docs/SPROUT-PROBLEMS.md`.

## The aim (the owner, 04DEC2026)
Ten people, with some help from language models, able to run a giga project. So: very manageable data, calculations on
an enormous scale, and everything easy for language models and people to reason about.
FMC is the core of it, because a project needs to know when to do what and how much money to spend on it.

## Read before deciding anything
- `docs/TODO.md`: what's next, as self-contained tasks in order. Pick from the top.
- `docs/README.md`: the index of every doc and its status (current, proposal, superseded, historical).
- The whitepaper (the early construction theory) is taken down (16DEC2026; decision 131); it is in git history. Ask the
  owner before leaning on it.
- `docs/DECISIONS.md`: every architecture decision with alternatives and why. Add one for every new
  decision, before "## Next candidates", next free number (agents working in parallel: renumber after merging).
- In `docs/`: `ARCHITECTURE.md` (the rings and where things stand), `EVENT-LOOP.md` (agreed rules), `SYNC.md` (the future server).
- Sprout: the language the BETA is written in is Sprout BETA, in `2/sprout/`, tagged `sprout-2.0-beta.0` (its rules on
  one page: `2/sprout/RULES.md`, read first; rulings in `docs/REVIEW-SPROUT-2.md`, the details in `2/sprout/NOTES.md`;
  strictly left to right, `:` binds and `:=` rebinds, `[x, y]` is `[x] .. [y]`, square brackets hold). `sproutsql/` and `sprout3/` are the older languages that 1.0, the games and experiments still
  use (no `:=` there; `with` makes a changed copy). Check a language rule in the code before explaining it.
- 2.0: apps are Sprout pages in `2/apps/` (one shell, `app.html?name=…`; the plain registers all run `register.sp`,
  generated from 2.0's own app table, `2/demo/apps.js`, by `tools/registers/build.mjs`), the host in `2/host/`, shared view words in `2/host/view.sp`.
  The BETA runs only Sprout BETA: nothing under `2/` loads the older Sprouts (a test checks), except the pages that time them.
  The lab's ten experiments (decision 127), Harbour Island in 4D (decision 143) and when it finishes (`fmc.html`, first) are listed in `2/lab/index.html`: eight
  are Sprout pages in `2/apps/` too (marked data-sprout there, so they are built, but not in the menu, the switcher or the home's tiles), four plain pages in `2/lab/`.
- 3D: one copy of three.js (MIT, r187: `parametricIDE/vendor/three.min.js`, its LICENSE beside it; the addons OrbitControls and Water in
  `engine/vendor/three/`); the older `sprout3/` (r170) and two `2026experiments/` (r160) keep their own. New 3D goes through
  `2/host/scene.js` (decision 143); `site.js`, `charts3d.js` and two lab pages still import three directly.

## The architecture in one breath
One consistent hybrid runtime: SQLite is the source of truth for everything (records, Sprout source, derived results,
the change log; append-only versions), WebAssembly SIMD for dense work, WebGPU for parallel work where the browser has it (the forecast runs on CPU workers today),
JavaScript as thin glue, moving slowly to WebAssembly. Rings: CORE engine (`engine/`: store, loop, TRACE, time, FMC,
geo/BIM) → outer ring (procedures, which apply once approved; the forecast and the assistant queue, which propose) → apps → CORE UI (`workspace/`).
Xtrůd (`parametricIDE/`) authors models and publishes derived rows; PULSE (`pulse/`) captures in the field. One stored
coordinate per site (the model's anchor); everything spatial is derived by the engine. Triggers may only keep derived
tables in step, enforce append-only, and enqueue events: never logic.

## Standing rules (from the owner)
- AI proposes; people apply: by hand, through procedures they approved, or through AI they delegated to (a scoped,
  recorded grant; decision 59). Nothing writes records except through the loop, and TRACE names the person behind each change.
- Engines talk only through records. One of everything (one store, loop, calendar, critical path, Monte Carlo).
- No 1.0 code in the product, only ideas from it (the owner, 18DEC2026; decision 138: the forecast is 2.0's own Monte Carlo).
- 1.0 is frozen and is not the reference (the owner, 12DEC2026; decision 105): 2.0 owns its calculations and its
  store's shape. No fixes, features or new tests for 1.0; never judge a 2.0 number by whether it matches 1.0.
- Everything runs on the records, and no duplicate components (the owner, 18DEC2026; decision 137): every app and lab
  reads and writes the same CORE records, never a copy; every screen uses the shared components and the shared views
  (cards, sheet, board, timeline, map) that any list of records switches between. A near-copy found is folded in.
- Fewer lines, not cleverer ones. KISS. Talk through big changes before building ("talk before going balls to the
  wall"); work in the background and keep chatting.
- Canadian spelling (math, never maths); Ontario terminology; dates DDMMMYYYY, times DDMMMYYYY HH:MM (24-hour); ids are lowercase words.
- Acronyms first (RFI, CWP, BIM…), the full term on hover from one glossary; don't spell them out in text.
- No green for a summary; green only for a satisfied constraint. People may be ranked by their work records, "Just not spy on them" (the owner, 18DEC2026; decision 136).
- 1.0 is frozen and keeps the demonstration disclaimer on every workspace app. 2.0 carries no demonstration disclaimer: its footers hold the copyright line only, on every page (the owner, 14DEC2026; decision 120). Copyright line: "© 2026 TaskIAP. Released under the MIT licence."
- No AI model identifiers in code, comments or commits (family names only in a post when the owner asks).
- The owner's email and personal details stay private. No real client project data in this public repo.
- Nothing nuclear on the site (the owner, 16DEC2026; decision 131): no reactors, regulators or licences in anything a
  visitor reaches; Bootcamp is the Construction
  Project Management Bootcamp, set on Harbour Island.
- No copyleft: dependencies and anything ported in are MIT, Apache 2.0, BSD or public domain only (never GPL, LGPL, AGPL
  or MPL, so not web-ifc, IfcOpenShell, OpenSCAD or Blender code). Learn from them and exchange files with them; keep
  attribution for what's ported.
- Field notes: first person, plain, not cringey; no word "ACE"; no straight double quotes or exclamation marks in prose;
  no buzzwords; humour at most once a paragraph, never at people, trades or clients. One pinned post sits on top.

## Publishing (taskiap.com is main: Porkbun hosts it, linked to the repo's main branch on GitHub)
- Work happens on the session's working branch. Two scripts in `tools/publish/` (copy to the scratchpad, set the
  variables at the top). First the Sprout suite by hand (`node 2/sprout/tests.js`), then `precheck.sh <commit>`: it
  merges the commit onto the branch in a copy of its own, rebuilds, runs the parts of test.cjs the merge touches and
  pushes nothing. Then `vp.sh <commit> full`: under a lock it merges the commit onto the branch, rebuilds the generated
  files (2.0's pages as built, the home, `offline/`, `source/files.json`), runs the whole of test.cjs, records perf
  history and pushes the branch and main. There is no pub.sh. Never push otherwise, except (the owner, 11DEC2026): when
  asked, push the branch to main before the tests (`vp.sh <commit> quick`), as long as a backup exists (git keeps the
  previous main; note its commit), and run the full suite after.
- Journals (the owner, 12DEC2026, then 16DEC2026): the best half of the field notes is shown again, the rest stays at
  its addresses with noindex and no links from visible pages; the 2.0 log and the 2.0 architecture journal stay hidden
  the same way, kept as context for a rewrite later.
- Pinned post: a `<section class="pinned">` block (a div card, not an `<article>`) above the series on page 1 of
  all.html and category/field-notes.html (index.html only sends visitors to the project home, decision 132); outside the series, so new posts go
  beneath it and pagination is unchanged; the All and Field notes counts include it (how to unpin: comment in all.html).
- Don't overwrite a running bash script in place (bash reads as it goes): write a new file and `mv` it.
- Tests: serve the repo (`python3 -m http.server <port>`), then in `parametricIDE/`:
  `PIDE_URL=http://localhost:<port>/parametricIDE/ NODE_PATH=/opt/node22/lib/node_modules node test.cjs`
  (prints "all passed"). Sprout BETA's own suite: `node 2/sprout/tests.js`. Wait for results with loops, never fixed
  sleeps; read collapsed text with textContent. The suite is slow under load: don't run many jobs while publishing.

## Gotchas learned the hard way
- The host serves `.mjs` as `application/octet-stream`, which browsers won't run as a module: browser code uses `.js`.
- SQLite in the browser is the official wasm build with the opfs-sahpool VFS in a worker; `preserveOnInitFailure: true`
  (its default deletes the database on a failed start). Safari private windows have no OPFS: the fallback is SQLite in
  memory with an IndexedDB snapshot and a plain banner (no persistence or tab coordination).
- The demonstration is Harbour Island, the one project, made of areas (`PROJECT` in `2/demo/demo.js`; decisions 130, 142, 148); today is 2027-04-19
  (`TODAY` in `2/demo/data.js`). The demo data is versioned: bump `DEMO_VERSION` in `2/demo/demo.js` whenever the seed
  changes; a browser seeded by an older version reseeds when its log holds nothing of the person's, else keeps its records
  and offers Start again.
- Chromium here only has software WebGPU; iPhone Safari is only emulated: say so when reporting numbers.
- Tabs share the store through a Web Lock; a tab opening asks the holder to let go (store-worker.js), else a busy tab
  leaves it on an empty copy in memory.
- 2.0's pages as built (`2/apps/<name>.html`, and the bodies of budget, metrics, atlas, calculators and library) are
  written by `tools/prerender/build.mjs` (vp.sh runs it): edit `app.html`, the scripts or the `.sp` pages, not them. So is
  `2/lab/4d-kept.js`, 4D's facts worked out at publish (`tools/fourd/kept.mjs`, decision 147): never commit it by hand.
- The 4D page opens on a picture of the island (`2/lab/4d-wide.webp`, `4d-tall.webp`) made by `tools/fourd/poster.cjs`:
  run it again when the island's model, its look or the seed changes.
- A 2.0 turn past 5 s is stopped; a page that opens many apps' pages in one turn (the project home) can hit it.

## Open threads (update as they land)
- Paused on 11DEC2026, each resumable from its worktree: an error for a word left waiting, pure words and queries as
  SQL, hot reload, tree shaking (they touch the core and the host, so one at a time).
- Later (owner): TaskIAP as its own project (atoms: requirements, assumptions, decisions, lessons; a less mutable
  charter; a schedule; the architecture in Xtrůd; waterfall and agile combined); Nuance AI avatar;
  a Canadian host with Postgres and OpenResty (Postgres or SQLite on the server: decide then), Sprout compiled to Lua for
  LuaJIT so one page checks a change on the phone and the server.
