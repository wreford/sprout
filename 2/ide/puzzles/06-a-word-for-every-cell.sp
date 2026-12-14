title : "A word for every cell"
goal : "The gene polite gives every cell the word greeting, which so far gives only the cell's name. Make it give hello as well, so that answer gives \"hello, moss\"."
hint : "A gene's word sees the cell's fields as names, so name is whichever cell was asked. A text works out a step in braces: \"hello, \{name}\"."
begin : "greet :
  thing |
  polite : [greeting : name]
  literal-cell : literal-cell .. polite
  thing greeting
answer : greet [name : \"moss\"]"
solution : "greet :
  thing |
  polite : [greeting : \"hello, \{name}\"]
  literal-cell : literal-cell .. polite
  thing greeting
answer : greet [name : \"moss\"]"
check : [page text | page answer = "hello, moss" and (page greet [name : "fern", leaves : 3] = "hello, fern") and (text includes "literal-cell")]
