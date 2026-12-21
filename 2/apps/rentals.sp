title : "Rentals against the work"

kind : "app"

requires : []

about : "Each trailer at a project in view, or at an area of one (a node of its WBS): the day it goes off hire against the last day of work there on the schedule (the latest finish of the project's activities, or of the activities under the area, or the project's own finish when it has none), the gap in calendar days, and what the gap costs at the trailer's monthly rate, a month taken as 30 days. Red: the work runs past the hire, so either the hire is extended or the trailer leaves before the work is done. Reads the fleet (id, title, at, until, rate), the activities (project, wbs, finish), the WBS (id, parent, name, project) and the projects (id, title, finish), and the host's today and project in view. An owned trailer has no rate, so its gap costs nothing. Read-only."

#samples-are-made-up : "two made-up projects, the pad's two activities and its WBS (two areas), and four made-up trailers: one off hire a month before the pad's work ends, one kept a fortnight past it, one owned on the lot (no activities, no rate), one in the yard"
samples :
  projects : [[id : "pad", title : "The pad", finish : "2028-11-30"], [id : "lot", title : "The lot", finish : "2027-05-28"]]
  activities : [[id : "activity-pad-operate", project : "pad", name : "Operate the offices", wbs : "pad.1", finish : "2028-10-31"], [id : "activity-pad-remove", project : "pad", name : "Remove the offices", wbs : "pad.2", finish : "2028-11-30"]]
  wbs : [[id : "pad", parent : "", name : "The pad", project : "pad"], [id : "pad.1", parent : "pad", name : "Offices", project : "pad"], [id : "pad.2", parent : "pad", name : "Take-down", project : "pad"]]
  fleet : [[id : "trailer-1", project : "offices", title : "Office trailer", at : "pad", since : "2027-04-16", until : "2028-10-31", rate : 1200, status : "On site", next : "Back to the yard", owner : "organization-06"], [id : "trailer-2", project : "offices", title : "Washroom trailer", at : "pad", since : "2027-04-16", until : "2028-12-15", rate : 600, status : "On site", next : "Back to the yard", owner : "organization-06"], [id : "trailer-3", project : "offices", title : "Office trailer, owned", at : "lot", since : "2027-02-22", until : "2027-05-28", status : "On site", next : "Yard"], [id : "trailer-4", project : "offices", title : "Lunchroom trailer, owned", at : "Yard", since : "2026-12-18", status : "In the yard", next : "The solar rows"]]

view-for-tests : [project : "ALL", projects : [[id : "pad", title : "The pad", portfolio : "offices"], [id : "lot", title : "The lot", portfolio : "offices"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], fleet : [], activities : [], projects : [], wbs : []

#projects-in-view : "the ids of the projects the view shows: each project stood in for by a record whose project is itself, through in-view (a project record has no project field, so in-view alone would keep them all)"
projects-shown : [s | in-view [s projects each [p | [id : p id, project : p id]], s view] each [p | p id]]



#one-trailer : "a trailer with where it stands (its project's title, or the area's name when it stands at a WBS node), the last day of work there (ends: the latest finish of the project's activities, grouped in by, or of the activities under the area; else the project's finish), the gap in calendar days from its off-hire date to that day (more than 0: the work runs past the hire) and the rent the gap costs at its monthly rate over 30 days (0 for an owned one, which has no rate)"
trailer-line :
  s by t |
  here : (s projects find [x | x id = (t at)])
  area : (if (here = none) [s wbs find [x | x id = (t at)], none])
  p : (if (here = none) [s projects find [x | x id = (area project)], here])
  inside : (if (here = none) [wbs-subtree-ids [s wbs, t at], []])
  acts : (if (here = none) [s activities keep [a | a get "wbs" else "" is-in inside], by get (t at) else []])
  ends : (if (acts count = 0) [p finish, acts sort-by [a | a finish] last finish])
  gap : (t until days-to ends)
  days : (if (gap < 0) [0 - gap, gap])
  rate : (t get "rate" else "")
  t .. [where : (if (here = none) [area name, p title]), ends : ends, gap : gap, rent : (if (rate = "") [0, days * rate / 30])]

#the-lines : "every trailer at a project in view, or at a WBS node of one, with an off-hire date, the biggest gap first"
lines-of : [s |
  shown : projects-shown s
  hired : (s fleet keep [t | t get "until" else "" != ""])
  relevant : (wbs-ancestor-closure [s wbs, (s activities each [a | a get "wbs" else ""] .. (hired each [t | t at]))])
  places : shown .. (relevant keep [n | n get "project" else "" is-in shown] each [n | n id])
  by : (s activities group [a | a project])
  t : s .. [wbs := relevant]
  hired keep [r | r at is-in places] each [r | trailer-line [t, by, r]] sort-by [r | r gap] reversed
]

#first-open : "CORE's fleet, activities, WBS and projects, today and the project in view"
opened : [s e | s .. [today := e today, view := (e project view-of), fleet := "fleet" records, activities := "activities" records, projects := "projects" records, wbs := "wbs" records]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is]]
    any, state

#what-it-says : "the gap in words: the work runs so many days past the hire (and the rent to keep the trailer), the hire runs so many days past the work (rent for nothing), or the two end the same day"
said :
  r |
  days : (if (r gap < 0) [0 - (r gap), r gap])
  span : "{days} day{if (days = 1) ["", "s"]}"
  cost : (if (r rent = 0) ["", ", {r rent dollars} of rent"])
  if (r gap > 0) ["the work runs {span} past the hire{cost}", if (r gap < 0) ["on hire {span} after the work ends{cost}", "off hire the day the work ends"]]

#one-line : "a trailer as one line: its id and title, where it stands, its off-hire date, the last day of work there and what the gap means (red when the work runs past the hire)"
line : [r | row [label (r id), label (r title), label (r where) .. [class : "quiet"], chip "off hire {r until ddmmmyyyy}", chip "work ends {r ends ddmmmyyyy}", if (r gap > 0) [chip (said r) .. [class : "late"], label (said r) .. [class : "quiet"]]]]

#summary : "for the project's home: how many trailers go off hire before their work ends, and the rent to keep them to the end of it"
summary : [s | past : (lines-of s keep [r | r gap > 0]), [[past count, "trailers off hire before the work ends"], [past total-of [r | r rent] dollars, "more rent if they stay"]]]

draw :
  s |
  rows : lines-of s
  past : (rows keep [r | r gap > 0])
  rent : (past total-of [r | r rent])
  column
    row [heading title, chip "{rows count} trailer{if (rows count = 1) ["", "s"]}", if (past count > 0) [chip "{past count} off hire before the work ends" .. [class : "late"], nothing], today-label (s today)]
    project-pick (s view)
    if (rows count = 0) [para "No trailers at a project with this in view.", if (past count = 0) [para "Every trailer here is on hire to the last day of its work." .. [class : "quiet"], headline [[rent dollars, "more rent if they stay to the end of the work"]]]]
    column (rows each [r | line r])
    para "The last day of work is the latest finish of the project's activities on the schedule (for a trailer at an area, the activities under it), or the project's own finish when it has none. The gap is calendar days from the off-hire date to that day; its rent is the gap at the trailer's monthly rate over 30 days (an owned trailer has no rate). Red: the work runs past the hire, so either the hire is extended or the trailer leaves before the work is done. Trailers in the yard aren't listed." .. [class : "quiet"]

#tests-run-the-pieces : "from the made-up records: which trailers are listed and in what order, the pad's last day of work and each gap's rent, the lot's trailer against the project's own finish, one project picked, the top line, the headline, the summary, a trailer at an area against the work under it"
s0 : start .. [fleet := samples fleet, activities := samples activities, projects := samples projects, wbs := samples wbs, view := view-for-tests]
tests :
  lines-of s0 each [r | r id] = ["trailer-1", "trailer-3", "trailer-2"]
  (r : (lines-of s0 1), [r where, r ends, r gap, r rent]) = ["The pad", "2028-11-30", 30, 1200]
  (r : (lines-of s0 3), [r ends, r gap, r rent, said r]) = ["2028-11-30", -15, 300, "on hire 15 days after the work ends, $300.00 of rent"]
  (r : (lines-of s0 2), [r ends, r gap, r rent, said r]) = ["2027-05-28", 0, 0, "off hire the day the work ends"]
  lines-of (s0 .. [view := s0 view .. [project := "lot"]]) count = 1
  (draw s0) 1 2 text = "3 trailers"
  (draw s0) 3 1 text = "$1,200.00 more rent if they stay to the end of the work"
  summary s0 = [[1, "trailers off hire before the work ends"], ["$1,200.00", "more rent if they stay"]]
  wbs-subtree-ids [samples wbs, "pad"] = ["pad", "pad.1", "pad.2"]
  (r : (lines-of (s0 .. [fleet := [[id : "trailer-5", title : "Office trailer", at : "pad.1", until : "2028-10-01", rate : 1200]]]) 1), [r where, r ends, r gap, r rent]) = ["Offices", "2028-10-31", 30, 1200]
  (lines-of (s0 .. [fleet := [[id : "trailer-6", title : "Office trailer, owned", at : "pad.1", until : "2028-10-01", rate : ""], [id : "trailer-7", title : "Washroom trailer", at : "pad.1", until : "", rate : 900]]]) each [r | [r id, r rent]]) = [["trailer-6", 0]]
