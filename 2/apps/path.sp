title : "PATH"

kind : "app"

requires : ["save"]

about : "PATH, the schedule (decision 65: Plan, Assess, Track, Hedge), revision 1: the activities of the project in view, CORE's own in the one store (decision 80), worked out by ring 3's schedule core (decision 81) as 1.0's engine works them: each one's dates, its float and whether it is critical, the finish, and the P50 and P80 finish from Monte Carlo runs (seeded, so the same each time). One column of bars that works on a phone, today marked. Changing an activity's working days keeps its new finish and works the schedule out again. Dates read DDMMMYYYY; critical is red, never green. The project and its activities are CORE's demonstration: made up."

view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"]], portfolios : []]

#examples-are-cores : "three of CORE's activities (data.js) as the store gives them, their dates and links trimmed to these three: a done one, one started, and one that waits for both"
examples :
  [id : "activity-pad", project : "riverside-tower-site-offices", name : "Gravel pad", start : "2027-04-06", finish : "2027-04-13", pct : 100, crew : "site crew", after : "", with : "", fastest : "", slowest : ""]
  [id : "activity-wash", project : "riverside-tower-site-offices", name : "Washroom trailer and portable toilets", start : "2027-04-19", finish : "2027-04-20", pct : 20, crew : "site crew", after : "activity-pad", with : "", fastest : 2, slowest : 3]
  [id : "activity-power", project : "riverside-tower-site-offices", name : "Temporary power and propane", start : "2027-04-21", finish : "2027-04-23", pct : 0, crew : "electrician", after : "activity-pad, activity-wash", with : "", fastest : "", slowest : ""]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], acts : [], runs : 2000, sel : "", note : ""
  plan : [finish : "", p50 : "", p80 : "", rows : []]

#working-days : "an activity's working days, as 1.0's engine counts them: from its start to its finish on the weekdays calendar, 1 at least; 0 for a milestone (one day, no crew)"
days-of : [a | if (a start = (a finish) and (a crew = "")) [0, weekdays index (a finish) - (weekdays index (a start)) + 1 max 1]]

#as-the-engine-reads-them : "CORE's activities (each with its length, days-of) as the schedule's core takes them: days, percent done, fastest and slowest when both are given (else 1.0's assumed range, network's own), and after and with (ids, with commas; CORE lists neither among the fields, so they may not be there) only to activities among them"
network-of : [acts today |
  ids : acts each [a | a id]
  links : [a k | t : a get k, if (t = none) [[], (t words join "") split "," keep [x | ids keep [i | i = x] count > 0]]]
  range : [a | if (a fastest != "" and (a slowest != "")) [[low : a fastest, high : a slowest], []]]
  network [acts each [a | [id : a id, start : a start, days : a length, done : if (a pct = "") [0, a pct], after : links [a, "after"], with : links [a, "with"]] .. (range a)], weekdays, today]
]

#the-plan : "the activities in view worked out again: the critical path's dates, float and critical ones, each with its record's name, percent done and working days, its bar's places (40 from the first start to the finish), and the P50 and P80 finish from so many runs"
planned :
  s |
  mine : in-view [s acts, s view] each [a | a .. [length : days-of a]]
  if (mine count = 0)
    s .. [plan : start plan]
    (net : network-of [mine, s today], sch : schedule net, fc : forecast [net, s runs, draws 7], s .. [plan : [finish : sch finish, p50 : fc p50, p80 : fc p80, rows : rows-of [mine, sch]]])

#rows : "each activity of a schedule with what its line shows, earliest first: its bar's places (1 to 40), today's (0 when outside)"
rows-of :
  acts sch |
  by : acts group [a | a id]
  lo : sch activities fold [sch end, [m r | m min (r at)]]
  place : [n | n - lo * 39 / (sch end - lo max 1) floor + 1]
  now : if (sch today >= lo and (sch today <= (sch end))) [place (sch today), 0]
  sch activities sort [a b | a at < (b at)] each [r | a : by get (r id) 1, r .. [name : a name, pct : a pct, length : a length, from : place (r at), to : place (r at + (r days) - 1 max (r at)), slack : r float * 39 / (sch end - lo max 1) floor, now : now]]

#first-open : "CORE's activities, today, and the project in view"
opened : [s e | planned (s .. [today : e today, view : e project view-of, acts : "activities" records])]

#a-new-length : "an activity's working days changed: its finish moves to match (its start kept), it is saved, and the schedule is worked out again; a number of 1 or more, or nothing changes"
change-days :
  s id text |
  n : text number
  a : (s acts keep [x | x id = id]) 1
  if (n = none or (n < 1) or (n != (n floor)))
    s .. [note : "Working days are a whole number, 1 or more."]
    (b : a .. [finish : weekdays add [a start, n - 1]], "activities" save b, planned (s .. [acts : held [s acts, b], note : "{a name}: {n} working days, finishing {b finish ddmmmyyyy}."]))

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", planned (state .. [view : state view .. [project : event is]])
    "pick", state .. [sel : if (state sel = (event is)) ["", event is], note : ""]
    "days", change-days [state, event id, event text]
    any, state

#the-forecast : "the finish the critical path gives, and the P50 and P80 from the runs: half the runs, and four in five, finish by them"
odds : [s | p : s plan, box [row [label "Finish {p finish ddmmmyyyy}", chip "P50 {p p50 ddmmmyyyy}", chip "P80 {p p80 ddmmmyyyy}"], para "{s runs} Monte Carlo runs, each activity's working days drawn between its fastest and slowest" .. [class : "quiet"]]]

#one-activity : "an activity: its name, critical (red) or its float, its bar, its dates, and its working days as a button that opens a box to change them"
act-box :
  s r |
  box
    row [label (r name), if (r pct >= 100) [chip "done", if (r critical) [chip "critical" .. [class : "critical"], chip "float {r float}"]]]
    bar [r from, r to, r slack, r now, r critical and (r pct < 100)]
    row [label "{r start ddmmmyyyy} to {r finish ddmmmyyyy}", button ["{r length} days", [on : "pick", is : r id]] .. [active : s sel = (r id)], chip "{r pct}% done"]
    if (s sel = (r id)) [row [label "Working days", text-box [text : "{r length}", on : [on : "days", id : r id], hint : "Working days", kind : "number"]], nothing]

draw :
  s |
  p : s plan
  column
    row [heading title, chip "{p rows count} activities", chip "{p rows keep [r | r critical and (r pct < 100)] count} critical", chip "today {s today ddmmmyyyy}"]
    project-pick (s view)
    if (s note = "") [nothing, para (s note)]
    if (p rows count = 0) [para "No activities with this project in view.", odds s]
    column (p rows each [r | act-box [s, r]])

#tests-run-the-update : "each step a check, from a state with three of CORE's activities and a few runs: days, the network, the dates and float, the forecast, a change kept, one refused"
tests :
  [days-of (examples 1), days-of (examples 2), days-of (examples 3)] = [6, 2, 3]
  (network-of [examples each [a | a .. [length : days-of a]], "2027-04-19"]) acts 3 pred count = 2
  (s : planned (start .. [acts : examples, view : view-for-tests, runs : 20]), [s plan finish, s plan rows 3 float, s plan rows 3 critical]) = ["2027-04-23", 0, true]
  (s : planned (start .. [acts : examples, view : view-for-tests, runs : 20]), s plan p80 >= (s plan finish))
  (s : update [planned (start .. [acts : examples, view : view-for-tests, runs : 20]), [on : "days", id : "activity-power", text : "5"]], [s acts 3 finish, s plan finish]) = ["2027-04-27", "2027-04-27"]
  (update [start .. [acts : examples, runs : 20], [on : "days", id : "activity-power", text : "x"]]) note = "Working days are a whole number, 1 or more."
  (draw (planned (start .. [acts : examples, view : view-for-tests, runs : 20]))) 1 3 text = "2 critical"
