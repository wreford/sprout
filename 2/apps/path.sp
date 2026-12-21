title : "PATH"

kind : "app"

requires : ["save", "later"]

about : "PATH combines the schedule and Full Monte Carlo (FMC), using one project network and one forecast: the activities of the project in view, CORE's own in the one store (decision 80), worked out by ring 3's schedule core (decision 81) as 1.0's engine works them: each one's dates, its float and whether it is critical, and the finish. Full Monte Carlo: the runs take in the project's risks (chance, days and cost, on the activity each bears on) and the open items holding work (each clears on its expected day; nothing it holds starts before), and give the P10 to P90 finish and cost; each activity's P50 to P80 finish and how often it is critical show on its bar, and what waiting on each open item costs (ring 3's cost of waiting: free until its float is used up, then what a day of delay costs; an item is found through a component it names, too). The first 500 runs answer a change at once; more follow in the background, a slice a turn, until the P80 is known to a working day (10,000 at most). Changing an activity's working days keeps its new finish and works it all out again. New scenario (decision 88): a fork of the project in this page's state, its changes (working days, a start, a crew, a risk, an open item held longer) worked out beside the real schedule; nothing on it reaches the store until a person applies it, with a why. Dates read DDMMMYYYY; critical is red, never green. The projects, activities, risks and open items are CORE's demonstration: made up."

view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""]], portfolios : []]

#examples-are-cores : "three of CORE's activities (data.js) as the store gives them, their dates and links trimmed to these three: a done one, one started, and one that waits for both; one of CORE's risks and one of its RFIs, linked to the last, and its project (cost trimmed)"
examples :
  [id : "activity-pad", project : "harbour-island", name : "Gravel pad", start : "2027-04-06", finish : "2027-04-13", pct : 100, crew : "site crew", wbs : "", after : "", with : "", fastest : "", slowest : ""]
  [id : "activity-wash", project : "harbour-island", name : "Washroom trailer and portable toilets", start : "2027-04-19", finish : "2027-04-20", pct : 20, crew : "site crew", wbs : "", after : "activity-pad", with : "", fastest : 2, slowest : 3]
  [id : "activity-power", project : "harbour-island", name : "Temporary power and propane", start : "2027-04-21", finish : "2027-04-23", pct : 0, crew : "electrician", wbs : "", after : "activity-pad, activity-wash", with : "", fastest : "", slowest : ""]
risk-examples : [[id : "risk-02", project : "harbour-island", p : 5, days : 3, cost : 7400, status : "Watch", links : "activity-power"]]
item-examples : [rfis : [[id : "rfi-006", project : "harbour-island", status : "Open", due : "2027-04-26", expected : "", links : "activity-power"]]]
project-examples : [[id : "harbour-island", budget : 486000, forecast : 512520, start : "2027-03-15", finish : "2028-11-30", host : "elsewhere", indirect : 650, delay : ""]]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], acts : [], risks : [], open : [], projects : [], sel : "", note : "", critical-only : false, forecast-detail : false, completed-open : false, holds-open : false, risk-mode : false, risk-target : "", risk-list-open : false
  first : 500, slice : 500, target : 10000, gen : 0, who : "", kinds : [], decisions : []
  forks : [], at : "", form : "Working days", draft : [act : "", n : "", date : "", p : "3", cost : "", crew : "", item : ""], why : "", fork-runs : 2000
  plan : [finish : "", rows : [], items : [], risks : [], said : [runs : 0], settled : false, drivers : [], driven : false, cost : false, waits : [runs : 0, rows : [], items : [], day : [p50 : 0, p80 : 0], today : [p50 : 0, p80 : 0], next : ""]]

#working-days : "an activity's working days, as 1.0's engine counts them: from its start to its finish on the weekdays calendar, 1 at least; 0 for a milestone (one day, no crew)"
days-of : [a | if (milestone-of a) [0, weekdays index (a finish) - (weekdays index (a start)) + 1 max 1]]

#a-length : "an activity with a new length in working days: its start kept, its finish moved to match"
with-days : [a n | if (started-of a) [if (a has "remaining-days") [a .. [remaining-days := n], a .. [remaining-days : n]], a .. [finish := (weekdays add [a start, n - 1 max 0])]]]
editable-days : [a | v : (a get "remaining-days" else ""), if (started-of a and (a pct < 100)) [if (v != "" and (v > 0)) [v, days-of a * (1 - (a pct / 100)) + 0.5 floor max 1], days-of a]]

#as-the-engine-reads-them : "CORE's activities (each with its length, days-of) as the schedule's core takes them: days, percent done, fastest and slowest when both are given (else 1.0's assumed range, network's own), after and with (ids, with commas; CORE lists neither among the fields, so they may not be there) only to activities among them, and held-until: the latest day an open item holding it clears"
network-of : [acts today items |
  ids : (acts each [activity | [activity id, true]] from-pairs)
  links : [activity field | written : (activity get field), if (written = none) [[], (written words join "") split "," keep [link | ids has link]]]
  range : [a | if (a fastest != "" and (a slowest != "")) [[low : a fastest, high : a slowest], []]]
  holding : (items keep [item | item date != ""] each [item | item holds each [work | [work, item date]]] fold [[], [joined pairs | joined .. pairs]] group [pair | pair 1])
  held : [activity | holding get (activity id) else [] fold ["", [latest pair | if (pair 2 > latest) [pair 2, latest]]]]
  network [acts each [a | [id : a id, start : (actual-start-of a), days : (actual-days-of a), milestone : ((a get "activity-type" else "") = "Milestone"), started : (started-of a), retained : ((a get "progress-mode" else "") = "Retained logic" and ((a get "actual-start" else "") != "") and ((a get "actual-start" else "") <= today)), remaining-days : (a get "remaining-days" else ""), done : (if (a pct = "") [0, a pct]), after : links [a, "after"], with : links [a, "with"], finish-after : links [a, "finish-after"], finish-with : links [a, "finish-with"], lag : (a get "lag" else []), not-before : (a get "not-before" else ""), finish-by : (a get "finish-by" else ""), held-until : held a] .. (range a)], weekdays, today]
]

#hedged : "the activities in view as the runs take them: the network with the open items holding them (each date moved later for those in late), the project's risks and, with one project in view, its cost basis; and for what waiting costs, the same with no open item holding anything (free) and what a day of delay costs as a range (day)"
hedged :
  s late |
  mine : (in-view [s acts, s view] each [a | a .. [length : days-of a]])
  ids : (mine each [activity | [activity id, true]] from-pairs)
  items : (s open each [item | item .. [holds := (item holds keep [work | ids has work])]] keep [item | item holds count > 0])
  moved : (items each [i | if ((i id) is-in (late)) [i .. [date := (weekdays add [i date, 7])], i]])
  p : (s projects keep [x | x id = (s view project)])
  basis : (if (p count = 1) [cost-basis [p 1, mine], [base : 0, per-day : 0, planned : s today, day : [0, 0, 0]]])
  rs : risks-in [in-view [s risks, s view], mine]
  [acts : mine, items : items, risks : rs, cost : (p count = 1), day : basis day, net : hedge [network-of [mine, s today, moved], rs, basis], free : hedge [network-of [mine, s today, []], rs, basis]]

#the-plan : "the activities in view worked out again: the critical path's dates, float and critical ones, the first runs' P10 to P90 finish and cost (500 runs, seeded: the same each time), and what waiting on the open items costs by the same runs; then more in the background (refine)"
planned :
  s |
  h : hedged [s, []]
  g : (s gen + 1)
  if (h acts count = 0)
    s .. [gen := g, plan := start plan]
    (sc : schedule (h net), fc : forecast [h net, s first, draws 7], go : [on : "refine", gen : g] later, t : s .. [gen := g, plan := [net : h net, sch : sc, acts : h acts, items : h items, risks : h risks, cost : h cost, finish : sc finish, fs : fc finishes, cs : fc costs, said : fc, bars : finish-bars [fc finishes, fc], drivers : [], driven : false, counts : [], slices : 1, settled : false, free : h free, day : h day, waits : cost-of-waiting [h free, h items, h day, s first, draws 7], rows : rows-of [h acts, sc, [], span-of sc]]], t .. [forks := (t forks each [f | f .. [seen := compared [t, f changes, none]]])])

#more-runs : "the next slice in the background, a turn each (EVENT-LOOP.md rules 16 and 17): one more slice of runs (its own draws) with each activity's odds counted, until the P80 finish is known to a working day and its cost to half a per cent (2,000 runs at least, as 1.0's FMC) or the target is reached. While the first runs can't tell the P50 of today's cost of waiting from its P80, each slice's runs are added to it too (wait-runs, the slice's draws). An event from an older plan is let go."
refine : [s e | p : s plan, if (e gen != (s gen) or (p said runs = 0) or (p settled)) [s, more s]]
more :
  s |
  p : s plan
  k : (p slices + 1)
  d : draws (6 + k)
  fc : forecast [p net, s slice, d]
  h : activity-odds [p net acts, p net risks, s slice, d]
  prior : (if (p counts count = 0) [activity-odds [p net acts, p net risks, s first, draws 7], p counts])
  all : (h count times [i | prior i + (h i)])
  fs2 : p fs .. (fc finishes)
  cs2 : p cs .. (fc costs)
  f : forecast-said [p net calendar, fs2, cs2]
  done : (fs2 count >= (s target) or (fs2 count >= 2000 and (f band <= 1) and (f cost band <= (f cost p80 * 0.005 max 1))))
  go : (if (done) [[on : "drive", gen : s gen, from : 1] later, [on : "refine", gen : s gen] later])
  w : p waits, same : (w today p80 > 0 and (money-range [w today p50, w today p80] = (w today p50 to-the-100)))
  w2 : (if (same) [wait-said [p free, p items, w rows .. (wait-runs [p free acts, p free risks, held-places [p free, p items], p day, s slice, d])], w])
  s .. [plan := p .. [waits := w2, fs := fs2, cs := cs2, said := f, bars := finish-bars [fs2, f], counts := all, slices := k, settled := done, rows := rows-of [p acts, p sch, odds-of [all, p net acts, p net calendar], span-of (p sch)]]]

#finish-bars : "where the runs land, as the project home draws it: 24 bars across the runs' finishes, each a height 0 to 8 (zero for empty bins) and whether it is before the P50, from the P50 to the P80 (lit) or past it; worked out once a slice, not on every draw"
finish-bars :
  finishes said |
  earliest : (if (finishes count = 0) [0, finishes fold [finishes 1, [m f | m min f]]])
  latest : (if (finishes count = 0) [0, finishes fold [finishes 1, [m f | m max f]]])
  width : (latest - earliest + 1 / 24)
  -- Bucket each run once; the shared group word retains the same bin boundaries.
  bins : (finishes group [f | f - earliest / width floor + 1])
  counts : (24 times [k | (bins get k else []) count])
  top : (counts fold [1, [m c | m max c]])
  i50 : (weekdays index (said p50))
  i80 : (weekdays index (said p80))
  if (finishes count = 0) [[], 24 times [k | middle : (k - 0.5 * width + earliest), [h : (if (counts k = 0) [0, counts k * 7 / top + 0.5 floor + 1]), part : (if (middle < i50) ["early", if (middle <= (i80 + 1)) ["likely", "late"]])]]]

#what-drives-the-p80 : "what drives the P80, as the lab's finish page works it out (2/lab/fmc-facts.js): once the runs have settled, on the first runs' own draws (the first forecast's and the first slice's), one at a time, each activity ahead at its slowest and at its fastest (the most often critical first; its fastest not run when its slowest moves no run and it is never critical, as the lab's page skips it) and each risk with days never and always firing, the rest as drawn; each one's P80 against the P80 of the same runs as drawn, in working days. Six a turn in the background (EVENT-LOOP.md rules 16 and 17) until all are in"
pin : [acts place days | acts count times [k | a : (acts k), if (k = place) [a .. [low := days, likely := days, high := days, shape := []], a]]]
pin-risk : [risks place chance | risks count times [k | if (k = (place - 1 * 4 + 1)) [chance, risks k]]]
same-runs : [s acts risks | monte-carlo [acts, risks, s first, draws 7] .. (monte-carlo [acts, risks, s slice, draws 8])]
p80-of : [finishes | (finishes quantiles [0.8]) 1 at]
driver-list :
  p |
  acts : (p net acts)
  critical : [k | p counts (k - 1 * 65 + 1)]
  ahead : ((acts count times [k | k]) keep [k | acts k done < 1 and (acts k high > (acts k low))] sort-by [k | 0 - (critical k)])
  (ahead each [k | [kind : "activity", place : k]]) .. ((p net risks count / 4 times [j | [kind : "risk", place : j]]) keep [x | p net risks (x place - 1 * 4 + 2) > 0])
swing :
  s p named x base |
  acts : (p net acts)
  risks : (p net risks)
  b80 : p80-of base
  shift : [runs | p80-of runs - b80]
  if (x kind = "activity")
    (a : (acts (x place)), id : (p net ids (x place)), slow : same-runs [s, pin [acts, x place, a high], risks], still : (slow = base and (p counts (x place - 1 * 65 + 1) = 0)), [id : id, kind : "activity", name : ((p acts keep [y | y id = id]) 1 name), fast : (if (still) [0, shift (same-runs [s, pin [acts, x place, a low], risks])]), slow : shift slow])
    (r : (named (x place)), [id : r id, kind : "risk", name : (((s risks keep [y | y id = (r id)]) 1 get "title") else (r id)), fast : shift (same-runs [s, acts, pin-risk [risks, x place, 0]]), slow : shift (same-runs [s, acts, pin-risk [risks, x place, 1]])])
drive : [s e | if (e gen != (s gen) or (s plan settled = false)) [s, drive-some [s, e from]]]
drive-some :
  s from |
  p : s plan
  list : driver-list p
  named : (risks-in [in-view [s risks, s view], p acts] sort [a b | a id < (b id)])
  base : (p fs take (s first + (s slice)))
  got : (list drop (from - 1) take 6 each [x | swing [s, p, named, x, base]])
  go : (if (from + 6 > (list count)) [true, [on : "drive", gen : s gen, from : (from + 6)] later])
  s .. [plan := p .. [drivers := p drivers .. got, driven := (from + 6 > (list count))]]

#span : "the working days a schedule's bars stretch over: its first activity's start to its finish"
span-of : [sch | [sch activities fold [sch end, [m r | m min (r at)]], sch end]]

#rows : "each activity of a schedule with what its line shows, earliest first: its bar's places (1 to 40) over span (working-day numbers, from and to: a what-if's bars and the real ones share one), today's (0 when outside), and, once runs have counted them, how often it was critical and its P50 and P80 finish"
rows-of :
  acts sch odds span |
  by : (acts group [a | a id])
  ob : (if (odds count = 0) [[], (sch activities count times [k | [sch activities k id, odds k]]) from-pairs])
  lo : span 1, hi : span 2
  place : [n | n - lo * 39 / (hi - lo max 1) floor + 1]
  now : (if (sch today >= lo and (sch today <= hi)) [place (sch today), 0])
  sch activities sort-by [a | a at] each [r |
    a : (by get (r id) 1), o : (if (odds count = 0) [none, ob get (r id)])
    mark : [d | if (o = none) [0, place (weekdays index d) min 40]]
    shown : [name : a name, pct : a pct, length : (if (r remaining > 0) [r remaining, a length]), started : (started-of a), from : place (r at), to : (if (r days = 0) [place (r at) - 1, place (r at + (r days) - 1)]), slack : (r float * 39 / (hi - lo max 1) floor), now : now]
    r .. shown .. [odds : o, p50 : (if (o = none) [0, mark (o p50)]), p80 : (if (o = none) [0, mark (o p80)])]
  ]

-- Use the same exact reference graph as Schedule; a host without related falls back to full records.
near-records : [kind refs | if (refs count = 0) [[], (got : (try [kind related [references : refs, holding : (kind = "wbs")]]), if ((got get "ok") = none) [kind records, got ok])]]
#first-open : "CORE's activities, risks and projects, the open items holding its activities, the components read too so an item is found through one it names (worked out once here, not at each change), today, and the project in view"
opened : [s e |
  found : "activities" records
  ks : hold-candidate-sources [found, near-records]
  items : open-items [ks, found]
  t : s .. [today := e today, who := e who, view := (e project view-of), acts := found, risks := "risks" records, projects := "projects" records, open := items, kinds := ks, decisions := ("decisions" records each [d | d id])]
  planned t
]

#a-new-length : "an activity's working days changed: its finish moves to match (its start kept), it is saved, and the schedule is worked out again; a number of 1 or more, or nothing changes"
change-days :
  s id text |
  n : text number
  a : act-of [s, id]
  if (a = none) [s .. [note := "Activity is no longer available."],
    if (a pct >= 100 or (days-of a = 0)) [s .. [note := "Completed activities and milestones cannot have their duration changed."],
      if (n = none or (n < 1) or (n != (n floor))) [s .. [note := "Working days are a whole number, 1 or more."],
        (b : with-days [a, n], "activities" save b, planned (s .. [acts := held [s acts, b], note := "{a name}: {n} {if (started-of a) ["remaining ", ""]}working days."]))]]]

#what-ifs : "WHAT-IF (Hedge, decision 65): a what-if is a fork of the project: its changes, kept by name in the page's state and made on copies of the activities, risks and open items (cells never change, so the copy costs nothing and can't touch the real ones); nothing on it reaches the store until a person applies it. Several are kept side by side; each is worked out against the real schedule with the same dice."
fork-of : [s | (s forks find [x | x name = (s at)])]
act-of : [s id | found : (s acts keep [x | x id = id]), if (found count = 0) [none, found 1]]
plural : [n | if (n = 1) ["", "s"]]
and-list : [xs | n : xs count, if (n < 2) [xs join "", "{(xs take (n - 1)) join ", "} and {xs last}"]]
likelihood : [p | ["rare", "unlikely", "possible", "likely", "almost certain"] (p max 1 min 5)]

#on-a-fork : "the project as a what-if's changes leave it: an activity's working days; its start moved (its length kept); a crew's activities not done shared by more crews (their working days divided by how many, rounded up: the schedule doesn't level crews yet, so more crews only speed their own work); a new risk; an open item clearing later"
forked :
  s changes |
  one : [t c |
    a : (if (c has "act") [act-of [t, c act], none])
    c what match
      "days", t .. [acts := held [t acts, with-days [a, c n]]]
      "start", t .. [acts := held [t acts, with-days [a .. [start := c date], days-of a]]]
      "crews", t .. [acts := (t acts each [x | if (x crew = (c crew) and (x pct < 100) and (days-of x > 0)) [with-days [x, editable-days x + (c n) - 1 / (c n) floor], x]])]
      "risk", t .. [risks := t risks .. [c risk]]
      "hold", t .. [open := (t open each [i | if (i id = (c item)) [i .. [date := (weekdays add [i date, c n])], i]])]
  ]
  changes fold [s, [t c | one [t, c]]]

#runs-alike : "s fork-runs runs in slices as PATH's own refining draws them (draws 7, then 8, 9 …), so a what-if and the real schedule meet the same dice and differ only by what changed"
runs-of : [s net |
  got : (s fork-runs / (s slice) floor max 1 times [i | forecast [net, s slice, draws (6 + i)]])
  forecast-said [net calendar, got fold [[], [a f | a .. (f finishes)]], got fold [[], [a f | a .. (f costs)]]]
]

#in-words : "a what-if's change said plainly, against the real activities"
change-words :
  s c |
  a : (if (c has "act") [act-of [s, c act], none])
  c what match
    "days", (d : (c n - (editable-days a)), if (d > 0) ["{d} more working day{plural d} on {a name}", if (d < 0) ["{0 - d} fewer working day{plural (0 - d)} on {a name}", "{a name} at {c n} working days"]])
    "start", "{a name} starting {c date ddmmmyyyy}"
    "crews", if (c n = 2) ["a second crew of {c crew}", "{c n} crews of {c crew}"]
    "risk", "a {likelihood (c risk p)} risk on {a name} of {c risk days} working day{plural (c risk days)} and {c risk cost to-the-100}"
    "hold", "{c item} clearing {c n} working day{plural (c n)} later"

#how-far : "how far a date moved, in calendar days, said plainly: by weeks when it's whole weeks"
how-far : [d | n : (d max (0 - d)), "{if (n mod 7 = 0) ["{n / 7} week{plural (n / 7)}", "{n} day{plural n}"]} {if (d > 0) ["later", "earlier"]}"]

#against : "a what-if worked out beside the real schedule: its critical path and runs, the finish, P50 and P80 and the cost's both ways, the activities that became critical or stopped being critical, both sets of bars over one span, and the difference in a sentence. was: the last time (the real schedule's runs are kept while it hasn't changed)"
compared :
  s changes was |
  f : forked [s, changes]
  h : hedged [f, []]
  fs : schedule (h net)
  -- The alternative is compared on the real plan's base cost, daily delay rate and planned finish. Moving a stored planned finish inside the fork must not erase its own delay.
  fr : runs-of [f, h net .. [cost := (s plan net cost)]]
  rr : (if (was != none and (was gen = (s gen))) [was real, runs-of [s, s plan net]])
  rs : (s plan sch)
  span : [(span-of rs) 1 min ((span-of fs) 1), rs end max (fs end)]
  real-rows : (rows-of [s plan acts, rs, [], span] keep [r | r pct < 100])
  fork-rows : rows-of [h acts, fs, [], span]
  crit : [rows | rows keep [r | r critical and (r pct < 100)] each [r | r id]]
  rc : crit real-rows, fc : crit fork-rows
  named : [id | (real-rows find [r | r id = id]) name]
  moved : [["finish", rs finish days-to (fs finish)], ["P80", rr p80 days-to (fr p80)]]
  went : (moved keep [m | m 2 != 0]), stayed : (moved keep [m | m 2 = 0])
  subject : and-list (changes each [c | change-words [s, c]])
  verb : (if (changes count = 1) ["s", ""])
  cost : (if (s plan cost) [(d : (fr cost p80 - (rr cost p80)), if (d = 0) ["", "; the cost P80 goes {if (d > 0) ["up", "down"]} {d max (0 - d) to-the-100}"]), ""])
  sentence : (if (changes count = 0) ["Nothing changed yet: change something below and it's worked out against the real schedule at once.", if (went count = 0) ["{subject} leave{verb} the finish and the P80 where they were{cost}.", "{subject} move{verb} {and-list (went each [m | "the {m 1} {how-far (m 2)}"])}{if (stayed count = 0) ["", "; the {stayed 1 1} stays"]}{cost}."]])
  [gen : s gen, real : rr, fork : fr, finish : fs finish, said : sentence, on : (fc keep [x | x is-in rc = false] each named), off : (rc keep [x | x is-in fc = false] each named), rows : (real-rows each [r | [real : r, fork : (fork-rows find [x | x id = (r id)])]])]

#a-change : "the form's change checked and added to the what-if in view, then worked out again; a mistake says what to write instead, with an example"
add-change :
  s |
  d : s draft, f : fork-of s, a : act-of [s, d act], n : (d n number)
  z : [t | if (t = "") [0, t number]], rn : z (d n), k : z (d cost)
  whole : [v least | v != none and (v >= least) and (v = (v floor))]
  c : (s form match
    "Working days", if (a = none) [[note : "Pick an activity first."], if (a pct >= 100 or (days-of a = 0)) [[note : "Completed activities and milestones cannot have their duration changed."], if (whole [n, 1]) [[change : [what : "days", act : a id, n : n]], [note : "Working days are a whole number, 1 or more: \"{d n}\" isn't one. Example: 12."]]]]
    "Start", if (a = none) [[note : "Pick an activity first."], if (started-of a) [[note : "Started activities retain their actual start."], if (d date = "") [[note : "Pick the day it starts."], [change : [what : "start", act : a id, date : (if (weekdays is-working (d date)) [d date, weekdays add [d date, 1]])]]]]]
    "Crew", if (d crew = "") [[note : "Pick a crew first."], if (whole [n, 2]) [[change : [what : "crews", crew : d crew, n : n]], [note : "Crews are a whole number, 2 or more: \"{d n}\" isn't one. Example: 2 for a second crew."]]]
    "Risk", if (a = none) [[note : "Pick the activity the risk bears on first."], if (whole [rn, 0] and (whole [k, 0]) and (rn + k > 0)) [[change : [what : "risk", act : a id, risk : [id : ("risk" next-id (forked [s, f changes] risks each [r | r id])), project : a project, title : "What-if: a risk on {a name}", cause : "", effect : "", owner : s who, p : (d p number), i : 3, cost : k, days : rn, response : "", status : "Open", trend : "", links : a id]]], [note : "A risk needs whole working days or a cost if it happens, or both: \"{d n}\" days and \"{d cost}\" dollars won't do. Example: 8 days and 9000."]]]
    "Open item", if (d item = "") [[note : "Pick an open item first."], if (whole [n, 1]) [[change : [what : "hold", item : d item, n : n]], [note : "How much longer is a whole number of working days, 1 or more: \"{d n}\" isn't one. Example: 10."]]])
  if (c has "note") [s .. [note := c note], (cs : f changes .. [c change], s .. [note := "", forks := (s forks each [x | if (x name = (f name)) [x .. [changes := cs, seen := compared [s, cs, x seen]], x]])])]

#take-back : "a change taken off the what-if in view (its place, from 1)"
take-back : [s k | f : fork-of s, cs : (f changes count times [i | i] keep [i | i != k] each [i | f changes i]), s .. [forks := (s forks each [x | if (x name = (f name)) [x .. [changes := cs, seen := compared [s, cs, x seen]], x]])]]

#a-new-what-if : "a new what-if, named What-if 1, 2 … (the first number free), nothing changed yet, in view"
new-fork : [s | names : (s forks each [x | x name]), k : (s forks count + 1 times [i | i] keep [i | "What-if {i}" is-in names = false]) 1, n : "What-if {k}", s .. [forks := s forks .. [[name : n, changes : [], seen : compared [s, [], none]]], at := n, note := "", why := ""]]

#renamed : "the what-if in view under a new name: not empty, and not another's"
renamed : [s t | n : (t words join " "), if (n = "" or (s forks keep [x | x name = n and (n != (s at))] count > 0)) [s .. [note := "A what-if needs a name of its own: \"{t}\" is empty or taken. Example: Second crane."], s .. [forks := (s forks each [x | if (x name = (s at)) [x .. [name := n], x]]), at := n, note := ""]]]

#apply : "a person applies a what-if (an assistant never does): its changed activities, new risks and open items cleared later are saved to the project in this one turn (one transaction, the change log naming who), with a decision of CORE's kind saying what was decided, by whom, when and why; then the what-if is gone and the schedule is as it was on it. Without a why nothing is saved."
apply :
  s |
  f : fork-of s
  if (s why words count = 0 or (f changes count = 0)) [s .. [note := (if (f changes count = 0) ["Nothing to apply: change something on {f name} first.", "Say why first, in a few words (as: the crane hire is confirmed): Apply keeps who and why with the change."])], applied [s, f]]
applied :
  s f |
  t : forked [s, f changes]
  acts : (t acts keep [a | was : act-of [s, a id], a start != (was start) or (a finish != (was finish))])
  risks : (t risks drop (s risks count))
  items : (t open keep [i | was : (s open find [x | x id = (i id)]), i date != (was date)])
  kept : (items each [i | (s kinds get (i kind) keep [r | r id = (i id)]) 1 with ["expected", i date]])
  go : (acts each [a | "activities" save a], risks each [r | "risks" save r], items count times [j | (items j kind) save (kept j)])
  ids : (acts each [a | a id]) .. (risks each [r | r id]) .. (items each [i | i id])
  d : [id : ("decision" next-id (s decisions)), project : project-for (s view), title : "What-if applied: {f name}", by : s who, on : s today, why : (s why words join " "), links : (ids join ", ")]
  saved : ("decisions" save d)
  planned (s .. [acts := t acts, risks := t risks, open := t open, decisions := s decisions .. [d id], forks := (s forks keep [x | x name != (f name)]), at := "", why := "", note := "Applied {f name}: {f seen said} Kept with your name and why as {d id}."])

#discard : "the what-if in view thrown away: nothing on it was ever saved"
discard : [s | s .. [forks := (s forks keep [x | x name != (s at)]), at := "", why := "", note := "{s at} discarded: nothing on it was saved."]]

#what-if-list : "the what-ifs kept, each a button with what it does in a sentence, and New scenario"
what-ifs : [s | box ([row [label "What-ifs", button ["New scenario", [on : "try"]]], if (s view project = "harbour-island") [link ["../lab/?project=harbour-island&date={s today}#advanced-studies", [label "Advanced scenario studies"]] .. [class : "quiet"], nothing]] .. (s forks each [f | column [button [f name, [on : "fork", is : f name]], para (f seen said) .. [class : "quiet"]]]))]

#change-form : "what can be changed on a what-if, one form at a time: an activity's working days, its start, a crew's size, a new risk, an open item clearing later"
change-form :
  s |
  d : s draft
  box-for : [k hint kind | field-edit [hint, d get k, [on : "draft", field : k], kind]]
  activity : pick ["Activity", [["", "Pick one"]] .. (s plan rows keep [r | r pct < 100 and (if (s form = "Start") [r started = false, if (s form = "Working days") [r length > 0, true]])] each [r | [r id, r name]]), d act, [on : "draft", field : "act"]]
  crews : (s plan acts keep [a | a crew != "" and (a pct < 100)] each [a | a crew] unique)
  items : (s plan items keep [i | i date != ""] each [i | [i id, "{i id}, clears {i date ddmmmyyyy}"]])
  box
    choices ["Change", ["Working days", "Start", "Crew", "Risk", "Open item"], s form, [on : "form"]]
    s form match
      "Working days", column [activity, box-for ["n", "Working days", "number"]]
      "Start", column [activity, box-for ["date", "Starts", "date"]]
      "Crew", column [pick ["Crew", [["", "Pick one"]] .. (crews each [c | [c, c]]), d crew, [on : "draft", field : "crew"]], box-for ["n", "Crews", "number"]]
      "Risk", column [activity, pick ["Likelihood", 5 times [i | ["{i}", "{i}: {likelihood i}"]], d p, [on : "draft", field : "p"]], box-for ["n", "Working days if it happens", "number"], box-for ["cost", "Cost if it happens", "number"]]
      any, column [pick ["Open item", [["", "Pick one"]] .. items, d item, [on : "draft", field : "item"]], box-for ["n", "Working days later", "number"]]
    button ["Add to {(fork-of s) name}", [on : "add-change"]]

#a-what-if : "the what-if in view beside the real schedule (one at a time on a phone): the difference in a sentence, the finish, P50 and P80 and the cost's both ways, what became critical or stopped being, its changes (each can be taken back), a change to make, each activity's real bar with the what-if's under it, and Apply or Discard in thumb reach at the bottom"
what-if-view :
  s |
  f : fork-of s, w : f seen, p : s plan
  both : [l a b | row [label l, chip "real {a}", chip "what-if {b}" .. [class : "fork"]]]
  bars : [r fork | b : bar [r from, r to, r slack, 0, 0, r now, r critical and (r pct < 100)], if (fork) [b .. [class := "{b class} fork"], b]]
  column
    row [heading "What-if", chip "{f changes count} change{plural (f changes count)}", today-label (s today)]
    row ([button ["Real schedule", [on : "fork", is : ""]]] .. (s forks each [x | button [x name, [on : "fork", is : x name]] .. [active : (x name = (s at))]]) .. [button ["New", [on : "try"]]])
    if (s note = "") [nothing, para (s note)]
    box
      text-box [text : f name, on : [on : "name"], hint : "Name of this what-if"]
      para (w said)
      both ["Finish", p finish ddmmmyyyy, w finish ddmmmyyyy]
      both ["P50", w real p50 ddmmmyyyy, w fork p50 ddmmmyyyy]
      both ["P80", w real p80 ddmmmyyyy, w fork p80 ddmmmyyyy]
      if (p cost) [both ["Cost P50", short-money (w real cost p50), short-money (w fork cost p50)], nothing]
      if (p cost) [both ["Cost P80", short-money (w real cost p80), short-money (w fork cost p80)], nothing]
      if (w on count = 0) [nothing, row ([label "Now critical"] .. (w on each [x | chip x .. [class : "critical"]]))]
      if (w off count = 0) [nothing, row ([label "No longer critical"] .. (w off each [x | chip x]))]
      para "{w fork runs grouped} Monte Carlo runs each way, the same dice for both. Both comparison costs use the real plan’s base cost, daily delay rate and stored finish reference. Nothing changes until Apply; after applying, the stored plan becomes the new cost reference." .. [class : "quiet"]
    box ([label "Changes on {f name}"] .. (if (f changes count = 0) [[para "None yet." .. [class : "quiet"]], f changes count times [k | row [para (change-words [s, f changes k]), button ["Take back", [on : "take-back", k : k]]]]]))
    change-form s
    para "Each activity not done: the real schedule's bar, and the what-if's under it (edged)." .. [class : "quiet"]
    column (w rows each [r | box [row [label (r real name), if (r fork critical) [chip "critical" .. [class : "critical"], chip "float {r fork float}"], if (r real from != (r fork from) or (r real to != (r fork to))) [chip "moved", nothing]], bars [r real, false], bars [r fork, true]]])
    dock [text-box [text : s why, on : [on : "why"], hint : "Why apply it", live : true], row [button ["Apply", [on : "apply"]], button ["Discard", [on : "discard"]]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", planned (state .. [view := state view .. [project := event is]])
    "pick", state .. [sel := (if (state sel = (event is)) ["", event is]), note := ""]
    "show", if (event id = "fmc") [state .. [risk-mode := true, note := ""], state .. [risk-mode := false, sel := event id, note := "", critical-only := false, completed-open := true]]
    "risk-view", state .. [risk-mode := (event is = "fmc"), note := ""]
    "risk-target", target-date [state, event text]
    "risk-list", state .. [risk-list-open := (state risk-list-open = false)]
    "holds-list", state .. [holds-open := (state holds-open = false)]
    "critical-only", state .. [critical-only := (state critical-only = false)]
    "forecast-detail", state .. [forecast-detail := (state forecast-detail = false)]
    "completed-open", state .. [completed-open := (state completed-open = false)]
    "days", change-days [state, event id, event text]
    "delay", set-delay [state, event]
    "refine", refine [state, event]
    "drive", drive [state, event]
    "try", new-fork state
    "fork", state .. [at := event is, note := "", why := ""]
    "name", renamed [state, event text]
    "form", state .. [form := event is, note := ""]
    "draft", state .. [draft := (state draft with [event field, said event])]
    "add-change", add-change state
    "take-back", take-back [state, event k]
    "why", state .. [why := event text]
    "apply", apply state
    "discard", discard state
    any, state

#the-forecast : "the finish the critical path gives, then what the runs say: the P10 to P90 finish and, with one project in view, its cost, how many runs and how sure the P80 is, and what went into them"
odds :
  s |
  p : s plan, f : p said
  box
    row [label "P80 finish {f p80 ddmmmyyyy}" .. [class : "path-p80"], chip "P50 {f p50 ddmmmyyyy}", chip "Critical path {p finish ddmmmyyyy}"] .. [class : "path-forecast-lead"]
    row (p bars each [b | label "" .. [class : "b h{b h} {b part}"]]) .. [class : "spark tall"]
    row [label (range-start p ddmmmyyyy) .. [class : "quiet"], label "P50 to P80 highlighted" .. [class : "quiet"], label (range-finish p ddmmmyyyy) .. [class : "quiet"]] .. [class : "ends"]
    para "{completion-percent [p, p finish]}% of {f runs grouped} runs meet the plan date · P80 sampling precision ±{f band} working days" .. [class : "quiet"]
    button ["Full Monte Carlo risk view", [on : "risk-view", is : "fmc"]]
    button [(if (s forecast-detail) ["Hide forecast details", "Forecast details"]), [on : "forecast-detail"]] .. [active : (s forecast-detail), class : "quiet"]
    if (s forecast-detail)
      column
        if (p cost) [row [label "Cost", chip "P50 {short-money (f cost p50)}", chip "P80 {short-money (f cost p80)}"], nothing]
        if (p cost) [para "P10 {short-money (f cost p10)} to P90 {short-money (f cost p90)}" .. [class : "quiet"], nothing]
        para "{f runs grouped} Monte Carlo runs{if (p settled) ["", ", refining"]}: each activity's working days drawn between its fastest and slowest, {p net risks count / 4} risks that may fire, {p items count} open items holding work, each clearing on its day. Undated holds cannot time-gate the schedule. Weather is not in this forecast." .. [class : "quiet"]
      nothing

#fmc-risk : "The schedule and its risk lens share the same p plan (p fs, p cs, p said, p drivers). A target date only counts existing finishes; it never runs another forecast or changes a record."
range-start : [p | p net calendar date-at (p fs fold [p fs 1, [m f | m min f]])]
range-finish : [p | p net calendar date-at (p fs fold [p fs 1, [m f | m max f]])]
by-date : [p d | cutoff : (p net calendar index (d day-number + 1 date) - 1), p fs keep [f | f <= cutoff] count]
completion-percent : [p d | if (p fs count = 0) [0, by-date [p, d] * 1000 / (p fs count) + 0.5 floor / 10]]
target-date : [s d | valid : (if (d = "") [true, if (d count = 10 and (d split "-" count = 3)) [(d day-number date) = d, false]]), if (valid) [s .. [risk-target := d, note := ""], s .. [note := "Enter a real target date, for example 30JUN2031."]]]
target-box :
  s |
  p : s plan, f : p said, d : (if (s risk-target = "") [p finish, s risk-target])
  box
    label "Finish confidence"
    row [label "Target date", text-box [text : d, on : [on : "risk-target"], hint : "Target finish date", kind : "date"]]
    row [button ["Use plan finish", [on : "risk-target", text : ""]], button ["Use P80", [on : "risk-target", text : f p80]]]
    label "{completion-percent [p, d]}% finish by {d ddmmmyyyy}" .. [class : "fmc-big"]
    para "{by-date [p, d] grouped} of {f runs grouped} current runs finish by that date. A weekend target includes the last working day before it." .. [class : "quiet"]
    para "Critical-path finish: {p finish ddmmmyyyy}. Changing the target only queries the current runs; it does not change the plan." .. [class : "quiet"]
quantiles-box :
  s |
  p : s plan, f : p said
  tile : [name date meaning | column [label name .. [class : "quiet"], label (date ddmmmyyyy) .. [class : "fmc-date"], para meaning .. [class : "quiet"]] .. [class : "fmc-tile"]]
  box
    row [label "Finish distribution", chip "{completion-percent [p, p finish]}% meet plan", chip "{f runs grouped} runs", chip (if (p settled) [if (f runs >= (s target)) ["Sample cap reached", "Precision goal met"], "Refining"])]
    row (p bars each [b | label "" .. [class : "b h{b h} {b part}"]]) .. [class : "spark tall fmc-hist"]
    row [label (range-start p ddmmmyyyy) .. [class : "quiet"], label "P50–P80" .. [class : "quiet"], label (range-finish p ddmmmyyyy) .. [class : "quiet"]] .. [class : "ends"]
    row [tile ["P10", f p10, "1 in 10 by"], tile ["P50", f p50, "1 in 2 by"], tile ["P80", f p80, "4 in 5 by"], tile ["P90", f p90, "9 in 10 by"]] .. [class : "fmc-tiles"]
    para "P80 sampling precision: ±{f band} working days. This estimates stability of the quantile, not the possible range of the project." .. [class : "quiet"]
cost-quantiles :
  s |
  p : s plan, f : p said
  if (p cost)
    box
      label "Cost exposure"
      row (([["P10", f cost p10], ["P50", f cost p50], ["P80", f cost p80], ["P90", f cost p90]]) each [x | column [label (x 1) .. [class : "quiet"], label (short-money (x 2)) .. [class : "fmc-date"]] .. [class : "fmc-tile"]]) .. [class : "fmc-tiles"]
      para "Costs combine the stored project forecast (or budget), risk costs and delay costs. Cost and date percentiles describe their own simulated distributions." .. [class : "quiet"]
    nothing
risk-source-box :
  s |
  p : s plan, rs : p risks, unknown : (p items keep [i | i date = ""]), shown : (if (s risk-list-open) [rs, rs take 6])
  name : [id | found : (s risks find [r | r id = id]), if (found = none) [id, found get "title" else id]]
  activity : [id | found : (p acts find [a | a id = id]), if (found = none) [id, found name]]
  box
    row [label "Inputs behind these runs", chip "{rs count} risks", chip "{p items count} open holds"]
    para "Activity duration ranges, risk probability, days and cost, dependencies and the current weekday calendar. Weather is not modelled in the actual project forecast. Forecasts are not automatically resource-levelled; review resource-capacity proposals in Schedule controls. Correlated risks are not modelled." .. [class : "quiet"]
    if (unknown count > 0) [para "{unknown count} mapped hold{if (unknown count = 1) [" has", "s have"]} no clearance date. Undated holds appear in the holds list but cannot time-gate the network. Resolve those dates before relying on a finish commitment.", nothing]
    if (rs count = 0) [para "No open risks with days or cost in the current project inputs." .. [class : "quiet"], column (shown each [r | column [link ["risks.html?show={r id}", [label (name (r id))]], row [chip "{r chance * 100 + 0.5 floor}% chance", chip "{r days} workdays", chip (short-money (r cost))], para (if (r on = "") ["Applied to project finish (no linked unfinished activity)", "Applied to {activity (r on)}"]) .. [class : "quiet"]] .. [class : "fmc-risk-source"]])]
    if (rs count > 6) [button [(if (s risk-list-open) ["Show fewer risk inputs", "Show all {rs count} risk inputs"]), [on : "risk-list"]], nothing]
risk-view :
  s |
  p : s plan
  column
    row [label "Full Monte Carlo · Schedule risk" .. [class : "fmc-section-title"], chip "Same PATH project calculation"]
    column [column [quantiles-box s, target-box s, cost-quantiles s] .. [class : "fmc-column"], column [what-ifs s, if (p settled) [drivers-view s, box [label "Sensitivity", para "Sensitivity calculations follow forecast sampling; each driver uses the same first draws."]], risk-source-box s, waiting s, delay-box s] .. [class : "fmc-column"]] .. [class : "fmc-grid"]

#waiting : "the open items holding work: today's figure (what a day of waiting costs on everything past its float, a day counted once), then each item: what it holds and through what, the day it clears, and what waiting on it costs (free until a day, then so much a day; ring 3's words, the same the home and TODAY print)"
waiting :
  s |
  p : s plan
  w : p waits, t : wait-today w
  shown : (if (s holds-open) [w items, w items take 3])
  if (p items count = 0) [nothing, box ([label "Open items holding work · {w items count}"] .. (if (t = "") [[], [para "Waiting costs {t}.{if (w next = "") ["", " The next float runs out after {w next ddmmmyyyy}."]}"]]) .. (shown each [i | para "{i id} {holds-said [i, p acts]}{if (i date = "") [", no date to clear by", ", clears {i date ddmmmyyyy}"]}: {wait-line [i, w]}."]) .. (if (w items count > 3) [[button [(if (s holds-open) ["Show first 3 holds", "Show all {w items count} holds"]), [on : "holds-list"]] .. [active : s holds-open]], []]))]

#a-day-of-delay : "what a working day of delay costs the project in view: the one figure the runs and what waiting costs use (ring 3's cost-basis), in parts, each a range with its basis: time-related costs (always counted), liquidated damages and lost revenue (each counted when switched on). A button with the day's range opens them; each change is saved to the project through the loop, with your name, and the plan worked out again"
delay-parts : [["time", "Time-related costs"], ["ld", "Liquidated damages"], ["revenue", "Lost revenue"]]
no-part : [on : false, low : 0, likely : 0, high : 0, per : "working day", basis : ""]
project-of : [s | s projects find [x | x id = (s view project)]]
#its-delay : "a project's delay as kept, or, when none is kept, its time-related part at the figure already in use (its indirect rate, or worked out by rule), so a part added never drops it"
delay-of : [p acts | kept : (p get "delay" else ""), pd : (cost-basis [p, acts]) per-day, if (kept = "") [[time : no-part .. [on := true, low := pd, likely := pd, high := pd, basis := "the project's indirect rate, or worked out by rule from its budget"]], kept]]
delay-box :
  s |
  p : project-of s
  if (p = none or (s plan cost = false))
    nothing
    (d : (cost-basis [p, s acts]) day, kept : delay-of [p, s acts], open : (s sel = "delay"), column ([button ["A day of delay: {money-range [d 1, d 3]}", [on : "pick", is : "delay"]] .. [active : open, hint : "What a working day of delay costs: its parts"]] .. (if (open) [[para "Dollars a working day. The runs, and what waiting on an open item costs, use the parts counted, added up." .. [class : "quiet"]] .. (delay-parts each [k | part-box [kept get (k 1) else no-part, k]]), []])) .. [class : "delay"])
part-box :
  c k |
  on : (k 1 = "time" or (c get "on" = true))
  num-box : [f name | row [label name, text-box [text : "{c get f else 0}", on : [on : "delay", part : k 1, field : f], hint : name, kind : "number"]]]
  box
    row [label (k 2), if (k 1 = "time") [chip "always counted", button [if (on) ["Counted", "Not counted"], [on : "delay", part : k 1, field : "on"]] .. [active : on]]]
    num-box ["low", "Low"]
    num-box ["likely", "Likely"]
    num-box ["high", "High"]
    row [label "Basis", text-box [text : (c get "basis" else ""), on : [on : "delay", part : k 1, field : "basis"], hint : "What it rests on"]]
#setting-a-day : "a part's field changed: on switched, a number (dollars, 0 or more), or its basis; saved to the project's delay, and the plan worked out again with it"
set-delay :
  s e |
  p : project-of s
  d : delay-of [p, s acts]
  c : (d get (e part) else no-part)
  f : e field
  n : ((e get "text" else "") number)
  bad : (f is-in ["low", "likely", "high"] and (n = none or (n < 0)))
  c2 : (if (f = "on") [c with ["on", (c get "on" = true) = false], if (f = "basis") [c with ["basis", e text], c with [f, if (n = none) [0, n]]]])
  p2 : (p with ["delay", d with [e part, c2]])
  if (bad) [s .. [note := "A day's cost is dollars, 0 or more: \"{e get "text" else ""}\" isn't. Example: 18000."], ("projects" save p2, planned (s .. [projects := held [s projects, p2], note := ""]))]

#one-activity : "an activity (those not done first, earliest first, so a phone's first screen is what's ahead; the done ones after): its name, critical (red) or its float, how often the runs made it critical, its bar, its dates and P50 to P80 finish, and its working days as a button that opens a box to change them (a milestone has none)"
act-box :
  s r |
  box
    row [label (r name), if (r pct >= 100) [chip "done", if (r critical) [chip "critical" .. [class : "critical"], chip "float {r float}"]], if (r odds = none or (r pct >= 100)) [nothing, chip "critical in {r odds critical * 100 + 0.5 floor}% of runs"]]
    bar [r from, r to, r slack, r p50, r p80, r now, r critical and (r pct < 100)]
    row [label "{r start ddmmmyyyy} to {r finish ddmmmyyyy}", if (r length = 0) [chip "milestone", if (r pct >= 100) [chip "{r length} days", button ["{r length} day{if (r length = 1) ["", "s"]}{if (r started) [" left", ""]}", [on : "pick", is : r id]] .. [active : (s sel = (r id))]]], chip "{r pct}% done"]
    if (r retained) [para "Remaining work resumes {r resume ddmmmyyyy}; prior actual start unchanged." .. [class : "quiet"], nothing]
    if (r odds = none or (r pct >= 100)) [nothing, para "P50 {r odds p50 ddmmmyyyy}, P80 {r odds p80 ddmmmyyyy}{if (r odds beyond) [" or later", ""]}" .. [class : "quiet"]]
    if (s sel = (r id) and (r pct < 100) and (r length > 0)) [row [label (if (r started) ["Remaining working days", "Working days"]), text-box [text : "{r length}", on : [on : "days", id : r id], hint : "Working days", kind : "number"]], nothing]

#summary : "the schedule of the project in view in a few figures, for the project's home: its finish and, once runs have been made, the P80 finish"
summary : [s | p : s plan, if (p rows count = 0) [[[0, "activities"]], [[p finish ddmmmyyyy, "finish"]] .. (if (p said runs = 0) [[], [[p said p80 ddmmmyyyy, "P80"]]])]]

draw :
  s |
  p : s plan
  if (s at != "")
    what-if-view s
    column
      row [heading title, chip "{p rows count} activities", chip "{p rows keep [r | r critical and (r pct < 100)] count} critical", today-label (s today)]
      row [button ["Overview", [on : "risk-view", is : "schedule"]] .. [active : (s risk-mode = false)], link ["schedule.html?project={s view project}", [label "Gantt"]] .. [class : "v-button"], button ["FMC risk", [on : "risk-view", is : "fmc"]] .. [active : s risk-mode], if (s risk-mode) [nothing, button ["Work ahead", []] .. [jump : "path-work-ahead", hint : "Jump to unfinished schedule activities"]]] .. [class : "path-mode operational-actions"]
      row [link ["site-path.html?project={s view project}&date={s today}&activity={s sel}&from=path", [label "Project development"]] .. [class : "v-button"], link ["pulse-path.html?project={s view project}&activity={s sel}&to={s today}", [label "Observation timeline"]] .. [class : "v-button"], link ["path-controls.html?project={s view project}&date={s today}&activity={s sel}", [label "Schedule controls"]] .. [class : "v-button"], link ["schedule-studio.html?project={s view project}&date={s today}&activity={s sel}&mode=status", [label "Status updates"]] .. [class : "v-button"]] .. [class : "screen-nav-links"]
      project-pick (s view)
      if (s note = "") [nothing, para (s note)]
      if (p rows count = 0) [para "No activities with this project in view.", if (s risk-mode) [risk-view s, beside s]]

#drivers-view : "what drives the P80, once the runs have settled: the six with the widest swing, each as a meter from its fastest (sooner, left) to its slowest (later, right) about the P80 as drawn, with the working days each way; while it is worked out, a line saying so"
drivers-view :
  s |
  p : s plan
  movers : (p drivers keep [d | d slow - (d fast) > 0] sort-by [d | d fast - (d slow)])
  shown : (movers take 6)
  widest : (shown fold [1, [m d | m max (d slow) max (0 - (d fast))]])
  cells : [days | if (days <= 0) [0, days * 10 / widest + 0.5 floor max 1]]
  sooner : [d | 10 times [k | label "" .. [class : (if (11 - k <= (cells (0 - (d fast)))) ["seg fast", "seg"])]]]
  later : [d | 10 times [k | label "" .. [class : (if (k <= (cells (d slow))) ["seg slow", "seg"])]]]
  line : [d | column [row [label (d name) .. [class : "name"], chip (d get "kind" else "driver")], row [row (sooner d .. (later d)) .. [class : "swing"], label "{0 - (d fast)} days sooner, {d slow} later" .. [class : "days"]] .. [class : "swing-line"]] .. [class : "driver"]]
  rest : ((if (movers count > 6) ["{movers count - 6} more, moving it less. ", ""]) .. (if (p driven) ["{p drivers count} checked, {movers count} moving it on their own.", "{p drivers count} checked, more coming."]))
  if (p settled = false or (p rows count = 0) or (p driven and (p drivers count = 0)))
    nothing
    box ([label "What drives the P80"] .. (if (shown count = 0) [[para (if (p driven) ["Nothing ahead moves the P80 on its own: {p drivers count} checked.", "Working it out…"]) .. [class : "quiet"]], (shown each line) .. [para "One at a time on the first {s first + (s slice)} draws: activity fastest/slowest; risk never/always fires. Rest unchanged. {rest}" .. [class : "quiet"]]]))

#beside : "the schedule with its finish beside it (side by side on a wide screen, the finish kept in view): what the runs say and the what-ifs; what waits, the activities ahead, then those done"
beside :
  s |
  p : s plan
  done : (p rows keep [r | r pct >= 100])
  ahead : (p rows keep [r | r pct < 100])
  critical : (ahead keep [r | r critical])
  showing : (if (s critical-only) [critical, ahead])
  side : (column [odds s, what-ifs s, drivers-view s] .. [class : "finish"])
  main : (column [
    waiting s
    delay-box s
    row [label "Work ahead", button [(if (s critical-only) ["Show all {ahead count}", "Show critical only ({critical count})"]), [on : "critical-only"]] .. [active : (s critical-only)]] .. [class : "path-work-heading", anchor : "path-work-ahead"]
    if (showing count = 0) [para "No unfinished critical activities in this view.", column (showing each [r | act-box [s, r]])]
    if (done count = 0) [nothing, column ([button [(if (s completed-open) ["Hide completed work", "Completed work ({done count})"]), [on : "completed-open"]] .. [active : (s completed-open), class : "quiet"]] .. (if (s completed-open) [done each [r | act-box [s, r]], []]))]
  ] .. [class : "schedule"])
  column [side, main] .. [class : "with-finish"]

#what-if-tests : "the what-if tests' states: the examples with a risk, an RFI holding the last activity (until 26APR2027), their project and a few runs; then a what-if with 2 more working days on the last"
w0 : planned (start .. [acts := examples, risks := risk-examples, open := open-items [item-examples, examples], kinds := item-examples, projects := project-examples, view := view-for-tests, first := 10, slice := 10, fork-runs := 20, who := "Priya Raman", decisions := ["decision-03"]])
sent : [s es | es fold [s, [t e | update [t, e]]]]
w1 : sent [w0, [[on : "try"], [on : "form", is : "Working days"], [on : "draft", field : "act", is : "activity-power"], [on : "draft", field : "n", text : "5"], [on : "add-change"]]]

#tests-run-the-update : "each step a check, from a state with three of CORE's activities, a risk, an RFI holding the last and its project, and a few runs (the editor uses small deterministic samples; the full WASM parity test checks 500 runs): days, the network with the RFI's day, the dates and float, the forecast with cost, a slice in the background, what waiting on the open item costs, a change kept, one refused, the draw"
tests :
  [days-of (examples 1), days-of (examples 2), days-of (examples 3)] = [6, 2, 3]
  (network-of [examples each [a | a .. [length : days-of a]], "2027-04-19", [[id : "rfi-006", date : "2027-04-26", holds : ["activity-power"]]]]) acts 3 start = (weekdays index "2027-04-27")
  (s : planned (start .. [acts := examples, view := view-for-tests, first := 10]), [s plan finish, s plan sch activities 3 float, s plan sch activities 3 critical]) = ["2027-04-23", 0, true]
  (s : planned (start .. [acts := examples, risks := risk-examples, open := open-items [item-examples, examples], projects := project-examples, view := view-for-tests, first := 10]), [s plan finish, s plan cost, s plan said p50 >= "2027-04-29", s plan said cost p50 > 512520]) = ["2027-04-29", true, true, true]
  (s : planned (start .. [acts := examples, risks := risk-examples, open := open-items [item-examples, examples], projects := project-examples, view := view-for-tests, first := 10, slice := 10, target := 20]), t : refine [s, [gen : 1]], [t plan said runs, t plan settled, t plan rows 3 odds critical, t plan rows 3 p80 > 0]) = [20, true, 1, true]
  (s : planned (start .. [acts := examples, open := open-items [item-examples, examples], projects := project-examples, view := view-for-tests, first := 10, slice := 10, target := 20]), w : (s plan waits), [w items 1 id, w items 1 free, w items 1 costing, wait-today w, wait-line [w items 1, w], (waiting s) 2 text]) = ["rfi-006", "2027-04-20", false, "nothing a day today", "free until 20APR2027, then $700 a day", "Waiting costs nothing a day today. The next float runs out after 20APR2027."]
  (refine [planned (start .. [acts := examples, view := view-for-tests, first := 10]), [gen : 7]]) plan said runs = 10
  (s : planned (start .. [acts := examples, risks := risk-examples, open := open-items [item-examples, examples], projects := project-examples, view := view-for-tests, first := 10, slice := 10, target := 20]), t : refine [s, [gen : 1]], d : drive [t, [gen : 1, from : 1]], ds : (d plan drivers), [t plan settled, (drive [s, [gen : 1, from : 1]]) plan drivers count, ds count > 0, ds count = (driver-list (t plan) count), ds keep [x | x fast > 0 or (x slow < 0)] count, ds keep [x | x name = none or (x name = "")] count, (drivers-view d) 1 text, (drivers-view s) = nothing, d plan driven, (drivers-view (d .. [plan := d plan .. [drivers := []]])) = nothing, (drivers-view (d .. [plan := d plan .. [drivers := [[id : "a", name : "A", fast : 0, slow : 0]]]])) 2 text]) = [true, 0, true, true, 0, 0, "What drives the P80", true, true, true, "Nothing ahead moves the P80 on its own: 1 checked."]
  (s : update [planned (start .. [acts := examples, view := view-for-tests, first := 10]), [on : "days", id : "activity-power", text : "5"]], [s acts 3 finish, s plan finish]) = ["2027-04-27", "2027-04-27"]
  (update [start .. [acts := examples, first := 10], [on : "days", id : "activity-power", text : "x"]]) note = "Working days are a whole number, 1 or more."
  (cost-basis [[budget : 100000, start : "2027-04-05", finish : "2027-04-30", host : "", delay : [time : [on : true, low : 300, likely : 400, high : 500], ld : [on : true, low : 1000, likely : 1000, high : 1000], revenue : [on : false, likely : 9000]]], [[finish : "2027-04-30"]]]) day = [1300, 1400, 1500]
  (s : update [planned (start .. [acts := examples, view := view-for-tests, projects := project-examples, first := 10]), [on : "delay", part : "ld", field : "likely", text : "2000"]], t : update [s, [on : "delay", part : "ld", field : "on"]], b : update [t, [on : "delay", part : "ld", field : "low", text : "lots"]], [s projects 1 delay ld likely, s projects 1 delay ld on, s projects 1 delay time likely, (cost-basis [t projects 1, t acts]) day, b note]) = [2000, false, 650, [2650, 2650, 2650], "A day's cost is dollars, 0 or more: \"lots\" isn't. Example: 18000."]
  (draw (planned (start .. [acts := examples, view := view-for-tests, first := 10]))) 1 3 text = "2 critical"
  (s : planned (start .. [acts := examples, view := view-for-tests, first := 20]), b : (s plan bars), [b count, b keep [x | x part = "likely"] count > 0, b fold [0, [m x | m max (x h)]], (beside s) class, (beside s) 1 class, (beside s) 2 class, (odds s) 2 class]) = [24, true, 8, "with-finish", "finish", "schedule", "spark tall"]
  [w1 at, w1 forks count, (fork-of w1) seen finish, w1 acts 3 finish, w1 plan finish, w0 plan finish] = ["What-if 1", 1, "2027-05-03", "2027-04-23", "2027-04-29", "2027-04-29"]
  (fork-of w1) seen said starts-with "2 more working days on Temporary power and propane moves the finish 4 days later"
  (a : sent [w1, [[on : "why", text : "the electricians are short a hand"], [on : "apply"]]], h : update [w0, [on : "days", id : "activity-power", text : "5"]], [a acts = (h acts), a plan finish = (h plan finish), a forks count, a at, a decisions]) = [true, true, 0, "", ["decision-03", "decision-04"]]
  (f : sent [w0, [[on : "try"], [on : "form", is : "Crew"], [on : "draft", field : "crew", is : "electrician"], [on : "draft", field : "n", text : "3"], [on : "add-change"], [on : "form", is : "Open item"], [on : "draft", field : "item", is : "rfi-006"], [on : "draft", field : "n", text : "10"], [on : "add-change"], [on : "form", is : "Risk"], [on : "draft", field : "act", is : "activity-power"], [on : "draft", field : "n", text : "8"], [on : "draft", field : "cost", text : "9000"], [on : "add-change"]]], [(fork-of f) changes count, (fork-of f) seen finish, f open 1 date, f risks count, f acts 3 finish]) = [3, "2027-05-11", "2027-04-26", 1, "2027-04-23"]
  (a : sent [w0, [[on : "try"], [on : "form", is : "Open item"], [on : "draft", field : "item", is : "rfi-006"], [on : "draft", field : "n", text : "10"], [on : "add-change"], [on : "form", is : "Risk"], [on : "draft", field : "act", is : "activity-power"], [on : "draft", field : "n", text : "8"], [on : "add-change"], [on : "why", text : "test"], [on : "apply"]]], [a open 1 date, a decisions last, a risks count, a risks 2 links, a note starts-with "Applied What-if 1"]) = ["2027-05-10", "decision-04", 2, "activity-power", true]
  (forked [w0, [[what : "start", act : "activity-power", date : "2027-05-03"]]]) acts 3 = (examples 3 .. [start := "2027-05-03", finish := "2027-05-05"])
  [(sent [w1, [[on : "take-back", k : 1]]]) forks 1 changes count, (sent [w1, [[on : "discard"]]]) forks count, (sent [w1, [[on : "name", text : "Second crane"]]]) at, (draw w1) 1 1 text] = [0, 0, "Second crane", "What-if"]
  [(sent [w1, [[on : "draft", field : "n", text : "x"], [on : "add-change"]]]) note, (sent [w1, [[on : "form", is : "Crew"], [on : "draft", field : "crew", is : "electrician"], [on : "draft", field : "n", text : "1"], [on : "add-change"]]]) note, (sent [w1, [[on : "form", is : "Risk"], [on : "draft", field : "n", text : "x"], [on : "add-change"]]]) note, (sent [w1, [[on : "apply"]]]) note, (sent [w1, [[on : "try"], [on : "name", text : "What-if 1"]]]) note] = ["Working days are a whole number, 1 or more: \"x\" isn't one. Example: 12.", "Crews are a whole number, 2 or more: \"1\" isn't one. Example: 2 for a second crew.", "A risk needs whole working days or a cost if it happens, or both: \"x\" days and \"\" dollars won't do. Example: 8 days and 9000.", "Say why first, in a few words (as: the crane hire is confirmed): Apply keeps who and why with the change.", "A what-if needs a name of its own: \"What-if 1\" is empty or taken. Example: Second crane."]

  (change-days [start .. [acts := examples], "activity-pad", "12"]) note = "Completed activities and milestones cannot have their duration changed."
  (change-days [start .. [acts := examples], "missing", "12"]) note = "Activity is no longer available."
  (with-days [examples 3 .. [start := "2027-04-26"], 0]) finish = "2027-04-26"

  (p : [net : [calendar : weekdays], fs : (["2027-04-22", "2027-04-23", "2027-04-26"] each [d | weekdays index d])], [by-date [p, "2027-04-23"], by-date [p, "2027-04-24"], by-date [p, "2027-04-25"], completion-percent [p, "2027-04-24"], completion-percent [p, "2027-04-26"]]) = [2, 2, 2, 66.7, 100]
  (s : planned (start .. [acts := examples, risks := risk-examples, view := view-for-tests, first := 10]), t : update [s, [on : "show", id : "fmc"]], u : target-date [t, "2027-04-22"], v : update [u, [on : "risk-view", is : "schedule"]], [t risk-mode, t plan = (s plan), u risk-target, u plan = (t plan), v risk-mode, (risk-view t) 1 1 text, t plan risks count]) = [true, true, "2027-04-22", true, false, "Full Monte Carlo · Schedule risk", 1]
  (s : planned (start .. [acts := examples, view := view-for-tests, first := 10, slice := 10, target := 20]), t : refine [s, [gen : 1]], a : activity-odds [s plan net acts, s plan net risks, 10, draws 7], b : activity-odds [s plan net acts, s plan net risks, 10, draws 8], [t plan counts = (a count times [k | a k + (b k)]), (target-date [s, "2027-02-31"]) risk-target, (target-date [s, "bad"]) risk-target]) = [true, "", ""]
  (f : forked [w0, [[what : "days", act : "activity-power", n : 8]]], h : hedged [f, []], c : compared [w0, [[what : "days", act : "activity-power", n : 8]], none], expected : runs-of [f, h net .. [cost := (w0 plan net cost)]], [h net cost planned > (w0 plan net cost planned), c fork cost p80 = (expected cost p80), c fork p80 > (c real p80), c fork cost p80 > (c real cost p80)]) = [true, true, true, true]
