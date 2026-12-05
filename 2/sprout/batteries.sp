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
