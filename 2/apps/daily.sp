title : "Daily site report"
kind : "app"
about : "The site's report for each day: the weather (conditions, high and low in °C, precipitation in mm), the crews on site by trade with their head counts (a trade is added when it arrives), the work done, delays and their causes, and who visited. It's filled in on site through the day and submitted at its end; a submitted report is read-only, and a correction is a new version of it, with a short reason, the earlier ones kept. Every change is saved as a record where it happens. Dates read DDMMMYYYY; a day still in draft after it's over is marked late. The project, the trades and the reports are made up."
requires : ["save"]

#trades-are-shared : "the made-up project's trades, shared by every app (2/apps/made-up.sp)"
trades : made-up trades
conditions : ["clear", "cloudy", "rain", "snow", "fog", "wind"]
causes : ["weather", "late delivery", "waiting on information", "inspection", "equipment", "labour", "other"]

#a-new-report : "a day's first version: no trade on site yet (each is added as it arrives), nothing filled in"
blank :
  date |
  n : "daily-{date}"
  [kind : "daily", id : "{n}-r0", number : n, rev : 0, date : date, conditions : "", high : "", low : "", precip : "", crews : [], work : "", delays : [], visitors : [], status : "draft", submitted : "", reason : ""]

#samples-are-made-up : "three days of a made-up project, saved as records the first time the app opens; Friday's was corrected once"
samples :
  (blank "2026-12-02") .. [conditions : "cloudy", high : "3", low : "-2", precip : "0", crews : [[trade : "Fenwick Drywall", heads : "6"], [trade : "Stillwater Doors", heads : "2"], [trade : "Brightwire Electric", heads : "4"]], work : "Boarding level 3 suites; door frames set on level 2; level 2 corridor rough-in.", visitors : ["Mira Castellano, Lakeshore Architects"], status : "submitted", submitted : "2026-12-02"]
  (blank "2026-12-03") .. [conditions : "snow", high : "-1", low : "-6", precip : "8", crews : [[trade : "Fenwick Drywall", heads : "5"], [trade : "Brightwire Electric", heads : "4"]], work : "Boarding level 3 suites; level 2 corridor rough-in.", delays : [[what : "Hoist stopped until the deck was cleared of snow", cause : "weather"]], status : "submitted", submitted : "2026-12-03"]
  (blank "2026-12-04") .. [conditions : "clear", high : "2", low : "-4", precip : "0", crews : [[trade : "Fenwick Drywall", heads : "6"], [trade : "Copperline Painting", heads : "3"], [trade : "Stillwater Doors", heads : "2"], [trade : "Brightwire Electric", heads : "3"]], work : "Taping level 3 suites; primer in stair 2; hardware on level 1.", delays : [[what : "Door hardware short two closers", cause : "late delivery"]], visitors : ["Owen Brant, Brant Structural"], status : "submitted", submitted : "2026-12-04"]
  (blank "2026-12-04") .. [id : "daily-2026-12-04-r1", rev : 1, conditions : "clear", high : "2", low : "-4", precip : "0", crews : [[trade : "Fenwick Drywall", heads : "7"], [trade : "Copperline Painting", heads : "3"], [trade : "Stillwater Doors", heads : "2"], [trade : "Brightwire Electric", heads : "3"]], work : "Taping level 3 suites; primer in stair 2; hardware on level 1.", delays : [[what : "Door hardware short two closers", cause : "late delivery"]], visitors : ["Owen Brant, Brant Structural"], status : "submitted", submitted : "2026-12-05", reason : "Fenwick Drywall had 7 on site, not 6."]

start :
  today : "2026-12-05", reports : [], at : "2026-12-05", delay : [what : "", cause : ""], visitor : "", reason : "", note : ""

#first-open : "the first time, the made-up reports are saved; after that the saved ones are read back; today's report is shown"
opened : [s today | s .. [today : today, at : today, reports : "daily" records-or samples]]

#the-day-shown : "the latest version of the day's report, or none when there's no report for that day yet"
report : [s | (r : latest-revisions (s reports) keep [x | x date = (s at)], if (r count = 0) [none, r 1])]
#heads-are-numbers : "a head count is kept as typed; a blank or a text that isn't a number counts as 0"
on-site : [r | r crews fold [0, [n c | h : c heads number, n + (if (h = none) [0, h])]]]
late : [s r | is-late [r .. [due : r date], s today, "draft"]]

#start-a-day : "a day's report started, saved where it happens"
begin-day : [s | if (report s != none) [s, (r : blank (s at), r save, s .. [reports : s reports .. [r], note : ""])]]

#read-only-once-submitted : "a change to the day's report, saved where it happens; a submitted one is read-only (Correct makes a new version)"
change :
  s f |
  r : report s
  if (r = none or (r status = "submitted"))
    s .. [note : "A submitted report is read-only; press Correct to make a new version."]
    (n : f r, n save, s .. [reports : held [s reports, n], note : ""])

#arrived : "a trade arrives: it's added to the day's crews, its head count still to come"
arrive : [r trade | if (r crews keep [c | c trade = trade] count > 0) [r, r .. [crews : r crews .. [[trade : trade, heads : ""]]]]]
crew : [r trade heads | r .. [crews : r crews each [c | if (c trade = trade) [c .. [heads : heads], c]]]]

add-delay :
  s |
  d : s delay
  if (d what words count = 0 or (d cause = ""))
    s .. [note : "A delay needs what happened and its cause."]
    (change [s, [r | r .. [delays : r delays .. [d]]]]) .. [delay : start delay]

add-visitor : [s | if (s visitor words count = 0) [s .. [note : "Write who visited first."], (change [s, [r | r .. [visitors : r visitors .. [s visitor]]]]) .. [visitor : ""]]]

#submitting-needs : "the weather's conditions and the work done; then the report is read-only"
submit :
  s |
  r : report s
  if (r != none and (r status = "draft") and (r conditions = "" or (r work words count = 0)))
    s .. [note : "A report needs the weather's conditions and the work done before it's submitted."]
    (t : change [s, [r | r .. [status : "submitted", submitted : s today]]], if (t note = "") [t .. [note : "{r date ddmmmyyyy} submitted."], t])

#a-correction-is-a-new-version : "the next rev of the same day, in draft, with the reason given; the submitted one kept as it was"
correct :
  s |
  r : report s
  if (r = none or (r status = "draft"))
    s
    if (s reason words count = 0)
      s .. [note : "A correction needs a short reason."]
      (n : r .. [id : "{r number}-r{r rev + 1}", rev : r rev + 1, status : "draft", submitted : "", reason : s reason], n save, s .. [reports : s reports .. [n], reason : "", note : "Correcting {r date ddmmmyyyy}: version {n rev}."])

update :
  state event |
  event on match
    "begin", opened [state, event today]
    "day", state .. [at : event text, note : ""]
    "new", begin-day state
    "weather", change [state, [r | r .. ([[event part, event is]] from-pairs)]]
    "measure", change [state, [r | r .. ([[event part, event text]] from-pairs)]]
    "arrive", change [state, [r | arrive [r, event is]]]
    "crew", change [state, [r | crew [r, event trade, event text]]]
    "work", change [state, [r | r .. [work : event text]]]
    "delay", state .. [delay : state delay .. ([[event part, if (event part = "cause") [event is, event text]]] from-pairs)]
    "add-delay", add-delay state
    "visitor", state .. [visitor : event text]
    "add-visitor", add-visitor state
    "submit", submit state
    "reason", state .. [reason : event text]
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
  r draft |
  box
    label "Crews on site: {on-site r}"
    column (r crews each [c | if (draft) [row [label (c trade), text-box [text : c heads, on : [on : "crew", trade : c trade], hint : "Head count", kind : "number"]], para "{c trade}: {if (c heads = "") ["0", c heads]}"]])
    (away : trades each [t | t name] keep [t | r crews keep [c | c trade = t] count = 0], if (draft and (away count > 0)) [choices ["Arrived", away, "", [on : "arrive"]], nothing])

#delays-and-visitors : "each delay with its cause, each visitor; while in draft, a line to add one"
delays :
  s r draft |
  box
    label "Delays"
    column (r delays each [d | row [para (d what), chip (d cause)]])
    if (draft) [column [text-box [text : s delay what, on : [on : "delay", part : "what"], hint : "What held work up"], choices ["Cause", causes, s delay cause, [on : "delay", part : "cause"]], button ["Add delay", [on : "add-delay"]]], nothing]

visitors :
  s r draft |
  box
    label "Visitors"
    column (r visitors each [v | para v])
    if (draft) [row [text-box [text : s visitor, on : [on : "visitor"], hint : "Name, company"], button ["Add visitor", [on : "add-visitor"]]], nothing]

#one-day : "the day's report: its date, version and state; the weather, crews, work, delays and visitors; Submit while in draft, Correct once submitted, and the earlier versions beneath"
day :
  s r |
  draft : r status = "draft"
  column
    row [label "Version {r rev}", chip (r status), late-chip (late [s, r]), if (draft) [nothing, chip "submitted {r submitted ddmmmyyyy}"]]
    weather [r, draft]
    crews [r, draft]
    box [label "Work done", if (draft) [text-box [text : r work, on : [on : "work"], hint : "What was done today"], para (r work)]]
    delays [s, r, draft]
    visitors [s, r, draft]
    if (r reason = "") [nothing, para "Corrected: {r reason}" .. [class : "quiet"]]
    if (draft) [button ["Submit", [on : "submit"]], row [text-box [text : s reason, on : [on : "reason"], hint : "Why it's corrected"], button ["Correct", [on : "correct"]]]]
    column (earlier-revisions [s reports, r] each [x | para "Version {x rev} submitted {x submitted ddmmmyyyy}{if (x reason = "") ["", ": {x reason}"]}" .. [class : "quiet"]])

#the-days : "every day with a report, newest first: its head count and state; pressing one shows it"
days :
  s |
  column (latest-revisions (s reports) sort [a b | a date > (b date)] each [r | button ["{r date weekday} {r date ddmmmyyyy}: {on-site r} on site, {r status}{if (late [s, r]) [", late", ""]}", [on : "day", text : r date]] .. [active : r date = (s at)]])

draw :
  s |
  now : latest-revisions (s reports)
  r : report s
  column
    counts [title, "{now keep [x | x status = "draft"] count} in draft", now keep [x | late [s, x]] count, s today]
    row [heading "{s at weekday} {s at ddmmmyyyy}", text-box [text : s at, on : [on : "day"], hint : "Another day", kind : "date"]]
    if (s note = "") [nothing, para (s note)]
    if (r = none) [button ["Start the report for {s at ddmmmyyyy}", [on : "new"]], day [s, r]]
    label "Reports"
    days s

#tests-run-the-update : "each step a check of the update, from a state with the made-up reports: start today's, fill it in, submit, read-only after, correct as a new version"
tests :
  on-site (samples 4) = 15
  report (start .. [reports : samples]) = none
  (s : start .. [reports : samples, at : "2026-12-04"], [report s rev, earlier-revisions [s reports, report s] count] = [1, 1])
  (s : update [start .. [reports : samples], [on : "new"]], [report s id, report s status, s reports count] = ["daily-2026-12-05-r0", "draft", 5])
  (s : [[on : "new"], [on : "arrive", is : "Fenwick Drywall"], [on : "crew", trade : "Fenwick Drywall", text : "8"]] fold [start .. [reports : samples], [t e | update [t, e]]], [on-site (report s), report s crews count] = [8, 1])
  (s : update [update [start .. [reports : samples], [on : "new"]], [on : "submit"]], s note = "A report needs the weather's conditions and the work done before it's submitted.")
  (s : [[on : "new"], [on : "weather", part : "conditions", is : "rain"], [on : "work", text : "Taping level 2."], [on : "delay", part : "what", text : "Crane down"], [on : "delay", part : "cause", is : "equipment"], [on : "add-delay"], [on : "submit"]] fold [start .. [reports : samples], [t e | update [t, e]]], [report s status, report s delays 1 cause, s note] = ["submitted", "equipment", "05DEC2026 submitted."])
  (s : update [start .. [reports : samples, at : "2026-12-03"], [on : "work", text : "changed"]], [report s work, s note] = ["Boarding level 3 suites; level 2 corridor rough-in.", "A submitted report is read-only; press Correct to make a new version."])
  (update [start .. [reports : samples, at : "2026-12-03"], [on : "correct"]]) note = "A correction needs a short reason."
  (s : [[on : "reason", text : "Doors were on site."], [on : "correct"], [on : "arrive", is : "Stillwater Doors"], [on : "crew", trade : "Stillwater Doors", text : "1"]] fold [start .. [reports : samples, at : "2026-12-03"], [t e | update [t, e]]], [report s rev, report s status, report s reason, on-site (report s), s reports count] = [1, "draft", "Doors were on site.", 10, 5])
  on-site (blank "2026-12-05" .. [crews : [[trade : "a", heads : "x"], [trade : "b", heads : "3"]]]) = 3
  late [start, blank "2026-12-01"]
  late [start, samples 1] = false
  (draw (start .. [reports : samples])) 1 2 text = "0 in draft"
  draw (start .. [reports : samples, at : "2026-12-04"]) tag = "column"
