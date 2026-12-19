title : "The made-up project"
kind : "made-up"
about : "What CORE's demonstration doesn't have, for the 2.0 apps that need it: the building's levels and areas (the punch list) and the weather (the daily report). The people, firms, projects and records are CORE's (decision 80). The host reads this page when it starts, so an app says made-up levels. Synthetic."

#tower-t1 : "the levels and areas of T1, Harbour Island's first tower, where its punch list is (parking, the lobby, the suites and the roof)"
levels : ["T1 P2", "T1 lobby", "T1 level 8", "T1 level 12", "T1 level 52", "T1 roof"]
areas : ["Corridor", "Stair", "Suite", "Balcony", "Curtain wall", "Parking"]
#weather : "a day's conditions, as the daily report records them"
conditions : ["clear", "cloudy", "rain", "snow", "fog", "wind"]

#tests-hold-it-together : "each list has no name twice"
tests :
  levels unique = levels
  areas unique = areas
  conditions count = 6
