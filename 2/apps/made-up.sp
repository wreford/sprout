title : "The made-up project"
kind : "made-up"
about : "What CORE's demonstration doesn't have, for the 2.0 apps that need it: the building's levels and areas (the punch list) and the weather (the daily report). The people, firms, projects and records are CORE's (decision 80). The host reads this page when it starts, so an app says made-up levels. Synthetic."

#site-offices : "the levels and areas of riverside-tower-site-offices, the compound CORE's demonstration opens on (stacked offices, a washroom trailer, a stair and a ramp)"
levels : ["Ground", "Upper"]
areas : ["Lower office", "Upper office", "Washroom trailer", "Stair", "Ramp", "Yard"]
#weather : "a day's conditions, as the daily report records them"
conditions : ["clear", "cloudy", "rain", "snow", "fog", "wind"]

#tests-hold-it-together : "each list has no name twice"
tests :
  levels unique = levels
  areas unique = areas
  conditions count = 6
