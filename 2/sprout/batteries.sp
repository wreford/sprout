#note : "Sprout's batteries-included library (ring 3): construction and project work. It runs inside the extended library's cell (ext.sp), so it sees every name in rings 1 and 2 and nothing above; a page runs inside this file's cell. Its words come as the catalogue is settled (docs/SPROUT-LIBRARY.md), each when a second app needs it. Each word's #note ends with an example and what it gives, and the suite runs every one."

#is-late : "is-late [record, today]: CORE's rule (workspace/apps.js, late): it has a due date (kept as 2026-12-05), the date has passed, and its status isn't one that ends it (Closed, Done, Answered, Validated, Approved, Approved as noted, Rejected, Resolved, Issued, Met). Example: is-late [[status : \"Open\", due : \"2027-04-12\"], \"2027-04-19\"] gives true"
is-late : [r today | ends : ["Closed", "Done", "Answered", "Validated", "Approved", "Approved as noted", "Rejected", "Resolved", "Issued", "Met"], r due != "" and (r due < today) and (ends keep [e | e = (r status)] count = 0)]

#in-view : "in-view [records, view]: the records CORE shows with view's project in view (CORE's rule, workspace/core.js inProject): everything for ALL; else a record with no project (the company's), the project's own, and for a project its portfolio's shared ones, for a portfolio its projects'. view is what the host's view-of gives: project, projects, portfolios. Example: in-view [[[id : \"a\", project : \"p\"], [id : \"b\", project : \"q\"], [id : \"c\", project : \"\"], [id : \"d\", project : \"f\"]], [project : \"p\", projects : [[id : \"p\", portfolio : \"f\"], [id : \"q\", portfolio : \"g\"]], portfolios : []]] each [r | r id] gives [\"a\", \"c\", \"d\"]"
in-view : [rs v |
  c : v project
  here : v projects keep [p | p id = c]
  ids : if (here count > 0) [[c], v projects keep [p | p get "portfolio" = c] each [p | p id]]
  also : if (here count > 0) [here 1 get "portfolio", c]
  rs keep [r | p : r get "project", c = "ALL" or (p = none) or (p = "") or (p = also) or (ids keep [i | i = p] count > 0)]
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

#the-schedule : "The schedule's core (FMC: when to do what): one working calendar, the critical path, and Monte Carlo over the same network, ported from 1.0's engine (engine/time.js, engine/fmc.js) with its definitions, so both give the same dates. Days are working-day numbers; a network's numbers (early-starts, late-starts, monte-carlo) are plain arithmetic over numbers and cells of numbers, so the numbers strategy wasm can run them."

#ontario-holidays : "ontario-holidays year: the nine statutory holidays of Ontario's Employment Standards Act that year, as day numbers, one on a weekend moved to the Monday or Tuesday after (as 1.0's lab works them out). Collective agreements add their own, such as the Civic Holiday. Example: ontario-holidays 2026 3 date gives 2026-04-03"
ontario-holidays : [y |
  day : [m d | "{y}-{m}-{d}" day-number]
  wd : [n | n + 4 mod 7]
  monday : [m k | first : day [m, 1], first + (8 - (wd first) mod 7) + (k - 1 * 7)]
  observed : [n | n + (wd n match [6, 2, 0, 1, any, 0])]
  a : y mod 19, b : y / 100 floor, c : y mod 100, d : b / 4 floor, e : b mod 4
  f : b + 8 / 25 floor, g : b - f + 1 / 3 floor, h : 19 * a + b - d - g + 15 mod 30
  l : 32 + (2 * e) + (2 * (c / 4 floor)) - h - (c mod 4) mod 7, m : a + (11 * h) + (22 * l) / 451 floor
  easter : day [h + l - (7 * m) + 114 / 31 floor, h + l - (7 * m) + 114 mod 31 + 1]
  may24 : day [5, 24], xmas : day [12, 25]
  [observed (day [1, 1]), monday [2, 3], easter - 2, may24 - (wd may24 + 6 mod 7), observed (day [7, 1]), monday [9, 1], monday [10, 2],
    observed xmas, xmas + (wd xmas match [5, 3, 6, 3, 0, 2, any, 1])]
]

#calendar : "calendar holidays: working days, Monday to Friday, less the holidays given (day numbers). Its words: index date (its working-day number; a day off counts as the working day after it, as 1.0's engine counts them), date-at n (the date of working day n), add [date, n] (n working days after it, or before when n is less than 0), working-days [from, to] (how many, both counted; 0 when to comes first) and is-working date. Example: calendar [] working-days [\"2026-12-04\", \"2026-12-14\"] gives 7"
calendar : [holidays |
  week-index : [n | k : n + 3, k / 7 floor * 5 + (k mod 7 min 5)]
  off : holidays each [h | week-index h] sort [a b | a < b]
  [
    #kind : "calendar"
    holidays : holidays
    index : [date | w : week-index (date day-number), w - (off keep [h | h < w] #count)]
    date-at : [i | go : [w | v : i + (off keep [h | h <= w] #count), if (v = w) [w, go v]], w : go i, k : w / 5 floor, k * 7 + w - (k * 5) - 3 date]
    add : [date n | if (n < 0) [date-at (index date + n), if (n = 0) [date, date-at (index (date day-number + 1 date) + n - 1)]]]
    working-days : [from to | index (to day-number + 1 date) - (index from) max 0]
    is-working : [date | index (date day-number + 1 date) > (index date)]
  ]
]
#weekdays : "the calendar of 1.0's engine: Monday to Friday, no holidays. Example: weekdays add [\"2026-12-04\", 1] gives 2026-12-07"
weekdays : calendar []
#ontario : "ontario [from, to]: the calendar with Ontario's statutory holidays in those years. Example: ontario [2026, 2026] add [\"2026-12-24\", 1] gives 2026-12-29"
ontario : [from to | calendar (to - from + 1 times [i | ontario-holidays (from + i - 1)] fold [[], [a b | a .. b]])]

#levels-pass : "levels-pass [waits, levels]: one pass toward each activity's level (1 more than the highest of those it waits for; 0 for one that waits for none): waits gives, for each, the places of those it waits for (p); one placed before it is read from this pass, the rest from levels. network repeats it until nothing changes, which takes one pass when activities come mostly in order. Example: levels-pass [[[p : [2]], [p : []], [p : [1]]], [0, 0, 0]] gives [1, 0, 2]"
levels-pass : [ps lv | ps fold [[], [nw x | k : nw count + 1, nw .. [x p fold [0, [m q | m max ((if (q < k) [nw q, lv q]) + 1)]]]]]]
#network : "network [activities, calendar, today]: a schedule's activities as numbers, each after what it waits for. An activity: id, start (its planned start, a date), days (working days; 0 a milestone) and, if wanted, low and high (its fastest and slowest, in working days; as 1.0 assumes when not given: 0.9 and 1.4 times days, rounded, 1 at least), curve (\"pert\"; else triangular), done (a percent), after (the ids it starts after the finish of), with (the ids it starts with) and lag (working days, by id: [b : 2]). As in 1.0: one done stays where it was planned, one started runs on from today, the rest start no sooner than their start and today. Example: network [[[id : \"b\", start : \"2026-12-07\", days : 2, after : [\"a\"]], [id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"] ids gives [\"a\", \"b\"]"
network : [acts cal today |
  n : acts #count, t : cal index today
  place : n times [i | [acts i id, i]] from-pairs
  many : [a name | if (a has name) [a get name, []]]
  lag-of : [a id | v : if (a has "lag") [a lag get id, none], if (v = none) [0, v]]
  links : n times [i | a : acts i, (many [a, "after"] each [id | [id, 1]]) .. (many [a, "with"] each [id | [id, 0]]) keep [l | place has (l 1)] each [l | [place get (l 1), i, l 2, lag-of [a, l 1]]]] fold [[], [x y | x .. y]]
  into : links group [l | l 2], from : links group [l | l 1]
  of : [g k | if (g has k) [g get k, []]]
  ps : n times [i | [p : of [into, i] each [l | l 1]]]
  level : [lv tries | next : levels-pass [ps, lv], if (next = lv) [lv, if (tries > n) [fail "network: these activities wait on each other in a loop", level [next, tries + 1]]]]
  lv : level [n times [i | 0], 0]
  order : n times [i | i] sort [x y | lv x < (lv y)]
  new : (n times [k | [order k, k]]) sort [x y | x 1 < (y 1)] each [p | p 2]
  pct-of : [a | if (a has "done") [a done, 0]]
  [
    ids : order each [i | acts i id]
    calendar : cal
    today : t
    acts : order each [i |
      a : acts i, s0 : cal index (a start), pct : pct-of a, likely : if (pct >= 100) [a days max 1, a days]
      low : if (a has "low") [a low min likely, likely * 0.9 + 0.5 floor max 1 min likely], high : if (a has "high") [a high max likely, likely * 1.4 + 0.5 floor max likely]
      fixed : pct >= 100, started : pct > 0
      start : if (fixed) [s0, if (started) [s0 min t, s0 max t]]
      ins : if (started) [[], of [into, i]], outs : of [from, i]
      [
        start : start, low : if (fixed) [likely, low], likely : likely, high : if (fixed) [likely, high]
        shape : if (fixed) [[], if (a has "curve") [a curve match ["pert", pert-table [low, likely, high], any, []], []]]
        left : if (fixed) [1, 1 - (pct / 100)], begun : if (fixed) [0, t - start max 0]
        pred : ins each [l | new (l 1)], pred-fs : ins each [l | l 3], pred-lag : ins each [l | l 4]
        succ : outs each [l | new (l 2)], succ-fs : outs each [l | l 3], succ-lag : outs each [l | l 4]
      ]
    ]
  ]
]

#length : "length [activity, drawn]: the working days an activity of a network takes when its whole length comes out as drawn: what's left of it, rounded to whole days (1 at least, unless a milestone), after the days it has run already (as 1.0's engine). Example: length [[likely : 5, left : 0.5, begun : 2], 4.6] gives 4"
length : [a d | if (a likely > 0) [a begun + (d * (a left) + 0.5 floor max 1), a begun]]
#early-starts : "early-starts [acts, days]: each activity's earliest start, a working-day number: no sooner than its start, nor than what it waits for allows (finish to start: the day after that one's finish, plus the lag; start to start: that one's start, plus the lag). acts as network gives them; days, each one's length. Example: early-starts [[[start : 1, pred : [], pred-fs : [], pred-lag : []], [start : 0, pred : [1], pred-fs : [1], pred-lag : [2]]], [3, 4]] gives [1, 6]"
early-starts : [acts days | acts fold [[], [ss a |
  ss .. [a pred count times [j | q : a pred j, ss q + (days q * (a pred-fs j)) + (a pred-lag j)] fold [a start, [m x | m max x]]]
]]]
#finish-of : "finish-of [starts, days]: the last working day any activity works (a milestone finishes the day before its start, as in 1.0's engine). Example: finish-of [[1, 6], [3, 4]] gives 9"
finish-of : [es days | es count times [k | es k + (days k) - 1] fold [es 1 + (days 1) - 1, [m x | m max x]]]
#late-starts : "late-starts [acts, days, finish]: each activity's latest start that doesn't move the finish, worked back from the last. Example: late-starts [[[succ : [2], succ-fs : [1], succ-lag : [2]], [succ : [], succ-fs : [], succ-lag : []]], [3, 4], 9] gives [1, 6]"
late-starts : [acts days end |
  n : acts count
  back : n times [i | i] fold [[], [ls i |
    k : n + 1 - i
    a : acts k
    ls .. [a succ count times [j | ls (n + 1 - (a succ j)) - (days k * (a succ-fs j)) - (a succ-lag j)] fold [end - (days k) + 1, [m x | m min x]]]
  ]]
  n times [i | back (n + 1 - i)]
]
#schedule : "schedule network: the critical path: each activity's early and late start and finish (dates), its float (the working days it can slip without moving the finish) and whether it's critical (no float), with the finish; as working-day numbers too, for drawing (at, an activity's early start, and days, its length; end, the finish; today). Example: schedule (network [[[id : \"a\", start : \"2026-12-07\", days : 3], [id : \"b\", start : \"2026-12-07\", days : 2, after : [\"a\"]], [id : \"c\", start : \"2026-12-07\", days : 1, after : [\"a\"]]], weekdays, \"2026-12-07\"]) activities 3 float gives 1"
schedule : [net |
  acts : net acts, cal : net calendar
  ds : acts each [a | length [a, a likely]]
  es : early-starts [acts, ds], end : finish-of [es, ds], ls : late-starts [acts, ds, end]
  day : [n | cal date-at n]
  [
    finish : day end, end : end, today : net today
    activities : acts count times [k | f : ls k - (es k), [
      id : net ids k, at : es k, days : ds k, start : day (es k), finish : day (es k + (ds k) - 1 max (es k)), late-start : day (ls k), late-finish : day (ls k + (ds k) - 1 max (ls k)), float : f, critical : f <= 0
    ]]
  ]
]

#triangular : "triangular [low, likely, high, u]: the length at u (0 to 1) along the triangle from low to high, highest at likely: its cumulative turned round, as 1.0's engine draws. Example: triangular [2, 4, 8, 0.5] * 1000 floor gives 4535"
triangular : [a m b u | if (b <= a) [m, if (u < (m - a / (b - a))) [a + (u * (b - a) * (m - a) sqrt), b - (1 - u * (b - a) * (b - m) sqrt)]]]
#pert-table : "pert-table [low, likely, high]: PERT's curve (a beta, weighted four to one toward likely) as its cumulative turned round, at 101 evenly spaced points from low to high, for from-table: worked out once, so a draw is two numbers and the straight line between them. Example: pert-table [2, 4, 8] 51 * 1000 floor gives 4254"
pert-table : [lo m hi |
  g : 200, al : 4 * (m - lo) / (hi - lo), be : 4 * (hi - m) / (hi - lo)
  dens : g times [i | x : i - 0.5 / g, x ln * al + (1 - x ln * be) exp]
  cum : dens fold [[0], [c d | c .. [c last + d]]], total : cum last
  find : [u a b | mid : a + b / 2 floor, if (a >= b) [a, if (cum (mid + 1) / total < u) [find [u, mid + 1, b], find [u, a, mid]]]]
  at : [u | i : find [u, 1, g], c0 : cum i / total, c1 : cum (i + 1) / total, i - 1 + (if (c1 > c0) [u - c0 / (c1 - c0), 0]) / g]
  if (hi <= lo) [[], 101 times [j | lo + (at (j - 1 / 100) * (hi - lo))]]
]
#from-table : "from-table [table, u]: the value at u (0 to 1) in a table of evenly spaced points, on the straight line between the two around it. Example: from-table [[2, 4, 8], 0.75] gives 6"
from-table : [t u | x : u * (t count - 1), i : x floor, if (i >= (t count - 1)) [t last, t (i + 1) + (t (i + 2) - (t (i + 1)) * (x - i))]]
#curve : "curve [activity, u]: an activity's whole length at u (0 to 1): from its PERT table when it has one, else triangular from low, likely and high. Example: curve [[low : 2, likely : 4, high : 8, shape : []], 0.5] * 1000 floor gives 4535"
curve : [a u | if (a shape count > 0) [from-table [a shape, u], triangular [a low, a likely, a high, u]]]
#draws : "draws seed: the library's own draws, a cell [run k | …] giving a number between 0 and 1 for each run and each activity, the same every time for the same seed (rounds of squaring modulo the prime 67,108,859: plain arithmetic, so the numbers strategy wasm can run it). 1.0's engine hashes with bit operations, which Sprout has none of; to match its numbers, hand monte-carlo a cell that gives them. Example: draws 7 [3, 2] * 1000 floor gives 243"
draws : [seed | [run k |
  p : 67108859
  h1 : seed * 7919 + 1234567 mod p
  h2 : h1 * h1 + (run * 7) + 1 mod p
  h3 : h2 * h2 + (k * 13) + 3 mod p
  h4 : h3 * h3 + 99991 mod p
  h5 : h4 * h4 + 7 mod p
  h5 + 0.5 / p
]]
#monte-carlo : "monte-carlo [acts, runs, draw]: the finish (a working-day number) of each of so many runs, each activity's length drawn from its curve at draw [run, activity], then the forward pass. Example: monte-carlo [[[start : 0, low : 2, likely : 4, high : 8, shape : [], left : 1, begun : 0, pred : [], pred-fs : [], pred-lag : []]], 2, [r k | r / 4]] gives [3, 4]"
monte-carlo : [acts runs draw | runs times [r |
  ds : acts count times [k | length [acts k, curve [acts k, draw [r, k]]]]
  finish-of [early-starts [acts, ds], ds]
]]
#forecast : "forecast [network, runs, draw]: when it finishes, run after run: the P50 and P80 finish dates (half the runs, and four in five, finish by them) and each run's finish. Example: forecast [network [[[id : \"a\", start : \"2026-12-07\", days : 3]], weekdays, \"2026-12-07\"], 10, draws 1] p80 gives 2026-12-10"
forecast : [net runs draw | fs : monte-carlo [net acts, runs, draw], [p50 : net calendar date-at (fs percentile 0.5), p80 : net calendar date-at (fs percentile 0.8), finishes : fs]]
#record-kinds : "CORE's kinds of record (workspace/apps.js), each read with \"rfis\" records: what a record's links can name. Example: record-kinds 8 gives rfis"
record-kinds : ["activities", "fleet", "modules", "standards", "factors", "wbs", "requirements", "rfis", "assumptions", "decisions", "packages", "submittals", "time", "actions", "meetings", "issues", "inventory", "permits", "field-reports", "commitments", "changes", "risks", "safety", "punch", "lessons", "sops", "orgs", "contacts", "opportunities", "interactions", "library"]
#link-ids : "link-ids record: the ids a record names, CORE's way: what it came from, then its links (written \"rfi-002, requirement-201\"), each once. Example: link-ids [from : \"meeting-13\", links : \"rfi-002, requirement-201\"] gives [\"meeting-13\", \"rfi-002\", \"requirement-201\"]"
link-ids : [r | ((["from", "links"] each [f | v : r get f, if (v = none) ["", "{v}"]]) join ",") split "," each [t | t words join " "] keep [t | t != ""] unique]
#links-to : "links-to [records, r]: the records r names (link-ids), in its order; an id no record has comes as [id : …] alone (CORE's components live in the model). Example: links-to [[[id : \"a\", title : \"A\"]], [links : \"a, b\"]] each [x | x get \"title\"] gives [\"A\", [#none : true]]"
links-to : [rs r | link-ids r each [i | found : rs keep [x | x id = i], if (found count > 0) [found 1, [id : i]]]]
#linked-from : "linked-from [records, id]: the records that name that id (CORE's Linked from: worked out each time, never stored). Example: linked-from [[[id : \"a\", links : \"b\"], [id : \"c\", from : \"b\"], [id : \"d\"]], \"b\"] each [x | x id] gives [\"a\", \"c\"]"
linked-from : [rs id | rs keep [x | link-ids x keep [i | i = id] count > 0]]
#changed-fields : "changed-fields [before, after, labels]: what changed from one version of a record to the next, as sentences (CORE's Status: Open → Answered); a field is called by its label in labels, else its name with a capital; nothing shows as —; links say what was linked or taken off; the log's own logged and logged-by are left out; in the order of the fields' names. Example: changed-fields [[status : \"Open\", due : \"\"], [status : \"Answered\", due : \"2027-04-26\"], [status : \"Status\"]] gives [\"Due: — → 2027-04-26\", \"Status: Open → Answered\"]"
changed-fields : [a b labels |
  shown : [v | if (v = none or (v = "")) ["—", "{v}"]]
  ids : [r | link-ids (r without "from")]
  said : [f | l : labels get f, if (f = "links") [((ids b) keep [i | (ids a) keep [j | j = i] count = 0] each [i | "Linked to {i}"]) .. ((ids a) keep [i | (ids b) keep [j | j = i] count = 0] each [i | "Link to {i} taken off"]), ["{if (l = none) [f capitalized, l]}: {shown (a get f)} → {shown (b get f)}"]]]
  b fields keep [f | f != "logged" and (f != "logged-by") and (a get f != (b get f))] fold [[], [x f | x .. (said f)]]
]
#history-of : "history-of [versions, labels]: a record's history from the change log (the host's history: each version with logged, its date and time, and logged-by, who; logged \"\" for one this page has just kept), newest first, each [when, who, what]: the first version says Added, each later one what changed (changed-fields). Example: history-of [[[id : \"a\", status : \"Open\", logged : \"2027-04-12 09:30\", logged-by : \"\"], [id : \"a\", status : \"Closed\", logged : \"\", logged-by : \"Rui Costa\"]], []] each [h | [h when, h who, h what]] gives [[\"just now\", \"Rui Costa\", [\"Status: Open → Closed\"]], [\"12APR2027 09:30\", \"\", [\"Added\"]]]"
history-of : [vs labels |
  n : vs count
  when : [v | p : (if (v get "logged" = none) ["", v logged]) words, if (p count = 0) ["just now", "{p 1 ddmmmyyyy} {if (p count > 1) [p 2, ""]}"]]
  (n times [k | i : n + 1 - k, v : vs i, [when : when v, who : if (v get "logged-by" = none) ["", v get "logged-by"], what : if (i = 1) [["Added"], changed-fields [vs (i - 1), v, labels]]]]) keep [h | h what count > 0]
]
