title : "A new version"
goal : "Two more guests are coming. Leave the first line as it is, and give cups a new version with := so that total gives 10."
hint : "A name made with : gets a new version with :=, and every line after it reads the new one. Try cups := cups + 2 above total."
begin : "cups : 3
total : (cups * 2)"
solution : "cups : 3
cups := (cups + 2)
total : (cups * 2)"
check : [page text | page total = 10 and (page cups = 5) and (text includes "cups : 3") and (text includes ":=")]
