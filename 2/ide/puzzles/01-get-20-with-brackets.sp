title : "Get 20 with brackets"
goal : "Sprout reads strictly left to right, so answer gives 29. Make it give 20 by adding round brackets and nothing else."
hint : "Round brackets work a right side out first. Which two numbers should meet before the 6 multiplies?"
begin : "answer : (4 + 6 * 3 - 1)"
solution : "answer : (4 + 6 * (3 - 1))"
check : [page text | page answer = 20 and (text includes "(")]
