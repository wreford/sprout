title : "PATH"

kind : "app"

requires : ["save", "later"]

about : "PATH, the schedule (decision 65: Plan, Assess, Track, Hedge), revision 2: the activities of the project in view, CORE's own in the one store (decision 80), worked out by ring 3's schedule core (decision 81) as 1.0's engine works them: each one's dates, its float and whether it is critical, and the finish. Hedge, as 1.0's FMC: the runs take in the project's risks (chance, days and cost, on the activity each bears on) and the open items holding work (each clears on its expected day; nothing it holds starts before), and give the P10 to P90 finish and cost; each activity's P50 to P80 finish and how often it is critical show on its bar, and what waiting a week on each open item costs a day. The first 500 runs answer a change at once; more follow in the background, a slice a turn, until the P80 is known to a working day (10,000 at most). Changing an activity's working days keeps its new finish and works it all out again. Dates read DDMMMYYYY; critical is red, never green. The projects, activities, risks and open items are CORE's demonstration: made up."

view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"]], portfolios : []]

#examples-are-cores : "three of CORE's activities (data.js) as the store gives them, their dates and links trimmed to these three: a done one, one started, and one that waits for both; one of CORE's risks and one of its RFIs, linked to the last, and its project (cost trimmed)"
examples :
  [id : "activity-pad", project : "riverside-tower-site-offices", name : "Gravel pad", start : "2027-04-06", finish : "2027-04-13", pct : 100, crew : "site crew", wbs : "", after : "", with : "", fastest : "", slowest : ""]
  [id : "activity-wash", project : "riverside-tower-site-offices", name : "Washroom trailer and portable toilets", start : "2027-04-19", finish : "2027-04-20", pct : 20, crew : "site crew", wbs : "", after : "activity-pad", with : "", fastest : 2, slowest : 3]
  [id : "activity-power", project : "riverside-tower-site-offices", name : "Temporary power and propane", start : "2027-04-21", finish : "2027-04-23", pct : 0, crew : "electrician", wbs : "", after : "activity-pad, activity-wash", with : "", fastest : "", slowest : ""]
risk-examples : [[id : "risk-02", project : "riverside-tower-site-offices", p : 5, days : 3, cost : 7400, status : "Watch", links : "activity-power"]]
item-examples : [rfis : [[id : "rfi-006", project : "riverside-tower-site-offices", status : "Open", due : "2027-04-26", expected : "", links : "activity-power"]]]
project-examples : [[id : "riverside-tower-site-offices", budget : 486000, forecast : 512520, start : "2027-03-15", finish : "2028-11-30", host : "riverside-tower", indirect : 650, delay : ""]]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], acts : [], risks : [], open : [], projects : [], sel : "", note : ""
  first : 500, slice : 500, target : 10000, gen : 0
  plan : [finish : "", rows : [], items : [], said : [runs : 0], settled : false, priced : [], cost : false]

#working-days : "an activity's working days, as 1.0's engine counts them: from its start to its finish on the weekdays calendar, 1 at least; 0 for a milestone (one day, no crew)"
days-of : [a | if (a start = (a finish) and (a crew = "")) [0, weekdays index (a finish) - (weekdays index (a start)) + 1 max 1]]

#as-the-engine-reads-them : "CORE's activities (each with its length, days-of) as the schedule's core takes them: days, percent done, fastest and slowest when both are given (else 1.0's assumed range, network's own), after and with (ids, with commas; CORE lists neither among the fields, so they may not be there) only to activities among them, and held-until: the latest day an open item holding it clears"
network-of : [acts today items |
  ids : acts each [a | a id]
  links : [a k | t : a get k, if (t = none) [[], (t words join "") split "," keep [x | ids keep [i | i = x] count > 0]]]
  range : [a | if (a fastest != "" and (a slowest != "")) [[low : a fastest, high : a slowest], []]]
  held : [a | items keep [i | i date != "" and (i holds keep [h | h = (a id)] count > 0)] fold ["", [m i | if (i date > m) [i date, m]]]]
  network [acts each [a | [id : a id, start : a start, days : a length, done : if (a pct = "") [0, a pct], after : links [a, "after"], with : links [a, "with"], held-until : held a] .. (range a)], weekdays, today]
]

#hedged : "the activities in view as the runs take them: the network with the open items holding them (each date moved later for those in late), the project's risks and, with one project in view, its cost basis"
hedged :
  s late |
  mine : in-view [s acts, s view] each [a | a .. [length : days-of a]]
  ids : mine each [a | a id]
  items : s open each [i | i .. [holds := i holds keep [h | ids keep [x | x = h] count > 0]]] keep [i | i holds count > 0]
  moved : items each [i | if (late keep [x | x = (i id)] count > 0) [i .. [date := weekdays add [i date, 7]], i]]
  p : s projects keep [x | x id = (s view project)]
  basis : if (p count = 1) [cost-basis [p 1, mine], [base : 0, per-day : 0, planned : s today]]
  [acts : mine, items : items, cost : p count = 1, net : hedge [network-of [mine, s today, moved], risks-in [in-view [s risks, s view], mine], basis]]

#the-plan : "the activities in view worked out again: the critical path's dates, float and critical ones, and the first runs' P10 to P90 finish and cost (500 runs, seeded: the same each time); then more in the background (refine)"
planned :
  s |
  h : hedged [s, []]
  g : s gen + 1
  if (h acts count = 0)
    s .. [gen := g, plan := start plan]
    (sc : schedule (h net), fc : forecast [h net, s first, draws 7], go : [on : "refine", gen : g] later, s .. [gen := g, plan := [net : h net, sch : sc, acts : h acts, items : h items, cost : h cost, finish : sc finish, fs : fc finishes, cs : fc costs, said : fc, counts : [], slices : 1, settled : false, priced : [], rows : rows-of [h acts, sc, []]]])

#more-runs : "the next slice in the background, a turn each (EVENT-LOOP.md rules 16 and 17): one more slice of runs (its own draws) with each activity's odds counted, until the P80 finish is known to a working day and its cost to half a per cent (2,000 runs at least, as 1.0's FMC) or the target is reached; then what waiting a week on each open item costs a day, one a turn. An event from an older plan is let go."
refine : [s e | p : s plan, if (e gen != (s gen) or (p said runs = 0)) [s, if (p settled) [if (p priced count < (p items count)) [price s, s], more s]]]
more :
  s |
  p : s plan
  k : p slices + 1
  d : draws (6 + k)
  fc : forecast [p net, s slice, d]
  h : activity-odds [p net acts, p net risks, s slice, d]
  all : if (p counts count = 0) [h, h count times [i | p counts i + (h i)]]
  fs2 : p fs .. (fc finishes)
  cs2 : p cs .. (fc costs)
  f : forecast-said [p net calendar, fs2, cs2]
  done : fs2 count >= (s target) or (fs2 count >= 2000 and (f band <= 1) and (f cost band <= (f cost p80 * 0.005 max 1)))
  go : if (done and (p items count = 0)) [true, [on : "refine", gen : s gen] later]
  s .. [plan := p .. [fs := fs2, cs := cs2, said := f, counts := all, slices := k, settled := done, rows := rows-of [p acts, p sch, odds-of [all, p net acts, p net calendar]]]]

#cost-of-waiting : "the next open item priced (1.0's cost of not acting): the first 500 runs again, the same draws, with it clearing a week (7 working days) later; each run's finish moved, per day of waiting, times what a day costs, as a P50 and P80 a day; nothing a day while its float lasts. A dark item (no date) can't be priced."
price :
  s |
  p : s plan
  todo : p items keep [i | p priced keep [x | x id = (i id)] count = 0]
  i : todo 1
  per : if (i date = "") [[[at : 0], [at : 0]], (fs : forecast [hedged [s, [i id]] net, s first, draws 7] finishes, s first times [r | fs r - (p fs r) / 7 * (p net cost per-day)] quantiles [0.5, 0.8])]
  go : if (todo count > 1) [[on : "refine", gen : s gen] later, true]
  s .. [plan := p .. [priced := p priced .. [[id : i id, dark : i date = "", p50 : per 1 at, p80 : per 2 at]]]]

#rows : "each activity of a schedule with what its line shows, earliest first: its bar's places (1 to 40), today's (0 when outside), and, once runs have counted them, how often it was critical and its P50 and P80 finish"
rows-of :
  acts sch odds |
  by : acts group [a | a id]
  ob : if (odds count = 0) [[], (sch activities count times [k | [sch activities k id, odds k]]) from-pairs]
  lo : sch activities fold [sch end, [m r | m min (r at)]]
  place : [n | n - lo * 39 / (sch end - lo max 1) floor + 1]
  now : if (sch today >= lo and (sch today <= (sch end))) [place (sch today), 0]
  sch activities sort [a b | a at < (b at)] each [r |
    a : by get (r id) 1, o : if (odds count = 0) [none, ob get (r id)]
    mark : [d | if (o = none) [0, place (weekdays index d) min 40]]
    shown : [name : a name, pct : a pct, length : a length, from : place (r at), to : if (r days = 0) [place (r at) - 1, place (r at + (r days) - 1)], slack : r float * 39 / (sch end - lo max 1) floor, now : now]
    r .. shown .. [odds : o, p50 : if (o = none) [0, mark (o p50)], p80 : if (o = none) [0, mark (o p80)]]
  ]

#first-open : "CORE's activities, risks and projects, the open items holding its activities (worked out once here, not at each change), today, and the project in view"
opened : [s e | found : "activities" records, holding : open-items [(holding-kinds each [k | [k, k records]]) from-pairs, found], planned (s .. [today := e today, view := e project view-of, acts := found, risks := "risks" records, projects := "projects" records, open := holding])]

#a-new-length : "an activity's working days changed: its finish moves to match (its start kept), it is saved, and the schedule is worked out again; a number of 1 or more, or nothing changes"
change-days :
  s id text |
  n : text number
  a : (s acts keep [x | x id = id]) 1
  if (n = none or (n < 1) or (n != (n floor)))
    s .. [note := "Working days are a whole number, 1 or more."]
    (b : a .. [finish := weekdays add [a start, n - 1]], "activities" save b, planned (s .. [acts := held [s acts, b], note := "{a name}: {n} working days, finishing {b finish ddmmmyyyy}."]))

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", planned (state .. [view := state view .. [project := event is]])
    "pick", state .. [sel := if (state sel = (event is)) ["", event is], note := ""]
    "days", change-days [state, event id, event text]
    "refine", refine [state, event]
    any, state

#the-forecast : "the finish the critical path gives, then what the runs say: the P10 to P90 finish and, with one project in view, its cost, how many runs and how sure the P80 is, and what went into them"
odds :
  s |
  p : s plan, f : p said
  box
    row [label "Finish {p finish ddmmmyyyy}", chip "P50 {f p50 ddmmmyyyy}", chip "P80 {f p80 ddmmmyyyy}"]
    para "P10 {f p10 ddmmmyyyy} to P90 {f p90 ddmmmyyyy}; P80 ±{f band} working days" .. [class : "quiet"]
    if (p cost) [row [label "Cost", chip "P50 {f cost p50 to-the-100}", chip "P80 {f cost p80 to-the-100}"], nothing]
    if (p cost) [para "P10 {f cost p10 to-the-100} to P90 {f cost p90 to-the-100}" .. [class : "quiet"], nothing]
    para "{f runs grouped} Monte Carlo runs{if (p settled) ["", ", refining"]}: each activity's working days drawn between its fastest and slowest, {p net risks count / 4} risks that may fire, {p items count} open items holding work, each clearing on its day. Weather isn't in the runs yet." .. [class : "quiet"]

#waiting : "the open items holding work: what each holds, the day it clears, and once priced what waiting a week on it costs a day (P50 to P80), or that its float covers it"
waiting :
  s |
  p : s plan
  said : [i | x : p priced keep [y | y id = (i id)], if (x count = 0) ["", if (x 1 dark) [" No date: it can't be priced.", if (x 1 p80 <= 0) [" Free for now: its float covers a week.", " Waiting costs {x 1 p50 to-the-100} to {x 1 p80 to-the-100} a day."]]]]
  if (p items count = 0) [nothing, box ([label "Open items holding work"] .. (p items each [i | para "{i id} holds {i holds each [h | (p acts keep [a | a id = h]) 1 name] join ", "}{if (i date = "") ["", ", clears {i date ddmmmyyyy}"]}.{said i}"]))]

#one-activity : "an activity (those not done first, earliest first, so a phone's first screen is what's ahead; the done ones after): its name, critical (red) or its float, how often the runs made it critical, its bar, its dates and P50 to P80 finish, and its working days as a button that opens a box to change them (a milestone has none)"
act-box :
  s r |
  box
    row [label (r name), if (r pct >= 100) [chip "done", if (r critical) [chip "critical" .. [class : "critical"], chip "float {r float}"]], if (r odds = none or (r pct >= 100)) [nothing, chip "critical in {r odds critical * 100 + 0.5 floor}% of runs"]]
    bar [r from, r to, r slack, r p50, r p80, r now, r critical and (r pct < 100)]
    row [label "{r start ddmmmyyyy} to {r finish ddmmmyyyy}", if (r length = 0) [chip "milestone", button ["{r length} day{if (r length = 1) ["", "s"]}", [on : "pick", is : r id]] .. [active : s sel = (r id)]], chip "{r pct}% done"]
    if (r odds = none or (r pct >= 100)) [nothing, para "P50 {r odds p50 ddmmmyyyy}, P80 {r odds p80 ddmmmyyyy}{if (r odds beyond) [" or later", ""]}" .. [class : "quiet"]]
    if (s sel = (r id)) [row [label "Working days", text-box [text : "{r length}", on : [on : "days", id : r id], hint : "Working days", kind : "number"]], nothing]

#summary : "the schedule of the project in view in a few figures, for the project's home: its finish and, once runs have been made, the P80 finish"
summary : [s | p : s plan, if (p rows count = 0) [[[0, "activities"]], [[p finish ddmmmyyyy, "finish"]] .. (if (p said runs = 0) [[], [[p said p80 ddmmmyyyy, "P80"]]])]]

draw :
  s |
  p : s plan
  column
    row [heading title, chip "{p rows count} activities", chip "{p rows keep [r | r critical and (r pct < 100)] count} critical", chip "today {s today ddmmmyyyy}"]
    project-pick (s view)
    if (s note = "") [nothing, para (s note)]
    if (p rows count = 0) [para "No activities with this project in view.", odds s]
    waiting s
    column (p rows keep [r | r pct < 100] each [r | act-box [s, r]])
    (done : p rows keep [r | r pct >= 100], if (done count = 0) [nothing, column ([label "Done"] .. (done each [r | act-box [s, r]]))])

#tests-run-the-update : "each step a check, from a state with three of CORE's activities, a risk, an RFI holding the last and its project, and a few runs: days, the network with the RFI's day, the dates and float, the forecast with cost, a slice in the background, the open item priced, a change kept, one refused, the draw"
tests :
  [days-of (examples 1), days-of (examples 2), days-of (examples 3)] = [6, 2, 3]
  (network-of [examples each [a | a .. [length : days-of a]], "2027-04-19", [[id : "rfi-006", date : "2027-04-26", holds : ["activity-power"]]]]) acts 3 start = (weekdays index "2027-04-27")
  (s : planned (start .. [acts := examples, view := view-for-tests, first := 20]), [s plan finish, s plan sch activities 3 float, s plan sch activities 3 critical]) = ["2027-04-23", 0, true]
  (s : planned (start .. [acts := examples, risks := risk-examples, open := open-items [item-examples, examples], projects := project-examples, view := view-for-tests, first := 20]), [s plan finish, s plan cost, s plan said p50 >= "2027-04-29", s plan said cost p50 > 512520]) = ["2027-04-29", true, true, true]
  (s : planned (start .. [acts := examples, risks := risk-examples, open := open-items [item-examples, examples], projects := project-examples, view := view-for-tests, first := 20, slice := 20, target := 40]), t : refine [s, [gen : 1]], [t plan said runs, t plan settled, t plan rows 3 odds critical, t plan rows 3 p80 > 0]) = [40, true, 1, true]
  (s : planned (start .. [acts := examples, open := open-items [item-examples, examples], projects := project-examples, view := view-for-tests, first := 20, slice := 20, target := 40]), t : refine [refine [s, [gen : 1]], [gen : 1]], [t plan priced 1 id, t plan priced 1 p50 > 0]) = ["rfi-006", true]
  (refine [planned (start .. [acts := examples, view := view-for-tests, first := 20]), [gen : 7]]) plan said runs = 20
  (s : update [planned (start .. [acts := examples, view := view-for-tests, first := 20]), [on : "days", id : "activity-power", text : "5"]], [s acts 3 finish, s plan finish]) = ["2027-04-27", "2027-04-27"]
  (update [start .. [acts := examples, first := 20], [on : "days", id : "activity-power", text : "x"]]) note = "Working days are a whole number, 1 or more."
  (draw (planned (start .. [acts := examples, view := view-for-tests, first := 20]))) 1 3 text = "2 critical"
