title : "RFIs"
kind : "app"
about : "The RFIs of the project in view, CORE's own (one store, decision 80): raise one, send it to the person who can answer it, record the answer, close it. Every change is kept in CORE's records, so CORE shows it too. Dates read DDMMMYYYY; one past its date needed and not answered is marked late, as CORE marks it. Each says who has the ball (CORE's ball in court: us, the designer or the owner) and an open one how many days it has been open. The log can be searched as you type and filtered (who raised it, status, due date and late ones, who it's waiting on), the filter kept as the view changes, and saved as a CSV file. The log is one calm row an RFI, as every list's: its number, subject, status, the date an answer is needed by (late said) and who has it. Tapping a row opens the RFI on its own (CORE's drawer, one at a time, for a phone): its question and next step first (Send to opens the people it can go to), every field changed in place, its cost and schedule impact, the schedule work it holds up, its links both ways (an id typed links it; Take off unlinks), its history from the change log, in sentences, and Delete (asked once). The log can be shown as a grid (every field changed in place, a block pasted from a spreadsheet; its columns chosen, kept in this browser), a board of cards by status, or a calendar by the date an answer is needed by (an RFI dragged, or tapped then its new day tapped, moves it). The project's home draws its chart: the open RFIs by how long they have been open, under a week to over four. The project, people and RFIs are CORE's demonstration: made up."
requires : ["save"]

#examples-for-tests : "four of CORE's demonstration RFIs, as CORE keeps them (every field there, empty ones too), for the tests cell; the app reads CORE's own"
examples :
  [id : "rfi-002", project : "harbour-island", title : "Stair risers over 180 mm", question : "As drawn the stair rises 198 mm a step; OBC 3.4.6.8 allows 180. Redesign for 24 risers, or justify?", answer : "", discipline : "Structural", raised : "Luc Gagnon", to : "Rui Costa", on : "2027-04-12", due : "2027-04-21", status : "Open", court : "Designer", cost : "Yes", days : 2, links : "requirement-201, action-01"]
  [id : "rfi-003", project : "harbour-island", title : "Which guard height governs on the landing", question : "Which governs for a two-year temporary structure?", answer : "Design to the stricter: 1070 mm.", discipline : "Structural", raised : "Luc Gagnon", to : "Rui Costa", on : "2027-04-12", due : "2027-04-16", status : "Answered", court : "Contractor", cost : "No", days : 0, links : ""]
  [id : "rfi-004", project : "harbour-island", title : "Ramp length for 1 in 15 within the pad", question : "Switchback ramp, or a platform lift?", answer : "", discipline : "Architectural", raised : "Priya Raman", to : "Aiko Tanaka", on : "2027-04-13", due : "2027-04-15", status : "Open", court : "Designer", cost : "Yes", days : 3, links : "rfi-002"]
  [id : "rfi-008", project : "elsewhere", title : "Rebar congestion at the core wall coupling beams", question : "Mechanical couplers acceptable?", answer : "", discipline : "Structural", raised : "Marc Tremblay", to : "", on : "2027-04-16", due : "2027-04-30", status : "Draft", court : "Contractor", cost : "TBD", days : 0, links : ""]
others-for-tests : [[id : "requirement-201", title : "Stair risers no higher than 180 mm", status : "Not met", links : "component-stair, rfi-002, action-01"], [id : "action-01", title : "Redesign the stair for a 180 mm rise", status : "Open", from : "meeting-13", links : "requirement-201, rfi-002"]]
log-for-tests : [(examples 1) .. [status := "Draft", to := "", court := "Contractor", logged : "2027-04-12 09:30", logged-by : ""], (examples 1) .. [logged : "2027-04-12 10:05", logged-by : "Luc Gagnon"]]
view-for-tests : [project : "harbour-island", projects : [[id : "harbour-island", title : "Harbour Island", portfolio : ""], [id : "elsewhere", title : "Elsewhere", portfolio : ""]], portfolios : []]

start :
  today : "2027-04-19", who : "", waits : none, path-event : none, view : [project : "ALL", projects : [], portfolios : []], rfis : [], answerers : [], draft : [title : "", question : "", due : ""], answers : [], note : "", filter : (no-filter .. [status := "any"]), open : "", record : "", others : [], log : [], link : "", as : "list", hidden : [], activities : [], held-through : [], page : 1

#who-answers : "who an RFI can go to: the people RFIs have gone to, and the contacts at the consultants (CORE's organizations and contacts)"
answerers : [rfis orgs contacts | firms : (orgs keep [o | o type = "Consultant"] each [o | o id]), ((rfis each [r | r to]) .. (contacts keep [c | (c org) is-in firms] each [c | c name])) keep [n | n != ""] unique]

#first-open : "CORE's RFIs, the project in view, who is using it, and who RFIs can go to"
opened : [s e | found : "rfis" records, them : answerers [found, "orgs" records, "contacts" records], forecast : (if ((e get "by" else "") = "") [[today : e today, project : e project, who : (e get "who" else "")], none]), ws : (if ((forecast != none) and (s record != "")) [path-waits forecast, none]), s .. [path-event := forecast, waits := ws, as := kept-as [s, e], today := e today, who := e who, view := (e project view-of), rfis := found, answerers := them, hidden := (e get "columns" else [])]]

days-said : [n | if (n = 1) ["1 day open", "{n} days open"]]

#statuses : "an RFI's statuses, in their order"
statuses : ["Draft", "Open", "Answered", "Closed"]
#facts : "what the filter reads of an RFI (record-facts): open until it's closed, as an answered one waits for us to close it, though an answer ends it for late"
facts : [s r | record-facts ["rfis", r, s today] with ["open", r status != "Closed"]]
#what-is-shown : "the RFIs of the project in view that the filter lets through (kept-by)"
shown : [s | kept-by [in-view [s rfis, s view], s filter, [r | facts [s, r]]]]

#raise-one : "a new RFI from the form, in draft until it's sent: it needs a subject and the date an answer is needed by; its number follows CORE's highest"
raise :
  s |
  d : s draft
  if (d title words count = 0 or (d due = ""))
    (s note := "An RFI needs a subject and the date an answer is needed by.")
    (r : [id : ("rfi" next-id (s rfis each [x | x id])), project : project-for (s view), title : d title, question : d question, answer : "", raised : s who, to : "", on : s today, due : d due, status : "Draft", court : "Contractor", discipline : "", cost : "TBD", days : 0, links : ""], "rfis" save r, s .. [rfis := s rfis .. [r], draft := start draft, note := "{r id} raised.", open := ""])

#a-change-is-saved : "an RFI changed by f: kept in CORE's records, and the state holds the new one; when it's the one open on its own, its history gains the change (just now, by who is using it)"
change :
  s id f |
  r : f (s rfis find [x | x id = id])
  "rfis" save r
  rs : held [s rfis, r], versions : (if (s record = id) [s log .. [r .. [logged : "", logged-by : s who]], s log])
  s .. [rfis := rs, note := "", log := versions]

#labels : "CORE's labels for an RFI's fields (workspace/apps.js), for the fields changed in place and the history's sentences"
labels : [title : "Subject", question : "Question", answer : "Answer", discipline : "Discipline", raised : "Raised by", to : "To", on : "Raised", due : "Answer needed by", status : "Status", court : "Ball in court", cost : "Cost impact", days : "Schedule impact (days)", links : "Linked", expected : "Expected to clear"]

#set-in-place : "a field changed in place, as CORE's drawer does: the subject can't be emptied, and the schedule impact is a whole number of days (CORE keeps it as a number)"
set-field :
  s id part v |
  days : v number
  if (part = "title" and (v words count = 0))
    (s note := "An RFI needs a subject.")
    if (part = "days" and (days = none or (days != (days floor))))
      (s note := "The schedule impact is a whole number of days (0 for none).")
      change [s, id, [r | r with [part, if (part = "days") [days, v]]]]

#what-waiting-costs : "what waiting on an open record costs, from PATH's own run as PATH works it out when it opens (decision 85; read, not driven: none of PATH's events are sent): worked out when a record detail is opened (not for the list, and not when another page opens it, as TODAY does); cached within the current page context, refreshed with the begin event; none when PATH isn't there"
path-waits : [e | p : ("path" begun-with [on : "begin", today : e today, who : (e get "who" else ""), project : e project]), plan : (p get "plan" else none), if (plan = none) [none, plan waits]]
#open-one : "an RFI open on its own: every other kind's records (for its links both ways; its own kind is s rfis), its versions from the change log, and the schedule's activities and what work is held through (components, requirements), read as it opens"
show :
  s id |
  kin : (record-kinds keep [k | k != "rfis"] each [k | k records] fold [[], [a x | a .. x]])
  ws : (if ((s waits = none) and (s path-event != none)) [path-waits (s path-event), s waits]), s .. [record := id, waits := ws, others := kin, log := ("rfis" history keep [v | v id = id]), link := "", note := "", activities := "activities" records, held-through := [components : "components" records, requirements : "requirements" records]]

#link-one : "an id typed links it (CORE's Link to…): it must be a record CORE has, not this one, and not linked already (ring 3's link-refusal)"
add-link :
  s id |
  other : (s link words join " ")
  why : link-refusal [s others .. (s rfis), s rfis find [x | x id = id], other]
  if (why = "") [(change [s, id, [r | link-added [r, other]]]) .. [link := ""], s .. [note := why]]

#take-off : "a link taken off: the id out of the RFI's own links (what it came from stays)"
take-off : [s id other | change [s, id, [r | link-taken-off [r, other]]]]

#delete-one : "an RFI deleted: saved marked removed (the host takes it out; the change log keeps its versions and who did it), and gone from the log"
delete-rfi : [s id | "rfis" save ((s rfis find [x | x id = id]) .. [removed : true]), s .. [rfis := (s rfis keep [x | x id != id]), record := "", open := "", note := "{id} deleted."]]

send-to : [s id person | (change [s, id, [r | r .. [to := person, status := "Open", court := "Designer"]]]) .. [open := ""]]
#answer-needs-words : "the answer typed for that RFI (kept in answers by its id until it's given); the ball comes back to us"
give-answer :
  s id |
  text : (s answers get id)
  if (text = none or (text words count = 0))
    (s note := "Write the answer first.")
    (change [s, id, [r | r .. [answer := text, status := "Answered", court := "Contractor"]]]) .. [answers := (s answers without id)]
close-rfi : [s id | change [s, id, [r | r status := "Closed", r court := "—"]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is], page := 1]
    "draft", (state draft := (state draft with [event part, event text]))
    "raise", raise state
    "send", send-to [state, event id, event to]
    "answer-text", (state answers := (state answers with [event id, event text]))
    "answer", give-answer [state, event id]
    "close", close-rfi [state, event id]
    "filter", state .. [filter := (state filter with [event part, said event]), page := 1]
    "unfilter", state .. [filter := (start filter), page := 1]
    "open", (state open := event is)
    "as", state .. [as := event is, page := 1]
    "page", state .. [page := event is]
    "show", show [state, event id]
    "back", state .. [record := "", others := [], log := [], note := "", open := ""]
    "set", set-field [state, event id, event part, said event]
    "link-text", (state link := event text)
    "link", add-link [state, event id]
    "take-off", take-off [state, event id, event link]
    "delete", delete-rfi [state, event id]
    "columns", (state hidden := event is)
    any, state

#the-form : "a new RFI: its subject, the question, the date an answer is needed by"
new-rfi :
  s |
  box
    label "New RFI"
    text-box [text : (s draft title), on : [on : "draft", part : "title"], hint : "Subject"]
    text-box [text : (s draft question), on : [on : "draft", part : "question"], hint : "Question"]
    row [label "Needed by", text-box [text : (s draft due), on : [on : "draft", part : "due"], hint : "Answer needed by", kind : "date"], button ["Raise", [on : "raise"]]]

#send-to-button : "Send to as one button (the owner, 12DEC2026: an extra tap rather than a row of names on every RFI): pressed, it opens the people the RFI can go to, the one who has it lit; picking one sends it and closes them"
send-pick :
  s r |
  picking : (s open = "send")
  column ([row [button ["Send to", [on : "open", is : (if (picking) ["", "send"])]] .. [active : picking]]] .. (if (picking) [[row (s answerers each [c | button [c, [on : "send", id : r id, to : c]] .. [active : (r to = c)]])], []]))

#next-step : "what can be done with an RFI next, by its status: send a draft, answer an open one (or send it to someone else), close an answered one"
next-step :
  s r |
  typed : (s answers get (r id))
  r status match
    "Draft", send-pick [s, r]
    "Open", column [send-pick [s, r], row [text-box [text : (typed else ""), on : [on : "answer-text", id : r id], hint : "Answer"], button ["Answer", [on : "answer", id : r id]]]]
    "Answered", column [para "Answer: {r answer}", row [button ["Close", [on : "close", id : r id]]]]
    any, para "Answer: {r answer}"

#impact : "an RFI's cost and schedule impact as chips (CORE's cost Yes, No or TBD, and days): nothing when it has none"
impact : [r | [if (r cost = "Yes") [chip "cost impact", if (r cost = "TBD") [chip "cost TBD", nothing]], if (r days != "" and (r days > 0)) [chip "+{r days} days", nothing]]]

#one-on-its-own : "an RFI on its own, for a phone: back to the log; its state and next step first; then every field changed in place; the schedule work it holds up; its links both ways; its history"
rfi-panel :
  s r |
  late : (r is-late (s today))
  all : s others .. (s rfis)
  edit : [part kind | field-edit [labels get part, r get part, [on : "set", id : r id, part : part], kind]]
  column
    row [button ["All RFIs", [on : "back"]], today-label (s today)]
    if (s note = "") [nothing, para (s note)]
    box
      heading "{r id} {r title}"
      row ([chip (r status), due-chip [r due, late], late-chip late, ball-chip (r ball), if (r status = "Open") [chip (days-said (r days-open (s today))), nothing]] .. (impact r))
      para (r question)
      if (r to = "") [para "Not sent to anyone yet." .. [class : "quiet"], para "To {r to}, raised {r on ddmmmyyyy}{if (r raised = "") ["", " by {r raised}"]}" .. [class : "quiet"]]
      next-step [s, r]
    box
      label "Fields"
      edit ["title", "text"]
      edit ["question", "text"]
      edit ["discipline", "text"]
      edit ["due", "date"]
      choices [labels cost, ["Yes", "No", "TBD"], r cost, [on : "set", id : r id, part : "cost"]]
      edit ["days", "number"]
      edit ["expected", "date"]
      choices [labels court, ["Contractor", "Designer", "Owner", "—"], r court, [on : "set", id : r id, part : "court"]]
      para "Raised {r on ddmmmyyyy}{if (r raised = "") ["", " by {r raised}"]}{if (r to = "") ["", ", to {r to}"]}" .. [class : "quiet"]
    holds-up ["rfis", r, s activities, s held-through, s waits]
    links-box [r, all, s link, [x | if (s rfis keep [y | y id = (x id)] count > 0) [[on : "show", id : x id], nothing]]]
    box
      history-view (history-of [s log, labels])
    delete-ask [r id, s open = "delete"]

#the-columns : "the log as a grid and a board: the fields changed in place, as on an RFI's own page, and how long it has been open and whether it's late as formulas"
columns : [s | [[field : "id", label : "RFI", lock : true], [field : "title", label : labels title], [field : "status", label : labels status, options : statuses], [field : "due", label : labels due, kind : "date"], [field : "court", label : labels court, options : ["Contractor", "Designer", "Owner", "—"]], [field : "to", label : labels to], [field : "discipline", label : labels discipline], [field : "days", label : "Days", kind : "number"], [label : "Days open", step : [r | if (r status = "Open") [r days-open (s today), ""]]], [label : "Late", step : [r | if (r is-late (s today)) ["late", ""]]]]]
#summary : "the RFIs of the project in view in a few figures, for the project's home: open, late, and those with us (the ball in our court)"
summary : [s | mine : in-view [s rfis, s view], [[mine keep [r | r status = "Open"] count, "open"], [mine keep [r | r is-late (s today)] count, "late", late : true], [mine keep [r | r ball = "us"] count, "with you"]]]

#chart : "the open RFIs of the project in view by age, for the project's home's tile: four bars, how many have been open under a week, 1 to 2 weeks, 2 to 4 and over 4, each against the biggest, then the buckets named; Nothing yet when none is open"
chart :
  s |
  ages : (in-view [s rfis, s view] keep [r | r status = "Open" and (r get "on" else "" != "")] each [r | r days-open (s today)])
  spark-chart [heights [ages keep [d | d < 7] count, ages keep [d | d >= 7 and (d < 14)] count, ages keep [d | d >= 14 and (d < 28)] count, ages keep [d | d >= 28] count], ["under a week", "1 to 4 weeks", "over 4 weeks"]]

draw :
  s |
  one : (s rfis keep [r | r id = (s record)])
  (if (one count > 0) [rfi-panel [s, one 1], rfi-list s]) .. [class : (if (one count > 0) ["register-workspace register-detail", "register-workspace"])]
#the-list : "the RFIs in view as the list shows them, worked out only when no RFI is open (TODAY opens one for each RFI that needs you, to find its next steps)"
rfi-list :
  s |
  mine : in-view [s rfis, s view]
  seen : (shown s sort-by [r | [r rank, r due]])
  page : (s page min ((seen count + 59) / 60 floor max 1))
  visible : (seen drop ((page - 1) * 60) take 60)
  paging : (if (seen count > 60) [[row [if (page > 1) [button ["Previous", [on : "page", is : (page - 1)]], nothing], label "{(page - 1) * 60 + 1}–{page * 60 min (seen count)} of {seen count}", if (page * 60 < (seen count)) [button ["Next", [on : "page", is : (page + 1)]], nothing]] .. [class : "register-pages"]], []])
  open : (mine keep [r | r status = "Open"])
  late : (mine keep [r | r is-late (s today)])
  age : (if (open count = 0) [0, (open fold [0, [a r | a + (r days-open (s today))]]) / (open count) + 0.5 floor])
  listed : [records : seen, columns : columns s, field : "status", what : ["RFI", "RFIs"], on : [on : "set"], date : "due", today : s today, facts-of : [r | facts [s, r]]]
  shown-columns : columns-shown [columns s, s hidden]
  column
    counts [title, if (open count = 0) ["", "{open count} open, on average {days-said age}"], late count, s today]
    if (s note = "") [nothing, para (s note)]
    folds [s open, new-rfi s, filters-set [s filter, start filter, ["find", "type", "owner", "place", "status", "due", "waiting"]], filter-bar [s filter, filter-choices [mine each [r | facts [s, r]], []], statuses]]
    shown-line [seen, mine]
    view-bar [s as, ["list", "grid", "board", "calendar"], listed, s hidden, s open = "columns", "rfis"]
    shown-as [s as, column (paging .. (visible each [r | record-row [r, s today, [on : "show", id : r id], [], []]]) .. paging), listed .. [columns := shown-columns]]

#tests-run-the-update : "each step a check of the update, from a state with CORE's RFIs: raise, send, answer, close, the project in view, and a late one marked"
tests :
  (s : start .. [rfis := examples, view := view-for-tests], [s rfis 1 is-late (s today), s rfis 2 is-late (s today), s rfis 3 is-late (s today)]) = [false, false, true]
  examples 1 days-open "2027-04-19" = 7
  examples each [r | r ball] = ["Rui Costa", "us", "Aiko Tanaka", "us"]
  answerers [examples, [[id : "o2", type : "Consultant"], [id : "o5", type : "Supplier"]], [[name : "Aiko Tanaka", org : "o2"], [name : "Victor Silva", org : "o5"], [name : "Ravi Shah", org : "o2"]]] = ["Rui Costa", "Aiko Tanaka", "Ravi Shah"]
  (update [start .. [rfis := examples], [on : "raise"]]) note = "An RFI needs a subject and the date an answer is needed by."
  (s : update [start .. [rfis := examples, view := view-for-tests, who := "Priya Raman", draft := [title : "Stair nosing", question : "Which nosing profile?", due : "2027-04-26"]], [on : "raise"]], [s rfis last id, s rfis last status, s rfis last project, s rfis last raised, s rfis last on]) = ["rfi-009", "Draft", "harbour-island", "Priya Raman", "2027-04-19"]
  (s : update [start .. [rfis := examples, view := view-for-tests, draft := [title : "Stair nosing", question : "", due : "2027-04-26"]], [on : "raise"]], draw s) tag = "column"
  (s : update [start .. [rfis := examples], [on : "send", id : "rfi-008", to : "Rui Costa"]], [s rfis 4 to, s rfis 4 status, s rfis 4 ball]) = ["Rui Costa", "Open", "Rui Costa"]
  (update [start .. [rfis := examples], [on : "answer", id : "rfi-002"]]) note = "Write the answer first."
  (s : update [start .. [rfis := examples, answers := [rfi-002 : "Redesign for 24 risers."]], [on : "answer", id : "rfi-002"]], [s rfis 1 status, s rfis 1 court]) = ["Answered", "Contractor"]
  (s : update [start .. [rfis := examples], [on : "close", id : "rfi-003"]], [s rfis 2 status, s rfis 2 ball]) = ["Closed", ""]
  examples sort [a b | a before b] each [r | r id] = ["rfi-004", "rfi-002", "rfi-008", "rfi-003"]
  shown (start .. [rfis := examples, view := view-for-tests]) each [r | r id] = ["rfi-002", "rfi-003", "rfi-004"]
  shown (update [start .. [rfis := examples, view := view-for-tests], [on : "project", is : "elsewhere"]]) each [r | r id] = ["rfi-008"]
  shown (update [start .. [rfis := examples], [on : "filter", part : "find", text : "tanaka"]]) each [r | r id] = ["rfi-004"]
  shown (update [start .. [rfis := examples], [on : "filter", part : "status", is : "Answered"]]) each [r | r id] = ["rfi-003"]
  shown (update [start .. [rfis := examples], [on : "filter", part : "waiting", is : "us"]]) each [r | r id] = ["rfi-003", "rfi-008"]
  shown (update [start .. [rfis := examples .. [(examples 2) .. [id := "rfi-009", status := "Closed"]]], [on : "filter", part : "status", is : "open"]]) each [r | r id] = ["rfi-002", "rfi-003", "rfi-004", "rfi-008"]
  filters-set [start filter .. [find := "duct", waiting := "Rui Costa"], start filter, ["find", "owner", "status", "due", "waiting"]] = 2
  (listing : start .. [rfis := examples, view := view-for-tests, open := "filter", filter := (no-filter .. [status := "any", due := "late"])], drawn : draw (update [listing, [on : "as", is : "board"]]), [drawn 3 2 1 keep [part | part tag != "nothing"] each [part | part hint], drawn 4 each [part | part text], drawn 6 rows count, shown (update [listing, drawn 4 2 on]) count]) = [["Find", "Owner", "Status", "Due", "Waiting on"], ["1 of 3 shown", "Show all"], 1, 3]
  (update [start, [on : "open", is : "add"]]) open = "add"
  (draw (start .. [rfis := examples, view := view-for-tests])) 1 2 text = "2 open, on average 7 days open"
  shown (update [start .. [rfis := examples], [on : "filter", part : "due", is : "late"]]) each [r | r id] = ["rfi-004"]
  impact (examples 1) each [c | c text] = ["cost impact", "+2 days"]
  (s : start .. [rfis := examples, others := others-for-tests], [links-to [s others .. (s rfis), examples 1] each [x | x id], linked-from [s others .. (s rfis), "rfi-002"] each [x | x id]]) = [["requirement-201", "action-01"], ["requirement-201", "action-01", "rfi-004"]]
  history-of [log-for-tests, labels] each [h | [h when, h who, h what]] = [["12APR2027 10:05", "Luc Gagnon", ["Ball in court: Contractor → Designer", "Status: Draft → Open", "To: — → Rui Costa"]], ["12APR2027 09:30", "", ["Added"]]]
  (t : update [start .. [rfis := examples, others := others-for-tests, log := log-for-tests, record := "rfi-002", who := "Priya Raman"], [on : "set", id : "rfi-002", part : "days", text : "5"]], [t rfis 1 days, (history-of [t log, labels]) 1 who, (history-of [t log, labels]) 1 what]) = [5, "Priya Raman", ["Schedule impact (days): 2 → 5"]]
  (update [start .. [rfis := examples], [on : "set", id : "rfi-002", part : "days", text : "two"]]) note = "The schedule impact is a whole number of days (0 for none)."
  (update [start .. [rfis := examples], [on : "set", id : "rfi-002", part : "title", text : " "]]) note = "An RFI needs a subject."
  (update [start .. [rfis := examples], [on : "set", id : "rfi-002", part : "cost", is : "No"]]) rfis 1 cost = "No"
  (update [start .. [rfis := examples, others := others-for-tests, link := "decision-09"], [on : "link", id : "rfi-002"]]) note = "There is no other record called decision-09 to link to."
  (update [start .. [rfis := examples, others := others-for-tests, link := " action-01 "], [on : "link", id : "rfi-002"]]) note = "rfi-002 links to action-01 already."
  (update [start .. [rfis := examples, others := others-for-tests, link := "rfi-004"], [on : "link", id : "rfi-002"]]) rfis 1 links = "requirement-201, action-01, rfi-004"
  (update [start .. [rfis := examples], [on : "take-off", id : "rfi-002", link : "requirement-201"]]) rfis 1 links = "action-01"
  changed-fields [examples 1, (examples 1) .. [links := "action-01, risk-02"], labels] = ["Linked to risk-02", "Link to requirement-201 taken off"]
  (draw (start .. [rfis := examples, others := others-for-tests, record := "rfi-002"])) 3 1 text = "rfi-002 Stair risers over 180 mm"
  (update [start .. [rfis := examples, record := "rfi-002"], [on : "back"]]) record = ""
  draw (start .. [rfis := examples]) tag = "column"
  (s : start .. [rfis := examples, answerers := ["Rui Costa", "Aiko Tanaka"]], real : update, a : [update : [st e | if (e on = "show") [st .. [record := e id], real [st, e]]], draw : draw], [(commands [title, a, s, [[]]]) keep [c | c id != ""] count, (record-acts [title, a, s, "rfi-003"]) each [c | c text], (record-acts [title, a, s, "rfi-002"]) each [c | [c text, c needs count, c opens count]], (record-acts [title, a, s, "rfi-008"]) each [c | c text]]) = [0, ["Close"], [["Answer", 1, 1], ["Rui Costa", 0, 2], ["Aiko Tanaka", 0, 2]], ["Rui Costa", "Aiko Tanaka"]]
  (log-rows : (draw (start .. [rfis := examples, view := view-for-tests])) 6, first-row : log-rows 1, [first-row count, first-row class, first-row 1 on, first-row each [part | part get "text"], log-rows 3 each [part | part get "text"], log-rows each [one | one count]]) = [5, "box calm", [on : "show", id : "rfi-004"], ["rfi-004", "Ramp length for 1 in 15 within the pad", "Open", "due 15APR2027, late", "with Aiko Tanaka"], ["rfi-003", "Which guard height governs on the landing", "Answered", "due 16APR2027", "with us"], [5, 5, 5]]
  (s : start .. [rfis := examples, answerers := ["Rui Costa", "Aiko Tanaka"]], [(send-pick [s, examples 1]) count, (send-pick [s, examples 1]) 1 1 text, (p : send-pick [update [s, [on : "open", is : "send"]], examples 1], [p count, p 2 each [b | b text], p 2 each [b | b get "active"], p 2 2 on])]) = [1, "Send to", [2, ["Rui Costa", "Aiko Tanaka"], [true, false], [on : "send", id : "rfi-002", to : "Aiko Tanaka"]]]
  (s : update [start .. [rfis := examples, open := "send"], [on : "send", id : "rfi-008", to : "Rui Costa"]], [s open, (update [s .. [record := "rfi-008", open := "send"], [on : "back"]]) open]) = ["", ""]
  (g : (draw (start .. [rfis := examples, as := "grid"])) 6, [g tag, g what 2, g rows 1 cells 1 s, g rows 1 cells 4 s, g rows 1 cells 8 v, g rows 1 cells 9 v, g rows 1 cells 10 s, g cols 9 lock]) = ["grid", "RFIs", "rfi-004", "15APR2027", 3, 6, "late", true]
  (b : (draw (start .. [rfis := examples, as := "board"])) 6, [b tag, b field, b cols 3 options, b on on]) = ["board", "status", ["Draft", "Open", "Answered", "Closed"], "set"]
  (s : update [start .. [rfis := examples, record := "rfi-004", open := "delete"], [on : "delete", id : "rfi-004"]], [s rfis each [r | r id], s record, s note]) = [["rfi-002", "rfi-003", "rfi-008"], "", "rfi-004 deleted."]
  (drawn : draw (update [start .. [rfis := examples, as := "grid"], [on : "columns", is : ["court", "to"]]]), [drawn 6 cols count, drawn 5 2 1 text, drawn 5 3 file]) = [8, "Columns", "rfis.csv"]
  (m : (draw (start .. [rfis := examples, as := "calendar"])) 6, s : update [start .. [rfis := examples], (m on) .. [id : "rfi-004", part : m part, text : "2027-04-22"]], [m tag, m items each [i | i day], s rfis 3 due, s rfis 3 is-late (s today)]) = ["month", ["2027-04-15", "2027-04-21", "2027-04-30", "2027-04-16"], "2027-04-22", false]
  (s : start .. [rfis := examples, activities := [[id : "activity-stair", name : "Stair, landing and ramp", start : "2027-04-23", pct : 0, wbs : ""]], held-through := [components : [[id : "component-stair", activity : "activity-stair"]], requirements : [[id : "requirement-201", links : "component-stair"]]]], p : rfi-panel [s, examples 1], [p 5 2 text, (rfi-panel [s, examples 2]) 5 tag]) = ["activity-stair Stair, landing and ramp, starts 23APR2027 through requirement-201, component-stair", "nothing"]
  (s : start .. [rfis := examples, activities := [[id : "activity-stair", name : "Stair, landing and ramp", start : "2027-04-23", pct : 0, wbs : ""]], held-through := [components : [[id : "component-stair", activity : "activity-stair"]], requirements : [[id : "requirement-201", links : "component-stair"]]], waits := [day : [p50 : 400, p80 : 700], items : [[id : (examples 1 id), free : "2027-04-22", under-way : false, costing : false, p50 : 0, p80 : 0]]]], p : rfi-panel [s, examples 1], [p 5 count, p 5 3 text, p 5 4 text]) = [4, "What waiting on it costs", "Free until 22APR2027, then $400 to $700 a day."]
  (c : chart (start .. [rfis := examples, view := view-for-tests]), [c 1 count, c 1 1 class, c 1 2 class, c 1 3 class, c 2 1 text]) = [4, "b h8", "b h8", "b h0", "under a week"]
  (chart start) 2 1 text = "Nothing yet"
