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

### TaskIAP Interactive Planning: QuickStart feeds it, and it feeds back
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
27. "planning sessions for this model" in Ctrl+K reopens the newest.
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
- **Authority**: `authority ["site lead", 250000, above : "project manager"]`. Each piece of work's cost and each mitigation's spend is set beside its owner's limit, and the chain of authority says who signs above it. When TaskIAP Interactive Planning adds crew time beyond an owner's limit, Xtrůd names who has to sign before writing it in.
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
"If you wish to make an apple pie from scratch, you must first invent the universe" (Carl Sagan). The home page, About, and TaskIAP Interactive Planning's landing page now say what happened: to plan a job better, I ended up building simplified parametric CAD, a P6-style scheduler, GIS and estimating, then a planning session to tie them together.

### TaskIAP to take away
**download.html** builds the main site as one HTML file (about 4.6 MB), in the visitor's browser, from the live site: TaskIAP's pages, the field notes and their search, the Bootcamp, CORE, Xtrůd, TaskIAP Interactive Planning and PULSE. Double-click it and it opens: no network, install or account, so it can be emailed or passed around where taskiap.com is blocked. The games and experiments stay online. (It replaced a zip of the site as a folder: a zip is hard to share.)
- **How it opens** (`offline/single.js`): every file is in one gzipped archive inside the page, unpacked with the browser's own DecompressionStream. Each page is written into the window with a `<base>` in a made-up folder named after the file; its scripts, styles and pictures become blob: URLs, `fetch()` answers from the archive, and links, history and frames go back to the file's own address (`TaskIAP.html?open=workspace/index.html#/rfi`).
- **Modules as they are:** each module imports the others by its full address in the made-up folder, and an import map turns those into blob: URLs; `import.meta.url` is the module's place there, so SQLite finds its wasm. `tools/offline/build.mjs` lists the files and the size.
- **SQLite from a file:** workers of modules can't start, so CORE's store runs SQLite on the page, in memory, saved to IndexedDB a second after each change, with its banner. The Monte Carlo of very big schedules works on the page.
- **Same Wi-Fi with no internet:** the relay (`python3 offline/relay.py`) serves the site from a copy of its source.
- **Tests:** the file is built by the download page, then opened from `file://` with the network blocked.

### Owners, simplified
The accountability features are toned down to what's useful, in plain words.
- **Xtrůd:**
  - The screen is **Owners**: items without an owner, approval limits (who approves above each owner), actions, and five phase gates (Concept, Design, Planning, Construction, Closeout), each with short checks and a recorded decision.
  - Gone: the owns/does/asked/told matrix, the per-person chart of promises kept, and the "second pair of eyes" note.
- **TaskIAP Interactive Planning:**
  - Commitments instead of promises (Commit, Not yet).
  - A Review round (done or not done, with percent plan complete).
  - "Critical" instead of "holds the finish", with no pulsing banner.
  - Shorter round instructions, and no awards.
  - The comments written back to the Sprout say "committed in planning", and the Gantt still reads the old wording.

### TaskIAP Interactive Planning: a hundred more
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
What TaskIAP Interactive Planning decides now lives in the model's Sprout instead of comments or one browser's storage, so it travels with the file.
- **`committed : "Sam"`** and **`not-committed : "the reason"`** on activities, packages and milestones. The room writes them on the work's own line, and clears a past commitment that wasn't made again. The Gantt marks them; older files with comments still read.
- **`planning-session ["Room HDZM", 2026-11-30, people : 4, changes : 6, committed : 3, ppc : 0.8]`**: each session on the record, appended when its changes come back. The Owners screen lists them, the Construction gate reads them, and the next room's review takes last time's commitments from the model. So it works on any computer, not only the one that ran the last session.
- **Copy as Sprout** in the room gives real Sprout, a record of each piece of work's changes plus the session record, ready to paste beside a model.
- **The Sprout library:**
  - `2026-11-20 workdays-to 2026-12-04` (10), the working days between dates;
  - `d week-start`, the Monday of the week;
  - `xs share [x | test]`, the share that pass a test, for percent plan complete.

  Five new Sprout tests; 383 pass. The help lists the new words.

## Joining a room, and a simpler Xtrůd

### Joining TaskIAP Interactive Planning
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

### TaskIAP Interactive Planning's screen, in blocks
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

## Five hundred and eighty-five, area by area

Nine areas, each gone through on its own and merged. Each line is one change, done and tested. The principle for the screens: simple first, with the detail a click deeper.

### TaskIAP Interactive Planning: the host screen and the sticky-note wall (64)

1. Wall: a sticky-note wall is now the room's first view: each piece of work is a note in the week it starts and the lane of its trade (or area), so the plan reads like a pull plan on a real wall.
2. Wall: milestones are notes too, with their own pennant shape, in a lane along the top; late milestones turn red, and due dates show as dashed lines.
3. Wall: drag a note to a later week and the plan follows (it gets a start-no-earlier date); the work after it moves too.
4. Wall: drag a note earlier than what it waits for and it stays put, shows a red "waits for X" tag and says so, so the board never shows a date the plan can't keep.
5. Wall: drag a note to another lane to move it to that trade (or area), and the phones, crews and checks follow.
6. Wall: drag from a note's dot to another note to draw a string ("this waits for that"); a loop is refused with the reason.
7. Wall: tap a note to change its words and days in place (a small editor that survives a phone's update redrawing the screen); a tap away keeps what was typed.
8. Wall: throw up a new note with + Note, a lane's + button, a double-tap on the bare wall (mouse or touch), or Shift+N; it lands in that week and lane and opens for its words.
9. Wall: take a new note off by dragging it to the bin or pressing Delete; work from Xtrůd stays and says to change it in the model.
10. Wall: keyboard: arrows select notes, Shift+←/→ moves a note a week, Shift+↑/↓ moves it a lane, K then Enter draws a string, Enter edits.
11. Wall: touch works (pointer events, no hover-only controls; the link dot is always visible) and dragging to the edge scrolls the wall.
12. Wall: new and moved notes live in the room's changes, so undo/redo, the replay, the results, the summary and the phones all see them (the packet is rebuilt from the original plus the room's changes).
13. Wall: Copy as Sprout writes a new note as a whole activity and a moved note as not-before; Send back to Xtrůd carries moves as a comment and says honestly that new notes aren't in the model yet.
14. Wall: a phone's {t: "note"} message adds a note in its trade's lane (refused while frozen, paused or replaying, like other edits).
15. Wall: a card's sheet gains "Then:" (what waits for it), names that open those cards, ✕ to cut a string, and "Take it off the wall" for new notes.
16. Wall: lights off, print and the critical path (red strings, red edge on critical notes) all carry over; the wall looks calm at 1440x900 and 1920x1080.
17. Layout: a new Simple layout is the default: the wall and who's in the room on screen; checks, latest changes, the finish, people on site and the room controls are one click deeper.
18. Layout: in Simple, the make-the-date assistant still comes out into the open when a milestone is late in the Plan round.
19. Layout: each drill-down line shows a count or a one-line summary, and names in the opened sheet open their card.
20. Lights off: sheets (card, palette, keys, layout) were white with near-white text; now readable.
21. Lights off: the raised-hands bar, find note, layout bar's hidden-block chips, far-due note and milestone diamonds were unreadable or invisible; fixed.
22. Lights off: the Next button and pressed buttons lost their look (every .btn went grey); they keep it now.
23. Board: a spotlighted card picked up the spotlight panel's styles (big text, padding); fixed in both modes.
24. Board: "in the way" and approval flags were clipped off the bottom of cards; they now lead the card's second line.
25. Board: cards and milestones carry a tooltip and screen-reader label with name, days, dates, float and constraints, since names are often cut short.
26. Board: milestone labels near the right edge flip to the left of the diamond instead of being cut off.
27. Board: on screens 900px and narrower the due lines, today and weekend shading were 60px off from the lanes; they line up now.
28. Board: the board is redrawn when a layout, presenter mode or the side panel folding changes the stage's width (Wall screen's board ran off the edge), and uses the stage's real padding.
29. Board: minimum board width lowered so a 1024px screen doesn't need a sideways scroll for a small plan.
30. Find: case-insensitive, selects and scrolls to the first match, says when nothing matches; Esc clears it.
31. Network view: find dims non-matches, the spotlit or selected box is outlined, boxes have a tooltip with the full name, arrow keys work in it too.
32. People on site: week labels thinned on long jobs and in the side panel so dates don't run together; trade names in tooltips escaped.
33. Header: at 1024 and 768 the session title collapsed to one letter; it keeps a readable width, round timers fold away, tools wrap.
34. Header: tool buttons have labels and pressed states (lights, chimes, announcer, presenter, arranging); the broken "♪̸" glyph is replaced by a dimmed, struck-out note.
35. Header: the rounds are a list with the current one marked for screen readers; the title is keyboard-operable and shows the full name; the room code opens the big join code.
36. Side panel: in the empty lobby the join panel no longer repeats the QR code and big code the welcome already shows.
37. Welcome: in invite mode it told the host to show the phone's reply but gave no button; Scan a reply and Paste a reply are there now.
38. People: "…" reads "not yet"; the remove button names the person, shows on keyboard focus and also clears their raised hand; a toast confirms.
39. Ready line and bar: hidden when nobody's in the room ("0 of 0 ready"); the bar is a labelled progress bar.
40. Controls: Undo and Redo are disabled with nothing to take back and say how many there are; Freeze/Pause read Unfreeze/Resume when on; Try it says when already trying.
41. Rounds: Next on the last round (or Back on the first) no longer resets everyone's ready mark, the clock and the spotlight; it says so.
42. Rounds: Pull again keeps the round times and this round's change marker right, and a paused stretch is no longer counted twice in a round's time.
43. Clock: pausing the room stops the clock and resuming gives the time left back (the pause bar shows it); the clock sheet adds "One more minute" and Stop, and the chime rings again after an extension.
44. Replay: each step's note now matches the change it shows (it used to read the wrong log line once an undo or the assistant had run).
45. Replay: undo, redo, the assistant and discarding a trial are part of the replay; R again (or starting again) stops it instead of running two at double speed.
46. Replay: phones' edits during a replay are refused with a message instead of being silently dropped, joining still works, and the phones aren't sent the replayed plan.
47. Undo/redo: the changed card glides and the feed names it.
48. Sheets: they are dialogs (role, label), focus moves in and comes back after; Escape closes only the top sheet (it used to close two).
49. Keyboard: Enter or Space on a focused button no longer also opens or spotlights the selected card.
50. Palette: multi-word search, a "Nothing matches" message, the highlighted item stays in view, each action shows its key, labels follow state, and missing actions added (find, wall, new note, lights, chimes, announcer, full screen, zoom, print, copy as Sprout, clear hands).
51. Keys sheet: lists E, Esc, Ctrl+Y and the wall's keys; R and W described correctly.
52. Card sheet: the facilitator's note is saved as it's typed (Escape used to lose it); no crash when the plan has an error.
53. Poll: an empty bar before anyone votes (was half green, half red), "2 of 5 voted", the result when closed; the question prompt no longer comes pre-filled with an example that's easy to send by mistake.
54. Spotlight: "Done" reads "Done discussing".
55. Checks, feed and assistant: names of work open their card; checks say how many more loose ends there are beyond five.
56. Presenter mode: the side panel (and the Next button) disappeared with no way on but the keyboard; a small floating Next and Leave presenter mode stay in the corner.
57. Review round: Percent plan complete shows "—" and "waiting for the phones" until someone answers, not 0%; unanswered rows read "waiting".
58. Results: "This week / Next week" become "Week of Mar 29" when the plan hasn't started yet; the email summary is cut at a whole line and says there's more.
59. Due dates: a toast says how many moved and that they go back to Xtrůd.
60. Safety: a phone's id and constraint text are escaped in attributes on the host screen.
61. Performance: the critical path is worked out once per state of the plan (drawing, sending to phones and arrow keys used to each recompute it); critical trades worked out once per draw.
62. Layout: arranging-mode arrows are disabled at the ends of a column, name their block for screen readers, and the swap arrow points the right way when the panel is on the left.
63. Layout: a layout pasted from an email (wrapped across lines) still loads.
64. Tests: the wall (notes on weeks and lanes, a drag two weeks on moves the plan, a drag before a predecessor is held with its reason, a string links two notes, + Note adds 4-day work, a loop is refused, a phone's note, the Sprout, undo); and the host's smaller rules (pause and clock, replay toggle, palette search, one sheet per Escape, lights-off sheets, wrapped layout, last round).

### TaskIAP Interactive Planning: phones, joining and the plan engine (75)

1. CPM: the backward pass honours start-to-finish links (as Xtrůd's schedule does), so the work before an SF link no longer shows float it doesn't have.
2. CPM: a loop is named by the work in it ("x → z → y → x"), not by every piece walked on the way there.
3. CPM: the predecessor walk uses its own stack, so a chain of tens of thousands of activities (a big P6 import) can't overflow the browser's stack.
4. Calendar: the lookup window grows with itself rather than 400 days at a time; a 30,000-piece chain works out in 166 ms, not 804.
5. Calendar: a working week outside one to seven days is taken as five, instead of a calendar with no working days and undefined dates.
6. Calendar: next/previous working day keeps looking past holiday runs longer than 400 days (a long shutdown), up to ten years.
7. CPM and chances: a duration that isn't a number counts as a day instead of spreading NaN dates through everything after it.
8. CPM: an empty plan finishes the day it starts, not at -Infinity.
9. CPM: a milestone due on a weekend and met the Monday after is late (as the Monte Carlo already counted it), not "0 days late".
10. Chances: fastest above the likely or slowest below it are read in order, not turned into NaN finishes; a run count below one is guarded.
11. Plan engine: a piece moved later on the wall (notBefore) starts no sooner than that day, and goes back to its own start when the move is undone.
12. Free float: finish-to-finish and start-to-finish links are measured between the ends they tie, not as finish-to-start.
13. Variance: a packet with no baseline dates no longer builds a calendar a billion days long looking for one.
14. Calendar files: lines over 75 bytes are folded as RFC 5545 asks, so Outlook and phones don't refuse or cut long titles.
15. Calendar files: a piece of work keeps one UID when its dates move, so adding the file again updates the event rather than duplicating it.
16. Histogram: finds its own ends rather than trusting the order, and escapes its labels.
17. Crews over their limit: general-contractor work (no trade set) is now found among the work that could move.
18. Relay: plan.html is served only from inside the relay's folder (no ../ path out of it).
19. Relay: topics are checked (letters, digits, dashes) before they are used.
20. Relay: a missing or bad length is refused, and a body that's too big gets a 413 instead of being cut into a message nobody can read.
21. Relay: rooms nobody has used for an hour are let go, so a relay left running for a week doesn't keep every room it carried.
22. Relay: message ids keep rising across a restart, and an id newer than any it has given out returns what it has, so phones polling through a relay restart carry on.
23. Relay: "since" takes ntfy.sh's durations ("5s"), so it matches the internet mailbox.
24. Relay: a port already in use says what to do instead of printing a traceback; worker threads don't keep it from closing.
25. Mailbox: the first poll asks by duration on the mailbox's clock, so a phone whose clock is a minute fast still hears the room's answer.
26. Mailbox: refusals (ntfy.sh's rate limit, a relay restarting) count as failures to back off from, not as an empty mailbox.
27. Mailbox: a hidden page polls five times less often (battery on a phone in a pocket), and polls at once when it wakes or comes back online.
28. Mailbox: a post is tried three times, so one lost request on a weak signal doesn't lose a connection offer.
29. WebRTC signalling: each try carries its own number and only the first answer is used, so a stale answer from before a reload can't break a new connection.
30. WebRTC signalling: the host answers each offer once, and closes a connection whose channel never opens after half a minute.
31. WebRTC signalling: a phone gives up straight away when the connection fails or the mailbox can't be reached, instead of waiting out the timer.
32. Mailbox: an error in a message handler no longer stops the polling; the ICE wait removes its listener.
33. Host: everything a phone sends is checked before it touches the room: numbers that aren't numbers, names a page long, lists that aren't lists, unknown names in "waits for", trades not in the plan, unknown reactions, constraint kinds, and review answers for work not on the list.
34. Host: a message kind it doesn't know changes nothing and isn't logged as a change; a refused change leaves no empty entry behind.
35. Host: the room's log says what was stored (the rounded days, the names kept), not what the phone sent.
36. Host: answers a phone's ping with a pong (during a replay too), so phones can tell a live room from a dead link.
37. Host: a phone saying hello (back from sleep, reconnected) gets the whole room again even when nothing changed.
38. Host: a reconnecting phone's new connection is no longer dropped when its old one closes; a phone now direct is taken off the relay's list.
39. Host: posts to relay phones go one at a time and in order (two at once could arrive the wrong way round and show an older plan), a waiting update is replaced by the newer one, and failed posts are retried.
40. Phone: a phone that scanned the room's code makes its link again by itself when it drops, sooner at first and then less often; on the Wi-Fi it falls back to the relay.
41. Phone: a dead link is noticed from the connection's state, or from no word for 20 seconds (pings included), not only when the channel finally closes.
42. Phone: changes made while the link is down wait in a queue and go, in order, when it is back; on the relay each is kept until the relay has it.
43. Phone: the header says how the link is: a green dot when connected; Connecting, Reconnecting, Offline or Disconnected on a line of its own, with the number of changes waiting to send.
44. Phone: waking, coming back online or back from the page cache reconnects and says hello at once.
45. Phone: joining says hello again every two seconds until the room lists the phone, and after 15 seconds says whether the room or the network is the problem.
46. Phone: a phone the room has forgotten (reloaded, or a room reopened) joins again by itself instead of asking for a name it already has.
47. Phone: a change shows at once and is laid over the room's updates until the room has it: on a slow link, two quick taps on + are two days, not one.
48. Phone: the screen is kept awake during the planning rounds (where the browser allows), since a sleeping phone's connection dies with it.
49. Phone: invites that are broken, already used, or opened in a browser without WebRTC each say so and what to do; closing the share sheet is no longer treated as a failure to copy.
50. Phone: when an invite's connection closes, the phone says so in a banner that survives redraws (it used to be wiped by the next update).
51. Phone: messages from the room are checked for shape before they are drawn.
52. Phone: a join link that's cut short says so, instead of trying to connect to nothing.
53. Phone: announcements for screen readers (a new round, the link dropping, work on the critical path, a change made) go to a live region kept outside the page that is redrawn, so they are read out.
54. Phone: steppers, chips and choices are named for a screen reader (which work, which way) and say which is chosen (aria-pressed); the name field has a label; the work strip says what it shows.
55. Phone: only a sideways swipe commits a card (a scroll that drifts no longer does), the card tints green or red as it passes the line, and a cancelled touch puts it back.
56. Phone: holding − or + stops at what the room allows (1 to 999), doesn't select text or open the phone's menu, and the buttons are disabled at the ends.
57. Phone: "Add to my calendar" opens the share sheet with the file where the phone can share files (straight into Calendar on iOS), and says so when there is nothing dated.
58. Phone: "in 2 days" counts from the local date, not UTC's (which in Canada turns over in the evening).
59. Phone: "1 piece of work", not "1 pieces of work".
60. Phone: everything tappable is at least 44 px (chips, help, change trade, reactions, card reactions, Cleared), for gloved fingers.
61. Phone: the dock fits one thumb on an iPhone: reactions scroll sideways, I'm ready stays on one line under the thumb, and the raised hand comes first.
62. Phone, dark mode: the main buttons are no longer dark on dark (Join, I'm ready and Add to my calendar were invisible); banners, warnings, chips, the page below the content and the toast are readable.
63. Phone: the header clears the notch (safe-area insets), keyboard focus is outlined, and blinking stops for reduced motion.
64. Phone: the name field capitalizes words and trims stray spaces; the name and search fields show Go and Search on the keyboard.
65. Phone: a new round starts with every card's extras closed; a card without an area has no stray dot before its dates.
66. Sticky notes, host: a phone's note ({t: "note", v: 1, id, text, days, crew, after}) is checked and becomes a piece of work named from its words; a later version is ignored, as is a note with no words, bad days, a trade not in the plan or "after" something not on the wall; a note resent over a flaky link is added once.
67. Sticky notes, phone: a big "+ Add a note" in the pull and plan rounds: a few words, days, the trade (its own by default) and, if wanted, what it comes after, from a short list of the notes on the wall and the trade's own work.
68. Sticky notes, phone: the crew's own work is shown as sticky notes in its trade's colour (in light and dark), with the note's own words as its title.
69. Sticky notes: a note (or any piece) moves a week later or back a week; the room lets go of a move that no longer holds anything, so "earlier" is only offered when it can happen.
70. Sticky notes, phone: "waits for" offers a short list, what ends before the work starts, nearest first, with More… for the rest.
71. Sticky notes, phone: a sent note shows as "sending" (or "waiting for the link") until it is on the wall; if the room doesn't take it in 20 seconds on a live link, it can be sent again or dropped.
72. Sticky notes, phone: notes are shown by their words wherever work is listed (waits for, work after yours).
73. Phone, drill-down: each card in the pull and plan rounds is one simple thing (its name, dates and days, with a one-line summary such as "after cure, steel-delivered · 1 in the way"); what it waits for, what's in the way, the reasons and moving it a week open from a tap on its name, which fills the card's width and shows a chevron.
74. Tests: the engine's edges (SF float, named loops, a 20,000-piece chain, weekend due dates, broken calendars, FF free float, no-baseline variance, folded calendar files with stable UIDs).
75. Tests: a phone adds a note through the room's own path and the host has it; it shows in its trade's colour with its details a tap deeper, and moves a week; malformed and repeated notes and wrong-shaped messages change nothing.

### Xtrůd: the CAD core (61)

1. Sketch shapes: a rect, circle, slot or polygon of size 0 or less, a polygon of under 3 (or 2.5) sides, an outline of under 3 points, is refused with the numbers that are wrong, instead of "added nothing new" or "has nothing closed to use".
2. Profiles: an open profile says how to close it (each line starting where the one before ends), not "Sketch1 has nothing closed to use".
3. Failed features: a feature that throws part-way leaves one Failed row in the tree, not a half-made Boss-Extrude1 beside it, and its sketch is kept under the failed row where it can still be seen.
4. Cuts: a cut that takes away the whole body says so (a 30 mm chamfer on a 5 mm plate used to empty the part without a word).
5. Bosses: "added nothing" now says whether the shape had no volume or lay inside the body already.
6. Feature order: "there is no body yet" says to put the feature below one that makes a body.
7. Extrude and cut depth: a negative depth points at reverse : true; a cut depth of 0 or less is said, not silently built.
8. Holes, cuts and threads that miss: drilling from top at 0 under a plate (the commonest slip) says which plane meets the far face, e.g. "on : top + 5".
9. Holes: a diameter of 0 or less (which wiped the whole body), a depth of 0 or less and a counterbore narrower than the hole are refused with the reason.
10. Revolve: an angle of 0 says 360 is all the way round; a profile crossing the axis, or all on the side that isn't turned, is said and how to move it.
11. Loft: fewer than two sections is said with a worked example, before any row is made; one section written without a list is read as one; a section that isn't a section says which.
12. Fillet and chamfer: an unreadable selector warns on the feature's own row, with what "|Y", ">Y", "<Y" and "all" select.
13. Fillet and chamfer: a radius too big for the matching edges names how long they are, rather than "no edges matched".
14. Fillet and chamfer: a size as big as the faces it meets is refused with the most it can be, instead of carving the part away.
15. Fillet and chamfer: edges given as a single [x, y, z] point work; edges that are neither a selector nor points say what they should be.
16. Patterns: a count is whole (2.5 makes 3, and that is hinted); a count of 0 or 1 says it makes no copies; circular patterns get the "pattern of 1" hint too.
17. Patterns: 100,000 copies used to hold the page for minutes; a pattern over 1,000 is refused before it starts.
18. Patterns and mirrors: copying a feature that made nothing names it and why (rolled back, or its own warning); a name that isn't a feature lists the features above.
19. Copy-body: a count cut to 200, or rounded, is said on the row so the code and the view never disagree quietly.
20. Sweep: a point written twice in a row is passed over; a path of fewer than two different points, or not a list, says what is wanted.
21. Shell: an open face it doesn't know is said on the shell's own row with the faces it knows.
22. Thread: a pitch and length the wrong way round (less than two turns) is caught; a thread that misses the body says so.
23. Missing inputs: "depth should be a number, not false" is now "depth is missing (a number): extrude [shape, depth, on : top, …]", the word's own inputs.
24. Messages quote text: "not "5": take the quotes off", and a plane written "top" in quotes is said to be text, not the plane.
25. Points: a point given as text or a word said "cell.count is not a function"; it now says it should be [x, y, z].
26. Cause first: a feature missing a number because a name on its line is unknown (w = 10, a typo) says the unknown name, then the consequence.
27. Top-level slips hinted on their lines: a feature written outside any part, a part or assembly with nothing indented under it, a feature line with no "name :".
28. Habits from other languages hinted: a // comment, a name given with =, a ; at a line's end, and a calculator sum (10 + 2 * 3) that Sprout reads left to right.
29. Colours: a colour that isn't one is hinted with how to write one, and the part falls back to the palette instead of an unpaintable value.
30. Profiles: a line or arc naming a point that isn't drawn says which name Sprout didn't know.
31. Assembly: add "base" (in quotes), add 3 or a misspelt part now point at the line (they had no line) and say add base, without quotes.
32. Assembly: a second assembly used to replace the first silently; it is now an error on its line.
33. Assembly: fixed or set-out given the part instead of its component names the component to use.
34. Assembly: a connector that isn't there lists the connectors there are, by component (b hole was "that connector isn't on a component").
35. Assembly: a mate with one component on both sides is refused; hinge or slider limits the wrong way round, or a value outside them, are hinted.
36. Assembly: set-out's place is called "where it is set out" in its message; a mate the others leave no room for is marked ✕ on its own line (it was only "Over Defined" in the status bar).
37. Editor: Enter keeps the line's indent, and goes one step in after a part, an assembly, a profile or an open bracket.
38. Editor: Tab over several selected lines used to type two spaces over them and lose them; it now indents them; Shift+Tab takes the indent off (and leaves the code only on an unindented line).
39. Editor: Ctrl+Up and Ctrl+Down step the number at the caret by its last decimal (Shift: ten), one undoable edit each: the slider from the keyboard.
40. Editor: shell, sweep, rib, draft, thread, the body words, the fasteners, rounded shapes, grid, ring, set-out, geared, animate and more now wear their colours.
41. Editor: a name being defined keeps the name colour even when the vocabulary has the word (walls : …, length : …).
42. Editor: a value cut short at a line's end shows whole on hover.
43. Editor: the error note's tooltip broke on a message with quotes in it (the rest spilled into attributes); escaped.
44. PropertyManager: a feature that builds with a warning says "Built, but: …" as it is set, and OK's toast says it too.
45. PropertyManager: where a command goes is said in its own terms: a fillet, shell, draft or pattern is "On plate", not "on the top of plate (pick a face)".
46. Edit Feature: a hexagon boss, a revolve and a sweep the panel wrote open in it again (they fell back to "edited in the code").
47. Rollback: starting a command while rolled back rolls forward first, so the new feature isn't hidden as it is written.
48. Tree: Home and End go to the first and last rows; F2 renames the selected thing everywhere it is used.
49. Tree and panel accessibility: the chosen row is aria-selected; the panel's build note is a polite live region.
50. Status bar: a selected feature shows its code name and why it was left out or what it warns.
51. Rename: offers the name the thing has in the code (body), not the tree's (Boss-Extrude1); refuses a word Sprout already has (it would take the word's place everywhere); a name ending in a dash is refused.
52. Rename and uses: a quote inside text (\") no longer ends the text, so a name after it stays left alone.
53. Imports: a shape or mesh from a file never takes a name the model or Sprout has (circle.svg made a shape called circle); a mesh brought in again keeps its name.
54. Imports: a DXF drawn in inches, feet, centimetres or metres comes in as millimetres, and the toast says so.
55. Imports: an OBJ face naming a point that isn't there is left out; a binary STL padded at the end is read as binary, not as text.
56. QuickStart: counts are whole and at least one (two girders), sizes more than nothing: a shed of 0 bays wrote an activity of 0 days that stopped the model.
57. QuickStart: the machined plate's bolt holes stay inside it (the inset grows with the hole, and the hole fits the plate).
58. Schedule hint: "takes 7.800000000000001 working days" is now "takes 7.8".
59. Rebuilds: a line put in above a part moves it instead of building it again (adding a number at the top of the bike rebuilt all eleven parts, 2.4 s; now all are kept, under 0.1 s), with the same lines a fresh build gives.
60. Rebuilds: a feature's tool finds its sharp edges only when first drawn; the script-model line offset is worked out once, not every build.
61. Tests: a "cad core" section in test.cjs covers every one of the above that a model can show (slips said on their lines, assembly slips, the panel's warnings and Edit Feature, the editor's keys, and parts kept when lines move).

### Xtrůd: the viewport, drawings and exports (66)

1. Camera: views fly along a great circle (slerp) instead of a straight blend, so front to back swings round the side instead of jumping through the model.
2. Camera: a longer turn takes a little longer (380 ms plus up to 180 ms for a half turn), so big view changes don't whip round.
3. Camera / accessibility: with "reduce motion" set in the system, view changes cut straight to the new view.
4. Camera: a drag or wheel on the view stops a fly still in progress, rather than the fly fighting the hand.
5. Keyboard: arrow keys turn the view 15° a press, Shift+arrows slide it, + and − zoom (only when focus is on the page or the view, never in fields or the tree).
6. Keyboard: quick repeated presses add up (each move starts from where the previous fly is heading), so two presses are 30°.
7. Keyboard: N looks square to the face under the pointer (along its normal), to read a face without distortion; a toast explains when nothing is under the pointer.
8. Triad: clicking a letter on the axis triad looks along that axis (X right, Y top, Z front); clicking it again looks from the other side.
9. Triad: hovering a letter shows a hand cursor and a "Look from the …" tooltip, so the feature can be found.
10. Fit: F (and fitting after a panel opens) frames only what is shown, so after hiding or isolating parts the view fills with what is left.
11. Walking: leaving a walk puts the view back exactly as it was before, instead of refitting.
12. Hover: the part under the pointer shows its edges in a clear blue; the old hover colour (0x262626) was almost the same as the normal edge colour and could not be seen.
13. Performance: the hover ray is cast at most once per frame instead of on every mouse event (thousands of components on a site).
14. Hover tip: it flips to the left of or above the pointer near the view's right or bottom edge instead of being cut off.
15. Hover tip: a part's volume is grouped in thousands and given in m³ from one cubic metre up (was "1722800 cm³").
16. Measure: a ring follows the pointer where a click would land, filled when it has snapped to a corner, so snapping is visible before clicking.
17. Measure / mass: measuring dots, the snap ring and the centre-of-gravity ball keep their size on screen as the view zooms (they were sized once and grew or vanished on zoom).
18. Measure: the distance's ΔX, ΔY and ΔZ legs are drawn as dashed lines in the triad's colours.
19. Measure: the panel readout groups thousands (4,776.4 mm), matching the label in the view.
20. Measure: the prompt says that corners snap when the ring fills and that Esc stops.
21. Accessibility: Distance and Angle buttons report aria-pressed.
22. Performance: moving a section no longer marks every material for a new shader; only a change in the number of cutting planes does, and a material is flagged once however many reasons it has.
23. Performance: with no section, the per-frame path (animations, explode, Play) does nothing to the materials; before, every frame of an animated assembly flagged every material for recompilation.
24. Performance: a rebuild that keeps most bodies no longer recompiles their materials for the section.
25. Section: cut faces are drawn in a darker shade of each part's own colour, so neighbouring parts read apart in the section (and follow colour changes).
26. Section: "Cut a section through here" lands exactly on the clicked point; the slider was snapping it to whole percent (up to 250 mm off on a 25 m house). The slider now moves in 0.1% steps.
27. Section: the readout gives a tenth of a millimetre on parts under a metre, is grouped in thousands, sits on one line, and is the slider's aria-valuetext.
28. Section: Sweep can be stopped by clicking it again ("■ Stop the sweep"), and a second click no longer starts a second sweep fighting the first.
29. Accessibility: the section axis buttons report aria-pressed.
30. Inspect panel: Section, Measure, Mass and Exploded view come first; Clashes moved to the end, one click deeper, and opens by itself when a clash test reports.
31. Inspect panel: Mass shows the weight and volume; size, surface, heaviest parts and the centre of gravity are one click deeper.
32. Mass: the readout groups thousands and switches to m³, metres and tonnes for big models (was "420839105.2 cm³" and "Size 35200 × 21575 × 32145 mm"); "Heaviest" gives each part its own unit.
33. Performance: the mass panel follows moving parts a few times a second instead of being rewritten every animation frame.
34. Exploded view: for a model of parts without an assembly the Spread slider is disabled and says why, instead of doing nothing.
35. Look panel: finish, light, background and the three main switches come first; shadow strength and the sun's sliders are one click deeper ("Shadows and sun"), open by themselves when a sun has been placed.
36. Look panel: the hue/saturation/lightness sliders are one click deeper ("Mix your own colour"); the part chips and swatches stay in view.
37. Hide / isolate / x-ray: messages name the part for single-part models (they said "0 is see-through").
38. Hide: the message counts how many are hidden; Shift+H with nothing hidden says so instead of doing nothing.
39. Display style: the S button shows a toast and updates its label and tooltip with the style it switched to.
40. Accessibility: Look panel finish/light/background buttons and Inspect materials report aria-pressed.
41. Accessibility: the view toolbar moves focus with Left/Right (wrapping), Home and End, as a role="toolbar" should.
42. Play clock: Space plays and pauses the model's motion when the timeline is showing (not when a button has focus); the play button's tooltip says so.
43. Keyboard: Esc first stops measuring, then shuts the open Look or Inspect panel; an open dialog takes the Esc on its own.
44. Drawing dialog: focus moves to its close button on open and back where it was on close; Esc closes it from inside the form's fields too.
45. Help: the keys list adds the arrows, +/−, N, the triad, Space, Esc's order and the walk's Home and wheel.
46. Walking: Home goes back to where the walk started, standing and facing the model.
47. Walking: the mouse wheel zooms the walker's lens between 30° and 100°.
48. Walking: looking is slower when zoomed in, so aiming at something far off stays steady.
49. Walking: when the browser releases the mouse on the first Esc, a note says a click looks again and a second Esc stops walking.
50. Walking: the Record button counts the recorded time (● Stop 0:12), in figures of one width.
51. Drawing sheet: ISO enlargements 10:1, 20:1, 50:1 for small parts, and 1:250, 1:2000, 1:5000 for buildings and sites.
52. Drawing sheet: a parts list too long for the sheet keeps as many rows as fit plus "… and N more parts: the full list is in the parts list CSV", instead of failing with "doesn't fit".
53. Drawing sheet: long part names are cut with an ellipsis before the QTY column.
54. Drawing sheet: long titles, company names, drawing numbers and material/finish text are set smaller until they fit their title-block cells.
55. Drawing sheet: the volume column switches to m³ (two decimals) when parts exceed a million cm³ (a site read 241,800,000).
56. Drawing sheet: design parameters are grouped in thousands (14,000).
57. Drawing sheet: an exploded iso view always reassembles, even if drawing it fails.
58. Drawing sheet / stills: measuring dots, the snap ring, the centre of gravity, the section's cutting sheet and the schedule's boxes and path are left out of drawing views; measuring marks are left out of stills.
59. Drawing sheet: a mass under a kilogram is written in grams (4.2 g, not 0.004 kg).
60. PDF: the file carries Title, Subject, Author, Creator and CreationDate (UTF-16, so accents survive).
61. PDF: the binary marker line is written as real high bytes (it was UTF-8 text), and the comment no longer claims A3 only.
62. STL export: the whole model, the per-part zip and the right-click STL are turned to Z up, as slicers expect (a model no longer lies on its side), with a header that says "millimetres, Z up"; the toast says so too.
63. USDZ: each mesh writes its extent, as USD viewers and Apple's checker expect.
64. ZIP: where the browser has no CompressionStream (older Safari) files are stored instead of the export failing.
65. ZIP: dates outside 1980–2107 are held to the format's range instead of wrapping.
66. Tests: new checks for the keyboard camera, the slerped swing, the triad hit, N, the snap ring, constant-size dots, measure legs and grouping, drawings without marks, Esc's order, an exact section through a point, no shader churn, cut colours, fitting visible parts, the style label, walk Home / lens / camera restore, an A4 sheet and PDF metadata, STL Z up and header, and USDZ extents.

### Xtrůd: the schedule (72)

1. Plan panel, first view: a summary on top (starts, finishes, P80 when forecast, working days), with chips for critical, late and out of order, so the panel opens on the few facts that matter.
2. Plan panel, what's late: the late packages and gates are listed by name in the summary, furthest behind first; a click shows a package on the model or goes to a gate's line.
3. Plan panel, drill-down: the next three weeks, clear first, critical path, out of order, schedule check and crew clashes are each a section with a one-line summary, open only when clicked.
4. Plan panel, drill-down: the full activity list sits behind "Every activity (N packages and M gates)", folded at first.
5. Plan panel: open sections stay open as the day moves or plays, instead of resetting on each redraw.
6. Plan panel: each summary chip opens the section it counts and scrolls to it.
7. Plan panel: the look-ahead's summary line names what holds the work, so the answer shows without opening it.
8. Gantt, drill-down: a big plan (over 150 packages, like Northshore) opens grouped by work area with every area folded to its summary bar and fitted to the width; a click on an area opens its packages.
9. Gantt: work areas can be folded and opened from the keyboard too (Enter on an area row).
10. CPM: a due day now caps the late finish in the backward pass, so work past its due day, and everything leading to it, shows negative float (as P6 does) instead of a flat zero.
11. CPM: the backward pass runs on an explicit stack instead of recursion, so a 20,000-long chain works without a stack overflow; loops still close at the plan's last day.
12. CPM: the start-to-finish out-of-order check was a day short of what the forward pass enforces; it now matches, and its message gives the dates and the wait.
13. CPM: typed dates before a package's own not-before day are reported as a problem.
14. CPM: "1 working days" in the due-date message now reads "1 working day".
15. Calendar: workdays counts holidays by binary search instead of a linear walk.
16. Calendar: workDayAt finds the day by binary search between safe bounds, so long calendars with many holidays stay fast in the forecast and levelling.
17. Dates: isoDay and the P6 date reader return null for days that don't exist (2027-02-30) instead of rolling into March.
18. Dates: dayText reuses two cached formatters; building a new Intl formatter on every call was about a tenth of a second per Gantt redraw on Northshore.
19. Standing as recorded is cached per plan and day; on Northshore, asking every package's standing went from 284 ms to 0.1 ms.
20. CORE clashes: packages are swept in start order and compared only with those that overlap in time, with the same results and the same ordering.
21. P6 XER in: lengths and waits are converted with each calendar's hours per day (a 10-hour day's 40 hours is 4 days, not 5); the wait uses the predecessor's calendar, as P6 does.
22. P6 XER in: start-on-or-after and finish-on-or-before constraints come in as not-before and due.
23. P6 XER in: WBS-summary and level-of-effort tasks are left out, since they aren't work.
24. P6 XER in: each activity's planned length comes in with it.
25. CSV in: the separator (comma, semicolon or tab) is taken from the header row, so a comma inside a name in a semicolon file stays in the name.
26. CSV in: numbered dates are read day-first for the whole file when any of them can only be day-first (25/03/2027); otherwise month-first, as P6 writes them in North America.
27. CSV in: more date forms are read (Mar 1, 2027; Mar-01-27; dotted dates).
28. CSV in: the Predecessors column is read in both Xtrůd's form (first SS+2) and P6's (A1010: SS, A1020: FF 5d), so links survive a round trip.
29. CSV in: Original Duration and Type (milestone) are read.
30. Import matching: names are made plain once; a name inside another goes to the longest package name that fits whole words ("Roofing, east" is roofing, not a package called r).
31. Import matching: a progress update that has only actual dates records them and keeps the planned dates.
32. Import: actual dates are written for CPM activities too (they used to be skipped because their line has no planned dates).
33. Import: an unreadable or binary file gets a plain message instead of an exception, and the "changed" count counts only lines that really changed.
34. Import: start-to-finish links come in as finishes-after-start instead of finish-to-start.
35. Import: P6 constraints are written into new packages as not-before and due.
36. XER out: a CALENDAR table carries the working week and every holiday in P6's clndr_data form, and the project and tasks point to it.
37. XER out: not-before and due go out as P6 constraints (CS_MSOA, CS_MEOB).
38. XER out: remaining duration, early and late dates are written; finishes are at 16:00; the header carries the export date.
39. XER out: tabs and line breaks in names are cleaned, so a cell can't split a row in P6.
40. XER and CSV out: milestones have a length of 0 and the CSV calls them Milestone.
41. CSV out: a Free Float column; leads are written with their sign (SS-2, not SS+-2); carriage returns are quoted.
42. Gantt calendar: days off follow the model's calendar (a 6-day week leaves Saturday unshaded), and holidays are shaded in their own colour with a tooltip.
43. Gantt calendar: when zoomed out, Monday labels thin out and then give way to month lines; month names shorten to fit (March 2027, Mar 2027, Mar) and January shows its year, so labels never collide.
44. Gantt calendar: runs of days off are drawn as one shape each, which means fewer elements.
45. Gantt money curve: cost is spread over the calendar's working days, holidays and 6-day weeks included.
46. Gantt crews band: one path per crew instead of one rectangle and tooltip per crew per day; Northshore's chart is about 240 KB smaller. The day shown lists each crew's head count.
47. Gantt links: start-to-finish links go from the predecessor's start to the successor's finish instead of being drawn as finish-to-start.
48. Gantt links: leads show as −2d, and waits on finish links sit by the finish.
49. Gantt: negative float shows red in the Float column and as a red outline on the bar; the tooltip says how many days late, and gives due and not-before.
50. Gantt: a real "today" line, thin and red, separate from the day being shown.
51. Gantt: a schedule baseline (the Baseline button keeps, replaces or clears it): a thin bar over each package shows where it was, red when it now finishes later, and the summary counts the packages finishing later than baseline.
52. Gantt: "show the critical path alone" also fades the non-critical rows on the chart.
53. Gantt: P50 and P80 labels stack when they are close instead of overprinting.
54. Gantt tooltips: on the table row (full name, area, dates, for names the column clips), on gates, and on actual bars (with the variance from the plan). Milestones show 0 days.
55. Gantt keyboard: the chart takes focus. Up and down move between packages, gates and areas; left and right move the day (Shift moves a week); Home and End jump; + and − zoom; 0 fits the whole plan; T goes to today; Space plays; Enter goes to the line. Each move is announced in a live region.
56. Gantt zoom: zooming keeps the day under the centre or pointer in place; Ctrl or Cmd with the wheel zooms; the limit goes down to 1 px a day so a multi-year plan fits.
57. Gantt: the Today button and keyboard moves scroll the day into view.
58. Gantt toolbar: button labels no longer wrap onto two lines; segment buttons carry aria-pressed; the chart has an aria-label summary.
59. Gantt summary line: shows the year at both ends when the plan spans years, and counts packages with negative float.
60. Gantt: the phone table width was 128 px in the drawing but 170 px for clicks and scrolling; there is now one value, so clicks between them land on the calendar.
61. Gantt: earned value says "nothing recorded as started yet" instead of "SPI 0.00 behind" when there is no progress.
62. Gantt drag: a CPM activity dragged later gets a not-before day, and stretching it writes its new length in working days (it used to refuse). The message gives the dates CPM actually chose.
63. Play / Watch build: stepping skips days off and moves several working days per tick on long plans, so a run through takes about ten seconds whatever the plan's length.
64. Empty states: J, the menu, and the Schedule panel say why there's nothing to show when the model has no schedule, instead of doing nothing.
65. Plan panel: out-of-order problems link to their line.
66. Speed: package costs, earned value by day and area colours are worked out once per schedule; a Northshore Gantt redraw went from about 160 ms to about 29 ms.
67. Forecast worker: a worker that fails or can't start now rejects waiting forecasts instead of leaving them pending forever; postMessage errors are caught.
68. Forecast worker: it receives a slim copy of the plan (forecastInput), so nothing the page adds to the plan can break the structured clone; drivers and risks stay shared with the estimate.
69. Forecast worker: jobs are listed by name, and an unknown job is reported instead of being run as a cost spread.
70. TaskIAP Interactive Planning: if the packet doesn't fit in this browser's storage it goes without its picture, and if it still doesn't fit the user is told, instead of the room opening empty.
71. Plan-back dialog: titled with its change count, labelled for screen readers, focuses its main button, and Escape means Not now.
72. Tests: new end-to-end checks for the engine (calendar both ways, invalid days, due-day float, the problems, the 20,000-long chain, the standing cache), P6 in and out, matching, the drawn Gantt, the keyboard, baseline and drag, and the first view and drill-down. The CPM and crews tests are updated for negative float and one shape per crew.

### Xtrůd: cost, Monte Carlo, risk and crews (70)

1. Money: amounts are written en-CA (house style) instead of en-US, so the panel, screens and exports agree with the rest of the app.
2. Money: a sum that rounds to nothing shows as $0.00, never "−$0.00", and a figure that is not a number shows "—" instead of "NaN".
3. Money: 99.996 now reads $100 instead of "$100.00", so the cents rule (cents only under a hundred) holds at the boundary.
4. Money: new short form ($85.0k, $12.7M, $1.80B, three figures each) for axis ticks and tiles, so long totals no longer clip off an axis or overflow a tile.
5. Quantities: pieces and person-hours are grouped and made plural ("1,234 pieces", "1 person-hour"), and a package's own work or a mitigation's spend reads "lump sum" instead of "1 work" or "1 sum".
6. Quantities: large measured quantities are grouped ("465,696 kg") and tiny ones read "<0.01" instead of "0.00".
7. Shares: a small line's share of the total reads "<0.1%" instead of "0%" or "0.0%", in the panel and on the screen.
8. CSV: a byte-order mark so Excel reads m³ and accented names as UTF-8 instead of garbling them.
9. CSV: CRLF line ends (RFC 4180), so the file opens cleanly in every spreadsheet.
10. CSV: a name starting with =, +, - or @ gets an apostrophe in front, so the spreadsheet shows it instead of running it as a formula.
11. CSV: numbers written plainly (no float noise like 6.000000000001), rates to four places and money to cents.
12. CSV: allowances carry their own low and high, markups their low and high in dollars, and every line its share of the total, so the export holds the whole range.
13. CSV: parts that are not priced say so in the Source column (not in the Rate column), and the Total row names the currency.
14. Estimate range: "every line at its low/high" now counts drivers that stretch a package's work (one that may not come counts from not at all to its most), so the widest range is really the widest.
15. Sprout export: a mitigation's spend is kept, a newline in a name can no longer end a comment early and leave the rest as code, and a zero is never written "-0".
16. Monte Carlo: the cost spread never runs fewer than 100 times, so P80 is a percentile rather than a guess.
17. Monte Carlo: the spread returns its seed and, when asked, every run's total, so charts can be drawn from the same runs.
18. Tornado: each risk is in it (not firing, then firing at its dearest) and each opportunity (its best saving), so the chart of what moves the total includes the register.
19. Risk register: each risk keeps its number as written in the code, and ties in score sort by expected cost, so the matrix, the panel and the register refer to risks the same way.
20. Estimate rows: lines of equal amount sort by name, so the order is stable from one rebuild to the next.
21. Rate library: each library rate carries its low and high, and the "price it" chooser shows the range next to the likely rate.
22. Import: names, areas and notes go into comments on one line, so a multi-line note in a saved project cannot break the program.
23. Import: a project with no name or no activities still comes in (named "A saved project") instead of crashing on an empty list.
24. Import: escalation with low and high rates becomes a markup with a range; a markup or escalation with no likely multiplier is skipped instead of crashing.
25. Import: factor names that start with a digit or have no letters get a valid Sprout name.
26. Charts: every chart has an accessible name (aria-label and title) saying in words what it shows, the text alternative for a screen reader.
27. Charts: x-axis labels stay inside the chart (the first and last anchored to the edge) and are dropped where they would overlap, so long money labels no longer clip.
28. Charts: marked lines (plan, likely, P50, P80) keep their labels apart, moving a label left of its line or up a row when two are close.
29. Charts: a marked line outside the runs (the plan, when every run is late) widens the axis so it still shows, instead of silently disappearing.
30. Charts: histograms of whole days bin by whole days (no comb of alternating empty bins), with ticks and marked lines in the middle of a day's bar.
31. Charts: date axes tick on month starts and carry the year when the span passes a year, so "Jan 21" is never read as the wrong year.
32. Charts: count axes end on a round tick at or above the tallest bar, so the peak has a gridline and a number to read it against.
33. Charts: a histogram or S-curve where every run is the same draws one narrow bar in the middle instead of a wall across the axis.
34. Bars: a negative value (an opportunity) runs left of a zero line instead of being drawn as a positive bar of the same length.
35. Bars: the value column widens to fit the longest figure, and long names are cut to the label column's width with the full name on hover.
36. Tornado: a scale under it (its low end, the likely total, its high end), each bar's hover giving the change from likely, and a range that only goes one way drawn only that way.
37. Crews stacked chart: past eight crews, the largest seven keep their colours and the rest share one grey "N others", instead of two crews in the same blue.
38. Crew line: the last day's bar ends at the chart's right edge instead of running past it, the axis gets month ticks between its ends, and over-limit days stay the only red.
39. Charts: new columns helper (bars over time, left to right, capped width) and dateAxis helper; the lines helper keeps its end label inside the chart.
40. Scatter: the P80 lines sit over the dots, the shaded corner says what share of runs it holds, and the axes are named (finish, cost) with short money ticks.
41. Tables: sortable by a click (or Enter) on a heading, numbers as numbers (money, percentages and "<0.1%" included), with aria-sort, for the estimate lines, the risk register and the crews.
42. Tables and tiles: an empty cell shows nothing rather than "null"; a tile can carry its full figure on hover.
43. Estimate panel: the time-and-cost paragraph used the tree's .joint class and rendered as a column of single words; it is now laid out as a paragraph.
44. Estimate panel: says the spread is seeded (the same model gives the same spread every time) and how many runs, and guards the contingency percentage against a zero P50.
45. What-ifs: compared with the estimate's own spread rather than the forecast's, so the difference shown is the risk or driver alone; named as written, and "no change at P80" or "nothing left to vary" when that is so.
46. Month by month: the panel and the screen both spread each package's cost over its working days on the model's calendar (holidays included), every month shown, instead of a hard-coded weekday rule in one and "the month it starts" in the other.
47. Baseline: two lines of the same name add up instead of overwriting, and a line taken out since the baseline counts among what moved most.
48. Estimate screen: P50 and P80 come from the same forecast runs as the panel and Monte Carlo (in the worker for a big plan, redrawn when back), so all three say the same numbers.
49. Estimate screen: tiles show large totals short ($1.64B) with the full figure on hover, and a Not priced tile when parts are left out; plurals fixed ("1 part not priced").
50. Estimate screen: every line shows its quantity in words, its rate per unit (/h for crews), its low-to-high amount and source, includes parts not priced, and sorts by any column.
51. Estimate screen: a new table of allowances and markups in the order applied, with what each is a percentage of and the running total, since order changes the total.
52. Estimate screen: a "what the number rests on" chart (shares by source), matching the panel's bar.
53. Estimate screen: spend month by month as columns over time plus a separate spent-to-date line (no dual axis), with what is and is not spread stated.
54. Estimate screen: single-series bar charts use one colour; colours kept for telling series apart.
55. Monte Carlo: the runs with every sample kept are worked out once per change of code, not on every redraw, so a rebuild with the screen open no longer re-runs 5,000 schedules.
56. Monte Carlo: says the runs are seeded, explains P50, P80 and the contingency between them, and gives each finish tile its days after the plan.
57. Monte Carlo: when the cost is the same in every run, says so (and how to give it a range) instead of a cost histogram that is one wall and a meaningless correlation of −0.00.
58. Monte Carlo: an estimate with no schedule gets its own cost histogram and S-curve, and an estimate with nothing ranged says why there is nothing to show.
59. Monte Carlo: when one package ends every run, says so in a sentence rather than a chart of one bar at 100%.
60. Risk matrix: risks numbered as in the register, bands labelled (chance <10% to 70%+, impact <0.5% to 5%+), each cell's level on hover, risks sharing a cell spread apart, and an accessible summary of how many are high, medium and low.
61. Risk register: a #, level and worth column, opportunities shown as "saves", days with their unit, sortable, and a click opens the risk's line in the code.
62. Risk screen: the expected cost before mitigation beside the cost now, what the spend takes off, and how many open risks have no owner.
63. Crews screen: tiles for the most on site in a day, person-hours, crew cost (and which crews have no rate) and crews over their limit.
64. Crews screen: hours counted on the calendar the same way the estimate counts them, each crew's chart says its peak and days over, and week labels carry the year on a long job.
65. Screens, simple first: Estimate, Monte Carlo, Risk and Crews open on their tiles and one key chart; second charts and long tables (every line, the register, each crew day by day, the S-curves) are folded sections one click away (new fold helper).
66. Key charts are drawn at the width they are shown (up to 880 px), so the one chart is not a small chart blown up with oversized type.
67. Drill-down from tiles: Total and Not priced open every line, P50/P80 open Monte Carlo, Crew time opens Crews, the range opens what moves it; Monte Carlo, Risk and Crews tiles open the chart or table behind them.
68. Drill-down from bars: a package bar opens what it installs part by part with its crew, and a row there selects the part in the model (or the package's line in the code); an area opens its packages; a line opens how it is worked out, with buttons to its code and its parts in the model.
69. Drill-down on risk and crews: a dot on the matrix or a bar of risk worth opens the register and picks out that risk's row; a crew in the crews table opens its days against its limit. Bars and tiles work as buttons by keyboard too.
70. Estimate screen: packages with nothing priced (milestones) are left off "where the money goes" instead of showing as $0.00 bars.

### Xtrůd: site, BIM, requirements and owners (65)

1. GIS: the local frame (geoOf/localOf) now uses the WGS 84 ellipsoid's radii at the anchor, not one sphere; it was 0.14% off (1.4 m in a kilometre), now centimetres as the comment claims.
2. GIS: new gridOf gives the UTM grid's convergence and scale factor at the anchor, so a model can be set out on the survey grid rather than true north.
3. IFC: IfcMapConversion turns the model to grid north (convergence plus turn); it was off by 1.1° at the compound, about a metre 50 m away.
4. GIS: UTM zones follow the grid's exceptions (south-west Norway 32V, Svalbard 31X/33X/35X/37X), and 180° goes in zone 60 rather than a 61st.
5. Site: the corners table keeps every corner on the anchor's zone, so a corner that crosses into the next zone isn't put on a different grid.
6. GIS: hoursText rounds to the minute first, so 5.999 h shows as 6:00, not 5:00 (sunrise, sunset, the solar-time slider).
7. GIS: dms carries rounding, so it never shows 60.00″.
8. GIS: metresBetween uses the Earth's mean radius and clamps asin, so it can't return NaN for near-antipodal points.
9. GIS: clearance also checks the lot's own corners, so a footprint crossing a notch in an L-shaped lot counts as outside even when all four of its corners are inside.
10. GIS: coveredArea works out the exact union strip by strip, where a 250 mm grid had rounded small footprints up.
11. Site: the setback line (the lot moved in by the setback, from insetPolygon) is drawn dotted on the plan.
12. GeoJSON: rings run anticlockwise and closed, as RFC 7946 asks; empty properties are left out; the anchor's turn defaults to 0.
13. KML: rings run anticlockwise, the lot is drawn on the ground, each block carries its class, storey and tag as ExtendedData, and the loss statement now says so.
14. IFC: IfcCartesianPointList3D has one attribute in IFC4 (the TagList came with IFC4.3), so the geometry is valid IFC4 now.
15. IFC: IfcClassification no longer puts '1997' in EditionDate, which must be a date; the source is now given as ASTM E1557 (UniFormat II).
16. IFC: the property set is called Xtrud_Element, because the Pset_ prefix is reserved for buildingSMART's standard sets.
17. IFC: LevelOfDevelopment is written as an IfcInteger, not a label.
18. IFC: RefLatitude and RefLongitude carry their rounding over, so a value never reaches a million millionths or 60 seconds.
19. IFC: STEP strings encode characters beyond the Basic Multilingual Plane as \X4\, so one character comes out as one, not as two halves.
20. BIM: classification order fixed: a heat pump is no longer IfcPump, a solar panel no longer IfcWall, a "Gate Valve" no longer a door, and a "Trailer Door" no longer a proxy.
21. BIM: short words need word boundaries, so a footbridge isn't a footing, a product isn't a duct, a skylight isn't a light and PVC isn't a solar module.
22. BIM: new classes: IfcRamp, IfcFireSuppressionTerminal for sprinklers, fuel tanks under D3010 Energy supply, gates under G2040 and skylights under B3020.
23. BIM: when the kind gives the class, a name that matches the same class more closely refines the UniFormat code (kind "tank" named Propane Tank becomes D3010, not water distribution).
24. BIM: one EQUIPMENT definition is shared by the BIM checks and the Closeout gate; they counted different classes before.
25. BIM checks: two elements with one name, and two storeys with one name, are now flagged; in COBie and IFC they can't be told apart.
26. COBie: the Type sheet has COBie 2.4's 35 columns in order (six were missing from the middle, so readers that go by column position put values under the wrong headings); the sheets are built by heading name.
27. COBie: a Floor sheet, one row per storey with its elevation and height.
28. COBie: a second element with the same name gets a number added rather than overwriting the first; the export with no assembly now says why it can't run.
29. Site: a "Grid north" tile shows how far grid north is from true north, and the scale factor.
30. Site: plan north is described as "turned 20° east of true north" in place of "points 20° (north of true north)", on both the screen and the panel.
31. Site: coverage and the setback count only buildings; site and temporary works (fences on the lot line, the power line, the crane) are no longer flagged as too close.
32. Site: the setback tile counts footprints outside the lot and names the ones too close; the table says how much too close each one is.
33. Site: a "The lot's edges" table gives each edge's bearing from true north and its length, the way a survey gives them, plus the perimeter.
34. Site: coverage no longer divides by a zero lot; numbers use en-CA formatting; the plan SVG has a spoken description.
35. Site panel: shows that day's sunrise, sunset and hours of daylight; the solar-time slider has aria-valuetext; the sun reading is read aloud when it changes.
36. Site: anchoring checks the latitude and longitude ranges before writing a line the model would refuse, and suggests that latitude and longitude are swapped when that looks likely.
37. Site (owner's request): the screen opens on its tiles, the plan and the sun chart; daylight and shadows, the corners, the setback table and the lot's edges are one click deeper, and each tile opens its own detail.
38. BIM: an empty state for an assembly with no components; the Tagged tile counts untagged equipment; "1 kind" in place of "1 kinds".
39. BIM (drill-down): opens on tiles, IFC class and storey; Before handover, UniFormat, LOD and the elements are one click deeper, each IFC class opening to its own elements.
40. Requirements: say how far off each one is ("1 short", "18 over", "100 to spare"), rounded the same way as the numbers beside it.
41. Requirements: a measure that can't be taken says which one and why (no schedule, no crew sizes, nothing built), where it used to say only "can't be measured yet".
42. Requirements: a rule that throws or returns Infinity says so and gives the basis; a requirement with a need but no have (or the reverse) says which is missing.
43. Requirements: a need names the ones beneath it that hold it back ("not met: R-201, R-203; open: R-205, R-206").
44. Requirements: a `from` that points at an id that doesn't exist is reported on the requirement itself, and as a hint on its line with a did-you-mean.
45. Requirements: a misspelt `passed` status or `verify` method gives a hint on its line with the nearest correct word, and stays open (it can't count as met). The same applies to checks.
46. Requirements: an unknown measure is an error that names the measures available and the nearest one.
47. Requirements: two requirements with one id get a hint on the second one's line.
48. Requirements: peak workers from a schedule with no crew sizes is now "can't be measured", not 0 (0 had read as "none needed").
49. Requirements: live updates are throttled rather than debounced, so R-105's clearance follows the boom while the lift plays; before, it only updated once the boom stopped.
50. Requirements: the panel and screen redraw only when a status or reason changes, keeping the scroll position and avoiding jank while playing; a rebuild still re-tints.
51. Requirements: the red tint no longer wipes the selection highlight, and closing the panel puts the selection back instead of clearing every highlight.
52. Requirements: each requirement line is a keyboard button (Enter or Space) with a spoken label; the status chip has an aria-label; a model with one requirement says "the requirement met".
53. Requirements: components are named as the code names them (washrooms, johns 1), not by the engine's names (Washroom Trailer<1>), in the lines, matrix, CSV and toast.
54. Requirements matrix: a signed Margin column; ids no longer wrap at the hyphen; text that starts with a number is no longer right-aligned; "not met" in bold.
55. Requirements CSV: UTF-8 with a BOM and CRLF line endings so spreadsheets open it correctly; adds kind, at-most, margin, basis, note and line columns; rounds numbers; text that a spreadsheet would read as a formula is kept as text.
56. Requirements (drill-down): the screen opens on tiles and the by-source bars. Clicking a source opens its requirements, each line shows what it is about, and clicking a line takes the view to those components. Not met, Open, the needs tree and the matrix are one click deeper. In the panel, each source group can be collapsed; all-met groups start closed and stay as you leave them.
57. Owners: every decision on the record is listed, including ones that aren't a phase gate (the compound's layout decision was invisible).
58. Owners: a decision made by someone with no approval limit on record, or a "go" given with criteria not met, is flagged.
59. Owners: approval routing reports a chain of authority that loops, a role with no limit on record, and "set a limit for X", in place of "—" or "no one".
60. Owners: overdue actions come first, with how many days overdue; due dates show the year when it isn't this year.
61. Owners: an action about a requirement shows that requirement's current status, and offers to close it once the requirement is met.
62. Owners: a "Requirements not met" list shows each one's action and owner; "an action for each requirement not met" is now a Planning gate criterion (warehouse unaffected).
63. Owners: an empty state shows how to give owners, limits and actions; the phase line counts its criteria met; the over-limit tile names who approves; gate ticks are read out as met or not yet.
64. Owners (drill-down): opens on tiles and the phase gates; approval limits, actions, requirements not met, decisions and sessions are one click deeper, each with a one-line summary.
65. Tests: a new block covers the grid, the ellipsoid, zones, rounding, the union and notched lots, ring direction, KML, classification, every IFC entity's IFC4 attribute count with unique GlobalIds, the COBie columns, margins, reasons, typo hints, live updates while playing, keyboard access, owners' routing and criteria, and the drill-downs. The existing GIS, requirements and owners tests now open the drills before reading.

### Sprout, the language (55)

1. Compile speed: a program, or a cell of names that takes no input, is run from its slots, so its code is written once, not twice (four times for a module inside a program); compiling every example and library file went from 1.3 s to 0.6 s, 2.9 s to 0.8 s with the engine's own compile, and SilverEye's code from 1.8 MB to 0.86 MB.
2. Tokenizer speed: literal patterns are sticky and tried only where their first character fits, so a plain word tries two patterns instead of nine and the rest of the line isn't copied (lexLiteral time down about 80%, checked identical at 663,580 positions).
3. Tokenizer: a line further out than the first line threw a JavaScript TypeError; it is now a Sprout error with its line.
4. Indent errors: "doesn't line up" now gives this line's indent and the indents above it could line up with, and says a tab counts as 2.
5. Parser: `: 3` with nothing before it was reported on line 0 (or the line above); it is reported on its own line, with "write name : value".
6. Parser: what can't go before `:` says why: two words (join with -, or use `with` to add a field), a name in quotes, a number.
7. Parser: a number or quoted text before `|` says how to give an input a default instead.
8. Parser: a stray `]` or `)` names the bracket that is open, or says nothing is open.
9. Strings: a string inside a string's `[ ]` now says to name the inner text first, instead of only "needs a ]".
10. Names bound twice: the error gives the line of the first one and says why, instead of citing "decision 13" (Xtrůd's clash text still matches).
11. Unknown words: words from other languages (if, while, function, return, let, null, this, len, map, &&, ==, **) get the Sprout way of saying them.
12. Unknown words: numbers written another way (.5, 1e5, 1_000) say how Sprout writes them.
13. Unknown words: a sum with no spaces (1/3, x+1), -x and p.x say what to write; kebab-case names are left alone.
14. Missing methods: names other languages use (max, min, map, filter, reduce, size, contains, toUpperCase, avg, head, **) offer the Sprout word, only when the value knows it, so the editor's "Use ..." fix works.
15. A cell's name after a number (`5 double`, `5 clamp [0, 3]`) said "5 doesn't know [cell]" with no line; it now names the word, the line, and how to call the cell.
16. Operators a value lacks (`"abc" + 1`) were two messages, the second about the false the first gave; now one, with what to use (.. for text, repeat, number, each for a list).
17. "false doesn't know ..." now says where false usually comes from (a missing field, or a miss earlier on).
18. "isn't a number" names the word that wanted one (+, %, range, noise, pow, atan2, round-to, percentile, between); `%`, `min` and `max` now check their right side like the other operators.
19. Text compares only with text: `"a" < 3` was a quiet false from JavaScript's comparison; it is now a miss that says so.
20. Text has `<=` and `>=`, which were missing beside `<` and `>`.
21. keep's test giving something other than true or false said "1 doesn't know keep" (as if 1 lacked a method); it now says the test gave a number, once rather than once per item.
22. The standard words' tests (take-while, find, share, drop-while...) use the same message.
23. Standard words given the wrong kind of value (drop, scan, to, text words, chunk words, sum-by) say what they need, instead of "x doesn't know drop".
24. fold and times given the wrong thing say what they take; `[1, 2] fold [0]` was a silent false.
25. sort of a mixed list points to sort-by.
26. A lint names an operator that ends a line with nothing on its right (it gave a waiting method silently).
27. The lint for `_` in a cell that names its inputs now gives the line and says to use the input's name.
28. Running out of stack is said in Sprout's words (S.errorText), with how to write the call as a loop; used by the editor, Greenhouse and run3.js.
29. run3.js: a usage line, the error's line number, and a failing exit code.
30. Greenhouse loaded code-tools.js but never used it: its error bar now explains the error in plain words and offers code-tools' fix as a button (checked in the browser: the fix closes the bracket and the program runs).
31. code-tools explains "bound twice" and running out of stack.
32. Game layer: hot-swapping a game whose start isn't a record crashed in the swap; such a start is now kept unless it changed.
33. Game layer: swapping in code with no start crashed partway; it now says so before anything changes.
34. Game layer: a state that isn't a record is said once on the first tick, instead of being turned quietly into text by the dt and clock laid over it.
35. Game layer: rewinding past the end or replaying the last frame threw a TypeError; it now names the frames there are.
36. Game layer: a draw that isn't a cell says what it should be; a missing start or update shows one to write.
37. Numbers: asin, acos, log10, log2 and trunc, the obvious gaps beside sin, cos, log and floor.
38. `1 to (1 / 0)` hung for ever; an endless end is now a miss.
39. solve with a cell that gives no number threw a JavaScript error that stopped the program; it is now a miss and gives false.
40. List words given something other than a list (zip, weighted-mean, interpolate's rows) crashed with a TypeError; they now say so and go on.
41. csv read handles quoted values with commas and "" inside them, as spreadsheets write them (it said they weren't handled); csv fields splits one line.
42. csv write quotes a value that holds a comma, quote or line break.
43. Tail calls: `f n` in tail position, with n a name, wasn't a tail call (only f (n) and f [n] were), so such a loop ran out of stack after a few thousand turns; it now runs in flat stack.
44. graph order, cheapest, path and loop went round for ever or ran out of stack on input that isn't a list of edges; they finish.
45. grid's searches stop on a frontier that isn't a list.
46. integers: finite, the check they share; gcd, factors, digital-root and collatz hung on text, endless or fractional input and now give false.
47. league bracket, shop offers, spline bezier and sets picks hung or ran out of stack on the wrong kind of input; they finish (bezier, like graph loop, was caught by the else catch of decision 74, and both now use cond).
48. Tests: `SPROUT3_CORE_ONLY=1 node test.js` crashed at the first speed note; kernel-only checks are skipped and counted, and the core's 377 pass.
49. Messages quote text, so `"Pip has " doesn't know +` reads clearly, and a long value is cut without a dangling space.
50. Guide: a short section, "When Sprout doesn't understand", with three real messages (checked) and how to read one.
51. The lint for more values than names names the cell's inputs and says the rest are left out.
52. Design document and spec.md: decision 160 records the behaviour changes (tail calls with a name, programs run from slots, text comparison) and the rest; the test counts at the top are current.
53. Tests: run-from-slots behaviour (order of effects, fresh runs, last part, left, code written once).
54. Tests: 24 checks of the new errors and misses, with their lines and advice.
55. Tests: the game layer fixes, the new number words, and every library hang found by calling all 601 library words and every built-in method with awkward values (0 throw or hang now).

### The site, the shell, the models and the walkthrough (57)

1. Home: the walkthrough button said "Walk through the fourplex" but the walkthrough is the site offices; it now names the model it opens.
2. Home: one h1 (the site line) with the Xtrůd and Bootcamp cards as h2s, where there was no page heading and an h3 under the Bootcamp's h1; screen readers and search engines get a sensible outline.
3. Home: a real meta description, canonical link and full Open Graph details (title, description, URL, type, image size), so shared links and search results say what the site is.
4. Home: width and height on the two card icons, so the cards don't jump as the images load.
5. Home: footer links to Download and RSS, as the other pages have.
6. Home, About, Download: Xtrůd is in the site menu (it was in no menu anywhere); the menu still fits a 320 px phone.
7. Home, About, Download, Bootcamp, Xtrůd: preconnect to fonts.gstatic.com as well as the stylesheet host, so the web fonts start sooner.
8. About: a description and Open Graph title that say what the page is ("What TaskIAP is." before), and og:type website.
9. About: the journal, the Bootcamp and the game (Scope Creep, which "the game" left unnamed and unlinked) are links.
10. About: the privacy paragraph was wrong for TaskIAP Interactive Planning ("Nothing you do on the site is sent anywhere"); it now says plainly what leaves the browser and how.
11. About: a link to the Xtrůd walkthrough beside "Read the journal", so the page ends on both ways in.
12. Download: a file that fails to fetch is retried twice, a moment apart, so one dropped request on a flaky connection doesn't leave a page out of the zip.
13. Download: when files still couldn't be fetched, the finished message says how many and which, instead of quietly making an incomplete zip.
14. Download: the button says "Building the zip…" while it works, and the browser asks before the page is left mid-build.
15. Download: in the downloaded copy (opened from a file) the button used to fail with "Failed to fetch"; it now says this is the copy and links to the live page for the latest.
16. Download: the size starts at the real figure (about 7 MB, not 20 then 7), the status line is announced to screen readers, and the progress bar has a label; errors say to check the connection and try again.
17. Download zip: START HERE.html has a language and viewport, and the README is accurate about what a planning session sends.
18. Journal search: the words go into the address (?q=), so a search can be shared or come back to, and a link with ?q= opens with the results.
19. Journal search: Esc clears the box and / jumps to it from anywhere on the page; more than 40 hits says only the first 40 are shown.
20. Journal search: if the index can't load, it says so and leaves the full listing showing, instead of nothing at all.
21. Journal template: rewritten to match the posts as built now (the old one described a different design, self-hosted hand fonts and a posts.js the site no longer uses), with the current head, inline CSS, crumbs, doodle rules, sources, topics, related posts and post links.
22. Bootcamp: pinch zoom works again (maximum-scale=1 stopped it), an accessibility failure on phones.
23. Bootcamp: a meta description, canonical link and Open Graph details, and a title that says it is free PMP exam practice.
24. Bootcamp: white text on the red buttons and badges (4.9:1) instead of near-black (3.8:1), the striped "real" tag keeping its dark text.
25. Xtrůd page: a title and description that say what it is now (the schedule, the estimate and the codes, not only "SolidWorks-style CAD"), a canonical link and Open Graph details; no longer claims "works offline" where there is no service worker.
26. What's new: the card ran off the top of a desktop window and hid its own header and close button; it now fits the window and scrolls, with the header kept in view.
27. What's new: Esc puts it away.
28. What's new: it no longer vanishes after 30 s from under someone reading it or tabbing through it.
29. What's new: "The walkthrough, new" opened the walkthrough twice (once itself, once from the hash change).
30. Share: a link copied in the walkthrough pointed at the hinged bracket (the walkthrough's old model); it now points at the featured model.
31. Walkthrough: F8 on the last step finishes it, as Finish does, instead of typing the last step in again.
32. Walkthrough: on a phone the card started half below the screen with Next out of reach; it now scrolls fully into view at each step.
33. Walkthrough: the current step's dot carries aria-current, the card is a labelled region, and its text is announced as it changes.
34. Walkthrough cards: a section heading with nothing after its title gave the title twice ("What follows from the numbers above. What follows from the numbers above."); the builder now leaves it out.
35. Walkthrough cards: section headings in the featured model reworded with a title and a description (the hoarding, propane and extinguishers, the OHSA, what is not drawn, what follows), so the cards read as title plus detail rather than the title again.
36. Walkthrough cards: "Press P …" was followed by "Press Play (or P) …"; when the section already says how to play, the card says what glows instead.
37. Walkthrough cards: the plan step explained CPM twice; when the section names CPM, the card gives only what to try.
38. Walkthrough cards: the first card says how to move on (Next or F8, and the dots), which nothing said.
39. Walkthrough cards: the step that places the model on Earth points to the Site button, and the step on who decides points to the Owners screen, the two places to look for what those sections add.
40. Walkthrough cards: "5 more, each weighed…" now says "5 more requirements".
41. Compound model: "300 of compacted gravel" now says 300 mm.
42. House model: a find-and-replace had turned "wall" into "wall-thickness" in five comments ("a sliding glass wall-thickness"); fixed.
43. Blank model: shows two lines to try (a hole and a cut, both building cleanly) and where to find more (click a face, F1, Ctrl+K), instead of "Shapes, then extrude, cut, revolve, fillet …".
44. Help: a Questions section that answers what people ask first: where to start, where work is kept, how to get back to the original, units, offline and firewalls, getting a model into other software, and whether it is accurate enough to build from.
45. Help: the finder looks through the questions and the keys as well as the word list, opens a matching question, and says when nothing matches.
46. Help: Esc closes it even from its finder (it did nothing there before).
47. Help: the keys list had Ctrl+S twice and lacked R (requirements), W (schedule), P (play) and F1; fixed.
48. Help: the sheet is titled "Help" (it said "Xtrůd"), the "Jump to" links were default blue on dark grey and are now readable, Questions is in the jump list, and the finder no longer crowds the title.
49. Help: two long rows had sentences starting in lower case ("links as P6 has them", "a part's price"); capitalized.
50. ⋯ menu: works from the keyboard: opening it with Enter focuses the first item, the arrow keys, Home and End move, Esc closes it back to ⋯, Tab leaves it.
51. ⋯ menu: its items are menu items and ⋯ says it opens a menu (aria-haspopup, aria-controls), for screen readers.
52. Find palette: rows are options with the one under the arrows named as active, so a screen reader follows the arrows.
53. Find palette: closing it puts the focus back where it was; "Nothing matches" suggests > for commands.
54. Screens: the arrow keys move along the screen tabs, and the views under a screen (Both, Code, Model …) say which is on.
55. Customize: the presets say which is on (aria-pressed), the panel said ⌘K where every other place says Ctrl+K, and closing it puts the focus back.
56. Layers page: a canonical link and Open Graph details, section jumps land below the sticky bar instead of under it, and the footer links back to TaskIAP.
57. Tests: new checks for the keyboard shell (What's new, the ⋯ menu, F1 help with its questions and finder, Esc from the finder, the palette's active row) and for the walkthrough (no card repeats its title, the current dot is marked, a link shared from it opens the featured model, the first card says how to move on, F8 on the last step finishes).

### Coordination
- The site offices no longer freeze: the view draws only on change, lightens itself on a slow device, and the editor skips painting lines out of sight.
- Right-click: Xtrůd's own menu everywhere, with copy, paste, save a chart as a picture, a table for a spreadsheet.
- The TaskIAP CORE: the system around the model (see below).

## TaskIAP is the system; Xtrůd is the model

CORE (/workspace/) is a demonstration of the system around the model: one fictional portfolio, every record
linked both ways, each app a configuration over one register engine. Not production software; every app says so.
- **Overview:** Home (what needs attention, ranked), Metrics (EVM, PPC, RFI age, requirements by source, safety, actions, commitments, risk exposure), the portfolio schedule (every project on one timeline, people across projects).
- **Model (6D):** the site offices' components from Xtrůd (3D), each with the activity that installs it (4D), its cost (5D) and the rest of the project about it (6D): its requirements, RFIs, risks, actions and commitments; the scope picture beside them; Show opens Xtrůd with it lit, and Xtrůd's right-click opens a component's record here.
- **Scope and plan:** the WBS down through Advanced Work Packaging (CWA, CWP, EWP, PWP, IWP, path of construction), the schedule, requirements, assumptions, decisions.
- **Design and engineering:** design packages, RFIs, submittals.
- **Delivery:** the action log, meetings with minutes (each decision and action a record), issues, inventory, permits.
- **Commercial:** commitments against budget, changes, the risk register with its heat map.
- **Safety and quality:** safety observations and incidents, the punch list.
- **Knowledge:** lessons learned, procedures (SOPs).
- **Relationships (CRM):** organizations, contacts, opportunities, interactions.
