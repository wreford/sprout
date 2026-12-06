# Working notes for the assistant (read first, every session)

TaskIAP (taskiap.com): construction project software and a field-notes site, built by its owner with an AI assistant.
These notes are what a new session needs before touching anything. Keep them short and true; fix them when they drift.

## The aim (the owner, 04DEC2026)
Ten people, with some help from language models, able to run a giga project. So: very manageable data, calculations on
an enormous scale, and everything easy for language models and people to reason about.
FMC is the core of it, because a project needs to know when to do what and how much money to spend on it.

## Read before deciding anything
- `docs/README.md`: the index of every doc and its status (current, proposal, superseded, historical).
- `whitepaper/index.html`: the construction theory (the whitepaper). Ask the owner before reversing anything it
  settles.
- `docs/DECISIONS.md`: every architecture decision with alternatives and why. Add one for every new
  decision, before "## Next candidates", next free number (agents working in parallel: renumber after merging).
- In `docs/`: `ARCHITECTURE.md` (the rings and where things stand), `EVENT-LOOP.md` (agreed rules), `SYNC.md` (the future server).
- Sprout: the language is `sproutsql/` (Sprout with SQLite as its truth; the owner's decision: Sprout is always
  SproutSQL). `sprout3/` is the old runtime the games and experiments still use. In `sprout3/spec.md`, Part 1 is Sprout 3
  and the numbered decisions follow; the Sprout 2.0 part at the end is history. Check a language rule in the code
  before explaining it (no dot, no `:=`, cells are immutable, `with` makes a changed copy; section 13 lists what isn't
  built, including the event loop outside the game layer).

## The architecture in one breath
One consistent hybrid runtime: SQLite is the source of truth for everything (records, Sprout source, derived results,
the change log; append-only versions), WebAssembly SIMD for dense work, WebGPU (assumed present) for parallel work,
JavaScript as thin glue, moving slowly to WebAssembly. Rings: CORE engine (`engine/`: store, loop, TRACE, time, FMC,
geo/BIM) → outer ring (procedures, which apply once approved; the forecast and the assistant queue, which propose) → apps → CORE UI (`workspace/`).
Xtrůd (`parametricIDE/`) authors models and publishes derived rows; PULSE (`pulse/`) captures in the field. One stored
coordinate per site (the model's anchor); everything spatial is derived by the engine. Triggers may only keep derived
tables in step, enforce append-only, and enqueue events: never logic.

## Standing rules (from the owner)
- AI proposes; people apply: by hand, through procedures they approved, or through AI they delegated to (a scoped,
  recorded grant; decision 59). Nothing writes records except through the loop, and TRACE names the person behind each change.
- Engines talk only through records. One of everything (one store, loop, calendar, critical path, Monte Carlo).
- Fewer lines, not cleverer ones. KISS. Talk through big changes before building ("talk before going balls to the
  wall"); work in the background and keep chatting.
- Canadian spelling (math, never maths); Ontario terminology; dates DDMMMYYYY, times DDMMMYYYY HH:MM (24-hour); ids are lowercase words.
- Acronyms first (RFI, CWP, BIM…), the full term on hover from one glossary; don't spell them out in text.
- No green for a summary; green only for a satisfied constraint. Never rank people.
- Every workspace app carries the demonstration disclaimer. Copyright line: "© 2026 TaskIAP. Released under the MIT licence."
- No AI model identifiers in code, comments or commits (family names only in a post when the owner asks).
- The owner's email and personal details stay private. No real client project data in this public repo.
- No copyleft: dependencies and anything ported in are MIT, Apache 2.0, BSD or public domain only (never GPL, LGPL, AGPL
  or MPL, so not web-ifc, IfcOpenShell, OpenSCAD or Blender code). Learn from them and exchange files with them; keep
  attribution for what's ported.
- Field notes: first person, plain, not cringey; no word "ACE"; no straight double quotes or exclamation marks in prose;
  no buzzwords; humour at most once a paragraph, never at people, trades or clients. One pinned post sits on top.

## Publishing (taskiap.com is main, on GitHub Pages)
- Work happens on the session's working branch; main is published only through the merge queue: `tools/publish/vp.sh`
  (copy it to the session's scratchpad and set the variables at its top). Under one lock it takes the branch as it is
  now, merges your commit, rebuilds generated files (`offline/`, `source/files.json`), runs the full suite on a clean
  copy, records perf history, and pushes to the branch and main. Never push to the branch outside it.
- Pinned post: a `<section class="pinned">` block (a div card, not an `<article>`) above the series on page 1 of
  all.html and category/field-notes.html, and above the latest list on index.html; outside the series, so new posts go
  beneath it and pagination is unchanged; the All and Field notes counts include it (how to unpin: comment in all.html).
- Don't overwrite a running bash script in place (bash reads as it goes): write a new file and `mv` it.
- Tests: serve the repo (`python3 -m http.server <port>`), then in `parametricIDE/`:
  `PIDE_URL=http://localhost:<port>/parametricIDE/ NODE_PATH=/opt/node22/lib/node_modules node test.cjs`
  (prints "all passed"). Wait for results with loops, never fixed sleeps; read collapsed text with textContent.

## Gotchas learned the hard way
- The host serves `.mjs` as `application/octet-stream`, which browsers won't run as a module: browser code uses `.js`.
- SQLite in the browser is the official wasm build with the opfs-sahpool VFS in a worker; `preserveOnInitFailure: true`
  (its default deletes the database on a failed start). Safari private windows have no OPFS: the fallback is SQLite in
  memory with an IndexedDB snapshot and a plain banner (no persistence or tab coordination).
- A browser with records saved by an older version keeps them over newer demo data (versioned demo data is pending).
- Chromium here only has software WebGPU; iPhone Safari is only emulated: say so when reporting numbers.

## Open threads (update as they land)
- Agents in flight on 01DEC2026: full-text search (FTS5), SQLite-in-memory fallback, minutes completion and the Sprout
  command line (type-provider vocabulary, aliases), PULSE GIS/BIM first step, the hard-hat worker as Walk's figure, ten
  lab experiments (and their post), the architecture diagram and Sprout card in the source viewer, the pinned post.
- Next: the event loop built in Sprout (EVENT-LOOP.md); one Sprout folder (`sproutsql/` becomes it, `sprout3/` frozen);
  models' source moved into SQLite (decision 47); one critical path and one Monte Carlo; GIS fixes (NAD83(CSRS) UTM/MTM,
  IFC map units, clock-time sun); a glossary with hover; versioned demo data; a site-wide audit (stale names, dead
  code, docs against code, phone pass, flaky tests, line count).
