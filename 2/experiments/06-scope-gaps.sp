#about : "SCOPE gap analysis, both ways: specification clauses that no model item answers, and model scope that no clause asks for"
clauses : (300 times [i | [id : "03 30 00.{i}", text : "Cast-in-place concrete, item {i}"]])
#model : "1,000 model items; most cite a clause, some cite none (written as an empty text), some cite one that isn't in the spec"
model : (1000 times [i | [id : "el-{i}", clause : (true match [i mod 23 = 0, "", i mod 31 = 0, "03 30 00.{i + 500}", any, "03 30 00.{i mod 290 + 1}"])]])
#member : "is a text in a sorted cell of texts: a search by halves (no word does this)"
member : [xs k | go : [lo hi | mid : ((lo + hi) / 2 floor), if (lo >= hi) [lo, if (xs (mid + 1) < k) [go [mid + 1, hi], go [lo, mid]]]], at : go [0, xs count], at < (xs count) and (xs (at + 1) = k)]
cited : (model each [m | m clause] keep [c | c != ""] sort [a b | a < b])
clause-ids : (clauses each [c | c id] sort [a b | a < b])
unanswered : (clauses keep [c | member [cited, c id] = false])
uncited : (model keep [m | m clause = ""])
unknown : (model keep [m | m clause != "" and (member [clause-ids, m clause] = false)])
[clauses count, model count, unanswered count, unanswered take 3 each [c | c id], uncited count, unknown count, unknown take 2]
