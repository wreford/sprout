#note : "Sprout's batteries-included library (ring 3): construction and project work. It runs inside the extended library's cell (ext.sp), so it sees every name in rings 1 and 2 and nothing above; a page runs inside this file's cell. Its words come as the catalogue is settled (docs/SPROUT-LIBRARY.md), each when a second app needs it. Each word's #note ends with an example and what it gives, and the suite runs every one."

#genes : "Genes (the owner, 06DEC2026: composable behaviours, not classifications): a gene is a plain cell of words that read the fields they need. This ring joins its genes onto the words every cell answers (literal-cell, at the end of this note's group), so any record with the fields answers them: r is-late today, r ball. Inside a gene's word the cell's fields are names, so are the cells' other words (on the same cell), and the cell itself is cell. A word whose field is missing says which it needs and which the cell has."
#dated : "a record with a due date and a status (and, for days-open, the date it was raised: on), and CORE's late rule. Reads due, status, on. Example: [due : \"2027-04-12\", status : \"Open\"] is-late \"2027-04-19\" gives true"
dated : [
  #closed-statuses : "the statuses that end a record, as CORE's late rule lists them (workspace/apps.js, late). Example: [] closed-statuses count gives 10"
  closed-statuses : ["Closed", "Done", "Answered", "Validated", "Approved", "Approved as noted", "Rejected", "Resolved", "Issued", "Met"]
  #is-late : "is-late today: it has a due date (kept as 2026-12-05), the date has passed, and its status isn't one that ends it. Reads due (or the field due-field names), status. Example: [[due : \"2027-04-12\", status : \"Open\"] is-late \"2027-04-19\", [due : \"2027-04-12\", status : \"Closed\"] is-late \"2027-04-19\", [due : \"\", status : \"Open\"] is-late \"2027-04-19\"] gives [true, false, false]"
  is-late : [today | d : (if (due-field = "due") [due, due-date]), d != "" and (d < today) and (status is-in (closed-statuses) = false)]
  #due-field : "the name of the field that holds the due date: due, unless the record names another with its own due-field (a register whose date is called verify: r .. [due-field : \"verify\"] is-late today). Example: [[due : \"2027-04-12\"] due-field, [due-field : \"verify\"] due-field] gives [\"due\", \"verify\"]"
  due-field : "due"
  #due-date : "the due date, from the field due-field names; nothing (\"\") when a record that names another field doesn't have it. Example: [[due : \"2027-04-12\"] due-date, [verify : \"2027-05-01\", due-field : \"verify\"] due-date, [due-field : \"verify\"] due-date] gives [\"2027-04-12\", \"2027-05-01\", \"\"]"
  due-date : (if (due-field = "due") [due, cell get (due-field) else ""])
  #days-open : "days-open today: the days from when it was raised to today. Reads on. Example: [on : \"2027-04-12\"] days-open \"2027-04-19\" gives 7"
  days-open : [today | on days-to today]
]
#ball-in-court : "who has to act next, by the fields a record has (an RFI's, a punch item's, a submittal's ball, made one). Reads status, court and to (an RFI), else, as it needs, trade (or an action item's owner), reviewer or from when it has them. Example: [[court : \"Designer\", to : \"Rui Costa\"] ball, [status : \"Open\", trade : \"Carpentry\"] ball, [status : \"Under review\", reviewer : \"\"] ball, [status : \"Open\", owner : \"Marc Tremblay\"] ball] gives [\"Rui Costa\", \"Carpentry\", \"the reviewer\", \"Marc Tremblay\"]"
ball-in-court : [
  #ball : "who has the ball: nobody (\"\") once it's Closed; with a court (CORE's ball in court), us for the contractor, the person it went to (else the designer), the owner; else by its status: the trade while a punch item is open (an action item's owner), us once a punch item is done (a record with a trade; an action done is done), the reviewer while a submittal waits for review, the firm it's from (its id: the page names it; nobody when it names none, as a change turned down) when it's to be submitted or came back, the design team while it waits on design; nobody at any other. Example: [[court : \"Contractor\"] ball, [court : \"Contractor\", status : \"Closed\"] ball, [status : \"Done\", trade : \"Carpentry\"] ball, [status : \"Done\", owner : \"Marc Tremblay\"] ball, [status : \"Rejected\", value : 5000] ball] gives [\"us\", \"\", \"us\", \"\", \"\"]"
  ball : (if (cell get "status" else "" = "Closed") ["", if (cell has "court") [court match ["Contractor", "us", "Designer", if (to = "") ["the designer", to], "Owner", "the owner", any, ""], status match ["Open", if (cell has "trade") [trade, if (cell has "owner") [owner, ""]], "Done", if (cell has "trade") ["us", ""], "Submitted", if (cell get "reviewer" else "" = "") ["the reviewer", reviewer], "Under review", if (cell get "reviewer" else "" = "") ["the reviewer", reviewer], "Revise and resubmit", cell get "from" else "", "Rejected", cell get "from" else "", "Not yet due", cell get "from" else "", "Waiting on design", "the design team", any, ""]]])
]
#ranked : "records put in order, what needs acting on first: by rank, then by due date. Reads status and due (and closed-statuses, a word of dated). Example: [[id : \"a\", status : \"Closed\", due : \"2027-04-01\"], [id : \"b\", status : \"Draft\", due : \"\"], [id : \"c\", status : \"Open\", due : \"2027-04-09\"], [id : \"d\", status : \"Open\", due : \"2027-04-02\"]] sort [x y | x before y] each [x | x id] gives [\"d\", \"c\", \"b\", \"a\"]"
ranked : [
  #rank : "where its status puts it: 1 while someone has to act on it, 2 not started yet (a draft, a submittal not yet due or waiting on design), 3 once its status ends it. Example: [[status : \"Open\"] rank, [status : \"Draft\"] rank, [status : \"Answered\"] rank] gives [1, 2, 3]"
  rank : (if (status is-in (closed-statuses)) [3, status match ["Draft", 2, "Not yet due", 2, "Waiting on design", 2, any, 1]])
  #before : "before other: true when this one comes first, by rank, then the earlier due date. Example: [status : \"Open\", due : \"2027-04-01\"] before [status : \"Open\", due : \"2027-04-02\"] gives true"
  before : [other | rank < (other rank) or (rank = (other rank) and (due < (other due)))]
]
#drawn : "the words an uncertain number drawn from a shape answers (tri, pert, ± and normal, with the schedule's curves below). Reads curve, numbers, seed, stream. Example: tri [8, 10, 16] named \"pour\" seeded 7 seed gives 7"
drawn : [
  #named : "named name: the number given its own draws by its name (stream-of), so it moves on its own. Two shapes without names that are written the same are the same samples: name each thing that can turn out differently. Example: (a : tri [8, 10, 16], b : (a named \"pour\"), [b stream, (a - b) mean != 0, (b - (tri [8, 10, 16] named \"pour\")) mean]) gives [16191597, true, 0]"
  named : [name | if (cell has "stream") [shaped [curve, numbers, seed, stream-of name], fail "only a number made from a shape (tri, pert, ±, normal) has draws of its own to name: name it where it is made, before any arithmetic"]]
  #seeded : "seeded n: the number drawn again from the seed n: the same seed, the same samples, on every device. Example: (a : tri [8, 10, 16], [a seeded 7 seed, (a seeded 2026 - a) mean, (a seeded 7 - a) mean != 0]) gives [7, 0, true]"
  seeded : [n | if (cell has "seed") [shaped [curve, numbers, n, stream], fail "only a number made from a shape (tri, pert, ±, normal) is drawn from a seed: seed it where it is made, before any arithmetic"]]
]
literal-cell : literal-cell .. dated .. ball-in-court .. ranked .. drawn
literal-number : literal-number .. [
  #± : "x ± y: an uncertain number most likely x and never further from it than y either way: a triangle from x - y to x + y (not a bell curve, which has no ends: normal [x, sd] is that one). Example: [(12 ± 3) numbers, 12 ± 3 odds-under 12] gives [[9, 12, 15], 0.498]"
  ± : [y | if (y >= 0) [tri [number - y, number, number + y], fail "{number} ± {y}: the number after ± is how far it can go either way, 0 or more"]]
]

#is-late : "is-late [record, today]: the record's own is-late (the gene dated), for the pages that send it this way until they move to r is-late today. Example: is-late [[status : \"Open\", due : \"2027-04-12\"], \"2027-04-19\"] gives true"
is-late : [r today | r is-late today]

#in-view : "in-view [records, view]: the records CORE shows with view's project in view (CORE's rule, workspace/core.js inProject): everything for ALL; else a record with no project (the company's), the project's own, and for a project its portfolio's shared ones, for a portfolio its projects'. view is what the host's view-of gives: project, projects, portfolios. Example: in-view [[[id : \"a\", project : \"p\"], [id : \"b\", project : \"q\"], [id : \"c\", project : \"\"], [id : \"d\", project : \"f\"]], [project : \"p\", projects : [[id : \"p\", portfolio : \"f\"], [id : \"q\", portfolio : \"g\"]], portfolios : []]] each [r | r id] gives [\"a\", \"c\", \"d\"]"
in-view : [rs v |
  c : v project
  here : (v projects keep [p | p id = c])
  ids : (if (here count > 0) [[c], v projects keep [p | p get "portfolio" = c] each [p | p id]])
  also : (if (here count > 0) [here 1 get "portfolio", c])
  rs keep [r | p : (r get "project"), c = "ALL" or (p = none) or (p = "") or (p = also) or (ids keep [i | i = p] count > 0)]
]
#project-for : "project-for view: the project a new record belongs to: the one in view, or none (\"\") with everything in view. Example: [project-for [project : \"p\"], project-for [project : \"ALL\"]] gives [\"p\", \"\"]"
project-for : [v | if (v project = "ALL") ["", v project]]

#filters-set : "filters-set [state, plain, names]: how many of the fields named (a page's filters) differ from the plain state, as a Filter button says. Example: filters-set [[a : \"x\", b : \"all\"], [a : \"all\", b : \"all\"], [\"a\", \"b\"]] gives 1"
filters-set : [s plain names | names keep [n | s get n != (plain get n)] count]
#held : "held [records, r]: the records with r in the place of the one with its id, or r at the end when none has it (a record changed or added, as the app's state holds it). Example: held [[[id : \"a\", n : 1]], [id : \"a\", n : 2]] 1 n gives 2"
held : [rs r | if (rs keep [x | x id = (r id)] count > 0) [rs each [x | if (x id = (r id)) [r, x]], rs .. [r]]]
#latest-revisions : "latest-revisions records: each one's latest revision, the record with no later rev of the same number (a submittal resubmitted, a daily report corrected: every revision kept as its own record). Example: latest-revisions [[number : \"a\", rev : 0], [number : \"a\", rev : 1], [number : \"b\", rev : 0]] each [r | r rev] gives [1, 0]"
latest-revisions : [rs | rs keep [r | rs keep [x | x number = (r number) and (x rev > (r rev))] count = 0]]
#revisions-before : "revisions-before [versions, r]: the last version of each revision of r before its own (rev 0, 1, …), oldest first, from every version of it in the log (the host's history: a record kept as one, its revisions in the log, as CORE keeps a submittal). Example: revisions-before [[[id : \"a\", rev : 0, status : \"Submitted\"], [id : \"b\", rev : 0, status : \"Submitted\"], [id : \"a\", rev : 0, status : \"Rejected\"], [id : \"a\", rev : 1, status : \"Submitted\"]], [id : \"a\", rev : 1]] each [v | v status] gives [\"Rejected\"]"
revisions-before : [vs r | vs keep [v | v id = (r id) and (v rev < (r rev))] fold [[], [a v | (a keep [x | x rev != (v rev)]) .. [v]]]]
#earlier-revisions : "earlier-revisions [records, r]: the revisions of r's number before r, oldest first. Example: earlier-revisions [[[number : \"a\", rev : 1], [number : \"a\", rev : 0]], [number : \"a\", rev : 2]] each [x | x rev] gives [0, 1]"
earlier-revisions : [rs r | rs keep [x | x number = (r number) and (x rev < (r rev))] sort [a b | a rev < (b rev)]]

#the-shared-list : "The shared list (decision 137): every kind of record in one list, with one filter bar and one search. The filter reads each record through record-facts, which never stops on a field a record lacks: a contact has no status, a permit no due date, a proposal keeps a state."
#record-facts : "record-facts [kind, r, today]: what the filter bar reads of any record, each \"\" where the record says nothing: type, its kind; owner, its owner, else its trade, else who raised it (an RFI's only: raised is a date on other kinds); place, its area, else level, else WBS, else CWP; status, its status, else stage, else state; open, true unless that status ends it (closed-statuses); due, the field due-field names; late, due, passed and open; soon, due in the next 7 days and open; waiting, who has the ball, for a record with a status. Example: [record-facts [\"rfis\", [status : \"Open\", court : \"Contractor\", raised : \"Luc Gagnon\", due : \"2027-04-16\", level : \"Upper\"], \"2027-04-19\"], record-facts [\"permits\", [status : \"Applied\"], \"2027-04-19\"] due, record-facts [\"contacts\", [name : \"Rui Costa\"], \"2027-04-19\"] status, record-facts [\"proposals\", [state : \"waiting\"], \"2027-04-19\"] status] gives [[type : \"rfis\", owner : \"Luc Gagnon\", place : \"Upper\", status : \"Open\", open : true, due : \"2027-04-16\", late : true, soon : false, waiting : \"us\"], \"\", \"\", \"waiting\"]"
record-facts : [kind r today |
  said : [field | "{r get field else ""}"]
  first-said : [fields | fields each said find [text | text != ""] else ""]
  status : first-said ["status", "stage", "state"]
  open : (status is-in ([] closed-statuses) = false)
  due : said (r due-field)
  [type : kind, owner : first-said (if (kind = "rfis") [["owner", "trade", "raised"], ["owner", "trade"]]), place : first-said ["area", "level", "wbs", "cwp"], status : status, open : open, due : due, late : (due != "" and (due < today) and open), soon : (due >= today and (due <= (today day-number + 7 date)) and open), waiting : (if (r has "status") [r ball, ""])]
]
#found-by : "found-by [r, typed]: true when the words typed are in the record's text, in that order, capitals or not (its id, title, name, question, answer, owner, to, raised, trade, location, discipline and summary; never a field that holds a cell); nothing typed finds every record. Example: [found-by [[id : \"rfi-002\", title : \"Stair risers over 180 mm\"], \"stair  RISERS\"], found-by [[id : \"rfi-002\", title : \"Stair risers over 180 mm\"], \"risers stair\"], found-by [[name : \"Rui Costa\"], \" \"]] gives [true, false, true]"
found-by : [r typed |
  phrase : (typed words join " " small)
  phrase = "" or ((["id", "title", "name", "question", "answer", "owner", "to", "raised", "trade", "location", "discipline", "summary"] each [field | "{r get field else ""}"] join " " small split phrase) count > 1)
]
#no-filter : "the filter bar as it starts: nothing typed, every type, owner, place and who it's waiting on, any due date, open records only. Example: no-filter status gives open"
-- in round brackets: the colouring (2/host/colour.js) takes a plain cell of fields in a ring for a gene, and would mark status and due as the library's words in every page
no-filter : ([find : "", type : "any", owner : "any", place : "any", status : "open", due : "any", waiting : "any"])
#kept-by : "kept-by [records, filter, facts-of]: the records the filter lets through, in their order: the facts of each (facts-of r, as a rule record-facts; a page can give its own open and late) pass every part, and found-by finds what's typed in find. type, owner, place and waiting are any or the value; status is any, open or the status; due is any, late, week (due in the next 7 days) or none (no due date); a part the filter leaves out is any. Example: (records : [[id : \"a\", status : \"Open\", due : \"2027-04-12\"], [id : \"b\", status : \"Closed\", due : \"2027-04-12\"], [id : \"c\", status : \"Applied\", title : \"Road occupancy\"]], facts : [r | record-facts [\"permits\", r, \"2027-04-19\"]], [kept-by [records, no-filter, facts], kept-by [records, no-filter .. [due := \"late\"], facts], kept-by [records, no-filter .. [status := \"any\", find := \"ROAD\"], facts]] each [kept | kept each [r | r id]]) gives [[\"a\", \"c\"], [\"a\"], [\"c\"]]"
kept-by : [records filter facts-of |
  wanted : [part | filter get part else "any"]
  typed : (filter get "find" else "")
  status-wanted : wanted "status", due-wanted : wanted "due"
  passes : [facts | (["type", "owner", "place", "waiting"] has-any [part | wanted part != "any" and (wanted part != (facts get part))]) = false and (status-wanted = "any" or (if (status-wanted = "open") [facts open, facts status = status-wanted])) and (due-wanted match ["any", true, "late", facts late, "week", facts soon, "none", facts due = "", any, false])]
  records keep [r | passes (facts-of r) and (found-by [r, typed])]
]
#name-in : "name-in [value, records]: what a pick calls a value: the name (else the title) of the record whose id it is, else the value as it is (a name typed in, a status). Send it each value once, never each record. Example: [name-in [\"contact-01\", [[id : \"contact-01\", name : \"Rui Costa\"]]], name-in [\"Marc Tremblay\", [[id : \"contact-01\", name : \"Rui Costa\"]]]] gives [\"Rui Costa\", \"Marc Tremblay\"]"
name-in : [value records |
  found : (records find [r | r get "id" else "" = value])
  if (found = none) ["{value}", ["name", "title"] each [field | "{found get field else ""}"] find [text | text != ""] else "{value}"]
]
#filter-choices : "filter-choices [facts, people]: what each pick of the filter bar offers, from the facts of the records listed (record-facts): for type, owner, place, status and waiting, each value found once (not \"\"), as [value, words], the words from name-in with people, in the order of the words. Example: filter-choices [[[type : \"rfis\", owner : \"contact-01\", place : \"\", status : \"Open\", waiting : \"us\"], [type : \"actions\", owner : \"Marc Tremblay\", place : \"\", status : \"Open\", waiting : \"contact-01\"], [type : \"actions\", owner : \"Marc Tremblay\", place : \"\", status : \"Done\", waiting : \"\"]], [[id : \"contact-01\", name : \"Rui Costa\"]]] gives [type : [[\"actions\", \"actions\"], [\"rfis\", \"rfis\"]], owner : [[\"Marc Tremblay\", \"Marc Tremblay\"], [\"contact-01\", \"Rui Costa\"]], place : [], status : [[\"Done\", \"Done\"], [\"Open\", \"Open\"]], waiting : [[\"contact-01\", \"Rui Costa\"], [\"us\", \"us\"]]]"
filter-choices : [facts people |
  offered : [part | facts each [f | f get part else ""] keep [value | value != ""] unique each [value | [value, name-in [value, people]]] sort-by [choice | choice 2]]
  ["type", "owner", "place", "status", "waiting"] fold [[], [choices part | choices with [part, offered part]]]
]

#the-schedule : "The schedule's core (FMC: when to do what): one working calendar, the critical path, and Monte Carlo over the same network, ported from 1.0's engine (engine/time.js, engine/fmc.js) with its definitions, so both give the same dates. Days are working-day numbers; a network's numbers (early-starts, late-starts, monte-carlo) are plain arithmetic over numbers and cells of numbers, so the numbers strategy wasm can run them."

#ontario-holidays : "ontario-holidays year: the nine statutory holidays of Ontario's Employment Standards Act that year, as day numbers, one on a weekend moved to the Monday or Tuesday after (as 1.0's lab works them out). Collective agreements add their own, such as the Civic Holiday. Example: ontario-holidays 2026 3 date gives 2026-04-03"
ontario-holidays : [y |
  day : [m d | "{y}-{m}-{d}" day-number]
  wd : [n | n + 4 mod 7]
  monday : [m k | first : day [m, 1], first + (8 - (wd first) mod 7) + (k - 1 * 7)]
  observed : [n | n + (wd n match [6, 2, 0, 1, any, 0])]
  a : (y mod 19), b : (y / 100 floor), c : (y mod 100), d : (b / 4 floor), e : (b mod 4)
  f : (b + 8 / 25 floor), g : (b - f + 1 / 3 floor), h : (19 * a + b - d - g + 15 mod 30)
  l : (32 + (2 * e) + (2 * (c / 4 floor)) - h - (c mod 4) mod 7), m : (a + (11 * h) + (22 * l) / 451 floor)
  easter : day [h + l - (7 * m) + 114 / 31 floor, h + l - (7 * m) + 114 mod 31 + 1]
  may24 : day [5, 24], xmas : day [12, 25]
  [observed (day [1, 1]), monday [2, 3], easter - 2, may24 - (wd may24 + 6 mod 7), observed (day [7, 1]), monday [9, 1], monday [10, 2],
    observed xmas, xmas + (wd xmas match [5, 3, 6, 3, 0, 2, any, 1])]
]

#day-number-of : "day-number-of date: the date's day-number, as a word of the library's own, so its answers are remembered (decision 99): a calendar reads each date once, however often it is asked. Example: day-number-of \"2026-12-05\" gives 20792"
day-number-of : [date | date day-number]
#calendar : "calendar holidays: working days, Monday to Friday, less the holidays given (day numbers). Its words: index date (its working-day number; a day off counts as the working day after it, as 1.0's engine counts them), date-at n (the date of working day n), add [date, n] (n working days after it, or before when n is less than 0), working-days [from, to] (how many, both counted; 0 when to comes first) and is-working date. Example: calendar [] working-days [\"2026-12-04\", \"2026-12-14\"] gives 7"
calendar : [holidays |
  week-index : [n | k : (n + 3), k / 7 floor * 5 + (k mod 7 min 5)]
  off : (holidays each [h | week-index h] sort [a b | a < b])
  [
    #kind : "calendar"
    holidays : holidays
    index : [date | w : week-index (day-number-of date), w - (off keep [h | h < w] #count)]
    date-at : [i | go : [w | v : (i + (off keep [h | h <= w] #count)), if (v = w) [w, go v]], w : go i, k : (w / 5 floor), k * 7 + w - (k * 5) - 3 date]
    add : [date n | if (n < 0) [date-at (index date + n), if (n = 0) [date, date-at (index (day-number-of date + 1 date) + n - 1)]]]
    working-days : [from to | index (day-number-of to + 1 date) - (index from) max 0]
    is-working : [date | index (day-number-of date + 1 date) > (index date)]
  ]
]
#weekdays : "the calendar of 1.0's engine: Monday to Friday, no holidays. Example: weekdays add [\"2026-12-04\", 1] gives 2026-12-07"
weekdays : calendar []
#ontario : "ontario [from, to]: the calendar with Ontario's statutory holidays in those years. Example: ontario [2026, 2026] add [\"2026-12-24\", 1] gives 2026-12-29"
ontario : [from to | calendar (to - from + 1 times [i | ontario-holidays (from + i - 1)] fold [[], [a b | a .. b]])]

#started-of : "An activity is commenced when a start has been recorded or legacy reported progress is positive. Example: started-of [pct : 0, actual-start : \"2027-04-19\"] gives true"
started-of : [a | ((a get "pct" else 0) != "" and ((a get "pct" else 0) > 0)) or ((a get "actual-start" else "") != "")]
#milestone-of : "Explicit activity type distinguishes a one-day task with no crew from a milestone; legacy rows retain old convention. Example: milestone-of [activity-type : \"Task\", start : \"2027-04-19\", finish : \"2027-04-19\"] gives false"
milestone-of : [a | kind : (a get "activity-type" else ""), if (kind = "Milestone") [true, if (kind = "Task") [false, (a start = (a finish)) and ((a get "crew" else "") = "")]]]
#actual-start-of : "Only a reported start on begun work replaces planned start in CPM; old project rows without actuals keep their original dates. Example: actual-start-of [pct : 20, start : \"2027-04-19\", actual-start : \"2027-04-20\"] gives 2027-04-20"
actual-start-of : [a | v : (a get "actual-start" else ""), if (v != "") [v, a start]]
#actual-days-of : "Completed work with explicit actual dates uses those dates. Otherwise keep the planned duration and existing progress rule. Example: actual-days-of [pct : 100, length : 5, actual-start : \"2027-04-19\", actual-finish : \"2027-04-21\"] gives 3"
actual-days-of : [a | f : (a get "actual-finish" else ""), st : (a get "actual-start" else ""), if ((a get "pct" else 0) >= 100 and (st != "" and (f != ""))) [if (a length = 0) [0, weekdays working-days [st, f] max 1], a length]]
#levels-pass : "levels-pass [waits, levels]: one pass toward each activity's level (1 more than the highest of those it waits for; 0 for one that waits for none): waits gives, for each, the places of those it waits for (p); one placed before it is read from this pass, the rest from levels. network repeats it until nothing changes, which takes one pass when activities come mostly in order. Example: levels-pass [[[p : [2]], [p : []], [p : [1]]], [0, 0, 0]] gives [1, 0, 2]"
levels-pass : [ps lv | ps fold [[], [nw x | k : (nw count + 1), nw .. [x p fold [0, [m q | m max ((if (q < k) [nw q, lv q]) + 1)]]]]]]
#network : "network [activities, calendar, today]: a schedule's activities as numbers, each after what it waits for. An activity: id, start (its planned start, a date), days (working days; 0 a milestone) and, if wanted, low and high (its fastest and slowest, in working days; as 1.0 assumes when not given: 0.9 and 1.4 times days, rounded, 1 at least), curve (\"pert\"; else triangular), done (a percent), held-until (a date: an open item holding it clears that day, so if not started it starts the working day after, as 1.0's engine gates it), after (the ids it starts after the finish of), with (the ids it starts with) and finish-after (FF), finish-with (SF), not-before and finish-by (working dates), and lag (working days, by id: [b : 2]). A completed activity stays at its reported dates when available. Started work runs on from today, explicit remaining-days replacing the progress-derived duration when supplied. When retained is true, remaining work waits for incoming logic and held dates; SS/SF from the retained activity read its historical actual start instead of its resumption; the rest start no sooner than planned and today. Example: network [[[id : \"b\", start : \"2026-12-07\", days : 2, after : [\"a\"]], [id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"] ids gives [\"a\", \"b\"]"
network : [acts cal today |
  n : acts #count, t : (cal index today)
  place : (n times [i | [acts i id, i]] from-pairs)
  many : [a name | if (a has name) [a get name, []]]
  lag-of : [a id | v : (if (a has "lag") [a lag get id, none]), if (v = none) [0, v]]
  links : (n times [i | a : acts i, (many [a, "after"] each [id | [id, 1]]) .. (many [a, "with"] each [id | [id, 0]]) .. (many [a, "finish-after"] each [id | [id, 3]]) .. (many [a, "finish-with"] each [id | [id, 2]]) keep [l | place has (l 1)] each [l | [place get (l 1), i, l 2, lag-of [a, l 1]]]] fold [[], [x y | x .. y]])
  into : (links group [l | l 2]), from : (links group [l | l 1])
  of : [g k | if (g has k) [g get k, []]]
  ps : (n times [i | [p : (of [into, i] each [l | l 1])]])
  level : [lv tries | next : levels-pass [ps, lv], if (next = lv) [lv, if (tries > n) [fail "network: these activities wait on each other in a loop", level [next, tries + 1]]]]
  lv : level [n times [i | 0], 0]
  order : (n times [i | i] sort [x y | lv x < (lv y)])
  new : ((n times [position | [order position, position]]) from-pairs)
  pct-of : [a | if (a has "done") [a done, 0]]
  retain : [a | (a get "retained" else false) and (pct-of a < 100) and ((a get "days" else 0) > 0)]
  fixed-start-edge : [l | (l 3 mod 2 = 0) and (retain (acts (l 1)))]
  [
    ids : (order each [i | acts i id])
    calendar : cal
    today : t
    acts : (order each [i |
      a : acts i, s0 : (cal index (a start)), pct : pct-of a, fixed : (pct >= 100), started : (pct > 0 or (a get "started" else false)), retaining : retain a, left-days : ("{a get "remaining-days" else ""}" number), explicit : (fixed = false and started and (a days > 0) and (left-days != none) and (left-days > 0) and (left-days = (left-days floor))), likely : (if (fixed) [if ((a get "milestone" else false)) [0, a days max 1], if (explicit) [left-days, a days]])
      low : (if (a has "low" and (explicit = false)) [a low min likely, likely * 0.9 + 0.5 floor max 1 min likely]), high : (if (a has "high" and (explicit = false)) [a high max likely, likely * 1.4 + 0.5 floor max likely])
      held : (if (a has "held-until" and (a get "held-until" != "")) [cal index (a get "held-until") max t + 1, 0])
      not-before : (if ((a get "not-before" else "") != "") [cal index (a get "not-before"), 0])
      deadline : (if ((a get "finish-by" else "") != "") [cal index (a get "finish-by"), 1000000000])
      start : (if (fixed) [s0, if (retaining) [t max held max not-before, if (started) [s0 min t, s0 max t max held max not-before]]])
      ins : (if (started and (retaining = false)) [[], of [into, i]]), outs : (of [from, i] keep [l | fixed-start-edge l = false])
      [
        start : start, retained : (if (retaining) [1, 0]), historic : (if (retaining) [s0, 0]), can-hold : (if (fixed = false and (started = false or retaining)) [1, 0]), deadline : deadline, done : (if (fixed) [1, 0]), low : (if (fixed) [likely, low]), likely : likely, high : (if (fixed) [likely, high])
        shape : (if (fixed) [[], if (a has "curve") [a curve match ["pert", pert-table [low, likely, high], any, []], []]])
        left : (if (fixed or explicit) [1, 1 - (pct / 100)]), begun : (if (fixed or retaining) [0, t - start max 0])
        pred : (ins each [l | new (l 1)]), pred-fs : (ins each [l | l 3 + (if (fixed-start-edge l) [4, 0])]), pred-lag : (ins each [l | l 4 + (if (fixed-start-edge l) [cal index (acts (l 1) start), 0])])
        succ : (outs each [l | new (l 2)]), succ-fs : (outs each [l | l 3]), succ-lag : (outs each [l | l 4]), risks : []
      ]
    ])
    risks : []
    cost : [base : 0, per-day : 0, planned : 0]
  ]
]

#length : "length [activity, drawn, added]: the working days an activity of a network takes when its whole length comes out as drawn and risks that fire add days: what's left of it plus those days, rounded to whole days (1 at least, unless a milestone), after the days it has run already (as 1.0's engine). Example: length [[likely : 5, left : 0.5, begun : 2], 4.6, 3] gives 7"
length : [a d add | if (a likely > 0) [a begun + (d * (a left) + add + 0.5 floor max 1), a begun + (add + 0.5 floor)]]
#relation-offset : "Relationship offset in working days, shared by forward, backward and Monte Carlo passes. Type 0 SS, 1 FS, 2 SF, 3 FF; finish events are inclusive, milestones have zero offset. Positive lag delays and negative lag leads. Example: relation-offset [5, 3, 3, 2] gives 4"
relation-offset : [p q kind lag | f : (kind mod 2), e : (kind / 2 floor), p * f - (e * (q - 1 max 0)) - (e * f * (p min 1)) + lag]
#early-starts : "early-starts [acts, days]: each activity's earliest start, a working-day number: no sooner than its start, nor than what it waits for allows (finish to start: the day after that one's finish, plus the lag; start to start: that one's start, plus the lag). acts as network gives them; days, each one's length. Example: early-starts [[[start : 1, pred : [], pred-fs : [], pred-lag : []], [start : 0, pred : [1], pred-fs : [1], pred-lag : [2]]], [3, 4]] gives [1, 6]"
early-starts : [acts days | acts fold [[], [ss a |
  ss .. [a pred count times [j | q : (a pred j), kind : (a pred-fs j), f : (kind mod 2), e : (kind mod 4 / 2 floor), anchor : (kind / 4 floor), p : (days q), d : (days (ss count + 1)), ss q * (1 - anchor) + (p * f) - (e * (d - 1 max 0)) - (e * f * (p min 1)) + (a pred-lag j)] fold [a start, [m x | m max x]]]
]]]
#finish-of : "finish-of [starts, days]: the last working day of any activity or the actual date of a zero-duration milestone. A milestone consumes no working time in the forward pass. Example: finish-of [[1, 6], [3, 4]] gives 9"
finish-of : [es days | es count times [k | es k + (days k - 1 max 0)] fold [es 1 + (days 1 - 1 max 0), [m x | m max x]]]
#late-starts : "late-starts [acts, days, finish]: each activity's latest start that doesn't move the finish, worked back from the last. Example: late-starts [[[succ : [2], succ-fs : [1], succ-lag : [2]], [succ : [], succ-fs : [], succ-lag : []]], [3, 4], 9] gives [1, 6]"
late-starts : [acts days end | late-starts-core [with-deadlines acts, days, end]]
#with-deadlines : "Normalize old numeric fixtures once before a run; real networks already carry the numeric deadline. Example: with-deadlines [[start : 0]] 1 deadline gives 1000000000"
with-deadlines : [acts | if (acts has-any [a | (a has "deadline") = false]) [acts each [a | a .. [deadline : (a get "deadline" else 1000000000)]], acts]]
#late-starts-core : "Numeric backward pass, with a deadline on every activity. Example: late-starts-core [[[deadline : 5, succ : [], succ-fs : [], succ-lag : []]], [3], 9] gives [3]"
late-starts-core : [acts days end |
  n : acts count
  back : (n times [i | i] fold [[], [ls i |
    k : (n + 1 - i)
    a : acts k
    ls .. [a succ count times [j | kind : (a succ-fs j), f : (kind mod 2), e : (kind / 2 floor), p : (days k), d : (days (a succ j)), ls (n + 1 - (a succ j)) - (p * f) + (e * (d - 1 max 0)) + (e * f * (p min 1)) - (a succ-lag j)] fold [(end min (a deadline)) - (days k - 1 max 0), [m x | m min x]]]
  ]])
  n times [i | back (n + 1 - i)]
]
#schedule : "schedule network: the critical path: each activity's early and late start and finish (dates), its float (the working days it can slip without moving the finish) and whether it's critical (no float), with the finish; as working-day numbers too, for drawing (at, an activity's early start, and days, its length; end, the finish; today). Example: schedule (network [[[id : \"a\", start : \"2026-12-07\", days : 3], [id : \"b\", start : \"2026-12-07\", days : 2, after : [\"a\"]], [id : \"c\", start : \"2026-12-07\", days : 1, after : [\"a\"]]], weekdays, \"2026-12-07\"]) activities 3 float gives 1"
schedule : [net |
  acts : net acts, cal : net calendar
  ds : (acts each [a | length [a, a likely, 0]])
  es : early-starts [acts, ds], end : finish-of [es, ds], ls : late-starts [acts, ds, end]
  day : [n | cal date-at n]
  [
    finish : day end, end : end, today : net today
    activities : (acts count times [k | a : acts k, f : (ls k - (es k)), retained : ((a get "retained" else 0) = 1), first : (if (retained) [a historic, es k]), [
      id : (net ids k), at : first, logic-at : es k, logic-days : ds k, retained : retained, resume : (if (retained) [day (es k), ""]), days : (ds k + (es k - first)), remaining : (if (a done = 1) [0, ds k - (a begun)]), start : day first, finish : day (es k + (ds k) - 1 max (es k)), late-start : day (ls k), late-finish : day (ls k + (ds k) - 1 max (ls k)), float : f, critical : (f <= 0)
    ]])
  ]
]

#triangular : "triangular [low, likely, high, u]: the length at u (0 to 1) along the triangle from low to high, highest at likely: its cumulative turned round, as 1.0's engine draws. Example: triangular [2, 4, 8, 0.5] * 1000 floor gives 4535"
triangular : [a m b u | if (b <= a) [m, if (u < (m - a / (b - a))) [a + (u * (b - a) * (m - a) sqrt), b - (1 - u * (b - a) * (b - m) sqrt)]]]
#pert-table : "pert-table [low, likely, high]: PERT's curve (a beta, weighted four to one toward likely) as its cumulative turned round, at 101 evenly spaced points from low to high, for from-table: worked out once, so a draw is two numbers and the straight line between them. Example: pert-table [2, 4, 8] 51 * 1000 floor gives 4254"
pert-table : [lo m hi |
  g : 200, w : (if (hi > lo) [hi - lo, 1]), al : (4 * (m - lo) / w), be : (4 * (hi - m) / w)
  dens : (g times [i | x : (i - 0.5 / g), x ln * al + (1 - x ln * be) exp])
  cum : (dens fold [[0], [c d | c .. [c last + d]]]), total : cum last
  find : [u a b | mid : (a + b / 2 floor), if (a >= b) [a, if (cum (mid + 1) / total < u) [find [u, mid + 1, b], find [u, a, mid]]]]
  at : [u | i : find [u, 1, g], c0 : (cum i / total), c1 : (cum (i + 1) / total), i - 1 + (if (c1 > c0) [u - c0 / (c1 - c0), 0]) / g]
  if (hi <= lo) [[], 101 times [j | lo + (at (j - 1 / 100) * (hi - lo))]]
]
#from-table : "from-table [table, u]: the value at u (0 to 1) in a table of evenly spaced points, on the straight line between the two around it. Example: from-table [[2, 4, 8], 0.75] gives 6"
from-table : [t u | x : (u * (t count - 1)), i : x floor, if (i >= (t count - 1)) [t last, t (i + 1) + (t (i + 2) - (t (i + 1)) * (x - i))]]
#curve : "curve [activity, u]: an activity's whole length at u (0 to 1): from its PERT table when it has one, else triangular from low, likely and high. Example: curve [[low : 2, likely : 4, high : 8, shape : []], 0.5] * 1000 floor gives 4535"
curve : [a u | if (a shape count > 0) [from-table [a shape, u], triangular [a low, a likely, a high, u]]]
#draws : "draws seed: the library's own draws, a cell [run k | …] giving a number between 0 and 1 for each run and each activity, the same every time for the same seed (rounds of squaring modulo the prime 67,108,859: plain arithmetic, so the numbers strategy wasm can run it). 1.0's engine hashes with bit operations, which Sprout has none of; to match its numbers, hand monte-carlo a cell that gives them. Example: draws 7 [3, 2] * 1000 floor gives 243"
draws : [seed | [run k |
  p : 67108859
  h1 : (seed * 7919 + 1234567 mod p)
  h2 : (h1 * h1 + (run * 7) + 1 mod p)
  h3 : (h2 * h2 + (k * 13) + 3 mod p)
  h4 : (h3 * h3 + 99991 mod p)
  h5 : (h4 * h4 + 7 mod p)
  h5 + 0.5 / p
]]
#uncertain-shapes : "Uncertain numbers from shapes (ring 2's gene uncertain gives them their words): tri, pert, ± and normal each give a number that carries sample-count samples, drawn from its curve with the library's own draws (draws seed, at the number's own stream). It keeps where it came from (curve, numbers), its stream and its seed; named and seeded (the gene drawn) give it drawn again. The seed is the page's own unless seeded says: page-seed, which the host gives each page (2026 when it gives none), so a page gives the same answer every run and a what-if rolls the same dice as the real one."
#stream-of : "stream-of name: the number that keeps a name's draws its own (its letters hashed; capitals as small letters), so adding an input never changes another's draws. Example: [stream-of \"pour\", stream-of \"Pour\" = (stream-of \"pour\")] gives [16191597, true]"
stream-of : [name | name small split "" fold [17, [h c | h * 31 + (("abcdefghijklmnopqrstuvwxyz0123456789-. " split c) 1 count) + 1 mod 67108859]]]
#shaped : "shaped [curve, numbers, seed, stream]: an uncertain number drawn from a curve (\"tri\", \"pert\", \"normal\"); without a seed, the page's (page-seed); without a stream, its curve and numbers hashed, so two written the same are the same samples until each is given a name (named). Example: (shaped [\"tri\", [8, 10, 16]]) seed gives 2026"
shaped : [curve ns seed : page-seed, stream : (stream-of "{curve} {ns join " "}") | [#kind : "uncertain", is-certain : false, curve : curve, numbers : ns, stream : stream, seed : seed, samples : shape-samples [curve, ns, seed, stream]]]
#shape-samples : "shape-samples [curve, numbers, seed, stream]: the samples of a curve: for each of sample-count runs, the curve's value at draws seed [run, stream]. A curve of no width is its likely value every time. Example: shape-samples [\"tri\", [8, 10, 16], 2026, 5] count gives 500"
shape-samples : [curve ns seed k | curve match [
  "tri", triangle-samples [ns, sample-count, draws seed, k]
  "pert", (t : pert-table [ns 1, ns 2, ns 3], if (t count = 0) [sample-count times [r | ns 2], table-samples [t, sample-count, draws seed, k]])
  "normal", sample-count times [r | ns 1 + (ns 2 * (normal-at (draws seed [r, k])))]
]]
#triangle-samples : "triangle-samples [[low, likely, high], n, draw, stream]: n samples of the triangle, sample r at draw [r, stream] (numbers in, numbers out, so the numbers strategy wasm runs it). Example: triangle-samples [[2, 4, 8], 2, [r k | r / 4], 1] each [x | x * 1000 floor] gives [3732, 4535]"
triangle-samples : [ns n draw k | n times [r | triangular [ns 1, ns 2, ns 3, draw [r, k]]]]
#table-samples : "table-samples [table, n, draw, stream]: n samples read from a curve's table (pert-table's), sample r at draw [r, stream]. Example: table-samples [[2, 4, 8], 2, [r k | r / 4], 1] gives [3, 4]"
table-samples : [t n draw k | n times [r | from-table [t, draw [r, k]]]]
#three-guesses : "three-guesses [low, likely, high, word]: the three guesses, or an error when they aren't in order. Example: three-guesses [8, 10, 16, \"tri\"] gives [8, 10, 16]"
three-guesses : [lo m hi word | if (lo <= m and (m <= hi)) [[lo, m, hi], fail "{word} [{lo}, {m}, {hi}]: the three are low, likely and high, in that order, each no less than the one before"]]
#tri : "tri [low, likely, high]: an uncertain number from three guesses, a triangle highest at likely (as the schedule draws an activity's days). Example: [tri [8, 10, 16] p50 * 1000 floor, tri [8, 10, 16] odds-under 12] gives [11169, 0.644]"
tri : [lo m hi | shaped ["tri", three-guesses [lo, m, hi, "tri"]]]
#pert : "pert [low, likely, high]: as tri, on PERT's curve (weighted four to one toward likely, so its tails are thinner). Example: pert [8, 10, 16] odds-under 12 gives 0.836"
pert : [lo m hi | shaped ["pert", three-guesses [lo, m, hi, "pert"]]]
#normal-at : "normal-at u: how many standard deviations from the mean a normal curve is at u (0 to 1, neither end): its cumulative turned round (after Peter Acklam's rational approximation, free to use; good to nine digits). Example: [normal-at 0.5, normal-at 0.975 * 1000 floor] gives [0, 1959]"
normal-at : [u |
  tail : [p | q : (p ln * -2) sqrt, -0.007784894002430293 * q - 0.3223964580411365 * q - 2.400758277161838 * q - 2.549732539343734 * q + 4.374664141464968 * q + 2.938163982698783 / (0.007784695709041462 * q + 0.3224671290700398 * q + 2.445134137142996 * q + 3.754408661907416 * q + 1)]
  if (u < 0.02425) [tail u, if (u > 0.97575) [0 - (tail (1 - u)), (
    q : (u - 0.5), r : (q * q)
    -39.69683028665376 * r + 220.9460984245205 * r - 275.9285104469687 * r + 138.357751867269 * r - 30.66479806614716 * r + 2.506628277459239 * q / (-54.47609879822406 * r + 161.5858368580409 * r - 155.6989798598866 * r + 66.80131188771972 * r - 13.28068155288572 * r + 1)
  )]]
]
#normal : "normal [mean, sd]: an uncertain number on the bell curve, sd its standard deviation (0 or more): two thirds of it within one sd of the mean, and no end either side, so it can go below 0. Example: normal [100, 15] p50 + 0.5 floor gives 101"
normal : [m sd | if (sd >= 0) [shaped ["normal", [m, sd]], fail "normal [{m}, {sd}]: the second number is the standard deviation, 0 or more"]]
#risk-chance : "risk-chance likelihood: a risk's likelihood (1 to 5, as CORE's risks give it) as its chance in a run: the middle of each fifth (1.0's forecast). Example: risk-chance 3 gives 0.5"
risk-chance : [p | p match [1, 0.1, 2, 0.3, 3, 0.5, 4, 0.7, 5, 0.9, any, 0]]
#hedge : "hedge [network, risks, cost]: the network with what may go wrong and what time costs (Hedge, decision 65). risks: each [id, chance (0 to 1), days, cost, on (an activity's id, or \"\" for the finish itself)], taken in order of id as 1.0's engine takes them, so risk j is drawn at draw [run, activities + j] (one on an activity done adds nothing, as in 1.0); the network keeps them as numbers only, four a risk (chance, days, cost, and on: the activity's place, 0 for the finish), so the numbers strategy wasm runs the runs; cost: [base (the budget or its forecast), per-day (what a working day later costs), planned (the finish planned, a date)]. Example: hedge [network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"], [[id : \"r\", chance : 0.5, days : 2, cost : 100, on : \"a\"]], [base : 0, per-day : 0, planned : \"2026-12-09\"]] risks gives [0.5, 2, 100, 1]"
hedge : [net rs money |
  n : (net acts count), sorted : (rs sort [a b | a id < (b id)])
  place : (n times [k | [net ids k, k]]) from-pairs
  on : (sorted each [r | if (place has (r on)) [place get (r on), 0]])
  net .. [
    acts := (n times [k | a : (net acts k), a .. [risks := (if (a done = 1) [[], (on count times [j | j]) keep [j | on j = k]])]])
    risks := (sorted count times [j | r : sorted j, [r chance, r days, r cost, on j]] fold [[], [a b | a .. b]])
    cost := [base : money base, per-day : money per-day, planned : (net calendar index (money planned))]
  ]
]
#fired : "fired [risks, n, run, draw]: the days each risk adds in that run (risks as hedge keeps them, four numbers a risk): its days when its draw (draw [run, n + j], n the network's activities) comes under its chance, else 0. Example: fired [[0.5, 3, 0, 1, 0.1, 9, 0, 0], 1, 1, [r k | 0.3]] gives [3, 0]"
fired : [rs n r draw | rs count / 4 times [j | if (draw [r, n + j] < (rs (j * 4 - 3))) [rs (j * 4 - 2), 0]]]
#run-lengths : "run-lengths [acts, risks, run, draw]: each activity's working days in that run, its curve at its draw with the days of its risks that fire; and one more at the end: the days of the risks on the finish itself that fire. Example: run-lengths [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [1]]], [0.5, 3, 0, 1, 0.5, 2, 0, 0], 1, [r k | 0.25]] gives [7, 2]"
run-lengths : [acts rs r draw |
  n : acts count, f : fired [rs, n, r, draw]
  (n times [k | a : acts k, length [a, curve [a, draw [r, k]], a risks fold [0, [s j | s + (f j)]]]]) .. [f count times [j | if (rs (j * 4) < 1) [f j, 0]] fold [0, [s x | s + x]]]
]
#monte-carlo : "monte-carlo [acts, risks, runs, draw]: the finish (a working-day number) of each of so many runs, each activity's length drawn from its curve at draw [run, activity] with its risks that fire (run-lengths), then the forward pass, then the days of risks on the finish itself. Example: monte-carlo [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [], pred : [], pred-fs : [], pred-lag : []]], [], 2, [r k | r / 4]] gives [3, 4]"
monte-carlo : [acts rs runs draw | runs times [r |
  ds : run-lengths [acts, rs, r, draw]
  finish-of [early-starts [acts, ds], ds] + (ds last)
]]
#risk-costs : "risk-costs [risks, n, runs, draw]: in each run, what the risks that fire cost (the same draws as monte-carlo). Example: risk-costs [[0.5, 3, 100, 0], 1, 2, [r k | r / 4]] gives [100, 0]"
risk-costs : [rs n runs draw | runs times [r | rs count / 4 times [j | if (draw [r, n + j] < (rs (j * 4 - 3))) [rs (j * 4 - 1), 0]] fold [0, [s x | s + x]]]]
#activity-odds : "activity-odds [acts, risks, runs, draw]: how each activity fares in the runs (the same draws as monte-carlo), as counts in one cell of numbers, 65 for each activity: the runs it was critical in (no float, against the finish before the days of risks on the finish itself: 1.0 counts those days as everyone's float, so the last activity seldom looked critical), then how many finished 16 or more working days before its early finish in the plan without draws, 15 before, … on it, … 47 or more after (1.0's engine's finish spread). Example: activity-odds [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [], pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [], 2, [r k | r / 4]] keep [x | x > 0] gives [2, 1, 1]"
activity-odds : [acts rs runs draw | activity-odds-core [with-deadlines acts, rs, runs, draw]]
#activity-odds-core : "Fused numeric run over normalized deadline-bearing activities: same counts as activity-odds. Example: activity-odds-core [[[start : 0, deadline : 1000000000, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, risks : [], pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [], 2, [r k | r / 4]] keep [x | x > 0] gives [2, 1, 1]"
activity-odds-core : [acts rs runs draw |
  n : acts count, d0 : (n times [k | length [acts k, acts k likely, 0]]), e0 : early-starts [acts, d0]
  runs times [r | r] fold [n * 65 times [i | 0], [h r |
    ds : run-lengths [acts, rs, r, draw], es : early-starts [acts, ds], ls : late-starts-core [acts, ds, finish-of [es, ds]]
    h count times [i | k : (i - 1 / 65 floor + 1), b : (i - 1 mod 65), v : (es k + (ds k - 1 max 0) - (e0 k + (d0 k - 1 max 0)) + 16 max 0 min 63), h i + (if (b < 1) [if (ls k - (es k) <= 0) [1, 0], if (b - 1 < v) [0, if (b - 1 > v) [0, 1]]])]
  ]]
]
#odds-of : "odds-of [counts, acts, calendar]: what activity-odds counted, said: for each activity, how often it was critical (0 to 1) and the dates by which half and four in five of the runs finished it. Example: odds-of [[1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1] .. (47 times [i | 0]), [[start : 0, likely : 1, left : 1, begun : 0, pred : [], pred-fs : [], pred-lag : []]], weekdays] 1 p50 gives 1969-12-29"
odds-of : [h acts cal |
  n : acts count, d0 : (n times [k | length [acts k, acts k likely, 0]]), e0 : early-starts [acts, d0]
  n times [k |
    o : (k - 1 * 65), runs : (64 times [b | h (o + 1 + b)] fold [0, [s x | s + x]])
    by : [q | (64 times [b | b]) fold [[0, 0], [m b | c : (m 1 + (h (o + 1 + b))), if (m 2 > 0) [m, [c, if (c >= (q * runs)) [b, 0]]]]] 2]
    day : [bucket | cal date-at (e0 k + (d0 k) - 1 max (e0 k) + bucket - 17)], four-in-five : by 0.8
    [critical : (h (o + 1) / (runs max 1)), p50 : day (by 0.5), p80 : day four-in-five, beyond : (four-in-five = 64)]
  ]
]
#forecast-said : "forecast-said [calendar, finishes, costs]: what runs say: the P10, P50, P80 and P90 finish (one in ten, half, four in five and nine in ten of the runs finish by them; finishes are working-day numbers), the same for the cost to the dollar, how sure each P80 is (band: plus or minus, the 95% interval's half width, 1.0's), and the runs. Example: forecast-said [weekdays, [1, 2, 3, 4], [10, 20, 30, 40]] cost p80 gives 40"
forecast-said : [cal fs cs |
  f : (fs quantiles [0.1, 0.5, 0.8, 0.9]), m : (cs quantiles [0.1, 0.5, 0.8, 0.9]), day : [x | cal date-at (x at)], money : [x | x at + 0.5 floor]
  [
    p10 : day (f 1), p50 : day (f 2), p80 : day (f 3), p90 : day (f 4), band : (f 3 band), runs : fs count
    cost : [p10 : money (m 1), p50 : money (m 2), p80 : money (m 3), p90 : money (m 4), band : (m 3 band)]
  ]
]
#forecast : "forecast [network, runs, draw]: when it finishes and what it costs, run after run (the network as hedge gives it, or as network does: no risks, no cost): forecast-said's P10 to P90 of both, with each run's finish (finishes) and cost (costs). Example: forecast [network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"], 10, draws 1] p80 gives 2026-12-10"
forecast : [net runs draw |
  rs : net risks, c : net cost, fs : monte-carlo [net acts, rs, runs, draw], extra : risk-costs [rs, net acts count, runs, draw]
  cs : (runs times [r | c base + (extra r) + (c per-day * (fs r - (c planned)))])
  forecast-said [net calendar, fs, cs] .. [finishes : fs, costs : cs]
]

#hedge-inputs : "What goes into the runs (Hedge): CORE's own records turned into hedge's risks and network's held-until, by 1.0's rules (workspace/forecast.js, workspace/schedule.js and procedure-07, Log every constraint). Weather isn't in yet: 1.0 draws its thirty years with bit operations."
#bears-on : "bears-on [record, activities]: the activities a record bears on (one step: the activities it names, those in a work package it names or is, by its links, from, wbs, cwp and pwp; holds-through goes on through a component or a requirement), earliest start first. Example: bears-on [[id : \"rfi-1\", links : \"a, w\"], [[id : \"a\", start : \"2027-04-20\", wbs : \"\"], [id : \"b\", start : \"2027-04-19\", wbs : \"w\"], [id : \"c\", start : \"2027-04-18\", wbs : \"\"]]] each [a | a id] gives [\"b\", \"a\"]"
bears-on : [r acts |
  f : [k | v : (r get k), if (v = none) ["", "{v}"]]
  named : (link-ids r) .. ((["wbs", "cwp", "pwp"] each f) keep [i | i != ""]), packages : named .. [r id]
  acts keep [a | w : (a get "wbs"), (named keep [i | i = (a id)] count > 0) or (w != none and (w != "") and (packages keep [i | i = w] count > 0))] sort [x y | x start < (y start)]
]
#holds-work : "holds-work [kind, record]: whether an open record of that kind holds the work it bears on, as procedure-07 (Log every constraint) says: an RFI open or in draft, a submittal not approved, a permit not issued, materials ordered and not all here or on hold, late or not ordered, a design package not issued for construction or tender, a requirement not met (not a need), an issue open, a commitment on hold, late, in tender or pending, an installation work package constrained. Example: [holds-work [\"rfis\", [status : \"Open\"]], holds-work [\"submittals\", [status : \"Approved\"]]] gives [true, false]"
holds-work : [kind r |
  v : (r get "status"), s : (if (v = none) ["", "{v}"]), has-any : [ws | ws keep [w | s includes w] count > 0]
  n : [f | v : (r get f), if (v = none or (v = "")) [none, v]]
  kind match [
    "rfis", has-any ["Open", "Draft"], "submittals", s != "Approved", "permits", s != "Issued"
    "inventory", (n "ordered" != none and (n "received" = none or (n "received" < (n "ordered")))) or (has-any ["On hold", "Late", "Not ordered"])
    "packages", (has-any ["Issued for construction", "Issued for tender"]) = false
    "requirements", s includes "Not met" and ((r id split "need-") 1 != ""), "issues", s = "Open"
    "commitments", has-any ["On hold", "Late", "In tender", "Pending"], "wbs", r get "type" = "IWP" and (s = "Constrained")
    any, false
  ]
]
#needed-by : "needed-by [kind, record]: the day an open item clears in the runs: its own Expected to clear, else the day it's needed by for its kind (1.0's forecast: an RFI's or a submittal's or an issue's due, materials' need, a design package's forecast, a permit's expected); \"\" when it has neither (a dark item: no date is invented for it). Example: needed-by [\"inventory\", [need : \"2027-04-26\", expected : \"\"]] gives 2027-04-26"
needed-by : [kind r | e : (r get "expected"), d : (r get (kind match ["rfis", "due", "submittals", "due", "issues", "due", "inventory", "need", "packages", "forecast", "permits", "expected", any, "expected"])), if (e != none and (e != "")) [e, if (d = none) ["", "{d}"]]]
#holds-through : "holds-through [record, activities, kinds]: the activities a record holds and through what, following the links the records carry one step: those it bears on itself (bears-on), then those that build a component it names (the component's activity), then those that build a component of a requirement it names; kinds is [components : records, requirements : records] (either may be missing). Each [id, by (the ids it goes through; none when it names the activity or its work package itself)], earliest start first, each activity once, by the first way found. Example: holds-through [[id : \"rfi-1\", links : \"component-stair\"], [[id : \"a\", start : \"2027-04-20\", wbs : \"\"]], [components : [[id : \"component-stair\", activity : \"a\"]]]] 1 by gives [\"component-stair\"]"
holds-through : [r acts ks |
  of : [k | ks get k else []], ids : link-ids r
  built : [names by | of "components" keep [c | (c id) is-in names and (c get "activity" else "" != "")] each [c | [id : c activity, by : by .. [c id]]]]
  ways : (bears-on [r, acts] each [a | [id : a id, by : []]]) .. (built [ids, []]) .. (of "requirements" keep [q | (q id) is-in ids] each [q | built [link-ids q, [q id]]] fold [[], [a b | a .. b]])
  acts keep [a | ways has-any [w | w id = (a id)]] sort [x y | x start < (y start)] each [a | ways find [w | w id = (a id)]]
]
#holds-through-indexed : "The open-item join indexes component and requirement IDs once. It chooses only cited rows, in original row order, so the first reason and every hold stay identical to holds-through. Example: holds-through-indexed [[id : \"rfi-1\", links : \"component-stair\"], [[id : \"a\", start : \"2027-04-20\", wbs : \"\"]], [[id : \"component-stair\", activity : \"a\"]], [], [component-stair : 1], []] 1 by gives [\"component-stair\"]"
holds-through-indexed : [r acts components requirements c-index q-index |
  pick : [names index rows | (names keep [name | index has name] each [name | index get name] unique sort [a b | a < b]) each [position | rows position]]
  ids : link-ids r
  built : [names by | pick [names, c-index, components] keep [c | c get "activity" else "" != ""] each [c | [id : c activity, by : by .. [c id]]]]
  ways : (bears-on [r, acts] each [a | [id : a id, by : []]]) .. (built [ids, []]) .. (pick [ids, q-index, requirements] each [q | built [link-ids q, [q id]]] fold [[], [a b | a .. b]])
  acts keep [a | ways has-any [w | w id = (a id)]] sort [x y | x start < (y start)] each [a | ways find [w | w id = (a id)]]
]
#open-items : "open-items [kinds, activities]: the open items holding these activities, whatever their kind: kinds is [kind : records, …] (with components, when given, an item is found through a component too: holds-through); each item [id, kind, date (needed-by), holds (the ids of the activities not done it holds), by (for each of those, the ids it holds it through)], by id. Example: open-items [[rfis : [[id : \"rfi-1\", status : \"Open\", due : \"2027-04-22\", links : \"a\"]]], [[id : \"a\", start : \"2027-04-20\", pct : 0, wbs : \"\"]]] 1 holds gives [\"a\"]"
open-items : [ks acts |
  open : (acts keep [a | a pct = "" or (a pct < 100)])
  place : (try [(open count times [position | [open position id, position]]) from-pairs] get "ok")
  package : (try [open count times [position | position] keep [position | open position get "wbs" else "" != ""] group [position | open position wbs]] get "ok")
  components : (ks get "components" else []), requirements : (ks get "requirements" else [])
  c-index : (try [(components count times [k | [components k id, k]]) from-pairs] get "ok")
  q-index : (try [(requirements count times [k | [requirements k id, k]]) from-pairs] get "ok")
  built : (if (place = none) [[], components keep [component | place has (component get "activity" else "")] each [component | place get (component activity)] unique])
  near : [record |
    value : [field | found : (record get field), if (found = none) ["", "{found}"]]
    named : (link-ids record) .. ((["wbs", "cwp", "pwp"] each value) keep [name | name != ""])
    places : built .. (named keep [name | place has name] each [name | place get name]) .. ((named .. [record id]) keep [name | package has name] fold [[], [joined name | joined .. (package get name)]])
    places sort [one other | one < other] fold [[], [kept position | if (kept count > 0 and (kept last = position)) [kept, kept .. [position]]]] each [position | open position]
  ]
  -- an id or a WBS that can't name a field, or an id given twice, makes no lookup: each record is given every activity, as before
  reach : (if (place = none or (package = none)) [[record | open], near])
  hold : [record | if (c-index = none or (q-index = none)) [holds-through [record, reach record, ks], holds-through-indexed [record, reach record, components, requirements, c-index, q-index]]]
  (ks fields keep [kind | kind != "components"] each [kind | rows : (ks get kind), candidates : (if (kind = "wbs") [rows keep [record | record get "type" = "IWP"], rows]), candidates keep [record | holds-work [kind, record]] each [record | held : hold record, [id : record id, kind : kind, date : needed-by [kind, record], holds : (held each [way | way id]), by : (held each [way | way by])]]] fold [[], [joined more | joined .. more]]) keep [item | item holds count > 0] sort [one other | one id < (other id)]
]
#risks-in : "risks-in [risks, activities]: CORE's risks as hedge takes them (1.0's forecast): those not closed with days or cost, each with its chance (risk-chance of its likelihood p) on the first activity not done it bears on, or on the finish itself (\"\"). Example: risks-in [[[id : \"risk-1\", p : 3, days : 2, cost : 500, status : \"Open\", links : \"a\"]], [[id : \"a\", start : \"2027-04-20\", pct : 0, wbs : \"\"]]] 1 on gives a"
risks-in : [rs acts |
  open : (acts keep [a | a pct = "" or (a pct < 100)]), num : [v | if (v = "" or (v = none)) [0, v]]
  rs keep [r | r status != "Closed" and (num (r days) != 0 or (num (r cost) != 0))] each [r | hit : bears-on [r, open], [id : r id, chance : risk-chance (r p), days : num (r days), cost : num (r cost), on : (if (hit count > 0) [hit 1 id, ""])]]
]
#holding-kinds : "the kinds of record that can hold work (procedure-07's), each read with \"rfis\" records for open-items. Example: holding-kinds 1 gives rfis"
holding-kinds : ["rfis", "submittals", "permits", "inventory", "packages", "requirements", "issues", "commitments", "wbs"]
#cost-basis : "cost-basis [project, activities]: what the forecast's cost rests on (1.0's forecast): base, the project's forecast (or its budget); per-day, what a working day later costs: the likely of its delay's parts that count when someone gave them (time-related costs always, liquidated damages and lost revenue when switched on), else its indirect rate, else worked out by rule: of base, 9% (general conditions) or 65% for temporary facilities serving another project (it has a host), spread over its working days from its start to its finish, to the nearest $10, $10 at least; planned, the latest finish of its activities; day, per-day as a range [low, likely, high]: those parts' own, added up, when someone gave them, else the one figure three times. Example: cost-basis [[budget : 100000, start : \"2027-04-05\", finish : \"2027-04-30\", host : \"\"], [[finish : \"2027-04-30\"]]] per-day gives 450"
cost-basis : [p acts |
  num : [v | if (v = "" or (v = none)) [0, v]], text : [v | if (v = none) ["", v]]
  d : (p get "delay")
  counted : (if (d = none or (d = "")) [[], ["time", "ld", "revenue"] keep [k | c : (d get k), c != none and (k = "time" or (c get "on" = true))] each [k | d get k]])
  given : (counted fold [0, [t c | t + (num (c get "likely"))]])
  low : (counted fold [0, [t c | lk : num (c get "likely"), lo : num (c get "low"), t + (if (lo > 0) [lo min lk, lk])]])
  high : (counted fold [0, [t c | t + (num (c get "high") max (num (c get "likely")))]])
  base : (if (num (p get "forecast") > 0) [p forecast, num (p get "budget")])
  last : (acts fold ["", [m a | if (a finish > m) [a finish, m]]])
  from : (if (text (p get "start") != "") [p start, acts fold ["9999", [m a | if (a start < m) [a start, m]]]]), to : (if (text (p get "finish") != "") [p finish, last])
  wd : (weekdays working-days [from, to]), share : (if (text (p get "host") != "") [0.65, 0.09])
  pd : (if (given > 0) [given, if (num (p get "indirect") > 0) [p indirect, if (base = 0 or (wd = 0)) [0, base * share / wd / 10 + 0.5 floor * 10 max 10]]])
  [base : base, planned : last, per-day : pd, day : (if (given > 0) [[low, given, high], [pd, pd, pd]])]
]
#the-cost-of-waiting : "What waiting costs (the cost of not acting; the owner, 12DEC2026), one definition for PATH, the project home, TODAY and the monthly report. An open item holding work costs nothing a day while the work it holds has float; once that is used up, each working day of waiting moves the finish a day, and costs what a day of delay costs. So for each item: free until a day (the last day it can clear without moving the finish, on the plan with no open item holding anything: an item clearing on a day lets what it holds start the working day after), then so much a day. Today's figure counts only the items past that day, and counts a day once however many of them wait: the finish moves one day a day. The range comes from the runs: each run draws what a day costs (cost-basis's day) and has its own float (the lengths drawn, the risks that fire)."
#float-ends : "float-ends [acts, days, held]: for each open item (held: each [p : the places of the activities not begun it holds]), the last working day it can clear without moving the finish: the day before the earliest late start of those; the finish itself for one holding none. acts as network gives them; days, each one's length. Example: float-ends [[[start : 0, pred : [], pred-fs : [], pred-lag : [], succ : [2], succ-fs : [1], succ-lag : [0]], [start : 0, pred : [1], pred-fs : [1], pred-lag : [0], succ : [], succ-fs : [], succ-lag : []], [start : 0, pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [3, 4, 2], [[p : [2]], [p : [3]], [p : []]]] gives [2, 4, 6]"
float-ends : [acts ds held | float-ends-core [with-deadlines acts, ds, held]]
#float-ends-core : "Numeric hold-release slack using normalized deadlines. Example: float-ends-core [[[start : 0, deadline : 5, pred : [], pred-fs : [], pred-lag : [], succ : [], succ-fs : [], succ-lag : []]], [3], [[p : [1]]]] gives [-1]"
float-ends-core : [acts ds held |
  es : early-starts [acts, ds], end : finish-of [es, ds], ls : late-starts-core [acts, ds, end]
  held each [x | x p fold [end, [m k | m min (ls k - 1)]]]
]
#held-places : "held-places [network, items]: for each open item, the places in the network of the activities it holds that have not begun (one begun is no longer waiting for it), as [p : places]. Example: held-places [network [[[id : \"a\", start : \"2026-12-07\", days : 3, done : 20], [id : \"b\", start : \"2026-12-07\", days : 2]], weekdays, \"2026-12-07\"], [[holds : [\"a\", \"b\", \"x\"]]]] gives [[p : [2]]]"
held-places : [net items | place : (net ids count times [k | [net ids k, k]]) from-pairs, items each [i | [p : (i holds keep [h | place has h] each [h | place get h] keep [k | net acts k done = 0 and (if (net acts k has "can-hold") [(net acts k can-hold = 1), (net acts k left = 1)])])]]]
#wait-runs : "wait-runs [acts, risks, held, day, runs, draw]: what the runs say about waiting, as numbers in one cell (so the numbers strategy wasm runs it, as it does monte-carlo), for each run one more than the items: what a day of delay costs in it (triangular over day, [low, likely, high], at a draw of its own, one past the activities' and the risks'), then each item's float-ends with the run's lengths (the same draws as monte-carlo). acts and risks: of the network with no open item holding anything. Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"], wait-runs [n acts, n risks, [[p : [1]]], [650, 650, 650], 2, [r k | 0.5]] 1) gives 650"
wait-runs : [acts rs held day runs draw | wait-runs-core [with-deadlines acts, rs, held, day, runs, draw]]
#wait-runs-core : "Fused numeric waiting-cost sample, using normalized deadlines. Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"], wait-runs-core [n acts, n risks, [[p : [1]]], [650, 650, 650], 2, [r k | 0.5]] 1) gives 650"
wait-runs-core : [acts rs held day runs draw |
  k : (acts count + (rs count / 4) + 1)
  runs times [r | r] fold [[], [h r | h .. [triangular [day 1, day 2, day 3, draw [r, k]]] .. (float-ends-core [acts, run-lengths [acts, rs, r, draw], held])]]
]
#wait-said : "wait-said [network, items, rows]: what waiting costs, from wait-runs' numbers (kept in it as rows, so more may be joined on and said again; a page that only shows it may drop them). day: what a day of delay costs, P50 and P80. items: each open item with free (the last day it can clear free, on the plan: every activity at its likely length), under-way (nothing it holds is still to begin), costing (today is past free) and p50 and p80, what waiting on it costs a day today (nothing unless costing; then, run by run, the day's cost where the run's float is used up too). today: the same for all of them at once, a day counted once. next: the earliest free day still to come (\"\" when none). Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3], [id : \"b\", start : \"2026-12-07\", days : 1]], weekdays, \"2026-12-08\"], its : [[id : \"rfi-1\", holds : [\"a\"]], [id : \"rfi-2\", holds : [\"b\"]]], w : wait-said [n, its, wait-runs [n acts, n risks, held-places [n, its], [400, 400, 400], 4, draws 1]], [w items each [i | [i free, i costing, i p80]], w today p80, w next]) gives [[[\"2026-12-07\", true, 400], [\"2026-12-09\", false, 0]], 400, \"2026-12-09\"]"
wait-said : [net items rows |
  t : net today, held : held-places [net, items], wide : (items count + 1), n : (rows count / wide)
  plan : float-ends [net acts, net acts each [a | length [a, a likely, 0]], held]
  q : [xs | if (xs count = 0) [[p50 : 0, p80 : 0], (m : (xs quantiles [0.5, 0.8]), [p50 : (m 1 at), p80 : (m 2 at)])]]
  late : (items count times [j | j] keep [j | held j p count > 0 and (t > (plan j))])
  waits : [js | n times [r | o : (r - 1 * wide), js fold [0, [m j | if (t > (rows (o + 1 + j))) [rows (o + 1), m]]]]]
  its : (items count times [j | now : (if (j is-in late) [q (waits [j]), [p50 : 0, p80 : 0]]), items j .. [free : (net calendar date-at (plan j)), under-way : (held j p count = 0), costing : (j is-in late), p50 : now p50, p80 : now p80]])
  next : (items count times [j | j] keep [j | held j p count > 0 and (t <= (plan j))] fold ["", [m j | d : (net calendar date-at (plan j)), if (m = "" or (d < m)) [d, m]]])
  day : q (n times [r | rows (r - 1 * wide + 1)]), today : (if (late count = 0) [[p50 : 0, p80 : 0], q (waits late)])
  [rows : rows, runs : n, day : day, today : today, items : its, next : next]
]
#cost-of-waiting : "cost-of-waiting [network, items, day, runs, draw]: what waiting on the open items costs (wait-said of wait-runs): network, the one with no open item holding anything (hedge's, so its risks fire); items as open-items gives them; day, what a day of delay costs as [low, likely, high]. Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-08\"], cost-of-waiting [n, [[id : \"rfi-1\", holds : [\"a\"]]], [300, 400, 600], 50, draws 1] today p80 > 400) gives true"
cost-of-waiting : [net items day runs draw | wait-said [net, items, wait-runs [net acts, net risks, held-places [net, items], day, runs, draw]]]
#money-range : "money-range [p50, p80]: a forecast's range in dollars to the nearest $100, and one figure when both come to the same: never X to X. Example: [money-range [18170, 20260], money-range [18000, 18040]] gives [\"$18,200 to $20,300\", \"$18,000\"]"
money-range : [a b | if (a to-the-100 = (b to-the-100)) [a to-the-100, "{a to-the-100} to {b to-the-100}"]]
#wait-line : "wait-line [item, wait]: what waiting on one open item costs, in words (item, one of wait-said's; wait, the whole of it): free until its day, then what a day costs; past it, what a day costs now; no dollars when a day has no cost (several projects in view). Example: (n : network [[[id : \"a\", start : \"2026-12-07\", days : 3], [id : \"b\", start : \"2026-12-07\", days : 1]], weekdays, \"2026-12-08\"], w : cost-of-waiting [n, [[id : \"rfi-1\", holds : [\"a\"]], [id : \"rfi-2\", holds : [\"b\"]]], [400, 400, 400], 4, draws 1], w items each [i | wait-line [i, w]]) gives [\"its float ran out 07DEC2026: $400 a day now\", \"free until 09DEC2026, then $400 a day\"]"
wait-line : [i w |
  known : (w day p80 > 0)
  if (i under-way) ["nothing to wait for: the work it holds has started", if (i costing) ["its float ran out {i free ddmmmyyyy}{if (known) [": {money-range [i p50, i p80]} a day now", ""]}", "free until {i free ddmmmyyyy}{if (known) [", then {money-range [w day p50, w day p80]} a day", ""]}"]]
]
#wait-today : "wait-today wait: today's figure in words, to follow Waiting costs (a heading gives it a capital): what a day of waiting costs today on everything past its float, as a range, or one figure, or that nothing costs today; \"\" when a day has no cost (several projects in view). Example: wait-today [day : [p50 : 400, p80 : 400], today : [p50 : 0, p80 : 0]] gives nothing a day today"
wait-today : [w | if (w day p80 <= 0) ["", if (w today p80 <= 0) ["nothing a day today", "{money-range [w today p50, w today p80]} a day"]]]
#holds-said : "holds-said [item, activities]: what an open item holds and through what, in words: each activity by its name (its id when it isn't among them), with the ids it is held through. Example: holds-said [[holds : [\"a\", \"b\"], by : [[\"component-stair\"], []]], [[id : \"a\", name : \"Stair\"]]] gives holds Stair through component-stair, b"
holds-said : [i acts | "holds {i holds count times [k | a : (acts find [x | x id = (i holds k)]), "{if (a = none) [i holds k, a name]}{if (i by k count = 0) ["", " through {i by k join ", "}"]}"] join ", "}"]
#record-kinds : "CORE's kinds of record (workspace/apps.js), each read with \"rfis\" records: what a record's links can name. Example: record-kinds 8 gives rfis"
record-kinds : ["activities", "fleet", "modules", "standards", "factors", "wbs", "requirements", "rfis", "assumptions", "decisions", "packages", "submittals", "time", "actions", "meetings", "issues", "inventory", "permits", "field-reports", "commitments", "changes", "risks", "safety", "punch", "lessons", "sops", "orgs", "contacts", "opportunities", "interactions", "library", "deliverables", "flex-jobs", "documents"]
#link-ids : "link-ids record: the ids a record names, CORE's way: what it came from, then its links (written as an array of whole values or \"rfi-002, requirement-201\"), each once. Example: link-ids [from : \"meeting-13\", links : \"rfi-002, requirement-201\"] gives [\"meeting-13\", \"rfi-002\", \"requirement-201\"]"
link-ids : [r | ( ["from", "links"] each [f | v : (r get f else ""), t : "{v}", got : (if (v = t) [t split ",", (try [v each [x | "{x}"]] get "ok" else [])]), got each [x | x words join " "] ] fold [[], [a b | a .. b]]) keep [t | t != ""] unique]
#links-to : "links-to [records, r]: the records r names (link-ids), in its order; an id no record has comes as [id : …] alone (CORE's components live in the model). Example: links-to [[[id : \"a\", title : \"A\"]], [links : \"a, b\"]] each [x | x get \"title\"] gives [\"A\", [#none : true]]"
links-to : [rs r | link-ids r each [i | found : (rs keep [x | x id = i]), if (found count > 0) [found 1, [id : i]]]]
#linked-from : "linked-from [records, id]: the records that name that id (CORE's Linked from: worked out each time, never stored). Example: linked-from [[[id : \"a\", links : \"b\"], [id : \"c\", from : \"b\"], [id : \"d\"]], \"b\"] each [x | x id] gives [\"a\", \"c\"]"
linked-from : [rs id | rs keep [x | link-ids x keep [i | i = id] count > 0]]
#link-refusal : "link-refusal [all, record, other]: why the id other can't be linked from the record, CORE's way (no record in all has it, it is the record itself, or the record links to it already), else \"\". Example: [link-refusal [[[id : \"a\"], [id : \"b\"]], [id : \"a\", links : \"b\"], \"b\"], link-refusal [[[id : \"a\"]], [id : \"a\"], \"c\"], link-refusal [[[id : \"a\"], [id : \"b\"]], [id : \"a\"], \"b\"]] gives [\"a links to b already.\", \"There is no other record called c to link to.\", \"\"]"
link-refusal : [all record other | if (all keep [x | x id = other] count = 0 or (other = (record id))) ["There is no other record called {other} to link to.", if (other is-in (link-ids record)) ["{record id} links to {other} already.", ""]]]
#link-added : "link-added [record, other]: the record with the id other added to its own links (CORE's \"a, b\"). Example: [(link-added [[links : \"a\"], \"b\"]) links, (link-added [[id : \"c\"], \"b\"]) links] gives [\"a, b\", \"b\"]"
link-added : [record other | was : (record get "links" else ""), val : (if (was = "{was}") [if (was words count = 0) [other, "{was}, {other}"], was .. [other]]), if (record has "links") [record .. [links := val], record .. [links : val]]]
#link-taken-off : "link-taken-off [record, other]: the record with the id other taken out of its own links (what it came from stays). Example: (link-taken-off [[links : \"a, b, c\"], \"b\"]) links gives a, c"
link-taken-off : [record other | was : (record get "links" else ""), val : (if (was = "{was}") [was split "," each [i | i words join " "] keep [i | i != "" and (i != other)] join ", ", was keep [i | "{i}" words join " " != other]]), if (record has "links") [record .. [links := val], record .. [links : val]]]
#own-links : "own-links record: the ids in the record's own links, the ones that can be taken off (not what it came from). Example: own-links [from : \"m\", links : \"a, b\"] gives [\"a\", \"b\"]"
own-links : [record | link-ids (record without "from")]
#changed-fields : "changed-fields [before, after, labels]: what changed from one version of a record to the next, as sentences (CORE's Status: Open → Answered); a field is called by its label in labels, else its name with a capital; nothing shows as —, a date as 26APR2027; links say what was linked or taken off; the log's own logged and logged-by are left out; in the order of the fields' names. Example: changed-fields [[status : \"Open\", due : \"\"], [status : \"Answered\", due : \"2027-04-26\"], [status : \"Status\"]] gives [\"Due: — → 26APR2027\", \"Status: Open → Answered\"]"
changed-fields : [a b labels |
  shown : [v | if (v = none or (v = "")) ["—", "{v}" ddmmmyyyy]]
  ids : [r | link-ids (r without "from")]
  said : [f | l : (labels get f), if (f = "links") [((ids b) keep [i | (ids a) keep [j | j = i] count = 0] each [i | "Linked to {i}"]) .. ((ids a) keep [i | (ids b) keep [j | j = i] count = 0] each [i | "Link to {i} taken off"]), ["{if (l = none) [f capitalized, l]}: {shown (a get f)} → {shown (b get f)}"]]]
  b fields keep [f | f != "logged" and (f != "logged-by") and (a get f != (b get f))] fold [[], [x f | x .. (said f)]]
]
#history-of : "history-of [versions, labels]: a record's history from the change log (the host's history: each version with logged, its date and time, and logged-by, who; logged \"\" for one this page has just kept), newest first, each [when, who, what]: the first version says Added, each later one what changed (changed-fields). Example: history-of [[[id : \"a\", status : \"Open\", logged : \"2027-04-12 09:30\", logged-by : \"\"], [id : \"a\", status : \"Closed\", logged : \"\", logged-by : \"Rui Costa\"]], []] each [h | [h when, h who, h what]] gives [[\"just now\", \"Rui Costa\", [\"Status: Open → Closed\"]], [\"12APR2027 09:30\", \"\", [\"Added\"]]]"
history-of : [vs labels |
  n : vs count
  when : [v | t : (if (v get "logged" = none) ["", v logged]), if (t words count = 0) ["just now", t ddmmmyyyy-time]]
  (n times [k | i : (n + 1 - k), v : vs i, [when : when v, who : (if (v get "logged-by" = none) ["", v get "logged-by"]), what : (if (i = 1) [["Added"], changed-fields [vs (i - 1), v, labels]])]]) keep [h | h what count > 0]
]
#change-said : "change-said [id, before, after, who]: one change to a record in a line (what changed since, a receipt: the editor's changes as sentences, for records). [] is a version that isn't there (added, or taken out); a record is called by its name, else its id; a new status says itself, a finish moved says by how many working days, else the first of changed-fields says it, with how many more. Example: change-said [\"rfi-004\", [id : \"rfi-004\", status : \"Open\"], [id : \"rfi-004\", status : \"Answered\"], \"Aiko Tanaka\"] gives rfi-004 answered by Aiko Tanaka"
change-said : [id a b who |
  r : (if (b get "id" = none) [a, b])
  name : (if (r get "name" = none or (r get "name" = "")) [id, r name])
  by : (if (who = "") ["", " by {who}"])
  moved : [f t | n : (if (t > f) [weekdays working-days [f, t], weekdays working-days [t, f]] - 1), "{n} {if (t > f) ["more", "fewer"]} working day{if (n = 1) ["", "s"]}"]
  said : [fs | if (fs count = 0) ["no change", "{fs 1}{if (fs count > 1) [" and {fs count - 1} more", ""]}"]]
  if (a get "id" = none) ["{name} added{by}", if (b get "id" = none) ["{name} taken out{by}",
    if (b get "status" != none and (a get "status" != (b status)) and (b status != "")) ["{name} {b status small}{by}",
      if (b get "finish" != none and (a get "finish" != none) and (a finish != (b finish)) and (a finish != "") and (b finish != "")) ["{name}: {moved [a finish, b finish]}{by}", "{name}: {said (changed-fields [a, b, []])}{by}"]]]]
]

#the-org-chart : "The org chart (decision 103): a position is its own record (id, project or none for the company, title, reports-to: another position's id or none at the top, held-by: a contact's id or none when vacant, held-from, held-to). Structure and who holds what, never a ranking. Who may approve follows it; a delegation is a grants record (from a position, to a contact, what for, project, starts, ends; decision 59's shape), honoured while in date."
#position-of : "position-of [positions, contact, project]: the position a person (a contact's id) holds on a project, else the one they hold for the company (no project), else none. Example: (position-of [[[id : \"a\", project : \"\", held-by : \"c-1\"], [id : \"b\", project : \"p\", held-by : \"c-1\"]], \"c-1\", \"p\"]) id gives b"
position-of : [ps c proj |
  mine : (ps keep [x | x get "held-by" = c])
  here : (mine keep [x | x get "project" else "" = proj]), ours : (mine keep [x | x get "project" else "" = ""])
  if (here count > 0) [here 1, if (ours count > 0) [ours 1, none]]
]
#chain-above : "chain-above [positions, id]: the ids of the positions above one, nearest first, following reports-to; it stops at the top, at an id no position has, and where the chain would come back on itself. Example: chain-above [[[id : \"a\", reports-to : \"\"], [id : \"b\", reports-to : \"a\"], [id : \"c\", reports-to : \"b\"]], \"c\"] gives [\"b\", \"a\"]"
chain-above : [ps id | ps fold [[], [seen x |
  at : (if (seen count = 0) [id, seen last]), p : (ps keep [y | y id = at])
  above : (if (p count = 0) ["", p 1 get "reports-to" else ""])
  if (above = "" or (above = id) or (above is-in (seen)) or (ps keep [y | y id = above] count = 0)) [seen, seen .. [above]]]]]
#would-loop : "would-loop [positions, id, boss]: whether the position id reporting to boss would make a loop: to itself, or to one that reports up to it. Example: (ps : [[id : \"a\", reports-to : \"\"], [id : \"b\", reports-to : \"a\"]], [would-loop [ps, \"a\", \"b\"], would-loop [ps, \"b\", \"a\"], would-loop [ps, \"a\", \"a\"]]) gives [true, false, true]"
would-loop : [ps id boss | boss = id or (id is-in (chain-above [ps, boss]))]
#supervisor-of : "supervisor-of [positions, id]: the position that supervises one: the first above it that someone holds, walking up past vacancies; none when nobody above holds one. Example: (supervisor-of [[[id : \"a\", reports-to : \"\", held-by : \"c-1\"], [id : \"b\", reports-to : \"a\", held-by : \"\"], [id : \"c\", reports-to : \"b\", held-by : \"c-3\"]], \"c\"]) id gives a"
supervisor-of : [ps id | held : (chain-above [ps, id] each [i | ps find [y | y id = i]] keep [x | x get "held-by" else "" != ""]), if (held count = 0) [none, held 1]]
#grants-from : "grants-from [grants, position, what, project, today]: the delegations a position has made that are in date: from that position, for that (what, as \"time approval\"), on that project (a grant with no project covers every one), today on or after starts and on or before ends (no ends: until it's taken back). Example: grants-from [[[id : \"g-1\", from : \"a\", to : \"c-2\", what : \"time approval\", project : \"p\", starts : \"2027-04-12\", ends : \"2027-04-30\"], [id : \"g-2\", from : \"a\", to : \"c-3\", what : \"time approval\", project : \"p\", starts : \"2027-03-01\", ends : \"2027-03-31\"]], \"a\", \"time approval\", \"p\", \"2027-04-19\"] each [g | g id] gives [\"g-1\"]"
grants-from : [gs place job proj today | gs keep [g | till : (g get "ends" else ""), g get "from" = place and (g get "what" = job) and ((g get "project" else "") is-in ["", proj]) and (g get "starts" else "" <= today) and (till = "" or (till >= today))]]
#delegates-of : "delegates-of [grants, position, what, project, today]: the contacts a position has delegated something to, by its grants in date (grants-from), each once. Example: delegates-of [[[from : \"a\", to : \"c-2\", what : \"time approval\", project : \"\", starts : \"2027-04-12\", ends : \"\"]], \"a\", \"time approval\", \"p\", \"2027-04-19\"] gives [\"c-2\"]"
delegates-of : [gs place job proj today | grants-from [gs, place, job, proj, today] each [g | g to] unique]
#approvers : "approvers [positions, grants, contact, project, what, today]: who may approve for a person (a contact's id) on a project, by the org chart: position, the one that supervises theirs (supervisor-of: the first held above it, past vacancies; \"\" when they hold none or nobody above does); holder, the contact holding it; delegates, those it has delegated what to by grants in date (delegates-of), and grants, each of those as [to, id], so an approval can name the grant it was given under; may, the holder and the delegates, never the person themselves. Example: (ps : [[id : \"pm\", project : \"p\", reports-to : \"\", held-by : \"c-1\"], [id : \"super\", project : \"p\", reports-to : \"pm\", held-by : \"\"], [id : \"fore\", project : \"p\", reports-to : \"super\", held-by : \"c-3\"]], a : approvers [ps, [[from : \"pm\", to : \"c-2\", what : \"time approval\", project : \"p\", starts : \"2027-04-12\", ends : \"\"]], \"c-3\", \"p\", \"time approval\", \"2027-04-19\"], [a position, a holder, a may]) gives [\"pm\", \"c-1\", [\"c-1\", \"c-2\"]]"
approvers : [ps gs c proj job today |
  mine : position-of [ps, c, proj]
  over : (if (mine = none) [none, supervisor-of [ps, mine id]])
  if (over = none) [[position : "", holder : "", delegates : [], grants : [], may : []], (given : grants-from [gs, over id, job, proj, today], d : (given each [g | g to] unique), h : (over get "held-by"), [position : over id, holder : h, delegates : d, grants : (given each [g | [to : g to, id : (g get "id" else "")]]), may : (([h] .. d) unique keep [x | x != c])])]
]
