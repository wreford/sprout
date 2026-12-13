// (2.0's copy of 1.0's workspace/library-data.js, made 13DEC2026: decision 105)
// The portfolio's library of components, and the assemblies built from them: assemblies of assemblies, down to the
// pieces a crew sets. A component is one thing bought or rented and installed: its size, its colour in the model, what
// it costs for one job (rent for the months on site, delivery and setting) and the labour hours to install it. An
// assembly is a list of what it uses (components or other assemblies), how many, and where each sits, and the hours to
// put it together beyond its pieces'. Everything rolls up: a change to the stair tower's price moves every office stack,
// every compound and the campus. Sizes are millimetres, [length, height, width]; prices are fictional, set for an
// 18-month job in the Toronto area.
const C = (id, title, o) => ({ id: "component-" + id, kind: "Component", title, project: "project-office-construction", ...o });
const A = (id, title, o) => ({ id: "assembly-" + id, kind: "Assembly", title, project: "project-office-construction", ...o });
const use = (id, qty = 1, at = [0, 0, 0], more = {}) => ({ use: id, qty, at, ...more });

export const library = [
  // ---- components
  C("office-trailer", "Office trailer, 40 ft", { category: "Trailers", size: [12200, 3050, 3660], colour: "#d7dde4", cost: 25200, hours: 16, unit: "each", basis: "Rent $1,150 a month for 18 months, plus $4,500 to deliver, set and take away." }),
  C("washroom-trailer", "Washroom trailer, 4 toilets", { category: "Trailers", size: [7300, 2900, 2440], colour: "#b9d9e8", cost: 33500, hours: 24, unit: "each", basis: "Rent $1,650 a month for 18 months, plus $3,800 to deliver and connect water and holding tanks. Four toilets count toward O. Reg. 213/91 s.29.1." }),
  C("lunchroom-trailer", "Lunchroom trailer, 40 ft", { category: "Trailers", size: [12200, 3050, 3660], colour: "#e6dcc8", cost: 27100, hours: 18, unit: "each", basis: "Rent $1,250 a month for 18 months, plus $4,600 delivered, with tables and a sink." }),
  C("portable-toilet", "Portable toilet", { category: "Washrooms", size: [1120, 2300, 1120], colour: "#4fa3c7", cost: 3240, hours: 1, unit: "each", basis: "$180 a month for 18 months, serviced weekly. Counts toward O. Reg. 213/91 s.29.1, one toilet for each 15 workers." }),
  C("hand-wash-station", "Hand-wash station", { category: "Washrooms", size: [600, 1400, 600], colour: "#7fc4dc", cost: 1620, hours: 0.5, unit: "each", basis: "$90 a month for 18 months, serviced with the toilets." }),
  C("cribbing-stack", "Cribbing stack", { category: "Foundations", size: [600, 900, 600], colour: "#8d6e4f", cost: 220, hours: 1.5, unit: "each", basis: "Timber cribbing and shims, levelled under a trailer's frame." }),
  C("stair-tower", "Steel stair tower, two flights", { category: "Access", size: [3000, 4200, 1200], colour: "#6f7f8f", cost: 14500, hours: 24, unit: "each", basis: "Rented modular stair with guards, to the upper office's floor." }),
  C("landing", "Landing, 1.5 × 1.5 m", { category: "Access", size: [1500, 100, 1500], colour: "#8a97a5", cost: 1800, hours: 3, unit: "each", basis: "Aluminum deck with guards." }),
  C("ramp-section", "Ramp section, 3 m", { category: "Access", size: [3000, 250, 1200], colour: "#a3adb8", cost: 2900, hours: 4, unit: "each", basis: "Aluminum barrier-free ramp, no steeper than 1 in 15 outdoors (AODA), with handrails both sides." }),
  C("door", "Exterior door, 36 in", { category: "Access", size: [914, 2032, 50], colour: "#5c6f82", cost: 650, hours: 2, unit: "each", basis: "Steel door with closer and lever handle, in the trailer's frame." }),
  C("fence-panel", "Hoarding panel, 3 m × 1.83 m", { category: "Site", size: [3000, 1830, 50], colour: "#c8b07a", cost: 180, hours: 0.8, unit: "each", basis: "Plywood on posts, painted, 6 ft high." }),
  C("gate", "Double gate, 6 m", { category: "Site", size: [6000, 1830, 60], colour: "#9c8a5c", cost: 2400, hours: 6, unit: "each", basis: "Wide enough for a float, with a drop rod and a lock." }),
  C("granular-pad", "Granular pad, 30 × 30 m", { category: "Site", size: [30000, 300, 30000], colour: "#bdb6a8", cost: 55000, hours: 60, unit: "each", basis: "Topsoil stripped, geotextile, 300 mm of Granular A compacted: about 270 m³. Civil works out the quantities." }),
  C("propane-tank", "Propane tank, 1,000 lb", { category: "Services", size: [1900, 1100, 900], colour: "#e8e3d9", cost: 2100, hours: 3, unit: "each", basis: "Rented, on a pad, with bollards; filled under the supplier's contract." }),
  C("electrical-service", "Temporary electrical service", { category: "Services", size: [800, 1800, 300], colour: "#3e4b59", cost: 9500, hours: 30, unit: "each", basis: "Pole, meter base and distribution panel, by an electrical contractor, inspected by the ESA." }),
  C("light-tower", "Light tower", { category: "Services", size: [2000, 9000, 1500], colour: "#f2c14e", cost: 3600, hours: 2, unit: "each", basis: "Rented for the winter months, on its own generator." }),
  C("extinguisher", "Fire extinguisher, 10 lb ABC", { category: "Safety", size: [200, 600, 200], colour: "#d9443a", cost: 160, hours: 0.2, unit: "each", basis: "On a post, inspected monthly." }),
  C("first-aid-kit", "First aid station", { category: "Safety", size: [400, 300, 150], colour: "#2e9e5b", cost: 350, hours: 0.2, unit: "each", basis: "Kit and posted first-aider names, as Reg. 1101 asks for the crew's size." }),
  C("silt-fence", "Silt fence, 30 m", { category: "Water", size: [30000, 900, 50], colour: "#2f3b45", cost: 750, hours: 4, unit: "each", basis: "Geotextile on stakes, toed in, downslope of the pad. Water management works out how much." }),
  C("inlet-protection", "Catch basin protection", { category: "Water", size: [900, 100, 900], colour: "#2f6b5a", cost: 120, hours: 0.5, unit: "each", basis: "Filter bag under the grate of each catch basin the site drains to." }),

  // ---- assemblies, one level up: what a crew puts together from components
  A("office-unit", "Office unit, set on cribbing", { category: "Offices", hours: 4, parts: [use("component-office-trailer", 1, [0, 900, 0]), use("component-cribbing-stack", 4, [1200, 0, 1500], { step: [3000, 0, 0] }), use("component-door", 1, [10200, 900, 3660])] }),
  A("access-stair", "Stair to the upper office", { category: "Access", hours: 2, parts: [use("component-stair-tower"), use("component-landing", 1, [3000, 4000, 0])] }),
  A("barrier-free-ramp", "Barrier-free ramp", { category: "Access", hours: 3, parts: [use("component-ramp-section", 4, [0, 0, 0], { step: [3000, 250, 0] }), use("component-landing", 2, [-1500, 0, 0], { step: [13500, 1000, 0] })] }),
  A("washroom-block", "Washroom block", { category: "Washrooms", hours: 6, parts: [use("component-washroom-trailer", 1, [0, 900, 0]), use("component-cribbing-stack", 3, [800, 0, 900], { step: [2600, 0, 0] }), use("component-door", 1, [5800, 900, 2440]), use("component-portable-toilet", 4, [8000, 0, 0], { step: [1400, 0, 0] }), use("component-hand-wash-station", 2, [8000, 0, 1800], { step: [1400, 0, 0] })] }),
  A("hoarding-run", "Hoarding, 30 m run", { category: "Site", hours: 1, parts: [use("component-fence-panel", 10, [0, 0, 0], { step: [3000, 0, 0] })] }),
  A("safety-point", "Safety point", { category: "Safety", hours: 0.5, parts: [use("component-extinguisher"), use("component-first-aid-kit", 1, [400, 1000, 0])] }),

  // ---- two levels up: assemblies of assemblies
  A("office-stack", "Office stack, two storeys", { category: "Offices", hours: 8, parts: [use("assembly-office-unit"), use("assembly-office-unit", 1, [0, 3950, 0]), use("assembly-access-stair", 1, [12400, 0, 0]), use("assembly-barrier-free-ramp", 1, [-14000, 0, 4200]), use("assembly-safety-point", 1, [6000, 0, 4600])] }),
  A("perimeter", "Perimeter: hoarding, gate and silt fence", { category: "Site", hours: 4, parts: [use("assembly-hoarding-run", 1, [0, 0, 0]), use("assembly-hoarding-run", 1, [0, 0, 30000]), use("assembly-hoarding-run", 1, [0, 0, 0], { turn: true }), use("assembly-hoarding-run", 1, [30000, 0, 0], { turn: true }), use("component-gate", 1, [12000, 0, -200]), use("component-silt-fence", 2, [0, 0, -1500], { step: [0, 0, 33000] }), use("component-inlet-protection", 2, [-1500, 0, 12000], { step: [33000, 0, 0] })] }),

  // ---- three levels up: the standard compound, as Project Office Construction builds it on every job
  A("standard-compound", "The standard site compound", { category: "Compounds", hours: 16, notes: "What every project in the portfolio starts from: the same pieces, set the same way, so each one costs less than the last (Standard items).",
    parts: [use("component-granular-pad"), use("assembly-office-stack", 1, [15000, 300, 4000]), use("assembly-washroom-block", 1, [3000, 300, 22000]), use("assembly-perimeter"), use("component-propane-tank", 1, [2000, 300, 4000]), use("component-light-tower", 2, [1500, 300, 1500], { step: [26000, 0, 0] }), use("component-electrical-service", 1, [28500, 300, 26000])] }),

  // ---- four levels up: two compounds and a shared lunchroom for a two-tower job
  A("two-tower-campus", "Campus for a two-tower job", { category: "Compounds", hours: 24, notes: "Two standard compounds side by side, sharing a lunchroom between them: an assembly of assemblies of assemblies.",
    parts: [use("assembly-standard-compound"), use("assembly-standard-compound", 1, [36000, 0, 0]), use("component-lunchroom-trailer", 1, [30000, 300, 34000]), use("assembly-washroom-block", 1, [30000, 300, 40000])] }),
];
