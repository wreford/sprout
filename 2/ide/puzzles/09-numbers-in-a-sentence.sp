title : "Numbers in a sentence"
goal : "Make answer say Ada has 3 apples and 6 halves, with the name and both numbers worked out inside the text from name and apples."
hint : "A text works out each step written in braces: \"\{apples * 2} halves\" gives 6 halves, and follows apples when it changes."
begin : "name : \"Ada\"
apples : 3
answer : \"Ada has apples\""
solution : "name : \"Ada\"
apples : 3
answer : \"\{name} has \{apples} apples and \{apples * 2} halves\""
check : [page text | page answer = "Ada has 3 apples and 6 halves" and (text includes "\{name}") and (text includes "\{apples")]
