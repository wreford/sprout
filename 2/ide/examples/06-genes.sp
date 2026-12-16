#notice : "A gene is a cell of words joined onto the words every cell answers (literal-cell)."
#try : "Give the tent a long of 3; then read which field not-yet says it needs."
title : "Genes"
described :
  thing |
  rectangles : [
    floor-area : (wide * long)
    is-square : (wide = long)
    volume : [deep | wide * long * deep]
  ]
  literal-cell : literal-cell .. rectangles
  rounding : [rounded : (number + 0.5 floor)]
  literal-number : literal-number .. rounding
  "{thing floor-area rounded} square metres of floor, {thing volume 0.5 rounded} cubic metres half a metre deep{if (thing is-square) [", and square", ""]}"
pond : described [wide : 3.2, long : 4]
tent : described [wide : 2, long : 2, colour : "orange"]
not-yet : try [described [wide : 2]]
outside : try [[wide : 3, long : 4] floor-area]
