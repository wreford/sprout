title : "The cookie jar"
goal : "eat is a method, but it leaves the jar as full as it found it. Make each jar eat take one cookie, so that left gives 4."
hint : "A method changes a field of the cell that got it with :=, and the changed cell goes back to its name. Take 1 from cookies."
begin : "jar : [cookies : 6, eat : [cookies := (cookies + 0)]]
jar eat
jar eat
left : jar cookies"
solution : "jar : [cookies : 6, eat : [cookies := (cookies - 1)]]
jar eat
jar eat
left : jar cookies"
check : [page text | page left = 4 and ((jar : page jar, had : jar cookies, jar eat, had - (jar cookies)) = 1)]
