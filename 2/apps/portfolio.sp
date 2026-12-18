title : "Portfolio schedule"

kind : "app"

requires : []

about : "1.0's Portfolio schedule: every project of the portfolio on one timeline, grouped by portfolio. Each project is one bar from its start to its forecast finish (its activities as the store keeps them, never before the project's own finish), the baseline under it, its milestones as diamonds (filled when done), and how far its finish is from the baseline in working days. Today is the line. Zoom by quarter or month. Tap a project to open its Schedule with it in view; tap a portfolio to see only its projects. Read-only, as 1.0's is. The project's home draws its chart: the milestones ahead of the project in view, taller when nearer."

#examples-are-cores : "two of CORE's portfolios, three of its projects, a few milestones and activities as the store gives them (trimmed)"
examples :
  portfolios : [[id : "capital-projects", title : "Capital projects"], [id : "project-office-construction", title : "Project Office Construction"]]
  projects : [[id : "lakeview-warehouse", title : "Lakeview Warehouse", portfolio : "capital-projects", start : "2027-04-01", finish : "2027-10-29"], [id : "sunfield-fourplex", title : "Sunfield Fourplex", portfolio : "capital-projects", start : "2027-03-01", finish : "2027-05-21"], [id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction", start : "2027-03-23", finish : "2027-05-03"]]
  milestones : [[id : "milestone-sunfield-fourplex-1", project : "sunfield-fourplex", title : "Substantial completion", date : "2027-04-30", done : true], [id : "milestone-sunfield-fourplex-2", project : "sunfield-fourplex", title : "Deficiencies closed", date : "2027-05-21"]]
  activities : [[id : "activity-pad", project : "riverside-tower-site-offices", start : "2027-04-06", finish : "2027-04-13", pct : 100, bstart : "2027-04-06", bfinish : "2027-04-13"], [id : "activity-open", project : "riverside-tower-site-offices", start : "2027-05-03", finish : "2027-05-10", pct : 0, bstart : "2027-04-29", bfinish : "2027-05-03"], [id : "activity-steel", project : "lakeview-warehouse", start : "2027-04-19", finish : "2027-06-04", pct : 50, bstart : "2027-04-19", bfinish : "2027-05-28"]]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], projects : [], portfolios : [], milestones : [], acts : [], zoom : "quarter"

#field-or : "a record's field, or d when it hasn't one or it's empty"
field-or : [a k d | v : (a get k), if (v = none or (v = "")) [d, v]]

#first-or-last : "the earliest of some dates (sort [x y | x < y]), or the latest (sort [x y | x > y])"
earliest : [ds | ds sort [x y | x < y] 1]
latest : [ds | ds sort [x y | x > y] 1]

#what's-in-view : "the projects the timeline shows: every one with everything in view; a portfolio's own; for a project, its portfolio's, the project picked out; a project in no portfolio (Harbour Island) stands alone, as its own group"
group-of : [p | field-or [p, "portfolio", p id]]
portfolio-of : [s | c : (s view project), here : (s projects keep [p | p id = c]), if (here count > 0) [group-of (here 1), c]]
shown : [s | c : portfolio-of s, if (c = "ALL") [s projects, s projects keep [p | group-of p = c]]]

#one-project : "a project as one bar: from its start (or its first activity's, if sooner) to its forecast finish (its own finish, or its last activity's if later), its baseline the same from the activities' baseline dates, the variance in working days, the share done (its activities' working days, weighted; one with none, all done once its finish has passed), its milestones as diamonds; a tap opens its Schedule"
bar-of :
  s p by |
  as : (by get (p id) else [])
  st : earliest ([p start] .. (as each [a | a start]))
  fin : latest ([p finish] .. (as each [a | a finish]))
  bst : earliest ([p start] .. (as each [a | field-or [a, "bstart", a start]]))
  bfin : latest ([p finish] .. (as each [a | field-or [a, "bfinish", a finish]]))
  len : [a | weekdays working-days [a start, a finish] max 1]
  total : (as fold [0, [t a | t + (len a)]])
  done : (as fold [0, [t a | t + (len a * (field-or [a, "pct", 0]) / 100)]])
  pct : (if (total = 0) [if (fin < (s today)) [100, 0], done * 100 / total + 0.5 floor])
  v : (weekdays index fin - (weekdays index bfin))
  ms : (s milestones keep [m | m project = (p id)] sort [x y | x date < (y date)])
  said : (if (v = 0) ["on the baseline", if (v > 0) ["{v} working days past the baseline", "{0 - v} working days ahead of the baseline"]])
  [id : p id, name : p title, start : st, finish : fin, bstart : bst, bfinish : bfin, variance : v, pct : pct, critical : false, milestone : false, after : [], marks : (ms each [m | [m date, m title, field-or [m, "done", false]]]), go : "schedule.html?project={p id}", tip : "{p title}: {st ddmmmyyyy} to {fin ddmmmyyyy}, {pct}% done; baseline finish {bfin ddmmmyyyy}, {said}. Tap to open its Schedule."]

#the-rows : "the timeline's rows: the projects in no portfolio first, then a heading for each portfolio with projects in view and its projects, earliest start first"
rows-of :
  s |
  ps : shown s
  by : (s acts group [a | a project])
  alone : (ps keep [p | group-of p = (p id)] each [p | bar-of [s, p, by]] sort [x y | x start < (y start)])
  alone .. (s portfolios each [f | mine : (ps keep [p | group-of p = (f id)]), if (mine count = 0) [[], [[id : f id, name : f title, group : true]] .. (mine each [p | bar-of [s, p, by]] sort [x y | x start < (y start)])]] fold [[], [t r | t .. r]])

#first-open : "CORE's portfolios, projects, milestones and activities, today and the project in view"
opened : [s e | s .. [today := e today, view := (e project view-of), portfolios := "portfolios" records, projects := "projects" records, milestones := "milestones" records, acts := "activities" records]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is]]
    "pick", state .. [view := state view .. [project := event id]]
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
  ahead : (in-view [s milestones, s view] keep [m | m date >= (s today)] sort-by [m | m date] take 8)
  spark-chart [ahead each [m | 8 - (s today days-to (m date) / 7 floor) max 1], if (ahead count > 1) [[ahead 1 date ddmmmyyyy, ahead last date ddmmmyyyy], ahead each [m | m date ddmmmyyyy]]]

draw :
  s |
  rs : rows-of s
  bars : (rs keep [r | r get "group" = none])
  late : (bars keep [r | r variance > 0] count)
  column
    row [heading title, chip "{bars count} project{if (bars count = 1) ["", "s"]}", if (late > 0) [chip "{late} past the baseline" .. [class : "late"], nothing], today-label (s today)]
    project-pick (s view)
    segments [[["quarter", "Quarter"], ["month", "Month"]], s zoom, [on : "zoom"]]
    if (bars count = 0) [para "No projects with this in view.", gantt [rows : rs, zoom : s zoom, today : s today, sel : (s view project), fixed : true, head : "Project", zooms : ["quarter", "month"], tap : [on : "pick"], pinch : [on : "zoom"]]]
    para "Each bar runs from a project's start to its forecast finish; the line under it is the baseline, and the days after it how far the finish is from the baseline (red: past it). Diamonds are milestones, filled when done. The line is today. Tap a project to open its Schedule; tap a portfolio to see only its projects. Pinch or use Quarter and Month to zoom." .. [class : "quiet"]

#tests-run-the-update : "from CORE's records above: the rows grouped by portfolio, a project's forecast against its baseline, the share done, milestones, a portfolio picked, the zoom"
s0 : start .. [portfolios := examples portfolios, projects := examples projects, milestones := examples milestones, acts := examples activities]
tests :
  rows-of s0 each [r | r id] = ["capital-projects", "sunfield-fourplex", "lakeview-warehouse", "project-office-construction", "riverside-tower-site-offices"]
  (r : (rows-of s0 5), [r start, r finish, r bfinish, r variance, r pct, r go]) = ["2027-03-23", "2027-05-10", "2027-05-03", 5, 50, "schedule.html?project=riverside-tower-site-offices"]
  (r : (rows-of s0 3), [r finish, r variance, r pct]) = ["2027-10-29", 0, 50]
  rows-of s0 2 marks = [["2027-04-30", "Substantial completion", true], ["2027-05-21", "Deficiencies closed", false]]
  rows-of (update [s0, [on : "pick", id : "project-office-construction"]]) count = 2
  rows-of (s0 .. [view := s0 view .. [project := "lakeview-warehouse"]]) count = 3
  (update [s0, [on : "zoom", is : "month"]]) zoom = "month"
  (draw s0) 1 1 text = "Portfolio schedule"
  (c : chart (s0 .. [view := s0 view .. [project := "sunfield-fourplex"]]), [c 1 count, c 1 1 class, c 1 2 class, c 2 2 text]) = [2, "b h7", "b h4", "21MAY2027"]
  (chart start) 2 1 text = "Nothing yet"
  (s : s0 .. [projects := examples projects .. [[id : "island", title : "Island", start : "2027-01-04", finish : "2031-06-30"]]], [rows-of s each [r | r id], rows-of (s .. [view := s view .. [project := "island"]]) each [r | r id]]) = [["island", "capital-projects", "sunfield-fourplex", "lakeview-warehouse", "project-office-construction", "riverside-tower-site-offices"], ["island"]]
