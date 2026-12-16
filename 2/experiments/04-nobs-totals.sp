#about : "NoBS totals: 1,200 synthetic cost lines, each with one value for each tag (area, system, package). Totals by any tag, proven to count each line once: for every tag, the groups' lines and amounts add back to the whole."
areas : ["podium", "tower-a", "tower-b", "parkade", "site", "roof"]
systems : ["structure", "envelope", "mechanical", "electrical", "finishes"]
packages : ["cwp-01", "cwp-02", "cwp-03", "cwp-04"]
lines : (1200 times [i | [id : "line-{i}", area : areas (i mod 6 + 1), system : systems (i * 7 mod 5 + 1), package : packages (i * 3 mod 4 + 1), amount : (i * 37 mod 1000 + 250)]])
#a-tag-is-chosen-by-a-reader : "a tag can't be named by a text (text is never a field name), so a tag is a cell that reads it"
tags : [area : [l | l area], system : [l | l system], package : [l | l package]]
sum : [ls | ls fold [0, [a l | a + (l amount)]]]
#distinct : "the different values of a tag, sorted, each once"
distinct : [ls tag | (ls each tag) sort [a b | a < b] fold [[], [acc v | if (acc count > 0 and (acc last = v)) [acc, acc .. [v]]]]]
totals-by : [tag | distinct [lines, tag] each [v | in : (lines keep [l | tag l = v]), [value : v, lines : in count, amount : sum in]]]
whole : sum lines
#proof : "for each tag: every line falls in exactly one group, so the groups' counts add to 1,200 and their amounts to the whole"
check : [tag | t : totals-by tag, [groups : t count, lines : (t fold [0, [a g | a + (g lines)]]), amount : (t fold [0, [a g | a + (g amount)]])]]
#round-brackets-call : "(tags area) calls the reader with no message (an error), so each reader is named first"
by-area : tags area, by-system : tags system, by-package : tags package
proof : [check by-area, check by-system, check by-package]
#two-tags-at-once : "area by system: a tag made from two tags"
area-system : [l | "{l area}/{l system}"]
[whole, proof each [p | p lines = 1200 and (p amount = whole)], proof each [p | p groups], totals-by by-package, (totals-by area-system) count]
