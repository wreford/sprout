acts : [
  [id : "excavate", start : "2027-04-12", days : 5]
  [id : "footings", start : "2027-04-12", days : 4, after : ["excavate"]]
  [id : "underground", start : "2027-04-12", days : 2, after : ["excavate"]]
  [id : "slab", start : "2027-04-12", days : 3, after : ["footings", "underground"]]
]
s : schedule (network [acts, weekdays, "2027-04-12"])
[s finish, s activities each [a | "{a id} {a float}"]]
