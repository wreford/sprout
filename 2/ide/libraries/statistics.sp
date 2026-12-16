#note : "Statistics: an IDE library of plain words for a cell of numbers: its middle, its spread, its bins. The IDE's library browser copies a word into the page, with the words of this file it uses."

#average : "average numbers: their sum over how many there are; none for an empty cell. Example: [average [2, 4, 9], average []] gives [5, [#none : true]]"
average : [numbers | if (numbers count = 0) [none, numbers fold [0, [so-far value | so-far + value]] / (numbers count)]]

#median : "median numbers: the middle one when sorted, or halfway between the middle two; none for an empty cell. Example: [median [5, 1, 4], median [5, 1, 4, 2]] gives [4, 3]"
median :
  numbers |
  in-order : (numbers sort [first second | first < second])
  size : in-order count
  half : (size / 2 floor)
  true match [size = 0, none, size mod 2 = 1, in-order (half + 1), any, in-order (half) + (in-order (half + 1)) / 2]

#extent : "extent numbers: the least and the most, as [least, most]. Example: extent [3, 9, 1, 4] gives [1, 9]"
extent : [numbers | [numbers fold [numbers 1, [least value | least min value]], numbers fold [numbers 1, [most value | most max value]]]]

#deviation : "deviation numbers: how spread out they are: a sample's standard deviation (each one's distance from the average squared, summed over one fewer than there are, and rooted); 0 for fewer than two. Example: deviation [2, 4, 4, 4, 5, 5, 7, 9] * 1000 floor gives 2138"
deviation :
  numbers |
  size : numbers count
  centre : average numbers
  if (size < 2) [0, numbers fold [0, [so-far value | value - centre * (value - centre) + so-far]] / (size - 1) sqrt]

#rounded-to : "rounded-to [value, places]: the number to that many decimal places (0 unless given; below 0 for tens and hundreds), a half going up. Example: [rounded-to [3.14159, 2], rounded-to [2.5], rounded-to [1234, -2]] gives [3.14, 3, 1200]"
rounded-to :
  value places : 0 |
  scale : ((places max (0 - places)) times [place | 10] fold [1, [so-far ten | so-far * ten]])
  if (places >= 0) [value * scale + 0.5 floor / scale, value / scale + 0.5 floor * scale]

#normalized : "normalized numbers: each as its share of the way from the least (0) to the most (1), ready for a chart; all 0 when they are all the same. Example: normalized [10, 15, 20] gives [0, 0.5, 1]"
normalized : [numbers | ends : extent numbers, range : (ends 2 - (ends 1)), numbers each [value | if (range = 0) [0, value - (ends 1) / range]]]

#histogram : "histogram [numbers, bins]: the numbers counted into that many bins of equal width from the least to the most, each [from, to, how many] (the most falls in the last bin). Example: histogram [[1, 2, 2, 3, 9], 4] gives [[1, 3, 3], [3, 5, 1], [5, 7, 0], [7, 9, 1]]"
histogram :
  numbers bins |
  ends : extent numbers
  least : ends 1
  width : (ends 2 - least / bins)
  places : (numbers each [value | if (width = 0) [1, value - least / width floor + 1 min bins]])
  bins times [bin | [bin - 1 * width + least, bin * width + least, places keep [place | place = bin] count]]

#tally : "tally items: how many of each there are, the most first (ties in the order first seen), each [item, how many]. Example: tally [\"tea\", \"cocoa\", \"tea\"] gives [[\"tea\", 2], [\"cocoa\", 1]]"
tally : [items | items unique each [item | [item, items keep [other | other = item] count]] sort-by [pair | 0 - (pair 2)]]
