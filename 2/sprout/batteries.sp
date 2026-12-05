#note : "Sprout's batteries-included library (ring 3): construction and project work. It runs inside the extended library's cell (ext.sp), so it sees every name in rings 1 and 2 and nothing above; a page runs inside this file's cell. Its words come as the catalogue is settled (docs/SPROUT-LIBRARY.md), each when a second app needs it. Each word's #note ends with an example and what it gives, and the suite runs every one."

#is-late : "is-late [record, today, waiting]: still waiting (its status is waiting, \"open\" unless given), and its due date (kept as 2026-12-05) has passed. Example: is-late [[status : \"open\", due : \"2026-12-01\"], \"2026-12-05\"] gives true"
is-late : [r today waiting : "open" | r status = waiting and (r due < today)]

#filters-set : "filters-set [state, plain, names]: how many of the fields named (a page's filters) differ from the plain state, as a Filter button says. Example: filters-set [[a : \"x\", b : \"all\"], [a : \"all\", b : \"all\"], [\"a\", \"b\"]] gives 1"
filters-set : [s plain names | names keep [n | s get n != (plain get n)] count]
#held : "held [records, r]: the records with r in the place of the one with its id, or r at the end when none has it (a record changed or added, as the app's state holds it). Example: held [[[id : \"a\", n : 1]], [id : \"a\", n : 2]] 1 n gives 2"
held : [rs r | if (rs keep [x | x id = (r id)] count > 0) [rs each [x | if (x id = (r id)) [r, x]], rs .. [r]]]
