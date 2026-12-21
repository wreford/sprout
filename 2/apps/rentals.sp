title : "Equipment rental review"

kind : "app"

requires : []

about : "Compare recorded hire or move dates against the latest stored activity finish at the assigned project or WBS location. Show exact linked activities separately: a reference alone does not establish equipment demand. This is a location-horizon check, not a CPM forecast or an instruction to off-hire equipment. Costs at recorded monthly rates divided by 30 calendar days; read-only."

#samples-are-made-up : "two made-up projects, the pad's two activities and its WBS (two areas), and four made-up trailers: one off hire a month before the pad's work ends, one kept a fortnight past it, one owned on the lot (no activities, no rate), one in the yard"
samples :
  projects : [[id : "pad", title : "The pad", finish : "2028-11-30"], [id : "lot", title : "The lot", finish : "2027-05-28"]]
  activities : [[id : "activity-pad-operate", project : "pad", name : "Operate the offices", wbs : "pad.1", finish : "2028-10-31"], [id : "activity-pad-remove", project : "pad", name : "Remove the offices", wbs : "pad.2", finish : "2028-11-30"]]
  wbs : [[id : "pad", parent : "", name : "The pad", project : "pad"], [id : "pad.1", parent : "pad", name : "Offices", project : "pad"], [id : "pad.2", parent : "pad", name : "Take-down", project : "pad"]]
  fleet : [[id : "trailer-1", project : "offices", title : "Office trailer", at : "pad", since : "2027-04-16", until : "2028-10-31", rate : 1200, status : "On site", next : "Back to the yard", owner : "organization-06"], [id : "trailer-2", project : "offices", title : "Washroom trailer", at : "pad", since : "2027-04-16", until : "2028-12-15", rate : 600, status : "On site", next : "Back to the yard", owner : "organization-06"], [id : "trailer-3", project : "offices", title : "Office trailer, owned", at : "lot", since : "2027-02-22", until : "2027-05-28", status : "On site", next : "Yard"], [id : "trailer-4", project : "offices", title : "Lunchroom trailer, owned", at : "Yard", since : "2026-12-18", status : "In the yard", next : "The solar rows"]]

view-for-tests : [project : "ALL", projects : [[id : "pad", title : "The pad", portfolio : "offices"], [id : "lot", title : "The lot", portfolio : "offices"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], fleet : [], activities : [], projects : [], wbs : [], picked : "", filter : "all"

#projects-in-view : "the ids of the projects the view shows: each project stood in for by a record whose project is itself, through in-view (a project record has no project field, so in-view alone would keep them all)"
projects-shown : [s | in-view [s projects each [p | [id : p id, project : p id]], s view] each [p | p id]]



date-valid : [d | d != "" and (try [d day-number date] get "ok" else "") = d]

#one-trailer : "a trailer with where it stands (its project's title, or the area's name when it stands at a WBS node), the last day of work there (ends: the latest finish of the project's activities, grouped in by, or of the activities under the area; else the project's finish), the gap in calendar days from its off-hire date to that day (more than 0: the work runs past the hire) and the rent the gap costs at its monthly rate over 30 days (0 for an owned one, which has no rate)"
trailer-line :
  s by t |
  here : (s projects find [x | x id = (t at)])
  area : (if (here = none) [s wbs find [x | x id = (t at)], none])
  p : (if (here = none) [s projects find [x | x id = (area project)], here])
  inside : (if (here = none) [wbs-subtree-ids [s wbs, t at], []])
  acts : (if (here = none) [s activities keep [a | ((a get "wbs" else "") is-in inside) and (date-valid (a finish))], by get (t at) else []])
  latest : (acts fold ["", [m a | if (a finish > m) [a finish, m]]])
  ends : (if (latest = "") [p finish, latest])
  ids : (link-ids t)
  linked : (s activities keep [a | a project = (p id) and ((a id) is-in ids)] each [a | [id : a id, name : a name, finish : a finish]])
  linked-ends : (linked fold ["", [m a | if ((date-valid (a finish)) and (a finish > m)) [a finish, m]]])
  comparable : ((date-valid (t until)) and (date-valid ends))
  gap : (if (comparable) [t until days-to ends, 0])
  days : (if (gap < 0) [0 - gap, gap])
  rate : (t get "rate" else "")
  t .. [where : (if (here = none) [area name, p title]), scope-project : p id, ends : ends, basis : (if (latest = "") ["Project finish (no dated activity)", "Stored location activity finish"]), linked : linked, linked-ends : linked-ends, comparable : comparable, gap : gap, rent : (if (rate = "" or (rate < 0)) [0, days * rate / 30])]

#the-lines : "every trailer at a project in view, or at a WBS node of one, with an off-hire date, the biggest gap first"
placed : [s |
  shown : projects-shown s
  relevant : (wbs-ancestor-closure [s wbs, (s activities each [a | a get "wbs" else ""] .. (s fleet each [t | t at]))])
  places : shown .. (relevant keep [n | n get "project" else "" is-in shown] each [n | n id])
  [wbs : relevant, fleet : (s fleet keep [r | r at is-in places])]
]
lines-from : [s p |
  dated : (s activities keep [a | date-valid (a finish)])
  by : (dated group [a | a project])
  t : s .. [wbs := p wbs]
  p fleet keep [r | r get "until" else "" != ""] each [r | trailer-line [t, by, r]] sort-by [r | r gap] reversed
]
lines-of : [s | lines-from [s, placed s]]

#scope-for : "Read only ancestors of actual equipment locations and scheduled activities. A missing host query may fall back to the legacy full read, but normal operation never loads thousands of unrelated scope records."
scope-for : [ids |
  gather : [wanted kept depth |
    if (wanted count = 0 or (depth >= 64)) [kept, (got : (try ["wbs" related [ids : wanted]]), if ((got get "ok") = none) ["wbs" records, (selected : got ok, seen : (kept .. selected each [n | n id]), parents : (selected each [n | n get "parent" else ""] keep [p | p != "" and (p is-in seen = false)] unique), gather [parents, kept .. selected, depth + 1])])]
  ]
  gather [ids unique, [], 0]
]
#first-open : "CORE's fleet, activities, their exact ancestor scope and projects, today and project in view."
opened : [s e | fs : "fleet" records, acts : "activities" records, scope : (scope-for [(acts each [a | a get "wbs" else ""] keep [x | x != ""]) .. (fs each [f | f at])]), s .. [today := e today, view := (e project view-of), fleet := fs, activities := acts, projects := "projects" records, wbs := scope]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is], picked := ""]
    "filter", state .. [filter := event is, picked := ""]
    "inspect", state .. [picked := (if (state picked = (event id)) ["", event id])]
    any, state

#what-it-says : "the gap in words: the work runs so many days past the hire (and the rent to keep the trailer), the hire runs so many days past the work (rent for nothing), or the two end the same day"
said :
  r |
  days : (if (r gap < 0) [0 - (r gap), r gap])
  span : "{days} day{if (days = 1) ["", "s"]}"
  cost : (if (r rent = 0) ["", ", {r rent dollars} of rent"])
  if (r gap > 0) ["the work runs {span} past the hire{cost}", if (r gap < 0) ["on hire {span} after the work ends{cost}", "off hire the day the work ends"]]

#hire-rate : "A positive recorded rate is a cost exposure. A missing rate is not proof of ownership or a zero-cost decision."
has-rate : [r | rate : (r get "rate" else ""), rate != "" and (rate > 0)]
review-said : [r | if (r comparable = false) ["Incomplete or invalid comparison dates", if (has-rate r) [if (r gap = 0) ["Hire date matches location horizon", "Hire ends {if (r gap > 0) ["before", "after"]} location horizon by {if (r gap > 0) [r gap, 0 - (r gap)]} days · {r rent dollars} at recorded rate"], if (r gap = 0) ["Move date matches location horizon", "Move date {if (r gap > 0) ["before", "after"]} location horizon by {if (r gap > 0) [r gap, 0 - (r gap)]} days · no hire rate recorded"]]]]

#one-line : "Compact equipment card. Exact fleet record and linked schedule rows accessible without retyping IDs."
line : [s r |
  box [
    row [label (r title), button [(if (s picked = (r id)) ["Close", "Details"]), [on : "inspect", id : r id]]]
    para "{r where} · {r get "kind" else "Equipment"} · {r get "status" else "Status not entered"}" .. [class : "quiet"]
    row [chip "{if (has-rate r) ["Off hire", "Move date"]} {if (date-valid (r until)) [r until ddmmmyyyy, "date invalid"]}", chip "Location {if (date-valid (r ends)) [r ends ddmmmyyyy, "date unknown"]}"]
    para (review-said r) .. [class : (if (r gap > 0) ["late", "quiet"])]
    if (r linked count > 0) [para "Linked work through {if (date-valid (r linked-ends)) [r linked-ends ddmmmyyyy, "date unknown"]} · {r linked count} activit{if (r linked count = 1) ["y", "ies"]}" .. [class : "quiet"], nothing]
    if (s picked = (r id)) [column ([para "Comparison: {r basis}. The linked dates may suggest a review, not permission or a duty to release equipment.", link ["fleet.html?project={r scope-project}&show={r id}", [label "Open fleet record · {r id}"]] .. [class : "v-button"], if (has-rate r) [para "Monthly rate {r rate dollars}", para "No monthly hire rate recorded"]] .. (r linked each [a | link ["schedule.html?project={r scope-project}&show={a id}", [label "{a name} · {a finish ddmmmyyyy}"]] .. [class : "v-button"]])), nothing]
  ]
]

#summary : "Location horizon extension estimate, not committed cost. Only positive recorded hire rates count."
summary : [s | past : (lines-of s keep [r | r gap > 0 and (has-rate r)]), [[past count, "rental dates before location horizon"], [past total-of [r | r rent] dollars, "illustrative extension at recorded rates"]]]

draw :
  s |
  placed-now : placed s
  rows : lines-from [s, placed-now]
  unresolved : (rows keep [r | r comparable = false])
  past : (rows keep [r | r gap > 0 and (has-rate r)])
  excess : (rows keep [r | r gap < 0 and (has-rate r)])
  no-rate : (placed-now fleet keep [r | has-rate r = false])
  undated : (placed-now fleet keep [r | r get "until" else "" = ""])
  rent : (past total-of [r | r rent])
  saved : (excess total-of [r | r rent])
  show : (s filter match ["past", rows keep [r | r gap > 0], "excess", rows keep [r | r gap < 0], "missing", [], any, rows])
  column
    row [heading title, chip "{rows count + (undated count)} assets", today-label (s today)]
    project-pick (s view)
    headline [[rent dollars, "Location extension estimate"], [saved dollars, "Location excess estimate"], [undated count + (unresolved count), "Incomplete dates"], [no-rate count, "No hire rate"]]
    para "Against stored location finishes, not a recalculated CPM or actual equipment demand. Linked activities are listed separately." .. [class : "quiet"]
    segments [[["all", "All"], ["past", "Before location end"], ["excess", "After location end"], ["missing", "Missing dates"]], s filter, [on : "filter"]]
    if (show count = 0 and (s filter != "missing")) [para "No dated assets in this view.", column (show each [r | line [s, r]])]
    if ((s filter = "all" or (s filter = "missing")) and (undated count > 0)) [column ([heading "Return date not entered"] .. (undated each [r | row [label (r title), chip "No return date", link ["fleet.html?project={r project}&show={r id}", [label "Open fleet record"]]]])), nothing]
    para "Estimates use monthly hire rate divided by 30 calendar days; unknown rates are not priced. Yard and reserved assets without an assigned project or WBS location are excluded. Verify demand, hire terms and the actual schedule with the responsible planner before changing dates." .. [class : "quiet"]

#tests-run-the-pieces : "from the made-up records: which trailers are listed and in what order, the pad's last day of work and each gap's rent, the lot's trailer against the project's own finish, one project picked, the top line, the headline, the summary, a trailer at an area against the work under it"
s0 : start .. [fleet := samples fleet, activities := samples activities, projects := samples projects, wbs := samples wbs, view := view-for-tests]
tests :
  lines-of s0 each [r | r id] = ["trailer-1", "trailer-3", "trailer-2"]
  (r : (lines-of s0 1), [r where, r ends, r gap, r rent]) = ["The pad", "2028-11-30", 30, 1200]
  (r : (lines-of s0 3), [r ends, r gap, r rent, said r]) = ["2028-11-30", -15, 300, "on hire 15 days after the work ends, $300.00 of rent"]
  (r : (lines-of s0 2), [r ends, r gap, r rent, said r]) = ["2027-05-28", 0, 0, "off hire the day the work ends"]
  lines-of (s0 .. [view := s0 view .. [project := "lot"]]) count = 1
  (draw s0) 1 2 text = "3 assets"
  (draw s0) 3 1 text = "$1,200.00 Location extension estimate"
  summary s0 = [[1, "rental dates before location horizon"], ["$1,200.00", "illustrative extension at recorded rates"]]
  wbs-subtree-ids [samples wbs, "pad"] = ["pad", "pad.1", "pad.2"]
  (r : (lines-of (s0 .. [fleet := [[id : "trailer-5", title : "Office trailer", at : "pad.1", until : "2028-10-01", rate : 1200]]]) 1), [r where, r ends, r gap, r rent]) = ["Offices", "2028-10-31", 30, 1200]
  (lines-of (s0 .. [fleet := [[id : "trailer-6", title : "Office trailer, owned", at : "pad.1", until : "2028-10-01", rate : ""], [id : "trailer-7", title : "Washroom trailer", at : "pad.1", until : "", rate : 900]]]) each [r | [r id, r rent]]) = [["trailer-6", 0]]

  (r : (lines-of (s0 .. [fleet := [[id : "crane", title : "Crane", at : "pad", until : "2028-10-31", rate : 900, links : "activity-pad-operate, unrelated"]]]) 1), [r ends, r linked-ends, r linked count, r rent]) = ["2028-11-30", "2028-10-31", 1, 900]
  (r : (lines-of (s0 .. [fleet := [[id : "bad-date", title : "Crane", at : "pad", until : "wrong", rate : 900]]]) 1), [r comparable, r rent]) = [false, 0]
