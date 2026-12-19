title : "Toolbox talks"

kind : "app"

requires : ["save"]

about : "Toolbox talks of the project in view: a short safety talk before work, with its date, topic and who gives it, and the people who heard it signing. Every talk and signature is saved as a record where it happens, in the one store CORE keeps (decision 80); CORE has no toolbox talk of its own (its safety log keeps observations and incidents), so the kind, toolbox-talks, is 2.0's, written with CORE's field names (title, on, by), and its first two talks are made up. The people are CORE's contacts at the firms on site. Dates read DDMMMYYYY. The project, people and talks are CORE's demonstration: made up."

#samples-are-made-up : "two talks on the project CORE's demonstration opens on, saved as records the first time the app opens"
samples :
  [id : "toolbox-talk-01", project : "riverside-tower-site-offices", on : "2027-04-14", title : "Working at heights: harness checks", by : "Lina Haddad", signed : ["Ben Morrow", "Erin Walsh"]]
  [id : "toolbox-talk-02", project : "riverside-tower-site-offices", on : "2027-04-16", title : "Cold weather and frostbite", by : "Ben Morrow", signed : []]
view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"], [id : "sunfield-fourplex", title : "Sunfield fourplex", portfolio : "capital-projects"]], portfolios : []]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], talks : [], people : [], draft : [on : "", title : "", by : ""], note : "", open : ""

#who-hears-it : "the people to pick from: those on the talks already, then CORE's contacts at its subcontractors and suppliers"
people : [talks orgs contacts | firms : (orgs keep [o | o type = "Subcontractor" or (o type = "Supplier")] each [o | o id]), ((talks fold [[], [a t | a .. [t by] .. (t signed)]]) .. (contacts keep [c | (c org) is-in firms] each [c | c name])) keep [n | n != ""] unique]

#first-open : "the first time, the made-up talks are saved; after that the saved ones are read back; the project in view and the people"
opened : [s e | found : ("toolbox-talks" records-or samples), them : people [found, "orgs" records, "contacts" records], s .. [today := e today, view := (e project view-of), talks := found, people := them]]

#a-talk-needs : "a topic and who gives it; the date is today unless another is given; its number follows the highest"
add-talk :
  s |
  d : s draft
  if (d title words count = 0 or (d by = ""))
    s .. [note := "A talk needs a topic and who gives it."]
    (t : [id : ("toolbox-talk" next-id (s talks each [x | x id])), project : project-for (s view), on : (if (d on = "") [s today, d on]), title : d title, by : d by, signed : []], "toolbox-talks" save t, s .. [talks := s talks .. [t], draft := start draft, note := "{t id} added.", open := ""])

#signing : "a person who heard the talk signs it; pressing their name again takes the signature off"
sign :
  s id who |
  t : (s talks find [x | x id = id])
  n : t .. [signed := (if (who is-in (t signed)) [t signed keep [p | p != who], t signed .. [who]])]
  "toolbox-talks" save n
  s .. [talks := held [s talks, n], note := ""]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", state .. [view := state view .. [project := event is]]
    "draft", state .. [draft := (state draft with [event part, event text])]
    "pick", state .. [draft := (state draft with [event part, event is])]
    "add", add-talk state
    "sign", sign [state, event id, event who]
    "open", state .. [open := event is]
    any, state

#the-form : "a new talk: its topic, who gives it (one of the people) and its date"
new-talk :
  s |
  d : s draft
  box
    label "New talk"
    text-box [text : d title, on : [on : "draft", part : "title"], hint : "Topic"]
    choices ["Given by", s people, d by, [on : "pick", part : "by"]]
    row [label "Date", text-box [text : d on, on : [on : "draft", part : "on"], hint : "Date", kind : "date"], button ["Add talk", [on : "add"]]]

#one-talk : "a talk: its date, topic and who gave it, and each of the people as a button to sign (lit once signed)"
talk-box :
  s t |
  box
    row [label "{t on ddmmmyyyy} {t title}", chip (if (t signed count = 0) ["not signed yet", "{t signed count} of {s people count} signed"])]
    para "Given by {t by}" .. [class : "quiet"]
    row (s people each [p | button [p, [on : "sign", id : t id, who : p]] .. [active : (t signed keep [x | x = p] count > 0)]])

#summary : "the toolbox talks of the project in view, for the project's home: how many"
summary : [s | [[in-view [s talks, s view] count, "talks"]]]

draw :
  s |
  mine : in-view [s talks, s view]
  column
    row [heading title, if (mine count = 0) [nothing, chip "{mine count} talks"], today-label (s today)]
    project-pick (s view)
    if (s note = "") [nothing, para (s note)]
    row [button ["Add a talk", [on : "open", is : (if (s open = "add") ["", "add"])]] .. [active : (s open = "add")]]
    if (s open = "add") [new-talk s, nothing]
    column ((mine sort-by [t | t on] reversed) each [t | talk-box [s, t]])

#tests-run-the-update : "each step a check of the update, from a state with the made-up talks: the people, one added, one refused, signing on and off, the project in view"
tests :
  people [samples, [[id : "o6", type : "Supplier"], [id : "o2", type : "Consultant"]], [[name : "Erin Walsh", org : "o6"], [name : "Aiko Tanaka", org : "o2"], [name : "Paul Okafor", org : "o6"]]] = ["Lina Haddad", "Ben Morrow", "Erin Walsh", "Paul Okafor"]
  (update [start .. [talks := samples], [on : "add"]]) note = "A talk needs a topic and who gives it."
  (s : update [start .. [talks := samples, view := view-for-tests, draft := [on : "", title : "Ladders", by : "Lina Haddad"]], [on : "add"]], [s talks last id, s talks last on, s talks last signed, s talks last project]) = ["toolbox-talk-03", "2027-04-19", [], "riverside-tower-site-offices"]
  (update [start, [on : "pick", part : "by", is : "Erin Walsh"]]) draft by = "Erin Walsh"
  (update [start .. [talks := samples], [on : "sign", id : "toolbox-talk-02", who : "Erin Walsh"]]) talks 2 signed = ["Erin Walsh"]
  (update [start .. [talks := samples], [on : "sign", id : "toolbox-talk-01", who : "Ben Morrow"]]) talks 1 signed = ["Erin Walsh"]
  (draw (start .. [talks := samples])) 1 2 text = "2 talks"
  (draw (update [start .. [talks := samples, view := view-for-tests], [on : "project", is : "sunfield-fourplex"]])) 1 2 tag = "nothing"
