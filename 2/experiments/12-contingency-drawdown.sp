#about : "Contingency drawdown: each issue paid from known contingency (a risk on the register) or unknown contingency, traced item by item. A known risk that has spent its allowance draws the rest from unknown, and the trace says so."
register : [
  [risk : "r-01", what : "rock at excavation", allowance : 400000]
  [risk : "r-02", what : "steel price", allowance : 650000]
  [risk : "r-03", what : "utility relocation", allowance : 250000]
]
start : [known : 1300000, unknown : 900000, spent : [r-01 : 0, r-02 : 0, r-03 : 0], trace : []]
issues : [
  [id : "iss-1", risk : "r-01", amount : 120000]
  [id : "iss-2", risk : "", amount : 85000]
  [id : "iss-3", risk : "r-02", amount : 500000]
  [id : "iss-4", risk : "r-01", amount : 310000]
  [id : "iss-5", risk : "r-03", amount : 40000]
  [id : "iss-6", risk : "", amount : 230000]
  [id : "iss-7", risk : "r-02", amount : 210000]
]
#allowance-left : "a risk's allowance less what it has spent; the risk is read by a match, since a text can't pick a field"
spent-on : [s risk | risk match ["r-01", s spent r-01, "r-02", s spent r-02, "r-03", s spent r-03]]
allowance : [risk | ((register keep [r | r risk = risk]) 1) allowance]
pay : [s i |
  left : (if (i risk = "") [0, allowance (i risk) - (spent-on [s, i risk])])
  from-known : ((i amount) min left)
  from-unknown : (i amount - from-known)
  if (from-unknown > (s unknown)) [fail "{i id}: unknown contingency can't cover {from-unknown}", 0]
  s known := (s known - from-known)
  s unknown := (s unknown - from-unknown)
  #spent-by-match : "the risk's spent field changed through a match: := takes no field chosen at run time"
  i risk match ["r-01", (s spent r-01 := (s spent r-01 + from-known), 0), "r-02", (s spent r-02 := (s spent r-02 + from-known), 0), "r-03", (s spent r-03 := (s spent r-03 + from-known), 0), any, 0]
  s trace := s trace .. [[id : i id, risk : i risk, known : from-known, unknown : from-unknown, known-left : s known, unknown-left : s unknown]]
  s
]
final : (issues fold [start, pay])
[known : final known, unknown : final unknown, spent : final spent, trace : final trace]
