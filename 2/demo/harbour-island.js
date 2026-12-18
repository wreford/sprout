// The model of the demonstration's sites, as Xtrůd publishes it (decision 52): each site's anchor (model-sites), each
// element's box and solids in site metres from its anchor (model-elements: x east, y north, z up; a box is [min x, max x,
// min y, max y, min z, max z], a beam is {from, to, size}) and the laydown areas. Harbour Island is the headline
// project (the owner, 16DEC2026; one project made of areas, decision 142): a reclaimed island 2.8 km off Toronto's waterfront, its fill 3 m above the water.
// Riverside Tower's compound is site.sp's samples, the same values: once these kinds are seeded, site.sp reads them and
// not its samples. demo.js seeds them. Made up, like the rest of the demonstration.
const RAD = Math.PI / 180, r2 = v => Math.round(v * 100) / 100;
// a solid's own box (a beam's ends padded by half its size), and the box round an element's solids
const solid = s => Array.isArray(s) ? s : [0, 1, 2].flatMap(i => [Math.min(s.from[i], s.to[i]) - s.size / 2, Math.max(s.from[i], s.to[i]) + s.size / 2]);
const around = shapes => [0, 1, 2, 3, 4, 5].map(i => r2((i % 2 ? Math.max : Math.min)(...shapes.map(s => solid(s)[i]))));
const element = (id, name, colour, shapes) => ({ id: "hi-" + id, model: "harbour-island", element: name, colour, box: around(shapes), shapes, project: "harbour-island" });
// a tower on the fill: a podium 25 m high, a shaft set back 8 m, and a crown 12 m high set back 8 m more; height from grade
const tower = (x0, x1, y0, y1, height) => [[x0, x1, y0, y1, 3, 28], [x0 + 8, x1 - 8, y0 + 8, y1 - 8, 28, height - 9], [x0 + 16, x1 - 16, y0 + 16, y1 - 16, height - 9, height + 3]];
// a wind turbine in the water at y -420: a 110 m tower, the nacelle, and three 60 m blades facing south from the hub
const turbine = x => [{ from: [x, -420, 0], to: [x, -420, 110], size: 4 }, [x - 2.5, x + 2.5, -428, -414, 107, 113],
  ...[90, 210, 330].map(a => ({ from: [x, -427, 110], to: [r2(x + 60 * Math.cos(a * RAD)), -427, r2(110 + 60 * Math.sin(a * RAD))], size: 2.5 }))];
const tanks = [-374, -352].flatMap(x => [-120, -95, -70].map(y => [x, x + 20, y, y + 20, 3, 11]));
const solarRows = Array.from({ length: 8 }, (_, i) => [200, 420, -260 + i * 18, -250 + i * 18, 3, 4.2]);

const island = [
  element("island-fill", "Reclaimed Island<1>", "#d8c8a0", [[-450, 450, -230, 230, 0, 3], [-420, 420, -270, 270, 0, 3], [-360, 360, -300, 300, 0, 3]]),
  element("seawall", "Seawall<1>", "#8c8a84", [[-360, 360, 294, 300, -4, 5], [-360, 360, -300, -294, -4, 5], [444, 450, -230, 230, -4, 5], [-450, -444, -230, 230, -4, 5]]),
  element("tower-t1", "Tower T1<1>", "#7ea6c8", tower(-120, -60, -40, 20, 290)),
  element("tower-t2", "Tower T2<1>", "#8fb6d6", tower(-20, 40, -60, 0, 240)),
  element("tower-t3", "Tower T3<1>", "#6d99c0", tower(80, 140, -30, 30, 195)),
  element("tower-t4", "Tower T4<1>", "#3e6890", tower(-40, 30, 60, 130, 320)),
  element("tower-t5", "Tower T5<1>", "#a2c4de", tower(120, 170, 70, 120, 150)),
  element("tunnel-tube", "Shore Tunnel<1>", "#7b8087", [[-15, 15, 300, 1700, -28, -18], { from: [0, 300, -23], to: [0, 150, -3], size: 12 }]),
  element("tunnel-portal", "Tunnel Portal<1>", "#9ea2a6", [[-20, -15, 150, 300, -26, 4], [15, 20, 150, 300, -26, 4], [-20, 20, 250, 300, 1, 4]]),
  element("wastewater-plant", "Wastewater Plant<1>", "#a7aaa6", [...tanks, [-440, -382, -120, -50, 3, 18], [-440, -395, -40, 10, 3, 13]]),
  element("outfall", "Outfall<1>", "#5e6268", [{ from: [-430, -100, -2], to: [-1330, -100, -12], size: 2 }]),
  element("gas-main", "Gas Main<1>", "#e2bd2f", [{ from: [24, 1700, -24], to: [24, 300, -24], size: 2 }, { from: [24, 300, -24], to: [24, 200, 2], size: 2 }, { from: [24, 200, 2], to: [-320, 150, 2], size: 2 }]),
  element("energy-centre", "District Energy Centre<1>", "#8e9194", [[-380, -320, 120, 180, 3, 21], [-372, -366, 166, 172, 21, 48], [-362, -356, 166, 172, 21, 48]]),
  element("solar-field", "Solar Field<1>", "#1e2837", solarRows),
  element("wind-turbines", "Wind Turbines<1>", "#f3f5f6", [-400, -240, -80, 80, 240, 400].flatMap(turbine)),
  element("ferry-piers", "Ferry Piers<1>", "#b8b5ae", [[450, 650, 10, 28, 0, 3], [450, 650, 72, 90, 0, 3]]),
  element("breakwater", "Breakwater<1>", "#7c7973", [[660, 700, -100, 220, -4, 5]]),
  element("marine-terminal", "Marine Terminal Building<1>", "#c5d4de", [[380, 450, 20, 80, 3, 18]]),
  element("airfield-fill", "Airfield Fill<1>", "#d3c296", [[-700, 600, 310, 420, 0, 2]]),
  element("runway", "Runway<1>", "#3b3e43", [[-620, 580, 342, 388, 2, 2.3]]),
  element("air-terminal", "Air Terminal<1>", "#ccd6dd", [[-100, 0, 395, 420, 2, 14]]),
  element("helipad", "Helipad<1>", "#5f666e", [[250, 290, 250, 290, 3, 4]]),
  element("harbour", "Harbour<1>", "#4f86b8", [[-1600, 1600, -700, 1700, -0.6, -0.1]]),
  element("shoreline", "Shoreline<1>", "#d9c79b", [[-1600, 1600, 1700, 1900, -0.6, 2]]),
];

// Riverside Tower's compound: site.sp's published, anchored and laid, worked out the same way
const cribs = Array.from({ length: 12 }, (_, n) => { const k = n % 6, y = n < 6 ? -4.9 : -7.36; return [6.3 + k * 2.2, 6.9 + k * 2.2, y, y + 0.6, 0, 0.9] });
const toilets = Array.from({ length: 4 }, (_, n) => [15.6 + n * 1.4, 16.75 + n * 1.4, -14.31, -13.16, 0, 2.25]);
const extinguishers = [[15.4, 15.58, -9.95, -9.77, 0, 0.56], [24.51, 24.69, -8.15, -7.97, 0, 0.56], [14.31, 14.49, -13.25, -13.07, 0, 0.56]];
const compound = [
  { id: "compound-pad", model: "compound", element: "Gravel Pad<1>", colour: "#b9b2a4", box: [0, 31, -27, 0, -0.3, 0], shapes: [[0, 31, -27, 0, -0.3, 0]] },
  { id: "compound-cribs", model: "compound", element: "Cribbing<1>", colour: "#8a6b4a", box: [6.3, 17.9, -7.36, -4.3, 0, 0.9], shapes: cribs },
  { id: "compound-lower", model: "compound", element: "Lower Office<1>", colour: "#e9e5db", box: [6, 18.2, -7.66, -4, 0.9, 3.95], shapes: [[6, 18.2, -7.66, -4, 0.9, 3.95]] },
  { id: "compound-upper", model: "compound", element: "Upper Office<1>", colour: "#dfe6ea", box: [6, 18.2, -7.66, -4, 3.95, 7], shapes: [[6, 18.2, -7.66, -4, 3.95, 7]] },
  { id: "compound-wash", model: "compound", element: "Washroom Trailer<1>", colour: "#cfe3e8", box: [8, 14.1, -15.6, -13.16, 0, 2.9], shapes: [[8, 14.1, -15.6, -13.16, 0, 2.9]] },
  { id: "compound-toilets", model: "compound", element: "Portable Toilet<1>", colour: "#3d8b5a", box: [15.6, 20.95, -14.31, -13.16, 0, 2.25], shapes: toilets },
  { id: "compound-stair", model: "compound", element: "Stair and Landing<1>", colour: "#8d97a1", box: [15.89, 24, -9.16, -7.66, 0, 5.15], shapes: [[15.89, 18.4, -9.16, -7.66, 4, 4.15], { from: [18.4, -8.41, 4], to: [24, -8.41, 0.1], size: 1.3 }, [15.89, 16.01, -9.16, -9.04, 0, 4], [18.28, 18.4, -9.16, -9.04, 0, 4], [15.89, 18.4, -9.16, -9.1, 5.1, 5.15]] },
  { id: "compound-ramp", model: "compound", element: "Ramp<1>", colour: "#a9a397", box: [3.89, 17.8, -9.36, -7.66, 0, 1.1], shapes: [[15.89, 17.8, -9.36, -7.66, 0, 1.1], { from: [3.89, -8.51, 0.05], to: [15.89, -8.51, 1.05], size: 1.5 }] },
  { id: "compound-fence", model: "compound", element: "Hoarding<1>", colour: "#d7c9a3", box: [0.5, 30.5, -26.5, -1.5, 0, 1.83], shapes: [[0.5, 30.5, -1.54, -1.5, 0, 1.83], [0.5, 0.54, -26.5, -1.5, 0, 1.83], [30.46, 30.5, -26.5, -1.5, 0, 1.83], [0.5, 20, -26.5, -26.46, 0, 1.83], [26, 30.5, -26.5, -26.46, 0, 1.83]] },
  { id: "compound-gate", model: "compound", element: "Gate<1>", colour: "#c0ad7e", box: [20, 26, -26.52, -26.44, 0, 1.83], shapes: [[20, 26, -26.52, -26.44, 0, 1.83]] },
  { id: "compound-tank", model: "compound", element: "Propane Tank<1>", colour: "#e4e6e8", box: [0.62, 1.38, -5.58, -4.82, 0, 1.31], shapes: [[0.62, 1.38, -5.58, -4.82, 0, 1.31]] },
  { id: "compound-ext", model: "compound", element: "Fire Extinguisher<1>", colour: "#d0302c", box: [14.31, 24.69, -13.25, -7.97, 0, 0.56], shapes: extinguishers },
  { id: "compound-crane", model: "compound", element: "Mobile Crane<1>", colour: "#e0a526", box: [6.1, 18.1, -23.4, -5.94, 0, 20.5], shapes: [[6.1, 18.1, -22.7, -21.3, 0.6, 2.1], [16.3, 18.1, -22.7, -21.8, 2.1, 3.4], [6.7, 7.1, -24.1, -19.9, 0, 0.9], [16.7, 17.1, -24.1, -19.9, 0, 0.9], [10.7, 13.5, -23.4, -20.6, 2.1, 2.7], { from: [12.1, -22, 2.7], to: [12.1, -5.94, 20.5], size: 0.9 }] },
  { id: "compound-line", model: "compound", element: "Overhead Power Line<1>", colour: "#4a4f55", box: [-2.18, 32.18, 2.3, 3.7, 0, 10.5], shapes: [[-2.18, -1.82, 2.82, 3.18, 0, 10.5], [31.82, 32.18, 2.82, 3.18, 0, 10.5], [-2.6, -1.4, 2, 4, 10, 10.15], [31.4, 32.6, 2, 4, 10, 10.15], { from: [-2, 2.3, 10.15], to: [32, 2.3, 10.15], size: 0.09 }, { from: [-2, 3, 10.15], to: [32, 3, 10.15], size: 0.09 }, { from: [-2, 3.7, 10.15], to: [32, 3.7, 10.15], size: 0.09 }] },
];

export const MODEL = {
  "model-sites": [
    { id: "compound", model: "compound", project: "riverside-tower-site-offices", title: "Riverside Tower site offices", latitude: 43.6455, longitude: -79.395, turn: 0, lot: [[43.645572, -79.395075], [43.645572, -79.394552], [43.645212, -79.394552], [43.645212, -79.395075]] },
    // the island's corners: 450 m east and west and 300 m north and south of the anchor (111,320 m a degree of latitude)
    { id: "harbour-island", model: "harbour-island", project: "harbour-island", title: "Harbour Island", latitude: 43.608, longitude: -79.356, turn: 0, lot: [[43.610695, -79.361583], [43.610695, -79.350417], [43.605305, -79.350417], [43.605305, -79.361583]] },
  ],
  "model-elements": [...compound, ...island],
  laydown: [
    // Harbour Island's two laydown pads: the towers' on the site offices' first pad, the portal's west of the ramp
    { id: "laydown-hi-01", project: "harbour-island", title: "Towers: rebar, formwork and curtain wall units", box: [40, 110, -130, -80], from: "2027-04-12", until: "2028-12-22" },
    { id: "laydown-hi-02", project: "harbour-island", title: "Tunnel portal: ramp formwork and the gas main's pipe", box: [-120, -50, 160, 220], from: "2027-06-01", until: "2027-12-17" },
    { id: "laydown-01", project: "riverside-tower-site-offices", title: "Cribs and stair steel", box: [20.5, 29.5, -12, -3], from: "2027-04-12", until: "2027-04-29" },
    { id: "laydown-02", project: "riverside-tower-site-offices", title: "Tower shoring and rebar", box: [20.5, 29.5, -25.5, -17], from: "2027-04-26", until: "2028-10-31" },
  ],
};
