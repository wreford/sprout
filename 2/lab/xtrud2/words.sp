#words : "Xtrůd 2.0's words for a model, the seed (an experiment). Each word makes plain data: a cell that says what to build (op) and from what. Nothing is built here: the page's last name, model, is a tree of these cells, and the host (build.js) builds it with the geometry kernel. Lengths are millimetres, Z is up."

#box : "box [x, y, z]: a block from the origin. Example: (box [10, 20, 30]) op gives \"box\""
box : [size | [op : "box", size : size]]
#cylinder : "cylinder [radius, height]: upright on the origin"
cylinder : [r h | [op : "cylinder", r : r, h : h]]
#extrude : "extrude [profile, depth]: a closed outline of [x, y] points, pushed up Z"
extrude : [profile depth | [op : "extrude", profile : profile, depth : depth]]
#revolve : "revolve profile: an outline of [radius, z] points turned all the way round Z"
revolve : [profile | [op : "revolve", profile : profile]]
#union : "union [a, b, …]: one solid from several"
union : [solids | [op : "union", of : solids]]
#subtract : "subtract [body, tool]: the body with the tool taken away"
subtract : [body tool | [op : "subtract", body : body, tool : tool]]
#fillet : "fillet [body, radius, points]: rounds the straight outside edge nearest each [x, y, z] point"
fillet : [body r near | [op : "fillet", body : body, r : r, near : near]]
#at : "at [thing, [x, y, z]]: the thing moved"
at : [thing by | [op : "at", of : thing, by : by]]
#turn : "turn [thing, axis, degrees]: the thing turned about \"x\", \"y\" or \"z\" through the origin"
turn : [thing axis deg | [op : "turn", of : thing, axis : axis, deg : deg]]
#row : "row [thing, count, [x, y, z]]: a pattern in a line, the first where the thing is, each next one a step on"
row : [thing n step | [op : "row", of : thing, n : n, step : step]]
#ring : "ring [thing, count]: a pattern in a circle about Z, evenly spaced (a bolt circle)"
ring : [thing n | [op : "ring", of : thing, n : n]]
#part : "part [name, solid]: a solid with a name. A part that is moved or patterned is drawn again, not built again"
part : [name solid | [op : "part", name : name, of : solid]]
#assembly : "assembly [a, b, …]: parts and patterns of parts together"
assembly : [things | [op : "assembly", of : things]]
