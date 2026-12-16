# Round 39: Harbour Island, the headline (16DEC2026)

The owner (16DEC2026): a new portfolio, a multi-skyscraper island with a tunnel to the shore, very visually
impressive, with sewage, natural gas, solar, wind turbines, a marine terminal and a small airport with a helipad; "It
is the headline." Then: Bootcamp set on it and renamed, and nothing nuclear on the site (decisions 130, 131).

## The island's data
One builder, one file (`2/demo/data.js`, 337 lines added; every existing row, id and key list unchanged, checked
row by row against the previous file):

- The portfolio and its eight projects as the spec names them: ids, titles, budgets ($8.2 billion in all), dates
  2024 to 2031, a project manager each, Dana Whitfield the VP Development who owns it, a fictional client and three
  fictional contractors.
- 27 milestones; 58 WBS rows (a root per project, CWA, CWP and IWP under the tunnel and the towers); 69 activities
  with logic as `after` and `with` texts of ids (the activities' key list gained those two keys at its end), floats by
  a backward pass per project, the chain rafts, T4 structure, T4 fit-out to the portfolio's finish of 27JUN2031
  critical; 39 entries in the FMC range map (wind on the tube placing, turbine erection and curtain walls; rain on
  earthworks; cold on concrete).
- 22 components, one per model element, named exactly as the elements are, each on its activity, so the scene colours
  by what is built, going in and later.
- Records across the apps: 6 RFIs (one late, one with you), 5 submittals, 6 punch items, 3 change orders, 6 actions,
  2 meetings, 4 risks, 3 permits, 3 safety records, 3 issues, 4 commitments, 3 packages, lessons, assumptions,
  decisions, requirements, inventory and three pieces of fleet. 269 rows in all; the demonstration now holds three
  portfolios, nineteen projects and about 940 records.
- Checked in the browser: Schedule with the towers in view (14 activities, finish 27JUN2031), PATH with the portfolio
  in view (69 activities, P50 09SEP2031, P80 05DEC2031, 12 open items holding work) and the home with the portfolio
  in view (heading Harbour Island; RFIs 3 open, 1 late, 1 with you; the look-ahead lists the island's work).
- Known and kept: two activities start before the logic lets them (the gas main before the tube is placed, the
  runway before the airfield fill is done), so the engine pushes them 20 and 38 working days within their float, as
  a plan that lags its logic would; the engine's zero-day milestones make the computed finish the Friday before the
  Monday milestone, as elsewhere.

## The model
One builder, a new file `2/demo/harbour-island.js`: the island's site row (anchor 43.6080, -79.3560, a lot of 900 by
600 m) and 24 elements with model `harbour-island`: the reclaimed fill and seawall, five towers (T1 290 m, T2 240 m,
T3 195 m, T4 320 m, T5 150 m; podium, shaft, crown), the shore tunnel and its portal, the wastewater plant and
outfall, the gas main, the district energy centre, the solar field, six wind turbines, the ferry piers, breakwater and
marine terminal, the airfield fill, runway, air terminal and helipad, the harbour and the shoreline. The compound's 14
elements, its site row and laydown, which `site.sp` wrote as samples, are seeded too (deep-equal to what the page
works out), so a fresh visit no longer writes them as if a person had. Then `site.sp` draws only the site's own
model (`narrowed`): Riverside draws its 14, the island its 24; `site-of` finds a project's portfolio's site, so an
island project in view shows the island.

## The host
One builder, four jobs. The project in view on a first visit is the portfolio (`PROJECT = "harbour-island"`): home,
PATH, Schedule and Site all work with it. `site.js` fits the camera and the map to what is drawn (the elements' boxes
and the lot, leaving out anything over 1,500 m across), so the compound looks as it did and the island fits whole.
The demonstration data is versioned (`DEMO_VERSION = 2`): an older store with nothing of a person's reseeds; one with a
person's change keeps everything and shows a plain line, Start again under the apps. Start again clears and reseeds.
`demo.html` says four steps and step 1 promises what the home shows for the island (the finish as P50 to P80, the
open items holding work); Look over the project reads a portfolio's projects, so step 4 proposes closing rfi-hi-03.

## Bootcamp
One builder, then a fact check. Every question, hunt and scenario moved to the island; 375 questions, ids and order
unchanged, so saved progress keeps its numbering; the drawing builds the island in 39 stages. The trivia and safety
history the builder wrote from memory were checked against sources by two checkers: 46 facts, 4 corrected (Billy
Bishop is about 120 m off the waterfront; COR is not a licence, though some trades are licensed; inspectors issue
tickets as well as orders, twice). Published on its own ahead of the round (the owner wanted to see it).

## Nothing nuclear
Northshore 1 is a 1,000 MW pumped-storage station (its ids unchanged; the suite reads them): its milestones,
WBS, activities, assumption, lesson and risk say powerhouse, turbines and the Province's approval. The home page's
Bootcamp card and About say "a fictional island build in Lake Ontario". The pinned note counts three portfolios and
nineteen projects and names the island; the timesheet note's aside about sites that restrict phones no longer names
nuclear ones. The owner, asked about the hidden pages that still held it: "Take them down." Taken down (files deleted): the
whitepaper, ACE and ACT, the Nuclear Construction Tycoon game, Scope Creep, the jtm nuclear demos (its video,
audio and 3D demos stay), the quality and Project IQ trivia, the note on matching paperwork to risk, Xtrůd's
Northshore model and the three suite checks that read it, Sprout 3's reactor site example and the two bundles that
carried it, 62 files in all. The pages that linked to them lost the links (the experiments page, the 2026 archive,
Sprout 3's pages, Xtrůd's layers page, the mind map); the three notes that only linked to the paperwork note or
named a reactor once keep their pages without the words. 1.0's demonstration data and help say what 2.0's do.
Sprout 3's game tests: 321 passed. Left: games that joke about the word, dictionaries, a maths library, the
engineering docs in `docs/` and `parametricIDE/*.md`; git history keeps every removed file.

## The front page and the saved line
The owner, shown the dashboard: taskiap.com should open on it ("TaskIAP is TaskIAP"). And, on a phone, the line under
every app listing `compound-pad added; compound-cribs added…`: "This shit at bottom of page is dumb." Both in
decision 132.

## The suite
Every browser context the older checks make starts with Riverside Tower's site offices picked, as a person who picked
it would be; the new checks start as a visitor does (`island: true`) and read the headline.
The headline check reads the project picker as `.top #project`. The saved line's checks read "Saved at HH:MM" and
"Undone at HH:MM" with Undo, no list (decision 132). The front page's checks read the new truth: / goes to the project
home, the menu's Beside the apps group holds its five links, the shared-link tags are kept; the offline copy opens on
the project home. Sprout's own suite (`node 2/sprout/tests.js`): the three checks this round moved pin Riverside or
count the new data; 9 fail at the branch tip as before (8 apps with no SHOWS entry, one fixture), left as they are.

## After the round
- The home's first turn with the portfolio in view: 1,750 ms (an earlier fresh run 1,490 ms); idle after 3.6 s, filled after 10.2 s at 1280x800; the wall at 1920x1080, first turn 1,355 ms. Measured while a publish ran on the same machine.

## Reflection
The island seeded its model rows, and that showed a fault that had been there since round 38: pages that write their
samples on a later event counted as the person's change, and the line under every app listed them. The owner saw it
on a phone. Builders ran three and four at a time with their files kept apart; the one collision was the full suite
timing a keystroke at 3.00 ms while another builder ran tests, so publishes wait for a quiet machine.
