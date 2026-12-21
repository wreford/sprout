title : "Portfolio schedule"

kind : "app"

requires : []

about : "Harbour Island on one timeline, area by area (decision 148): each area of the project (a node at the top of its WBS, in its order) is one bar from its first activity's start to its last one's stored planned finish (its activities as the store keeps them), the baseline under it, its milestones as diamonds (filled when done), and how far its finish is from the baseline in working days. Today is the line. Zoom by quarter or month. Tap an area to open Schedule on it, its activities alone. Read-only, as 1.0's is. The project's home draws its chart: the milestones ahead of the project in view, taller when nearer."

#examples-are-cores : "two of the island's areas, a node under one, a few activities and milestones as the store gives them (trimmed)"
examples :
  projects : [[id : "harbour-island", title : "Harbour Island", start : "2024-03-04", finish : "2031-06-30"]]
  wbs : [[id : "harbour-island-terminal", parent : "harbour-island", name : "Marine terminal", seq : 3], [id : "harbour-island-terminal.1", parent : "harbour-island-terminal", name : "Piers and breakwater", seq : 1], [id : "harbour-island-general", parent : "harbour-island", name : "General conditions", seq : 9], [id : "harbour-island-airfield", parent : "harbour-island", name : "Airfield and helipad", seq : 8]]
  milestones : [[id : "milestone-harbour-island-terminal-1", project : "harbour-island", wbs : "harbour-island-terminal", title : "Piers complete", date : "2026-11-27", done : true], [id : "milestone-harbour-island-terminal-3", project : "harbour-island", wbs : "harbour-island-terminal", title : "First ferry", date : "2027-07-05"], [id : "milestone-harbour-island-general-1", project : "harbour-island", wbs : "harbour-island-general", title : "Site offices open in the north-east corner", date : "2027-05-03"]]
  activities : [[id : "activity-hi-piers", project : "harbour-island", wbs : "harbour-island-terminal.1", start : "2026-02-02", finish : "2026-11-27", pct : 100, bstart : "2026-02-02", bfinish : "2026-11-27"], [id : "activity-hi-terminal-building", project : "harbour-island", wbs : "harbour-island-terminal.1", start : "2026-11-02", finish : "2027-06-18", pct : 70, bstart : "2026-11-02", bfinish : "2027-06-11"], [id : "activity-hi-site-offices", project : "harbour-island", wbs : "harbour-island-general", start : "2027-04-14", finish : "2027-04-30", pct : 40, bstart : "2027-04-14", bfinish : "2027-04-30"]]

start :
  today : "2027-04-19", view : [project : "harbour-island", projects : [], portfolios : []], projects : [], nodes : [], milestones : [], acts : [], zoom : "quarter"

#field-or : "a record's field, or d when it hasn't one or it's empty"
field-or : [a k d | v : (a get k), if (v = none or (v = "")) [d, v]]

#first-or-last : "the earliest of some dates (sort [x y | x < y]), or the latest (sort [x y | x > y])"
earliest : [ds | ds sort [x y | x < y] 1]
latest : [ds | ds sort [x y | x > y] 1]

#under : "a WBS node's id and the ids of every node under it"
under : [nodes id | walk : [at seen | if (at is-in seen) [seen, nodes keep [n | n get "parent" = at] fold [seen .. [at], [so-far n | walk [n id, so-far]]]]], walk [id, []]]

#relevant-nodes : "retain only the WBS nodes addressed by scheduled work, and the ancestors of those nodes; match exact IDs, not name prefixes. No scan of unrelated descendants."
relevant-nodes : [nodes ids |
  gather : [wanted kept depth |
    if (wanted count = 0 or (depth >= (nodes count))) [kept,
      (key : "|{wanted join "|"}|", selected : (nodes keep [n | key includes "|{n id}|"]), seen : (kept .. selected each [n | n id]), parents : (selected each [n | n get "parent" else ""] keep [p | p != "" and (p is-in seen = false)] unique), gather [parents, kept .. selected, depth + 1])]
  ]
  gather [ids unique, [], 0]
]

#the-areas : "the areas of the project in view: the nodes at the top of its WBS, in the WBS's order"
areas-of : [s | s nodes keep [n | n get "parent" = (s view project)] sort-by [n | field-or [n, "seq", 0]]]

#one-area : "an area as one bar: from its first activity's start to its last one's finish (as the store keeps them), its baseline the same from the activities' baseline dates, the variance in working days, the share done (its activities' working days, weighted), its milestones as diamonds; a tap opens Schedule on it; none when it has no activities"
bar-of :
  s area |
  inside : under [s nodes, area id]
  as : (s acts keep [a | a get "wbs" else "" is-in inside])
  if (as count = 0)
    none
    (
      st : earliest (as each [a | a start])
      fin : latest (as each [a | a finish])
      bst : earliest (as each [a | field-or [a, "bstart", a start]])
      bfin : latest (as each [a | field-or [a, "bfinish", a finish]])
      len : [a | weekdays working-days [a start, a finish] max 1]
      total : (as fold [0, [t a | t + (len a)]])
      done : (as fold [0, [t a | t + (len a * (field-or [a, "pct", 0]) / 100)]])
      pct : (done * 100 / total + 0.5 floor)
      v : (weekdays index fin - (weekdays index bfin))
      ms : (s milestones keep [m | m get "wbs" else "" = (area id)] sort [x y | x date < (y date)])
      said : (if (v = 0) ["on the baseline", if (v > 0) ["{v} working days past the baseline", "{0 - v} working days ahead of the baseline"]])
      [id : area id, name : area name, start : st, finish : fin, bstart : bst, bfinish : bfin, variance : v, pct : pct, critical : false, milestone : false, after : [], marks : (ms each [m | [m date, m title, field-or [m, "done", false]]]), go : "schedule.html?show={area id}", tip : "{area name}: {st ddmmmyyyy} to {fin ddmmmyyyy}, {pct}% done; baseline finish {bfin ddmmmyyyy}, {said}. Tap to open Schedule on it."]
    )

#the-rows : "the timeline's rows: the project in view as a heading, then its areas with work on the schedule, in the WBS's order"
rows-of :
  s |
  here : (s projects keep [p | p id = (s view project)])
  mine : (in-view [s acts, s view])
  relevant : relevant-nodes [s nodes, (mine each [a | a get "wbs" else ""])]
  t : s .. [nodes := relevant, acts := mine]
  bars : (areas-of t each [a | bar-of [t, a]] keep [r | r != none])
  if (here count = 0) [[], [[id : (here 1 id), name : (here 1 title), group : true]] .. bars]

#first-open : "CORE's project, its WBS, milestones and activities, today and the project in view"
opened : [s e | s .. [today := e today, view := (e project view-of), projects := "projects" records, nodes := "wbs" records, milestones := "milestones" records, acts := "activities" records]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "zoom", state .. [zoom := event is]
    any, state

#spark-chart : "spark-chart [heights, labels]: a small chart for the project's home's tile, drawn as the home draws the finish: one bar a height (0 to 8), then a quiet row of short labels naming the ends or the buckets; an empty spark saying Nothing yet when no bar has a height"
spark-chart :
  hs labels |
  if (hs keep [h | h > 0] count = 0)
    column [row [] .. [class : "spark"], row [label "Nothing yet" .. [class : "quiet"]] .. [class : "quiet"]]
    column [row (hs each [h | label "" .. [class : "b h{h}"]]) .. [class : "spark"], row (labels each [t | label t .. [class : "quiet"]]) .. [class : "quiet"]]
#chart : "the milestones ahead of the project in view, for the project's home's tile: one bar a milestone, the nearest first, eight at most, taller when nearer (8 within the week, one less each week away, 1 at seven weeks or more), then the first and last dates; Nothing yet when none is ahead"
chart :
  s |
  ahead : (in-view [s milestones, s view] keep [m | m date >= (s today) and (m get "planningDetail" != true)] sort-by [m | m date] take 8)
  spark-chart [ahead each [m | 8 - (s today days-to (m date) / 7 floor) max 1], if (ahead count > 1) [[ahead 1 date ddmmmyyyy, ahead last date ddmmmyyyy], ahead each [m | m date ddmmmyyyy]]]

draw :
  s |
  rs : rows-of s
  bars : (rs keep [r | r get "group" = none])
  late : (bars keep [r | r variance > 0] count)
  column
    row [heading title, chip "{bars count} area{if (bars count = 1) ["", "s"]}", if (late > 0) [chip "{late} past the baseline" .. [class : "late"], nothing], today-label (s today)]
    if (bars count = 0) [para "No areas with work on the schedule.", gantt [rows : rs, zoom : s zoom, today : s today, sel : "", fixed : true, head : "Area", zooms : ["quarter", "month"], pinch : [on : "zoom"]]]
    para "Each bar runs from an area's first activity to its stored planned finish; the line under it is the baseline, and the days after it how far the finish is from the baseline (red: past it). Diamonds are milestones, filled when done. The line is today. Tap an area to open Schedule on it. Change scale or pinch to zoom." .. [class : "quiet"]

#tests-run-the-update : "from the island's records above: the rows (the project, then its areas with work, in the WBS's order), an area's forecast against its baseline, the share done, its milestones, the zoom, the home's chart"
s0 : start .. [projects := examples projects, nodes := examples wbs, milestones := examples milestones, acts := examples activities]
tests :
  rows-of s0 each [r | r id] = ["harbour-island", "harbour-island-terminal", "harbour-island-general"]
  (r : (rows-of s0 2), [r start, r finish, r bfinish, r variance, r pct, r go]) = ["2026-02-02", "2027-06-18", "2027-06-11", 5, 87, "schedule.html?show=harbour-island-terminal"]
  rows-of s0 2 marks = [["2026-11-27", "Piers complete", true], ["2027-07-05", "First ferry", false]]
  rows-of (s0 .. [acts := []]) each [r | r id] = ["harbour-island"]
  (update [s0, [on : "zoom", is : "month"]]) zoom = "month"
  [(draw s0) 1 1 text, (draw s0) 1 2 text] = ["Portfolio schedule", "2 areas"]
  (c : chart s0, [c 1 count, c 1 1 class, c 1 2 class, c 2 2 text]) = [2, "b h6", "b h1", "05JUL2027"]
  (chart start) 2 1 text = "Nothing yet"
  (relevant-nodes [examples wbs, ["harbour-island-terminal.1"]] each [n | n id]) = ["harbour-island-terminal.1", "harbour-island-terminal"]
