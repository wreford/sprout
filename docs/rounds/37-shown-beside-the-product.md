# Round 37: Bootcamp, the best half of the field notes and the lab, shown beside the product (16DEC2026)

The owner (16DEC2026), going live soon: make sure the site runs on Edge; bring Bootcamp back to the home page (and make
it look good on a desktop); add the best half of the field notes back and show what journal-driven development means;
bring the lab back and redo the ten best experiments; finish up. Decision 126 (what is shown) and 127 (the lab's ten).

## The home page
Its hero and four tiles stay. Under them: Field notes (one paragraph on journal-driven development, the three newest
shown notes as cards, written by `tools/home/build.mjs` from `notes/shown.json`), The lab (three experiments) and
Bootcamp (one card and a button). The nav on every visible page: Apps · Lab · Notes · Bootcamp · About. The About
page says what is here now (the apps, Sprout, the lab, the notes, Bootcamp), not 1.0's names.

## The notes: how the half was chosen
Every one of the 121 posts was read whole and scored 1 to 10 by a reader (four readers, a quarter each) against the
owner's rules for the notes and three more questions: construction insight a site team would use; the method (a claim
plain enough to check, a note that leads to a decision or a feature, a worked example on the demonstration); standing
alone today. Flags: cringe, buzzwords, exclamation, dated, thin, plug, ranks-people, not-first-person; and a count of
links into 1.0's hidden pages. A judge then chose 60: the best by score, then among near-equals no flags, fewer links to
hidden pages, and a spread over topics and over JUN2025 to DEC2026. The top three: closeout takes a third, Full Monte
Carlo, the cost of not acting; the pinned post (journal-driven development) is in. Left out on purpose: the tours of 1.0
as it stood (the hundred experiments, what 1.0 got right and wrong, the ideas under TaskIAP), the language posts, the
one-paragraph tips, and anything flagged cringe or exclamation. The scores and reasons: the session's scratchpad
(`journal/result.json`); the list that matters is `notes/shown.json`.

`tools/notes/build.mjs` writes, from that list: every post's bar (BETA, the new nav) and footer; noindex on the posts
left out, none on the shown; the shown posts' previous and next and related among the shown only; the listing pages
(all, the categories, the topics), the feed and the search index. The posts left out stay at their addresses.

## Bootcamp
Bootcamp (`pmp-field-drill/`) loses its noindex and gets a layout for a wide screen: one media query (900 px wide and
600 px tall or more) at the end of its style block, nothing else changed, so a phone shows exactly what it showed (the
phone screenshots before and after are byte for byte the same). On a desktop the phone bezel goes: the page is a
full-height frame up to 1100 px wide; the plant strip grows with the window; a question is two panes (the question and
its answers on the left, the drawing plate, the photo, the chapter and the links on the right, the timer and the
controls at the bottom of that pane), and after an answer the plate and photo shrink to thumbnails and the feedback
fills the right pane as a panel, covering nothing; the home tab puts the site scene across the top, the headline and
the countdown on the left and Continue with the four modes on the right; Chapters, Aids and Progress run in columns.
Rough still: on a tall screen the right pane is part empty before an answer; at 1024 by 700 the feedback panel's text
shrinks and scrolls as it does on a phone. Its fonts are self-hosted now too, and the welcome says the progress stays
on this device, not this phone.

## The lab
Ten of 1.0's fifty experiments, chosen by reading each against the BETA's records (two plain, five useful, one odd,
two beautiful: decision 127), each built by one builder from a brief (what it reads, the figures a first reading
expected, the doubts) and checked the way the suites check it: the tests cell on both engines, the formatter and the
editor's blocks round trips, then the page built from its first view on the demonstration. Eight are Sprout pages in
`2/apps/` (60 to 120 lines each, read-only, each with a tests cell); two are plain pages in `2/lab/` (the constellation
of records, the thirty years of weather). The verdicts and the figures are on the lab page; the first reading's
figures were often off (the Act's clocks, the links' count, what is in view), and the builders reported the real ones
from the built pages. The suite's new check opens all ten: the slowest first turn is lessons ahead at 1.3 s. Nine
language and store problems met on the way are in `docs/SPROUT-PROBLEMS.md` (L1 to L9); none was fixed on the spot.

## Edge
An audit of the site as Edge runs it, read from the code (Edge is Chromium, so the layout, the storage and the
workers are Chrome's; what differs is its settings), then the fixes:
- Enhanced Security Mode turns WebAssembly off, and SQLite runs on it: every BETA page showed the loader's raw line
  ("WebAssembly is not defined", or Emscripten's abort). The store now says one plain sentence with the way out (the
  lock in the address bar, enhanced security off for this site, reload); the page as built stays under a banner saying
  nothing on it responds; the SQLite page shows the same sentence.
- Edge's text prediction took the Tab key in the code editors (Tab is completion there): `writingsuggestions="false"`
  on both textareas.
- The notes, the listing pages, About and the map loaded Barlow Condensed and Atkinson Hyperlegible from Google Fonts,
  which Edge's strict tracking prevention can block: 160 pages now use the self-hosted `/fonts/fonts.css` the home page
  already used (the same families and weights).
- A tab that lost the store's lock worked in memory with no word until 8 s after a save: the banner shows once at the
  first view in memory too, and its hover text says why in plain words.
- Printing a BETA page hid the top bar but not the side menu: the menu and the footer are hidden in print too.
- Edge for Android's install hint pointed at Chrome's menu; it has a line of its own.
- Left as found: SmartScreen may hold 1.0's 20 MB offline download behind a warning (a hidden page); on a machine where
  Edge runs WebAssembly interpreted, SQLite's 20 s start and the 5 s turn are the limits to watch. `tools/edge-check.mjs`
  opens the visible pages with Edge's user agent, then four with WebAssembly removed, and prints what each shows.

## After the round
- `node 2/sprout/tests.js`: the eight lab pages join every per-page check (tests cell on both engines, format, blocks); the publish's run covers them.
- The site suite, in the publish: the publish's full run on this commit passed before it went live (vp.sh pushes only on "all passed"); the run of 16DEC2026 02:05 on batch 1 merged with main: 472 checks, nothing slower than usual.

## Reflection
- A first reading of the data is a guess until a page runs over it: every builder found a figure the brief had wrong.
- Two builders at a time from one brief, each checking its page with the suite's own checks, was cheap and clean; the
  one thing they could not share was the list with the verdicts, so the verdicts came back as data and one hand wrote them.
- The account's five-hour limit stopped six builders once; what was built stayed on disk and the second run only built
  what was missing. Builds should always leave their files where a later run finds them.
