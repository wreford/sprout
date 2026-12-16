#about : "Required-tag gap query: model items that are missing a tag the project requires (area, system, package, cost-code)."
items : (400 times [i |
  base : [id : "item-{i}", what : "wall type {i mod 9}"]
  with-area : (if (i mod 7 = 0) [base, base .. [area : "level-{i mod 12}"]])
  with-system : (if (i mod 11 = 0) [with-area, with-area .. [system : "envelope"]])
  with-package : (if (i mod 13 = 0) [with-system, with-system .. [package : "cwp-0{i mod 4 + 1}"]])
  if (i mod 17 = 0) [with-package, with-package .. [cost-code : "03 30 00"]]
])
#blanks-it-lacks : "asking for a missing field is an error, so the blanks an item lacks (has asks) are joined after its own fields"
blanks : [area : "", system : "", package : "", cost-code : ""]
#required : "each required tag with a reader; a tag can't be named by a text"
required : [
  [tag : "area", get : [c | c area]]
  [tag : "system", get : [c | c system]]
  [tag : "package", get : [c | c package]]
  [tag : "cost-code", get : [c | c cost-code]]
]
gaps : (items each [it | full : it .. ((blanks pairs keep [k v | it has k = false]) from-pairs), [id : it id, missing : ((required keep [r | r get full = ""]) each [r | r tag])]] keep [g | g missing count > 0])
#by-tag : "how many items miss each tag"
by-tag : (required each [r | [tag : r tag, items : (gaps keep [g | (g missing keep [m | m = (r tag)]) count > 0]) count]])
[items count, gaps count, by-tag, gaps take 2]
