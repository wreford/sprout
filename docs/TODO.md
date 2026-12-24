# TaskIAP BETA: what's next, as a todo list

TaskIAP is one product, the BETA (the owner, 15DEC2026; decision 124). Everything older in the repo (1.0's workspace,
PULSE, Xtrůd, the games, the manual) stays hidden as reference only: never the yardstick, never fixed, and named in a
task only where the BETA still depends on it or a test needs it.

Written 12DEC2026 for any session (any model) to pick up. Each task is self-contained: one job, one push. Work top to
bottom within a phase; phases 1 and 2 before the rest. Tick a box in the same commit that finishes the task.

## Today, 19DEC2026: finish last week's asks (the owner: "Make a detailed plan to complete this today an do it!")
The open items of the 19DEC2026 audit of last week's 13 asks, plus the rest of the Lab queue. Biggest visible wins
first; each piece is one job, published the moment it passes its checks (the apps on a phone, design kit, and the
suite where Sprout pages change), with a one-line note to the owner as it goes live. Lab items go out in between.

Wave 0: the owner's three asks of 19DEC2026 15:27 UTC ("Procs is good but should look more like a real procedure.
Every page should have a light / dark mode switch. The render isn't good enough for main page. Maybe just a nice simple
animation that shows all records being the same and FMC driven schedule tied to Bim/gis")
- [x] PROCS reads as a controlled procedure: document control, numbered sections (purpose, scope, references, roles,
  prerequisites, steps with hold and witness points, records, revisions), a sign-off block; the live run marks it.
- [x] A light and dark switch on every page a visitor reaches (the apps have one; the Lab, the notes, Bootcamp and the
  plain pages get the same one, one key for the whole site, no flash on load).
- [x] The home as a dashboard of live tiles you move and resize (the owner, 19DEC2026: "The dashboard with 5 things
  was lame. The 1.0 dashboard that could be moved around like windows 8 was better"): today's figures and panels as
  tiles, Arrange to drag, resize, add and remove, the layout kept per person in the store; the animation (every record
  the same shape into one store, the FMC runs, the bars raising Harbour Island's pieces on its plan) as one tile; the
  full-screen render leaves the home. Done (decision 150).
- [ ] XTRUD, built fresh (the owner, 19DEC2026): edit the same Harbour Island model at every scale, from small
  parametric parts to moving whole buildings by their parameters, with schedule, cost and 4D following along;
  BIMForum LOD 100 to 500 for elements, CityGML LOD 0 to 4 for city and site. In the menu under See it. The old
  Xtrůd page stays hidden and nothing of it is reused. A short design to the owner first, then small pieces.
- [x] The model's look (the owner, 19DEC2026: "I way visuals should work. Simplified blueprint style works too", with
  a screenshot of a stylized construction game): in place of the photoreal target, a stylized look for 4D, SITE and the
  home's tile (flat-shaded low-poly forms, soft outlines, cel-like shading, crisp sun shadows, bright readable colours,
  the work's machines and pieces as the heroes), and a simplified blueprint look (clean lines on a blueprint ground)
  to switch to. One style option in the shared scene, nothing copied from any game. Done in the shared scene (decision
  151): 4D, Site's 4D, the Lab's FMC and ghosts. Not yet in the looks: Site's Model view, drawn by site.js's own renderer
  (a job of its own).

Wave 1: ship what is built
- [x] TODAY no longer stops at 5 s with many open RFIs (only the card on screen works out its actions; RFI's list is
  drawn only with no record open; "not worked out yet" instead of a false "Nothing needs you"). Built; check, publish.
- [x] Ghost towers in the Lab: each tower solid at the plan's level, rings at the P50 and P80 pace (the runs kept at
  publish hold P50 and P80 only). Built; one fix round left.
- [x] STKY³ is probability × severity × irreversibility (the owner, 19DEC2026).

Wave 2: what every visitor sees
- [ ] Record ids read as KIND-NNNN (RFI-0001) wherever a person reads one: chips, cards, lists, the 4D card, the Lab.
  Display only: stored ids, links and the log are unchanged; one shared word works out the number per kind.
- [ ] Action board in stages: To do, Doing, Waiting, Done; every action, not five; names, not slugs.
- [ ] 4D's piece card: names, not raw ids; 1 day, not 1 days.
- [ ] No paragraph intros left on shown pages; every date in a form uses the one date control.
- [ ] Shared views: timeline and map join the switcher; punch, change orders, minutes and submittals use the shared
  filters; the Type filter shows where a register has types; design packages list names.
- [x] Site on a phone: the grey box gone, first picture under 3 s (now about 10 s).
- [x] Field notes: the six shown notes stop linking to hidden ones; the war room note written (no line about the
  home's change: the owner, 20DEC2026). Nine old notes shown again, picked as the owner asked (20DEC2026): stky-cubed,
  programmable-procedures, one-spine, write-the-story-once, float-is-never-accurate, look-further-than-your-longest-
  lead-time, photograph-everything-before-its-covered, a-near-miss-is-a-free-lesson, channel-tunnel-met-in-the-middle.

Wave 3: the Lab, one about every 10 to 20 minutes between the others
- [x] PROCS, ROUNDS, How TaskIAP is built, Bid levelling, Who's away, Tomorrow's JSA, STKY³, The gate.
- [x] Soil plume, the first voxel simulator (the owner, 24DEC2026: "Add a lab. Voxel based simulators"; decision 152): a
  shared voxel base (2/lab/voxel.js) and a diesel spill under the laydown pad moving toward the seawall, with a wall or
  wells. Next on the same base: dewatering, noise, heat. Before publishing: the owner's yes to its design exception
  (the ground's colours in docs/design-exceptions.json), else drop it and record the baseline.
- [ ] Constructability review; napkin to model; camera to model; the time machine as its own item; reporting (the
  month drafted from the records); explore (ask the records a question); the proposals queue (AI proposes, a person
  applies); decision replay; noise from the island at the shore.

Wave 4: bigger; a three-line design to the owner first, then build
- [ ] The menu: CORE, SITE, PATH, TODAY, SCOPE, PACK, TRACE, PULSE, XTRUD, grouped Plan, See, Do, Record.
- [ ] The front page: Record Studio, before and after, 20-second hands-on cards, three intro versions.
- [ ] The P80 moves when an item is resolved: handover milestones in Harbour Island's logic so holds drive real
  dates (the older task above).
- [ ] What waiting costs on an RFI page: a rule for pricing a hold on work already under way.
- [ ] The monthly report finished, with PDF and PPT export.
- [ ] SITE: 2.5D blocks, file import (CSV, XLSX, P6), a saved Plan it room, civil tools, ask the assistant.
- [ ] 4D: real LOD, the look, posters made at publish.

Last
- [ ] Windsor, with programs and projects: an airport, built to code (the owner, 20DEC2026); waits on the move.
- [x] The menstrual-products lines are out of the demonstration (the owner, 20DEC2026: yes): the washroom procedure
  and its SOP, the interaction, the budget line; 1.0's copies are left as they are (frozen).

## Queued by the owner (17DEC2026), in this order
- [ ] The component library is Harbour Island's actual components (the owner, 18DEC2026: "Component library should be
  the actual components with xtrud views etc"): grouped by area and work package, each with an Xtrůd view of its own
  solids (3D, plan, elevation), its sizes and quantities, IFC class, cost and in place, its activity and dates, and
  what holds it. The old office-compound kit leaves the library. After the boss plan's tour (18DEC2026).
- [ ] The FMC page in the main app (the owner, 18DEC2026: "“When Harbour Island finishes” is amazing. Use most of this
  in the main app where it fits"): PATH's forecast gets the runs drawn as they come in, the three P50 to P80 bars (the
  critical path alone, every path, with the risks), what moves the P80 one item at a time, and criticality on the
  model; the project home's finish tile opens it. After the boss plan's tour, with the component library.
- Everything on Harbour Island (the owner, 18DEC2026: "All shit needs to be based on the harbour project"): every app,
  page, lab experiment, mockup and sample reads Harbour Island's records. The two shown field notes that name other
  projects in passing get that mention changed or are unlisted (both changed in place, 18DEC2026).
- [x] The other projects go (the owner, 18DEC2026: "Remove all non HI stuff"; decision 148): one project and no
  portfolio in the seed, no project picker on top, Portfolio schedule the island's areas.
- [ ] Harbour Island the only project (one project in areas, ~600 activities, ~30 risks, AWP to week-sized IWPs). Go
  given 18DEC2026 with the defaults: one project made of areas; the engine additions below logged now, built after the
  data lands. The owner, 18DEC2026: yes, the heliport replaces the runway and the offshore turbines go (job 6).
- [ ] Engine additions for Harbour Island, one at a time after its data lands: date constraints (the tunnel opening and
  T1 occupancy critical in their own right); a second calendar (the in-water window and ice); weather beyond 800
  working days (in 2.0's own forecast, decision 138); risks ranked by the P80 days each adds.
- [ ] PATH and FMC as one (the design of 18DEC2026, sent to the owner): (a) one forecast record a project
  (`forecast-harbour-island`) written by one service in the tab that holds the store; every page reads it (today the home
  runs 500, the report 300 and PATH 10,000 runs of its own, so they disagree); the dice by record id, not position;
  weather added (decision 138). The network is quadratic (about 14 s at 600 activities): the owner's Allow, 18DEC2026,
  fix it in Sprout on its WebAssembly target, not plain JS (decision 139: speed faults are bugs; no major language
  change); report before and after timings at 600 activities and list each Sprout speed change and bug fix. (b) PATH's
  views: gantt, pull plan, timeline; schedule.html and portfolio.html forward to PATH; WBS shown as SCOPE. (c) the
  apps onto the record. Open for (c): is the report's As of today only, and does an item past its date stop work
  already under way?
- [ ] The front view (plan part 2): apps grouped Plan it / See it / Do it / Record it, on the design kit.
  The bar (the owner, 17DEC2026): "Main TaskIAP.com page needs to be simple and overwhelmingly cool". Three mockups
  first (the island live, the forecast live, one calm wall), shown to the owner before any rebuild.
  The visual bar (the owner, 18DEC2026): "Visuals should be gta5 level" (quality of light and detail only, nothing
  copied); with the speed bar below: a baked still for the first paint, the live 3D after. A 3D library (three.js, MIT)
  in the product is a decision to talk through with the owner first.
  The phone's first view is part of it (the owner, 18DEC2026, on his iPhone: "This is a bad first impression. It doesn't
  have anything obvious to say wha it does. Arrange on mobile? Wastes of space. Need a sexy and precise first
  impression"): one precise line of what TaskIAP is and does, then the hero; no Arrange on phones; nothing before
  something grabs you. And "maybe we actually start with a render instead of a shittier version": the first paint is a
  full-quality render at the device's resolution and orientation; the live 3D wherever the device can run it, a lighter
  mode only by capability, never by screen size. Before and after pictures on a phone-sized screen.
- [ ] A cringe check of the whole public site (the owner's yes, 18DEC2026): every visible page and card, for wording that
  is cringe, AI-speak, awkward or unclear to a first-time visitor, and UI that looks broken or pointless. First: the undo
  bar showing before anything was done, "Nothing a day today", the wall of P50/P80 text before anything grabs you.
  A list of what changed, before and after pictures of the worst; the report opens with the result.
- [ ] Shared views and action tracking (decision 137; the owner, 18DEC2026: "Action tracking is very important. Think
  Trello but better"): one set of views any list of records switches between, built once in the host (cards, a sheet, a
  board, a timeline and a map where they fit), action tracking their first user, on the actions that meetings, Record
  Studio and Changes waiting already make; then RFIs, constraints, packages, review comments and the labs move onto them.
  Black-hat first; fold the near-copies (the RFI log, the register, TODAY's cards) into the shared ones. After the front view.
  Combine the obvious (the owner, 18DEC2026: "Yeah, just combine the obvious stuff. You got this."): no asking, a
  black-hat pass first. One approvals flow (Changes waiting, with the TRACE signatures); one action list (actions, RFIs,
  constraints, AI proposals); the lab's items on the shared views, not one-off pages; anything else as obvious. The
  limit (the owner's Allow, 18DEC2026): RFIs, actions and requirements share the list, the filter bar, the views and the
  record base; each keeps its own detail screen and fields (an RFI its question, answer, due date and cost of waiting;
  an action its owner and done-by; a requirement its source and how it is verified); no one flattened form.
  Filters (the owner, 18DEC2026: "We'd obviously need some filters."): one filter bar, built once in the shared views:
  type, owner, area or work package, status, due or late, waiting on whom; kept as views switch.
- [ ] The model with the schedule (4D) and the AWP chain, at the front view's visual bar (the owner, 18DEC2026: "The bim
  schedule integration and awp stuff needs to be sexy"): the island built as of any day from PATH's dates, CWA to CWP
  to IWP on the model with holds and constraints, never a plain list or table; render first, the same load rules.
  After PATH/FMC (b) and Harbour Island's areas and IWPs, on the front view's 3D scene (the 3D library decision first).
  Every piece of Harbour Island's model linked to its activities (the owner's Allow, 18DEC2026): check each piece, fix
  any unlinked. Then a lab item, the time machine: drag a date and the island builds itself week by week from those
  links; pieces at risk flicker, more with more FMC risk. A thin layer on the links.
- [ ] First impressions faster (the owner, 18DEC2026: "Improve performance on first impressions without sacrificing
  awesomeness"): measure taskiap.com's first load (cold and warm, desktop and a slow phone), fix what holds up the first
  paint and the first real numbers, keep the look; before and after numbers to the owner. The mockups are judged on it too.
- [ ] The monthly report opens already written (the owner, 17DEC2026: "Send it"): each section drafted from the records
  on open, each figure linked to its record. Plain rules in the browser, no AI call; each sentence says what the figure
  means; record names, never ids; the same figures as the project home from the same run (today the report says P50
  08SEP2031 and P80 03DEC2031 where the home says 09SEP2031 and 05DEC2031, and "-1 working days" against the home's 51
  late at P50); text a person edits is never overwritten; Issue and PDF unchanged. Small to medium.
- [ ] Labs (the owner, 17DEC2026: "Add more GIS and BIM stuff. Add more camera based stuff. Add more gps based stuff. Add
  more automation", in Labs, not the front view): the lab grouped as Forecast, Map and model, Camera, Location,
  Automation, Money. Map and model: the island on the map (GeoJSON, KML), 4D by floor bands, IFC4 and COBie (own code, no
  MPL), heliport clearance, sun and shadow. Camera (of the work, never to watch or identify people): stamped evidence photo, measure on a photo, QR on site (an
  Apache-licensed decoder where the browser has none), before it's covered. Location: where am I (area, IWP,
  constraints, crane swing), headcount by area (counts only: nobody tracked, decision 136), deliveries. Automation:
  rules that watch the records (with a dry run), procedures that run themselves, make the date. Every proposal waits in
  Changes waiting. Map and location after Harbour Island's areas exist.
- [ ] Labs, seven more (the owner, 18DEC2026: "Yes go nuts for the lab stuff. You don't need to ask just black hat
  yourself first"): no asking, but a black-hat pass on each design before it is built, and its findings fixed. All on
  Harbour Island, decision 136, and every proposal waits in Changes waiting for a person.
  1. Model hooks, each showing sample output without a key: submittal check (comments by spec clause; the reviewer picks
     the code and signs), schedule logic read (flags logic that doesn't fit the build method; the scheduler accepts or
     rejects each fix), delay narrative (a time impact story from TRACE, RFIs and dailies, every sentence linked to a
     record; a person edits and signs: this settles the TRACE narratives question), tomorrow's pre-task brief (per crew,
     from tomorrow's packages, weather, lessons, near misses; the foreman edits and signs on a phone), progress from
     photos (proposes percent complete; the field engineer confirms).
  2. Model from camera: 1 to 3 photos or a clip, depth in the browser (transformers.js, Apache 2.0; Depth Anything V2
     Small only, the one Apache-2.0 size), a point cloud lined up with the BIM (GPS and compass, 3 picks for scale, ICP),
     coloured by distance (three-mesh-bvh, MIT); elements seen built against PATH's done-by-today, mismatches first; a
     shipped sample capture. About 1.5 rounds.
  3. JSA and pre-job brief, on top of the brief hook: hazards by step rated before and after controls, controls in
     hierarchy order with owners, permits (hot work, confined space, height, excavation, lift) and isolations; a missing
     or expiring permit is a constraint that holds the package; crew sign-on by phone to TRACE, re-sign on change; near
     misses show next time that step is planned.
  4. Napkin to model: a photo of a sketch or redline squared up, shapes found, one dimension for scale; closed shapes
     become blocks at a floor count on the island, with quantities per floor, proposed packages, and RFIs or changes
     from redline clouds linked to their pen stroke; two samples (a pavilion by the heliport, a tower level with 3
     clouds); labels tapped and typed without a key. Waits on Harbour Island's areas and the 3D library decision.
  5. Design and constructability review (the owner's Allow, 18DEC2026): pins on the model or a sheet cut from it (sheet
     and 3D pins match; pins follow elements into the next revision), model checks with their working shown (crane
     reach against radius at height; laydown or work areas booked the same weeks; a haul route across another crew's
     zone or the gas main; an activity before its predecessor; a firm-to-firm interface, the tunnel portal to the first
     tube element, with no tolerance or one tighter than survey can check; each says what it can't see), status Open,
     Responded, Back-checked, Closed (only the raiser closes, in TRACE; a disagreement stays open until accepted or
     raised as a decision), an agreed comment needing an answer proposed as an RFI and a scope change as a change, an
     open comment at release a constraint that holds the package, P80 days at risk from the forecast, a boss view
     (open by package, releases held, reviewer turnaround ranked from records: decision 136). Demo: T4 podium, rev B
     60%, the owner's engineer, the GC's constructability lead, the tower crane sub, about 12 comments plus model
     flags. Seed tower cranes T1 to T5 and dated laydown on the fill; flags only from model numbers, tested against the
     geometry; no fake PDFs (sheets in plain 2D); duplicate pins get a proposed merge. About 1.5 rounds.
  6. Who's away (the owner's Allow, 18DEC2026): people enter only their own away dates, firm or pencilled, no reason
     field; contractors enter crew availability as a weekly headcount, no names; key roles and who can sign what (the
     JSA's permit list); weeks across, key roles down, PATH's critical work on top; cover gaps as one line each with a
     proposed dated delegation in the org chart (never a proposal to move anyone's time off); lower crew availability
     shrinks crews and the forecast shows the P80 move. Demo: both tunnel confined-space signers away the week of the
     tunnel's closure joint; Maya Chen away over the first ferry 05JUL2027 with no delegate; the concrete crew at 70%
     over the August long weekend on T2 structure. About 1.5 rounds.
  7. Bid levelling (the owner's Allow, 18DEC2026): which bid is cheapest once the gaps and the schedule count. Package
     commitment-hi-04 (gas main and energy centre, $170M, award 28MAY2027, the page as of 25MAY2027), three fictional
     bidders; levelling on owner quantities, plugs for missing lines, exclusions through Record Studio, each bidder's
     schedule as a forecast fork (P50 and P80 for the gas main in service 17DEC2027, the cost of a late day), a
     scorecard locked in TRACE before bids open with a sensitivity line, an award record; each debrief shows only its
     own scores. Checked against the Money group. About 2 rounds, a first cut in 1.
  Black-hat findings already (fix in each design): no model identifier may sit in code or commits, so the person names
  the model with their key in settings, kept in this browser only, and the page says what leaves the browser; the
  JSA demo can't use a cross-passage (the immersed tube has escape doors, not cross-passages): use a confined space that
  exists, such as an element's ballast tank or the plant's wet well; a Gaussian splat sample can't be captured of a
  made-up island, so drop it unless rendered from our own scene; model weights are self-hosted or fetched from their
  source only after the person asks, never on page load; line-finding is our own code or an Apache-2.0 library, loaded
  on the lab page only; photos used for progress are of the work: faces and plates are not kept; the review lab
  leads with what pins tied to the model and the schedule do, and names no other company's product on the page; Who's
  away says closure joint, not breakthrough (an immersed tube), keeps no totals or history, and deleting away records
  once past breaks append-only, so it needs its own decision first; bid levelling's gas main runs in its own trench
  beside the tube, never in the tunnel's gallery (the Harbour plan's fix: gas out of a road tunnel), scores companies'
  proposals, never people (key roles get a yes or no against the required experience), and counts the risk-adjusted
  total toward award only where the tender said so.
- [ ] The FMC visualizer leads the lab (the owner, 18DEC2026), reading the shared forecast record (after PATH/FMC job a and
  Harbour Island as one project): why the CPM date falls short (2/lab/5-uncertain.html's three P50 to P80 bars), a live
  finish histogram, the thirty weather years in the runs and which push the finish (the engine's weather covers only 800
  working days today: fix in the forecast service), a scenario as a fork (2/lab/4-fork.html) against the base, a tornado
  of what drives P80, criticality on the 3D model, 4D with a P80 ghost. The other nine experiments leave the lab
  (holdback, milestones ahead, rentals, people on site, lessons, learning curve, carbon, till receipt, constellation).
  No Sprout link or wording.
- [ ] Explore, a lab group (the owner, 18DEC2026; show the owner the Labs plan before building): Slice it (a pivot over any
  kind by area, trade, package, company, status, owner; owner as a row, a column or a filter: decision 136),
  Pressure grid (areas by week, 12 weeks, shaded by open constraints on work due), Why is this late (a milestone's
  upstream chain only, to the root item, from the forecast record), Keeping up (cumulative flow of RFIs, submittals,
  constraints by status), One filter every view (a tap filters every chart and list; one filter bar for all five). Each
  lab card: picture, the question, one number, status. Plain labels for executives, design kit, light and dark.
- [ ] Reporting, a lab group (the owner's "Lab - more reporting", 18DEC2026; show the Labs plan first): every item reads the
  report's own figures (a tap shows the source), the kit's chart chapter; people may be ranked (decision 136). In order:
  PDF (print stylesheet, cover, page numbers, an appendix of sources; no library), animations (history slider, the P50
  to P80 band, what moved; reduced motion jumps to the end), inline spreadsheets (a query-filled grid with a small
  formula set; typed cells are the writer's; record changes to Changes waiting; CSV and Excel through our own zip
  writer), PowerPoint (the same writer, native chart parts, narrative in speaker notes; ask before any library),
  dashboard builder (12-column wall, query, chart, colour rule per tile; one filter bar; from 1.0's control centre),
  videos (canvas charts recorded in the browser). Six items; the assistant is not one of them (below).
- Later (the owner, 18DEC2026): the Nuance Labs assistant is an avatar; it waits, outside the Reporting group's order.
- Later (the owner's Allow, 18DEC2026; after push and polish, only what fits): a black hat crew in the lab (ten critic
  roles, among them the crusty superintendent and a junior coordinator; each brings one idea, the others critique it;
  small models in parallel, a larger one for the final call; it proposes, people apply); a right-click menu everywhere
  (a long press on phones) in place of the browser's, Windows 95 style, with the usual actions recreated (copy and paste
  of pictures and the like) and the crew's actions in it; a PWA using every feature it can; sync, a server and peer to
  peer, eventually; a Walkdown lab item (on site, a phone's AR from GPS and orientation; at a desk, a VR walk of the
  island; WebXR in the browser); all PULSE data as dots on the model, with the same filters; helper packs for the
  browser's built-in AI (a starting prompt, the record types, Harbour Island's basics, each black hat's role) served as
  web pages fetched when needed, never in a download; a Sprout helper page for the IDE (syntax, the standard library,
  worked examples) built from the real Sprout docs and kept off the public site.

## From the owner's call (18DEC2026, relayed; decision 149), ahead of other new work
1. The war room (1.0's control centre) on the project home: Harbour Island only, finished-looking, tight, design kit.
   First piece live (19DEC2026): five figures across the top, the areas beside Action required. Next: the wall view
   with the strip; areas behind on the forecast, not just the stored dates.
2. 4D folded into SITE as its main model. First piece live (19DEC2026): Site opens on 4D (the one 4D page in a frame,
   without its head and notes), with Map and Both; the home's 4D link is the 60-second tour. Next: one page with no
   frame; Site's date drives the 4D's week; the home's small picture from 4D (one 3D, not two); the 4D posters remade
   without the turbines.
3. The FMC visualizer folded into PATH, the P80 beside the schedule.
4. SITE: Both fixed (19DEC2026: the plan beside the model). Next, more 2D and 2.5D GIS: a flat map beside the 3D,
   extruded footprints, terrain and height shading; the shared filter bar and record chips; fast on a phone.
5. The backronyms on the site where apps are named (glossary, menu hover).
6. CORE record types with a middle screen each (RFI thread, permit zone and clock, NCR defect, photo, disposition).
7. Lab: ROUNDS (walkdown planner), PROCS (procedures as words and runnable steps), an architecture diagram (no
   language, 1.0 or ACE names).
8. PULSE: condition-report screening (raised, screened, owned, closed), each report pinned to a model piece.
- 1.0 features with no equivalent yet, worth it first: cost of not acting, Friday reports, one calendar for every app,
  the command line (Ctrl K), the assistant, import data, the plan-it room, civil tools (earthworks, storm water), the
  action board.
- Much later, noted only: site simulation, geotechnical model, noise map, light pollution, decision replay,
  crews plan their own week, a regulator audit report, Monte Carlo ghost towers, a safety exposure map (a red flag only
  while no controls are in place).

## Black-hat pass on 4D (19DEC2026)
- Held up: no kept facts (the worker works it out), five what-ifs in a row (they add up, one answer), Next spammed,
  a phone turned mid-tour, dark mode, a hidden tab. Fixed: Escape closes the tour.
- Improve later: a five-item what-if bar is four lines on a phone; the page can scroll away from the bar after the tour
  button takes focus.

## From the owner's phone review (18DEC2026, relayed from his other chat), order agreed ("Yes", 18DEC2026)
1. One pass over the whole site. Done (18DEC2026): one project picker (the frame's), one date control (no slider; what
   changed is a small popup with a close button), the new-data note once per version, no 0 chips or 0 figures, no
   register intro paragraph, money short in change orders and PATH ($6.4K). Left: one date control (the header's; no "As built by" or "Changed since" blocks), no Project
   dropdown, no "new data" banner, no developer wording, short clickable record chips (RFI-01, PC-02) never slugs
   (charts too), money as $1.9M, regular weight (bold only for key labels), tight rows (10+ per phone screen), no
   paragraph intros, compact input grids, view first with Edit behind a button, no empty pages or "0" counts or dead
   pickers, one icon and one name treatment per app, logo, wordmark and BETA lined up. Style guide updated with every
   rule. A phone-width check (duplicates, clipped text, empty controls, developer wording) in the suite before publishing.
2. Menu: no duplicates (Schedule into PATH, Portfolio schedule, the daily report into PULSE), grouped by the owner's
   split (PATH, CORE, SCOPE, SITE, PULSE, Xtrůd), app picker the same with search and "All apps"; field calculators
   to the Lab; turbines out of every page.
3. Apps, one at a time: PULSE opens on a Slack-style chat (channels, threads, reactions, report cards; "+" opens the
   tile picker, with icons); photo markup (freehand, arrows, shapes, text, colours, undo; a layer over the kept
   original); the monthly report as a finished report, edited in place, PDF and PPTX export; one estimating tool in
   SCOPE (resource-loaded PATH beside unit rates, per package, with the variance; budget builder, estimating factors
   and standard items fold in); a visual org chart (boxes, lines, pan and zoom, vacancies dashed); toolbox talks filled
   from the work on 19APR2027; a small "what's changed since you last looked" popup.
4. 4D: a speed settings panel (wireframe, detail, shadows, water, how much loads); load what is in view first.
5. Bigger: Harbour Island moves to Windsor (Detroit River): a longer island, airport at one end to Transport Canada
   aerodrome rules, towers at the other, a people mover between, a city strip 2.5 km away; SITE and 4D become one model
   app once 4D is polished (SITE's backronym from the owner); Xtrůd edits the one model at every scale, with BIMForum
   LOD 100–500 per element and CityGML LOD 0–4 for site and city, and the renderer's detail follows them.
6. Speed, deeper (the owner: "we probably should never be using json"; custom WASM, SIMD and WebGPU are the secret
   sauce; don't break Sprout unless we have to): the forecast and holds worked out at publish, instanced and merged
   geometry, records as packed binary by area, CPM in WASM SIMD and Monte Carlo on WebGPU, compressed models cached on
   the phone, city impostors. Each architecture change is a decision talked through first.

## Improve later (noted as we go; the owner, 18DEC2026: "Excellence means iterating fast and keeping notes on what to improve later")
- 4D: the lakebed barely shows through the water. Clear the water near the island, or add a cut-away section.
- 4D: phone speed is measured only on an emulated phone with software graphics. It is also noisy under load: island at 8.4 s with the machine at load 5.8, 4.7 s when quieter. Measure on a real phone.
- 4D: the offline pictures (`tools/fourd/poster.cjs`: 4D's own and the home's hero) are made by hand. Make them in
  vp.sh when the model, the look or the seed changes, gated on a hash of those (the water and clouds move, so the bytes
  differ every run).
- The home's hero, to make it look better (19DEC2026): the city behind is plain boxes (give it varied heights, roofs
  and lit windows), the island's ground is one flat tan (paving, roads and laydown in their own colours), the far
  horizon is a hard band of haze, and the unbuilt towers' outlines still show faintly. A real phone's screen is taller
  than the test's: check the crop on one.
- Ground: the ferry channel's dredging (147,000 m³) is worked out but shown nowhere. Show it on Site and in SCOPE.
- Ground: Site's 3D view (Model, Both) still draws flat water over everything. Draw the lakebed there too.
- Ground: cut and fill counts each grid point as its whole square, so the edges are within about 10 m. Clip to the
  footprint when it matters.
- Tests: the full browser suite takes about 25 minutes, so several publishes went out on the covering parts only. Make
  the suite faster or split it.
- Tests: the Sprout suite has 9 known failures (eight lab apps with no entry in SHOWS, and home.sp in the effect check).
  Fix them.
- Tests: the planning-room check needs ntfy.sh allowed in the build environment.

- Schedule logic (found 18DEC2026 building the 4D what-if): only T4's finishing work is critical; everything else
  floats 170 to 1,031 working days (T2 structure 872, the tunnel 973), so no open item today moves the P80. A real
  programme ties each tower, the tunnel and the airfield to its own handover milestone with a contract date, structure
  to finishes; then an RFI holding T2 moves T2's handover, and the what-if shows it. After the removal lands (same files).
- 4D what-if: shows the P80 only; show the milestone the closed item moves too, once the logic above is in.
- The Lab's FMC, plan against P80: a held piece's pin reads true (fmc.js passes held: true; scene.js's pin() prints
  it). Pass a count, or have pin() draw no number when given true.

## Rules for whoever picks a task up (read CLAUDE.md first; these are the short form)
1. One task per job. Don't widen it. If it grows, stop and report.
2. Merge the branch before starting; push through `vp.sh <full commit id>`; never straight to the branch.
3. Don't change Sprout's rules. A language problem goes in `docs/SPROUT-PROBLEMS.md`, then carry on around it.
4. Nothing under `2/` loads `sproutsql/`, `sprout3/` or Xtrůd's language. Plain JS is fine.
5. The BETA owns its calculations (decision 105). The old code is reference, not the yardstick: don't import from
   `workspace/`, `pulse/` or `parametricIDE/`; judge a number on whether it's right.
6. Measure before and after anything about speed; say "headless Chromium, emulated phone" beside every number.
7. Test what you touched (`node 2/sprout/tests.js`, the site-suite check for your page). Add a check for what you built.
8. Report in a few lines: what works, what's rough, what you didn't verify. Never claim what you didn't see.
9. "Owner" marks a decision only the owner makes: prepare the choice in two or three lines and stop.

## Phase 1: trust (nothing mind-blowing survives a wrong number or a lost change)
- [ ] 1.1 **Tests after every direct push.** `pub.sh` skips testing when main already equals the branch. Make a
      `tools/publish/check.sh` that runs the full suite on main's commit and prints pass or the failures; run it after
      every push-before-tests. Done when: a deliberate failing commit on a scratch branch is reported as failing.
- [x] 1.2 **Changes waiting as store records.** Done 18DEC2026 (decision 137): Changes waiting and Procedures read only
      the store's proposals; nothing here reads the key an old workspace tab writes (`taskiap.ai.queue`), so an old tab
      left open can't save over a decision made here. The old queue is not moved: 1.0 is hidden and frozen.
- [ ] 1.3 **Undo on a Changes-waiting receipt** (the host's `undo-of` exists). Done when: a check applies, undoes, and
      the record and TRACE both show it.
- [x] 1.4 **Time: a supervisor is a role, not a typed name.** Decided by the owner, 12DEC2026 (decision 103): a
      position on the org chart (`positions` records, the Org chart app), or a `grants` record from it while in date;
      ring 3's `approvers` answers, and Time's approval checks it.
- [ ] 1.5 **Forecast finish: one definition.** Portfolio schedule works its own finish out; it must ask Schedule/PATH
      (ring 3's `schedule`) so the two never disagree. Done when: a test compares them for every demo project.
- [ ] 1.6 **Real-phone pass.** Owner opens five pages on an iPhone (home, RFIs, PULSE capture, Schedule drag, Bloom 3D)
      and lists what's wrong; each item becomes a task here. Nothing here has been seen on a real phone.

## Phase 2: one of everything (the copies made while the BETA was built)
- [x] 2.1 **2.0 off 1.0's code and store** (decision 105): each 2.0 page that still imports from `workspace/` or
      `pulse/` (calculators' `tools.js`, metrics' `data.js` and `apps.js`, the host's demo seed and app table, capture's
      glue) gets its own copy under `2/`, one task per page; then 2.0 opens its own store and 1.0 keeps its frozen one.
      Done when: nothing under `2/` imports from `workspace/`, `pulse/` or `parametricIDE/` except vendored libraries,
      and a test says so.
      Done 13DEC2026: the demo data, app table and procedures in `2/demo/`; the store in `2/host/store-worker.js` and
      `store.js` (OPFS pool `taskiap2`, lock and channels `taskiap2.store`); the look, icons, notes completion and map in
      `2/host/`; `2/sprout/tests.js` checks. `tools/registers/build.mjs` reads 2.0's own table, `2/demo/apps.js`, from 18DEC2026 (decision 138).
- [ ] 2.2 **Xtrůd publishes real element rows** (id, mesh or box, anchor offset, activity, cost) into the store, so
      Site stops carrying hand-worked boxes in `site.sp`. Done when: Site draws from `model-elements` written by
      Xtrůd's publish step and its own boxes are deleted.
- [ ] 2.3 **One project picker.** RFIs and the punch list still draw their own under the header's. Remove the app's
      own where the frame has one; update the tests that click it.

## Phase 3: speed people feel
- [ ] 3.1 **Cold load of home, PULSE and Schedule.** They fetch every app's `.sp` before the first live draw. Seed
      and open the app first; fetch the others after. Target: first live draw under 1.5 s cold on the emulated phone.
- [ ] 3.2 **Paging.** No app pages its records: at 1,000 RFIs a search times out, at 10,000 nothing draws
      (`docs/rounds/28-stress-test.md`). Add a shared view word that draws a window of a list; use it in RFIs, the
      registers, punch, submittals. Done when: the stress kit's 10,000-record case draws in under 1 s.
- [ ] 3.3 **TODAY is quadratic** in records (`today.sp` `acts-for`, `cards-of`). Make it linear. Done when: 1,000
      RFIs under 1 s. Partly 19DEC2026: only the card on screen has its actions found, an RFI's without drawing the
      RFI list (`calm-lists`); each card's cost of waiting is found by id; the sorts go by key; PATH's plan comes in a
      turn of its own once the cards are shown. TODAY's turns at 600 activities (Node, a quiet machine): the opening
      0.8 to 1.0 s with 200 more open RFIs, 1.2 to 1.4 s with 500, 1.7 to 2.1 s with 1,000; a Skip 0.3 to 0.7 s; PATH's
      plan 1.7 to 2.0, 2.7 to 2.9 and 3.9 to 5.0 s. A browser check at 200 (passed at load 11 to 15, 4 cores). Left:
      each RFI card still costs about 1 ms (needs, sort, why: S2); an RFI's actions open its record twice at the RFI
      app (0.5 s at 1,000); PATH's plan grows with the open items holding work, so at 1,000 its turn stops at 5 s under
      load and the cards go without what waiting costs (open-items, T3 in `SPROUT-PROBLEMS.md`; then wait-runs, a
      float-ends for every item in every run).
- [ ] 3.4 **PULSE's menu on every keystroke** takes seconds under load. Work the menu out once typing pauses.
- [ ] 3.5 **Queries as SQL** is built and off (decision 100). Run its speed test at 100, 10,000 and 100,000 records;
      turn it on only where it wins; report both.
- [ ] 3.6 **Numbers to WebAssembly as columns**, not records (Sprout is about 20× plain JS in WebAssembly, half of it
      conversion; `2/lab/bloom/bench.js`). A host API change: write the proposal in five lines for the owner first.
- [ ] 3.7 **Bloom in a worker**, then movement and sensing as WebGPU compute with the CPU path kept equal.

## Phase 4: the screens (make it feel like one finished product)
- [ ] 4.1 **Tables.** The lists are cards; add a table view word and make it the desk default for RFIs, registers,
      punch, submittals (cards stay on a phone).
- [ ] 4.2 **A pass per app**, one task per app, screenshots (phone and desk, light and dark), fixing what looks
      unfinished: home, TODAY, PULSE, Schedule, PATH, Site, RFIs, registers, WBS, Budget,
      Metrics, Time, Atlas. List what you fixed and what you left.
- [ ] 4.3 **Known rough edges**: unlabelled ball-in-court choices in `/rfi`;
      Schedule's P50/P80 strips lag a drag; wall notes get no successors; Site's labels overlap on a phone and the
      time bar covers the map; Bloom's long captions wrap; app names shown as raw ids in Procedures.
- [ ] 4.4 **Accessibility**: keyboard reach of every control, focus rings, contrast in both themes, colour-blind check
      of Bloom's gene colours, screen-reader names on icon buttons. One report, then fixes.
- [x] 4.0 **See it work** (the owner, 15DEC2026; decision 123): `2/demo.html`, four steps with the app live under each (the project, one
      store and one loop, FMC, AI proposes and people apply; the step on changing a page's source went with decision 129). The assistant's rules (`2/apps/assistant.js`) propose in 2.0,
      as records of the kind proposals; the site suite checks them. Left: more rules as the data gives cases; a real model (5.4).
- [ ] 4.6 **The host's patch by place** (round 38): the worker marks a kid `same : 1` by its place in the tree even when
      its parent's tag changed (a tile's link became an arranging row), and tab.js then draws it as nothing; the home
      sidesteps it with a class on the row's title. Fix it in the worker, then drop the class.
- [ ] 4.7 **Run view.sp's examples in the suite**: one indexed a field the view does not have and nothing caught it
      (round 38).
- [ ] 4.5 **The first minute.** A guided tour on the project home (three steps, skippable, shown once): what needs
      you, the schedule's forecast, the site in 3D. Owner approves the three steps first.

## Phase 5: the things only TaskIAP does (this is where "mind-blowing" lives)
- [ ] 5.1 **The cost of not acting, as one number.** For every open item holding work (RFI, submittal, permit):
      dollars per day from FMC, who holds the ball, growing live; on the home, TODAY and each record.
      Done 12DEC2026 (decision 106): one definition in ring 3 (`cost-of-waiting`), on the home, PATH, TODAY and the
      monthly report. Left: the figure on each record's own page, and growing live.
- [ ] 5.2 **FMC on every change.** Any change to an activity, risk or open item re-runs the forecast in the
      background and says what moved and why, in a sentence, on the home and in PULSE.
- [ ] 5.3 **A giga project to prove the aim.** A generated demonstration project of 100,000+ records (made-up; a
      seed script, not committed data) that the home, Schedule, PATH and Find stay usable on. Report where it breaks;
      each break becomes a phase-3 task.
- [ ] 5.4 **The assistant in PULSE, for real.** `?` questions answered by a model (the person's own key, or the
      browser's) over the records in view, every proposed change through Changes waiting. Test with a real key
      (owner supplies it through the app, never the repo).
- [ ] 5.5 **SCOPE** (decision 72): scope and breakdown as one thing with NoBS tags; filter and put out for tender.
      Owner approves a one-page plan first.
- [ ] 5.6 **QUOTE** (decision 74): quantities, unit rates, odds, time, escalation; a basis of estimate in sentences;
      P50 and P80 tied to the schedule. Owner approves a one-page plan first.
- [ ] 5.7 **4D you can scrub**: Site's date slider driven by Schedule's live dates, with the forecast's P50 and P80
      positions as ghosts.
- [ ] 5.8 **The home as the dashboard, second slice** (decision 128; the first slice landed in round 38): presets (the
      trailer's wall, the office, a trade's), tiles the assistant proposes, a chart for the apps without one. Owner
      agrees the presets first.

## Phase 6: Sprout (owner's rulings first; nothing here starts without them)
- [x] 6.1 Owner rules on the 11 items in `docs/SPROUT-PROBLEMS.md` and Bloom's `SPROUT-FRICTION.md`, in one sitting.
- [x] 6.2 Land the rulings as one batch with a test run showing what broke in TaskIAP; fix TaskIAP; then
- [x] 6.3 Tag `sprout-2.0-beta.0`, pin TaskIAP to it, write the one short rules file (CLAUDE.md's Sprout section).
      Done 13DEC2026 (the owner: "Fix Sprout."; decision 108, round 35): 18 of the 22 problems landed, `2/sprout/RULES.md`;
      6, 7, 14, 15 and the stream from a binding's name wait for the owner.
- [ ] 6.4 Resume the paused core jobs one at a time: hot reload; tree shaking (an error for a word left waiting landed in 6.2).
- [ ] 6.5 The beta checklist (`docs/SPROUT-BETA.md`), box by box.

## Phase 6b: the Sprout IDE (`2/ide/`, decision 111; the owner's rulings of 13DEC2026)
For Sprout, not TaskIAP: nothing here is TaskIAP-specific. Simple, polished, the BETA's vapourwave look.
- [x] I.1 Shell and look, live values as you type, the event slider, the palette (Mod-Shift-P) and go to anything (Mod-P).
- [ ] I.2 Amazing errors (the value at fault, why, a one-tap fix, a problems list) and completion from live values.
- [x] I.3 Library browser (rings, words, notes, examples, source, uses) and the architecture map. Every word of the
      rings, the views and the IDE's libraries (349), grouped by file and kind, searched (Enter opens the first), each
      example run in place, copied with the words it needs, source beside it (decision 121). Thirteen words can't be copied
      into a page yet (problem 26); `node 2/ide/check.mjs` checks the index; the suite opens and copies from it.
- [ ] I.4 VB6 drag-to-code; LLM hooks (explain, fix, tests, names), each a proposal people accept.
- [ ] I.5 Values as pictures (by kind; a gene can draw its own kind). Doppelgängers: any cell may have a twin that
      should agree (the other engine, a WebAssembly build, the last version, an LLM's rewrite, a pasted reference);
      both run on the same inputs, disagreement is loud with the first input where they split.
- [ ] I.6 Format on save, one layout; a `#no-format` note leaves a cell as written. Sticky values: pin a value to a
      corner, from the right-click menu only. Dead-code fog: off by default, and honest about certainty (fades only
      what is surely unreached; "maybe unused" says so). Cost per line (time and memory in the margin), a toggle.
      Undo as a tree. Contracts at the edges: a check the IDE is asked to run (e.g. `check durations all-positive`),
      not a new language rule; a broken one points to where the bad value was made. Sprout in the margin of anything:
      select a number or table on any page, a CSV or a paste, and write a Sprout line beside it.
- [x] I.7 Examples and libraries (the owner, 13DEC2026: "Add amazing examples and libraries."; decision 116): 13 examples
      in `2/ide/examples/` (Open an example, in the commands and Go to anything; each opens as a page not saved yet) and
      five IDE libraries in `2/ide/libraries/` (Text, Sequences, Statistics, Colour, Shapes), in the library browser,
      marked IDE, a word copied into the page with the words it uses. `node 2/ide/check.mjs` checks them all (test.cjs
      runs it). Waits on problem 23 (a page naming its libraries) to bring one in by name.
- [x] I.8 Puzzles and Send this page (the owner, 14DEC2026: "much more fun"; decision 118): twelve puzzles in
      `2/ide/puzzles/` (Puzzles, in the commands and Go to anything; each a page with a goal, a hint and a check the
      IDE runs after every run; which are done is kept on the device, nothing counted), and a link that holds a whole
      page (`2/ide/link.js`; 8,000 characters at most), copied or shared, opened as a page not saved. `node
      2/ide/check.mjs` checks every puzzle on both engines and in the IDE, the link there and back, and that a page
      from a link changes nothing kept.
- [x] I.10 Play (the owner, 14DEC2026; decision 117): numbers slide (one Undo a slide); a phone opens on the result,
      the code and the library a swipe away, Run at the foot, one key row while typing, side by side held sideways;
      the zones' lines drag at a desk; it opens on a running example (Change me, Remix, Surprise me) or the page a
      person had last; notes as prose and lines folded in the code; an uncertain value's range; less shown at once
      (the library, line numbers on a phone, the events row and standing lines wait until asked for or needed).
      Left for later: a value tapped or hovered opening whole in a small sheet (it is in the inspector, under the
      result, for the caret's cell); a step that changes a cell shown as the change (`cookies 6 → 5`: the host's check
      gives the whole value); a long note folded to its first line (the text area holds the whole note, and its
      colouring must be as tall); the speed on a real phone (measured here on an emulated one).
- [x] I.11 Tutorials (the owner, 14DEC2026: "better examples, maybe a tutorial that builds games"; decision 122): Tutorials in
      the commands and Go to anything; each step a whole page that builds on the one before, with a #notice and a #try, Next and
      Previous step in one quiet line at the foot, What changed on request (`2/ide/tutorials/`, `tutorial.js`). The first is Five
      Letters, a word game in eight steps. Later: a platformer (it needs what problems 29 and 31 name: keys and motion), and more
      games (a tutorial is a folder and a line in `index.json`).
- [ ] I.9 The host's check, run again on a page that hasn't changed, gives `page` its names as first made when a
      nameless step changed one (`jar eat` at a page's top: `checked page jar` is the jar before it; found by puzzle 5,
      whose check works round it). Replay those steps, or keep the changed value with the step.
- Later (owner): the library's examples as its tests; a shared live session, a person and an LLM first ("I'll bring
  my bear"). Not wanted: programs as gardens.

## Phase 7: later (owner's list; don't start unasked)
TaskIAP as its own project (atoms, a charter, its own schedule, the architecture in Xtrůd); the journals rewritten in
the owner's voice; sign-in and sync on a Canadian host (Postgres or SQLite: decide then); Sprout compiled to Lua;
Nuance AI avatar; our own IFC reader.
