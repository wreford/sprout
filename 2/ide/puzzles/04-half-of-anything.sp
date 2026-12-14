title : "Half of anything"
goal : "half is a cell that takes a message, but it gives the message straight back. Make half 10 give 5 and half 7 give 3.5."
hint : "What comes after the | is worked out when the message arrives, and the last step is what the cell gives. Divide number by 2 there."
begin : "half : [number | number]
tried : half 10"
solution : "half : [number | number / 2]
tried : half 10"
check : [page text | page half 10 = 5 and (page half 7 = 3.5)]
