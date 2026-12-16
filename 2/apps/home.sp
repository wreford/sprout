title : "Project home"

kind : "app"

requires : ["save", "apps", "later"]

about : "One page for the project in view, leading with the three things only TaskIAP knows, drawn big. The finish: the P50 to P80 finish from PATH's own runs as a small chart of where the runs land, the critical path's date, and whether it is on the baseline. What waiting costs: ring 3's cost of waiting, as PATH works it out, for every open item holding work: today's figure a day (only the items past their float, a day counted once), then the items whose float runs out first, each with what it holds and through what, who holds it, and free until which day, then how much a day. The site: the model as built today, small; a tap opens Site. Each opens its app. Then what changed since you last looked, from the change log (who changed which record, and when); Mark read clears the list. Then the next three weeks' work: the activities in view not done that run today or start within 21 days, a row a week labelled by its Monday, each a chip of its name and crew. Then a line for the wall: typed and posted here, kept as the project's announcement and shown big on the wall. Then the apps as plain rows, each with its few figures now (RFIs 4 open, 1 late, 2 with you) and, where its page draws one, its chart, worked out by that app's own page (its summary and chart), and the row opens it. Arrange puts the rows in your order and hides the ones you don't want (Up, Down, Hide, then Done), kept as one record for you alone. The page draws at once and fills in after: the finish and waiting, then the apps' figures, then the site. The project is the one picked in the bar on top, CORE's too. Everything updates when anything is written, here or in another tab. Late is red; nothing is ranked. The project, people and records are CORE's demonstration: made up."

#receipt : "the home writes two things of its own, the reader's mark (seen) and their arrangement of the tiles (layouts), neither the person's change to the project; the rest written in its turns is other apps' pages keeping the demonstration's records as they first open (Site's model, its place and laydown; the daily reports; the toolbox talks): bookkeeping, never shown in the time bar as the person's change, nor what Undo takes back. The line for the wall (announcements) is the person's: it shows"
receipt : [quiet : ["seen", "layouts", "model-elements", "model-sites", "laydown", "daily", "toolbox-talks"]]

view-for-tests : [project : "riverside-tower-site-offices", projects : [[id : "riverside-tower-site-offices", title : "Riverside Tower site offices", portfolio : "project-office-construction"], [id : "riverside-tower", title : "Riverside Tower", portfolio : "capital-projects"]], portfolios : []]
#log-for-tests : "the change log as the host's changes-since gives it: two changes, one to a record of another project"
log-for-tests : [last : 812, more : 0, changes : [[n : 812, at : "19APR2027 14:05", kind : "rfis", id : "rfi-004", title : "Ramp length for 1 in 15 within the pad", project : "riverside-tower-site-offices", who : "Priya Raman", added : false, gone : false], [n : 811, at : "19APR2027 13:40", kind : "punch", id : "punch-09", title : "Core wall patch", project : "riverside-tower", who : "Priya Raman", added : true, gone : false]]]
#tiles-for-tests : "three apps' tiles with no figures yet, for the tests of Arrange"
tiles-for-tests : [[name : "rfi", title : "RFIs", figures : [], chart : nothing], [name : "punch", title : "Punch list", figures : [], chart : nothing], [name : "daily", title : "Daily report", figures : [], chart : nothing]]
#activities-for-tests : "made-up activities for the look-ahead from Monday 19APR2027: one under way, one starting this week, one in the week after next, one beyond 21 days, one done"
activities-for-tests : [[id : "a-1", project : "riverside-tower-site-offices", name : "Washroom trailer", crew : "site crew", start : "2027-04-15", finish : "2027-04-20", pct : 20], [id : "a-2", project : "riverside-tower-site-offices", name : "Temporary power", crew : "electrician", start : "2027-04-21", finish : "2027-04-23", pct : 0], [id : "a-3", project : "riverside-tower-site-offices", name : "Inspection", crew : "", start : "2027-05-04", finish : "2027-05-04", pct : 0], [id : "a-4", project : "riverside-tower-site-offices", name : "Fit-out", crew : "carpenters", start : "2027-05-11", finish : "2027-05-14", pct : 0], [id : "a-5", project : "riverside-tower-site-offices", name : "Gravel pad", crew : "site crew", start : "2027-04-06", finish : "2027-04-13", pct : 100]]

start :
  today : "2027-04-19", who : "", view : [project : "ALL", projects : [], portfolios : []], begin : [on : "begin"], apps : [], tiles : [], looked : 0, log : [last : 0, more : 0, changes : []], path : [ready : false], scene : nothing, arranging : false, layout : [order : [], hidden : []], activities : [], line : "", notice : [text : "", who : "", at : ""]

#a-tools-figures : "an app's few figures now and, when its page has a word chart, its chart, both from the same state (its own page once begun with the project in view, its summary and chart); none for a page with neither, and no figures for one with a chart alone"
figured : [s name | a : name app, summed : (a get "summary" != none), if (summed or (a get "chart" != none)) [(st : (name begun-with (s begin with ["project", s view project])), [figures : (if (summed) [a summary st, []]), chart : charted [a, st]]), [figures : [], chart : nothing]]]
#a-tiles-chart : "charted [page, state]: the page's chart word sent its state, for its tile; nothing when the page has no chart word, or its chart is another kind of thing (the org chart's takes two inputs) or fails: a tile's chart never stops the home"
charted : [a st | if (a get "chart" = none) [nothing, (c : (try [a chart st]), if (c get "ok" = none) [nothing, c ok])]]
#ids-of-a-person : "the person's part of the ids of what the home keeps for them: their name in small words, or someone"
person-id : [who | if (who = "") ["someone", who small words join "-"]]
looked-id : [who | "looked-{person-id who}"]
layout-id : [who | "layout-{person-id who}"]
announcement-id : [project | "announcement-{project}"]

#first-open : "the list of apps, who is using it, the project in view, the reader's mark (the change log's number when they last looked) and the changes since, their arrangement of the tiles, the activities (for the look-ahead) and the project's line for the wall, drawn at once; then, a turn each so the page is never held: the finish and what waiting costs (knows), each app's figures (figures), the site (site)"
opened :
  s e |
  mark : ("seen" records keep [x | x id = (looked-id (e who))])
  arrangement : ("layouts" records keep [x | x id = (layout-id (e who))])
  go : [on : "knows"] later
  t : s .. [today := e today, who := e who, view := (e project view-of), begin := e, apps := (if (e get "apps" = none) [[], e apps]), looked := (if (mark count = 0) [0, mark 1 n]), layout := (if (arrangement count = 0) [[order : [], hidden : []], [order : (arrangement 1 order), hidden : (arrangement 1 hidden)]]), activities := "activities" records, notice := announced (e project)]
  t .. [log := changes-since (t looked)]
#own-pages : "the apps with a page of their own: 1.0's registers (one shared page, register.sp) aren't tiles yet, since working out 21 more summaries in one turn took the home past its time"
own : [x | x name app get "title" != "Register"]
refreshed : [s | ts : (s apps keep [x | own x] each [x | f : (if (x name = "path" and (s path ready)) [[figures : (s path sum), chart : (s path chart)], figured [s, x name]]), [name : x name, title : x title, figures : f figures, chart : f chart]]), s .. [tiles := ts, log := changes-since (s looked)]]

#rec-name : "a record's title, or its name, or nothing"
rec-name : [r | t : (r get "title"), n : (r get "name"), if (t = none or (t = "")) [n else "", t]]

#what-path-knows : "the finish and what waiting costs, from PATH's own page run with the project in view (one definition: decision 85, as the monthly report reads it): its critical path and first runs (500, the same as PATH's tile below shows: one P80 on the page), and what waiting on each open item holding work costs (ring 3's cost of waiting, PATH's own figures). Kept: the P10 to P90 finish, where the runs land as 24 bars (each a height 1 to 8, and whether it is before the P50, from P50 to P80, or after), the baseline (the latest baseline finish of the activities in view, as the report takes it) and how many working days the critical path's finish is past it, today's figure in words, what a day of delay costs, and the items still holding work to begin, the one whose float runs out first on top, each with its title, who holds it (its ball in court), what it holds and through what, and what waiting on it costs (the library's words, as PATH and TODAY print them); and PATH's tile's figures and chart (sum, chart), from the same run"
knows :
  s |
  a : "path" app
  if (a get "update" = none)
    s .. [path := [ready : true, has : false, sum : [], chart : nothing]]
    (t : (a update [a start, s begin with ["project", s view project]]), p : t plan, pic : (charted [a, t]), s .. [path := (if (p said runs = 0) [[ready : true, has : false, sum : (a summary t), chart : pic], (known [t, p]) .. [sum : (a summary t), chart : pic]])])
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

#arranging : "the tiles in the person's order, the hidden ones left out: the order kept for them (a new app not in it goes last), the hidden names; one record a person (layouts), written each time they move or hide one"
in-order : [ts order | (order each [n | ts find [t | t name = n]] keep [t | t != none]) .. (ts keep [t | t name is-in order = false])]
order-now : [s | in-order [s tiles, s layout order] each [t | t name]]
shown : [s | in-order [s tiles, s layout order] keep [t | t name is-in (s layout hidden) = false]]
#moved : "moved [names, name, by]: the names with one moved a place up (by -1) or down (by 1); at an end, or not there, they stay as they are"
moved : [names name by | i : (names place-of [x | x = name]), j : (if (i = none) [0, i + by]), if (j < 1 or (j > (names count))) [names, names count times [k | if (k = i) [names j, if (k = j) [names i, names k]]]]]
layout-kept : [s l | "layouts" save [id : layout-id (s who), who : s who, order : l order, hidden : l hidden], s .. [layout := l]]

#the-line-for-the-wall : "the project's announcement (announcements, one a project): the line as typed (line), and the one kept (notice: text, who, at), read when the home opens and when the project changes; Post saves it with who posted it and when (today at the time now) and shows it; an empty line posts nothing"
announced : [project | found : ("announcements" records keep [x | x id = (announcement-id project)]), if (found count = 0) [[text : "", who : "", at : ""], found 1]]
posted : [s at | n : [id : announcement-id (s view project), project : (s view project), text : s line, who : s who, at : at], "announcements" save n, s .. [notice := n, line := ""]]

update :
  state event |
  event on match
    "begin", opened [state, event]
    "knows", (go : [on : "figures"] later, knows state)
    "figures", (go : [on : "site"] later, refreshed state)
    "site", sited state
    "project", (go : [on : "knows"] later, state .. [view := state view .. [project := event is], path := start path, scene := nothing, notice := announced (event is)])
    "seen", seen state
    "arrange", state .. [arranging := true]
    "done", state .. [arranging := false]
    "up", layout-kept [state, state layout .. [order := moved [order-now state, event name, -1]]]
    "down", layout-kept [state, state layout .. [order := moved [order-now state, event name, 1]]]
    "hide", layout-kept [state, state layout .. [order := order-now state, hidden := (state layout hidden .. [event name]) unique]]
    "show", layout-kept [state, state layout .. [hidden := (state layout hidden keep [n | n != (event name)])]]
    "line", state .. [line := event text]
    "post", (if (state line = "") [state, posted [state, state today at-now]])
    any, state

#what-changed : "the changes since the reader last looked, to records in view (not the home's own bookkeeping: arrangements and the wall's line), newest first: which record, added, changed or taken out, by whom, and when (right-aligned)"
changed :
  s |
  cs : (in-view [s log changes, s view] keep [c | c kind is-in ["layouts", "announcements"] = false])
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

#three-weeks-ahead : "the next three weeks' work: the activities in view not done (pct under 100) that run today or start within 21 days, by the week of their start (today's week for one under way), each week labelled by its Monday, each activity a chip of its name and crew; nothing when there is no such work"
monday : [d | n : d day-number, n - (n - 4 mod 7) date]
week-of : [a today | monday (if (a start is-before today) [today, a start])]
weeks-ahead : [acts today | limit : (today day-number + 21 date), soon : (acts keep [a | a pct < 100 and (a finish is-before today = false) and (a start is-before limit or (a start = limit))]), soon each [a | week-of [a, today]] unique sort-by [m | m] each [m | [monday : m, work : (soon keep [a | week-of [a, today] = m])]]]
ahead-view : [s | ws : weeks-ahead [in-view [s activities, s view], s today], if (ws count = 0) [nothing, column [label "The next three weeks", column (ws each [w | column [label (w monday ddmmmyyyy) .. [class : "when"], row (w work each [a | chip (if (a crew = "") [a name, "{a name}, {a crew}"])])] .. [class : "week"]]) .. [class : "weeks"]] .. [class : "ahead"]]]

#the-notice : "a line for the wall: the box and Post (hidden on the wall), then the line kept, with who posted it and when (big on the wall, under the head)"
notice-view : [s | n : s notice, column [row [text-box [text : s line, on : [on : "line"], hint : "A line for the wall"], button ["Post", [on : "post"]]] .. [class : "post"], if (n text = "") [nothing, row [label (n text) .. [class : "words"], label ([n who, if (n at = "") ["", n at ddmmmyyyy-time]] keep [x | x != ""] join ", ") .. [class : "quiet"]] .. [class : "line"]]] .. [class : "notice"]]

#the-apps : "the apps as tiles (each its figures and, where its page draws one, its chart) in the person's order, the hidden left out; while arranging, each a row with Up, Down and Hide, big enough for a thumb, and the hidden ones listed under them with a Show each"
tiles-view :
  s |
  ts : (shown s)
  if (s arranging)
    (hs : (s tiles keep [t | t name is-in (s layout hidden)]), column ((ts each [t | row [label (t title) .. [class : "name"], button ["Up", [on : "up", name : t name]], button ["Down", [on : "down", name : t name]], button ["Hide", [on : "hide", name : t name]]] .. [class : "move"]]) .. (if (hs count = 0) [[], [row ([label "Hidden:"] .. (hs each [t | row [label (t title), button ["Show", [on : "show", name : t name]]] .. [class : "hid"]])) .. [class : "hidden"]]])) .. [class : "tiles arranging"])
    column (ts each [t | tile [t title, t figures, "{t name}.html", t chart]]) .. [class : "tiles"]

#draw-marks : "the page's blocks marked (home, head, knows, since, ahead, notice, tiles), so a wall screen lays them out on one screen (decision 115) with no other change to the page: the notice under the head, the look-ahead as one row of weeks between the knows and the tiles"
draw :
  s |
  named : ((s view projects .. (s view portfolios)) keep [x | x id = (s view project)])
  column [row [heading (if (named count = 0) ["Everything", named 1 title]), today-label (s today), button [if (s arranging) ["Done", "Arrange"], [on : (if (s arranging) ["done", "arrange"])]]] .. [class : "head"],
    column [finish-view s, waiting-view s, site-view s] .. [class : "knows"],
    changed s .. [class : "since"],
    ahead-view s,
    notice-view s,
    tiles-view s] .. [class : "home"]

#tests-run-the-pieces : "the tiles drawn from figures (and a chart under one), the changes in view said as sentences, Mark read emptying the list, a layout's order applied and a hidden tile left out, Up, Down, Hide and Show, the look-ahead from made-up activities, and an announcement posted"
tests :
  (d : draw (start .. [view := view-for-tests, tiles := [[name : "rfi", title : "RFIs", figures : [[4, "open"], [1, "late", late : true]], chart : nothing]]]), [d 1 1 text, d 6 1 go, d 6 1 2 4 class, d 6 1 count, d 2 each [x | [x 1 text, x go]], d 2 1 2 text, d 1 3 text, d 4 = nothing]) = ["Riverside Tower site offices", "rfi.html", "late", 2, [["The finish", "path.html"], ["What waiting costs", "path.html"], ["The site, as built today", "site.html"]], "Working it out…", "Arrange", true]
  (d : draw (start .. [tiles := [[name : "rfi", title : "RFIs", figures : [[4, "open"]], chart : row [label "4"] .. [class : "spark"]]]]), [d 6 1 count, d 6 1 3 class, d 6 1 3 1 class]) = [3, "chart", "spark"]
  (k : [ready : true, has : true, finish : "2027-05-06", p10 : "2027-05-05", p50 : "2027-05-10", p80 : "2027-05-14", p90 : "2027-05-18", runs : 300, bars : [[h : 1, part : "early"], [h : 8, part : "likely"], [h : 3, part : "late"]], base : "2027-05-04", slip : 2, slip50 : 4, slip80 : 8, priced : true, held : 3, costing : 1, figure : "$400 to $1,300 a day", day : "$400 to $1,300", next : "2027-04-23", rows : [[id : "rfi-006", title : "Tie-downs for the stacked offices", who : "Rui Costa", holds : "holds Upper office through component-upper", line : "its float ran out 16APR2027: $400 to $1,300 a day now"]], more : 0, sum : [["06MAY2027", "finish"]]], s : start .. [path := k], f : finish-view s, w : waiting-view s, [f 2 text, f 3 each [b | b class], f 5 text, f 5 class, f 6 text, w 2 text, w 3 text, w 4 each [x | x text], (on-baseline (k .. [slip50 := 0])) text, (on-baseline (k .. [slip50 := -3, slip80 := 0])) text, (on-baseline (k .. [base := ""])) text, path-alone (k .. [slip := 0]), (waiting-view (s .. [path := k .. [priced := false]])) 2 text, (waiting-view (s .. [path := k .. [costing := 0, figure := "nothing a day today"]])) 2 text]) = ["10MAY2027 to 14MAY2027", ["b h1 early", "b h8 likely", "b h3 late"], "Past the baseline (04MAY2027): 4 working days at P50, 8 working days at P80.", "late", "Half of PATH's 300 runs finish by 10MAY2027, four in five by 14MAY2027. The critical path alone, nothing going wrong, gives 06MAY2027, 2 working days past the baseline.", "$400 to $1,300 a day", "3 open items holding work, 1 past its float today. The next float runs out after 23APR2027. A working day past an item's float moves the finish a day, which costs $400 to $1,300 (P50 to P80 of PATH's runs); a day is counted once, however many items wait.", ["rfi-006", "Tie-downs for the stacked offices", "with Rui Costa", "Holds Upper office through component-upper: its float ran out 16APR2027: $400 to $1,300 a day now."], "On the baseline (04MAY2027) at P50, 8 working days past it at P80.", "Inside the baseline (04MAY2027), even at P80.", "No baseline kept yet.", "The critical path alone, nothing going wrong, gives 06MAY2027, the baseline's date.", "3 open items holding work", "Nothing a day today"]
  (s : update [start .. [view := view-for-tests, path := [ready : true, has : false]], [on : "project", is : "riverside-tower"]], [s view project, s path ready]) = ["riverside-tower", false]
  (d : changed (start .. [view := view-for-tests, log := log-for-tests]), [d 2 count, d 2 1 1 text]) = [1, "rfi-004 Ramp length for 1 in 15 within the pad changed by Priya Raman"]
  (s : update [start .. [view := view-for-tests, log := log-for-tests], [on : "seen"]], [s looked, s log changes count, (changed s) 1 = nothing, (changed s) 2 = nothing]) = [812, 0, true, true]
  (s : start .. [tiles := tiles-for-tests, layout := [order : ["punch", "rfi"], hidden : ["daily"]]], d : draw s, [shown s each [t | t name], order-now s, d 6 each [t | t 1 text], (draw (s .. [layout := [order : ["daily"], hidden : []]])) 6 each [t | t 1 text]]) = [["punch", "rfi"], ["punch", "rfi", "daily"], ["Punch list", "RFIs"], ["Daily report", "RFIs", "Punch list"]]
  [moved [["a", "b", "c"], "b", 1], moved [["a", "b", "c"], "a", -1], moved [["a", "b", "c"], "c", 1], moved [["a", "b", "c"], "x", 1]] = [["a", "c", "b"], ["a", "b", "c"], ["a", "b", "c"], ["a", "b", "c"]]
  (s : update [start .. [who := "Priya Raman", tiles := tiles-for-tests, arranging := true], [on : "hide", name : "rfi"]], s2 : update [s, [on : "down", name : "punch"]], s3 : update [s2, [on : "show", name : "rfi"]], d : draw s2, [s layout, s2 layout order, s3 layout hidden, layout-id (s who), d 1 3 text, d 6 1 class, d 6 1 1 text, d 6 1 2 text, d 6 1 2 on, d 6 3 1 text, d 6 3 2 2 on]) = [[order : ["rfi", "punch", "daily"], hidden : ["rfi"]], ["rfi", "daily", "punch"], [], "layout-priya-raman", "Done", "move", "Daily report", "Up", [on : "up", name : "daily"], "Hidden:", [on : "show", name : "rfi"]]
  (ws : weeks-ahead [activities-for-tests, "2027-04-19"], [ws each [w | [w monday, w work each [a | a name]]], monday "2027-04-25", (ahead-view (start .. [view := view-for-tests, activities := activities-for-tests])) 2 1 1 text, (ahead-view (start .. [view := view-for-tests, activities := activities-for-tests])) 2 1 2 2 text, ahead-view start = nothing]) = [[["2027-04-19", ["Washroom trailer", "Temporary power"]], ["2027-05-03", ["Inspection"]]], "2027-04-19", "19APR2027", "Temporary power, electrician", true]
  (s : posted [start .. [view := view-for-tests, who := "Priya Raman", line := "Pour at 07:00"], "2027-04-19 06:30"], d : draw s, [s notice text, s notice id, s line, d 5 2 1 text, d 5 2 2 text, (draw start) 5 2 = nothing, (update [s, [on : "line", text : "x"]]) line, (update [start, [on : "post"]]) notice text]) = ["Pour at 07:00", "announcement-riverside-tower-site-offices", "", "Pour at 07:00", "Priya Raman, 19APR2027 06:30", true, "x", ""]
