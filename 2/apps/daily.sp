title : "Daily site report"
kind : "app"
about : "The site's report for each day, for the project in view: the weather (conditions, high and low in °C, precipitation in mm), the crews on site by trade with their head counts (a trade is added when it arrives), the work done, delays and their causes, and who visited. It's filled in on site through the day and submitted at its end; a submitted report is read-only, and a correction is a new version of it, with a short reason, the earlier ones kept. Every change is saved as a record where it happens, in the one store CORE keeps (decision 80); CORE has no daily report of its own yet, so its kind, daily, is 2.0's, and its first days are made up. The trades are CORE's firms. Dates read DDMMMYYYY; a day still in draft after it's over is marked late. The project's home draws its chart: the crews by trade on the latest submitted report. The project, the firms and the reports are made up."
requires : ["save"]

#firms-on-site : "who can be on site: CORE's subcontractors and suppliers"
trades : [orgs | orgs keep [o | o type = "Subcontractor" or (o type = "Supplier")] each [o | o name]]
#weather-is-made-up : "a day's conditions, from the made-up page (CORE has none)"
conditions : made-up conditions
causes : ["weather", "late delivery", "waiting on information", "inspection", "equipment", "labour", "other"]

#a-new-report : "a day's first version: no trade on site yet (each is added as it arrives), nothing filled in"
blank :
  date project : "harbour-island" |
  n : "daily-{date}"
  [id : "{n}-r0", project : project, number : n, rev : 0, date : date, conditions : "", high : "", low : "", precip : "", crews : [], work : "", delays : [], visitors : [], status : "draft", submitted : "", reason : ""]

#samples-are-made-up : "three days on Harbour Island, made up, saved as records the first time the app opens; Friday's was corrected once"
samples :
  (blank ["2027-04-14"]) .. [conditions := "cloudy", high := "8", low := "2", precip := "0", crews := [[trade : "Meridian Vertical Construction", heads : "702"], [trade : "Lakecross Tunnel Joint Venture", heads : "284"], [trade : "Solar field crews", heads : "60"], [trade : "Plant concrete crew", heads : "48"], [trade : "Terminal building trades", heads : "45"], [trade : "Keel Shoring", heads : "44"], [trade : "Brightline Mechanical", heads : "36"], [trade : "Great Lakes Marine Works", heads : "10"], [trade : "Talon Crane", heads : "5"], [trade : "Arcbridge Rentals", heads : "4"], [trade : "Survey (own forces)", heads : "2"], [trade : "Clearwater Sanitation", heads : "2"]], work := "Element 17's base slab poured in the dry dock; T2's core at level 38; cribs set for the first office trailer.", visitors := ["Aiko Tanaka, Halden Architects"], status := "submitted", submitted := "2027-04-14"]
  (blank ["2027-04-15"]) .. [conditions := "wind", high := "11", low := "4", precip := "2", crews := [[trade : "Meridian Vertical Construction", heads : "698"], [trade : "Lakecross Tunnel Joint Venture", heads : "280"], [trade : "Solar field crews", heads : "60"], [trade : "Plant concrete crew", heads : "48"], [trade : "Terminal building trades", heads : "45"], [trade : "Keel Shoring", heads : "44"], [trade : "Brightline Mechanical", heads : "36"], [trade : "Great Lakes Marine Works", heads : "10"], [trade : "Arcbridge Rentals", heads : "3"], [trade : "Survey (own forces)", heads : "2"], [trade : "Clearwater Sanitation", heads : "2"]], work := "Tower cranes on T2 and T3 stood down from 10:00; T1's fit-out and the plant's membranes carried on.", delays := [[what : "Tower cranes on T2 and T3 stood down from 10:00, gusts over 60 km/h", cause : "weather"]], status := "submitted", submitted := "2027-04-15"]
  (blank ["2027-04-16"]) .. [conditions := "clear", high := "13", low := "3", precip := "0", crews := [[trade : "Meridian Vertical Construction", heads : "705"], [trade : "Lakecross Tunnel Joint Venture", heads : "284"], [trade : "Solar field crews", heads : "60"], [trade : "Plant concrete crew", heads : "48"], [trade : "Terminal building trades", heads : "45"], [trade : "Keel Shoring", heads : "38"], [trade : "Brightline Mechanical", heads : "36"], [trade : "Great Lakes Marine Works", heads : "10"], [trade : "Talon Crane", heads : "5"], [trade : "Arcbridge Rentals", heads : "3"], [trade : "Survey (own forces)", heads : "2"], [trade : "Clearwater Sanitation", heads : "2"]], work := "First office trailer set on its cribs; washroom trailer delivered; T2's level 38 slab poured.", delays := [[what : "Washroom trailer's tie-downs short two straps", cause : "late delivery"]], visitors := ["Rui Costa, Marrow Structural"], status := "submitted", submitted := "2027-04-16"]
  (blank ["2027-04-16"]) .. [id := "daily-2027-04-16-r1", rev := 1, conditions := "clear", high := "13", low := "3", precip := "0", crews := [[trade : "Meridian Vertical Construction", heads : "705"], [trade : "Lakecross Tunnel Joint Venture", heads : "284"], [trade : "Solar field crews", heads : "60"], [trade : "Plant concrete crew", heads : "48"], [trade : "Terminal building trades", heads : "45"], [trade : "Keel Shoring", heads : "44"], [trade : "Brightline Mechanical", heads : "36"], [trade : "Great Lakes Marine Works", heads : "10"], [trade : "Talon Crane", heads : "5"], [trade : "Arcbridge Rentals", heads : "3"], [trade : "Survey (own forces)", heads : "2"], [trade : "Clearwater Sanitation", heads : "2"]], work := "First office trailer set on its cribs; washroom trailer delivered; T2's level 38 slab poured.", delays := [[what : "Washroom trailer's tie-downs short two straps", cause : "late delivery"]], visitors := ["Rui Costa, Marrow Structural"], status := "submitted", submitted := "2027-04-19", reason := "Keel Shoring had 44 on site, not 38."]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], trades : [], reports : [], at : "2027-04-19", delay : [what : "", cause : ""], visitor : "", reason : "", note : ""

#first-open : "the first time, the made-up reports are saved; after that the saved ones are read back; today's report is shown"
opened : [s e | firms : trades ("orgs" records), found : ("daily" records-or samples), s .. [today := e today, at := e today, view := (e project view-of), trades := firms, reports := found]]

#the-day-shown : "the latest version of the day's report, or none when there's no report for that day yet"
report : [s | (r : (latest-revisions (in-view [s reports, s view]) keep [x | x date = (s at)]), if (r count = 0) [none, r 1])]
#heads-are-numbers : "a head count is kept as typed; a blank or a text that isn't a number counts as 0"
on-site : [r | r crews fold [0, [n c | h : (c heads number), n + (h else 0)]]]
late : [s r | r status = "draft" and (r date < (s today))]

#start-a-day : "a day's report started, saved where it happens"
begin-day : [s | if (report s != none) [s, (r : blank [s at, project-for (s view)], "daily" save r, s .. [reports := s reports .. [r], note := ""])]]

#read-only-once-submitted : "a change to the day's report, saved where it happens; a submitted one is read-only (Correct makes a new version)"
change :
  s f |
  r : report s
  if (r = none or (r status = "submitted"))
    s .. [note := "A submitted report is read-only; press Correct to make a new version."]
    (n : f r, "daily" save n, s .. [reports := held [s reports, n], note := ""])

#arrived : "a trade arrives: it's added to the day's crews, its head count still to come"
arrive : [r trade | if (r crews keep [c | c trade = trade] count > 0) [r, r .. [crews := r crews .. [[trade : trade, heads : ""]]]]]
crew : [r trade typed | r .. [crews := (r crews each [c | if (c trade = trade) [c .. [heads := typed], c]])]]

add-delay :
  s |
  d : s delay
  if (d what words count = 0 or (d cause = ""))
    s .. [note := "A delay needs what happened and its cause."]
    (change [s, [r | r .. [delays := r delays .. [d]]]]) .. [delay := start delay]

add-visitor : [s | if (s visitor words count = 0) [s .. [note := "Write who visited first."], (change [s, [r | r .. [visitors := r visitors .. [s visitor]]]]) .. [visitor := ""]]]

#submitting-needs : "the weather's conditions and the work done; then the report is read-only"
submit :
  s |
  r : report s
  if (r != none and (r status = "draft") and (r conditions = "" or (r work words count = 0)))
    s .. [note := "A report needs the weather's conditions and the work done before it's submitted."]
    (t : change [s, [r | r .. [status := "submitted", submitted := s today]]], if (t note = "") [t .. [note := "{r date ddmmmyyyy} submitted."], t])

#a-correction-is-a-new-version : "the next rev of the same day, in draft, with the reason given; the submitted one kept as it was"
correct :
  s |
  r : report s
  if (r = none or (r status = "draft"))
    s
    if (s reason words count = 0)
      s .. [note := "A correction needs a short reason."]
      (n : r .. [id := "{r number}-r{r rev + 1}", rev := (r rev + 1), status := "draft", submitted := "", reason := s reason], "daily" save n, s .. [reports := s reports .. [n], reason := "", note := "Correcting {r date ddmmmyyyy}: version {n rev}."])

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is]]
    "day", state .. [at := event text, note := ""]
    "show", (r : (state reports find [x | x id = (event id)]), if (r = none) [state, state .. [view := state view .. [project := ((r get "project") else (state view project))], at := r date, note := ""]])
    "new", begin-day state
    "weather", change [state, [r | r with [event part, event is]]]
    "measure", change [state, [r | r with [event part, event text]]]
    "arrive", change [state, [r | arrive [r, event is]]]
    "crew", change [state, [r | crew [r, event trade, event text]]]
    "work", change [state, [r | r .. [work := event text]]]
    "delay", state .. [delay := (state delay with [event part, if (event part = "cause") [event is, event text]])]
    "add-delay", add-delay state
    "visitor", state .. [visitor := event text]
    "add-visitor", add-visitor state
    "submit", submit state
    "reason", state .. [reason := event text]
    "correct", correct state
    any, state

#weather-and-crews : "the weather and the crews by trade: buttons and number boxes while in draft, plain lines once submitted"
weather :
  r draft |
  if (draft)
    box
      choices ["Weather", conditions, r conditions, [on : "weather", part : "conditions"]]
      row [text-box [text : r high, on : [on : "measure", part : "high"], hint : "High °C", kind : "signed"], text-box [text : r low, on : [on : "measure", part : "low"], hint : "Low °C", kind : "signed"], text-box [text : r precip, on : [on : "measure", part : "precip"], hint : "Precipitation mm", kind : "number"]]
    para "Weather: {if (r conditions = "") ["not given", r conditions]}, high {r high} °C, low {r low} °C, {r precip} mm"

crews :
  s r draft |
  box
    label "Crews on site: {(on-site r) grouped}"
    column (r crews each [c | if (draft) [row [label (c trade), text-box [text : c heads, on : [on : "crew", trade : c trade], hint : "Head count", kind : "number"]], para "{c trade}: {if (c heads = "") ["0", c heads]}"]])
    (away : (s trades keep [t | r crews keep [c | c trade = t] count = 0]), if (draft and (away count > 0)) [choices ["Arrived", away, "", [on : "arrive"]], nothing])

#delays-and-visitors : "each delay with its cause, each visitor; while in draft, a line to add one"
delays :
  s r draft |
  box
    label "Delays"
    column (r delays each [d | row [para (d what), chip (d cause)]])
    if (draft) [column [text-box [text : (s delay what), on : [on : "delay", part : "what"], hint : "What held work up"], choices ["Cause", causes, s delay cause, [on : "delay", part : "cause"]], button ["Add delay", [on : "add-delay"]]], nothing]

visitors :
  s r draft |
  box
    label "Visitors"
    column (r visitors each [v | para v])
    if (draft) [row [text-box [text : s visitor, on : [on : "visitor"], hint : "Name, company"], button ["Add visitor", [on : "add-visitor"]]], nothing]

#one-day : "the day's report: its date, version and state; the weather, crews, work, delays and visitors; Submit while in draft, Correct once submitted, and the earlier versions beneath"
day :
  s r |
  draft : (r status = "draft")
  column
    row [label "Version {r rev}", chip (r status), late-chip (late [s, r]), if (draft) [nothing, chip "submitted {r submitted ddmmmyyyy}"]]
    weather [r, draft]
    crews [s, r, draft]
    box [label "Work done", if (draft) [text-box [text : r work, on : [on : "work"], hint : "What was done today"], para (r work)]]
    delays [s, r, draft]
    visitors [s, r, draft]
    if (r reason = "") [nothing, para "Corrected: {r reason}" .. [class : "quiet"]]
    if (draft) [button ["Submit", [on : "submit"]], row [text-box [text : s reason, on : [on : "reason"], hint : "Why it's corrected"], button ["Correct", [on : "correct"]]]]
    column (earlier-revisions [s reports, r] each [x | para "Version {x rev} submitted {x submitted ddmmmyyyy}{if (x reason = "") ["", ": {x reason}"]}" .. [class : "quiet"]])

#the-days : "every day with a report, newest first: its head count and state; pressing one shows it"
days :
  s |
  column (latest-revisions (in-view [s reports, s view]) sort-by [r | r date] reversed each [r | button ["{r date weekday} {r date ddmmmyyyy}: {(on-site r) grouped} on site, {r status}{if (late [s, r]) [", late", ""]}", [on : "day", text : r date]] .. [active : (r date = (s at))]])

#summary : "the daily reports of the project in view in a few figures, for the project's home: in draft and late"
summary : [s | now : latest-revisions (in-view [s reports, s view]), [[now keep [x | x status = "draft"] count, "in draft"], [now keep [x | late [s, x]] count, "late", late : true]]]

#chart : "the crews on the latest submitted report of the project in view, for the project's home's tile: one bar a trade (twelve at most), its head count against the biggest, then the day and how many were on site; Nothing yet when no report is submitted"
chart :
  s |
  done : (in-view [s reports, s view] keep [r | r status = "submitted"] sort-by [r | [r date, r rev]])
  if (done count = 0)
    spark-chart [[], []]
    (r : done last, spark-chart [heights (r crews take 12 each [c | c heads number else 0]), [r date ddmmmyyyy, "{(on-site r) grouped} on site"]])

draw :
  s |
  now : latest-revisions (in-view [s reports, s view])
  r : report s
  column
    counts [title, counted [now keep [x | x status = "draft"] count, "in draft"], now keep [x | late [s, x]] count, s today]
    project-pick (s view)
    row [heading "{s at weekday} {s at ddmmmyyyy}", text-box [text : s at, on : [on : "day"], hint : "Pick a day", kind : "date"], link ["handoff.html?project={s view project}&day={s at}&view=report", [label "Shift handoff →"]]]
    if (s note = "") [nothing, para (s note)]
    if (r = none) [button ["Start the report for {s at ddmmmyyyy}", [on : "new"]], day [s, r]]
    label "Reports"
    days s

#tests-run-the-update : "each step a check of the update, from a state with the made-up reports: start today's, fill it in, submit, read-only after, correct as a new version"
tests :
  (s : update [start .. [reports := samples], [on : "show", id : "daily-2027-04-16-r1"]], [s at, s view project, (report s) id]) = ["2027-04-16", "harbour-island", "daily-2027-04-16-r1"]
  (s : update [start .. [reports := samples], [on : "show", id : "missing"]], [s at, s view project]) = [start at, start view project]
  on-site (samples 4) = 1244
  report (start .. [reports := samples]) = none
  (s : start .. [reports := samples, at := "2027-04-16"], [report s rev, earlier-revisions [s reports, report s] count] = [1, 1])
  (s : update [start .. [reports := samples], [on : "new"]], [report s id, report s status, s reports count] = ["daily-2027-04-19-r0", "draft", 5])
  (s : ([[on : "new"], [on : "arrive", is : "Keel Shoring"], [on : "crew", trade : "Keel Shoring", text : "8"]] fold [start .. [reports := samples], [t e | update [t, e]]]), [on-site (report s), report s crews count] = [8, 1])
  (s : update [update [start .. [reports := samples], [on : "new"]], [on : "submit"]], s note = "A report needs the weather's conditions and the work done before it's submitted.")
  (s : ([[on : "new"], [on : "weather", part : "conditions", is : "rain"], [on : "work", text : "Tie-downs on the office trailers."], [on : "delay", part : "what", text : "Crane down"], [on : "delay", part : "cause", is : "equipment"], [on : "add-delay"], [on : "submit"]] fold [start .. [reports := samples], [t e | update [t, e]]]), [report s status, report s delays 1 cause, s note] = ["submitted", "equipment", "19APR2027 submitted."])
  (s : update [start .. [reports := samples, at := "2027-04-15"], [on : "work", text : "changed"]], [report s work, s note] = ["Tower cranes on T2 and T3 stood down from 10:00; T1's fit-out and the plant's membranes carried on.", "A submitted report is read-only; press Correct to make a new version."])
  (update [start .. [reports := samples, at := "2027-04-15"], [on : "correct"]]) note = "A correction needs a short reason."
  (s : ([[on : "reason", text : "The crane was on site."], [on : "correct"], [on : "arrive", is : "Talon Crane"], [on : "crew", trade : "Talon Crane", text : "1"]] fold [start .. [reports := samples, at := "2027-04-15"], [t e | update [t, e]]]), [report s rev, report s status, report s reason, on-site (report s), s reports count] = [1, "draft", "The crane was on site.", 1229, 5])
  on-site (blank ["2027-04-19"] .. [crews := [[trade : "a", heads : "x"], [trade : "b", heads : "3"]]]) = 3
  late [start, blank ["2027-04-13"]]
  late [start, samples 1] = false
  (draw (start .. [reports := samples])) 1 2 tag = "nothing"
  draw (start .. [reports := samples, at := "2027-04-16"]) tag = "column"
  (c : chart (start .. [reports := samples]), [c 1 count, c 1 1 class, c 1 3 class, c 2 1 text, c 2 2 text]) = [12, "b h8", "b h2", "16APR2027", "1,244 on site"]
  (chart start) 2 1 text = "Nothing yet"
