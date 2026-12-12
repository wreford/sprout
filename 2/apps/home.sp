title : "Project home"

kind : "app"

requires : ["save", "apps", "later"]

about : "One calm page for the project in view (Basecamp's home): each app a tile with its few figures now (RFIs 4 open, 1 late, 2 with you; PATH's finish and P80), each worked out by that app's own page (its summary) from the store's records as they are, and the tile opens it. Under the tiles, what changed since you last looked, from the change log (who changed which record, and when); Seen marks it read. The project picker switches the project, CORE's too. Everything updates when anything is written, here or in another tab. Late is red; nothing is ranked. The project, people and records are CORE's demonstration: made up."

view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"], [id : "riverside-tower", title : "Riverside Tower", portfolio : "capital-projects"]], portfolios : []]
#log-for-tests : "the change log as the host's changes-since gives it: two changes, one to a record of another project"
log-for-tests : [last : 812, more : 0, changes : [[n : 812, at : "19APR2027 14:05", kind : "rfis", id : "rfi-004", title : "Ramp length for 1 in 15 within the pad", project : "riverside-tower-site-offices", who : "Priya Raman", added : false, gone : false], [n : 811, at : "19APR2027 13:40", kind : "punch", id : "punch-09", title : "Core wall patch", project : "riverside-tower", who : "Priya Raman", added : true, gone : false]]]

start :
  today : "2027-04-19", who : "", view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"], apps : [], tiles : [], looked : 0, log : [last : 0, more : 0, changes : []]

#a-tools-figures : "an app's few figures now, as its own page works them out (its summary, from its state once begun with the project in view); none for a page without a summary"
figures : [s name | a : name app, if (a get "summary" = none) [[], a summary (name begun-with (s begin with ["project", s view project]))]]
looked-id : [who | "looked-{if (who = "") ["someone", who small words join "-"]}"]

#first-open : "the list of apps, who is using it, the project in view, the reader's mark (the change log's number when they last looked) and the changes since, drawn at once; each tile's figures right after, in a turn of their own (figures)"
opened :
  s e |
  mark : "seen" records keep [x | x id = (looked-id (e who))]
  go : [on : "figures"] later
  t : s .. [today := e today, who := e who, view := e project view-of, begin := e, apps := if (e get "apps" = none) [[], e apps], looked := if (mark count = 0) [0, mark 1 n]]
  t .. [log := changes-since (t looked)]
#own-pages : "the apps with a page of their own: 1.0's registers (one shared page, register.sp) aren't tiles yet, since working out 21 more summaries in one turn took the home past its time"
own : [x | x name app get "title" != "Register"]
refreshed : [s | ts : s apps keep [x | own x] each [x | f : figures [s, x name], [name : x name, title : x title, figures : f]], s .. [tiles := ts, log := changes-since (s looked)]]

#seen : "the changes marked read: the reader's mark kept (the log's number now), and the list empties"
seen : [s | "seen" save [id : looked-id (s who), who : s who, n : s log last], s .. [looked := s log last, log := s log .. [changes := [], more := 0]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "figures", refreshed state
    "project", refreshed (state .. [view := state view .. [project := event is]])
    "seen", seen state
    any, state

#what-changed : "the changes since the reader last looked, to records in view, newest first: which record, added, changed or taken out, by whom, and when (right-aligned)"
changed :
  s |
  cs : in-view [s log changes, s view]
  said : [c | "{c id}{if (c title = "") ["", " {c title}"]} {if (c gone) ["taken out", if (c added) ["added", "changed"]]}{if (c who = "" or (c who = "unknown")) ["", " by {c who}"]}"]
  column
    row [label "Since you last looked", if (cs count = 0) [nothing, button ["Seen", [on : "seen"]]]]
    if (cs count = 0) [para "Nothing new." .. [class : "quiet"], column (cs each [c | row [para (said c), label (c at) .. [class : "when"]] .. [class : "changed"]])]
    if (s log more = 0) [nothing, para "and {s log more} more" .. [class : "quiet"]]

draw :
  s |
  named : (s view projects .. (s view portfolios)) keep [x | x id = (s view project)]
  column
    row [heading (if (named count = 0) ["Everything", named 1 title]), today-label (s today)]
    project-pick (s view)
    column (s tiles each [t | tile [t title, t figures, "app.html?name={t name}"]]) .. [class : "tiles"]
    changed s

#tests-run-the-pieces : "the tiles drawn from figures, the changes in view said as sentences, and Seen emptying the list"
tests :
  (d : draw (start .. [view := view-for-tests, tiles := [[name : "rfi", title : "RFIs", figures : [[4, "open"], [1, "late", late : true]]]]]), [d 1 1 text, d 3 1 go, d 3 1 2 4 class]) = ["Riverside Tower site offices", "app.html?name=rfi", "late"]
  (d : changed (start .. [view := view-for-tests, log := log-for-tests]), [d 2 count, d 2 1 1 text]) = [1, "rfi-004 Ramp length for 1 in 15 within the pad changed by Priya Raman"]
  (s : update [start .. [view := view-for-tests, log := log-for-tests], [on : "seen"]], [s looked, s log changes count, (changed s) 2 text]) = [812, 0, "Nothing new."]
