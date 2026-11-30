# Improvements, numbered

The owner asked (30 November) for five hundred improvements, in rounds: the nuclear model, CAD, Sprout, the Sprout
library, documentation, the interface, and round again. Each line is one improvement, done and tested.

## Round 1
1. Nuclear: the reactor vessel risk has an owner, cause, effect and a mitigation (expediting, a second forge shop).
2. Nuclear: the primary weld risk has an owner, cause, effect and a mitigation (mock-up qualification, phased array).
3. Nuclear: the regulator hold risk has an owner, a cause and an effect, and is on watch.
4. CAD: Edit Feature reopens Shell, Draft, Thread and Rib in the PropertyManager.
5. Sprout: the calendar takes a working week of 5, 6 or 7 days (Saturdays, or round the clock).
6. Library: a copied rate is superseded only when its numbers change, not when the library's revision does.
7. Library: rev 2027.2 adds eight heavy industrial and nuclear rates (heavy rebar, mass concrete, liner plate,
   stainless and large-bore pipe, cable pulls, embeds, pipe supports).
8. Docs: the help lists activity, the four links, calendar, crew-rate, the risk register, approve-clash, viewpoint,
   anchor and the Inspector.
9. Docs: NOTES.md has the twenty unified features and where each lives.
10. UI: New in Xtrůd shows One engine and Inspect anything.
11. UI: the code menu has Inspect… (Ctrl+I).
12. UI: Clash Detective says "No clashes between N components" when clean, as before (the arm and gearbox checks read it).

## Round 2
13. Nuclear: Northshore 1 has a site calendar: Ontario's statutory holidays on weekdays, 2027 to 2030 (40 days).
14. Nuclear: three saved viewpoints with notes (the reactor building, the pipe rack, the whole site), in views.sp.
15. CAD: the Shell command opens any face: top, bottom, front, back, left, right, or none.
16. CAD: the Chamfer command picks edges along X and along Z as well.
17. Sprout: an activity of a fractional number of days says it is counted as whole days (a hint on its line).
18. Library: std-valves rev D adds a DN100 Class 600 ball valve; std-steel rev C adds a W310×60 beam.
19. Library: a copied part is superseded only when the part changed, not when its library took a new revision.
20. Docs: the help lists Ctrl+Shift+P (Print it).
21. UI: Escape closes the Inspector, Site, History or Library panel.

## Found by the clash test, while optimizing it
22. Nuclear: the rack's pipe runs lay across the rack (turned 90°) and ran through each other; they run along it now.
23. Nuclear: the cable trays likewise run along the rack.
24. Nuclear: valves on neighbouring lines (900 across, lines 618 apart at scale 4) are staggered by half a step.
25. Nuclear: the hall cladding hangs on the outside face of the columns instead of through them.
26. Nuclear: the eight intended clashes (basemat and condenser below grade, the steam generators and pressurizer through
    the operating floors) are approved in the model, each with why. Northshore 1: no clashes between 296 components.

## The interface, a hundred (the owner, 30 November: "100 ui improvements")
U1. The status bar gives volumes as people say them: mm³, cm³, or m³ for a building (a house was 440,783,091,274 mm³).
U2. A mass in one material shows for a part or a machine (under a cubic metre), or once a material is chosen in
    Inspect; a house was "about 1,321 t in aluminum".
U3. Frames a second show only while the picture moves (it is drawn on demand), and the readout turns red only for a
    rebuild over 3 s, not for the test browser's slow frames.
U4. Clicking the rebuild readout offers the performance dump.
U5. The feature bar in groups with dividers: make (New Part to Hole Wizard), change (fillet to thread), repeat
    (patterns, mirror), reference (connector).
U6. On a phone the feature bar fades at its right edge, so it reads as scrollable.
U7. The code menu in sections: File, Names, Files, History and libraries, Tools, Git, Text.
U8. The code menu shows its shortcuts (Ctrl+I, Ctrl+Z) at the right.
U9. A feature's sketch rows start shut in the tree: one row per feature, as SolidWorks shows it.
U10. A toast stays long enough to be read (by its length, 2.4 to 9 s).
U11. A tap or click puts a toast away.
U12. Keyboard focus is shown with a clear ring.
U13. Reduced motion (the system setting) turns transitions and animations off.
U14. The browser tab names the model, with ✕ while the code doesn't build.
U15. The model list in groups: the walkthrough, Demos, Examples, Start.
U16. The Gantt's summary shows in full on hover when it is cut short.
U17. Figures in the estimate, the Gantt, the status bar and the Inspector line up (tabular numbers).
U18. The Play button's badge is smaller and sits off its neighbour.
U19. The Inspector remembers the expressions asked: up and down go back through them.
U20. Escape in Go to a name clears it, takes the highlight off and gives the keys back to the view.
U21. The right-click menu works from the keyboard: arrows, Home, End, Enter, Escape.
U22. The clash list scrolls within its panel instead of running off it.
U23. While the geometry kernel loads, the view says so.
U24. On a phone the wordmark is smaller, leaving the model list more room.
U25. Disabled menu items look disabled.
U26. Bigger and Smaller text sit side by side in the code menu.
U27. Side panels stop above the animation timeline when it shows, so their last lines aren't hidden under it.
U28. On a phone the PropertyManager is a sheet along the bottom of the view, above the status bar, so the model and
     the face being built on stay in sight.
U29. On a phone its fields sit in two columns, label above field.
U30. A number field in the PropertyManager selects its value when it takes focus, to type over.
U31. Up and down step a number by 1, with Shift by 10, with Alt by 0.1; the model follows.
U32. The PropertyManager shows the line of Sprout it is writing, live: building teaches the language.
U33. When no price says where it comes from, the estimate says how to say it instead of a bar that is all "not said".
U34. A line of the estimate shows it can be clicked (it goes to its code).
U35. The Gantt's tools wrap on a narrow screen instead of running off it.
U36. A long row in the tree ends in an ellipsis and shows whole on hover.
U37. Double-click a component in the tree: the view zooms to it.
U38. Hovering a component's row in the tree lights it in the view.
U39. Clicking the error bar goes to the line that went wrong.
U40. The help has a box to find a word: rows that don't mention it are hidden.
U41. The help links to What's new, so the card can be seen again.
U42. On a phone the rebuild readout is cut with an ellipsis instead of crowding the status bar.
U43. The Inspector's "Now" lines (dates, float, cost) wrap instead of being cut short.
U44. The Inspector has a Copy button for the value it shows.
U45. On a phone the Gantt's names column is narrower, leaving the chart more room.
U46. "?" opens the help (F1 still does).
U47. Ctrl+K (⌘K) goes to "Go to a name", opening the tree on a phone.
U48. ">" in Go to a name finds a command: the panels, every PropertyManager command, Draw on a Face, Move Component,
     the clash test, the performance dump, help. Enter runs it.
U49. A chip on the view says when Draw on a Face or Move Component is on, and how to stop.
U50. The PropertyManager's pin keeps the command going: after OK, the same command starts again for the next one.
U51. The model opened last comes back when the page opens with none named.
U52. An empty model says how to begin (New Part, or a line to type).
U53. Revert is marked when the model has been changed from what was written, so it's clear there is something to revert.
U54. The tree's top line counts the components of an assembly.
U55. The browser tab's name drops a demo's bracketed instructions.
U56. The tree works from the keyboard: up and down move through the rows in sight, right opens a row, left shuts it
     or goes to its parent, Enter edits a feature (or zooms to a component).
U57. On a phone the tree gets out of the way once a row is picked, showing the model.
U58. Escape shuts the Gantt chart when nothing else is waiting for it.
U59. Clicking the status bar's left end selects the model's top in the tree (and opens the tree on a phone).
U60. The feature bar lights the command the PropertyManager is running.
U61. The part being built on is lit in the view while the PropertyManager is open.
U62. The help starts with links to its sections (words, keys).
U63. MMGS in the status bar says what it means (millimetre, gram, second).
U64. The editor's hint about numbers goes once a number has been used (it stays in the help).
U65. Moving components shows a grab hand, grabbing while dragging.
U66. On a phone the view doesn't pull to refresh or bounce the page when dragged.
U67. The tree shows keyboard focus on its selected row.
U68. Hovering a Gantt bar says what it is: dates, working days, total and free float, critical or not, its cost and
     its crew.
U69. On a phone or tablet the code starts at 16 px (unless a size was chosen), so tapping into it no longer zooms
     the whole page (iOS does that to any field under 16 px).
U70. Drawing on a face shows the size live in the chip (80 × 40 mm, or Ø), then says to set the depth.
U71. Moving a component shows how far it has gone, live, in the chip.
U72. The Site panel's Use my location fills in the latitude and longitude from the device, to anchor with one tap.
U73. The Site panel's Now sets today and the sun's time at this longitude right now.
U74. History says "just now", "5 min ago", "2 h ago" for recent saves, the date for older ones.
U75. On an iPhone the code clears the home indicator.
U76. Panels scroll with thin, quiet scrollbars.
U77. On a touch screen the panels' close and confirm buttons are a finger wide.
U78. Each line of the estimate shows its share of the total.
U79. Clicking the estimate's total copies it.
U80. Ctrl+S also keeps the version in History (Ctrl+Shift+S asks for a note), and says so.
U81. Hovering a clash in the list lights its two components in the view.
U82. The clash test says how many components it is checking while it runs.
U83. The PropertyManager's numbers show their units (mm, °).
U84. The PropertyManager says at once when the model won't build with the feature as set, and why.
U85. After OK, the new feature is selected in the tree.
U86. Escape in the Inspector's box closes the Inspector.
U87. The model list shows the model's full name on hover.
U88. The Gantt's 100k button dims and says why when the browser has no WebGPU.
U89. Icon buttons have names for screen readers (from their tooltips).
U90. The phone's More menu has Find a name or command.
U91. Each feature button says what the feature does on hover (as SolidWorks' tooltips do).
U92. The Assembly tab in groups: components, then mates.
U93. The library panel can be searched.
U94. Viewpoints have a camera in the tree.
U95. Clicking the status bar's middle goes to the selected thing's line in the code.
U96. The Sketch tab in groups: profile, shapes, lines, rules.
U97. Escape while dragging a box onto a face takes the half-drawn box out.
U98. Rebuild's tooltip says how long the last rebuild took.
U99. History's Save now says that Ctrl+S saves too.
U100. New in Xtrůd shows Find anything (Ctrl+K and >), opening the finder with the commands listed.

## Ten each, tiny to big (the owner, 30 November)

### Sprout (sprout3/words.js; 378 tests)
S1. `1234 round-to 50` is 1250: to the nearest step (a module, a bar spacing, a cent).
S2. `10 lerp [20, 0.25]` is 12.5: part of the way from one number to another.
S3. `median`: the middle value.
S4. `xs percentile 80`: the value 80% are at or below, between neighbours as spreadsheets do.
S5. `stdev`: the sample standard deviation.
S6. `running-total`: [1, 2, 3] gives [1, 3, 6], an S-curve from spend by week.
S7. `sum-by [l | l amount]`: the sum of what a cell gives for each.
S8. `values weighted-mean weights`.
S9. `table interpolate x`: a table of [x, y] rows read between its rows (held at the ends), for charts and code tables.
S10. `[x | x * x] solve [2, from : 0, to : 10]`: the x that gives the target (bisection), or false if it never crosses:
     "what size gives this?" in one word.

### Xtrůd features
X1. Measure gives metres as well past 10 m.
X2. Boss and Cut take a hexagon (across corners), for nuts and bolt heads.
X3. Hole Wizard makes a tapped hole: the tap drill and a modelled internal thread, ISO metric coarse pitch by size.
X4. Linear Pattern takes a second direction: a grid of holes in one feature.
X5. Fillet and Chamfer can take all edges.
X6. Mirror in the PropertyManager: the last feature or the whole body, across any of the three planes.
X7. Revolve in the PropertyManager: a ring or a disc from an inner radius, wall, height and angle; or cut in.
X8. Edit Feature reopens linear and circular patterns and mirrors with their settings.
X9. New Part can be turned as it is placed.
X10. Undo and Redo for everything the commands do (the PropertyManager, drawing and moving in the view, Duplicate,
     library parts, viewpoints, anchoring, approving clashes, split and join): Ctrl+Z and Ctrl+Shift+Z outside the
     code, and in the code menu. A cancelled command leaves no step.

### Estimating
E1. The estimate's CSV has each line's low, high, share of the total and source.
E2. Under the total: what it would be with every line at its low, and at its high (markups on top).
E3. The crew time in the estimate, in person-hours, beside the total.
E4. The model's own contingency against what the spread says it needs for an 80% chance, and how far short it is.
E5. The Inspector gives a part's installed cost: its copies × the cost of one.
E6. Month by month: with a schedule, each package's cost spread over its working days, monthly and running total.
E7. The Sprout export carries the crews' rates and the risk register (chance as it stands, owner, status, mitigation).
E8. Against the baseline, the three lines that moved most, and by how much.
E9. The CSV ends with the subtotal of each package (and what no package installs) when there is a schedule.
E10. What if: each risk and driver has a tick; untick one and the spread is worked again without it, P50 and P80 and
     how much the P80 moves (on the test model, the rain risk is worth $17,863 at P80).

### Scheduling
P1. The Gantt's summary gives the critical path's length in working days, end to end.
P2. A bar's hover gives calendar days beside working days.
P3. Near-critical work (float of 5 working days or less) is amber in the Gantt.
P4. Today: the plan on today's date, or its nearer end, with a word saying which.
P5. `milestone ["A", after : [roof]]`: a moment the plan reaches, its day worked out by CPM, drawn as a diamond.
P6. A crew's limit (`crew-rate [..., limit : 4]`): days it would be over are found and said in the plan.
P7. "3 weeks": a three-week look-ahead from the day shown, as a CSV with float, crew and what holds each.
P8. A milestone goes to Primavera P6 as a milestone (TT_FinMile), not as a one-day task.
P9. A schedule check in the plan panel, in the spirit of DCMA's fourteen points: open starts and ends, high float,
    long work, waits on links, links other than finish to start, and work late against its due day.
P10. Level the crews: activities that would overrun a crew's limit move to the first days it has room, as not-before
     on their lines, round after round until nothing moves (what follows moves with them by CPM); typed dates are
     reported, not moved. One Ctrl+Z puts it all back.

### The interface, ten more
U101. Undo and Redo in the code menu are greyed when there is nothing to undo, and say what they would undo.
U102. A command's toast ends "Ctrl+Z to undo".
U103. The help's keys are up to date: Ctrl+K, Ctrl+Z and Ctrl+Shift+Z, Ctrl+S, Ctrl+I, ?, Delete.
U104. The PropertyManager's title carries the feature's icon.
U105. The estimate's sections fold: click a heading.
U106. Right-click a row in the tree: Edit, Zoom to it, Duplicate, Inspect, Rename, Show it in the code, Take it out.
U107. Delete takes out the selected feature or component, with undo: a component with the lines that place or mate
      it (listed first); a feature something else uses is refused, naming what uses it.
U108. On a phone the Estimate panel takes the width of the screen.
U109. The palette matches loosely, best first: a name's start, then its words' first letters (hft finds
      hot-functional-test), then anywhere in it, then its letters in order.
U110. The palette (Ctrl+K): one box for everything, components, features, viewpoints, files, names and commands
      (> for commands only), arrows and Enter, over the page.

### The models
M1. The bike has two viewpoints with notes: the drive side (chain line and motor), over the bars.
M2. The pipe rack has two viewpoints: V-102 and its flanges (access from the walkway), and down the rack.
M3. The house has viewpoints from the street and the garden.
M4. The house has a place on Earth (an anchor), so the Site panel shows its map and its sun.
M5. The workbench has an M24 hex nut: a hexagon, a tap drill, a modelled internal thread (3 mm pitch), a chamfer.
M6. Northshore 1's fuel-load readiness carries the owner's due date, so CPM says if the plan misses it.
M7. Northshore 1 has three milestones the owner watches (dome on, hot tests done, fuel load), dated by CPM.
M8. Northshore 1's fuel-load milestone has its own due date.
M9. Northshore 1's register has an opportunity: prefabricated rebar cages, owned by the construction manager.
M10. A new demo, the warehouse: the whole of Xtrůd in one model. A steel frame priced off its geometry; activities
     dated by CPM and costed by crews' hours; crew limits it overruns on purpose, so Level the crews has work to do;
     milestones with due dates; a calendar; a driver; a risk register with a mitigation and its spend; allowances
     and markups; a place on Earth and two viewpoints. No clashes; $2.09M; level the crews and handover moves to
     15 July with every crew within its limit.

### Screens, one at a time
A bar under the toolbar picks what fills the window (also in Ctrl+K as "Screen: …", and remembered):
- **Workbench**: everything, as before. **Code**: the editor alone. **Model**: the viewport alone. **Schedule**: the Gantt filling the window.
- **Estimate**: totals with the P10 to P90 range; cost by part, by trade and by period; the tornado of what moves the total most; the lines as a table.
- **Monte Carlo**: 5,000 runs of time and cost drawn together. Tiles for the planned, P50 and P80 finish and cost, the share of runs on time, and the share within both P80s. Charts: finish histogram and S-curve, cost histogram and S-curve, the time-against-cost scatter with its P80 box, and which package finished last.
- **Risk**: expected cost, high and medium counts, and the spend on mitigation; the probability-and-impact grid showing where each risk was and where it stands after mitigation; what each is worth; the register as a table.
- **Crews**: who is on site week by week, stacked by crew; one chart per crew against its limit; a Level button; the loads as a table.
- **Clashes**: a Run button, the clashes listed with their depth, and a click on any row zooms the model to it.
Every chart has a title, axis labels and a table or values beside it, and each screen redraws when the model rebuilds.

### GIS and BIM
Two new screens, two new Sprout words, and four new exports, all from the same model.
- **`storey ["Level 2", 4200]`**: storeys in Sprout. Each component is on the storey its bottom sits on.
- **`site-boundary [[[lat, lon], …], setback : 6000]`**: the lot. It's turned into the model's own frame through the anchor.
- **Site screen (GIS)**:
  - Coordinates in degrees, minutes and seconds, and on the UTM grid (zone, easting, northing, EPSG code).
  - The model's extent; the lot's area in m² and ha; site coverage, counted as the union of the footprints.
  - A setback check for every footprint on the ground.
  - The plan drawn north up, with a north arrow and a scale bar; footprints inside the setback are shown in red.
  - The sun's height through the day at the solstices and the equinox, plus the chosen day.
  - Sunrise, sunset, hours of daylight and the noon sun, with the tallest point's shadow at 9:00, noon and 15:00.
  - The model's corners in latitude and longitude and in UTM.
- **BIM screen**:
  - Every component as a building element. Its IFC4 class and UniFormat II code come from its kind, or else its name; when nothing says what it is, it stays an honest proxy.
  - Its storey and its level of development: 100 a shape, 200 says what it is, 300 priced or specified, 350 placed in the work, 400 a library product.
  - Counts by class, code, storey and LOD.
  - The checks to clear before handover: unclassified elements, equipment with no tag, one tag on two parts, elements below the lowest storey, unscheduled, unpriced.
  - The full element table.
- **IFC4**:
  - The real triangles (IfcTriangulatedFaceSet), each element on its storey, with its tag, its UniFormat classification, and a Pset_Xtrud of what Xtrůd knows about it.
  - The site's latitude and longitude, true north, and an IfcMapConversion placing the model on its UTM grid.
  - Stable GlobalIds, so re-exports line up.
  - Passes the ifcopenshell schema validator with no issues.
- **COBie** Component and Type sheets; **GeoJSON** footprints with their properties and the lot; **KML** blocks for Google Earth.
- **Coordination issues** as BCF-style JSON: the open clashes and the checks to fix.

### QuickStart: a new project in four steps
**New** in the top bar (also in the model list as "New project…", in ⋯ on a phone, and in Ctrl+K) opens a wizard:
1. **What**: a steel-frame building, a multi-storey frame, a process area (pipe rack, tagged tanks and pumps, the header on the rack), a machined part, or a blank project with only its settings.
2. **Size**: the few numbers that matter for that template (bays, spans, storeys, tanks…), with what they come to as you type, for example "4,032 m² over 6 floors, 120 columns".
3. **Where and when**:
   - a Canadian city or your own latitude, longitude and turn;
   - the first day of work (the next Monday by default);
   - the currency;
   - the statutory holidays for that year and the next in the calendar (New Year's, Good Friday, Victoria Day, Canada Day, the Civic Holiday, Labour Day, Thanksgiving, Christmas and Boxing Day, moved off weekends).
4. **Include**: prices and an estimate, a schedule (activities with their fastest and slowest, linked into a critical path, each installing what it builds), risks with owners and a mitigation, storeys, and a lot with a setback. It shows the Sprout it will write before you create it.

Create writes one ordinary Sprout file and opens it as a project of its own, kept in this browser under **Your projects** in the model list. It's still there after a reload, and Revert goes back to the file as the wizard wrote it. Nothing is hidden: every choice is a named number or a line you can edit, and every template builds without a warning, so the Schedule, Estimate, Monte Carlo, Risk, Crews, Site and BIM screens have something to show straight away. "Remove this project from the list" in Ctrl+K takes one off.

### TaskIAP planning room: QuickStart feeds it, and it feeds back
**plan.html** is pull planning played like a party game: the schedule on the big screen, each trade on its own phone.
- **In:** QuickStart's last step has **Create and plan it together**. Any model with a schedule has **Plan together** on the Gantt and in Ctrl+K. The schedule travels as a packet in the room's link: activities, durations with their fastest and slowest, crews, links and lags, milestones and due dates, gates, and the working calendar with its holidays. taskiap.com links to the room, and it has a demo.
- **The critical path:** the room works on working days, as Xtrůd does, and gives the same dates. That's checked on the warehouse and the three QuickStart schedules: 37 activities and milestones, no difference.
- **Rounds:**
  - **Join:** a name and a trade.
  - **Pull:** latest first: days, what it waits for (loops refused), and what's in the way, by kind and who clears it.
  - **Plan:** red holds the finish, and fewer days means more people (the crew size follows).
  - **Promise:** a promise, or not yet and why.
  - **Results:** the finish against each due date, % promised, the constraint log as CSV, a summary, and awards (constraint hunter, critical-path hero, the realist, hand on heart, the connector).
  - Plus a 3-minute clock, reactions floating up the big screen from each lane, and the room kept through a refresh.
- **Phones:** on the same computer, through a BroadcastChannel (**Open a phone here** and the room code). From anywhere, over WebRTC with no server: the invite is a QR code on the big screen, made by a new QR encoder checked against OpenCV at versions 1 to 29. The reply is shown back to the screen's camera, or sent and pasted, and a new invite appears for the next phone.
- **Back:** **Send it back to Xtrůd** lists every change first: days, crew sizes, what each waits for, and the constraints and promises as comments above each activity. Then it writes them into the Sprout as one undo step.

### Fifty, from boring to genius
**Boring but needed**
1. Keys in the room: N next, B back, T clock, U undo, I invite, L local phone, / find, F full screen, D lights off, S chimes, A announcer, + − zoom, W network, R replay, ? the list.
2. Full screen for the TV.
3. Printable results: the side panel and buttons drop away.
4. Copy the phone link (for phones in this browser).
5. Phones buzz on a new round.
6. Change trade from the phone at any time.
7. Forget a room from the room list.
8. QuickStart remembers the last template.
9. Rename this project (Ctrl+K).
10. Duplicate this project: an example becomes yours to change.
11. Save the model's own .sp file.
12. Lights off: a dark board for a dark room.
13. Chimes: two notes for a new round, three low ones when the clock runs out.
14. Find a piece of work on the board.
15. A progress bar of who's ready.

**Useful**
16. The board by trade or by area.
17. Zoom.
18. A today line.
19. Click a card for its story: every change to it, by whom, and when.
20. Undo on the host.
21. Each trade's colour on its cards.
22. "Yours to clear" on the phone of whoever owns a constraint, cleared with one tap.
23. Due dates moved in the room.
24. Look-ahead: only the next six weeks (Last Planner).
25. Copy the room's changes as Sprout.
26. A printable join card: the QR code and the room code.
27. "Planning rooms for this model" in Ctrl+K reopens the newest.
28. A **solar farm** template: rows of tables on driven piles, tagged inverters, about 0.69 MW by default.
29. A **bridge** template: abutments, steel girders, a deck and barriers.
30. People on site week by week, stacked by trade, with every week over a crew's limit named.

**Clever to genius**
31. Constraints come back as real Sprout gates (`engineering-package`, `procurement-package`, `permit`, `access`, or `gate`), and the activity waits for them. Xtrůd's scheduler then gives the same dates the room did, checked in the tests.
32. Each constraint has a clear-by date ("before it starts", "a week late", "two weeks late"), and an open one holds the work until then, so the room feels it.
33. The chance of making each due date, from a Monte Carlo of the room's plan (each piece between its fastest and slowest), with the P50 and P80 finish in the results.
34. "Best place to buy a day": a star on the critical piece where one more person takes the most off the finish.
35. Overlaps: "start when it's half done" (½) on any link, worked as start-to-start with a lag, and written back as `starts-with`.
36. "You hold the finish": the phone of every trade on the critical path says so, and buzzes when the finish becomes theirs.
37. Confetti when the plan goes from late to on time.
38. The announcer reads each round aloud.
39. Live from the room: Xtrůd shows a pill with the room's changes as they happen, and can take them early.
40. Replay the session on the board, change by change.
41. The look-back round (Last Planner): planning the same model again starts with "Did you keep it?" for last time's promises, with the reasons when not.
42. Percent plan complete, session by session, as a chart.
43. Fog of war in the pull: work no one has touched yet is faded, so the board lights up as the room pulls it.
44. "Waiting on you": each phone lists the work of other trades that waits for theirs.
45. If the model changed while the room was open, Xtrůd says so before writing anything in.
46. What the days bought cost: the extra crew time at each crew's rate.
47. The network view: the plan as a diagram, critical links red, overlaps dashed.
48. Ask the room: a yes-or-no vote on every phone, tallied on the big screen.
49. Promises come back to the Gantt: ✓ kept, ✕ not promised.
50. When the room's changes are written in, Xtrůd shows the forecast before and after (P50 and P80) and keeps a log of every room's effect.

### Accountability
- **One owner for everything**: `owner : "site lead"` on any activity, package or milestone, beside the owners risks already had, and an owner on every action. The Accountability screen lists anything without one.
- **Authority**: `authority ["site lead", 250000, above : "project manager"]`. Each piece of work's cost and each mitigation's spend is set beside its owner's limit, and the chain of authority says who signs above it. When the planning room adds crew time beyond an owner's limit, Xtrůd names who has to sign before writing it in.
- **Stage gates on evidence**: Frame, Choose, Shape, Build and Hand over, each asking one question, with criteria the model answers for itself:
  - a place and a first estimate;
  - ranges on the money and an owner for every risk;
  - an owner for every piece of work, authority limits, due dates, and no failed checks;
  - planned together, promises kept, nothing overdue, crews within limits;
  - finished, checked and tagged.

  `decision ["Shape", "go", by : "sponsor", on : 2027-03-01, why : "…"]` puts each decision on the record (and **Record the decision** writes it). A decision taken by whoever owns most of the work is marked: a second pair of eyes is better.
- **Owns, does, asked, told**: for each piece of work, who answers for it (one person), who does it (the crew), who's asked (the owners of its risks) and who's told (the owners of the work that waits for it).
- **Actions**: `action-item ["…", owner : "…", due : 2027-04-23]`, each with one owner and a date. An overdue action holds the Build gate.
- **Promises kept, by person**, across planning sessions, from each look-back round.
- In the room, each card and phone shows its owner. The results list every piece of work not yet promised and who answers for it.
- QuickStart gives every new project owners, a chain of authority up to a sponsor, and a first action. The warehouse demo has the lot, and stands at Shape.

### Faster
- **The room's Monte Carlo is about 33× faster**: 729 ms → 22 ms for 400 runs of an 800-activity plan, and 10.5 → 1.3 ms for the warehouse. It's compiled once into typed arrays and worked in working-day numbers, with the same answers.
- **The working calendar is a lookup table**: "n working days on" and "working days between" no longer walk day by day, so one critical path over 800 activities takes 2.3 ms instead of 3.9.
- **Room traffic is about 6× smaller**: 141 kB → 24 kB per change for a big plan. The schedule goes to each phone once (and again only when a due date moves), and the dates go as compact arrays.
- **One redraw per frame** on the big screen and on each phone, however many changes arrive at once.
- **The 300 MW reactor model (109 kB) loads only when it's opened**, not with every model.
- **The CAD kernel's WebAssembly compiles while the page loads** (preload hints for the big modules too): the kernel is ready about a second sooner, and the first picture comes about 5 to 8% sooner in this test browser. The rest is the browser's own software rendering.

### TaskIAP's story
"If you wish to make an apple pie from scratch, you must first invent the universe" (Carl Sagan). The home page, About, and the planning room's landing page now say what happened: to plan a job better, I ended up building simplified parametric CAD, a P6-style scheduler, GIS and estimating, then a planning room to tie them together.

### TaskIAP to take away
**download.html** builds the main site as one zip, in the visitor's browser, from the live site: TaskIAP's pages, the journal and its search, the Bootcamp, Xtrůd and the planning room. It's about 3.4 MB. Unzip it, open START HERE.html, and it runs from the folder: no network, install or account, so it can be passed around where taskiap.com is blocked. The games and experiments stay online, and links to them go to taskiap.com.
- **Working from a file:**
  - Root links become relative, and folder links go to their index.html.
  - Xtrůd and the planning room run as bundles (browsers won't load modules from files), with the CAD kernel's WebAssembly inside.
  - A shim answers `fetch()` from packed data (the journal search) and fixes links that pages make as they run.
  - Very big schedules work their Monte Carlo on the page instead of in a worker.
  - Phones join a planning room through taskiap.com, since they can't reach a file on someone's computer.
- **Launchers** for when a browser policy won't run pages from files: Windows (PowerShell, nothing to install), macOS and Linux, each serving the folder on localhost.
- **Tests:** checked from `file://` (home, QuickStart, journal search, a note, the Bootcamp, the warehouse, the 300 MW reactor, the planning room with a phone and a QR invite), with no broken link in any of the 176 pages. The suite fails if the offline bundles are older than the code (`node tools/offline/build.mjs`), and checks what the zip carries.

### Owners, simplified
The accountability features are toned down to what's useful, in plain words.
- **Xtrůd:**
  - The screen is **Owners**: items without an owner, approval limits (who approves above each owner), actions, and five phase gates (Concept, Design, Planning, Construction, Closeout), each with short checks and a recorded decision.
  - Gone: the owns/does/asked/told matrix, the per-person chart of promises kept, and the "second pair of eyes" note.
- **Planning room:**
  - Commitments instead of promises (Commit, Not yet).
  - A Review round (done or not done, with percent plan complete).
  - "Critical" instead of "holds the finish", with no pulsing banner.
  - Shorter round instructions, and no awards.
  - The comments written back to the Sprout say "committed in planning", and the Gantt still reads the old wording.

### The planning room: a hundred more
Bold features each have a switch (⌘ → Bold features…), all on to start, remembered in the browser: the assistant, the gauge, contention heat, fist of five, crew check-in, takt, fog in the pull, confetti, and reactions on cards. Auto-advance is off to start.

**The board (1–20)**
1. Cards glide to their new place when the plan changes.
2. The date axis stays at the top as the board scrolls.
3. The lane labels stay at the left.
4. Weekends and holidays are shaded.
5. Month names on the axis.
6. The critical path is drawn as one dashed red line through its cards.
7. Hover or select a card to see arrows from what it waits for, and to what waits for it.
8. Near-critical work (float of 5 or less) has an amber edge.
9. A dashed ghost shows where each piece of work was when the room opened.
10. Badges show how far each piece has moved (+3d, −2d).
11. Milestones count the working days to their due date, and the verdict gives the buffer.
12. Fit button (and 0).
13. Cards show owner, cost and risk (⚠ with the chance), plus a note mark.
14. The today line has a label.
15. Cards go compact when the board is crowded.
16. A welcome panel with a big QR code while nobody's in.
17. Presenter mode (P): the board alone, larger.
18. Lanes fold and unfold, singly or all.
19. A lane lights up when its trade changes something.
20. ✓ on a lane when everyone in that trade is ready.

**Running the session (21–40)**
21. Clock presets (1, 3, 5, 10, 15 minutes).
22. The clock on every phone.
23. Auto-advance when everyone's ready.
24. Nudge: the phones that aren't ready buzz.
25. Spotlight a card on every phone.
26. Freeze edits while the room talks.
27. Facilitator's notes on any card, which go back to Xtrůd as comments.
28. The latest changes, live.
29. Remove a player.
30. Rename the session.
31. Pause the room, with the round clock stopped.
32. This round's changes.
33. Redo (Shift+U, Ctrl+Y).
34. A command palette with every action (Ctrl+K).
35. Arrow keys move between cards, Enter opens one, Space spotlights it.
36. The join code big (Q).
37. A chime and a flash when everyone's ready.
38. Hands up, in a queue.
39. Each round's time, live and kept.
40. If drawing ever fails, the room says so and stays saved.

**The phone (41–60)**
41. Swipe right to commit, left for not yet.
42. Hold − or + to keep counting.
43. Why a duration changed (crew, access, weather…), which goes back to Xtrůd.
44. Suggestions for each kind of constraint.
45. Your work on a strip across the plan.
46. A note when someone else changes your work.
47. Says hello again when the phone wakes.
48. Changes queue while the link is down.
49. Dark when the phone is.
50. React to a piece of work, and the reaction rises from its card.
51. At the end: what you committed to, and the constraints you own.
52. A calendar file of your work.
53. Screen readers hear the round change.
54. How many are ready, on the button.
55. The spotlighted card at the top.
56. Paused and frozen banners.
57. ✋ hand up.
58. A tiny buzz when a change is sent.
59. When constraints must clear, as "in 9 days".
60. Find your work when there's a lot of it.

**Planning smarts (61–80)**
61. Against where it started, by trade.
62. Criticality from the Monte Carlo: how often each piece drove the finish.
63. The assistant: the fewest people added, best value first, to make a late milestone.
64. Apply it in one step (undoable).
65. Try it: changes you can keep or discard.
66. Checks for loose ends.
67. Crews over their limit, with what could move within its float.
68. Make-ready: constraints by the week they must clear.
69. This week's and next week's work, with what's committed.
70. Why work wasn't done, as a chart across sessions.
71. An 80% target line on percent plan complete.
72. How the finish could land, as a histogram with P50, P80 and the due date.
73. Constraints overdue, or due in so many days.
74. Free float in the card's story.
75. Takt: each trade's pace across areas, and the crew to keep it.
76. Fist of five on a spotlighted card.
77. Contention heat.
78. The on-time gauge.
79. Crew check-in.
80. Non-working days edited in the room.

**With Xtrůd (81–90)**
81. The schedule comes through this browser's storage, so the link stays short.
82. A picture of the model in the room's header and room list.
83. Show in Xtrůd: the components a piece of work installs, lit, framed, and the rest see-through.
84. Each piece's cost from the estimate.
85. Its risks, with their chance and owner.
86. Added crew time over the owner's approval limit names who approves.
87. Moved due dates go back into the milestones.
88. Planning sessions on the Owners screen.
89. Plan together on the Owners screen.
90. The project's phase in the room.

**Underneath (91–100)**
91. Save a room to a file.
92. Open it on any computer.
93. Rename rooms.
94. An update identical to the last isn't sent again.
95. Email a summary.
96. Watch links: phones that only watch.
97. A saved tick.
98. Tests.
99. Help on the phone for each round.
100. The Bold panel.

### Sprout where it belongs
What the planning room decides now lives in the model's Sprout instead of comments or one browser's storage, so it travels with the file.
- **`committed : "Sam"`** and **`not-committed : "the reason"`** on activities, packages and milestones. The room writes them on the work's own line, and clears a past commitment that wasn't made again. The Gantt marks them; older files with comments still read.
- **`planning-session ["Room HDZM", 2026-11-30, people : 4, changes : 6, committed : 3, ppc : 0.8]`**: each session on the record, appended when its changes come back. The Owners screen lists them, the Construction gate reads them, and the next room's review takes last time's commitments from the model. So it works on any computer, not only the one that ran the last session.
- **Copy as Sprout** in the room gives real Sprout, a record of each piece of work's changes plus the session record, ready to paste beside a model.
- **The Sprout library:**
  - `2026-11-20 workdays-to 2026-12-04` (10), the working days between dates;
  - `d week-start`, the Monday of the week;
  - `xs share [x | test]`, the share that pass a test, for percent plan complete.

  Five new Sprout tests; 383 pass. The help lists the new words.

## Joining a room, and a simpler Xtrůd

### Joining the planning room
Phones reach a room the best way there is, falling back in turn:
1. **Same browser**: a BroadcastChannel; the room code is enough.
2. **Same Wi-Fi, no internet**: `offline/relay.py` (the download's launchers start it) serves the site on this computer's network address, with a small mailbox. The join QR points at that address.
3. **Anywhere**: WebRTC, its connection details carried by a mailbox (the relay on the network, ntfy.sh on the internet). The plan goes phone to screen; one scan joins, nobody shows a reply.
4. **Relay carries it**: when WebRTC can't connect on the network, the relay passes the room's messages itself.
5. **By hand**: the invite and reply, as links or QR codes, under Other ways in. Internet joining can be turned off there.

Tested with two phones over the relay, one direct and one with WebRTC blocked.

### What came out of Xtrůd, and why
Each is its own commit, so any one can be reverted.
- **GPU forecast** (100,000 runs on WebGPU): the CPU forecast answers the same question.
- **Export for git, and the Commit to GitHub stub**: the .ace file and the exports already carry the model. Record a change stays.
- **The camera view** (the model over the phone's camera, with its stick, keys, recorder and WebXR path): In your room now opens AR Quick Look on an iPhone or iPad, real tracking at life size, or saves the USDZ.
- **The Studio** (product clips, camera moves, MP4/WebM, frame sizes): a product-shot tool. The smooth still renderer stays.
- **Surprise me and Remix** in Look. The house style and per-part colours stay.

### How Xtrůd is laid out now
- **Five screens**: Design (code and model, or either alone), Schedule, Cost (estimate, Monte Carlo, risk, crews), Site (site, BIM, clashes), Owners. A group opens on the view last used in it.
- **Top bar**: New, Plan together, Share, Export, and ⋯ for the walkthrough, drawing, import, rebuild, revert and help. ⋯ turns amber when the model has been edited.
- **The CAD ribbon** shows only on Design.
- **A first visit** opens the warehouse.

## Small pieces, put together your way

### The planning room's screen, in blocks
The host screen was one template; it is now 21 small blocks placed by a layout (`plan-layout.js`, pure and tested):
round and verdict · big verdict · finish tiles · room vote · spotlight · view controls · welcome · results · the board ·
people on site · join · big room code · big clock · who's in the room · the assistant · checks · activity · ready count ·
room controls · Next.
- Any block goes in the main area or the side panel, in any order, or is hidden. The board and Next can't be hidden.
- **Presets**: Standard, Run the room, Wall screen, Board only, Numbers, Panel on the left.
- **Arrange (E or ⊞)**: each block gets a bar; drag it, or use its arrows (up, down, to the other side, hide). Hidden blocks come back from the bar at the top.
- **Layout settings**: where each block goes, the panel's side, width and text size, spacing, which parts of the header and which header buttons show.
- **Share a layout**: copy it as a line of text and paste it into another room.

### Xtrůd, set up your way
**Customize** (⋯ menu, or Find) sets which buttons sit in the top bar (the rest wait in ⋯), which screens show and in what order, which viewport tools show, when the CAD ribbon shows (on Design, everywhere, or never), and whether the design tree and status bar show. Presets: Simple, Standard, Everything. Kept in this browser (`custom.js`).

## Held to the codes: requirements, and the site offices demo

### Requirements, the systems engineer's way
A new Sprout word, `requirement`: an id, what must hold, its source (the act, the code and its clause, or the owner's standard), how it is verified (analysis, inspection, test, demonstration), and the design's number against it: `need` and `have`, at least or (`at-most : true`) no more. Without numbers, `passed` says where its verification stands.
- **Needs as rules**: `need : toilets-for, basis : peak-workers` works the need out from what the model measures. Measures: `peak-workers` (the busiest day of the schedule's crews), `count-of`, `plan-area`, `gap-between` (clear mm, as the joints stand now) and `top-of`.
- **Traceability**: `from` traces a requirement to the need it serves; a need is met only when everything beneath it is. `applies` names the components it is about.
- **Flagged, never fixed**: nothing in the design changes to meet one. The Requirements panel (R) lists them by source with the ones not met first and lights their components red; the status bar says how many aren't met; the Requirements screen has the sources, the tree from needs down, and the traceability matrix (CSV too).
- `requirements.js` judges them; it is pure and tested.

### The site offices for a tower job (the new walkthrough)
A stacked pair of 40-foot office trailers, a washroom trailer, portable toilets, a stair with a guarded landing, a barrier-free ramp, cribbing, hoarding with a gate, propane, extinguishers, a live overhead line, and a mobile crane whose boom luffs on a hinge. It uses nearly every word Xtrůd has: walls, cuts, patterns, fillet, draft, sweep, loft, revolve, circular and mirror; a part recipe making three trailers; hinges, set-outs, an animation, Play with clicks, keys, a counter and a limiter alarm; an explode; a CPM plan with gates, crews, a driver and risks; an anchor, a lot, storeys, the sun and viewpoints; prices, allowances and markups; authorities, a decision and actions.
- **20 requirements under 4 needs**, from O. Reg. 213/91 (toilets s.29, guardrails s.26.3, the live line s.188), Reg. 1101 (first aid), the OBC (stairs, guards, exits, wind, barrier-free doors and stalls), AODA (the ramp), the Fire Code, the OESC and the owner's standard.
- **As drawn, four aren't met**: 9 toilets needed for the tower's 140 workers and 8 drawn; risers of 198 mm against 180; a 1000 mm guard that meets O. Reg. 213/91 but not the OBC's 1070 (the stricter governs); a ramp of 1 in 10.9 against 1 in 15. Three are open (wind tie-downs, the pad's bearing, the panel's clearance).
- **Live**: drag the crew, the design rise or the ramp's length and they move; play the lift and R-105, the crane's 3 m from the line, goes red mid-swing; drive the boom with the arrow keys.
- **An action for each one not met**, under Who decides.
- The walkthrough now builds this model in 24 steps, opening the Gantt, the Requirements panel and the Estimate as it goes; a first visit opens it.
