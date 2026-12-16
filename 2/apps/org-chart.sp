title : "Org chart"
kind : "app"
about : "The org chart (decision 103): a position is its own record (a title on a project, or the company's; the position it reports to; who holds it, a contact, and since when), so the chart is a tree for the company and one for each project, with a vacancy shown plainly. Tap a position for its holder, who it reports to, who reports to it and who has held it. A holder assigned, a position vacated, added or moved under another is kept through the loop with who did it; who held it before stays in the change log, never overwritten. A move that would make the chain loop is refused. Find a person or a title. Structure and who holds what, never how anyone is doing. Who may approve follows the chart (ring 3's approvers; Time asks it). The positions and people are the demonstration's: made up."
requires : ["save"]

#examples-for-tests : "a small chart as the store keeps it (every field there, empty ones too), its people and a delegation, for the tests cell; the app reads the store's own"
examples :
  [id : "position-general-manager", project : "", title : "General manager", reports-to : "", held-by : "contact-helen-brooks", held-from : "2025-01-06", held-to : ""]
  [id : "position-director-project-offices", project : "", title : "Director, project office construction", reports-to : "position-general-manager", held-by : "", held-from : "", held-to : ""]
  [id : "position-project-manager-site-offices", project : "riverside-tower-site-offices", title : "Project manager", reports-to : "position-director-project-offices", held-by : "contact-marc-tremblay", held-from : "2027-03-01", held-to : ""]
  [id : "position-superintendent-site-offices", project : "riverside-tower-site-offices", title : "Site superintendent", reports-to : "position-project-manager-site-offices", held-by : "contact-sam-okoro", held-from : "2027-01-04", held-to : ""]
people-for-tests : [[id : "contact-helen-brooks", name : "Helen Brooks", role : "General manager"], [id : "contact-marc-tremblay", name : "Marc Tremblay", role : "Project manager"], [id : "contact-sam-okoro", name : "Sam Okoro", role : "Site superintendent"], [id : "contact-jen-walsh", name : "Jen Walsh", role : "Field engineer"]]
grants-for-tests : [[id : "grant-01", from : "position-general-manager", to : "contact-jen-walsh", what : "time approval", project : "", starts : "2027-04-12", ends : "2027-04-30"]]
view-for-tests : [project : "ALL", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"]], portfolios : []]

start :
  today : "2027-04-19", who : "", view : [project : "ALL", projects : [], portfolios : []], positions : [], people : [], grants : [], find : "", record : "", log : [], note : "", shut : [], open : "", draft : [title : "", project : "", boss : ""], hold : [who : "", from : ""]

#first-open : "the store's positions, people (CORE's contacts) and delegations, and the project in view"
opened : [s e | found : "positions" records, them : "contacts" records, given : "grants" records, s .. [today := e today, who := e who, view := (e project view-of), positions := found, people := them, grants := given, hold := [who : "", from : e today]]]

#a-field : "a record's field as kept, empty when it has none"
fld : [r f | r get f else ""]
person : [s id | s people find [x | x id = id]]
#who-it-is : "a contact's name (the id itself when no contact has it; nothing for none)"
name-of : [s id | if (id = "") ["", (x : person [s, id], if (x = none) [id, x name])]]
project-name : [s id | if (id = "") ["The company", (x : (s view projects find [y | y id = id]), if (x = none) [id, x title])]]
#a-position-said : "a position by its title, with its project when it has one"
title-of : [s id | x : (s positions find [y | y id = id]), if (x = none) [id, "{x title}{if (fld [x, "project"] = "") ["", ", {project-name [s, fld [x, "project"]]}"]}"]]

#in-view : "the positions of the project in view (the company's own with them)"
mine : [s | in-view [s positions, s view]]
#the-charts : "one chart for the company (no project), then one for each project that has positions, in CORE's order"
groups : [s | ps : (mine s each [p | fld [p, "project"]] unique), known : (s view projects each [p | p id]), ([""] keep [x | x is-in (ps)]) .. (known keep [i | i is-in (ps)]) .. (ps keep [i | i != "" and (i is-in (known) = false)])]
#the-tree : "in one chart: the positions that report to one, and its tops (those that report to nobody, or to a position of another chart)"
kids-of : [g id | g keep [p | fld [p, "reports-to"] = id]]
roots-of : [g | g keep [p | g find [m | m id = (fld [p, "reports-to"])] = none]]

#found : "the positions whose title, holder, project or id has the words typed (any case)"
found : [s | w : (s find small), mine s keep [p | [p title, name-of [s, fld [p, "held-by"]], project-name [s, fld [p, "project"]], p id] has-any [t | t small includes w]]]
#people-without : "the people found who hold no position"
idle : [s | w : (s find small), s people keep [x | x name small includes w and (s positions find [p | fld [p, "held-by"] = (x id)] = none)]]

#who-held-it : "a position's holders from its versions in the change log (oldest first), newest first: each [who, from, to, by (who recorded it)]; a holder's time ends the day the next one starts, or the day it was vacated"
ended : [s v | l : fld [v, "logged"], f : fld [v, "held-from"], if (f != "") [f, if (l = "") [s today, l split " " 1]]]
stints :
  s log |
  log fold [[], [a v |
    h : fld [v, "held-by"]
    prev : (if (a count = 0) [[who : "", to : ""], a last])
    rest : (a take (a count - 1))
    done : (if (a count = 0 or (prev who = "")) [a, rest .. [prev .. [to := ended [s, v]]]])
    if (a count > 0 and (prev who = h)) [if (h = "") [a, rest .. [prev .. [from := fld [v, "held-from"], to := fld [v, "held-to"]]]], done .. [[who : h, from : fld [v, "held-from"], to : fld [v, "held-to"], by : fld [v, "logged-by"]]]]]] keep [x | x who != ""] reversed

#kept-through-the-loop : "a position kept in the store's records (logged with who did it), and the state holding the new one and its history"
keep-it : [s r msg | "positions" save r, s .. [positions := held [s positions, r], log := ("positions" history keep [h | h id = (r id)]) .. [r .. [logged : "", logged-by : s who]], note := msg]]

#a-change-is-saved : "a position's title, who it reports to, or the day its holder leaves, changed in place: a title can't be emptied, and a move that would make the chain loop is refused"
set-field :
  s id part v |
  p : (s positions find [x | x id = id])
  if (part = "title" and (v words count = 0))
    (s note := "A position needs a title.")
    (if (part = "reports-to" and (v != "") and (would-loop [s positions, id, v]))
      (s note := "{p title} can't report to {title-of [s, v]}: that position reports up to it, so the chain would loop.")
      (keep-it [s, p with [part, v], ""]))

#a-holder-assigned : "who holds the position from a date: a new version of the record, so who held it before stays in the log"
assign :
  s |
  p : (s positions find [x | x id = (s record)])
  c : (s hold who)
  d : (s hold from)
  if (c = "" or (d = ""))
    (s note := "Pick who holds it and the day they start.")
    (if (c = (fld [p, "held-by"]))
      (s note := "{name-of [s, c]} holds it already.")
      (keep-it [s, p .. [held-by := c, held-from := d, held-to := ""], "{name-of [s, c]} holds {p title} from {d ddmmmyyyy}."]))
vacate : [s | p : (s positions find [x | x id = (s record)]), keep-it [s, p .. [held-by := "", held-from := "", held-to := ""], "{p title} is vacant."]]

#a-position-added : "a new position, vacant: its id from its title and project, lowercase words"
word-id : [t | t small split "" each [ch | if (ch is-in ("abcdefghijklmnopqrstuvwxyz0123456789" split "")) [ch, " "]] join "" words join "-"]
add-position :
  s |
  d : s draft
  if (word-id (d title) = "")
    (s note := "A position needs a title.")
    (stem : "position-{word-id (d title)}{if (d project = "") ["", "-{d project}"]}", taken : (s positions each [x | x id]), new-id : (if (stem is-in (taken)) ["{stem}-{taken count + 1}", stem]), r : [id : new-id, project : d project, title : d title, reports-to : d boss, held-by : "", held-from : "", held-to : ""], keep-it [s .. [draft := start draft, open := "", record := new-id, hold := [who : "", from : s today]], r, "{d title} added, vacant."])

fold-it : [s id | if (id is-in (s shut)) [s .. [shut := (s shut keep [x | x != id])], s .. [shut := s shut .. [id]]]]
show : [s id | s .. [record := id, log := ("positions" history keep [h | h id = id]), note := "", hold := [who : "", from : s today]]]
#where-a-new-one-goes : "the project a new position starts on: the one in view, or the company with everything or a portfolio in view"
here : [s | pp : (s view project), if (s view projects find [x | x id = pp] = none) ["", pp]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", (state view project := event is)
    "find", (state find := event text)
    "fold", fold-it [state, event id]
    "show", show [state, event id]
    "back", state .. [record := "", log := [], note := ""]
    "set", set-field [state, event id, event part, said event]
    "who", (state hold who := event is)
    "from", (state hold from := event text)
    "assign", assign state
    "vacate", vacate state
    "open", state .. [open := event is, note := "", draft := (start draft with ["project", here state])]
    "draft", (state draft := (state draft with [event part, said event]))
    "add", add-position state
    any, state

#who-holds-it : "a position's holder, or plainly that it's vacant"
holder : [s p | h : fld [p, "held-by"], if (h = "") [chip "Vacant" .. [class : "vacant"], label (name-of [s, h])]]
#one-line : "a position in its chart: open or fold what reports to it, its title (opens it), who holds it and since when; a top that reports to a position of another chart says so"
line :
  s g p depth |
  k : kids-of [g, p id]
  out : fld [p, "reports-to"]
  since : fld [p, "held-from"]
  row [if (k count = 0) [label "" .. [class : "tw"], button [if (p id is-in (s shut)) ["▸", "▾"], [on : "fold", id : p id]] .. [class : "tw", hint : (if (p id is-in (s shut)) ["Open", "Fold"])]], button [p title, [on : "show", id : p id]] .. [class : "name"], holder [s, p], if (since = "") [nothing, label "since {since ddmmmyyyy}" .. [class : "quiet"]], if (depth > 0 or (out = "")) [nothing, label "reports to {title-of [s, out]}" .. [class : "quiet"]]] .. [class : "tree org d{if (depth > 6) [6, depth]}"]
rows : [s g p depth | [line [s, g, p, depth]] .. (if (p id is-in (s shut)) [[], kids-of [g, p id] fold [[], [x c | x .. (rows [s, g, c, depth + 1])]]])]
#one-chart : "the company's chart, or a project's: its name, how many positions and how many vacant, then the tree"
chart :
  s proj |
  g : (mine s keep [p | fld [p, "project"] = proj])
  vac : (g keep [p | fld [p, "held-by"] = ""] count)
  column ([row [label (project-name [s, proj]), label "{g count} position{if (g count = 1) ["", "s"]}{if (vac = 0) ["", ", {vac} vacant"]}" .. [class : "quiet"]] .. [class : "org-head"]] .. (roots-of g fold [[], [x p | x .. (rows [s, g, p, 0])]])) .. [class : "org-chart"]

#a-position-named : "another position on a line: its title (opens it), its holder and its chart"
pos-line : [s id | x : (s positions find [y | y id = id]), if (x = none) [label id, row [button [x title, [on : "show", id : id]] .. [class : "name"], holder [s, x], label (project-name [s, fld [x, "project"]]) .. [class : "quiet"]] .. [class : "tree org"]]]
#approval-follows-the-chart : "who approves for a position's holder (ring 3's supervisor-of and delegates-of): the holder of the first held position above it, and anyone that position has delegated time approval to, in date"
approval-said : [s p | over : supervisor-of [s positions, p id], if (over = none) ["Nobody above it holds a position, so nobody approves for it by the chart.", (d : delegates-of [s grants, over id, "time approval", fld [p, "project"], s today], "{name-of [s, fld [over, "held-by"]]}, {over title}{if (d count = 0) ["", "; by delegation while in date, {d each [x | name-of [s, x]] join ", "}"]}.")]]
labels : [title : "Title", project : "Project", reports-to : "Reports to", held-by : "Holder", held-from : "From", held-to : "Until"]

#one-position : "a position: its holder, who it reports to, who reports to it, who approves for it; its title, place and holder changed in place; who has held it, and its history with who made each change"
one :
  s p |
  ps : s positions
  h : fld [p, "held-by"]
  boss : fld [p, "reports-to"]
  under : (ps keep [x | fld [x, "reports-to"] = (p id)])
  was : stints [s, s log]
  column
    row [button ["Back", [on : "back"]]]
    heading (p title)
    para (project-name [s, fld [p, "project"]]) .. [class : "quiet"]
    if (s note = "") [nothing, para (s note)]
    box
      label "Held by"
      if (h = "") [row [holder [s, p]], row [label (name-of [s, h]), (x : person [s, h], label (if (x = none) ["", fld [x, "role"]]) .. [class : "quiet"]), label "since {fld [p, "held-from"] ddmmmyyyy}{if (fld [p, "held-to"] = "") ["", " until {fld [p, "held-to"] ddmmmyyyy}"]}" .. [class : "quiet"]]]
      label "Reports to"
      if (boss = "") [para "Nobody: the top of its chart." .. [class : "quiet"], pos-line [s, boss]]
      label "Reports to it"
      if (under count = 0) [para "Nobody." .. [class : "quiet"], column (under each [x | pos-line [s, x id]])]
      label "Approves for it"
      para (approval-said [s, p]) .. [class : "quiet"]
    box
      label "Change"
      field-edit ["Title", p title, [on : "set", id : p id, part : "title"], ""]
      pick ["Reports to", [["", "Nobody (the top)"]] .. (ps keep [x | x id != (p id)] each [x | [x id, title-of [s, x id]]]), boss, [on : "set", id : p id, part : "reports-to"]]
      pick ["Holder", [["", "Pick a person"]] .. (s people sort-by [x | x name] each [x | [x id, "{x name}{if (fld [x, "role"] = "") ["", ", {fld [x, "role"]}"]}"]]), s hold who, [on : "who"]]
      row [label "From", text-box [text : (s hold from), on : [on : "from"], hint : "From", kind : "date"], button [if (h = "") ["Assign", "Assign a new holder"], [on : "assign"]]]
      if (h = "") [nothing, row [field-edit ["Until", fld [p, "held-to"], [on : "set", id : p id, part : "held-to"], "date"], button ["Vacate", [on : "vacate"]]]]
    label "Holders"
    if (was count = 0) [para "Nobody has held it yet." .. [class : "quiet"], column (was each [w | para "{name-of [s, w who]}: {w from ddmmmyyyy} to {if (w to = "") ["now", w to ddmmmyyyy]}{if (w by = "") ["", ", recorded by {w by}"]}" .. [class : "quiet"]])]
    history-view (history-of [s log, labels])

#the-form : "a new position: its title, its project (or the company) and who it reports to; it starts vacant"
new-position :
  s |
  d : s draft
  box
    label "New position"
    text-box [text : d title, on : [on : "draft", part : "title"], hint : "Title"]
    pick ["Project", [["", "The company"]] .. (s view projects each [p | [p id, p title]]), d project, [on : "draft", part : "project"]]
    pick ["Reports to", [["", "Nobody (the top)"]] .. (s positions each [x | [x id, title-of [s, x id]]]), d boss, [on : "draft", part : "boss"]]
    row [button ["Add", [on : "add"]]]

#summary : "the chart of the project in view in two figures, for the project's home: positions, vacant ones"
summary : [s | m : mine s, [[m count, "positions"], [m keep [p | fld [p, "held-by"] = ""] count, "vacant"]]]

whole :
  s |
  m : mine s
  vac : (m keep [p | fld [p, "held-by"] = ""] count)
  column
    row [heading title, chip "{m count} positions", if (vac = 0) [nothing, chip "{vac} vacant" .. [class : "vacant"]], today-label (s today)]
    para "Who holds what and who reports to whom, for the company and each project. Tap a position to open it." .. [class : "quiet"]
    if (s note = "") [nothing, para (s note)]
    row [text-box [text : s find, on : [on : "find"], hint : "Find a person or a title", live : true], button ["Add a position", [on : "open", is : (if (s open = "add") ["", "add"])]] .. [active : (s open = "add")]]
    if (s open = "add") [new-position s, nothing]
    if (s find = "") [column (groups s each [g | chart [s, g]]), (f : found s, column ([para "{f count} found" .. [class : "quiet"]] .. (f each [p | pos-line [s, p id]]) .. (idle s each [x | para "{x name} holds no position." .. [class : "quiet"]])))]

draw : [s | p : (s positions find [x | x id = (s record)]), if (s record = "" or (p = none)) [whole s, one [s, p]]]

#tests-run-the-update : "the charts and their tops, a vacancy, find, a holder assigned and a position vacated (the holders worked out from the log), a position added, a move, and a loop refused"
tests :
  s0 : start .. [positions := examples, people := people-for-tests, grants := grants-for-tests, view := view-for-tests]
  groups s0 = ["", "riverside-tower-site-offices"]
  roots-of (mine s0 keep [p | p project != ""]) each [p | p id] = ["position-project-manager-site-offices"]
  summary s0 = [[4, "positions"], [1, "vacant"]]
  draw s0 tag = "column"
  found (s0 .. [find := "okoro"]) each [p | p id] = ["position-superintendent-site-offices"]
  idle (s0 .. [find := "jen"]) each [x | x name] = ["Jen Walsh"]
  approval-said [s0, examples 4] = "Marc Tremblay, Project manager."
  approval-said [s0, examples 3] = "Helen Brooks, General manager; by delegation while in date, Jen Walsh."
  (update [s0 .. [record := "position-director-project-offices"], [on : "assign"]]) note = "Pick who holds it and the day they start."
  (a : update [s0 .. [record := "position-director-project-offices", hold := [who : "contact-jen-walsh", from : "2027-04-26"]], [on : "assign"]], [a positions 2 held-by, a positions 2 held-from, a note]) = ["contact-jen-walsh", "2027-04-26", "Jen Walsh holds Director, project office construction from 26APR2027."]
  (v : update [s0 .. [record := "position-superintendent-site-offices"], [on : "vacate"]], [v positions 4 held-by, v note]) = ["", "Site superintendent is vacant."]
  stints [s0, [examples 3 .. [held-by := "contact-sam-okoro", held-from := "2027-01-04", logged : "2027-01-04 09:00", logged-by : "Helen Brooks"], examples 3 .. [logged : "2027-03-01 09:00", logged-by : "Helen Brooks"]]] each [w | [w who, w from, w to]] = [["contact-marc-tremblay", "2027-03-01", ""], ["contact-sam-okoro", "2027-01-04", "2027-03-01"]]
  (update [s0, [on : "set", id : "position-general-manager", part : "reports-to", is : "position-superintendent-site-offices"]]) note = "General manager can't report to Site superintendent, Riverside Tower site offices: that position reports up to it, so the chain would loop."
  (update [s0, [on : "set", id : "position-superintendent-site-offices", part : "reports-to", is : "position-general-manager"]]) positions 4 reports-to = "position-general-manager"
  (update [s0, [on : "set", id : "position-general-manager", part : "title", text : " "]]) note = "A position needs a title."
  (n : update [s0 .. [draft := [title : "Safety coordinator", project : "riverside-tower-site-offices", boss : "position-superintendent-site-offices"]], [on : "add"]], [n positions count, n positions last id, n positions last held-by, n record]) = [5, "position-safety-coordinator-riverside-tower-site-offices", "", "position-safety-coordinator-riverside-tower-site-offices"]
  (update [s0, [on : "fold", id : "position-general-manager"]]) shut = ["position-general-manager"]
  (draw (s0 .. [record := "position-project-manager-site-offices"])) 2 text = "Project manager"
