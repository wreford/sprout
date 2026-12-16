#note : "Sequences: an IDE library of plain words for cells of items in order: runs, pairs, groups, running sums. The IDE's library browser copies a word into the page, with the words of this file it uses."

#numbers-from : "numbers-from [first, final, step]: the numbers from first to final, step apart (1 unless given; a step below 0 counts down). Example: [numbers-from [3, 6], numbers-from [10, 0, -5], numbers-from [0, 1, 0.25]] gives [[3, 4, 5, 6], [10, 5, 0], [0, 0.25, 0.5, 0.75, 1]]"
numbers-from : [first final step : 1 | if (step = 0) [fail "numbers-from: a step of 0 never arrives; give a step above or below 0", (final - first / step floor + 1 max 0) times [place | place - 1 * step + first]]]

#windows : "windows [items, size]: every run of size items in a row, each one item on from the last (a moving average's). Example: windows [[1, 2, 3, 4], 3] gives [[1, 2, 3], [2, 3, 4]]"
windows : [items size | (items count - size + 1 max 0) times [place | items drop (place - 1) take size]]

#neighbours : "neighbours items: each item with the one after it. Example: neighbours [\"a\", \"b\", \"c\"] gives [[\"a\", \"b\"], [\"b\", \"c\"]]"
neighbours : [items | (items count - 1 max 0) times [place | items drop (place - 1) take 2]]

#chunks : "chunks [items, size]: the items in groups of size, the last one shorter when they don't divide evenly. Example: chunks [[1, 2, 3, 4, 5], 2] gives [[1, 2], [3, 4], [5]]"
chunks : [items size | (items count + size - 1 / size floor) times [place | items drop (place - 1 * size) take size]]

#running-totals : "running-totals numbers: the sum so far after each one. Example: running-totals [3, 1, 4] gives [3, 4, 8]"
running-totals : [numbers | numbers scan [0, [so-far value | so-far + value]]]

#differences : "differences numbers: each number less the one before it (one fewer than there are numbers). Example: differences [3, 4, 8] gives [1, 4]"
differences : [numbers | (numbers count - 1 max 0) times [place | numbers (place + 1) - (numbers (place))]]

#zipped : "zipped [left, right]: the two side by side, item by item, as long as the shorter. Example: zipped [[1, 2, 3], [\"a\", \"b\"]] gives [[1, \"a\"], [2, \"b\"]]"
zipped : [left right | (left count min (right count)) times [place | [left (place), right (place)]]]

#flattened : "flattened items: a cell of cells as one cell, one level down. Example: flattened [[1, 2], [3], []] gives [1, 2, 3]"
flattened : [items | items fold [[], [so-far inner | so-far .. inner]]]

#rotated : "rotated [items, places]: the items moved round by that many places, the first ones going to the end (below 0, the other way). Example: [rotated [[1, 2, 3, 4], 1], rotated [[1, 2, 3, 4], -1]] gives [[2, 3, 4, 1], [4, 1, 2, 3]]"
rotated : [items places | if (items count = 0) [[], (shift : (places mod (items count)), (items drop shift) .. (items take shift))]]
