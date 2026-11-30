#!/usr/bin/env python3
"""Write a Sprout model of Northshore 1: a fictional single-unit 300 MW power plant, as a stress test for Xtrůd.
Geometry: a reactor building (basemat, containment, dome, floors, reactor vessel, steam generators, pumps), a turbine
hall on a column grid with roof trusses and cladding, a cooling tower, pipe racks with lines, valves and cable trays,
tanks, a switchyard and buildings. Schedule: engineering, procurement, permits and access as constraints; civil,
structural, mechanical, piping, electrical and commissioning packages in construction work packages within work areas,
each with crew, cost range, fastest and slowest, worked forward to dates; drivers and risks.
Usage: gen-reactor.py SCALE > reactor.sp   (SCALE 1 is a few thousand lines; 4 is very large)"""
import sys, datetime, math, random

S = float(sys.argv[1]) if len(sys.argv) > 1 else 1
random.seed(300)
bays = max(4, round(10 * S))            # turbine hall bays along X
bents = max(4, round(24 * S))           # pipe rack bents
lines_per_rack = max(3, round(6 * min(S, 2)))
valves_per_line = max(2, round(4 * S))
tanks = max(2, round(4 * S))
L = []
w = L.append

w("-- Northshore 1: a fictional single-unit 300 MW power plant, written to test how far Xtrůd goes. Nothing here is a")
w("-- real design: sizes are round and plausible, rates illustrative (Canadian dollars, 2027), the schedule invented.")
w(f"-- Scale {S}: {bays} turbine-hall bays, {bents} pipe-rack bents, {lines_per_rack} lines a rack, {valves_per_line} valves a line.")
w("money : currency \"$\"")
w("")
w("-- ===== the numbers")
w("containment-radius : 18000")
w("containment-wall : 1200")
w("containment-height : 44000")
w("dome-rise : 14000")
w("basemat : 3500")
w(f"bays : {bays}")
w("bay : 9000")
w("hall-span : 36000")
w("hall-height : 28000")
w(f"bents : {bents}")
w("bent-spacing : 6000")
w("rack-width : 8000")
w("rack-height : 9000")
w(f"lines : {lines_per_rack}")
w(f"valves-a-line : {valves_per_line}")
w("")
w("-- ===== the reactor building")
w('site : part "Site"')
w("  colour : #b9c4a3")
w("  ground : extrude [rect [400000, 300000, at : [60000, 40000]], 200, reverse : true]")
w("  price : per-square-metre [12, low : 9, high : 18, source : \"library\"]")
w('basemat-slab : part "Basemat"')
w("  colour : #c9c3b6")
w("  body : extrude [circle (containment-radius + 3000), basemat, reverse : true]")
w("  price : per-cubic-metre [1400, low : 1150, high : 1800, source : \"library\"]")
w('containment : part "Containment Wall"')
w("  colour : #e8e3d8")
w("  wall : extrude [circle containment-radius - (circle (containment-radius - containment-wall)), containment-height]")
w("  price : per-cubic-metre [2200, low : 1800, high : 2900, source : \"judgment\"]")
# dome: a revolved profile (a quarter ring)
pts = []
for i in range(0, 13):
    a = math.pi / 2 * i / 12
    pts.append(f"[{round(18000 * math.cos(a))}, {round(44000 + 14000 * math.sin(a))}]")
for i in range(12, -1, -1):
    a = math.pi / 2 * i / 12
    pts.append(f"[{round(16900 * math.cos(a))}, {round(44000 + 12900 * math.sin(a))}]")
w('dome : part "Dome"')
w("  colour : #f2eee6")
w(f"  shell : revolve [poly [{', '.join(pts)}], on : front]")
w("  price : per-cubic-metre [2600, low : 2100, high : 3400, source : \"judgment\"]")
w('floor-ring : part "Operating Floor"')
w("  colour : #d8d2c4")
w("  slab : extrude [circle (containment-radius - containment-wall) - (circle 6000), 600]")
w("  price : per-cubic-metre [1500, low : 1200, high : 1900, source : \"library\"]")
w('vessel : part "Reactor Vessel"')
w("  colour : #8f9aa6")
w("  body : extrude [circle 2200 - (circle 1950), 11000]")
w("  head : extrude [circle 2200, 400, on : top + 11000]")
w("  price : per-piece [62000000, low : 55000000, high : 78000000, source : \"vendor quote\"]")
w('steam-generator : part "Steam Generator"')
w("  colour : #a9b3bd")
w("  shell : extrude [circle 1800, 18000]")
w("  price : per-piece [28000000, low : 24000000, high : 36000000, source : \"vendor quote\"]")
w('coolant-pump : part "Coolant Pump"')
w("  colour : #6f7b88")
w("  casing : extrude [circle 1100, 3200]")
w("  motor : extrude [circle 800, 2600, on : top + 3200]")
w("  price : per-piece [6500000, low : 5200000, high : 8000000, source : \"vendor quote\"]")
w('pressurizer : part "Pressurizer"')
w("  colour : #a9b3bd")
w("  shell : extrude [circle 1200, 14000]")
w("  price : per-piece [9000000, low : 7500000, high : 11500000, source : \"vendor quote\"]")
w("")
w("-- ===== the turbine hall")
w('hall-column : part "Hall Column"')
w("  colour : #6c7a89")
w("  body : extrude [rect [900, 600], hall-height]")
w("  price : per-kilogram [6, density : 1400, low : 4.8, high : 8, source : \"library\"]")
w('roof-truss : part "Roof Truss"')
w("  colour : #7d8a98")
w("  chord : extrude [rect [hall-span, 300], 2400, at : [hall-span / 2, 0], on : top + hall-height]")
w("  price : per-kilogram [6.5, density : 900, low : 5, high : 8.5, source : \"library\"]")
w('wall-panel : part "Cladding Panel"')
w("  colour : #dfe6ec")
w("  sheet : extrude [rect [bay, 200, at : [bay / 2, 0]], hall-height]")
w("  price : per-square-metre [320, thickness : 200, low : 260, high : 420, source : \"library\"]")
w('turbine : part "Turbine"')
w("  colour : #4f6a8a")
w("  casing : extrude [rect [24000, 6000, at : [12000, 0]], 5000, on : top + 2000]")
w("  price : per-piece [85000000, low : 72000000, high : 105000000, source : \"vendor quote\"]")
w('generator-set : part "Generator"')
w("  colour : #3e556f")
w("  casing : extrude [rect [12000, 5000, at : [6000, 0]], 5000, on : top + 2000]")
w("  price : per-piece [38000000, low : 32000000, high : 46000000, source : \"vendor quote\"]")
w('condenser : part "Condenser"')
w("  colour : #8aa0b4")
w("  shell : extrude [rect [18000, 9000, at : [9000, 0]], 6000, reverse : true]")
w("  price : per-piece [21000000, low : 17000000, high : 26000000, source : \"vendor quote\"]")
w("")
w("-- ===== cooling, racks, tanks, the switchyard")
prof = []
for i in range(0, 17):
    t = i / 16; y = 80000 * t; r = 30000 * math.sqrt(1 + ((y - 56000) / 32000) ** 2) * 0.62
    prof.append(f"[{round(r)}, {round(y)}]")
inner = []
for i in range(16, -1, -1):
    t = i / 16; y = 80000 * t; r = 30000 * math.sqrt(1 + ((y - 56000) / 32000) ** 2) * 0.62 - 500
    inner.append(f"[{round(r)}, {round(y)}]")
w('cooling-tower : part "Cooling Tower"')
w("  colour : #ece7dd")
w(f"  shell : revolve [poly [{', '.join(prof + inner)}], on : front]")
w("  price : per-cubic-metre [1900, low : 1500, high : 2600, source : \"judgment\"]")
w('rack-bent : part "Rack Bent"')
w("  colour : #b06b3a")
w("  legs : extrude [rect [400, 400, at : [0, 0 - (rack-width / 2)]] + (rect [400, 400, at : [0, rack-width / 2]]), rack-height]")
w("  beam : extrude [rect [400, rack-width + 400], 500, on : top + (rack-height - 500)]")
w("  price : per-kilogram [6, density : 1800, low : 4.8, high : 8, source : \"library\"]")
w('rack-pipe : part "Pipe Run"')
w("  colour : #c7a24a")
w("  run : extrude [circle 300 - (circle 270), bent-spacing, on : side]")
w("  price : per-metre [700, low : 550, high : 950, source : \"library\"]")
w('line-valve : part "Valve"')
w("  colour : #d14b3f")
w("  body : extrude [circle 450, 900]")
w("  kind : \"valve\"")
w("  price : per-piece [7500, low : 5500, high : 11000, source : \"library\"]")
w('cable-tray : part "Cable Tray"')
w("  colour : #8c8c8c")
w("  tray : extrude [rect [600, 150], bent-spacing, on : side]")
w("  price : per-metre [260, low : 200, high : 350, source : \"library\"]")
w('storage-tank : part "Storage Tank"')
w("  colour : #e2e2e2")
w("  shell : extrude [circle 7000 - (circle 6980), 12000]")
w("  price : per-piece [1800000, low : 1400000, high : 2400000, source : \"judgment\"]")
w('transformer : part "Transformer"')
w("  colour : #5d6b5a")
w("  body : extrude [rect [6000, 4000], 5000]")
w("  price : per-piece [4200000, low : 3500000, high : 5200000, source : \"vendor quote\"]")
w('service-building : part "Service Building"')
w("  colour : #efe4d2")
w("  walls : extrude [rect [40000, 20000], 12000]")
w("  windows : cut [rect [36000, 2000, at : [0, 0]], on : front]")
w("  price : per-square-metre [2600, thickness : 20000, low : 2200, high : 3200, source : \"judgment\"]")
w("")

# ---------------------------------------------------------------- the assembly: placements
A = []
a = A.append
a('plant : assembly "Northshore 1"')
a("  ground : add site")
a("  grounded : fixed ground")
def place(name, part, x, y, z, turn=0):
    a(f"  {name} : add {part}")
    a(f"  {name}-placed : set-out [{name}, [{round(x)}, {round(y)}, {round(z)}]{', turn : ' + str(turn) if turn else ''}]")
place("rb-basemat", "basemat-slab", 0, 0, 0)
place("rb-containment", "containment", 0, 0, 0)
place("rb-dome", "dome", 0, 0, 0)
for i, h in enumerate([8000, 18000, 28000]):
    place(f"rb-floor-{i+1}", "floor-ring", 0, h, 0)
place("rb-vessel", "vessel", 0, 2000, 0)
place("rb-steam-generator-1", "steam-generator", 7000, 2000, 0)
place("rb-steam-generator-2", "steam-generator", -7000, 2000, 0)
place("rb-pressurizer", "pressurizer", 0, 8000, 8000)
for i, (x, z) in enumerate([(5000, 6000), (-5000, 6000), (5000, -6000), (-5000, -6000)]):
    place(f"rb-coolant-pump-{i+1}", "coolant-pump", x, 0, z)
# turbine hall: east of the reactor
hx0, hz0 = 40000, -18000
a(f"  -- the turbine hall: {bays + 1} frames of two columns, a truss each, cladding both sides")
a("  hall-columns : range ((bays + 1) * 2) collect [i | add hall-column]")
a(f"  hall-columns-placed : range ((bays + 1) * 2) collect [i | set-out [hall-columns @ i, [{hx0} + ((i - 1) % (bays + 1) * bay), 0, {hz0} + (((i - 1) / (bays + 1)) floor * hall-span)]]]")
a("  hall-trusses : range (bays + 1) collect [i | add roof-truss]")
a(f"  hall-trusses-placed : range (bays + 1) collect [i | set-out [hall-trusses @ i, [{hx0} + ((i - 1) * bay), 0, {hz0}], turn : -90]]")
a("  hall-cladding : range (bays * 2) collect [i | add wall-panel]")
# the cladding hangs on the outside face of the columns (600 deep): its 200 thickness centred 400 out from their line
a(f"  hall-cladding-placed : range (bays * 2) collect [i | set-out [hall-cladding @ i, [{hx0} + ((i - 1) % bays * bay), 0, {hz0} + (((i - 1) / bays) floor * hall-span) + (((((i - 1) / bays) floor) * 2 - 1) * 400)]]]")
place("th-condenser", "condenser", hx0 + 8000, 0, hz0 + 18000)
place("th-turbine", "turbine", hx0 + 6000, 0, hz0 + 18000)
place("th-generator", "generator-set", hx0 + 31000, 0, hz0 + 18000)
place("ct-tower", "cooling-tower", -90000, 0, 60000)
# pipe racks: from the turbine hall north then west
rx0, rz0 = hx0, hz0 + 60000
a(f"  -- the pipe rack: {bents} bents, {lines_per_rack} lines along it, valves and a cable tray")
a("  rack-bents : range bents collect [i | add rack-bent]")
a(f"  rack-bents-placed : range bents collect [i | set-out [rack-bents @ i, [{rx0} + ((i - 1) * bent-spacing), 0, {rz0}]]]")
a("  rack-pipes : range (bents * lines) collect [i | add rack-pipe]")
a(f"  rack-pipes-placed : range (bents * lines) collect [i | set-out [rack-pipes @ i, [{rx0} + (((i - 1) % bents) * bent-spacing), rack-height + 300, {rz0} - (rack-width / 2) + 600 + (((i - 1) / bents) floor * ((rack-width - 1200) / (lines - 1)))]]]")
a("  rack-trays : range bents collect [i | add cable-tray]")
a(f"  rack-trays-placed : range bents collect [i | set-out [rack-trays @ i, [{rx0} + ((i - 1) * bent-spacing), rack-height + 1800, {rz0}]]]")
a("  rack-valves : range (lines * valves-a-line) collect [i | add line-valve]")
a(f"  rack-valves-placed : range (lines * valves-a-line) collect [i | set-out [rack-valves @ i, [{rx0} + ((((i - 1) % valves-a-line) + 1) * (bents * bent-spacing / (valves-a-line + 1))) + ((((i - 1) / valves-a-line) floor % 2) * (bents * bent-spacing / (valves-a-line + 1) / 2)), rack-height + 600, {rz0} - (rack-width / 2) + 600 + (((i - 1) / valves-a-line) floor * ((rack-width - 1200) / (lines - 1)))]]]")
for i in range(tanks):
    place(f"tank-{i+1}", "storage-tank", -40000 + i * 18000, 0, 70000)
for i in range(3):
    place(f"sy-transformer-{i+1}", "transformer", 140000 + i * 12000, 0, -10000)
place("service", "service-building", 60000, 0, -70000)

# ---------------------------------------------------------------- the schedule
start = datetime.date(2027, 3, 1)
def wd_add(d, n):   # n working days on from d (d counts as the first)
    k = 0
    while True:
        if d.weekday() < 5:
            k += 1
            if k == n: return d
        d += datetime.timedelta(days=1)
def next_wd(d):
    d += datetime.timedelta(days=1)
    while d.weekday() >= 5: d += datetime.timedelta(days=1)
    return d
fin = {}   # name -> finish date
pk = []
gates = []
def gate(name, kind, what, day, passed=False):
    gates.append(f"  {name} : {kind} [\"{what}\", {day.isoformat()}{', passed : true' if passed else ''}]")
    fin[name] = day
def package(name, area, cwp, days, after=(), installs=(), crew=None, size=0, cost=None, earliest=None):
    s = earliest or start
    for p in after:
        if p in fin: s = max(s, next_wd(fin[p]) if not p.startswith("gate:") else fin[p])
    while s.weekday() >= 5: s += datetime.timedelta(days=1)
    f = wd_add(s, days); fin[name] = f
    lo, hi = max(1, round(days * 0.85)), round(days * 1.5) + 1
    c = cost or round(days * size * 10 * 115 * (1 + random.random() * 0.3))
    inst = f", installs : [{', '.join(installs)}]" if installs else ""
    aft = f", after : [{', '.join(after)}]" if after else ""
    crw = f", crew : \"{crew}\", crew-size : {size}" if crew else ""
    pk.append(f"  {name} : package [\"{area}\", {s.isoformat()}, {f.isoformat()}{aft}{inst}, fastest : {lo}, slowest : {hi}, construction-package : \"{cwp}\"{crw}, cost : [{round(c*0.85)}, {c}, {round(c*1.35)}]]")
    return name

# constraints: permits, engineering and procurement packages
gate("construction-licence", "permit", "licence to construct", datetime.date(2027, 2, 15), True)
gate("site-access", "access", "site handed over, roads and laydown ready", datetime.date(2027, 2, 26), True)
for k, (what, day) in enumerate([("basemat and containment issued for construction", "2027-02-20"), ("turbine hall steel issued", "2027-05-14"), ("piping isometrics issued, rack", "2027-09-10"), ("electrical and controls issued", "2027-11-19"), ("nuclear steam supply installation procedures", "2028-01-14")]):
    gate(f"ewp-{k+1}", "engineering-package", what, datetime.date.fromisoformat(day), k == 0)
for k, (what, day) in enumerate([("rebar and embeds on site", "2027-03-12"), ("structural steel on site", "2027-06-25"), ("reactor vessel delivered", "2028-04-14"), ("steam generators delivered", "2028-05-26"), ("turbine and generator delivered", "2028-03-03"), ("pipe and valves on site", "2027-10-08"), ("transformers delivered", "2028-06-30")]):
    gate(f"pwp-{k+1}", "procurement-package", what, datetime.date.fromisoformat(day))

# the reactor building: basemat in pours, containment in lifts, dome, floors, then the nuclear steam supply
prev = package("rb-excavation", "CWA-1 reactor building", "CWP-1.1 earthworks", 40, ["construction-licence", "site-access"], crew="operators", size=12)
pours = []
for i in range(1, 1 + max(6, round(12 * S))):
    prev = package(f"rb-basemat-pour-{i}", "CWA-1 reactor building", "CWP-1.2 basemat", 4, [prev, "ewp-1", "pwp-1"] if i == 1 else [prev], ["rb-basemat"] if i == 1 else [], "concrete crew", 24); pours.append(prev)
lifts = []
for i in range(1, 1 + max(8, round(22 * S))):
    prev = package(f"rb-containment-lift-{i}", "CWA-1 reactor building", "CWP-1.3 containment", 9, [prev], ["rb-containment"] if i == 1 else [], "slipform crew", 30); lifts.append(prev)
    if i % 6 == 0: package(f"rb-floor-{i // 6}-pour", "CWA-1 reactor building", "CWP-1.4 internal structures", 18, [prev], [f"rb-floor-{min(3, i // 6)}"] if i // 6 <= 3 else [], "concrete crew", 18)
dome = package("rb-dome-set", "CWA-1 reactor building", "CWP-1.3 containment", 30, [prev], ["rb-dome"], "ironworkers", 22)
v = package("rb-vessel-set", "CWA-1 reactor building", "CWP-1.5 nuclear steam supply", 25, [lifts[len(lifts) // 2], "pwp-3", "ewp-5"], ["rb-vessel"], "riggers", 16)
sg = [package(f"rb-steam-generator-{i}-set", "CWA-1 reactor building", "CWP-1.5 nuclear steam supply", 20, [v, "pwp-4"], [f"rb-steam-generator-{i}"], "riggers", 16) for i in (1, 2)]
pz = package("rb-pressurizer-set", "CWA-1 reactor building", "CWP-1.5 nuclear steam supply", 12, [v], ["rb-pressurizer"], "riggers", 12)
pumps = [package(f"rb-coolant-pump-{i}-set", "CWA-1 reactor building", "CWP-1.5 nuclear steam supply", 10, [v], [f"rb-coolant-pump-{i}"], "millwrights", 8) for i in range(1, 5)]
loops = []
for i in range(1, 1 + max(8, round(40 * S))):
    loops.append(package(f"rb-primary-piping-{i}", "CWA-1 reactor building", "CWP-1.6 primary piping", 8, [sg[i % 2], pumps[i % 4]] + ([loops[-1]] if loops else []), [], "pipefitters", 14))
# the turbine hall: per bay, footings, columns and truss, cladding
hall = []
for b in range(1, bays + 2):
    ftg = package(f"th-bay-{b}-footings", "CWA-2 turbine hall", "CWP-2.1 foundations", 8, ["rb-excavation"] + ([hall[-1]] if hall else []), [], "concrete crew", 14)
    st = package(f"th-bay-{b}-steel", "CWA-2 turbine hall", "CWP-2.2 structural steel", 6, [ftg, "ewp-2", "pwp-2"], [f"hall-columns @ {b}", f"hall-columns @ {b + bays + 1}", f"hall-trusses @ {b}"], "ironworkers", 12)
    hall.append(st)
    if b <= bays: package(f"th-bay-{b}-cladding", "CWA-2 turbine hall", "CWP-2.3 envelope", 5, [st], [f"hall-cladding @ {b}", f"hall-cladding @ {b + bays}"], "cladders", 8)
cond = package("th-condenser-set", "CWA-2 turbine hall", "CWP-2.4 turbine island", 30, [hall[len(hall) // 2]], ["th-condenser"], "millwrights", 14)
tg = package("th-turbine-set", "CWA-2 turbine hall", "CWP-2.4 turbine island", 60, [cond, "pwp-5"], ["th-turbine"], "millwrights", 20)
gen = package("th-generator-set", "CWA-2 turbine hall", "CWP-2.4 turbine island", 40, [tg], ["th-generator"], "millwrights", 14)
align = [package(f"th-alignment-{i}", "CWA-2 turbine hall", "CWP-2.4 turbine island", 6, [gen] + ([f"th-alignment-{i - 1}"] if i > 1 else []), [], "millwrights", 6) for i in range(1, 1 + max(4, round(10 * S)))]
# the pipe rack: per bent, foundation and erection; per line and bent, pipe; valves; trays
rk = []
for b in range(1, bents + 1):
    f = package(f"pr-bent-{b}-foundation", "CWA-3 pipe rack", "CWP-3.1 foundations", 3, ["site-access"] + ([rk[-1]] if rk else []), [], "concrete crew", 8)
    e = package(f"pr-bent-{b}-erect", "CWA-3 pipe rack", "CWP-3.2 rack steel", 2, [f, "pwp-2"], [f"rack-bents @ {b}"], "ironworkers", 8)
    rk.append(e)
pipes = []
for ln in range(1, lines_per_rack + 1):
    last = None
    for seg in range(1, bents + 1, 3):
        segs = [f"rack-pipes @ {(ln - 1) * bents + k}" for k in range(seg, min(bents, seg + 2) + 1)]
        last = package(f"pr-line-{ln}-pipe-{seg}", "CWA-3 pipe rack", "CWP-3.3 rack piping", 4, [rk[min(bents, seg + 2) - 1], "ewp-3", "pwp-6"] + ([last] if last else []), segs, "pipefitters", 10)
    for k in range(1, valves_per_line + 1):
        package(f"pr-line-{ln}-valve-{k}", "CWA-3 pipe rack", "CWP-3.3 rack piping", 1, [last], [f"rack-valves @ {(ln - 1) * valves_per_line + k}"], "pipefitters", 4)
    pipes.append(package(f"pr-line-{ln}-hydrotest", "CWA-3 pipe rack", "CWP-3.4 testing", 3, [last], [], "test crew", 6))
trays = []
for seg in range(1, bents + 1, 4):
    trays.append(package(f"pr-tray-{seg}", "CWA-3 pipe rack", "CWP-3.5 electrical", 3, [rk[min(bents, seg + 3) - 1], "ewp-4"] + (trays[-1:] if trays else []), [f"rack-trays @ {k}" for k in range(seg, min(bents, seg + 3) + 1)], "electricians", 6))
# cooling, tanks, switchyard, service
ct = []
for i in range(1, 1 + max(6, round(14 * S))):
    ct.append(package(f"ct-shell-lift-{i}", "CWA-4 cooling", "CWP-4.1 cooling tower", 10, ["site-access"] + (ct[-1:] if ct else []), ["ct-tower"] if i == 1 else [], "slipform crew", 22))
tk = [package(f"tank-{i}-build", "CWA-5 balance of plant", "CWP-5.1 tanks", 25, ["site-access"], [f"tank-{i}"], "boilermakers", 10) for i in range(1, tanks + 1)]
sy = [package(f"sy-transformer-{i}-set", "CWA-6 switchyard", "CWP-6.1 switchyard", 15, ["pwp-7"], [f"sy-transformer-{i}"], "electricians", 10) for i in range(1, 4)]
sv = package("service-building-build", "CWA-5 balance of plant", "CWP-5.2 buildings", 120, ["site-access"], ["service"], "general contractor", 25)
# commissioning: systems turned over one after another
systems = ["fire water", "service water", "compressed air", "demineralised water", "component cooling", "feedwater", "condensate", "main steam", "electrical distribution", "controls", "primary coolant", "containment ventilation", "turbine oil", "generator cooling", "switchyard"]
cm = []
for i, sname in enumerate(systems[: max(6, round(len(systems) * min(S, 1)))]):
    deps = [align[-1]] if i < 5 else loops[-1:] + pipes[i % len(pipes):i % len(pipes) + 1]
    cm.append(package(f"commission-{sname.replace(' ', '-')}", "CWA-7 commissioning", "CWP-7.1 system turnover", 15, deps + trays[-1:] + (cm[-1:] if cm else []), [], "commissioning team", 8))
hot = package("hot-functional-test", "CWA-7 commissioning", "CWP-7.2 integrated tests", 60, cm + sy + [dome, pz] + ct[-1:] + tk, [], "commissioning team", 30)
fuel = package("fuel-load-readiness", "CWA-7 commissioning", "CWP-7.2 integrated tests", 30, [hot], [], "commissioning team", 20)
pk[-1] = pk[-1][:-1] + ", due : 2030-08-30]"   # the owner's date for fuel load: CPM says if the plan misses it
# the moments the owner watches: milestones, their days worked out from what they follow
pk.append('  ms-dome-on : milestone ["CWA-1 reactor building", after : [rb-dome-set]]')
pk.append('  ms-hot-tests-done : milestone ["CWA-7 commissioning", after : [hot-functional-test]]')
pk.append('  ms-fuel-load : milestone ["CWA-7 commissioning", after : [fuel-load-readiness], due : 2030-09-30]')

a("  -- clashes reviewed and accepted: what is meant to pass through or sit in something else")
a('  ok-basemat : approve-clash [ground, rb-basemat, "the basemat is cast in the excavation, below grade"]')
a('  ok-condenser : approve-clash [ground, th-condenser, "the condenser pit is below grade"]')
for fl in (1, 2):
    for eq, why in (("rb-steam-generator-1", "steam generator"), ("rb-steam-generator-2", "steam generator"), ("rb-pressurizer", "pressurizer")):
        a(f'  ok-floor-{fl}-{eq.replace("rb-", "")} : approve-clash [rb-floor-{fl}, {eq}, "the {why} passes through a penetration in the operating floor"]')
a("")
a("  -- ===== the schedule: constraints first, then the packages in build order")
A.extend(gates)
A.extend(pk)
a("  -- ===== drivers and risks")
civil = [p.split(" : ")[0].strip() for p in pk if "concrete crew" in p or "slipform" in p]
a(f"  winter : driver [\"winter weather on outdoor concrete\", stretch : [1, 1.08, 1.3], on : [{', '.join(civil)}]]")
a("  productivity : driver [\"craft labour productivity\", stretch : [0.95, 1.05, 1.25]]")
a(f"  vessel-late : risk [\"reactor vessel delivered late\", chance : 0.25, cost : [2000000, 9000000], days : [20, 90], on : rb-vessel-set, owner : \"procurement lead\", cause : \"one forging shop, a long queue\", effect : \"the nuclear steam supply waits; crews stood down\", mitigation : mitigate [\"expedite: an inspector resident at the forge, a second shop qualified\", 0.12, cost : [1500000, 6000000], days : [10, 60], spend : 900000]]")
a(f"  weld-repairs : risk [\"weld repairs on primary piping\", chance : 0.4, cost : [500000, 3000000], days : [10, 40], on : {loops[-1]}, owner : \"welding engineer\", cause : \"thick-wall stainless, narrow-gap joints\", effect : \"radiography rejects, cut-outs and rewelds\", mitigation : mitigate [\"mock-up qualification and phased array on every root\", 0.2, cost : [300000, 1500000], days : [5, 20], spend : 450000]]")
a(f"  modular-rebar : opportunity [\"prefabricated rebar cages for the containment lifts\", chance : 0.5, cost : [400000, 1500000], days : [5, 15], on : rb-containment-lift-1, owner : \"construction manager\", cause : \"a fabricator with a cage line near site\", effect : \"fewer ironworker days on the wall\"]")
a(f"  regulator-hold : risk [\"regulator hold point before hot functional test\", chance : 0.3, cost : [1000000, 6000000], days : [15, 60], on : hot-functional-test, owner : \"licensing manager\", status : \"watch\", cause : \"turnover packages incomplete at the hold point\", effect : \"testing paused until the regulator is satisfied\"]")
L.extend(A)
L.append("")
L.append("-- ===== what is not drawn, and the markups")
L.append("owners-costs : allowance [\"owner's costs: licensing, training, spares\", 180000000, low : 150000000, high : 240000000, source : \"judgment\"]")
L.append("indirects : allowance [\"construction indirects: camp, cranes, site management\", 420000000, low : 360000000, high : 520000000, source : \"historical\"]")
L.append("engineering : allowance [\"engineering and procurement management\", 310000000, low : 260000000, high : 380000000, source : \"historical\"]")
L.append("contingency : markup [\"contingency\", 15, low : 10, high : 25]")
L.append("fee : markup [\"contractor's fee\", 8]")
L.append("")
L.append("-- ===== the site's calendar and the views people keep")
# Canadian statutory holidays (Ontario) on weekdays, 2027 to 2030: New Year, Family Day, Good Friday, Victoria Day,
# Canada Day, Civic Holiday, Labour Day, Thanksgiving, Christmas and Boxing Day as observed
hol = ["2027-01-01", "2027-02-15", "2027-03-26", "2027-05-24", "2027-07-01", "2027-08-02", "2027-09-06", "2027-10-11", "2027-12-27", "2027-12-28",
       "2028-01-03", "2028-02-21", "2028-04-14", "2028-05-22", "2028-07-03", "2028-08-07", "2028-09-04", "2028-10-09", "2028-12-25", "2028-12-26",
       "2029-01-01", "2029-02-19", "2029-03-30", "2029-05-21", "2029-07-02", "2029-08-06", "2029-09-03", "2029-10-08", "2029-12-25", "2029-12-26",
       "2030-01-01", "2030-02-18", "2030-04-19", "2030-05-20", "2030-07-01", "2030-08-05", "2030-09-02", "2030-10-14", "2030-12-25", "2030-12-26"]
L.append(f"site-calendar : calendar [[{', '.join(hol)}]]")
L.append("view-reactor : viewpoint [\"Reactor building from the north-east\", [0, 30000, 0], [60000, 70000, -60000], size : 90000, note : \"dome lift and the polar crane path\"]")
L.append("view-rack : viewpoint [\"Pipe rack, looking east\", [90000, 8000, 0], [20000, 30000, 40000], size : 60000, note : \"weld access at the bents\"]")
L.append("view-site : viewpoint [\"The whole site\", [60000, 0, 0], [200000, 160000, 200000], size : 320000]")
# as a folder (ACE): a file line before each top-level thing, the schedule by work area
if "--folder" in sys.argv:
    import re
    out, seen = [], set()
    def header(path):
        if path not in seen: seen.add(path); out.append(f"-- ===== file {path}")
    header("numbers.sp")
    for line in L:
        m = re.match(r"^([\w-]+) : part ", line)
        if m: header(f"parts/{m.group(1)}.sp")
        elif line.startswith("plant : assembly"): header("assembly/plant.sp")
        elif re.match(r"^  [\w-]+ : (permit|access|engineering-package|procurement-package) ", line): header("schedule/constraints.sp")
        elif re.match(r"^  [\w-]+ : package ", line):
            area = re.search(r'package \["CWA-(\d+) ([^"]+)"', line); header(f"schedule/cwa-{area.group(1)}-{area.group(2).replace(' ', '-')}.sp")
        elif line.startswith("  winter : driver"): header("schedule/drivers-and-risks.sp")
        elif line.startswith("owners-costs : allowance"): header("estimate/allowances.sp")
        elif line.startswith("site-calendar : calendar"): header("site/calendar.sp")
        elif line.startswith("view-reactor : viewpoint"): header("views.sp")
        if not (line.startswith("  -- =====") or line.startswith("-- ===== ")) or "file" in line: out.append(line)
    L[:] = out
print("\n".join(L))
sys.stderr.write(f"scale {S}: {len(L)} lines, {sum(1 for x in pk)} packages, {len(gates)} gates\n")
