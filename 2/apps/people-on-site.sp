title : "People on site"

kind : "app"

requires : []

about : "The schedule in view as a crew histogram: for each working day (Monday to Friday) from the earliest start to the latest finish of the activities in view, how many people are on site, the sum of the crew sizes of the activities running that day. The peak count and the peak day or days are the headline, with the crews on site that day. When the span is over a year, each line is a week, drawn at its busiest day. Reads the activities (project, name, start, finish, crew, size) and the host's today and project in view. Read-only."

#samples-are-made-up : "four made-up activities for the tests: three on one project, overlapping over two weeks in APR2027, one on another in MAY2027"
samples :
  [id : "activity-sample-pad", project : "pad-site", name : "Gravel pad", start : "2027-04-06", finish : "2027-04-13", crew : "site crew", size : 6, pct : 100]
  [id : "activity-sample-cribs", project : "pad-site", name : "Cribbing", start : "2027-04-14", finish : "2027-04-15", crew : "site crew", size : 4, pct : 100]
  [id : "activity-sample-fence", project : "pad-site", name : "Hoarding and gate", start : "2027-04-14", finish : "2027-04-19", crew : "fencers", size : 4, pct : 80]
  [id : "activity-sample-stair", project : "yard", name : "Stair and ramp", start : "2027-04-26", finish : "2027-05-14", crew : "carpenters", size : 3, pct : 0]

view-for-tests : [project : "pad-site", projects : [[id : "pad-site", title : "The pad", portfolio : "offices"], [id : "yard", title : "The yard", portfolio : "offices"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], activities : [], page : 0, crews-open : false

#first-or-last : "the earliest of some dates, or the latest"
earliest : [dates | dates sort [a b | a < b] 1]
latest : [dates | dates sort [a b | a > b] 1]

#crewed : "the activities in view with people on them (a size over 0)"
crewed : [s | in-view [s activities, s view] keep [a | a get "size" else 0 > 0]]

#people-each-day : "every working day from one date to another, each with the people on site: the sum of the sizes of the activities running that day"
days-between : [acts from to | spread [weekdays index from, weekdays index to, [n | d : (weekdays date-at n), [[date : d, people : (acts fold [0, [t a | if (a start <= d and (a finish >= d)) [t + (a size), t]]])]]]]]

#the-days : "the working days from the earliest start to the latest finish of the crewed activities in view, each with its people; none when nothing is crewed"
days-of : [s | acts : crewed s, if (acts count = 0) [[], days-between [acts, earliest (acts each [a | a start]), latest (acts each [a | a finish])]]]

#the-peak : "the most people on one day, and the days with that many, in date order"
peak-of : [days | days fold [0, [t d | t max (d people)]]]
peak-days : [days peak | days keep [d | d people = peak] each [d | d date]]

#the-peak-said : "the peak days as words: one or two dates, else how many days and the first and last"
said-days : [dates | if (dates count > 2) ["on {dates count} days from {dates 1 ddmmmyyyy} to {dates last ddmmmyyyy}", dates each [d | d ddmmmyyyy] fold ["", [t d | if (t = "") ["on {d}", "{t} and {d}"]]]]]

#on-a-day : "the crews on site on a day, biggest first: each its crew and size, then its activity's name"
crews-on : [acts d | acts keep [a | a start <= d and (a finish >= d)] sort-by [a | 0 - (a size)] each [a | "{if (a crew = "") ["{a size}", "{a crew} of {a size}"]}: {a name}"]]

#by-week : "the days as weeks when the span is over a year (more than 260 working days): each week its Monday and its busiest day"
weeks-of : [days | days fold [[], [weeks d | monday : monday-of (d date), fresh : [[date : monday, people : d people]], if (weeks count = 0) [fresh, if (weeks last date = monday) [weeks take (weeks count - 1) .. [[date : monday, people : (weeks last people max (d people))]], weeks .. fresh]]]]]

#first-open : "CORE's activities, today and the project in view"
opened : [s e | s .. [today := e today, view := (e project view-of), activities := "activities" records]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is], page := 0]
    "page", state .. [page := event is]
    "show-crews", state .. [crews-open := (state crews-open = false)]
    any, state

#one-line : "A compact 20-step bar against the full-period peak, with exact count and date. The period rows are paged, not dropped."
line-of : [d peak today | n : (if (d people = 0) [0, d people * 20 / peak floor max 1]), marks : (20 times [i | if (i <= n) ["▇", "·"]] fold ["", [t c | t .. c]]), row [label (d date ddmmmyyyy) .. [class : "quiet"], label marks .. [class : "bar"], label "{d people}", if (d date = today) [chip "today", nothing]] .. [class : "people-line"]]
#page-of-line : "Find the page containing a date. Twenty-four exact days or weeks per page; clamp to the actual range."
page-of : [lines d | ((lines keep [x | x date < d] count) / 24 floor + 1) min (((lines count + 23) / 24 floor) max 1)]
#overview : "At most forty-eight peak buckets for a compact whole-period context, with exact rows beneath."
bucketed : [lines | n : ((lines count + 47) / 48 floor max 1), ((lines count + n - 1) / n floor times [i | peak-of (lines drop ((i - 1) * n) take n)])]

draw :
  s |
  acts : crewed s
  days : (days-of s)
  peak : (peak-of days)
  weekly : (days count > 260)
  lines : (if (weekly) [weeks-of days, days])
  mark : (if (weekly) [monday-of (s today), s today])
  at-peak : (peak-days [days, peak])
  last-page : ((lines count + 23) / 24 floor max 1)
  page : (if (s page = 0) [page-of [lines, mark], s page max 1 min last-page])
  chunk : (lines drop ((page - 1) * 24) take 24)
  column
    row [heading title, chip "{acts count} crewed activit{if (acts count = 1) ["y", "ies"]}", today-label (s today)]
    project-pick (s view)
    if (days count = 0) [para "No activities with people on them with this in view.", column [headline [[peak, "people at the peak, {said-days at-peak}"], [days count, "working days, {days 1 date ddmmmyyyy} to {days last date ddmmmyyyy}"]], button [if (s crews-open) ["Hide peak crews", "Crews at peak · {(crews-on [acts, at-peak 1]) count}"], [on : "show-crews"]], if (s crews-open) [row (crews-on [acts, at-peak 1] each [c | chip c]) .. [class : "people-crews"], nothing]]]
    if (lines count > 0) [column [label "Whole period · peak by bucket" .. [class : "quiet"], spark-chart [heights (bucketed lines), [lines 1 date ddmmmyyyy, lines last date ddmmmyyyy]]] .. [class : "people-overview"], nothing]
    if (lines count > 0) [row [button ["Today", [on : "page", is : (page-of [lines, mark])]], button ["Peak", [on : "page", is : (page-of [lines, if (weekly) [monday-of (at-peak 1), at-peak 1]])]], if (page > 1) [button ["‹ Prev", [on : "page", is : (page - 1)]], nothing], label "{(page - 1) * 24 + 1}–{page * 24 min (lines count)} of {lines count}", if (page < last-page) [button ["Next ›", [on : "page", is : (page + 1)]], nothing]] .. [class : "people-pages"], nothing]
    column (chunk each [d | line-of [d, peak, mark]]) .. [class : "people-list"]
    para "Each line is a working day, Monday to Friday, from the earliest start to the latest finish of the activities in view with people on them. Its bar is the people on site that day, the sum of the crew sizes of the activities running, scaled so the peak fills the line.{if (weekly) [" The schedule in view spans more than a year, so each line is a week (its Monday shown), drawn at its busiest day.", ""]}" .. [class : "quiet"]

#summary : "the schedule in view in two figures, for the project's home: the people at the peak and the working days spanned"
summary : [s | days : (days-of s), [[peak-of days, "people at the peak"], [days count, "working days"]]]

#tests-run-the-pieces : "from the made-up records: the crewed activities, the days and their people, the peak and its days, the crews on the peak day, everything in view, weeks, the headline drawn, the summary"
s0 : start .. [activities := samples, view := view-for-tests]
tests :
  (days : (days-of s0), [days count, days 1 people, days 1 date, peak-of days, peak-days [days, 8]]) = [10, 6, "2027-04-06", 8, ["2027-04-14", "2027-04-15"]]
  crews-on [crewed s0, "2027-04-14"] = ["site crew of 4: Cribbing", "fencers of 4: Hoarding and gate"]
  days-of (s0 .. [view := s0 view .. [project := "ALL"]]) count = 29
  (update [s0, [on : "project", is : "yard"]]) view project = "yard"
  [said-days ["2027-04-14", "2027-04-15"], said-days ["2027-04-14", "2027-04-15", "2027-04-19"]] = ["on 14APR2027 and 15APR2027", "on 3 days from 14APR2027 to 19APR2027"]
  (weeks : (weeks-of (days-of s0)), [weeks count, weeks 1 date, weeks 1 people, weeks 2 people]) = [3, "2027-04-05", 6, 8]
  (drawn : (draw s0), [drawn 1 1 text, drawn 3 1 1 text]) = ["People on site", "8 people at the peak, on 14APR2027 and 15APR2027"]
  summary s0 = [[8, "people at the peak"], [10, "working days"]]
  (page-of [(days-of s0), "2027-04-19"]) = 1
  (bucketed (days-of s0)) = ((days-of s0) each [d | d people])
  (update [s0, [on : "page", is : 3]]) page = 3
  (update [s0, [on : "show-crews"]]) crews-open = true
  (s : s0 .. [activities := [(samples 1) .. [finish := "2029-04-14"]], page := 2], d : draw s, [d 6 count, d 6 1 1 text, (bucketed (weeks-of (days-of s))) count <= 48]) = [24, "20SEP2027", true]
