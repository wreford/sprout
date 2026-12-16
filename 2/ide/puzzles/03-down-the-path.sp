title : "Down the path"
goal : "Make answer the plant in the garden's second bed, reached by path from garden. Then the beans do well: give that bed 6 rows, by path too."
hint : "A path is read a step at a time: garden beds 2 plant. A path can be rebound as well: garden beds 2 rows := 6, on a line of its own."
begin : "garden : [name : \"back garden\", beds : [[plant : \"kale\", rows : 3], [plant : \"beans\", rows : 5]]]
answer : garden name"
solution : "garden : [name : \"back garden\", beds : [[plant : \"kale\", rows : 3], [plant : \"beans\", rows : 5]]]
garden beds 2 rows := 6
answer : (garden beds 2 plant)"
check : [page text | page answer = "beans" and (page garden beds 2 rows = 6) and (page garden beds 1 rows = 3) and (text includes "rows : 5")]
