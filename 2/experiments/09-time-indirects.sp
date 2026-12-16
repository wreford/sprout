#about : "Time-related indirects: site overheads per month, from the schedule's phases. A longer schedule costs more; a two-month delay to the structure phase is priced by running it again on a changed copy."
schedule : [
  phases : [
    [name : "mobilize", months : 2]
    [name : "structure", months : 14]
    [name : "envelope", months : 9]
    [name : "fit-out", months : 11]
    [name : "commission", months : 3]
  ]
]
#overheads : "monthly rate, and the phases each is needed in"
overheads : [
  [what : "site office and trailers", rate : 9500, in : ["mobilize", "structure", "envelope", "fit-out", "commission"]]
  [what : "tower crane", rate : 42000, in : ["structure", "envelope"]]
  [what : "hoist", rate : 11000, in : ["envelope", "fit-out"]]
  [what : "site supervision", rate : 68000, in : ["mobilize", "structure", "envelope", "fit-out", "commission"]]
  [what : "temporary heat", rate : 18000, in : ["envelope", "fit-out"]]
  [what : "commissioning agent", rate : 15000, in : ["commission"]]
]
has : [xs v | (xs keep [x | x = v]) count > 0]
cost : [s |
  ps : s phases
  each-item : (overheads each [o | m : ((ps keep [p | has [o in, p name]]) fold [0, [t p | t + (p months)]]), [what : o what, months : m, cost : (m * (o rate))]])
  [months : (ps fold [0, [t p | t + (p months)]]), items : each-item, total : (each-item fold [0, [t i | t + (i cost)]])]
]
planned : cost schedule
#a-delay : "the structure phase two months longer: a deep change through a path, on a copy"
late : schedule
late phases 2 months := (late phases 2 months + 2)
delayed : cost late
[planned months, planned total, delayed months, delayed total, delayed total - (planned total), schedule phases 2 months]
