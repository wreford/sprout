#about : "Responsibility gaps along a contract chain: what the owner's contract gives the contractor must be self-performed or passed to exactly one subcontractor; anything passed down that the contractor never took on is flagged too"
scope : (120 times [i | "s-{i}"])
prime : [from : "owner", to : "contractor", items : (scope keep [s | s != "s-77"])]
self-performed : (120 times [i | i] keep [i | i mod 10 = 0] each [i | "s-{i}"])
subs : [
  [to : "formwork-co", items : (40 times [i | "s-{i}"] keep [s | s != "s-10" and (s != "s-20") and (s != "s-30") and (s != "s-40")])]
  [to : "rebar-co", items : (40 times [i | "s-{i + 38}"] keep [s | s != "s-50" and (s != "s-60") and (s != "s-70")])]
  [to : "mep-co", items : (35 times [i | "s-{i + 85}"] keep [s | s != "s-90" and (s != "s-100") and (s != "s-110") and (s != "s-120")])]
]
#holders : "who holds a scope item below the contractor: self, and each sub that lists it"
in : [xs v | (xs keep [x | x = v]) count > 0]
holders : [s | (if (in [self-performed, s]) [["contractor"], []]) .. ((subs keep [c | in [c items, s]]) each [c | c to])]
chain : (prime items each [s | [item : s, held-by : holders s]])
unheld : (chain keep [c | c held-by count = 0] each [c | c item])
twice : (chain keep [c | c held-by count > 1])
not-taken : (scope keep [s | in [prime items, s] = false and ((holders s) count > 0)])
never-let : (scope keep [s | in [prime items, s] = false])
[prime-items : (prime items count), unheld : unheld, held-twice : twice, passed-down-but-not-taken-on : not-taken, not-in-prime : never-let]
