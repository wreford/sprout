#about : "Units: concrete volumes in cubic metres from element dimensions given in mm and m, with the library's quantities. A quantity is an amount in metres and a power; sending a unit multiplies by it."
#elements : "footings, walls and slabs, dimensions as written on drawings: some in m, some in mm"
footings : (24 times [i | [id : "F{i}", length : 2.4 m, width : 2400 mm, depth : 600 mm]])
walls : (12 times [i | [id : "W{i}", length : (6 + (i mod 4)) m, thickness : 300 mm, height : 3.6 m]])
slabs : (4 times [i | [id : "S{i}", area : (32 m * (18 m)), thickness : 250 mm]])
#volume : "length times width times depth; read left to right, so each unit-carrying number is in round brackets"
vf : (footings each [f | f length * (f width) * (f depth)])
vw : (walls each [w | w length * (w thickness) * (w height)])
vs : (slabs each [s | s area * (s thickness)])
#adding : "a fold needs a start of the right power: 0 m * (0 m) * (0 m) is a volume of nothing"
nothing : (0 m * (0 m) * (0 m))
add-up : [xs | xs fold [nothing, [a b | a + b]]]
total : add-up (vf .. vw .. vs)
#waste : "5 percent waste, a plain number times a quantity: the number has to come second"
ordered : (total * 1.05)
round1 : [x | x * 10 + 0.5 floor / 10]
#a-mistake : "adding an area to a volume is an error, as it should be; shown with a guard of the editor's would be kinder (no try word in a page)"
[footings-m3 : round1 ((add-up vf) amount), walls-m3 : round1 ((add-up vw) amount), slabs-m3 : round1 ((add-up vs) amount), total-m3 : round1 (total amount), ordered-m3 : round1 (ordered amount), power : total power, one-wall : (vw 1 amount)]
