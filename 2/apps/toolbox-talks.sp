title : "Toolbox talks"

kind : "app"

requires : ["save"]

about : "Toolbox talks on one site: a short safety talk before work, with its date, topic and who gives it, and the people who heard it signing. Every talk and signature is saved as a record where it happens. Dates read DDMMMYYYY. The project and its people are made up."

#samples-are-made-up : "two talks of the made-up project, saved as records the first time the app opens"
samples :
  [kind : "talk", id : "talk-001", date : "2026-12-01", topic : "Working at heights: harness checks", presenter : "Dana Okafor", signed : ["Luc Tremblay", "Theo Lindqvist"]]
  [kind : "talk", id : "talk-002", date : "2026-12-04", topic : "Cold weather and frostbite", presenter : "Luc Tremblay", signed : []]

start :
  today : "2026-12-05", talks : [], draft : [date : "", topic : "", presenter : ""], note : "", open : ""

#first-open : "the first time, the made-up talks are saved; after that the saved ones are read back"
opened : [s today | s .. [today : today, talks : "talk" records-or samples]]

#a-talk-needs : "a topic and who gives it; the date is today unless another is given"
add-talk :
  s |
  d : s draft
  if (d topic words count = 0 or (d presenter = ""))
    s .. [note : "A talk needs a topic and who gives it."]
    (t : [kind : "talk", id : "talk" numbered (s talks count + 1), date : if (d date = "") [s today, d date], topic : d topic, presenter : d presenter, signed : []], t save, s .. [talks : s talks .. [t], draft : start draft, note : "{t id} added.", open : ""])

#signing : "a person who heard the talk signs it; pressing their name again takes the signature off"
sign :
  s id who |
  t : (s talks keep [x | x id = id]) 1
  n : t .. [signed : if (t signed keep [p | p = who] count > 0) [t signed keep [p | p != who], t signed .. [who]]]
  n save
  s .. [talks : held [s talks, n], note : ""]

update :
  state event |
  event on match
    "begin", opened [state, event today]
    "draft", state .. [draft : state draft .. ([[event part, event text]] from-pairs)]
    "pick", state .. [draft : state draft .. ([[event part, event is]] from-pairs)]
    "add", add-talk state
    "sign", sign [state, event id, event who]
    "open", state .. [open : event is]
    any, state

#the-form : "a new talk: its topic, who gives it (a made-up person) and its date"
new-talk :
  s |
  d : s draft
  box
    label "New talk"
    text-box [text : d topic, on : [on : "draft", part : "topic"], hint : "Topic"]
    choices ["Given by", made-up people each [p | p name], d presenter, [on : "pick", part : "presenter"]]
    row [label "Date", text-box [text : d date, on : [on : "draft", part : "date"], hint : "Date", kind : "date"], button ["Add talk", [on : "add"]]]

#one-talk : "a talk: its date, topic and who gave it, and everyone on the made-up project as a button to sign (lit once signed)"
talk-box :
  s t |
  box
    row [label "{t date ddmmmyyyy} {t topic}", chip "{t signed count} signed"]
    para "Given by {t presenter}" .. [class : "quiet"]
    row (made-up people each [p | button [p name, [on : "sign", id : t id, who : p name]] .. [active : t signed keep [x | x = (p name)] count > 0]])

draw :
  s |
  column
    row [heading title, chip "{s talks count} talks", chip "today {s today ddmmmyyyy}"]
    if (s note = "") [nothing, para (s note)]
    row [button ["Add a talk", [on : "open", is : if (s open = "add") ["", "add"]]] .. [active : s open = "add"]]
    if (s open = "add") [new-talk s, nothing]
    column ((s talks sort [a b | a date > (b date)]) each [t | talk-box [s, t]])

#tests-run-the-update : "each step a check of the update, from a state with the made-up talks: one added, one refused, signing on and off"
tests :
  (update [start .. [talks : samples], [on : "add"]]) note = "A talk needs a topic and who gives it."
  (s : update [start .. [talks : samples, draft : [date : "", topic : "Ladders", presenter : "Dana Okafor"]], [on : "add"]], [s talks last id, s talks last date, s talks last signed] = ["talk-003", "2026-12-05", []])
  (update [start, [on : "pick", part : "presenter", is : "Ada Fenwick"]]) draft presenter = "Ada Fenwick"
  (update [start .. [talks : samples], [on : "sign", id : "talk-002", who : "Ada Fenwick"]]) talks 2 signed = ["Ada Fenwick"]
  (update [start .. [talks : samples], [on : "sign", id : "talk-001", who : "Luc Tremblay"]]) talks 1 signed = ["Theo Lindqvist"]
  (draw (start .. [talks : samples])) 1 2 text = "2 talks"
