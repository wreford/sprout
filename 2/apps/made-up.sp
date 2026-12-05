title : "The made-up project"
kind : "made-up"
about : "The one made-up project every demonstration app shares: us (the general contractor), the consultants, the trades, the people at each, and the building's levels and areas. The host reads this page when it starts, so an app says made-up people, made-up trades or made-up levels. Synthetic: no real firm, person or project."

us : "Harbourline Builders"
consultants : ["Lakeshore Architects", "Brant Structural", "Kestrel Mechanical", "Ridgeway Electrical"]
#trades-do : "each trade: the company and the work it does"
trades : [[name : "Fenwick Drywall", work : "drywall"], [name : "Copperline Painting", work : "painting"], [name : "Stillwater Doors", work : "doors and hardware"], [name : "Brightwire Electric", work : "electrical"]]
people : [[name : "Dana Okafor", company : "Harbourline Builders"], [name : "Luc Tremblay", company : "Harbourline Builders"], [name : "Mira Castellano", company : "Lakeshore Architects"], [name : "Owen Brant", company : "Brant Structural"], [name : "Sana Qureshi", company : "Kestrel Mechanical"], [name : "Theo Lindqvist", company : "Ridgeway Electrical"], [name : "Ada Fenwick", company : "Fenwick Drywall"], [name : "Ravi Menon", company : "Brightwire Electric"]]
levels : ["P1", "Level 1", "Level 2", "Level 3", "Roof"]
areas : ["Lobby", "Corridor", "Stair 1", "Stair 2", "Suites", "Mechanical room"]

#tests-hold-it-together : "every person works for us, a consultant or a trade"
tests :
  companies : [us] .. consultants .. (trades each [t | t name])
  people keep [p | companies keep [c | c = (p company)] count = 0] = []
  consultants 2 = "Brant Structural"
  trades count = 4
