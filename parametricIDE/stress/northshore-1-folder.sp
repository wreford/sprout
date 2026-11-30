-- ===== file numbers.sp
-- Northshore 1: a fictional single-unit 300 MW power plant, written to test how far Xtrůd goes. Nothing here is a
-- real design: sizes are round and plausible, rates illustrative (Canadian dollars, 2027), the schedule invented.
-- Scale 1.0: 10 turbine-hall bays, 24 pipe-rack bents, 6 lines a rack, 4 valves a line.
money : currency "$"

containment-radius : 18000
containment-wall : 1200
containment-height : 44000
dome-rise : 14000
basemat : 3500
bays : 10
bay : 9000
hall-span : 36000
hall-height : 28000
bents : 24
bent-spacing : 6000
rack-width : 8000
rack-height : 9000
lines : 6
valves-a-line : 4

-- ===== file parts/site.sp
site : part "Site"
  colour : #b9c4a3
  ground : extrude [rect [400000, 300000, at : [60000, 40000]], 200, reverse : true]
  price : per-square-metre [12, low : 9, high : 18, source : "library"]
-- ===== file parts/basemat-slab.sp
basemat-slab : part "Basemat"
  colour : #c9c3b6
  body : extrude [circle (containment-radius + 3000), basemat, reverse : true]
  price : per-cubic-metre [1400, low : 1150, high : 1800, source : "library"]
-- ===== file parts/containment.sp
containment : part "Containment Wall"
  colour : #e8e3d8
  wall : extrude [circle containment-radius - (circle (containment-radius - containment-wall)), containment-height]
  price : per-cubic-metre [2200, low : 1800, high : 2900, source : "judgment"]
-- ===== file parts/dome.sp
dome : part "Dome"
  colour : #f2eee6
  shell : revolve [poly [[18000, 44000], [17846, 45827], [17387, 47623], [16630, 49358], [15588, 51000], [14280, 52523], [12728, 53899], [10958, 55107], [9000, 56124], [6888, 56934], [4659, 57523], [2349, 57880], [0, 58000], [0, 56900], [2206, 56790], [4374, 56460], [6467, 55918], [8450, 55172], [10288, 54234], [11950, 53122], [13408, 51853], [14636, 50450], [15614, 48937], [16324, 47339], [16755, 45684], [16900, 44000]], on : front]
  price : per-cubic-metre [2600, low : 2100, high : 3400, source : "judgment"]
-- ===== file parts/floor-ring.sp
floor-ring : part "Operating Floor"
  colour : #d8d2c4
  slab : extrude [circle (containment-radius - containment-wall) - (circle 6000), 600]
  price : per-cubic-metre [1500, low : 1200, high : 1900, source : "library"]
-- ===== file parts/vessel.sp
vessel : part "Reactor Vessel"
  colour : #8f9aa6
  body : extrude [circle 2200 - (circle 1950), 11000]
  head : extrude [circle 2200, 400, on : top + 11000]
  price : per-piece [62000000, low : 55000000, high : 78000000, source : "vendor quote"]
-- ===== file parts/steam-generator.sp
steam-generator : part "Steam Generator"
  colour : #a9b3bd
  shell : extrude [circle 1800, 18000]
  price : per-piece [28000000, low : 24000000, high : 36000000, source : "vendor quote"]
-- ===== file parts/coolant-pump.sp
coolant-pump : part "Coolant Pump"
  colour : #6f7b88
  casing : extrude [circle 1100, 3200]
  motor : extrude [circle 800, 2600, on : top + 3200]
  price : per-piece [6500000, low : 5200000, high : 8000000, source : "vendor quote"]
-- ===== file parts/pressurizer.sp
pressurizer : part "Pressurizer"
  colour : #a9b3bd
  shell : extrude [circle 1200, 14000]
  price : per-piece [9000000, low : 7500000, high : 11500000, source : "vendor quote"]

-- ===== file parts/hall-column.sp
hall-column : part "Hall Column"
  colour : #6c7a89
  body : extrude [rect [900, 600], hall-height]
  price : per-kilogram [6, density : 1400, low : 4.8, high : 8, source : "library"]
-- ===== file parts/roof-truss.sp
roof-truss : part "Roof Truss"
  colour : #7d8a98
  chord : extrude [rect [hall-span, 300], 2400, at : [hall-span / 2, 0], on : top + hall-height]
  price : per-kilogram [6.5, density : 900, low : 5, high : 8.5, source : "library"]
-- ===== file parts/wall-panel.sp
wall-panel : part "Cladding Panel"
  colour : #dfe6ec
  sheet : extrude [rect [bay, 200, at : [bay / 2, 0]], hall-height]
  price : per-square-metre [320, thickness : 200, low : 260, high : 420, source : "library"]
-- ===== file parts/turbine.sp
turbine : part "Turbine"
  colour : #4f6a8a
  casing : extrude [rect [24000, 6000, at : [12000, 0]], 5000, on : top + 2000]
  price : per-piece [85000000, low : 72000000, high : 105000000, source : "vendor quote"]
-- ===== file parts/generator-set.sp
generator-set : part "Generator"
  colour : #3e556f
  casing : extrude [rect [12000, 5000, at : [6000, 0]], 5000, on : top + 2000]
  price : per-piece [38000000, low : 32000000, high : 46000000, source : "vendor quote"]
-- ===== file parts/condenser.sp
condenser : part "Condenser"
  colour : #8aa0b4
  shell : extrude [rect [18000, 9000, at : [9000, 0]], 6000, reverse : true]
  price : per-piece [21000000, low : 17000000, high : 26000000, source : "vendor quote"]

-- ===== file parts/cooling-tower.sp
cooling-tower : part "Cooling Tower"
  colour : #ece7dd
  shell : revolve [poly [[37489, 0], [34996, 5000], [32571, 10000], [30231, 15000], [27997, 20000], [25897, 25000], [23966, 30000], [22248, 35000], [20795, 40000], [19668, 45000], [18924, 50000], [18609, 55000], [18745, 60000], [19322, 65000], [20302, 70000], [21632, 75000], [23250, 80000], [22750, 80000], [21132, 75000], [19802, 70000], [18822, 65000], [18245, 60000], [18109, 55000], [18424, 50000], [19168, 45000], [20295, 40000], [21748, 35000], [23466, 30000], [25397, 25000], [27497, 20000], [29731, 15000], [32071, 10000], [34496, 5000], [36989, 0]], on : front]
  price : per-cubic-metre [1900, low : 1500, high : 2600, source : "judgment"]
-- ===== file parts/rack-bent.sp
rack-bent : part "Rack Bent"
  colour : #b06b3a
  legs : extrude [rect [400, 400, at : [0, 0 - (rack-width / 2)]] + (rect [400, 400, at : [0, rack-width / 2]]), rack-height]
  beam : extrude [rect [400, rack-width + 400], 500, on : top + (rack-height - 500)]
  price : per-kilogram [6, density : 1800, low : 4.8, high : 8, source : "library"]
-- ===== file parts/rack-pipe.sp
rack-pipe : part "Pipe Run"
  colour : #c7a24a
  run : extrude [circle 300 - (circle 270), bent-spacing, on : side]
  price : per-metre [700, low : 550, high : 950, source : "library"]
-- ===== file parts/line-valve.sp
line-valve : part "Valve"
  colour : #d14b3f
  body : extrude [circle 450, 900]
  kind : "valve"
  price : per-piece [7500, low : 5500, high : 11000, source : "library"]
-- ===== file parts/cable-tray.sp
cable-tray : part "Cable Tray"
  colour : #8c8c8c
  tray : extrude [rect [600, 150], bent-spacing, on : side]
  price : per-metre [260, low : 200, high : 350, source : "library"]
-- ===== file parts/storage-tank.sp
storage-tank : part "Storage Tank"
  colour : #e2e2e2
  shell : extrude [circle 7000 - (circle 6980), 12000]
  price : per-piece [1800000, low : 1400000, high : 2400000, source : "judgment"]
-- ===== file parts/transformer.sp
transformer : part "Transformer"
  colour : #5d6b5a
  body : extrude [rect [6000, 4000], 5000]
  price : per-piece [4200000, low : 3500000, high : 5200000, source : "vendor quote"]
-- ===== file parts/service-building.sp
service-building : part "Service Building"
  colour : #efe4d2
  walls : extrude [rect [40000, 20000], 12000]
  windows : cut [rect [36000, 2000, at : [0, 0]], on : front]
  price : per-square-metre [2600, thickness : 20000, low : 2200, high : 3200, source : "judgment"]

-- ===== file assembly/plant.sp
plant : assembly "Northshore 1"
  ground : add site
  grounded : fixed ground
  rb-basemat : add basemat-slab
  rb-basemat-placed : set-out [rb-basemat, [0, 0, 0]]
  rb-containment : add containment
  rb-containment-placed : set-out [rb-containment, [0, 0, 0]]
  rb-dome : add dome
  rb-dome-placed : set-out [rb-dome, [0, 0, 0]]
  rb-floor-1 : add floor-ring
  rb-floor-1-placed : set-out [rb-floor-1, [0, 8000, 0]]
  rb-floor-2 : add floor-ring
  rb-floor-2-placed : set-out [rb-floor-2, [0, 18000, 0]]
  rb-floor-3 : add floor-ring
  rb-floor-3-placed : set-out [rb-floor-3, [0, 28000, 0]]
  rb-vessel : add vessel
  rb-vessel-placed : set-out [rb-vessel, [0, 2000, 0]]
  rb-steam-generator-1 : add steam-generator
  rb-steam-generator-1-placed : set-out [rb-steam-generator-1, [7000, 2000, 0]]
  rb-steam-generator-2 : add steam-generator
  rb-steam-generator-2-placed : set-out [rb-steam-generator-2, [-7000, 2000, 0]]
  rb-pressurizer : add pressurizer
  rb-pressurizer-placed : set-out [rb-pressurizer, [0, 8000, 8000]]
  rb-coolant-pump-1 : add coolant-pump
  rb-coolant-pump-1-placed : set-out [rb-coolant-pump-1, [5000, 0, 6000]]
  rb-coolant-pump-2 : add coolant-pump
  rb-coolant-pump-2-placed : set-out [rb-coolant-pump-2, [-5000, 0, 6000]]
  rb-coolant-pump-3 : add coolant-pump
  rb-coolant-pump-3-placed : set-out [rb-coolant-pump-3, [5000, 0, -6000]]
  rb-coolant-pump-4 : add coolant-pump
  rb-coolant-pump-4-placed : set-out [rb-coolant-pump-4, [-5000, 0, -6000]]
  -- the turbine hall: 11 frames of two columns, a truss each, cladding both sides
  hall-columns : range ((bays + 1) * 2) collect [i | add hall-column]
  hall-columns-placed : range ((bays + 1) * 2) collect [i | set-out [hall-columns @ i, [40000 + ((i - 1) % (bays + 1) * bay), 0, -18000 + (((i - 1) / (bays + 1)) floor * hall-span)]]]
  hall-trusses : range (bays + 1) collect [i | add roof-truss]
  hall-trusses-placed : range (bays + 1) collect [i | set-out [hall-trusses @ i, [40000 + ((i - 1) * bay), 0, -18000], turn : -90]]
  hall-cladding : range (bays * 2) collect [i | add wall-panel]
  hall-cladding-placed : range (bays * 2) collect [i | set-out [hall-cladding @ i, [40000 + ((i - 1) % bays * bay), 0, -18000 + (((i - 1) / bays) floor * hall-span) + (((((i - 1) / bays) floor) * 2 - 1) * 400)]]]
  th-condenser : add condenser
  th-condenser-placed : set-out [th-condenser, [48000, 0, 0]]
  th-turbine : add turbine
  th-turbine-placed : set-out [th-turbine, [46000, 0, 0]]
  th-generator : add generator-set
  th-generator-placed : set-out [th-generator, [71000, 0, 0]]
  ct-tower : add cooling-tower
  ct-tower-placed : set-out [ct-tower, [-90000, 0, 60000]]
  -- the pipe rack: 24 bents, 6 lines along it, valves and a cable tray
  rack-bents : range bents collect [i | add rack-bent]
  rack-bents-placed : range bents collect [i | set-out [rack-bents @ i, [40000 + ((i - 1) * bent-spacing), 0, 42000]]]
  rack-pipes : range (bents * lines) collect [i | add rack-pipe]
  rack-pipes-placed : range (bents * lines) collect [i | set-out [rack-pipes @ i, [40000 + (((i - 1) % bents) * bent-spacing), rack-height + 300, 42000 - (rack-width / 2) + 600 + (((i - 1) / bents) floor * ((rack-width - 1200) / (lines - 1)))]]]
  rack-trays : range bents collect [i | add cable-tray]
  rack-trays-placed : range bents collect [i | set-out [rack-trays @ i, [40000 + ((i - 1) * bent-spacing), rack-height + 1800, 42000]]]
  rack-valves : range (lines * valves-a-line) collect [i | add line-valve]
  rack-valves-placed : range (lines * valves-a-line) collect [i | set-out [rack-valves @ i, [40000 + ((((i - 1) % valves-a-line) + 1) * (bents * bent-spacing / (valves-a-line + 1))) + ((((i - 1) / valves-a-line) floor % 2) * (bents * bent-spacing / (valves-a-line + 1) / 2)), rack-height + 600, 42000 - (rack-width / 2) + 600 + (((i - 1) / valves-a-line) floor * ((rack-width - 1200) / (lines - 1)))]]]
  tank-1 : add storage-tank
  tank-1-placed : set-out [tank-1, [-40000, 0, 70000]]
  tank-2 : add storage-tank
  tank-2-placed : set-out [tank-2, [-22000, 0, 70000]]
  tank-3 : add storage-tank
  tank-3-placed : set-out [tank-3, [-4000, 0, 70000]]
  tank-4 : add storage-tank
  tank-4-placed : set-out [tank-4, [14000, 0, 70000]]
  sy-transformer-1 : add transformer
  sy-transformer-1-placed : set-out [sy-transformer-1, [140000, 0, -10000]]
  sy-transformer-2 : add transformer
  sy-transformer-2-placed : set-out [sy-transformer-2, [152000, 0, -10000]]
  sy-transformer-3 : add transformer
  sy-transformer-3-placed : set-out [sy-transformer-3, [164000, 0, -10000]]
  service : add service-building
  service-placed : set-out [service, [60000, 0, -70000]]
  -- clashes reviewed and accepted: what is meant to pass through or sit in something else
  ok-basemat : approve-clash [ground, rb-basemat, "the basemat is cast in the excavation, below grade"]
  ok-condenser : approve-clash [ground, th-condenser, "the condenser pit is below grade"]
  ok-floor-1-steam-generator-1 : approve-clash [rb-floor-1, rb-steam-generator-1, "the steam generator passes through a penetration in the operating floor"]
  ok-floor-1-steam-generator-2 : approve-clash [rb-floor-1, rb-steam-generator-2, "the steam generator passes through a penetration in the operating floor"]
  ok-floor-1-pressurizer : approve-clash [rb-floor-1, rb-pressurizer, "the pressurizer passes through a penetration in the operating floor"]
  ok-floor-2-steam-generator-1 : approve-clash [rb-floor-2, rb-steam-generator-1, "the steam generator passes through a penetration in the operating floor"]
  ok-floor-2-steam-generator-2 : approve-clash [rb-floor-2, rb-steam-generator-2, "the steam generator passes through a penetration in the operating floor"]
  ok-floor-2-pressurizer : approve-clash [rb-floor-2, rb-pressurizer, "the pressurizer passes through a penetration in the operating floor"]

-- ===== file schedule/constraints.sp
  construction-licence : permit ["licence to construct", 2027-02-15, passed : true]
  site-access : access ["site handed over, roads and laydown ready", 2027-02-26, passed : true]
  ewp-1 : engineering-package ["basemat and containment issued for construction", 2027-02-20, passed : true]
  ewp-2 : engineering-package ["turbine hall steel issued", 2027-05-14]
  ewp-3 : engineering-package ["piping isometrics issued, rack", 2027-09-10]
  ewp-4 : engineering-package ["electrical and controls issued", 2027-11-19]
  ewp-5 : engineering-package ["nuclear steam supply installation procedures", 2028-01-14]
  pwp-1 : procurement-package ["rebar and embeds on site", 2027-03-12]
  pwp-2 : procurement-package ["structural steel on site", 2027-06-25]
  pwp-3 : procurement-package ["reactor vessel delivered", 2028-04-14]
  pwp-4 : procurement-package ["steam generators delivered", 2028-05-26]
  pwp-5 : procurement-package ["turbine and generator delivered", 2028-03-03]
  pwp-6 : procurement-package ["pipe and valves on site", 2027-10-08]
  pwp-7 : procurement-package ["transformers delivered", 2028-06-30]
-- ===== file schedule/cwa-1-reactor-building.sp
  rb-excavation : package ["CWA-1 reactor building", 2027-03-01, 2027-04-23, after : [construction-licence, site-access], fastest : 34, slowest : 61, construction-package : "CWP-1.1 earthworks", crew : "operators", crew-size : 12, cost : [553331, 650978, 878820]]
  rb-basemat-pour-1 : package ["CWA-1 reactor building", 2027-04-26, 2027-04-29, after : [rb-excavation, ewp-1, pwp-1], installs : [rb-basemat], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [103544, 121817, 164453]]
  rb-basemat-pour-2 : package ["CWA-1 reactor building", 2027-04-30, 2027-05-05, after : [rb-basemat-pour-1], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [93882, 110450, 149108]]
  rb-basemat-pour-3 : package ["CWA-1 reactor building", 2027-05-06, 2027-05-11, after : [rb-basemat-pour-2], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [103593, 121874, 164530]]
  rb-basemat-pour-4 : package ["CWA-1 reactor building", 2027-05-12, 2027-05-17, after : [rb-basemat-pour-3], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [117014, 137663, 185845]]
  rb-basemat-pour-5 : package ["CWA-1 reactor building", 2027-05-18, 2027-05-21, after : [rb-basemat-pour-4], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [105761, 124425, 167974]]
  rb-basemat-pour-6 : package ["CWA-1 reactor building", 2027-05-24, 2027-05-27, after : [rb-basemat-pour-5], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [110163, 129604, 174965]]
  rb-basemat-pour-7 : package ["CWA-1 reactor building", 2027-05-28, 2027-06-02, after : [rb-basemat-pour-6], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [98393, 115756, 156271]]
  rb-basemat-pour-8 : package ["CWA-1 reactor building", 2027-06-03, 2027-06-08, after : [rb-basemat-pour-7], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [105879, 124564, 168161]]
  rb-basemat-pour-9 : package ["CWA-1 reactor building", 2027-06-09, 2027-06-14, after : [rb-basemat-pour-8], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [104206, 122595, 165503]]
  rb-basemat-pour-10 : package ["CWA-1 reactor building", 2027-06-15, 2027-06-18, after : [rb-basemat-pour-9], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [97741, 114989, 155235]]
  rb-basemat-pour-11 : package ["CWA-1 reactor building", 2027-06-21, 2027-06-24, after : [rb-basemat-pour-10], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [100775, 118559, 160055]]
  rb-basemat-pour-12 : package ["CWA-1 reactor building", 2027-06-25, 2027-06-30, after : [rb-basemat-pour-11], fastest : 3, slowest : 7, construction-package : "CWP-1.2 basemat", crew : "concrete crew", crew-size : 24, cost : [96495, 113524, 153257]]
  rb-containment-lift-1 : package ["CWA-1 reactor building", 2027-07-01, 2027-07-13, after : [rb-basemat-pour-12], installs : [rb-containment], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [332699, 391411, 528405]]
  rb-containment-lift-2 : package ["CWA-1 reactor building", 2027-07-14, 2027-07-26, after : [rb-containment-lift-1], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [303736, 357336, 482404]]
  rb-containment-lift-3 : package ["CWA-1 reactor building", 2027-07-27, 2027-08-06, after : [rb-containment-lift-2], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [304718, 358492, 483964]]
  rb-containment-lift-4 : package ["CWA-1 reactor building", 2027-08-09, 2027-08-19, after : [rb-containment-lift-3], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [325054, 382416, 516262]]
  rb-containment-lift-5 : package ["CWA-1 reactor building", 2027-08-20, 2027-09-01, after : [rb-containment-lift-4], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [318585, 374806, 505988]]
  rb-containment-lift-6 : package ["CWA-1 reactor building", 2027-09-02, 2027-09-14, after : [rb-containment-lift-5], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [287424, 338146, 456497]]
  rb-floor-1-pour : package ["CWA-1 reactor building", 2027-09-15, 2027-10-08, after : [rb-containment-lift-6], installs : [rb-floor-1], fastest : 15, slowest : 28, construction-package : "CWP-1.4 internal structures", crew : "concrete crew", crew-size : 18, cost : [400927, 471679, 636767]]
  rb-containment-lift-7 : package ["CWA-1 reactor building", 2027-09-15, 2027-09-27, after : [rb-containment-lift-6], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [308006, 362360, 489186]]
  rb-containment-lift-8 : package ["CWA-1 reactor building", 2027-09-28, 2027-10-08, after : [rb-containment-lift-7], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [339702, 399649, 539526]]
  rb-containment-lift-9 : package ["CWA-1 reactor building", 2027-10-11, 2027-10-21, after : [rb-containment-lift-8], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [285665, 336076, 453703]]
  rb-containment-lift-10 : package ["CWA-1 reactor building", 2027-10-22, 2027-11-03, after : [rb-containment-lift-9], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [291669, 343140, 463239]]
  rb-containment-lift-11 : package ["CWA-1 reactor building", 2027-11-04, 2027-11-16, after : [rb-containment-lift-10], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [269178, 316680, 427518]]
  rb-containment-lift-12 : package ["CWA-1 reactor building", 2027-11-17, 2027-11-29, after : [rb-containment-lift-11], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [327611, 385425, 520324]]
  rb-floor-2-pour : package ["CWA-1 reactor building", 2027-11-30, 2027-12-23, after : [rb-containment-lift-12], installs : [rb-floor-2], fastest : 15, slowest : 28, construction-package : "CWP-1.4 internal structures", crew : "concrete crew", crew-size : 18, cost : [376019, 442375, 597206]]
  rb-containment-lift-13 : package ["CWA-1 reactor building", 2027-11-30, 2027-12-10, after : [rb-containment-lift-12], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [327984, 385864, 520916]]
  rb-containment-lift-14 : package ["CWA-1 reactor building", 2027-12-13, 2027-12-23, after : [rb-containment-lift-13], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [293704, 345534, 466471]]
  rb-containment-lift-15 : package ["CWA-1 reactor building", 2027-12-24, 2028-01-05, after : [rb-containment-lift-14], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [336693, 396109, 534747]]
  rb-containment-lift-16 : package ["CWA-1 reactor building", 2028-01-06, 2028-01-18, after : [rb-containment-lift-15], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [323423, 380498, 513672]]
  rb-containment-lift-17 : package ["CWA-1 reactor building", 2028-01-19, 2028-01-31, after : [rb-containment-lift-16], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [328392, 386344, 521564]]
  rb-containment-lift-18 : package ["CWA-1 reactor building", 2028-02-01, 2028-02-11, after : [rb-containment-lift-17], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [266660, 313718, 423519]]
  rb-floor-3-pour : package ["CWA-1 reactor building", 2028-02-14, 2028-03-08, after : [rb-containment-lift-18], installs : [rb-floor-3], fastest : 15, slowest : 28, construction-package : "CWP-1.4 internal structures", crew : "concrete crew", crew-size : 18, cost : [394911, 464601, 627211]]
  rb-containment-lift-19 : package ["CWA-1 reactor building", 2028-02-14, 2028-02-24, after : [rb-containment-lift-18], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [339484, 399393, 539181]]
  rb-containment-lift-20 : package ["CWA-1 reactor building", 2028-02-25, 2028-03-08, after : [rb-containment-lift-19], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [321870, 378670, 511205]]
  rb-containment-lift-21 : package ["CWA-1 reactor building", 2028-03-09, 2028-03-21, after : [rb-containment-lift-20], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [299100, 351882, 475041]]
  rb-containment-lift-22 : package ["CWA-1 reactor building", 2028-03-22, 2028-04-03, after : [rb-containment-lift-21], fastest : 8, slowest : 15, construction-package : "CWP-1.3 containment", crew : "slipform crew", crew-size : 30, cost : [312868, 368080, 496908]]
  rb-dome-set : package ["CWA-1 reactor building", 2028-04-04, 2028-05-15, after : [rb-containment-lift-22], installs : [rb-dome], fastest : 26, slowest : 46, construction-package : "CWP-1.3 containment", crew : "ironworkers", crew-size : 22, cost : [697626, 820737, 1107995]]
  rb-vessel-set : package ["CWA-1 reactor building", 2028-04-17, 2028-05-19, after : [rb-containment-lift-12, pwp-3, ewp-5], installs : [rb-vessel], fastest : 21, slowest : 39, construction-package : "CWP-1.5 nuclear steam supply", crew : "riggers", crew-size : 16, cost : [414040, 487106, 657593]]
  rb-steam-generator-1-set : package ["CWA-1 reactor building", 2028-05-29, 2028-06-23, after : [rb-vessel-set, pwp-4], installs : [rb-steam-generator-1], fastest : 17, slowest : 31, construction-package : "CWP-1.5 nuclear steam supply", crew : "riggers", crew-size : 16, cost : [396560, 466541, 629830]]
  rb-steam-generator-2-set : package ["CWA-1 reactor building", 2028-05-29, 2028-06-23, after : [rb-vessel-set, pwp-4], installs : [rb-steam-generator-2], fastest : 17, slowest : 31, construction-package : "CWP-1.5 nuclear steam supply", crew : "riggers", crew-size : 16, cost : [372983, 438803, 592384]]
  rb-pressurizer-set : package ["CWA-1 reactor building", 2028-05-22, 2028-06-06, after : [rb-vessel-set], installs : [rb-pressurizer], fastest : 10, slowest : 19, construction-package : "CWP-1.5 nuclear steam supply", crew : "riggers", crew-size : 12, cost : [177752, 209120, 282312]]
  rb-coolant-pump-1-set : package ["CWA-1 reactor building", 2028-05-22, 2028-06-02, after : [rb-vessel-set], installs : [rb-coolant-pump-1], fastest : 8, slowest : 16, construction-package : "CWP-1.5 nuclear steam supply", crew : "millwrights", crew-size : 8, cost : [83786, 98572, 133072]]
  rb-coolant-pump-2-set : package ["CWA-1 reactor building", 2028-05-22, 2028-06-02, after : [rb-vessel-set], installs : [rb-coolant-pump-2], fastest : 8, slowest : 16, construction-package : "CWP-1.5 nuclear steam supply", crew : "millwrights", crew-size : 8, cost : [87796, 103289, 139440]]
  rb-coolant-pump-3-set : package ["CWA-1 reactor building", 2028-05-22, 2028-06-02, after : [rb-vessel-set], installs : [rb-coolant-pump-3], fastest : 8, slowest : 16, construction-package : "CWP-1.5 nuclear steam supply", crew : "millwrights", crew-size : 8, cost : [97458, 114656, 154786]]
  rb-coolant-pump-4-set : package ["CWA-1 reactor building", 2028-05-22, 2028-06-02, after : [rb-vessel-set], installs : [rb-coolant-pump-4], fastest : 8, slowest : 16, construction-package : "CWP-1.5 nuclear steam supply", crew : "millwrights", crew-size : 8, cost : [81499, 95881, 129439]]
  rb-primary-piping-1 : package ["CWA-1 reactor building", 2028-06-26, 2028-07-05, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [126593, 148933, 201060]]
  rb-primary-piping-2 : package ["CWA-1 reactor building", 2028-07-06, 2028-07-17, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-1], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [124402, 146355, 197579]]
  rb-primary-piping-3 : package ["CWA-1 reactor building", 2028-07-18, 2028-07-27, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-2], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [117349, 138058, 186378]]
  rb-primary-piping-4 : package ["CWA-1 reactor building", 2028-07-28, 2028-08-08, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-3], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [134207, 157891, 213153]]
  rb-primary-piping-5 : package ["CWA-1 reactor building", 2028-08-09, 2028-08-18, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set, rb-primary-piping-4], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [131105, 154241, 208225]]
  rb-primary-piping-6 : package ["CWA-1 reactor building", 2028-08-21, 2028-08-30, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-5], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [122677, 144326, 194840]]
  rb-primary-piping-7 : package ["CWA-1 reactor building", 2028-08-31, 2028-09-11, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-6], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [134549, 158293, 213696]]
  rb-primary-piping-8 : package ["CWA-1 reactor building", 2028-09-12, 2028-09-21, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-7], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [141580, 166565, 224863]]
  rb-primary-piping-9 : package ["CWA-1 reactor building", 2028-09-22, 2028-10-03, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set, rb-primary-piping-8], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [112430, 132270, 178564]]
  rb-primary-piping-10 : package ["CWA-1 reactor building", 2028-10-04, 2028-10-13, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-9], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [142208, 167303, 225859]]
  rb-primary-piping-11 : package ["CWA-1 reactor building", 2028-10-16, 2028-10-25, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-10], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [118282, 139155, 187859]]
  rb-primary-piping-12 : package ["CWA-1 reactor building", 2028-10-26, 2028-11-06, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-11], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [123643, 145462, 196374]]
  rb-primary-piping-13 : package ["CWA-1 reactor building", 2028-11-07, 2028-11-16, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set, rb-primary-piping-12], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [116336, 136866, 184769]]
  rb-primary-piping-14 : package ["CWA-1 reactor building", 2028-11-17, 2028-11-28, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-13], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [111201, 130825, 176614]]
  rb-primary-piping-15 : package ["CWA-1 reactor building", 2028-11-29, 2028-12-08, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-14], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [128048, 150645, 203371]]
  rb-primary-piping-16 : package ["CWA-1 reactor building", 2028-12-11, 2028-12-20, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-15], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [113379, 133387, 180072]]
  rb-primary-piping-17 : package ["CWA-1 reactor building", 2028-12-21, 2029-01-01, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set, rb-primary-piping-16], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [129102, 151885, 205045]]
  rb-primary-piping-18 : package ["CWA-1 reactor building", 2029-01-02, 2029-01-11, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-17], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [140208, 164951, 222684]]
  rb-primary-piping-19 : package ["CWA-1 reactor building", 2029-01-12, 2029-01-23, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-18], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [136225, 160265, 216358]]
  rb-primary-piping-20 : package ["CWA-1 reactor building", 2029-01-24, 2029-02-02, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-19], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [115267, 135608, 183071]]
  rb-primary-piping-21 : package ["CWA-1 reactor building", 2029-02-05, 2029-02-14, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set, rb-primary-piping-20], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [115867, 136314, 184024]]
  rb-primary-piping-22 : package ["CWA-1 reactor building", 2029-02-15, 2029-02-26, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-21], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [137727, 162032, 218743]]
  rb-primary-piping-23 : package ["CWA-1 reactor building", 2029-02-27, 2029-03-08, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-22], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [126467, 148785, 200860]]
  rb-primary-piping-24 : package ["CWA-1 reactor building", 2029-03-09, 2029-03-20, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-23], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [142128, 167210, 225734]]
  rb-primary-piping-25 : package ["CWA-1 reactor building", 2029-03-21, 2029-03-30, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set, rb-primary-piping-24], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [121387, 142808, 192791]]
  rb-primary-piping-26 : package ["CWA-1 reactor building", 2029-04-02, 2029-04-11, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-25], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [128386, 151042, 203907]]
  rb-primary-piping-27 : package ["CWA-1 reactor building", 2029-04-12, 2029-04-23, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-26], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [122665, 144312, 194821]]
  rb-primary-piping-28 : package ["CWA-1 reactor building", 2029-04-24, 2029-05-03, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-27], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [112367, 132196, 178465]]
  rb-primary-piping-29 : package ["CWA-1 reactor building", 2029-05-04, 2029-05-15, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set, rb-primary-piping-28], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [125684, 147863, 199615]]
  rb-primary-piping-30 : package ["CWA-1 reactor building", 2029-05-16, 2029-05-25, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-29], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [126339, 148634, 200656]]
  rb-primary-piping-31 : package ["CWA-1 reactor building", 2029-05-28, 2029-06-06, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-30], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [121959, 143481, 193699]]
  rb-primary-piping-32 : package ["CWA-1 reactor building", 2029-06-07, 2029-06-18, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-31], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [142082, 167155, 225659]]
  rb-primary-piping-33 : package ["CWA-1 reactor building", 2029-06-19, 2029-06-28, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set, rb-primary-piping-32], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [132730, 156153, 210807]]
  rb-primary-piping-34 : package ["CWA-1 reactor building", 2029-06-29, 2029-07-10, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-33], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [115599, 135999, 183599]]
  rb-primary-piping-35 : package ["CWA-1 reactor building", 2029-07-11, 2029-07-20, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-34], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [109647, 128997, 174146]]
  rb-primary-piping-36 : package ["CWA-1 reactor building", 2029-07-23, 2029-08-01, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-35], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [112439, 132281, 178579]]
  rb-primary-piping-37 : package ["CWA-1 reactor building", 2029-08-02, 2029-08-13, after : [rb-steam-generator-2-set, rb-coolant-pump-2-set, rb-primary-piping-36], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [114452, 134649, 181776]]
  rb-primary-piping-38 : package ["CWA-1 reactor building", 2029-08-14, 2029-08-23, after : [rb-steam-generator-1-set, rb-coolant-pump-3-set, rb-primary-piping-37], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [113478, 133503, 180229]]
  rb-primary-piping-39 : package ["CWA-1 reactor building", 2029-08-24, 2029-09-04, after : [rb-steam-generator-2-set, rb-coolant-pump-4-set, rb-primary-piping-38], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [111429, 131093, 176976]]
  rb-primary-piping-40 : package ["CWA-1 reactor building", 2029-09-05, 2029-09-14, after : [rb-steam-generator-1-set, rb-coolant-pump-1-set, rb-primary-piping-39], fastest : 7, slowest : 13, construction-package : "CWP-1.6 primary piping", crew : "pipefitters", crew-size : 14, cost : [135090, 158929, 214554]]
-- ===== file schedule/cwa-2-turbine-hall.sp
  th-bay-1-footings : package ["CWA-2 turbine hall", 2027-04-26, 2027-05-05, after : [rb-excavation], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [119620, 140730, 189986]]
  th-bay-1-steel : package ["CWA-2 turbine hall", 2027-06-28, 2027-07-05, after : [th-bay-1-footings, ewp-2, pwp-2], installs : [hall-columns @ 1, hall-columns @ 12, hall-trusses @ 1], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [78003, 91768, 123887]]
  th-bay-1-cladding : package ["CWA-2 turbine hall", 2027-07-06, 2027-07-12, after : [th-bay-1-steel], installs : [hall-cladding @ 1, hall-cladding @ 11], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [43737, 51455, 69464]]
  th-bay-2-footings : package ["CWA-2 turbine hall", 2027-07-06, 2027-07-15, after : [rb-excavation, th-bay-1-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [124174, 146087, 197217]]
  th-bay-2-steel : package ["CWA-2 turbine hall", 2027-07-16, 2027-07-23, after : [th-bay-2-footings, ewp-2, pwp-2], installs : [hall-columns @ 2, hall-columns @ 13, hall-trusses @ 2], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [77592, 91285, 123235]]
  th-bay-2-cladding : package ["CWA-2 turbine hall", 2027-07-26, 2027-07-30, after : [th-bay-2-steel], installs : [hall-cladding @ 2, hall-cladding @ 12], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [45200, 53177, 71789]]
  th-bay-3-footings : package ["CWA-2 turbine hall", 2027-07-26, 2027-08-04, after : [rb-excavation, th-bay-2-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [128313, 150956, 203791]]
  th-bay-3-steel : package ["CWA-2 turbine hall", 2027-08-05, 2027-08-12, after : [th-bay-3-footings, ewp-2, pwp-2], installs : [hall-columns @ 3, hall-columns @ 14, hall-trusses @ 3], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [76565, 90076, 121603]]
  th-bay-3-cladding : package ["CWA-2 turbine hall", 2027-08-13, 2027-08-19, after : [th-bay-3-steel], installs : [hall-cladding @ 3, hall-cladding @ 13], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [45010, 52953, 71487]]
  th-bay-4-footings : package ["CWA-2 turbine hall", 2027-08-13, 2027-08-24, after : [rb-excavation, th-bay-3-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [114559, 134775, 181946]]
  th-bay-4-steel : package ["CWA-2 turbine hall", 2027-08-25, 2027-09-01, after : [th-bay-4-footings, ewp-2, pwp-2], installs : [hall-columns @ 4, hall-columns @ 15, hall-trusses @ 4], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [74732, 87920, 118692]]
  th-bay-4-cladding : package ["CWA-2 turbine hall", 2027-09-02, 2027-09-08, after : [th-bay-4-steel], installs : [hall-cladding @ 4, hall-cladding @ 14], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [42961, 50542, 68232]]
  th-bay-5-footings : package ["CWA-2 turbine hall", 2027-09-02, 2027-09-13, after : [rb-excavation, th-bay-4-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [120598, 141880, 191538]]
  th-bay-5-steel : package ["CWA-2 turbine hall", 2027-09-14, 2027-09-21, after : [th-bay-5-footings, ewp-2, pwp-2], installs : [hall-columns @ 5, hall-columns @ 16, hall-trusses @ 5], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [76900, 90471, 122136]]
  th-bay-5-cladding : package ["CWA-2 turbine hall", 2027-09-22, 2027-09-28, after : [th-bay-5-steel], installs : [hall-cladding @ 5, hall-cladding @ 15], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [45104, 53063, 71635]]
  th-bay-6-footings : package ["CWA-2 turbine hall", 2027-09-22, 2027-10-01, after : [rb-excavation, th-bay-5-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [132205, 155535, 209972]]
  th-bay-6-steel : package ["CWA-2 turbine hall", 2027-10-04, 2027-10-11, after : [th-bay-6-footings, ewp-2, pwp-2], installs : [hall-columns @ 6, hall-columns @ 17, hall-trusses @ 6], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [82613, 97192, 131209]]
  th-bay-6-cladding : package ["CWA-2 turbine hall", 2027-10-12, 2027-10-18, after : [th-bay-6-steel], installs : [hall-cladding @ 6, hall-cladding @ 16], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [40533, 47686, 64376]]
  th-bay-7-footings : package ["CWA-2 turbine hall", 2027-10-12, 2027-10-21, after : [rb-excavation, th-bay-6-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [109733, 129098, 174282]]
  th-bay-7-steel : package ["CWA-2 turbine hall", 2027-10-22, 2027-10-29, after : [th-bay-7-footings, ewp-2, pwp-2], installs : [hall-columns @ 7, hall-columns @ 18, hall-trusses @ 7], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [74366, 87490, 118112]]
  th-bay-7-cladding : package ["CWA-2 turbine hall", 2027-11-01, 2027-11-05, after : [th-bay-7-steel], installs : [hall-cladding @ 7, hall-cladding @ 17], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [41229, 48505, 65482]]
  th-bay-8-footings : package ["CWA-2 turbine hall", 2027-11-01, 2027-11-10, after : [rb-excavation, th-bay-7-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [135620, 159553, 215397]]
  th-bay-8-steel : package ["CWA-2 turbine hall", 2027-11-11, 2027-11-18, after : [th-bay-8-footings, ewp-2, pwp-2], installs : [hall-columns @ 8, hall-columns @ 19, hall-trusses @ 8], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [87800, 103294, 139447]]
  th-bay-8-cladding : package ["CWA-2 turbine hall", 2027-11-19, 2027-11-25, after : [th-bay-8-steel], installs : [hall-cladding @ 8, hall-cladding @ 18], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [41310, 48600, 65610]]
  th-bay-9-footings : package ["CWA-2 turbine hall", 2027-11-19, 2027-11-30, after : [rb-excavation, th-bay-8-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [135881, 159860, 215811]]
  th-bay-9-steel : package ["CWA-2 turbine hall", 2027-12-01, 2027-12-08, after : [th-bay-9-footings, ewp-2, pwp-2], installs : [hall-columns @ 9, hall-columns @ 20, hall-trusses @ 9], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [88686, 104336, 140854]]
  th-bay-9-cladding : package ["CWA-2 turbine hall", 2027-12-09, 2027-12-15, after : [th-bay-9-steel], installs : [hall-cladding @ 9, hall-cladding @ 19], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [46717, 54961, 74197]]
  th-bay-10-footings : package ["CWA-2 turbine hall", 2027-12-09, 2027-12-20, after : [rb-excavation, th-bay-9-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [128095, 150700, 203445]]
  th-bay-10-steel : package ["CWA-2 turbine hall", 2027-12-21, 2027-12-28, after : [th-bay-10-footings, ewp-2, pwp-2], installs : [hall-columns @ 10, hall-columns @ 21, hall-trusses @ 10], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [77500, 91177, 123089]]
  th-bay-10-cladding : package ["CWA-2 turbine hall", 2027-12-29, 2028-01-04, after : [th-bay-10-steel], installs : [hall-cladding @ 10, hall-cladding @ 20], fastest : 4, slowest : 9, construction-package : "CWP-2.3 envelope", crew : "cladders", crew-size : 8, cost : [46330, 54506, 73583]]
  th-bay-11-footings : package ["CWA-2 turbine hall", 2027-12-29, 2028-01-07, after : [rb-excavation, th-bay-10-steel], fastest : 7, slowest : 13, construction-package : "CWP-2.1 foundations", crew : "concrete crew", crew-size : 14, cost : [118131, 138978, 187620]]
  th-bay-11-steel : package ["CWA-2 turbine hall", 2028-01-10, 2028-01-17, after : [th-bay-11-footings, ewp-2, pwp-2], installs : [hall-columns @ 11, hall-columns @ 22, hall-trusses @ 11], fastest : 5, slowest : 10, construction-package : "CWP-2.2 structural steel", crew : "ironworkers", crew-size : 12, cost : [77772, 91497, 123521]]
  th-condenser-set : package ["CWA-2 turbine hall", 2027-10-12, 2027-11-22, after : [th-bay-6-steel], installs : [th-condenser], fastest : 26, slowest : 46, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 14, cost : [493981, 581154, 784558]]
  th-turbine-set : package ["CWA-2 turbine hall", 2028-03-06, 2028-05-26, after : [th-condenser-set, pwp-5], installs : [th-turbine], fastest : 51, slowest : 91, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 20, cost : [1260803, 1483298, 2002452]]
  th-generator-set : package ["CWA-2 turbine hall", 2028-05-29, 2028-07-21, after : [th-turbine-set], installs : [th-generator], fastest : 34, slowest : 61, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 14, cost : [698598, 821880, 1109538]]
  th-alignment-1 : package ["CWA-2 turbine hall", 2028-07-24, 2028-07-31, after : [th-generator-set], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [38544, 45346, 61217]]
  th-alignment-2 : package ["CWA-2 turbine hall", 2028-08-01, 2028-08-08, after : [th-generator-set, th-alignment-1], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [36326, 42737, 57695]]
  th-alignment-3 : package ["CWA-2 turbine hall", 2028-08-09, 2028-08-16, after : [th-generator-set, th-alignment-2], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [41614, 48958, 66093]]
  th-alignment-4 : package ["CWA-2 turbine hall", 2028-08-17, 2028-08-24, after : [th-generator-set, th-alignment-3], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [38054, 44769, 60438]]
  th-alignment-5 : package ["CWA-2 turbine hall", 2028-08-25, 2028-09-01, after : [th-generator-set, th-alignment-4], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [39602, 46591, 62898]]
  th-alignment-6 : package ["CWA-2 turbine hall", 2028-09-04, 2028-09-11, after : [th-generator-set, th-alignment-5], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [41021, 48260, 65151]]
  th-alignment-7 : package ["CWA-2 turbine hall", 2028-09-12, 2028-09-19, after : [th-generator-set, th-alignment-6], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [37266, 43842, 59187]]
  th-alignment-8 : package ["CWA-2 turbine hall", 2028-09-20, 2028-09-27, after : [th-generator-set, th-alignment-7], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [37235, 43806, 59138]]
  th-alignment-9 : package ["CWA-2 turbine hall", 2028-09-28, 2028-10-05, after : [th-generator-set, th-alignment-8], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [42299, 49763, 67180]]
  th-alignment-10 : package ["CWA-2 turbine hall", 2028-10-06, 2028-10-13, after : [th-generator-set, th-alignment-9], fastest : 5, slowest : 10, construction-package : "CWP-2.4 turbine island", crew : "millwrights", crew-size : 6, cost : [44858, 52774, 71245]]
-- ===== file schedule/cwa-3-pipe-rack.sp
  pr-bent-1-foundation : package ["CWA-3 pipe rack", 2027-03-01, 2027-03-03, after : [site-access], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24108, 28362, 38289]]
  pr-bent-1-erect : package ["CWA-3 pipe rack", 2027-06-28, 2027-06-29, after : [pr-bent-1-foundation, pwp-2], installs : [rack-bents @ 1], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [16126, 18972, 25612]]
  pr-bent-2-foundation : package ["CWA-3 pipe rack", 2027-06-30, 2027-07-02, after : [site-access, pr-bent-1-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24316, 28607, 38619]]
  pr-bent-2-erect : package ["CWA-3 pipe rack", 2027-07-05, 2027-07-06, after : [pr-bent-2-foundation, pwp-2], installs : [rack-bents @ 2], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [16124, 18969, 25608]]
  pr-bent-3-foundation : package ["CWA-3 pipe rack", 2027-07-07, 2027-07-09, after : [site-access, pr-bent-2-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [23815, 28018, 37824]]
  pr-bent-3-erect : package ["CWA-3 pipe rack", 2027-07-12, 2027-07-13, after : [pr-bent-3-foundation, pwp-2], installs : [rack-bents @ 3], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [18572, 21850, 29498]]
  pr-bent-4-foundation : package ["CWA-3 pipe rack", 2027-07-14, 2027-07-16, after : [site-access, pr-bent-3-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [27038, 31809, 42942]]
  pr-bent-4-erect : package ["CWA-3 pipe rack", 2027-07-19, 2027-07-20, after : [pr-bent-4-foundation, pwp-2], installs : [rack-bents @ 4], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [16934, 19922, 26895]]
  pr-bent-5-foundation : package ["CWA-3 pipe rack", 2027-07-21, 2027-07-23, after : [site-access, pr-bent-4-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [26059, 30658, 41388]]
  pr-bent-5-erect : package ["CWA-3 pipe rack", 2027-07-26, 2027-07-27, after : [pr-bent-5-foundation, pwp-2], installs : [rack-bents @ 5], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [17593, 20698, 27942]]
  pr-bent-6-foundation : package ["CWA-3 pipe rack", 2027-07-28, 2027-07-30, after : [site-access, pr-bent-5-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [25824, 30381, 41014]]
  pr-bent-6-erect : package ["CWA-3 pipe rack", 2027-08-02, 2027-08-03, after : [pr-bent-6-foundation, pwp-2], installs : [rack-bents @ 6], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [19172, 22555, 30449]]
  pr-bent-7-foundation : package ["CWA-3 pipe rack", 2027-08-04, 2027-08-06, after : [site-access, pr-bent-6-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24200, 28471, 38436]]
  pr-bent-7-erect : package ["CWA-3 pipe rack", 2027-08-09, 2027-08-10, after : [pr-bent-7-foundation, pwp-2], installs : [rack-bents @ 7], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [17360, 20424, 27572]]
  pr-bent-8-foundation : package ["CWA-3 pipe rack", 2027-08-11, 2027-08-13, after : [site-access, pr-bent-7-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [26701, 31413, 42408]]
  pr-bent-8-erect : package ["CWA-3 pipe rack", 2027-08-16, 2027-08-17, after : [pr-bent-8-foundation, pwp-2], installs : [rack-bents @ 8], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [16180, 19035, 25697]]
  pr-bent-9-foundation : package ["CWA-3 pipe rack", 2027-08-18, 2027-08-20, after : [site-access, pr-bent-8-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [26494, 31169, 42078]]
  pr-bent-9-erect : package ["CWA-3 pipe rack", 2027-08-23, 2027-08-24, after : [pr-bent-9-foundation, pwp-2], installs : [rack-bents @ 9], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [16577, 19502, 26328]]
  pr-bent-10-foundation : package ["CWA-3 pipe rack", 2027-08-25, 2027-08-27, after : [site-access, pr-bent-9-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [28349, 33352, 45025]]
  pr-bent-10-erect : package ["CWA-3 pipe rack", 2027-08-30, 2027-08-31, after : [pr-bent-10-foundation, pwp-2], installs : [rack-bents @ 10], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [16093, 18933, 25560]]
  pr-bent-11-foundation : package ["CWA-3 pipe rack", 2027-09-01, 2027-09-03, after : [site-access, pr-bent-10-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24883, 29274, 39520]]
  pr-bent-11-erect : package ["CWA-3 pipe rack", 2027-09-06, 2027-09-07, after : [pr-bent-11-foundation, pwp-2], installs : [rack-bents @ 11], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [16279, 19152, 25855]]
  pr-bent-12-foundation : package ["CWA-3 pipe rack", 2027-09-08, 2027-09-10, after : [site-access, pr-bent-11-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24001, 28237, 38120]]
  pr-bent-12-erect : package ["CWA-3 pipe rack", 2027-09-13, 2027-09-14, after : [pr-bent-12-foundation, pwp-2], installs : [rack-bents @ 12], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [18385, 21629, 29199]]
  pr-bent-13-foundation : package ["CWA-3 pipe rack", 2027-09-15, 2027-09-17, after : [site-access, pr-bent-12-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24964, 29369, 39648]]
  pr-bent-13-erect : package ["CWA-3 pipe rack", 2027-09-20, 2027-09-21, after : [pr-bent-13-foundation, pwp-2], installs : [rack-bents @ 13], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [19557, 23008, 31061]]
  pr-bent-14-foundation : package ["CWA-3 pipe rack", 2027-09-22, 2027-09-24, after : [site-access, pr-bent-13-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [26944, 31699, 42794]]
  pr-bent-14-erect : package ["CWA-3 pipe rack", 2027-09-27, 2027-09-28, after : [pr-bent-14-foundation, pwp-2], installs : [rack-bents @ 14], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [15714, 18487, 24957]]
  pr-bent-15-foundation : package ["CWA-3 pipe rack", 2027-09-29, 2027-10-01, after : [site-access, pr-bent-14-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [25800, 30353, 40977]]
  pr-bent-15-erect : package ["CWA-3 pipe rack", 2027-10-04, 2027-10-05, after : [pr-bent-15-foundation, pwp-2], installs : [rack-bents @ 15], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [20207, 23773, 32094]]
  pr-bent-16-foundation : package ["CWA-3 pipe rack", 2027-10-06, 2027-10-08, after : [site-access, pr-bent-15-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [29016, 34136, 46084]]
  pr-bent-16-erect : package ["CWA-3 pipe rack", 2027-10-11, 2027-10-12, after : [pr-bent-16-foundation, pwp-2], installs : [rack-bents @ 16], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [19951, 23472, 31687]]
  pr-bent-17-foundation : package ["CWA-3 pipe rack", 2027-10-13, 2027-10-15, after : [site-access, pr-bent-16-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24488, 28810, 38894]]
  pr-bent-17-erect : package ["CWA-3 pipe rack", 2027-10-18, 2027-10-19, after : [pr-bent-17-foundation, pwp-2], installs : [rack-bents @ 17], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [16207, 19067, 25740]]
  pr-bent-18-foundation : package ["CWA-3 pipe rack", 2027-10-20, 2027-10-22, after : [site-access, pr-bent-17-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24373, 28674, 38710]]
  pr-bent-18-erect : package ["CWA-3 pipe rack", 2027-10-25, 2027-10-26, after : [pr-bent-18-foundation, pwp-2], installs : [rack-bents @ 18], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [18921, 22260, 30051]]
  pr-bent-19-foundation : package ["CWA-3 pipe rack", 2027-10-27, 2027-10-29, after : [site-access, pr-bent-18-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [29646, 34878, 47085]]
  pr-bent-19-erect : package ["CWA-3 pipe rack", 2027-11-01, 2027-11-02, after : [pr-bent-19-foundation, pwp-2], installs : [rack-bents @ 19], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [16082, 18920, 25542]]
  pr-bent-20-foundation : package ["CWA-3 pipe rack", 2027-11-03, 2027-11-05, after : [site-access, pr-bent-19-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24052, 28297, 38201]]
  pr-bent-20-erect : package ["CWA-3 pipe rack", 2027-11-08, 2027-11-09, after : [pr-bent-20-foundation, pwp-2], installs : [rack-bents @ 20], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [18013, 21192, 28609]]
  pr-bent-21-foundation : package ["CWA-3 pipe rack", 2027-11-10, 2027-11-12, after : [site-access, pr-bent-20-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [25437, 29926, 40400]]
  pr-bent-21-erect : package ["CWA-3 pipe rack", 2027-11-15, 2027-11-16, after : [pr-bent-21-foundation, pwp-2], installs : [rack-bents @ 21], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [17476, 20560, 27756]]
  pr-bent-22-foundation : package ["CWA-3 pipe rack", 2027-11-17, 2027-11-19, after : [site-access, pr-bent-21-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [26419, 31081, 41959]]
  pr-bent-22-erect : package ["CWA-3 pipe rack", 2027-11-22, 2027-11-23, after : [pr-bent-22-foundation, pwp-2], installs : [rack-bents @ 22], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [20165, 23724, 32027]]
  pr-bent-23-foundation : package ["CWA-3 pipe rack", 2027-11-24, 2027-11-26, after : [site-access, pr-bent-22-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [25168, 29610, 39974]]
  pr-bent-23-erect : package ["CWA-3 pipe rack", 2027-11-29, 2027-11-30, after : [pr-bent-23-foundation, pwp-2], installs : [rack-bents @ 23], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [19105, 22477, 30344]]
  pr-bent-24-foundation : package ["CWA-3 pipe rack", 2027-12-01, 2027-12-03, after : [site-access, pr-bent-23-erect], fastest : 3, slowest : 5, construction-package : "CWP-3.1 foundations", crew : "concrete crew", crew-size : 8, cost : [24847, 29232, 39463]]
  pr-bent-24-erect : package ["CWA-3 pipe rack", 2027-12-06, 2027-12-07, after : [pr-bent-24-foundation, pwp-2], installs : [rack-bents @ 24], fastest : 2, slowest : 4, construction-package : "CWP-3.2 rack steel", crew : "ironworkers", crew-size : 8, cost : [18223, 21439, 28943]]
  pr-line-1-pipe-1 : package ["CWA-3 pipe rack", 2027-10-11, 2027-10-14, after : [pr-bent-3-erect, ewp-3, pwp-6], installs : [rack-pipes @ 1, rack-pipes @ 2, rack-pipes @ 3], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [44713, 52604, 71015]]
  pr-line-1-pipe-4 : package ["CWA-3 pipe rack", 2027-10-15, 2027-10-20, after : [pr-bent-6-erect, ewp-3, pwp-6, pr-line-1-pipe-1], installs : [rack-pipes @ 4, rack-pipes @ 5, rack-pipes @ 6], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [39583, 46568, 62867]]
  pr-line-1-pipe-7 : package ["CWA-3 pipe rack", 2027-10-21, 2027-10-26, after : [pr-bent-9-erect, ewp-3, pwp-6, pr-line-1-pipe-4], installs : [rack-pipes @ 7, rack-pipes @ 8, rack-pipes @ 9], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [50183, 59039, 79703]]
  pr-line-1-pipe-10 : package ["CWA-3 pipe rack", 2027-10-27, 2027-11-01, after : [pr-bent-12-erect, ewp-3, pwp-6, pr-line-1-pipe-7], installs : [rack-pipes @ 10, rack-pipes @ 11, rack-pipes @ 12], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [47026, 55325, 74689]]
  pr-line-1-pipe-13 : package ["CWA-3 pipe rack", 2027-11-02, 2027-11-05, after : [pr-bent-15-erect, ewp-3, pwp-6, pr-line-1-pipe-10], installs : [rack-pipes @ 13, rack-pipes @ 14, rack-pipes @ 15], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [45852, 53943, 72823]]
  pr-line-1-pipe-16 : package ["CWA-3 pipe rack", 2027-11-08, 2027-11-11, after : [pr-bent-18-erect, ewp-3, pwp-6, pr-line-1-pipe-13], installs : [rack-pipes @ 16, rack-pipes @ 17, rack-pipes @ 18], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [50261, 59131, 79827]]
  pr-line-1-pipe-19 : package ["CWA-3 pipe rack", 2027-11-17, 2027-11-22, after : [pr-bent-21-erect, ewp-3, pwp-6, pr-line-1-pipe-16], installs : [rack-pipes @ 19, rack-pipes @ 20, rack-pipes @ 21], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [46481, 54684, 73823]]
  pr-line-1-pipe-22 : package ["CWA-3 pipe rack", 2027-12-08, 2027-12-13, after : [pr-bent-24-erect, ewp-3, pwp-6, pr-line-1-pipe-19], installs : [rack-pipes @ 22, rack-pipes @ 23, rack-pipes @ 24], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [40143, 47227, 63756]]
  pr-line-1-valve-1 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-1-pipe-22], installs : [rack-valves @ 1], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4307, 5067, 6840]]
  pr-line-1-valve-2 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-1-pipe-22], installs : [rack-valves @ 2], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4168, 4904, 6620]]
  pr-line-1-valve-3 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-1-pipe-22], installs : [rack-valves @ 3], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [5070, 5965, 8053]]
  pr-line-1-valve-4 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-1-pipe-22], installs : [rack-valves @ 4], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4990, 5871, 7926]]
  pr-line-1-hydrotest : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-16, after : [pr-line-1-pipe-22], fastest : 3, slowest : 5, construction-package : "CWP-3.4 testing", crew : "test crew", crew-size : 6, cost : [21390, 25165, 33973]]
  pr-line-2-pipe-1 : package ["CWA-3 pipe rack", 2027-10-11, 2027-10-14, after : [pr-bent-3-erect, ewp-3, pwp-6], installs : [rack-pipes @ 25, rack-pipes @ 26, rack-pipes @ 27], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [48823, 57439, 77543]]
  pr-line-2-pipe-4 : package ["CWA-3 pipe rack", 2027-10-15, 2027-10-20, after : [pr-bent-6-erect, ewp-3, pwp-6, pr-line-2-pipe-1], installs : [rack-pipes @ 28, rack-pipes @ 29, rack-pipes @ 30], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [44888, 52810, 71294]]
  pr-line-2-pipe-7 : package ["CWA-3 pipe rack", 2027-10-21, 2027-10-26, after : [pr-bent-9-erect, ewp-3, pwp-6, pr-line-2-pipe-4], installs : [rack-pipes @ 31, rack-pipes @ 32, rack-pipes @ 33], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [39970, 47024, 63482]]
  pr-line-2-pipe-10 : package ["CWA-3 pipe rack", 2027-10-27, 2027-11-01, after : [pr-bent-12-erect, ewp-3, pwp-6, pr-line-2-pipe-7], installs : [rack-pipes @ 34, rack-pipes @ 35, rack-pipes @ 36], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [50605, 59535, 80372]]
  pr-line-2-pipe-13 : package ["CWA-3 pipe rack", 2027-11-02, 2027-11-05, after : [pr-bent-15-erect, ewp-3, pwp-6, pr-line-2-pipe-10], installs : [rack-pipes @ 37, rack-pipes @ 38, rack-pipes @ 39], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [48487, 57043, 77008]]
  pr-line-2-pipe-16 : package ["CWA-3 pipe rack", 2027-11-08, 2027-11-11, after : [pr-bent-18-erect, ewp-3, pwp-6, pr-line-2-pipe-13], installs : [rack-pipes @ 40, rack-pipes @ 41, rack-pipes @ 42], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [49864, 58663, 79195]]
  pr-line-2-pipe-19 : package ["CWA-3 pipe rack", 2027-11-17, 2027-11-22, after : [pr-bent-21-erect, ewp-3, pwp-6, pr-line-2-pipe-16], installs : [rack-pipes @ 43, rack-pipes @ 44, rack-pipes @ 45], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [48011, 56483, 76252]]
  pr-line-2-pipe-22 : package ["CWA-3 pipe rack", 2027-12-08, 2027-12-13, after : [pr-bent-24-erect, ewp-3, pwp-6, pr-line-2-pipe-19], installs : [rack-pipes @ 46, rack-pipes @ 47, rack-pipes @ 48], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [43784, 51511, 69540]]
  pr-line-2-valve-1 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-2-pipe-22], installs : [rack-valves @ 5], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4612, 5426, 7325]]
  pr-line-2-valve-2 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-2-pipe-22], installs : [rack-valves @ 6], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4037, 4749, 6411]]
  pr-line-2-valve-3 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-2-pipe-22], installs : [rack-valves @ 7], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [5024, 5910, 7979]]
  pr-line-2-valve-4 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-2-pipe-22], installs : [rack-valves @ 8], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4899, 5763, 7780]]
  pr-line-2-hydrotest : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-16, after : [pr-line-2-pipe-22], fastest : 3, slowest : 5, construction-package : "CWP-3.4 testing", crew : "test crew", crew-size : 6, cost : [18786, 22101, 29836]]
  pr-line-3-pipe-1 : package ["CWA-3 pipe rack", 2027-10-11, 2027-10-14, after : [pr-bent-3-erect, ewp-3, pwp-6], installs : [rack-pipes @ 49, rack-pipes @ 50, rack-pipes @ 51], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [46147, 54291, 73293]]
  pr-line-3-pipe-4 : package ["CWA-3 pipe rack", 2027-10-15, 2027-10-20, after : [pr-bent-6-erect, ewp-3, pwp-6, pr-line-3-pipe-1], installs : [rack-pipes @ 52, rack-pipes @ 53, rack-pipes @ 54], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [41830, 49212, 66436]]
  pr-line-3-pipe-7 : package ["CWA-3 pipe rack", 2027-10-21, 2027-10-26, after : [pr-bent-9-erect, ewp-3, pwp-6, pr-line-3-pipe-4], installs : [rack-pipes @ 55, rack-pipes @ 56, rack-pipes @ 57], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [43800, 51529, 69564]]
  pr-line-3-pipe-10 : package ["CWA-3 pipe rack", 2027-10-27, 2027-11-01, after : [pr-bent-12-erect, ewp-3, pwp-6, pr-line-3-pipe-7], installs : [rack-pipes @ 58, rack-pipes @ 59, rack-pipes @ 60], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [46544, 54758, 73923]]
  pr-line-3-pipe-13 : package ["CWA-3 pipe rack", 2027-11-02, 2027-11-05, after : [pr-bent-15-erect, ewp-3, pwp-6, pr-line-3-pipe-10], installs : [rack-pipes @ 61, rack-pipes @ 62, rack-pipes @ 63], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [42654, 50181, 67744]]
  pr-line-3-pipe-16 : package ["CWA-3 pipe rack", 2027-11-08, 2027-11-11, after : [pr-bent-18-erect, ewp-3, pwp-6, pr-line-3-pipe-13], installs : [rack-pipes @ 64, rack-pipes @ 65, rack-pipes @ 66], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [44599, 52469, 70833]]
  pr-line-3-pipe-19 : package ["CWA-3 pipe rack", 2027-11-17, 2027-11-22, after : [pr-bent-21-erect, ewp-3, pwp-6, pr-line-3-pipe-16], installs : [rack-pipes @ 67, rack-pipes @ 68, rack-pipes @ 69], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [50042, 58873, 79479]]
  pr-line-3-pipe-22 : package ["CWA-3 pipe rack", 2027-12-08, 2027-12-13, after : [pr-bent-24-erect, ewp-3, pwp-6, pr-line-3-pipe-19], installs : [rack-pipes @ 70, rack-pipes @ 71, rack-pipes @ 72], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [49516, 58254, 78643]]
  pr-line-3-valve-1 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-3-pipe-22], installs : [rack-valves @ 9], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4826, 5678, 7665]]
  pr-line-3-valve-2 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-3-pipe-22], installs : [rack-valves @ 10], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4918, 5786, 7811]]
  pr-line-3-valve-3 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-3-pipe-22], installs : [rack-valves @ 11], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4225, 4971, 6711]]
  pr-line-3-valve-4 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-3-pipe-22], installs : [rack-valves @ 12], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4606, 5419, 7316]]
  pr-line-3-hydrotest : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-16, after : [pr-line-3-pipe-22], fastest : 3, slowest : 5, construction-package : "CWP-3.4 testing", crew : "test crew", crew-size : 6, cost : [20808, 24480, 33048]]
  pr-line-4-pipe-1 : package ["CWA-3 pipe rack", 2027-10-11, 2027-10-14, after : [pr-bent-3-erect, ewp-3, pwp-6], installs : [rack-pipes @ 73, rack-pipes @ 74, rack-pipes @ 75], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [50192, 59049, 79716]]
  pr-line-4-pipe-4 : package ["CWA-3 pipe rack", 2027-10-15, 2027-10-20, after : [pr-bent-6-erect, ewp-3, pwp-6, pr-line-4-pipe-1], installs : [rack-pipes @ 76, rack-pipes @ 77, rack-pipes @ 78], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [39570, 46553, 62847]]
  pr-line-4-pipe-7 : package ["CWA-3 pipe rack", 2027-10-21, 2027-10-26, after : [pr-bent-9-erect, ewp-3, pwp-6, pr-line-4-pipe-4], installs : [rack-pipes @ 79, rack-pipes @ 80, rack-pipes @ 81], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [47811, 56248, 75935]]
  pr-line-4-pipe-10 : package ["CWA-3 pipe rack", 2027-10-27, 2027-11-01, after : [pr-bent-12-erect, ewp-3, pwp-6, pr-line-4-pipe-7], installs : [rack-pipes @ 82, rack-pipes @ 83, rack-pipes @ 84], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [46721, 54966, 74204]]
  pr-line-4-pipe-13 : package ["CWA-3 pipe rack", 2027-11-02, 2027-11-05, after : [pr-bent-15-erect, ewp-3, pwp-6, pr-line-4-pipe-10], installs : [rack-pipes @ 85, rack-pipes @ 86, rack-pipes @ 87], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [45423, 53439, 72143]]
  pr-line-4-pipe-16 : package ["CWA-3 pipe rack", 2027-11-08, 2027-11-11, after : [pr-bent-18-erect, ewp-3, pwp-6, pr-line-4-pipe-13], installs : [rack-pipes @ 88, rack-pipes @ 89, rack-pipes @ 90], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [44657, 52538, 70926]]
  pr-line-4-pipe-19 : package ["CWA-3 pipe rack", 2027-11-17, 2027-11-22, after : [pr-bent-21-erect, ewp-3, pwp-6, pr-line-4-pipe-16], installs : [rack-pipes @ 91, rack-pipes @ 92, rack-pipes @ 93], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [45965, 54077, 73004]]
  pr-line-4-pipe-22 : package ["CWA-3 pipe rack", 2027-12-08, 2027-12-13, after : [pr-bent-24-erect, ewp-3, pwp-6, pr-line-4-pipe-19], installs : [rack-pipes @ 94, rack-pipes @ 95, rack-pipes @ 96], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [48391, 56931, 76857]]
  pr-line-4-valve-1 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-4-pipe-22], installs : [rack-valves @ 13], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4422, 5202, 7023]]
  pr-line-4-valve-2 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-4-pipe-22], installs : [rack-valves @ 14], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4717, 5549, 7491]]
  pr-line-4-valve-3 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-4-pipe-22], installs : [rack-valves @ 15], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4307, 5067, 6840]]
  pr-line-4-valve-4 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-4-pipe-22], installs : [rack-valves @ 16], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4980, 5859, 7910]]
  pr-line-4-hydrotest : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-16, after : [pr-line-4-pipe-22], fastest : 3, slowest : 5, construction-package : "CWP-3.4 testing", crew : "test crew", crew-size : 6, cost : [20835, 24512, 33091]]
  pr-line-5-pipe-1 : package ["CWA-3 pipe rack", 2027-10-11, 2027-10-14, after : [pr-bent-3-erect, ewp-3, pwp-6], installs : [rack-pipes @ 97, rack-pipes @ 98, rack-pipes @ 99], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [49364, 58075, 78401]]
  pr-line-5-pipe-4 : package ["CWA-3 pipe rack", 2027-10-15, 2027-10-20, after : [pr-bent-6-erect, ewp-3, pwp-6, pr-line-5-pipe-1], installs : [rack-pipes @ 100, rack-pipes @ 101, rack-pipes @ 102], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [43024, 50617, 68333]]
  pr-line-5-pipe-7 : package ["CWA-3 pipe rack", 2027-10-21, 2027-10-26, after : [pr-bent-9-erect, ewp-3, pwp-6, pr-line-5-pipe-4], installs : [rack-pipes @ 103, rack-pipes @ 104, rack-pipes @ 105], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [49506, 58242, 78627]]
  pr-line-5-pipe-10 : package ["CWA-3 pipe rack", 2027-10-27, 2027-11-01, after : [pr-bent-12-erect, ewp-3, pwp-6, pr-line-5-pipe-7], installs : [rack-pipes @ 106, rack-pipes @ 107, rack-pipes @ 108], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [44555, 52418, 70764]]
  pr-line-5-pipe-13 : package ["CWA-3 pipe rack", 2027-11-02, 2027-11-05, after : [pr-bent-15-erect, ewp-3, pwp-6, pr-line-5-pipe-10], installs : [rack-pipes @ 109, rack-pipes @ 110, rack-pipes @ 111], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [50369, 59258, 79998]]
  pr-line-5-pipe-16 : package ["CWA-3 pipe rack", 2027-11-08, 2027-11-11, after : [pr-bent-18-erect, ewp-3, pwp-6, pr-line-5-pipe-13], installs : [rack-pipes @ 112, rack-pipes @ 113, rack-pipes @ 114], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [48581, 57154, 77158]]
  pr-line-5-pipe-19 : package ["CWA-3 pipe rack", 2027-11-17, 2027-11-22, after : [pr-bent-21-erect, ewp-3, pwp-6, pr-line-5-pipe-16], installs : [rack-pipes @ 115, rack-pipes @ 116, rack-pipes @ 117], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [40472, 47614, 64279]]
  pr-line-5-pipe-22 : package ["CWA-3 pipe rack", 2027-12-08, 2027-12-13, after : [pr-bent-24-erect, ewp-3, pwp-6, pr-line-5-pipe-19], installs : [rack-pipes @ 118, rack-pipes @ 119, rack-pipes @ 120], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [44661, 52542, 70932]]
  pr-line-5-valve-1 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-5-pipe-22], installs : [rack-valves @ 17], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4381, 5154, 6958]]
  pr-line-5-valve-2 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-5-pipe-22], installs : [rack-valves @ 18], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4193, 4933, 6660]]
  pr-line-5-valve-3 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-5-pipe-22], installs : [rack-valves @ 19], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4259, 5011, 6765]]
  pr-line-5-valve-4 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-5-pipe-22], installs : [rack-valves @ 20], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [3977, 4679, 6317]]
  pr-line-5-hydrotest : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-16, after : [pr-line-5-pipe-22], fastest : 3, slowest : 5, construction-package : "CWP-3.4 testing", crew : "test crew", crew-size : 6, cost : [22783, 26804, 36185]]
  pr-line-6-pipe-1 : package ["CWA-3 pipe rack", 2027-10-11, 2027-10-14, after : [pr-bent-3-erect, ewp-3, pwp-6], installs : [rack-pipes @ 121, rack-pipes @ 122, rack-pipes @ 123], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [40910, 48129, 64974]]
  pr-line-6-pipe-4 : package ["CWA-3 pipe rack", 2027-10-15, 2027-10-20, after : [pr-bent-6-erect, ewp-3, pwp-6, pr-line-6-pipe-1], installs : [rack-pipes @ 124, rack-pipes @ 125, rack-pipes @ 126], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [49474, 58205, 78577]]
  pr-line-6-pipe-7 : package ["CWA-3 pipe rack", 2027-10-21, 2027-10-26, after : [pr-bent-9-erect, ewp-3, pwp-6, pr-line-6-pipe-4], installs : [rack-pipes @ 127, rack-pipes @ 128, rack-pipes @ 129], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [47655, 56065, 75688]]
  pr-line-6-pipe-10 : package ["CWA-3 pipe rack", 2027-10-27, 2027-11-01, after : [pr-bent-12-erect, ewp-3, pwp-6, pr-line-6-pipe-7], installs : [rack-pipes @ 130, rack-pipes @ 131, rack-pipes @ 132], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [42536, 50042, 67557]]
  pr-line-6-pipe-13 : package ["CWA-3 pipe rack", 2027-11-02, 2027-11-05, after : [pr-bent-15-erect, ewp-3, pwp-6, pr-line-6-pipe-10], installs : [rack-pipes @ 133, rack-pipes @ 134, rack-pipes @ 135], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [42601, 50119, 67661]]
  pr-line-6-pipe-16 : package ["CWA-3 pipe rack", 2027-11-08, 2027-11-11, after : [pr-bent-18-erect, ewp-3, pwp-6, pr-line-6-pipe-13], installs : [rack-pipes @ 136, rack-pipes @ 137, rack-pipes @ 138], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [48915, 57547, 77688]]
  pr-line-6-pipe-19 : package ["CWA-3 pipe rack", 2027-11-17, 2027-11-22, after : [pr-bent-21-erect, ewp-3, pwp-6, pr-line-6-pipe-16], installs : [rack-pipes @ 139, rack-pipes @ 140, rack-pipes @ 141], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [43942, 51696, 69790]]
  pr-line-6-pipe-22 : package ["CWA-3 pipe rack", 2027-12-08, 2027-12-13, after : [pr-bent-24-erect, ewp-3, pwp-6, pr-line-6-pipe-19], installs : [rack-pipes @ 142, rack-pipes @ 143, rack-pipes @ 144], fastest : 3, slowest : 7, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 10, cost : [40787, 47985, 64780]]
  pr-line-6-valve-1 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-6-pipe-22], installs : [rack-valves @ 21], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4441, 5225, 7054]]
  pr-line-6-valve-2 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-6-pipe-22], installs : [rack-valves @ 22], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4629, 5446, 7352]]
  pr-line-6-valve-3 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-6-pipe-22], installs : [rack-valves @ 23], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [3910, 4600, 6210]]
  pr-line-6-valve-4 : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-14, after : [pr-line-6-pipe-22], installs : [rack-valves @ 24], fastest : 1, slowest : 3, construction-package : "CWP-3.3 rack piping", crew : "pipefitters", crew-size : 4, cost : [4645, 5465, 7378]]
  pr-line-6-hydrotest : package ["CWA-3 pipe rack", 2027-12-14, 2027-12-16, after : [pr-line-6-pipe-22], fastest : 3, slowest : 5, construction-package : "CWP-3.4 testing", crew : "test crew", crew-size : 6, cost : [18461, 21719, 29321]]
  pr-tray-1 : package ["CWA-3 pipe rack", 2027-11-22, 2027-11-24, after : [pr-bent-4-erect, ewp-4], installs : [rack-trays @ 1, rack-trays @ 2, rack-trays @ 3, rack-trays @ 4], fastest : 3, slowest : 5, construction-package : "CWP-3.5 electrical", crew : "electricians", crew-size : 6, cost : [20474, 24087, 32517]]
  pr-tray-5 : package ["CWA-3 pipe rack", 2027-11-25, 2027-11-29, after : [pr-bent-8-erect, ewp-4, pr-tray-1], installs : [rack-trays @ 5, rack-trays @ 6, rack-trays @ 7, rack-trays @ 8], fastest : 3, slowest : 5, construction-package : "CWP-3.5 electrical", crew : "electricians", crew-size : 6, cost : [21756, 25595, 34553]]
  pr-tray-9 : package ["CWA-3 pipe rack", 2027-11-30, 2027-12-02, after : [pr-bent-12-erect, ewp-4, pr-tray-5], installs : [rack-trays @ 9, rack-trays @ 10, rack-trays @ 11, rack-trays @ 12], fastest : 3, slowest : 5, construction-package : "CWP-3.5 electrical", crew : "electricians", crew-size : 6, cost : [21802, 25650, 34628]]
  pr-tray-13 : package ["CWA-3 pipe rack", 2027-12-03, 2027-12-07, after : [pr-bent-16-erect, ewp-4, pr-tray-9], installs : [rack-trays @ 13, rack-trays @ 14, rack-trays @ 15, rack-trays @ 16], fastest : 3, slowest : 5, construction-package : "CWP-3.5 electrical", crew : "electricians", crew-size : 6, cost : [18930, 22270, 30065]]
  pr-tray-17 : package ["CWA-3 pipe rack", 2027-12-08, 2027-12-10, after : [pr-bent-20-erect, ewp-4, pr-tray-13], installs : [rack-trays @ 17, rack-trays @ 18, rack-trays @ 19, rack-trays @ 20], fastest : 3, slowest : 5, construction-package : "CWP-3.5 electrical", crew : "electricians", crew-size : 6, cost : [21857, 25714, 34714]]
  pr-tray-21 : package ["CWA-3 pipe rack", 2027-12-13, 2027-12-15, after : [pr-bent-24-erect, ewp-4, pr-tray-17], installs : [rack-trays @ 21, rack-trays @ 22, rack-trays @ 23, rack-trays @ 24], fastest : 3, slowest : 5, construction-package : "CWP-3.5 electrical", crew : "electricians", crew-size : 6, cost : [19810, 23306, 31463]]
-- ===== file schedule/cwa-4-cooling.sp
  ct-shell-lift-1 : package ["CWA-4 cooling", 2027-03-01, 2027-03-12, after : [site-access], installs : [ct-tower], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [240835, 283335, 382502]]
  ct-shell-lift-2 : package ["CWA-4 cooling", 2027-03-15, 2027-03-26, after : [site-access, ct-shell-lift-1], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [250203, 294356, 397381]]
  ct-shell-lift-3 : package ["CWA-4 cooling", 2027-03-29, 2027-04-09, after : [site-access, ct-shell-lift-2], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [238759, 280893, 379206]]
  ct-shell-lift-4 : package ["CWA-4 cooling", 2027-04-12, 2027-04-23, after : [site-access, ct-shell-lift-3], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [247037, 290632, 392353]]
  ct-shell-lift-5 : package ["CWA-4 cooling", 2027-04-26, 2027-05-07, after : [site-access, ct-shell-lift-4], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [275832, 324508, 438086]]
  ct-shell-lift-6 : package ["CWA-4 cooling", 2027-05-10, 2027-05-21, after : [site-access, ct-shell-lift-5], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [266341, 313342, 423012]]
  ct-shell-lift-7 : package ["CWA-4 cooling", 2027-05-24, 2027-06-04, after : [site-access, ct-shell-lift-6], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [235958, 277598, 374757]]
  ct-shell-lift-8 : package ["CWA-4 cooling", 2027-06-07, 2027-06-18, after : [site-access, ct-shell-lift-7], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [219813, 258603, 349114]]
  ct-shell-lift-9 : package ["CWA-4 cooling", 2027-06-21, 2027-07-02, after : [site-access, ct-shell-lift-8], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [263813, 310368, 418997]]
  ct-shell-lift-10 : package ["CWA-4 cooling", 2027-07-05, 2027-07-16, after : [site-access, ct-shell-lift-9], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [216876, 255148, 344450]]
  ct-shell-lift-11 : package ["CWA-4 cooling", 2027-07-19, 2027-07-30, after : [site-access, ct-shell-lift-10], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [250934, 295217, 398543]]
  ct-shell-lift-12 : package ["CWA-4 cooling", 2027-08-02, 2027-08-13, after : [site-access, ct-shell-lift-11], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [253940, 298753, 403317]]
  ct-shell-lift-13 : package ["CWA-4 cooling", 2027-08-16, 2027-08-27, after : [site-access, ct-shell-lift-12], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [275703, 324357, 437882]]
  ct-shell-lift-14 : package ["CWA-4 cooling", 2027-08-30, 2027-09-10, after : [site-access, ct-shell-lift-13], fastest : 8, slowest : 16, construction-package : "CWP-4.1 cooling tower", crew : "slipform crew", crew-size : 22, cost : [260591, 306578, 413880]]
-- ===== file schedule/cwa-5-balance-of-plant.sp
  tank-1-build : package ["CWA-5 balance of plant", 2027-03-01, 2027-04-02, after : [site-access], installs : [tank-1], fastest : 21, slowest : 39, construction-package : "CWP-5.1 tanks", crew : "boilermakers", crew-size : 10, cost : [302072, 355379, 479762]]
  tank-2-build : package ["CWA-5 balance of plant", 2027-03-01, 2027-04-02, after : [site-access], installs : [tank-2], fastest : 21, slowest : 39, construction-package : "CWP-5.1 tanks", crew : "boilermakers", crew-size : 10, cost : [284196, 334348, 451370]]
  tank-3-build : package ["CWA-5 balance of plant", 2027-03-01, 2027-04-02, after : [site-access], installs : [tank-3], fastest : 21, slowest : 39, construction-package : "CWP-5.1 tanks", crew : "boilermakers", crew-size : 10, cost : [277488, 326456, 440716]]
  tank-4-build : package ["CWA-5 balance of plant", 2027-03-01, 2027-04-02, after : [site-access], installs : [tank-4], fastest : 21, slowest : 39, construction-package : "CWP-5.1 tanks", crew : "boilermakers", crew-size : 10, cost : [278007, 327067, 441540]]
-- ===== file schedule/cwa-6-switchyard.sp
  sy-transformer-1-set : package ["CWA-6 switchyard", 2028-07-03, 2028-07-21, after : [pwp-7], installs : [sy-transformer-1], fastest : 13, slowest : 23, construction-package : "CWP-6.1 switchyard", crew : "electricians", crew-size : 10, cost : [189047, 222408, 300251]]
  sy-transformer-2-set : package ["CWA-6 switchyard", 2028-07-03, 2028-07-21, after : [pwp-7], installs : [sy-transformer-2], fastest : 13, slowest : 23, construction-package : "CWP-6.1 switchyard", crew : "electricians", crew-size : 10, cost : [147513, 173545, 234286]]
  sy-transformer-3-set : package ["CWA-6 switchyard", 2028-07-03, 2028-07-21, after : [pwp-7], installs : [sy-transformer-3], fastest : 13, slowest : 23, construction-package : "CWP-6.1 switchyard", crew : "electricians", crew-size : 10, cost : [177195, 208465, 281428]]
  service-building-build : package ["CWA-5 balance of plant", 2027-03-01, 2027-08-13, after : [site-access], installs : [service], fastest : 102, slowest : 181, construction-package : "CWP-5.2 buildings", crew : "general contractor", crew-size : 25, cost : [3107705, 3656123, 4935766]]
-- ===== file schedule/cwa-7-commissioning.sp
  commission-fire-water : package ["CWA-7 commissioning", 2028-10-16, 2028-11-03, after : [th-alignment-10, pr-tray-21], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [132666, 156078, 210705]]
  commission-service-water : package ["CWA-7 commissioning", 2028-11-06, 2028-11-24, after : [th-alignment-10, pr-tray-21, commission-fire-water], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [134194, 157875, 213131]]
  commission-compressed-air : package ["CWA-7 commissioning", 2028-11-27, 2028-12-15, after : [th-alignment-10, pr-tray-21, commission-service-water], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [121631, 143095, 193178]]
  commission-demineralised-water : package ["CWA-7 commissioning", 2028-12-18, 2029-01-05, after : [th-alignment-10, pr-tray-21, commission-compressed-air], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [121724, 143205, 193327]]
  commission-component-cooling : package ["CWA-7 commissioning", 2029-01-08, 2029-01-26, after : [th-alignment-10, pr-tray-21, commission-demineralised-water], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [139987, 164691, 222333]]
  commission-feedwater : package ["CWA-7 commissioning", 2029-09-17, 2029-10-05, after : [rb-primary-piping-40, pr-line-6-hydrotest, pr-tray-21, commission-component-cooling], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [151490, 178223, 240601]]
  commission-condensate : package ["CWA-7 commissioning", 2029-10-08, 2029-10-26, after : [rb-primary-piping-40, pr-line-1-hydrotest, pr-tray-21, commission-feedwater], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [121496, 142936, 192964]]
  commission-main-steam : package ["CWA-7 commissioning", 2029-10-29, 2029-11-16, after : [rb-primary-piping-40, pr-line-2-hydrotest, pr-tray-21, commission-condensate], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [126266, 148548, 200540]]
  commission-electrical-distribution : package ["CWA-7 commissioning", 2029-11-19, 2029-12-07, after : [rb-primary-piping-40, pr-line-3-hydrotest, pr-tray-21, commission-main-steam], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [136756, 160890, 217202]]
  commission-controls : package ["CWA-7 commissioning", 2029-12-10, 2029-12-28, after : [rb-primary-piping-40, pr-line-4-hydrotest, pr-tray-21, commission-electrical-distribution], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [132278, 155621, 210088]]
  commission-primary-coolant : package ["CWA-7 commissioning", 2029-12-31, 2030-01-18, after : [rb-primary-piping-40, pr-line-5-hydrotest, pr-tray-21, commission-controls], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [123650, 145471, 196386]]
  commission-containment-ventilation : package ["CWA-7 commissioning", 2030-01-21, 2030-02-08, after : [rb-primary-piping-40, pr-line-6-hydrotest, pr-tray-21, commission-primary-coolant], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [141420, 166377, 224609]]
  commission-turbine-oil : package ["CWA-7 commissioning", 2030-02-11, 2030-03-01, after : [rb-primary-piping-40, pr-line-1-hydrotest, pr-tray-21, commission-containment-ventilation], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [139039, 163575, 220826]]
  commission-generator-cooling : package ["CWA-7 commissioning", 2030-03-04, 2030-03-22, after : [rb-primary-piping-40, pr-line-2-hydrotest, pr-tray-21, commission-turbine-oil], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [130166, 153137, 206735]]
  commission-switchyard : package ["CWA-7 commissioning", 2030-03-25, 2030-04-12, after : [rb-primary-piping-40, pr-line-3-hydrotest, pr-tray-21, commission-generator-cooling], fastest : 13, slowest : 23, construction-package : "CWP-7.1 system turnover", crew : "commissioning team", crew-size : 8, cost : [136417, 160491, 216663]]
  hot-functional-test : package ["CWA-7 commissioning", 2030-04-15, 2030-07-05, after : [commission-fire-water, commission-service-water, commission-compressed-air, commission-demineralised-water, commission-component-cooling, commission-feedwater, commission-condensate, commission-main-steam, commission-electrical-distribution, commission-controls, commission-primary-coolant, commission-containment-ventilation, commission-turbine-oil, commission-generator-cooling, commission-switchyard, sy-transformer-1-set, sy-transformer-2-set, sy-transformer-3-set, rb-dome-set, rb-pressurizer-set, ct-shell-lift-14, tank-1-build, tank-2-build, tank-3-build, tank-4-build], fastest : 51, slowest : 91, construction-package : "CWP-7.2 integrated tests", crew : "commissioning team", crew-size : 30, cost : [1958564, 2304193, 3110661]]
  fuel-load-readiness : package ["CWA-7 commissioning", 2030-07-08, 2030-08-16, after : [hot-functional-test], fastest : 26, slowest : 46, construction-package : "CWP-7.2 integrated tests", crew : "commissioning team", crew-size : 20, cost : [646660, 760776, 1027048], due : 2030-08-30]
  ms-dome-on : milestone ["CWA-1 reactor building", after : [rb-dome-set]]
  ms-hot-tests-done : milestone ["CWA-7 commissioning", after : [hot-functional-test]]
  ms-fuel-load : milestone ["CWA-7 commissioning", after : [fuel-load-readiness], due : 2030-09-30]
-- ===== file schedule/drivers-and-risks.sp
  winter : driver ["winter weather on outdoor concrete", stretch : [1, 1.08, 1.3], on : [rb-basemat-pour-1, rb-basemat-pour-2, rb-basemat-pour-3, rb-basemat-pour-4, rb-basemat-pour-5, rb-basemat-pour-6, rb-basemat-pour-7, rb-basemat-pour-8, rb-basemat-pour-9, rb-basemat-pour-10, rb-basemat-pour-11, rb-basemat-pour-12, rb-containment-lift-1, rb-containment-lift-2, rb-containment-lift-3, rb-containment-lift-4, rb-containment-lift-5, rb-containment-lift-6, rb-floor-1-pour, rb-containment-lift-7, rb-containment-lift-8, rb-containment-lift-9, rb-containment-lift-10, rb-containment-lift-11, rb-containment-lift-12, rb-floor-2-pour, rb-containment-lift-13, rb-containment-lift-14, rb-containment-lift-15, rb-containment-lift-16, rb-containment-lift-17, rb-containment-lift-18, rb-floor-3-pour, rb-containment-lift-19, rb-containment-lift-20, rb-containment-lift-21, rb-containment-lift-22, th-bay-1-footings, th-bay-2-footings, th-bay-3-footings, th-bay-4-footings, th-bay-5-footings, th-bay-6-footings, th-bay-7-footings, th-bay-8-footings, th-bay-9-footings, th-bay-10-footings, th-bay-11-footings, pr-bent-1-foundation, pr-bent-2-foundation, pr-bent-3-foundation, pr-bent-4-foundation, pr-bent-5-foundation, pr-bent-6-foundation, pr-bent-7-foundation, pr-bent-8-foundation, pr-bent-9-foundation, pr-bent-10-foundation, pr-bent-11-foundation, pr-bent-12-foundation, pr-bent-13-foundation, pr-bent-14-foundation, pr-bent-15-foundation, pr-bent-16-foundation, pr-bent-17-foundation, pr-bent-18-foundation, pr-bent-19-foundation, pr-bent-20-foundation, pr-bent-21-foundation, pr-bent-22-foundation, pr-bent-23-foundation, pr-bent-24-foundation, ct-shell-lift-1, ct-shell-lift-2, ct-shell-lift-3, ct-shell-lift-4, ct-shell-lift-5, ct-shell-lift-6, ct-shell-lift-7, ct-shell-lift-8, ct-shell-lift-9, ct-shell-lift-10, ct-shell-lift-11, ct-shell-lift-12, ct-shell-lift-13, ct-shell-lift-14]]
  productivity : driver ["craft labour productivity", stretch : [0.95, 1.05, 1.25]]
  vessel-late : risk ["reactor vessel delivered late", chance : 0.25, cost : [2000000, 9000000], days : [20, 90], on : rb-vessel-set, owner : "procurement lead", cause : "one forging shop, a long queue", effect : "the nuclear steam supply waits; crews stood down", mitigation : mitigate ["expedite: an inspector resident at the forge, a second shop qualified", 0.12, cost : [1500000, 6000000], days : [10, 60], spend : 900000]]
  weld-repairs : risk ["weld repairs on primary piping", chance : 0.4, cost : [500000, 3000000], days : [10, 40], on : rb-primary-piping-40, owner : "welding engineer", cause : "thick-wall stainless, narrow-gap joints", effect : "radiography rejects, cut-outs and rewelds", mitigation : mitigate ["mock-up qualification and phased array on every root", 0.2, cost : [300000, 1500000], days : [5, 20], spend : 450000]]
  modular-rebar : opportunity ["prefabricated rebar cages for the containment lifts", chance : 0.5, cost : [400000, 1500000], days : [5, 15], on : rb-containment-lift-1, owner : "construction manager", cause : "a fabricator with a cage line near site", effect : "fewer ironworker days on the wall"]
  regulator-hold : risk ["regulator hold point before hot functional test", chance : 0.3, cost : [1000000, 6000000], days : [15, 60], on : hot-functional-test, owner : "licensing manager", status : "watch", cause : "turnover packages incomplete at the hold point", effect : "testing paused until the regulator is satisfied"]

-- ===== file estimate/allowances.sp
owners-costs : allowance ["owner's costs: licensing, training, spares", 180000000, low : 150000000, high : 240000000, source : "judgment"]
indirects : allowance ["construction indirects: camp, cranes, site management", 420000000, low : 360000000, high : 520000000, source : "historical"]
engineering : allowance ["engineering and procurement management", 310000000, low : 260000000, high : 380000000, source : "historical"]
contingency : markup ["contingency", 15, low : 10, high : 25]
fee : markup ["contractor's fee", 8]

-- ===== file site/calendar.sp
site-calendar : calendar [[2027-01-01, 2027-02-15, 2027-03-26, 2027-05-24, 2027-07-01, 2027-08-02, 2027-09-06, 2027-10-11, 2027-12-27, 2027-12-28, 2028-01-03, 2028-02-21, 2028-04-14, 2028-05-22, 2028-07-03, 2028-08-07, 2028-09-04, 2028-10-09, 2028-12-25, 2028-12-26, 2029-01-01, 2029-02-19, 2029-03-30, 2029-05-21, 2029-07-02, 2029-08-06, 2029-09-03, 2029-10-08, 2029-12-25, 2029-12-26, 2030-01-01, 2030-02-18, 2030-04-19, 2030-05-20, 2030-07-01, 2030-08-05, 2030-09-02, 2030-10-14, 2030-12-25, 2030-12-26]]
-- ===== file views.sp
view-reactor : viewpoint ["Reactor building from the north-east", [0, 30000, 0], [60000, 70000, -60000], size : 90000, note : "dome lift and the polar crane path"]
view-rack : viewpoint ["Pipe rack, looking east", [90000, 8000, 0], [20000, 30000, 40000], size : 60000, note : "weld access at the bents"]
view-site : viewpoint ["The whole site", [60000, 0, 0], [200000, 160000, 200000], size : 320000]
