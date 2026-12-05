title : "RFIs"
kind : "app"
about : "The RFIs of one site: raise one, send it to the consultant who can answer it, record the answer, close it. Every change is saved as a record where it happens. Dates read DDMMMYYYY; an open RFI past its due date is marked late. Each says who has to act next (the ball in court) and an open one how many days it has been open. The log can be searched, and shown by status and by who holds it. The project, the consultants and the RFIs are made up."
requires : ["save"]

consultants : ["Lakeshore Architects", "Brant Structural", "Kestrel Mechanical", "Ridgeway Electrical"]

#samples-are-made-up : "the first RFIs of a made-up project, saved as records the first time the app opens"
samples :
  [kind : "rfi", id : "rfi-001", subject : "Footing depth at grid C4", question : "The geotechnical report puts bearing at 1.8 m; drawing S-101 shows 1.2 m. Which governs?", to : "Brant Structural", raised : "2026-11-16", due : "2026-11-23", status : "answered", answer : "Use 1.8 m to the geotechnical report; S-101 to be revised."]
  [kind : "rfi", id : "rfi-002", subject : "Door 114 hardware", question : "Hardware set 7 calls for a closer on a pocket door. Please confirm the set for door 114.", to : "Lakeshore Architects", raised : "2026-11-20", due : "2026-11-30", status : "open", answer : ""]
  [kind : "rfi", id : "rfi-003", subject : "Duct clash at level 2 corridor", question : "The 600 x 400 supply duct meets beam B2-14. Can the duct drop 150 mm below the ceiling line?", to : "Kestrel Mechanical", raised : "2026-12-01", due : "2026-12-15", status : "open", answer : ""]
  [kind : "rfi", id : "rfi-004", subject : "Panel LP-2 location", question : "The room for LP-2 shrank in the last revision. Can the panel move to the corridor wall?", to : "", raised : "2026-12-03", due : "2027-01-08", status : "open", answer : ""]

start :
  today : "2026-12-05", rfis : [], draft : [subject : "", question : "", due : ""], answers : [], note : "", find : "", status : "all", held : "anyone"

#dates-read-ddmmmyyyy : "a date is kept as 2026-12-05 (so it sorts as text) and shown as 05DEC2026"
shown-date :
  iso |
  p : iso split "-"
  if (p count < 3) [iso, (m : p 2 match ["01", "JAN", "02", "FEB", "03", "MAR", "04", "APR", "05", "MAY", "06", "JUN", "07", "JUL", "08", "AUG", "09", "SEP", "10", "OCT", "11", "NOV", "12", "DEC", any, "?"], "{p 3}{m}{p 1}")]

#late-rule : "late: still open, and its due date has passed"
is-late : [r today | r status = "open" and (r due < today)]

#days-are-counted : "a date's day number (days since a fixed day long ago), so two dates can be taken one from the other; the year is counted from March, so a leap day falls at a year's end"
day-number :
  iso |
  p : iso split "-" each [t | t split "" fold [0, [n d | n * 10 + (d match ["0", 0, "1", 1, "2", 2, "3", 3, "4", 4, "5", 5, "6", 6, "7", 7, "8", 8, "9", 9])]]]
  y : p 1 - (if (p 2 <= 2) [1, 0])
  y * 365 + (y / 4 floor) - (y / 100 floor) + (y / 400 floor) + ((153 * (p 2 + (if (p 2 > 2) [-3, 9])) + 2) / 5 floor) + (p 3) - 1

#days-open : "an open RFI's days since it was raised"
days-open : [r today | day-number today - (day-number (r raised))]

days-said : [n | if (n = 1) ["1 day open", "{n} days open"]]

#ball-in-court : "who has to act next: us to send it or close it, the consultant to answer it; nobody once it's closed"
ball : [r | r status match ["open", if (r to = "") ["us", r to], "answered", "us", any, ""]]

#search-ignores-case : "the text with its capitals made small, so a search for duct finds Duct"
capitals : (26 times [i | ["ABCDEFGHIJKLMNOPQRSTUVWXYZ" split "" i, "abcdefghijklmnopqrstuvwxyz" split "" i]]) from-pairs
small-letters : [t | t split "" fold ["", [a c | l : capitals get c, a .. (if (l = none) [c, l])]]]

#found-by : "an RFI is found by a search when its id, subject, question, consultant or answer holds the words typed, in that order"
is-found : [r find | find words count = 0 or ((small-letters "{r id} {r subject} {r question} {r to} {r answer}" split (small-letters (find words fold ["", [a w | if (a = "") [w, a .. " " .. w]]]))) count > 1)]

#what-is-shown : "the RFIs the search, the status and who holds it let through"
shown : [s | s rfis keep [r | is-found [r, s find] and (s status = "all" or (r status = (s status))) and (s held = "anyone" or (ball r = (s held)))]]

#ids-run-on : "rfi-001, rfi-002, …: one more than there are"
next-id : [rfis | n : rfis count + 1, "rfi-" .. (if (n < 10) ["00", if (n < 100) ["0", ""]]) .. n]

#first-open : "the first time, the made-up RFIs are saved; after that the saved records are read back"
opened :
  s today |
  kept : "rfi" records
  s .. [today : today, rfis : if (kept count = 0) [samples each [r | r save, r], kept]]

#raise-one : "a new RFI from the form: it needs a subject and a due date"
raise :
  s |
  d : s draft
  if (d subject words count = 0 or (d due = ""))
    s .. [note : "An RFI needs a subject and a due date."]
    (r : [kind : "rfi", id : next-id (s rfis), subject : d subject, question : d question, to : "", raised : s today, due : d due, status : "open", answer : ""], r save, s .. [rfis : s rfis .. [r], draft : start draft, note : "{r id} raised."])

#a-change-is-saved : "an RFI changed by f: saved where it happens, and the state holds the new one"
change :
  s id f |
  r : f ((s rfis keep [x | x id = id]) 1)
  r save
  s .. [rfis : s rfis each [x | if (x id = id) [r, x]], note : ""]

send-to : [s id to | change [s, id, [r | r .. [to : to]]]]
#answer-needs-words : "the answer typed for that RFI (kept in answers by its id until it's given)"
give-answer :
  s id |
  text : s answers get id
  if (text = none or (text words count = 0))
    s .. [note : "Write the answer first."]
    (change [s, id, [r | r .. [answer : text, status : "answered"]]]) .. [answers : s answers without id]
close-rfi : [s id | change [s, id, [r | r .. [status : "closed"]]]]

update :
  state event |
  event on match
    "begin", opened [state, event today]
    "draft", state .. [draft : state draft .. ([[event part, event text]] from-pairs)]
    "raise", raise state
    "send", send-to [state, event id, event to]
    "answer-text", state .. [answers : state answers .. ([[event id, event text]] from-pairs)]
    "answer", give-answer [state, event id]
    "close", close-rfi [state, event id]
    "find", state .. [find : event text]
    "status", state .. [status : event is]
    "held", state .. [held : event is]
    any, state

#open-first : "open ones first, then answered, then closed; each by its due date"
rank : [r | r status match ["open", 1, "answered", 2, any, 3]]
in-order : [rfis | rfis sort [a b | rank a < (rank b) or (rank a = (rank b) and (a due < (b due)))]]

#the-form : "a new RFI: its subject, the question, a due date"
new-rfi :
  s |
  box
    label "New RFI"
    text-box [text : s draft subject, on : [on : "draft", part : "subject"], hint : "Subject"]
    text-box [text : s draft question, on : [on : "draft", part : "question"], hint : "Question"]
    row [label "Due", text-box [text : s draft due, on : [on : "draft", part : "due"], hint : "Due date", kind : "date"], button ["Raise", [on : "raise"]]]

#the-filters : "a search box, then a row of statuses and a row of who holds it; the one in use is lit"
filters :
  s |
  box
    text-box [text : s find, on : [on : "find"], hint : "Search the RFIs"]
    row ([label "Status"] .. (["all", "open", "answered", "closed"] each [x | button [x, [on : "status", is : x]] .. [active : s status = x]]))
    row ([label "With"] .. (["anyone", "us"] .. consultants each [x | button [x, [on : "held", is : x]] .. [active : s held = x]]))

#one-rfi : "an RFI as a box: its id, subject and state; its question and answer; what can be done next"
rfi-box :
  s r |
  late : is-late [r, s today]
  typed : s answers get (r id)
  box
    row [label "{r id} {r subject}", chip (r status), chip "due {shown-date (r due)}" .. [class : if (late) ["late", ""]], if (late) [chip "late" .. [class : "late"], nothing], if (ball r = "") [nothing, chip "with {ball r}"], if (r status = "open") [chip (days-said (days-open [r, s today])), nothing]]
    para (r question)
    if (r to = "") [para "Not sent to anyone yet." .. [class : "quiet"], para "To {r to}, raised {shown-date (r raised)}" .. [class : "quiet"]]
    r status match
      "open", column [row ([label "Send to"] .. (consultants each [c | button [c, [on : "send", id : r id, to : c]] .. [active : r to = c]])), row [text-box [text : if (typed = none) ["", typed], on : [on : "answer-text", id : r id], hint : "Answer"], button ["Answer", [on : "answer", id : r id]]]]
      "answered", column [para "Answer: {r answer}", row [button ["Close", [on : "close", id : r id]]]]
      any, para "Answer: {r answer}"

draw :
  s |
  open : s rfis keep [r | r status = "open"]
  late : s rfis keep [r | is-late [r, s today]]
  column
    row [heading title, chip "{open count} open", chip "{late count} late" .. [class : if (late count > 0) ["late", ""]], chip "today {shown-date (s today)}"]
    if (s note = "") [nothing, para (s note)]
    new-rfi s
    filters s
    (seen : shown s, if (seen count < (s rfis count)) [para "{seen count} of {s rfis count} shown" .. [class : "quiet"], nothing])
    column ((in-order (shown s)) each [r | rfi-box [s, r]])

#tests-run-the-update : "each step a check of the update, from a state with the made-up RFIs: create, send, answer, close, and a late one marked"
tests :
  shown-date "2026-12-05" = "05DEC2026"
  is-late [samples 2, "2026-12-05"]
  is-late [samples 3, "2026-12-05"] = false
  is-late [samples 1, "2026-12-05"] = false
  days-open [samples 2, "2026-12-05"] = 15
  day-number "2027-01-08" - (day-number "2026-12-03") = 36
  day-number "2028-03-01" - (day-number "2028-02-28") = 2
  samples each [r | ball r] = ["us", "Lakeshore Architects", "Kestrel Mechanical", "us"]
  ball ((update [start .. [rfis : samples], [on : "close", id : "rfi-001"]]) rfis 1) = ""
  next-id samples = "rfi-005"
  (update [start .. [rfis : samples], [on : "raise"]]) note = "An RFI needs a subject and a due date."
  (update [start .. [rfis : samples, draft : [subject : "Stair 2 nosing", question : "Which nosing profile?", due : "2026-12-12"]], [on : "raise"]]) rfis last id = "rfi-005"
  (update [start .. [rfis : samples], [on : "send", id : "rfi-004", to : "Ridgeway Electrical"]]) rfis 4 to = "Ridgeway Electrical"
  (update [start .. [rfis : samples], [on : "answer", id : "rfi-002"]]) note = "Write the answer first."
  (update [start .. [rfis : samples, answers : [rfi-002 : "Set 9."]], [on : "answer", id : "rfi-002"]]) rfis 2 status = "answered"
  (update [start .. [rfis : samples], [on : "close", id : "rfi-001"]]) rfis 1 status = "closed"
  in-order samples each [r | r id] = ["rfi-002", "rfi-003", "rfi-004", "rfi-001"]
  small-letters "Duct B2-14" = "duct b2-14"
  is-found [samples 3, "duct  CLASH"]
  is-found [samples 3, "duct beam"] = false
  shown (start .. [rfis : samples, find : "kestrel"]) each [r | r id] = ["rfi-003"]
  shown (update [start .. [rfis : samples], [on : "status", is : "answered"]]) each [r | r id] = ["rfi-001"]
  shown (update [start .. [rfis : samples], [on : "held", is : "us"]]) each [r | r id] = ["rfi-001", "rfi-004"]
  shown (start .. [rfis : samples, status : "open", held : "us"]) each [r | r id] = ["rfi-004"]
  draw (start .. [rfis : samples]) tag = "column"
