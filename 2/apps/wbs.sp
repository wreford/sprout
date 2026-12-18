title : "WBS and work packages"
kind : "app"
about : "The work breakdown of the project in view, CORE's own records (one store, decision 80): the project, its elements of work (WBS), and under them Advanced Work Packaging: the construction work areas (CWA) in path-of-construction order, the construction work packages (CWP) in each, the engineering (EWP) and procurement (PWP) packages that feed a CWP, and the installation work packages (IWP) crews build from. Each node's discipline, owner, budget (rolled up from what's under it), status and the activities that do it. Open and fold the tree, find a node, open one to change its fields in place and see its activities, commitments and history. Every change is kept in CORE's records, so CORE shows it too. The projects and packages are CORE's demonstration: made up."
requires : ["save"]

#examples-for-tests : "a small breakdown as CORE keeps it (seq \"\" where CORE has none), an activity and a commitment, for the tests cell; the app reads CORE's own"
examples :
  [id : "p", parent : "", name : "Tower", type : "Project", discipline : "", owner : "Priya Raman", budget : 1000, status : "Construction", seq : "", project : "p"]
  [id : "p.2", parent : "p", name : "Substructure", type : "WBS", discipline : "Structural", owner : "Marc Tremblay", budget : 600, status : "Planned", seq : 2, project : "p"]
  [id : "p.1", parent : "p", name : "Early works", type : "WBS", discipline : "Civil", owner : "Marc Tremblay", budget : 400, status : "In progress", seq : 1, project : "p"]
  [id : "cwa-1", parent : "p.1", name : "Compound", type : "CWA", discipline : "", owner : "Marc Tremblay", budget : 400, status : "In progress", seq : 1, project : "p"]
  [id : "cwp-1", parent : "cwa-1", name : "Compound civil", type : "CWP", discipline : "Civil", owner : "Marc Tremblay", budget : 82, status : "In progress", seq : 1, project : "p"]
  [id : "iwp-1", parent : "cwp-1", name : "Gravel pad", type : "IWP", discipline : "Civil", owner : "Marc Tremblay", budget : 50, status : "Complete", seq : "", project : "p"]
  [id : "iwp-2", parent : "cwp-1", name : "Hoarding and gate", type : "IWP", discipline : "Civil", owner : "Marc Tremblay", budget : 20, status : "Constrained", seq : "", project : "p"]
  [id : "q", parent : "", name : "Fourplex", type : "Project", discipline : "", owner : "Luc Gagnon", budget : 90, status : "Closeout", seq : "", project : "q"]
acts-for-tests : [[id : "activity-pad", name : "Gravel pad", wbs : "iwp-1", start : "2027-04-05", finish : "2027-04-09", pct : 100]]
commits-for-tests : [[id : "commitment-01", title : "Gravel supply", wbs : "cwp-1", value : 48000, status : "Awarded"]]

#levels : "1.0's levels, each [its word, what it is]: the acronym is shown, the rest on hover"
levels : [["Project", "the whole job"], ["WBS", "work breakdown structure: an element of the work"], ["CWA", "construction work area: a piece of the site"], ["CWP", "construction work package: one discipline's scope in one area"], ["EWP", "engineering work package: the design a CWP needs"], ["PWP", "procurement work package: the materials a CWP needs"], ["IWP", "installation work package: one crew's week or two, released when its constraints are clear"]]
level-note : [t | (levels find [l | l 1 = t] else ["", ""]) 2]

start :
  today : "2027-04-19", view : [project : "ALL", projects : [], portfolios : []], nodes : [], acts : [], commits : [], open : ["riverside-tower", "riverside-tower-site-offices", "riverside-tower-site-offices.1", "construction-work-area-00", "northshore-office-campus"], find : "", record : "", log : [], note : "", others : [], link : ""

#first-open : "CORE's breakdown, its activities and commitments, and the project in view"
opened : [s e | found : "wbs" records, a : "activities" records, c : "commitments" records, s .. [today := e today, view := (e project view-of), nodes := found, acts := a, commits := c]]

#the-tree : "a node's children in path-of-construction order (seq; none last), then by id; the roots are the nodes whose parent isn't shown"
seq-of : [n | if (n get "seq" = none or (n get "seq" = "")) [99, n seq]]
kids-of : [ns id | ns keep [n | n get "parent" = id] sort-by [n | [seq-of n, n id]]]
roots : [ns | ns keep [n | ns find [m | m id = (n get "parent")] = none] sort-by [n | [seq-of n, n id]]]
amount : [n | b : (n get "budget"), if (b = none or (b = "")) [0, b]]

#rolled-up : "a node's budget rolled up: what its children's roll up to, or its own when nothing under it carries a budget"
rolled : [ns n | k : kids-of [ns, n id], t : (k total-of [c | rolled [ns, c]]), if (k count = 0 or (t = 0)) [amount n, t]]

#path : "the ids from a root down to a node's parent, for where a node sits"
path-of : [ns n | p : (ns find [m | m id = (n get "parent")]), if (p = none) [[], (path-of [ns, p]) .. [p name]]]

money : [n | if (n = 0) ["", n to-the-100]]

#in-view : "the nodes of the project in view"
mine : [s | in-view [s nodes, s view]]

#found : "the nodes whose name, id, discipline, owner or status has the words typed (any case)"
found : [s | w : (s find small), mine s keep [n | ["name", "id", "discipline", "owner", "status", "type"] has-any [f | "{n get f else ""}" small includes w]]]

#a-change-is-saved : "a node's field changed in place, kept in CORE's records: its name can't be emptied, its budget and seq are numbers, its parent must be another node"
set-field :
  s id part v |
  n : (s nodes find [x | x id = id])
  num : v number
  if (part = "name" and (v words count = 0))
    (s note := "A node needs a name.")
    (if ((part = "budget" or (part = "seq")) and (v != "") and (num = none))
      (s note := "{part capitalized} is a number.")
      (if (part = "parent" and (v != "") and (v = id or (s nodes find [x | x id = v] = none)))
        (s note := "The parent is another node's id.")
        (keep-node [s, n with [part, if ((part = "budget" or (part = "seq")) and (v != "")) [num, v]]])))
keep-node : [s r | "wbs" save r, s .. [nodes := held [s nodes, r], log := ("wbs" history keep [h | h id = (r id)]) .. [r], note := ""]]

fold-node : [s id | if (id is-in (s open)) [s .. [open := (s open keep [x | x != id])], s .. [open := s open .. [id]]]]

#open-one : "a node open on its own: its versions from the change log, and every other kind's records, for its links both ways"
show : [s id | kin : (record-kinds keep [k | k != "wbs"] each [k | k records] fold [[], [a x | a .. x]]), s .. [record := id, others := kin, log := ("wbs" history keep [h | h id = id]), note := "", link := ""]]
#link-one : "the id typed linked from the node (ring 3's link-refusal says why not); Take off unlinks one"
add-link : [s id | n : (s nodes find [x | x id = id]), other : (s link words join " "), why : link-refusal [s others .. (s nodes), n, other], if (why = "") [(keep-node [s, link-added [n, other]]) .. [link := ""], s .. [note := why]]]
take-off : [s id other | keep-node [s, link-taken-off [s nodes find [x | x id = id], other]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "project", (state view project := event is)
    "fold", fold-node [state, event id]
    "all", (state open := (if (event is = "open") [mine state each [n | n id], []]))
    "find", (state find := event text)
    "show", show [state, event id]
    "back", state .. [record := "", log := [], others := [], link := "", note := ""]
    "link-text", (state link := event text)
    "link", add-link [state, event id]
    "take-off", take-off [state, event id, event link]
    "set", set-field [state, event id, event part, said event]
    any, state

#one-line : "a node in the tree: open or fold it, its level (the full term on hover), its name (opens it), discipline, owner, its budget (and what what's under it rolls up to, when that differs), status and how many activities do it"
line :
  s ns n depth |
  k : kids-of [ns, n id]
  a : (s acts keep [x | x get "wbs" = (n id)] count)
  row [if (k count = 0) [label "" .. [class : "tw"], button [if (n id is-in (s open)) ["▾", "▸"], [on : "fold", id : n id]] .. [class : "tw", hint : (if (n id is-in (s open)) ["Fold", "Open"])]], chip (n type) .. [hint : level-note (n type)], button [n name, [on : "show", id : n id]] .. [class : "name"], label (n get "discipline" else "") .. [class : "quiet"], label (n get "owner" else "") .. [class : "quiet"], label (money (amount n)) .. [class : "n"], (r : rolled [ns, n], if (k count = 0 or (r = (amount n))) [nothing, label "rolled up {money r}" .. [class : "quiet n"]]), if (n get "status" else "" = "") [nothing, chip (n status)], if (a = 0) [nothing, label "{a} activit{if (a = 1) ["y", "ies"]}" .. [class : "quiet"]]] .. [class : "tree d{if (depth > 6) [6, depth]}"]

#the-rows : "the tree as rows, each open node's children under it"
rows : [s ns n depth | [line [s, ns, n, depth]] .. (if (n id is-in (s open)) [kids-of [ns, n id] fold [[], [x c | x .. (rows [s, ns, c, depth + 1])]], []])]

#one-node : "a node: where it sits, every field changed in place (level and status as buttons), what's under it, the activities that do it, the commitments against it, and its history"
one :
  s n |
  ns : s nodes
  k : kids-of [ns, n id]
  r : rolled [ns, n]
  ed : [l f kind | field-edit [l, n get f, [on : "set", id : n id, part : f], kind]]
  column
    row [button ["Back", [on : "back"]]]
    heading "{n type} {n name}"
    para ((path-of [ns, n]) join " › ") .. [class : "quiet"]
    if (s note = "") [nothing, para (s note)]
    box [ed ["Name", "name", ""], choices ["Level", levels each [l | l 1], n type, [on : "set", id : n id, part : "type"]], ed ["Parent", "parent", ""], ed ["Discipline", "discipline", ""], ed ["Owner", "owner", ""], ed ["Budget", "budget", "number"], if (k count = 0 or (r = (amount n))) [nothing, para "Rolled up from what's under it: {r to-the-100}" .. [class : "quiet"]], pick ["Status", statuses s each [t | [t, t]], n get "status" else "", [on : "set", id : n id, part : "status"]], ed ["Path of construction", "seq", "number"], ed ["Planned start", "start", "date"], ed ["Planned finish", "finish", "date"], ed ["Notes", "notes", ""]]
    label "Under it"
    if (k count = 0) [para "Nothing under it." .. [class : "quiet"], column (k each [c | row [chip (c type) .. [hint : level-note (c type)], button [c name, [on : "show", id : c id]], label (money (rolled [ns, c])) .. [class : "n"], chip (c get "status" else "")]])]
    label "Activities"
    (a : (s acts keep [x | x get "wbs" = (n id)]), if (a count = 0) [para "No activity does it yet." .. [class : "quiet"], column (a each [x | row [label (x id), label (x name), label "{x get "start" else "" ddmmmyyyy} to {x get "finish" else "" ddmmmyyyy}" .. [class : "quiet"], label "{x get "pct" else 0}%" .. [class : "n"]]])])
    label "Commitments"
    (c : (s commits keep [x | x get "wbs" = (n id)]), if (c count = 0) [para "No commitment against it." .. [class : "quiet"], column (c each [x | row [label (x id), label (x get "title" else ""), label (money (amount [budget : (x get "value" else 0)])) .. [class : "n"], chip (x get "status" else "")]])])
    links-box [n, s others .. ns, s link, [x | if (ns keep [y | y id = (x id)] count > 0) [[on : "show", id : x id], nothing]]]
    history-view (history-of [s log, [name : "Name", type : "Level", parent : "Parent", discipline : "Discipline", owner : "Owner", budget : "Budget", status : "Status", seq : "Path of construction", start : "Planned start", finish : "Planned finish", notes : "Notes"]])

#statuses : "the statuses CORE's nodes use (1.0 keeps no fixed list for them)"
statuses : [s | s nodes each [n | n get "status" else ""] keep [t | t != ""] unique]

#summary : "the breakdown of the project in view in a few figures, for the project's home: work areas, construction packages, installation packages, constrained ones"
summary : [s | m : mine s, i : (m keep [n | n type = "IWP"]), [[m keep [n | n type = "CWA"] count, "CWA"], [m keep [n | n type = "CWP"] count, "CWP"], [i count, "IWP"], [i keep [n | n status = "Constrained"] count, "constrained", late : true]]]

draw :
  s |
  if (s record != "")
    (one [s, s nodes find [n | n id = (s record)]])
    (m : mine s, i : (m keep [n | n type = "IWP"]), held-up : (i keep [n | n status = "Constrained"] count), column [counts [title, counted [m count, "nodes"], 0, s today], para "{m keep [n | n type = "CWA"] count} CWA, {m keep [n | n type = "CWP"] count} CWP, {i count} IWP{if (held-up = 0) ["", ", {held-up} constrained"]}; budget at the top {money (roots m total-of [n | amount n])}." .. [class : "quiet"], project-pick (s view), if (s note = "") [nothing, para (s note)], text-box [text : s find, on : [on : "find"], hint : "Find a node", live : true], if (s find != "") [(f : found s, column ([para "{f count} found" .. [class : "quiet"]] .. (f each [n | line [s, m, n, 0]]))), column ([row [button ["Open all", [on : "all", is : "open"]], button ["Fold all", [on : "all", is : "fold"]], csv-export ["wbs", table s]]] .. (roots m fold [[], [x n | x .. (rows [s, m, n, 0])]]))]])

#the-table : "the nodes of the project in view, as a CSV file is drawn from them, each with its budget rolled up from what's under it"
table : [s | m : mine s, [records : m, columns : [[field : "id", label : "Id", lock : true], [field : "name", label : "Name", lock : true], [field : "type", label : "Level", lock : true], [field : "parent", label : "Parent", lock : true], [field : "discipline", label : "Discipline", lock : true], [field : "owner", label : "Owner", lock : true], [field : "status", label : "Status", lock : true], [field : "budget", label : "Budget", kind : "number", lock : true], [label : "Rolled up", step : [n | rolled [m, n]]]], what : ["node", "nodes"], on : [on : "set"]]]

#tests-run-the-update : "the tree, rolled-up budgets, find, folding, and a field changed (and refused) through the update"
tests :
  roots examples each [n | n id] = ["p", "q"]
  kids-of [examples, "p"] each [n | n id] = ["p.1", "p.2"]
  rolled [examples, examples 1] = 670
  rolled [examples, examples 2] = 600
  path-of [examples, examples 6] = ["Tower", "Early works", "Compound", "Compound civil"]
  (rows [start .. [open := ["p"]], examples, examples 1, 0]) count = 3
  (rows [start .. [open := ["p", "p.1", "cwa-1", "cwp-1"]], examples, examples 1, 0]) count = 7
  (update [start .. [nodes := examples], [on : "fold", id : "p"]]) open last = "p"
  (update [start .. [nodes := examples, open := ["p"]], [on : "fold", id : "p"]]) open count = 0
  found (start .. [nodes := examples, find := "HOARD"]) each [n | n id] = ["iwp-2"]
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "status", is : "Released"]]) nodes 7 status = "Released"
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "budget", text : "25"]]) nodes 7 budget = 25
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "budget", text : "lots"]]) note = "Budget is a number."
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "name", text : " "]]) note = "A node needs a name."
  (update [start .. [nodes := examples], [on : "set", id : "iwp-2", part : "parent", text : "nowhere"]]) note = "The parent is another node's id."
  (draw (start .. [nodes := examples])) 1 2 text = "8 nodes"
  (draw (start .. [nodes := examples, acts := acts-for-tests, commits := commits-for-tests, record := "cwp-1"])) tag = "column"
  summary (start .. [nodes := examples]) each [f | f 1] = [1, 1, 2, 1]
  (s : update [start .. [nodes := examples, link := "activity-pad", others := acts-for-tests], [on : "link", id : "cwp-1"]], [(s nodes find [n | n id = "cwp-1"]) links, linked-from [s nodes, "activity-pad"] each [n | n id], (update [s, [on : "take-off", id : "cwp-1", link : "activity-pad"]]) nodes find [n | n id = "cwp-1"] get "links"]) = ["activity-pad", ["cwp-1"], ""]
  (c : table (start .. [nodes := examples]), [c records count, (csv-export ["wbs", c]) rows 1 cells 9 v]) = [8, 670]
