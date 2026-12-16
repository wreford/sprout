#note : "Benchmark 3, a pipe rack: ten frames in a row, each two posts on base plates with four anchor bolts a plate, two cross beams, and six stringers on to the next frame. Five parts, 200 instances. X runs along the rack, Y across, Z up."
frames : 10
spacing : 1500
span : 2400
post-size : 100
post-height : 2980
plate-size : 300
plate-thick : 20
anchor : 150
anchor-hole : 24
beam-deep : 200
stringer-wide : 80
stringer-deep : 120

half : (plate-size / 2)
bolt-at : (half - 100)
plate : part ["base plate", subtract [box [plate-size, plate-size, plate-thick], row [row [at [cylinder [anchor-hole / 2, plate-thick + 2], [bolt-at, bolt-at, -1]], 2, [200, 0, 0]], 2, [0, 200, 0]]]]
bolt : part ["anchor bolt", cylinder [10, anchor]]
post : part ["post", box [post-size, post-size, post-height]]
beam : part ["cross beam", box [post-size, span - post-size, beam-deep]]
stringer : part ["stringer", box [spacing, stringer-wide, stringer-deep]]

top : (plate-thick + post-height)
foot : assembly [at [plate, [0 - half, 0 - half, 0]], at [post, [0 - (post-size / 2), 0 - (post-size / 2), plate-thick]], row [row [at [bolt, [0 - 100, 0 - 100, plate-thick + 30 - anchor]], 2, [200, 0, 0]], 2, [0, 200, 0]]]
beams : row [at [beam, [0 - (post-size / 2), post-size / 2, top / 2 - beam-deep]], 2, [0, 0, top / 2]]
stringers : row [row [at [stringer, [0, 300 - (stringer-wide / 2), top / 2]], 3, [0, 900, 0]], 2, [0, 0, top / 2]]
frame : assembly [row [foot, 2, [0, span, 0]], beams, stringers]
model : row [frame, frames, [spacing, 0, 0]]
