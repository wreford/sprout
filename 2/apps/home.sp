title : "Project home"

kind : "app"

requires : ["save", "apps", "later"]

about : "One page for the project in view, leading with the three things only TaskIAP knows, drawn big. The finish: the P50 to P80 finish from PATH's own runs as a small chart of where the runs land, the critical path's date, and whether it is on the baseline. What waiting costs: ring 3's cost of waiting, as PATH works it out, for every open item holding work: today's figure a day (only the items past their float, a day counted once), then the items whose float runs out first, each with what it holds and through what, who holds it, and free until which day, then how much a day. The site: the model as built today, small; a tap opens Site. Each opens its app. Then what changed since you last looked, from the change log (who changed which record, and when); Mark read clears the list. Then the apps as plain rows, each with its few figures now (RFIs 4 open, 1 late, 2 with you), worked out by that app's own page (its summary), and the row opens it. The page draws at once and fills in after: the finish and waiting, then the apps' figures, then the site. The project is the one picked in the bar on top, CORE's too. Everything updates when anything is written, here or in another tab. Late is red; nothing is ranked. The project, people and records are CORE's demonstration: made up."

#receipt : "the home writes one thing of its own, the reader's mark (seen); the rest written in its turns is other apps' pages keeping the demonstration's records as they first open (Site's model, its place and laydown; the daily reports; the toolbox talks): bookkeeping, never shown in the time bar as the person's change, nor what Undo takes back"
receipt : [quiet : ["seen", "model-elements", "model-sites", "laydown", "daily", "toolbox-talks"]]

view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"], [id : "riverside-tower", title : "Riverside Tower", portfolio : "capital-projects"]], portfolios : []]
#log-for-tests : "the change log as the host's changes-since gives it: two changes, one to a record of another project"
log-for-tests : [last : 812, more : 0, changes : [[n : 812, at : "19APR2027 14:05", kind : "rfis", id : "rfi-004", title : "Ramp length for 1 in 15 within the pad", project : "riverside-tower-site-offices", who : "Priya Raman", added : false, gone : false], [n : 811, at : "19APR2027 13:40", kind : "punch", id : "punch-09", title : "Core wall patch", project : "riverside-tower", who : "Priya Raman", added : true, gone : false]]]

start :
  today : "2027-04-19", who : "", view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"], apps : [], tiles : [], looked : 0, log : [last : 0, more : 0, changes : []], path : [ready : false], scene : nothing

#a-tools-figures : "an app's few figures now, as its own page works them out (its summary, from its state once begun with the project in view); none for a page without a summary"
figures : [s name | a : name app, if (a get "summary" = none) [[], a summary (name begun-with (s begin with ["project", s view project]))]]
looked-id : [who | "looked-{if (who = "") ["someone", who small words join "-"]}"]

#first-open : "the list of apps, who is using it, the project in view, the reader's mark (the change log's number when they last looked) and the changes since, drawn at once; then, a turn each so the page is never held: the finish and what waiting costs (knows), each app's figures (figures), the site (site)"
opened :
  s e |
  mark : ("seen" records keep [x | x id = (looked-id (e who))])
  go : [on : "knows"] later
  t : s .. [today := e today, who := e who, view := (e project view-of), begin := e, apps := (if (e get "apps" = none) [[], e apps]), looked := (if (mark count = 0) [0, mark 1 n])]
  t .. [log := changes-since (t looked)]
#own-pages : "the apps with a page of their own: 1.0's registers (one shared page, register.sp) aren't tiles yet, since working out 21 more summaries in one turn took the home past its time"
own : [x | x name app get "title" != "Register"]
refreshed : [s | ts : (s apps keep [x | own x] each [x | f : (if (x name = "path" and (s path ready)) [s path sum, figures [s, x name]]), [name : x name, title : x title, figures : f]]), s .. [tiles := ts, log := changes-since (s looked)]]

#rec-name : "a record's title, or its name, or nothing"
rec-name : [r | t : (r get "title"), n : (r get "name"), if (t = none or (t = "")) [n else "", t]]

#what-path-knows : "the finish and what waiting costs, from PATH's own page run with the project in view (one definition: decision 85, as the monthly report reads it): its critical path and first runs (500, the same as PATH's tile below shows: one P80 on the page), and what waiting on each open item holding work costs (ring 3's cost of waiting, PATH's own figures). Kept: the P10 to P90 finish, where the runs land as 24 bars (each a height 1 to 8, and whether it is before the P50, from P50 to P80, or after), the baseline (the latest baseline finish of the activities in view, as the report takes it) and how many working days the critical path's finish is past it, today's figure in words, what a day of delay costs, and the items still holding work to begin, the one whose float runs out first on top, each with its title, who holds it (its ball in court), what it holds and through what, and what waiting on it costs (the library's words, as PATH and TODAY print them)"
knows :
  s |
  a : "path" app
  if (a get "update" = none)
    s .. [path := [ready : true, has : false, sum : []]]
    (t : (a update [a start, s begin with ["project", s view project]]), p : t plan, s .. [path := (if (p said runs = 0) [[ready : true, has : false, sum : (a summary t)], (known [t, p]) .. [sum : (a summary t)]])])
known :
  t p |
  fs : p fs
  lo : (fs fold [fs 1, [m f | m min f]])
  hi : (fs fold [fs 1, [m f | m max f]])
  w : (hi - lo + 1 / 24)
  counts : (24 times [k | fs keep [f | f - lo / w floor + 1 = k] count])
  top : (counts fold [1, [m c | m max c]])
  i50 : (weekdays index (p said p50))
  i80 : (weekdays index (p said p80))
  bars : (24 times [k | mid : (k - 0.5 * w + lo), [h : (counts k * 7 / top + 0.5 floor + 1), part : (if (mid < i50) ["early", if (mid <= (i80 + 1)) ["likely", "late"]])]])
  base : (in-view [t acts, t view] fold ["", [m x | if (x get "bfinish" != none and (x bfinish > m)) [x bfinish, m]]])
  ws : p waits
  waits : (ws items keep [x | x under-way = false] sort-by [x | x free] each [x | r : (x kind records keep [z | z id = (x id)]), [id : x id, title : (if (r count = 0) ["", rec-name (r 1)]), who : (if (r count = 0) ["", r 1 ball]), holds : holds-said [x, p acts], line : wait-line [x, ws]]])
  [ready : true, has : true, finish : p finish, p10 : (p said p10), p50 : (p said p50), p80 : (p said p80), p90 : (p said p90), runs : (p said runs), bars : bars, base : base, slip : (if (base = "") [0, weekdays index (p finish) - (weekdays index base)]), slip50 : (if (base = "") [0, i50 - (weekdays index base)]), slip80 : (if (base = "") [0, i80 - (weekdays index base)]), priced : p cost, held : (ws items count), costing : (ws items keep [x | x costing] count), figure : wait-today ws, day : money-range [ws day p50, ws day p80], next : ws next, rows : (waits take 3), more : (waits count - 3 max 0)]

#the-site-now : "the site as built today, from the Site app's own page (its view-of-site, the model alone): small on the home, and a tap opens Site"
sited :
  s |
  a : "site" app
  if (a get "view-of-site" = none)
    s
    (st : ("site" begun-with (s begin with ["project", s view project])), here : (a site-of st), s .. [scene := (if (here = none) [nothing, (a view-of-site [st .. [show := "model"], here]) .. [class : "small"]])])

#seen : "the changes marked read: the reader's mark kept (the log's number now), and the list empties"
seen : [s | "seen" save [id : looked-id (s who), who : s who, n : (s log last)], s .. [looked := (s log last), log := s log .. [changes := [], more := 0]]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "knows", (go : [on : "figures"] later, knows state)
    "figures", (go : [on : "site"] later, refreshed state)
    "site", sited state
    "project", (go : [on : "knows"] later, state .. [view := state view .. [project := event is], path := start path, scene := nothing])
    "seen", seen state
    any, state

#what-changed : "the changes since the reader last looked, to records in view, newest first: which record, added, changed or taken out, by whom, and when (right-aligned)"
changed :
  s |
  cs : in-view [s log changes, s view]
  said : [c | "{c id}{if (c title = "") ["", " {c title}"]} {if (c gone) ["taken out", if (c added) ["added", "changed"]]}{if (c who = "" or (c who = "unknown")) ["", " by {c who}"]}"]
  column
    if (cs count = 0) [nothing, row [label "Since you last looked", button ["Mark read", [on : "seen"]]]]
    if (cs count = 0) [nothing, column (cs each [c | row [para (said c), label (c at) .. [class : "when"]] .. [class : "changed"]])]
    if (s log more = 0) [nothing, para "and {s log more} more" .. [class : "quiet"]]

#the-finish : "the finish, big: the P50 to P80 finish, where the runs land as a small chart (the bars from P50 to P80 lit), its ends dated, then in a sentence what the runs and the critical path say and how far the P50 and the P80 are past the baseline in working days (late in red; never green), and smaller, the runs and the critical path's own date. The whole of it opens PATH"
plural : [n | if (n = 1) ["", "s"]]
wdays : [n | "{n} working day{plural n}"]
on-baseline : [k | if (k base = "") [para "No baseline kept yet." .. [class : "quiet"], if (k slip80 <= 0) [para "Inside the baseline ({k base ddmmmyyyy}), even at P80.", if (k slip50 <= 0) [para "On the baseline ({k base ddmmmyyyy}) at P50, {wdays (k slip80)} past it at P80." .. [class : "late"], para "Past the baseline ({k base ddmmmyyyy}): {wdays (k slip50)} at P50, {wdays (k slip80)} at P80." .. [class : "late"]]]]]
path-alone : [k | "The critical path alone, nothing going wrong, gives {k finish ddmmmyyyy}{if (k base = "") ["", if (k slip > 0) [", {wdays (k slip)} past the baseline", if (k slip = 0) [", the baseline's date", ", {wdays (0 - (k slip))} ahead of the baseline"]]]}."]
finish-view :
  s |
  k : s path
  link ["path.html", [label "The finish"] .. (if (k ready = false) [[para "Working it out…" .. [class : "quiet"]], if (k has = false) [[para "No activities with this project in view." .. [class : "quiet"]], [heading "{k p50 ddmmmyyyy} to {k p80 ddmmmyyyy}", row (k bars each [b | label "" .. [class : "b h{b h} {b part}"]]) .. [class : "spark"], row [label (k p10 ddmmmyyyy) .. [class : "quiet"], label "P50 to P80" .. [class : "quiet"], label (k p90 ddmmmyyyy) .. [class : "quiet"]] .. [class : "ends"], on-baseline k, para "Half of PATH's {k runs} runs finish by {k p50 ddmmmyyyy}, four in five by {k p80 ddmmmyyyy}. {path-alone k}" .. [class : "quiet"]]]])] .. [class : "know"]

#what-waiting-costs : "what waiting costs, big: today's figure a day for everything open that holds work (only the items past their float; a day counted once however many wait: the finish moves one day a day), as a range from PATH's runs or one figure when its ends are the same; then in a sentence how many items hold work, how many are past their float, when the next float runs out and what a day costs from then; then the items whose float runs out first, each with who holds it, what it holds and through what, and its own line (free until a day, then so much a day). Nobody is ranked: the items are in order of the day. With more than one project in view PATH has no cost a day, and it says so"
wait-row : [x | row [label (x id) .. [class : "id"], label (x title), if (x who = "") [nothing, chip "with {x who}"], label "{x holds capitalized}: {x line}." .. [class : "line"]] .. [class : "wait"]]
waiting-view :
  s |
  k : s path
  link ["path.html", [label "What waiting costs"] .. (if (k ready = false) [[para "Working it out…" .. [class : "quiet"]], if (k has = false) [[para "Nothing to price with this project in view." .. [class : "quiet"]], if (k priced = false) [[heading "{k held} open item{plural (k held)} holding work", para "Pick one project to see what a day of waiting costs: with more than one in view PATH has no cost a day." .. [class : "quiet"]], [heading (k figure capitalized), para "{k held} open item{plural (k held)} holding work, {if (k costing = 0) ["none", k costing]} past {if (k costing = 1) ["its", "their"]} float today.{if (k next = "") ["", " The next float runs out after {k next ddmmmyyyy}."]} A working day past an item's float moves the finish a day, which costs {k day} (P50 to P80 of PATH's runs); a day is counted once, however many items wait." .. [class : "quiet"]] .. (k rows each [x | wait-row x]) .. (if (k more = 0) [[], [para "and {k more} more" .. [class : "quiet"]]])]]])] .. [class : "know"]

#the-site : "the site as built today, small (the Site app's scene); a tap opens Site"
site-view : [s | link ["site.html", [label "The site, as built today", s scene]] .. [class : "know site"]]

#draw-marks : "the page's blocks marked (home, head, knows, since, tiles), so a wall screen lays them out on one screen (decision 115) with no other change to the page"
draw :
  s |
  named : ((s view projects .. (s view portfolios)) keep [x | x id = (s view project)])
  column [row [heading (if (named count = 0) ["Everything", named 1 title]), today-label (s today)] .. [class : "head"],
    column [finish-view s, waiting-view s, site-view s] .. [class : "knows"],
    changed s .. [class : "since"],
    column (s tiles each [t | tile [t title, t figures, "{t name}.html"]]) .. [class : "tiles"]] .. [class : "home"]

#tests-run-the-pieces : "the tiles drawn from figures, the changes in view said as sentences, and Mark read emptying the list"
tests :
  (d : draw (start .. [view := view-for-tests, tiles := [[name : "rfi", title : "RFIs", figures : [[4, "open"], [1, "late", late : true]]]]]), [d 1 1 text, d 4 1 go, d 4 1 2 4 class, d 2 each [x | [x 1 text, x go]], d 2 1 2 text]) = ["Riverside Tower site offices", "rfi.html", "late", [["The finish", "path.html"], ["What waiting costs", "path.html"], ["The site, as built today", "site.html"]], "Working it out…"]
  (k : [ready : true, has : true, finish : "2027-05-06", p10 : "2027-05-05", p50 : "2027-05-10", p80 : "2027-05-14", p90 : "2027-05-18", runs : 300, bars : [[h : 1, part : "early"], [h : 8, part : "likely"], [h : 3, part : "late"]], base : "2027-05-04", slip : 2, slip50 : 4, slip80 : 8, priced : true, held : 3, costing : 1, figure : "$400 to $1,300 a day", day : "$400 to $1,300", next : "2027-04-23", rows : [[id : "rfi-006", title : "Tie-downs for the stacked offices", who : "Rui Costa", holds : "holds Upper office through component-upper", line : "its float ran out 16APR2027: $400 to $1,300 a day now"]], more : 0, sum : [["06MAY2027", "finish"]]], s : start .. [path := k], f : finish-view s, w : waiting-view s, [f 2 text, f 3 each [b | b class], f 5 text, f 5 class, f 6 text, w 2 text, w 3 text, w 4 each [x | x text], (on-baseline (k .. [slip50 := 0])) text, (on-baseline (k .. [slip50 := -3, slip80 := 0])) text, (on-baseline (k .. [base := ""])) text, path-alone (k .. [slip := 0]), (waiting-view (s .. [path := k .. [priced := false]])) 2 text, (waiting-view (s .. [path := k .. [costing := 0, figure := "nothing a day today"]])) 2 text]) = ["10MAY2027 to 14MAY2027", ["b h1 early", "b h8 likely", "b h3 late"], "Past the baseline (04MAY2027): 4 working days at P50, 8 working days at P80.", "late", "Half of PATH's 300 runs finish by 10MAY2027, four in five by 14MAY2027. The critical path alone, nothing going wrong, gives 06MAY2027, 2 working days past the baseline.", "$400 to $1,300 a day", "3 open items holding work, 1 past its float today. The next float runs out after 23APR2027. A working day past an item's float moves the finish a day, which costs $400 to $1,300 (P50 to P80 of PATH's runs); a day is counted once, however many items wait.", ["rfi-006", "Tie-downs for the stacked offices", "with Rui Costa", "Holds Upper office through component-upper: its float ran out 16APR2027: $400 to $1,300 a day now."], "On the baseline (04MAY2027) at P50, 8 working days past it at P80.", "Inside the baseline (04MAY2027), even at P80.", "No baseline kept yet.", "The critical path alone, nothing going wrong, gives 06MAY2027, the baseline's date.", "3 open items holding work", "Nothing a day today"]
  (s : update [start .. [view := view-for-tests, path := [ready : true, has : false]], [on : "project", is : "riverside-tower"]], [s view project, s path ready]) = ["riverside-tower", false]
  (d : changed (start .. [view := view-for-tests, log := log-for-tests]), [d 2 count, d 2 1 1 text]) = [1, "rfi-004 Ramp length for 1 in 15 within the pad changed by Priya Raman"]
  (s : update [start .. [view := view-for-tests, log := log-for-tests], [on : "seen"]], [s looked, s log changes count, (changed s) 1 = nothing, (changed s) 2 = nothing]) = [812, 0, true, true]
