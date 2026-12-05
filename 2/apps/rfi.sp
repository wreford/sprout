title : "RFIs"
kind : "app"
about : "The RFIs of the project in view, CORE's own (one store, decision 80): raise one, send it to the person who can answer it, record the answer, close it. Every change is kept in CORE's records, so CORE shows it too. Dates read DDMMMYYYY; one past its date needed and not answered is marked late, as CORE marks it. Each says who has the ball (CORE's ball in court: us, the designer or the owner) and an open one how many days it has been open. The log can be searched, and shown by status and by who has the ball. The project, people and RFIs are CORE's demonstration: made up."
requires : ["save"]

#examples-for-tests : "four of CORE's demonstration RFIs, as CORE keeps them (every field there, empty ones too), for the tests cell; the app reads CORE's own"
examples :
  [id : "rfi-002", project : "riverside-tower-site-offices", title : "Stair risers over 180 mm", question : "As drawn the stair rises 198 mm a step; OBC 3.4.6.8 allows 180. Redesign for 24 risers, or justify?", answer : "", discipline : "Structural", raised : "Luc Gagnon", to : "Rui Costa", on : "2027-04-12", due : "2027-04-21", status : "Open", court : "Designer", cost : "Yes", days : 2, links : ""]
  [id : "rfi-003", project : "riverside-tower-site-offices", title : "Which guard height governs on the landing", question : "Which governs for a two-year temporary structure?", answer : "Design to the stricter: 1070 mm.", discipline : "Structural", raised : "Luc Gagnon", to : "Rui Costa", on : "2027-04-12", due : "2027-04-16", status : "Answered", court : "Contractor", cost : "No", days : 0, links : ""]
  [id : "rfi-004", project : "riverside-tower-site-offices", title : "Ramp length for 1 in 15 within the pad", question : "Switchback ramp, or a platform lift?", answer : "", discipline : "Architectural", raised : "Priya Raman", to : "Aiko Tanaka", on : "2027-04-13", due : "2027-04-15", status : "Open", court : "Designer", cost : "Yes", days : 3, links : ""]
  [id : "rfi-008", project : "riverside-tower", title : "Rebar congestion at the core wall coupling beams", question : "Mechanical couplers acceptable?", answer : "", discipline : "Structural", raised : "Marc Tremblay", to : "", on : "2027-04-16", due : "2027-04-30", status : "Draft", court : "Contractor", cost : "TBD", days : 0, links : ""]
view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"], [id : "riverside-tower", title : "Riverside Tower", portfolio : "capital-projects"]], portfolios : []]

start :
  today : "2027-04-19", who : "", view : [project : "ALL", projects : [], portfolios : []], rfis : [], answerers : [], draft : [title : "", question : "", due : ""], answers : [], note : "", find : "", status : "all", held : "anyone", open : ""

#who-answers : "who an RFI can go to: the people RFIs have gone to, and the contacts at the consultants (CORE's organizations and contacts)"
answerers : [rfis orgs contacts | firms : orgs keep [o | o type = "Consultant"] each [o | o id], ((rfis each [r | r to]) .. (contacts keep [c | firms keep [f | f = (c org)] count > 0] each [c | c name])) keep [n | n != ""] unique]

#first-open : "CORE's RFIs, the project in view, who is using it, and who RFIs can go to"
opened : [s e | rfis : "rfis" records, s .. [today : e today, who : e who, view : e project view-of, rfis : rfis, answerers : answerers [rfis, "orgs" records, "contacts" records]]]

#days-open : "an open RFI's days since it was raised"
days-open : [r today | r on days-to today]
days-said : [n | if (n = 1) ["1 day open", "{n} days open"]]

#ball-in-court : "who has to act next, from CORE's ball in court: us (the contractor) to send or close it, the person it went to (the designer), the owner; nobody once closed"
ball : [r | r court match ["Contractor", "us", "Designer", if (r to = "") ["the designer", r to], "Owner", "the owner", any, ""]]

#search-ignores-case : "the text with its capitals made small, so a search for duct finds Duct"
capitals : (26 times [i | ["ABCDEFGHIJKLMNOPQRSTUVWXYZ" split "" i, "abcdefghijklmnopqrstuvwxyz" split "" i]]) from-pairs
small-letters : [t | t split "" fold ["", [a c | l : capitals get c, a .. (if (l = none) [c, l])]]]

#found-by : "an RFI is found by a search when its id, subject, question, the person it went to or its answer holds the words typed, in that order"
is-found : [r find | find words count = 0 or ((small-letters "{r id} {r title} {r question} {r to} {r answer}" split (small-letters (find words fold ["", [a w | if (a = "") [w, a .. " " .. w]]]))) count > 1)]

#what-is-shown : "the RFIs of the project in view that the search, the status and who has the ball let through"
shown : [s | in-view [s rfis, s view] keep [r | is-found [r, s find] and (s status = "all" or (r status = (s status))) and (s held = "anyone" or (r court = (s held)))]]

#raise-one : "a new RFI from the form, in draft until it's sent: it needs a subject and the date an answer is needed by; its number follows CORE's highest"
raise :
  s |
  d : s draft
  if (d title words count = 0 or (d due = ""))
    s .. [note : "An RFI needs a subject and the date an answer is needed by."]
    (r : [id : "rfi" next-id (s rfis each [x | x id]), project : project-for (s view), title : d title, question : d question, answer : "", raised : s who, to : "", on : s today, due : d due, status : "Draft", court : "Contractor"], "rfis" save r, s .. [rfis : s rfis .. [r], draft : start draft, note : "{r id} raised.", open : ""])

#a-change-is-saved : "an RFI changed by f: kept in CORE's records, and the state holds the new one"
change :
  s id f |
  r : f ((s rfis keep [x | x id = id]) 1)
  "rfis" save r
  s .. [rfis : held [s rfis, r], note : ""]

send-to : [s id to | change [s, id, [r | r .. [to : to, status : "Open", court : "Designer"]]]]
#answer-needs-words : "the answer typed for that RFI (kept in answers by its id until it's given); the ball comes back to us"
give-answer :
  s id |
  text : s answers get id
  if (text = none or (text words count = 0))
    s .. [note : "Write the answer first."]
    (change [s, id, [r | r .. [answer : text, status : "Answered", court : "Contractor"]]]) .. [answers : s answers without id]
close-rfi : [s id | change [s, id, [r | r .. [status : "Closed", court : "—"]]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view : state view .. [project : event is]]
    "draft", state .. [draft : state draft .. ([[event part, event text]] from-pairs)]
    "raise", raise state
    "send", send-to [state, event id, event to]
    "answer-text", state .. [answers : state answers .. ([[event id, event text]] from-pairs)]
    "answer", give-answer [state, event id]
    "close", close-rfi [state, event id]
    "find", state .. [find : event text]
    "status", state .. [status : event is]
    "held", state .. [held : event is]
    "open", state .. [open : event is]
    any, state

#open-first : "open ones first, then in draft, then answered, then closed; each by its date needed"
rank : [r | r status match ["Open", 1, "Draft", 2, "Answered", 3, any, 4]]
in-order : [rfis | rfis sort [a b | rank a < (rank b) or (rank a = (rank b) and (a due < (b due)))]]

#the-form : "a new RFI: its subject, the question, the date an answer is needed by"
new-rfi :
  s |
  box
    label "New RFI"
    text-box [text : s draft title, on : [on : "draft", part : "title"], hint : "Subject"]
    text-box [text : s draft question, on : [on : "draft", part : "question"], hint : "Question"]
    row [label "Needed by", text-box [text : s draft due, on : [on : "draft", part : "due"], hint : "Answer needed by", kind : "date"], button ["Raise", [on : "raise"]]]

#the-filters : "a search box, then a row of statuses and a row of who has the ball; the one in use is lit"
filters :
  s |
  box
    text-box [text : s find, on : [on : "find"], hint : "Search the RFIs"]
    choices ["Status", ["all", "Draft", "Open", "Answered", "Closed"], s status, [on : "status"]]
    choices ["Ball with", ["anyone", "Contractor", "Designer", "Owner"], s held, [on : "held"]]

#one-rfi : "an RFI as a box: its id, subject and state; its question and answer; what can be done next"
rfi-box :
  s r |
  late : is-late [r, s today]
  typed : s answers get (r id)
  box
    row [label "{r id} {r title}", chip (r status), due-chip [r due, late], late-chip late, ball-chip (ball r), if (r status = "Open") [chip (days-said (days-open [r, s today])), nothing]]
    para (r question)
    if (r to = "") [para "Not sent to anyone yet." .. [class : "quiet"], para "To {r to}, raised {r on ddmmmyyyy}{if (r raised = "") ["", " by {r raised}"]}" .. [class : "quiet"]]
    r status match
      "Draft", row ([label "Send to"] .. (s answerers each [c | button [c, [on : "send", id : r id, to : c]]]))
      "Open", column [row ([label "Send to"] .. (s answerers each [c | button [c, [on : "send", id : r id, to : c]] .. [active : r to = c]])), row [text-box [text : if (typed = none) ["", typed], on : [on : "answer-text", id : r id], hint : "Answer"], button ["Answer", [on : "answer", id : r id]]]]
      "Answered", column [para "Answer: {r answer}", row [button ["Close", [on : "close", id : r id]]]]
      any, para "Answer: {r answer}"

draw :
  s |
  mine : in-view [s rfis, s view]
  open : mine keep [r | r status = "Open"]
  late : mine keep [r | is-late [r, s today]]
  column
    counts [title, "{open count} open", late count, s today]
    project-pick (s view)
    if (s note = "") [nothing, para (s note)]
    folds [s open, new-rfi s, filters-set [s, start, ["find", "status", "held"]], filters s]
    (seen : shown s, if (seen count < (mine count)) [para "{seen count} of {mine count} shown" .. [class : "quiet"], nothing])
    column ((in-order (shown s)) each [r | rfi-box [s, r]])

#tests-run-the-update : "each step a check of the update, from a state with CORE's RFIs: raise, send, answer, close, the project in view, and a late one marked"
tests :
  (s : start .. [rfis : examples, view : view-for-tests], [is-late [s rfis 1, s today], is-late [s rfis 2, s today], is-late [s rfis 3, s today]]) = [false, false, true]
  days-open [examples 1, "2027-04-19"] = 7
  examples each [r | ball r] = ["Rui Costa", "us", "Aiko Tanaka", "us"]
  answerers [examples, [[id : "o2", type : "Consultant"], [id : "o5", type : "Supplier"]], [[name : "Aiko Tanaka", org : "o2"], [name : "Victor Silva", org : "o5"], [name : "Ravi Shah", org : "o2"]]] = ["Rui Costa", "Aiko Tanaka", "Ravi Shah"]
  (update [start .. [rfis : examples], [on : "raise"]]) note = "An RFI needs a subject and the date an answer is needed by."
  (s : update [start .. [rfis : examples, view : view-for-tests, who : "Priya Raman", draft : [title : "Stair nosing", question : "Which nosing profile?", due : "2027-04-26"]], [on : "raise"]], [s rfis last id, s rfis last status, s rfis last project, s rfis last raised, s rfis last on]) = ["rfi-009", "Draft", "riverside-tower-site-offices", "Priya Raman", "2027-04-19"]
  (s : update [start .. [rfis : examples], [on : "send", id : "rfi-008", to : "Rui Costa"]], [s rfis 4 to, s rfis 4 status, ball (s rfis 4)]) = ["Rui Costa", "Open", "Rui Costa"]
  (update [start .. [rfis : examples], [on : "answer", id : "rfi-002"]]) note = "Write the answer first."
  (s : update [start .. [rfis : examples, answers : [rfi-002 : "Redesign for 24 risers."]], [on : "answer", id : "rfi-002"]], [s rfis 1 status, s rfis 1 court]) = ["Answered", "Contractor"]
  (s : update [start .. [rfis : examples], [on : "close", id : "rfi-003"]], [s rfis 2 status, ball (s rfis 2)]) = ["Closed", ""]
  in-order examples each [r | r id] = ["rfi-004", "rfi-002", "rfi-008", "rfi-003"]
  small-letters "Duct B2-14" = "duct b2-14"
  is-found [examples 1, "stair  RISERS"]
  is-found [examples 1, "risers stair"] = false
  shown (start .. [rfis : examples, view : view-for-tests]) each [r | r id] = ["rfi-002", "rfi-003", "rfi-004"]
  shown (update [start .. [rfis : examples, view : view-for-tests], [on : "project", is : "riverside-tower"]]) each [r | r id] = ["rfi-008"]
  shown (start .. [rfis : examples, find : "tanaka"]) each [r | r id] = ["rfi-004"]
  shown (update [start .. [rfis : examples], [on : "status", is : "Answered"]]) each [r | r id] = ["rfi-003"]
  shown (update [start .. [rfis : examples], [on : "held", is : "Contractor"]]) each [r | r id] = ["rfi-003", "rfi-008"]
  filters-set [start .. [find : "duct", held : "Designer"], start, ["find", "status", "held"]] = 2
  (update [start, [on : "open", is : "add"]]) open = "add"
  (draw (start .. [rfis : examples, view : view-for-tests])) 1 2 text = "2 open"
  draw (start .. [rfis : examples]) tag = "column"
