title : "Monthly report"

kind : "app"

requires : ["save", "apps"]

about : "The project's monthly report, written the way a project manager writes one for the owner: prose with live figures, as in a notebook. Each figure (the finish and its P50 and P80, what moved since the last report and why, cost and contingency, RFIs and submittals, risks and the open items holding work with what waiting costs, open and late actions, decisions made and requirements not met, safety, next month's critical activities) is worked out from CORE's records in the one store, again each time they change, and one tap on it shows what it was worked out from: the rule, then every record it counted. The schedule's figures are PATH's own: this page runs PATH's page (decision 85). The narrative is the writer's; the assistant may propose a paragraph from the figures, as a card a person applies or dismisses, never written on its own. A report is as of a date and frozen when issued: its figures and words are kept in its record as they were, so later changes don't alter it, and the next report says what moved since. Print saves it as a PDF through the browser. Dates read DDMMMYYYY, money in Canadian dollars. The project and its records are CORE's demonstration: made up."

#sections : "the report's parts, in the order an owner reads them"
sections :
  [key : "progress", title : "Progress against PATH"]
  [key : "cost", title : "Cost"]
  [key : "rfis", title : "RFIs and submittals"]
  [key : "risks", title : "Risks and open items holding work"]
  [key : "actions", title : "Actions, decisions and requirements"]
  [key : "safety", title : "Safety"]
  [key : "next", title : "Next month's critical activities"]
blank : [progress : "", cost : "", rfis : "", risks : "", actions : "", safety : "", next : ""]

#kinds-read : "the kinds of record the figures are worked out from (2.0's toolbox talks among CORE's); each one read is a kind the host sends begin again for when it changes, so every figure is live"
kinds : ["projects", "activities", "changes", "rfis", "submittals", "risks", "actions", "decisions", "requirements", "factors", "safety", "toolbox-talks"]

start :
  today : "2027-04-19", asof : "2027-04-19", period : "month", who : "", view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"]
  records : [], moves : [], path : none, figs : [], reports : [], showing : "", why : "", proposal : [part : "", text : ""], note : ""

#examples-are-cores : "a few of CORE's records as the store gives them (fields trimmed to those the report reads), and what PATH's page gives for them, for the tests cell; the app reads the store's own and runs PATH"
view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""]], portfolios : []]
examples :
  projects : [[id : "harbour-island", title : "Harbour Island", budget : 486000, forecast : 512520, portfolio : ""]]
  activities : [[id : "activity-stair", project : "harbour-island", name : "Stair, landing and ramp", start : "2027-04-23", finish : "2027-04-29", bfinish : "2027-04-27", pct : 0], [id : "activity-open", project : "harbour-island", name : "Site offices open", start : "2027-05-03", finish : "2027-05-03", bfinish : "2027-05-03", pct : 0]]
  changes : [[id : "change-order-001", project : "harbour-island", title : "200 A temporary service", value : 6400, status : "Approved"], [id : "potential-change-01", project : "harbour-island", title : "Two more portable toilets", value : 7920, status : "Pending"], [id : "potential-change-06", project : "harbour-island", title : "Spalled pad edge", value : "", status : "Draft"]]
  rfis : [[id : "rfi-002", project : "harbour-island", title : "Stair risers over 180 mm", on : "2027-03-29", due : "2027-04-09", status : "Open"], [id : "rfi-006", project : "harbour-island", title : "Tie-downs for the stacked offices", on : "2027-04-12", due : "2027-04-26", status : "Open"], [id : "rfi-005", project : "harbour-island", title : "Voltage of the overhead line", on : "2027-03-30", due : "2027-04-06", status : "Closed"]]
  submittals : [[id : "submittal-03", project : "harbour-island", title : "Trailer anchorage", due : "2027-04-20", status : "Submitted"], [id : "submittal-05", project : "harbour-island", title : "Hoarding panels", due : "2027-04-12", status : "Under review"]]
  risks : [[id : "risk-02", project : "harbour-island", title : "Wind stops the lift", p : 3, i : 2, cost : 7400, status : "Watch"], [id : "risk-08", project : "harbour-island", title : "Requirements not met hold occupancy", p : 3, i : 5, cost : 24000, status : "Open"], [id : "risk-01", project : "harbour-island", title : "The trailers come late", p : 2, i : 3, cost : 12000, status : "Closed"]]
  actions : [[id : "action-01", project : "harbour-island", title : "Send the stair shop drawings", owner : "Erin Walsh", due : "2027-04-09", status : "Open"], [id : "action-02", project : "harbour-island", title : "Book the crane", owner : "Ben Morrow", due : "2027-04-30", status : "Open"], [id : "action-03", project : "harbour-island", title : "Walk the hoarding line", owner : "Ben Morrow", due : "2027-04-01", status : "Done"]]
  decisions : [[id : "decision-01", project : "harbour-island", title : "Offices stack two high", by : "Marc Tremblay", on : "2027-04-14"], [id : "decision-02", project : "harbour-island", title : "Hoarding panels, not fence", by : "Marc Tremblay", on : "2027-03-05"]]
  requirements : [[id : "requirement-01", project : "harbour-island", title : "Two exits from the offices", status : "Open", need : "two exits", have : "one exit and a window"], [id : "requirement-02", project : "harbour-island", title : "Ramp no steeper than 1 in 12", status : "Met", need : "1 in 12", have : "1 in 14"]]
  factors : [[id : "factor-contingency-design", project : "", title : "Contingency once the standard is adapted: 5%", kind : "Contingency", value : 0.05]]
  safety : [[id : "safety-03", project : "harbour-island", title : "Goal posts and spotter", kind : "Observation", on : "2027-04-16", status : "Open"], [id : "safety-02", project : "harbour-island", title : "Gate swung shut in the wind", kind : "Near miss", on : "2027-04-14", status : "Closed"], [id : "safety-07", project : "harbour-island", title : "Propane cylinder tipped", kind : "Near miss", on : "2026-11-04", status : "Closed"]]
  toolbox-talks : [[id : "toolbox-talk-01", project : "harbour-island", on : "2027-04-14", title : "Working at heights", signed : ["Ben Morrow", "Erin Walsh"]], [id : "toolbox-talk-02", project : "harbour-island", on : "2027-04-16", title : "Cold weather", signed : []]]
path-for-tests : [finish : "2027-05-05", said : [p50 : "2027-05-06", p80 : "2027-05-10", runs : 300], risks : 2, items : [[id : "rfi-006", date : "2027-04-26", holds : ["activity-stair"]]], waits : [day : [p50 : 410, p80 : 720], today : [p50 : 0, p80 : 0], next : "2027-04-22", items : [[id : "rfi-006", date : "2027-04-26", holds : ["activity-stair"], by : [[]], free : "2027-04-22", under-way : false, costing : false, p50 : 0, p80 : 0]]], rows : [[id : "activity-stair", name : "Stair, landing and ramp", start : "2027-04-23", finish : "2027-04-29", critical : true, pct : 0], [id : "activity-open", name : "Site offices open", start : "2027-05-03", finish : "2027-05-03", critical : true, pct : 0]]]
for-tests : start .. [records := examples, view := view-for-tests, path := path-for-tests]
versions-for-tests : [[id : "activity-stair", name : "Stair, landing and ramp", start : "2027-04-23", finish : "2027-04-27", pct : 0, logged : "2026-12-01 09:00", logged-by : ""], [id : "activity-stair", name : "Stair, landing and ramp", start : "2027-04-23", finish : "2027-04-29", pct : 0, logged : "2026-12-05 10:00", logged-by : "Marc Tremblay"]]

#pathway : "PATH's figures, from PATH's own page run with the project in view as of the report's date (decision 85): its critical path and runs, and what waiting on each open item holding work costs (ring 3's cost of waiting, PATH's own figures); none when PATH isn't there"
pathway :
  s |
  a : "path" app
  if (a get "update" = none)
    none
    (t : (a update [a start .. [first := 300], s begin with ["project", s view project] with ["today", s asof]]), p : t plan, [finish : p finish, said : p said, risks : (in-view [t risks, t view] keep [r | r status != "Closed"] count), items : p items, waits : p waits .. [rows := []], rows : p rows])

#what-moved : "the activities whose start, finish or percent done changed in the change log since the last report was issued (since: when its issue was logged), each said once, as it was then against now, with who made the last change; before any report, each finish against the baseline"
moved :
  acts versions since |
  said : [a b | (["start", "finish"] keep [f | a get f != (b get f)] each [f | "{f} {a get f ddmmmyyyy} → {b get f ddmmmyyyy}"]) .. (if (a pct != (b pct)) [["{a pct}% → {b pct}% done"], []])]
  if (since = "")
    acts keep [a | a get "bfinish" != none and (a bfinish != "") and (a bfinish != (a finish))] each [a | "{a name}: finish {a bfinish ddmmmyyyy} in the baseline, {a finish ddmmmyyyy} now"]
    acts each [a | vs : (versions keep [v | v id = (a id)]), was : (vs keep [v | v logged <= since]), now : (vs keep [v | v logged > since]), w : (if (was count = 0 or (now count = 0)) [[], said [was last, now last]]), if (w count = 0) [[], ["{a name}: {w join ", "}{if (now last logged-by = "") ["", ", by {now last logged-by}"]}"]]] fold [[], [x y | x .. y]]

#a-figure : "one live number of the report: its part, key, label, value (as shown), the rule it follows and each record it counted"
fig : [part key label value rule from | [part : part, key : key, label : label, value : value, rule : rule, from : from]]
#plural : "n said with its word. Example: [plural [1, \"day\"], plural [3, \"day\"]] gives [\"1 day\", \"3 days\"]"
plural : [n w | "{n} {w}{if (n = 1) ["", "s"]}"]
line : [r | "{r id} {r get "title"}"]
#a-number : "a field read as a number: one typed as text (a risk made in CORE's form) read with number, nothing as 0. Example: [num 3, num \"5\", num \"\"] gives [3, 5, 0]"
num : [v | x : "{v}" number, x else 0]
still-open : [r | [] closed-statuses keep [e | e = (r status)] count = 0]

#this-period : "a report of the period chosen (a month, or a week: the Friday report); one kept before periods had no period and is a month's"
of-period : [s r | (r get "period" else "month") = (s period)]

#the-facts : "what the figures share, worked out once from the records in view as of the report's date: the period runs from its first day (the month's first, or the week's Monday) to that date; what's next is the next 22 working days (15 for a week); the finish is compared with the last report issued before that date, else the baseline (the latest baseline finish in view)"
facts :
  s |
  d : s asof
  mine : [k | in-view [s records get k, s view]]
  last : (s reports keep [r | r project = (project-for (s view)) and (r status = "Issued") and (r asof < d) and (of-period [s, r])])
  week : (s period = "week")
  from : (if (week) [monday-of d, "{d split "-" take 2 join "-"}-01"])
  base : (mine "activities" fold ["", [m a | if (a get "bfinish" != none and (a bfinish > m)) [a bfinish, m]]])
  [d : d, week : week, mine : mine, within : [x | x != "" and (x >= from) and (x <= d)], this : (if (week) ["this week", "this month"]), days-ahead : (if (week) [15, 22]), p : s path, moves : s moves, view : s view, was : (if (last count > 0) [last last finish, base]), since : (if (last count > 0) ["the report as of {last last asof ddmmmyyyy}", "the baseline"]), rfis : (mine "rfis" keep [r | still-open r]), risks : (mine "risks" keep [r | r status != "Closed"] each [r | r .. [p := num (r p), i := num (r i), cost := num (r cost)]]), ahead : (weekdays add [d, if (week) [15, 22]])]

progress-figures :
  c |
  p : c p
  if (p = none)
    [fig ["progress", "finish", "Finish", "PATH isn't available", "PATH's page works out the schedule; it isn't among this browser's pages", []]]
    (n : (if (c was = "") [0, weekdays index (p finish) - (weekdays index (c was))]), [fig ["progress", "finish", "Finish", p finish ddmmmyyyy, "PATH's critical path over the activities in view, as of {c d ddmmmyyyy}", p rows keep [r | r critical and (r pct < 100)] each [r | "{r name}: {r start ddmmmyyyy} to {r finish ddmmmyyyy}, critical"]], fig ["progress", "p50", "P50", p said p50 ddmmmyyyy, "half of PATH's {p said runs grouped} Monte Carlo runs finish by then, with {plural [p risks, "open risk"]} and {plural [p items count, "open item"]} holding work", []], fig ["progress", "p80", "P80", p said p80 ddmmmyyyy, "four in five of the same runs finish by then", []], fig ["progress", "moved", "Since {c since}", if (c was = "") ["no baseline", if (n = 0) [if (c moves count = 0) ["no change", "finish unchanged; {c moves count} moved"], "{if (n > 0) ["+", ""]}{plural [n, "working day"]}"]], "the finish now against {if (c was = "") ["nothing: no activity has a baseline", "{c was ddmmmyyyy}, {c since}'s"]}; what moved, {if (c since = "the baseline") ["each activity against its baseline", "from the change log since"]}", c moves]])

cost-figures :
  c |
  ch : (c mine "changes")
  sum : [cs | cs fold [0, [t x | t + (if (x value = "") [0, x value])]]]
  approved : (ch keep [x | x status = "Approved"])
  pending : (ch keep [x | x status != "Approved" and (x status != "Rejected")])
  pr : (c mine "projects" keep [x | x id = (c view project)])
  cf : (c mine "factors" keep [f | f id = "factor-contingency-design"])
  lacking : (pr count = 0 or (cf count = 0))
  [fig ["cost", "approved", "Approved changes", sum approved dollars, "changes in view approved (change orders)", approved each [x | "{line x}: {x value dollars}"]], fig ["cost", "pending", "Pending changes", "{sum pending dollars} ({pending count})", "changes not yet approved or rejected (draft, priced or with the owner); one not priced counts as $0", pending each [x | "{line x}: {if (x value = "") ["not priced", x value dollars]}, {x status}"]], fig ["cost", "known", "Contingency, known", c risks fold [0, [t r | t + (r cost * (risk-chance (r p)))]] to-the-100, "the open risks' expected cost: each risk's cost times its chance (likelihood 1 to 5 as 10% to 90%)", c risks each [r | "{line r}: {r cost dollars} × {risk-chance (r p) * 100}%"]], fig ["cost", "unknown", "Contingency, unknown", if (lacking) ["not in the records", pr 1 budget * (cf 1 value) to-the-100], "the allowance for what no one has foreseen: the budget times the company's contingency factor", if (lacking) [["it needs one project in view and its contingency factor"], ["{pr 1 title}: budget {pr 1 budget dollars}, forecast {pr 1 forecast dollars}", line (cf 1)]]]]

rfi-figures :
  c |
  d : c d
  open : c rfis
  late : [rs | rs keep [r | r is-late d]]
  days : (open each [r | r days-open d])
  oldest : (open sort-by [r | r on])
  subs : (c mine "submittals" keep [r | still-open r])
  [fig ["rfis", "rfis", "Open RFIs", "{open count}", "RFIs in view whose status doesn't end them (CORE's rule)", open each [r | "{line r}, due {r due ddmmmyyyy}"]], fig ["rfis", "rfis-late", "Late", "{late open count}", "open RFIs past the day their answer was needed, as of {d ddmmmyyyy}", late open each [r | "{line r}, due {r due ddmmmyyyy}"]], fig ["rfis", "days", "Average days open", if (days count = 0) ["none open", "{days fold [0, [t x | t + x]] / (days count) + 0.5 floor}"], "calendar days from raised to {d ddmmmyyyy}, over the open RFIs", open each [r | "{r id}: {plural [r days-open d, "day"]}"]], fig ["rfis", "oldest", "Oldest", if (oldest count = 0) ["none open", "{oldest 1 id}, {plural [oldest 1 days-open d, "day"]}"], "the open RFI raised first", if (oldest count = 0) [[], [line (oldest 1)]]], fig ["rfis", "submittals", "Open submittals", "{subs count}, {late subs count} late", "submittals in view not yet approved, closed or rejected; late when past their due date", subs each [r | "{line r}: {r status}, due {r due ddmmmyyyy}"]]]

risk-figures :
  c |
  p : c p
  [fig ["risks", "risks", "Open risks", "{c risks count}, {c risks keep [r | r p * (r i) >= 15] count} high", "risks in view not closed; high when likelihood × impact is 15 or more", c risks each [r | "{line r}: likelihood {r p} × impact {r i}"]], fig ["risks", "items", "Open items holding work", if (p = none) ["PATH isn't available", "{p items count}"], "open RFIs, submittals, permits and others holding an activity, each clearing on its expected day; waiting on one is free until its float is used up, then costs what a day of delay costs (P50 to P80 of PATH's runs)", if (p = none) [[], p waits items each [i | "{i id} {holds-said [i, []]}{if (i date = "") ["", ", clears {i date ddmmmyyyy}"]}: {wait-line [i, p waits]}"]]]]

#past-due : "an action late as of a day: past its due date and not done (the gene's is-late, the action log's own rule); one without a due date isn't late"
past-due : [r d | r get "due" != none and (r is-late d)]
#action-figures : "open actions and the late ones, with owner and due date (no count per person); decisions dated in the period; requirements in view not met, and those still to verify"
action-figures :
  c |
  open : (c mine "actions" keep [r | still-open r])
  late : (open keep [r | past-due [r, c d]])
  made : (c mine "decisions" keep [r | c within (r get "on" else "")])
  reqs : (c mine "requirements")
  unmet : (reqs keep [r | r status = "Not met"])
  checking : (reqs keep [r | r status is-in ["Open", "Revising"]])
  [fig ["actions", "actions", "Open actions", "{open count}, {late count} late", "actions in view not done; late when past their due date, as of {c d ddmmmyyyy}", open each [r | "{line r}: {r get "owner" else "no owner"}{if (r get "due" = none) ["", ", due {r due ddmmmyyyy}"]}{if (past-due [r, c d]) [", late", ""]}"]], fig ["actions", "decisions", "Decisions made {c this}", "{made count}", "decisions in view dated {c this}, to {c d ddmmmyyyy}", made each [r | "{line r}: {r get "by" else "no one named"}, {r on ddmmmyyyy}"]], fig ["actions", "requirements", "Requirements not met", "{unmet count}, {checking count} still to verify", "requirements with stored Not met status, and those Open or Revising; status is not automatic certification", (unmet .. checking) each [r | "{line r}: {r status}{if (r get "need" = none) ["", "; needs {r need}"]}{if (r get "have" = none) ["", "; the design has {r have}"]}"]]]

safety-figures :
  c |
  talks : (c mine "toolbox-talks" keep [t | c within (t on)])
  seen : (c mine "safety" keep [r | c within (r on)])
  [fig ["safety", "talks", "Toolbox talks", "{talks count}, {plural [talks fold [0, [t x | t + (x signed count)]], "signature"]}", "toolbox talks held {c this}, to {c d ddmmmyyyy}, and who signed", talks each [t | "{t id} {t on ddmmmyyyy}: {t title}, {plural [t signed count, "signature"]}"]], fig ["safety", "observations", "Safety observations", "{seen count}, {seen keep [r | still-open r] count} open", "observations, near misses and incidents recorded {c this}", seen each [r | "{line r}: {r kind}, {r status}"]]]

#activity-days : "an activity not done as the look-ahead lists it: its start when it hasn't started, and its finish; one line when they're the same day"
activity-days : [r who | at : [day what | [day : day, due : false, what : what, text : r name, who : who]], if (r pct = 0 and (r start = (r finish))) [[at [r start, "starts and finishes"]], (if (r pct = 0) [[at [r start, "starts"]], []]) .. [at [r finish, "finishes"]]]]
#look-ahead : "the weekly report's next three weeks, this week first, a figure a week labelled by its Monday (as the home's weeks ahead): every RFI, submittal and action in view still open and due in it, and PATH's activities not done that start or finish in it, by date, each with who holds it (the RFI's addressee, the submittal's reviewer, the action's and the activity's owner)"
look-ahead :
  c |
  first-day : (monday-of (c d) day-number)
  due : ([["rfis", "to"], ["submittals", "reviewer"], ["actions", "owner"]] each [k | c mine (k 1) keep [r | still-open r and (r get "due" != none)] each [r | [day : r due, due : true, what : "due", text : line r, who : (r get (k 2) else "")]]] fold [[], [a x | a .. x]])
  owners : (c mine "activities" each [a | [a id, a get "owner" else ""]] from-pairs)
  work : (if (c p = none) [[], c p rows keep [r | r pct < 100] each [r | activity-days [r, owners get (r id) else ""]] fold [[], [a x | a .. x]]])
  3 times [week |
    from : (first-day + (week - 1 * 7))
    listed : ((due .. work) keep [x | n : (x day day-number), n >= from and (n < (from + 7))] sort-by [x | x day])
    n : (listed keep [x | x due] count)
    fig ["next", "week-{week}", "Week of {from date ddmmmyyyy}", "{n} due, {listed count - n} starts or finishes", "open RFIs, submittals and actions due from {from date ddmmmyyyy} to {from + 6 date ddmmmyyyy}, and PATH's activities not done starting or finishing then; each with who holds it", listed each [x | "{x day ddmmmyyyy}, {x what}: {x text}{if (x who = "") ["", " ({x who})"]}"]]
  ]

next-figures :
  c |
  crit : (if (c p = none) [[], c p rows keep [r | r critical and (r pct < 100) and (r start <= (c ahead)) and (r finish >= (c d))]])
  [fig ["next", "critical", "Critical, next {c days-ahead} working days", if (c p = none) ["PATH isn't available", "{crit count}"], "PATH's critical activities not done that are under way or start by {c ahead ddmmmyyyy}", crit each [r | "{r name}: {r start ddmmmyyyy} to {r finish ddmmmyyyy}"]]] .. (if (c week) [look-ahead c, []])

#the-figures : "every figure of the report, part by part"
figures : [s | c : facts s, [progress-figures, cost-figures, rfi-figures, risk-figures, action-figures, safety-figures, next-figures] fold [[], [a f | a .. (f c)]]]

#worked-out : "the records read again (each kind the figures read), the reports kept, PATH's figures and what moved, and every figure worked out from them"
worked :
  s |
  reps : "monthly-reports" records
  last : (reps keep [r | r project = (project-for (s view)) and (r status = "Issued") and (r asof < (s asof)) and (of-period [s, r])])
  since : (if (last count = 0) ["", ("monthly-reports" history keep [v | v id = (last last id) and (v status = "Issued")]) 1 logged])
  pw : pathway s
  s1 : s .. [records := (kinds each [k | [k, k records]]) from-pairs, reports := reps, path := pw]
  s2 : s1 .. [moves := moved [in-view [s1 records activities, s view], if (since = "") [[], "activities" history], since]]
  s2 .. [figs := figures s2]

#first-open : "who and the project in view, as of today; sent again when a kind it read changes, the reader's date and place are kept"
opened : [s e | worked (s .. [today := e today, who := e who, view := (e project view-of), begin := e, asof := (if (e get "again" = true) [s asof, e today])])]

#the-draft : "the project's report being written: its latest draft, or none"
draft-of : [s | ds : (s reports keep [r | r project = (project-for (s view)) and (r status = "Draft") and (of-period [s, r])]), if (ds count = 0) [none, ds last]]
new-report : [s | [id : ("monthly-report" next-id (s reports each [x | x id])), project : project-for (s view), asof : s asof, period : s period, status : "Draft", prose : blank, by : s who, issued : "", figures : [], finish : ""]]

#writing : "a part's words changed: kept in the draft (made when there's none), as the writer wrote them"
write :
  s part text |
  d : draft-of s
  r : (d else (new-report s))
  n : r .. [prose := (r prose with [part, text]), asof := s asof]
  "monthly-reports" save n
  s .. [reports := held [s reports, n], proposal := start proposal, note := ""]

#the-assistant-proposes : "a paragraph for a part, said from its figures by plain rules (no model connected), as a card: a person applies it or dismisses it; nothing is written until they do"
proposed : [s part | fs : (s figs keep [f | f part = part]), "As of {s asof ddmmmyyyy}, " .. (fs each [f | "{f label}: {f value}{if (f key = "moved" and (f from count > 0)) [" ({f from join "; "})", ""]}"] join "; ") .. "."]

#issuing : "the draft issued as of its date: its figures and finish kept in the record as they are now (frozen), so later changes don't alter it and next month's report says what moved since; one project's"
issue :
  s |
  d : draft-of s
  r : (d else (new-report s))
  n : r .. [status := "Issued", asof := s asof, issued := s asof, by := s who, figures := s figs, finish := (if (s path = none) ["", s path finish])]
  if (s view project = "ALL")
    s .. [note := "Pick a project to issue its report: a monthly report is one project's."]
    ("monthly-reports" save n, s .. [reports := held [s reports, n], showing := n id, why := "", note := "{n id} issued as of {s asof ddmmmyyyy}, kept as it is now."])

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", worked (state .. [view := state view .. [project := event is], showing := "", why := ""])
    "asof", if (event text count = 10 and (event text split "-" count = 3)) [worked (state .. [asof := event text, showing := ""]), state .. [note := "As of needs a date, as 2027-04-19."]]
    "period", worked (state .. [period := event is, showing := "", why := ""])
    "copied", state .. [note := "The report's text is on the clipboard, ready to paste into an email."]
    "why", state .. [why := (if (state why = (event is)) ["", event is])]
    "show", state .. [showing := event is, why := ""]
    "write", write [state, event part, event text]
    "propose", state .. [proposal := [part : event part, text : proposed [state, event part]]]
    "apply", write [state, state proposal part, state proposal text]
    "dismiss", state .. [proposal := start proposal]
    "issue", issue state
    any, state

#the-report-shown : "the issued report being read (frozen), or none for the live draft"
shown : [s | x : (s reports keep [r | r id = (s showing)]), if (s showing = "" or (x count = 0)) [none, x 1]]
project-title : [s id | x : (s view projects keep [p | p id = id]), if (x count = 0) ["Everything in view", x 1 title]]

part-title : [s sec | if (sec key = "next" and (s period = "week")) ["The next three weeks", sec title]]
#as-text : "the report as plain text, to paste into an email: its title, the project and its date, then each part: its title, its figures (label: value) and the words written"
as-text :
  s r live d asof |
  figs : (if (live) [s figs, r figures])
  prose : (if (d = none) [blank, d prose])
  head : "{if (s period = "week") ["Weekly report", title]}, {project-title [s, if (live) [s view project, r project]]}, as of {asof ddmmmyyyy}"
  parts : (sections each [sec | words : (prose get (sec key) else ""), lines : (figs keep [f | f part = (sec key)] each [f | "{f label}: {f value}"]), ([part-title [s, sec]] .. lines .. (if (words = "") [[], ["", words]])) join "\n"])
  ([head] .. parts) join "\n\n"
#one-part : "a part of the report: its title, its live figures (each one tap from what it was worked out from), the writer's words (a box while it's a draft; the words alone once issued, and in print) and, on a draft, Propose and the assistant's card"
part-box :
  s sec figs prose live |
  text : (prose get (sec key))
  card : (s proposal part = (sec key))
  box
    label (part-title [s, sec]) .. [class : "part"]
    live-figures [figs keep [f | f part = (sec key)], s why, [on : "why"]]
    if (live) [prose-box [text : (text else ""), on : [on : "write", part : sec key], hint : "What to tell the owner: {sec title}"], nothing]
    if (text = none or (text = "")) [if (live) [nothing, para "Nothing written." .. [class : "quiet"]], para text .. [class : (if (live) ["printed", ""])]]
    if (live and (card)) [box [label "The assistant proposes", para (s proposal text), row [button ["Apply", [on : "apply"]], button ["Dismiss", [on : "dismiss"]]]] .. [class := "box no-print"], nothing]
    if (live) [row [button ["Propose a paragraph", [on : "propose", part : sec key]]] .. [class : "no-print"], nothing]

draw :
  s |
  r : shown s
  live : (r = none)
  d : (if (live) [draft-of s, r])
  asof : (if (live) [s asof, r asof])
  issued : (s reports keep [x | x project = (project-for (s view)) and (x status = "Issued") and (of-period [s, x])])
  column
    row [heading (if (s period = "week") ["Weekly report", title]), chip (if (live) ["Draft, figures as they are now", "Issued, figures as they were then"]), chip "as of {asof ddmmmyyyy}"]
    para "{project-title [s, if (live) [s view project, r project]]}{if (live) ["", ". Issued {r issued ddmmmyyyy}{if (r by = "") ["", " by {r by}"]}: its figures as they were then"]}"
    column [project-pick (s view), row ([segments [[["month", "Month"], ["week", "Week"]], s period, [on : "period"]], label "As of", text-box [text : s asof, on : [on : "asof"], hint : "As of", kind : "date"], button ["Draft", [on : "show", is : ""]] .. [active : live]] .. (issued each [x | button ["Issued {x asof ddmmmyyyy}", [on : "show", is : x id]] .. [active : (s showing = (x id))]]))] .. [class : "no-print"]
    if (s note = "") [nothing, para (s note) .. [class : "no-print"]]
    column (sections each [sec | part-box [s, sec, if (live) [s figs, r figures], if (d = none) [blank, d prose], live]])
    row [if (live) [button ["Issue as of {s asof ddmmmyyyy}", [on : "issue"]], nothing], ask ["Print or save as PDF", "print", [on : "printed"]], ask ["Copy the text", "copy", [on : "copied"]] .. [copy : as-text [s, r, live, d, asof]]] .. [class : "no-print"]

#tests-run-the-update : "each step a check, from CORE's records in the examples and what PATH gives for them: every figure, what moved (from the baseline, and from the change log since an issue), writing, a proposal applied, issuing frozen, one refused, the draw"
tests :
  moved [examples activities, [], ""] = ["Stair, landing and ramp: finish 27APR2027 in the baseline, 29APR2027 now"]
  moved [examples activities, versions-for-tests, "2026-12-03 08:00"] = ["Stair, landing and ramp: finish 27APR2027 → 29APR2027, by Marc Tremblay"]
  (figures for-tests) each [f | f value] = ["05MAY2027", "06MAY2027", "10MAY2027", "+2 working days", "$6,400.00", "$7,920.00 (2)", "$15,700", "$24,300", "2", "1", "14", "rfi-002, 21 days", "2, 1 late", "2, 1 high", "1", "2, 1 late", "1", "0, 1 still to verify", "2, 2 signatures", "2, 1 open", "2"]
  (figures (for-tests .. [records := examples .. [requirements := examples requirements .. [[id : "requirement-03", project : "harbour-island", title : "Check final drawing", status : "Revising"]]]]) find [f | f key = "requirements"]) value = "0, 2 still to verify"
  (figures for-tests find [f | f key = "items"]) from = ["rfi-006 holds activity-stair, clears 26APR2027: free until 22APR2027, then $400 to $700 a day"]
  (figures for-tests find [f | f key = "known"]) from = ["risk-02 Wind stops the lift: $7,400.00 × 50%", "risk-08 Requirements not met hold occupancy: $24,000.00 × 50%"]
  (figures for-tests find [f | f key = "actions"]) from = ["action-01 Send the stair shop drawings: Erin Walsh, due 09APR2027, late", "action-02 Book the crane: Ben Morrow, due 30APR2027"]
  (figures (for-tests .. [period := "week"]) keep [f | f part = "actions"]) each [f | "{f label}: {f value}"] = ["Open actions: 2, 1 late", "Decisions made this week: 0", "Requirements not met: 0, 1 still to verify"]
  (figures (for-tests .. [path := none])) 1 value = "PATH isn't available"
  (s : write [for-tests, "cost", "Two changes wait on the owner."], [s reports 1 id, s reports 1 status, s reports 1 prose cost]) = ["monthly-report-001", "Draft", "Two changes wait on the owner."]
  (s : update [for-tests .. [figs := figures for-tests], [on : "propose", part : "rfis"]], s proposal text) = "As of 19APR2027, Open RFIs: 2; Late: 1; Average days open: 14; Oldest: rfi-002, 21 days; Open submittals: 2, 1 late."
  (s : update [update [for-tests .. [figs := figures for-tests], [on : "propose", part : "safety"]], [on : "apply"]], [draft-of s prose safety, s proposal part]) = ["As of 19APR2027, Toolbox talks: 2, 2 signatures; Safety observations: 2, 1 open.", ""]
  (s : update [for-tests .. [figs := figures for-tests], [on : "issue"]], t : s .. [figs := figures (s .. [records := examples .. [changes := []]])], [shown t figures 5 value, t figs 5 value, shown t finish, draft-of t]) = ["$6,400.00", "$0.00", "2027-05-05", none]
  (update [start, [on : "issue"]]) note = "Pick a project to issue its report: a monthly report is one project's."
  (update [for-tests, [on : "asof", text : "April"]]) note = "As of needs a date, as 2027-04-19."
  (update [for-tests, [on : "why", is : "known"]]) why = "known"
  [num 3, num "5", num ""] = [3, 5, 0]
  (figures (for-tests .. [records := examples .. [risks := [[id : "risk-09", project : "harbour-island", title : "Crane mats sink", p : "5", i : "", cost : 30000, status : "Open"]]]]) keep [f | f key = "risks"]) 1 value = "1, 0 high"
  (draw (for-tests .. [figs := figures for-tests])) 1 2 text = "Draft, figures as they are now"
  controls (draw (update [for-tests .. [figs := figures for-tests], [on : "propose", part : "rfis"]])) keep [c | c text = "Apply"] count = 1
  (draw (update [for-tests .. [figs := figures for-tests], [on : "issue"]])) 1 2 text = "Issued, figures as they were then"
  (figures (for-tests .. [period := "week"]) keep [f | f part = "safety"]) each [f | "{f value}: {f rule}"] = ["0, 0 signatures: toolbox talks held this week, to 19APR2027, and who signed", "0, 0 open: observations, near misses and incidents recorded this week"]
  (figures (for-tests .. [period := "week"]) find [f | f key = "critical"]) label = "Critical, next 15 working days"
  (figures (for-tests .. [period := "week"]) keep [f | f part = "next"]) each [f | "{f label}: {f value}"] = ["Critical, next 15 working days: 2", "Week of 19APR2027: 1 due, 1 starts or finishes", "Week of 26APR2027: 2 due, 1 starts or finishes", "Week of 03MAY2027: 0 due, 1 starts or finishes"]
  (figures (for-tests .. [period := "week"]) find [f | f key = "week-2"]) from = ["26APR2027, due: rfi-006 Tie-downs for the stacked offices", "29APR2027, finishes: Stair, landing and ramp", "30APR2027, due: action-02 Book the crane (Ben Morrow)"]
  (figures for-tests) keep [f | f part = "next"] count = 1
  (draw (for-tests .. [period := "week", figs := figures (for-tests .. [period := "week"])])) 1 1 text = "Weekly report"
  (s : for-tests .. [figs := figures for-tests], c : ((draw s) last 3), t : (c copy), [c ask, t split "\n\n" 1, t split "\n\n" 4 split "\n" take 3, (update [s, [on : "copied", text : "copied"]]) note]) = ["copy", "Monthly report, Harbour Island, as of 19APR2027", ["RFIs and submittals", "Open RFIs: 2", "Late: 1"], "The report's text is on the clipboard, ready to paste into an email."]
  (s : write [(for-tests .. [period := "week"]), "cost", "Quiet week."], [s reports 1 period, draft-of (s .. [period := "month"])]) = ["week", none]
