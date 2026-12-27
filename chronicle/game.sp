#purpose : "Chronicle: deterministic 4X economy and strategy rules. Each word receives one value or a cell of inputs."

-- Terrain bonuses are pure, shared by every settlement and timeline.
tile-yield : [terrain resource improvement irrigation |
  base : (terrain match ["grass", [2, 1, 0], "forest", [1, 2, 0], "hill", [1, 3, 0], "desert", [0, 1, 1], "water", [1, 0, 2], "tundra", [1, 1, 0], any, [0, 0, 0]])
  food : (base 1 + (if (resource = "grain") [2, 0]) + (if (resource = "fish") [1, 0]) + (if (improvement = "farm") [1 + irrigation, 0]))
  prod : (base 2 + (if (resource = "ore") [2, 0]) + (if (improvement = "mine") [2, 0]))
  gold : (base 3 + (if (resource = "gems") [3, 0]) + (if (improvement = "trade") [2, 0]))
  [food, prod, gold]
]

city-yield : [food prod gold pop granary workshop market library trade |
  [food + (granary * 2), prod + (workshop * 3), gold + (market * 3) + trade, pop + (library * 3)]
]

growth : [food stock pop |
  needed : (pop * 5 + 8)
  available : (stock + food - (pop * 2) max 0)
  if (available >= needed) [[pop + 1, available - needed], [pop, available]]
]

production : [stock income cost | available : (stock + income), [available >= cost, if (available >= cost) [available - cost, available]]]

travel : [terrain road sailing | if (road) [1, terrain match ["water", if (sailing) [2, 99], "hill", 2, "forest", 2, "mountain", 99, any, 1]]]

research-cost : [tier | tier * 8 + 8]

civic-score : [cities population discoveries wonders treaties |
  cities * 12 + (population * 2) + (discoveries * 6) + (wonders * 20) + (treaties * 5)
]

rival-income : [cities tier | cities * 3 + (tier * 2)]

border-pressure : [distance pop monument | pop * 3 + (monument * 4) - (distance * 3)]

mega-yield : [food prod gold science canal library aqueduct rail grid |
  [food + (canal * 2) + (aqueduct * 2), prod + (rail * 2) + (grid * 4), gold + (canal * 2), science + (library * 2)]
]

adjacency-yield : [food prod gold science farms mines routes peaks |
  [food + farms, prod + mines, gold + routes, science + peaks]
]

settlement-value : [food prod gold dist | food * 4 + (prod * 3) + (gold * 2) - dist]

-- Tactical battle damage is a pure message. Forecast, CPU and player dispatch
-- the same word; immutable snapshots can cache identical combat situations.
combat-damage : [strength hp defense cover bonus |
  ((strength * hp / 100 - defense - cover + bonus + 0.5) floor) max 8
]
combat-counter : [strength hp defense |
  ((strength * hp / 100 - defense + 0.5) floor) max 5
]
