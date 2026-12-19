// The model of the demonstration's site, as Xtrůd publishes it (decision 52): the site's anchor (model-sites), each
// element's box and solids in site metres from its anchor (model-elements: x east, y north, z up; a box is [min x, max x,
// min y, max y, min z, max z], a beam is {from, to, size}) and the laydown areas. Harbour Island is the one project
// (decisions 142 and 148): a reclaimed island 2.8 km off Toronto's waterfront, its fill 3 m above the water. demo.js
// seeds it, and site.sp reads it. Made up, like the rest of the demonstration.
import { SURFACES } from "./harbour-island/terrain.js";   // the ground: the lakebed as surveyed, the finished grade and the ferry channel (decision 146)
const r2 = v => Math.round(v * 100) / 100;
// a solid's own box (a beam's ends padded by half its size), and the box round an element's solids
const solid = s => Array.isArray(s) ? s : [0, 1, 2].flatMap(i => [Math.min(s.from[i], s.to[i]) - s.size / 2, Math.max(s.from[i], s.to[i]) + s.size / 2]);
const around = shapes => [0, 1, 2, 3, 4, 5].map(i => r2((i % 2 ? Math.max : Math.min)(...shapes.map(s => solid(s)[i]))));
const element = (id, name, colour, shapes) => ({ id: "hi-" + id, model: "harbour-island", element: name, colour, box: around(shapes), shapes, project: "harbour-island" });
// a tower on the fill: a podium 25 m high, a shaft set back 8 m, and a crown 12 m high set back 8 m more; height from grade
const tower = (x0, x1, y0, y1, height) => [[x0, x1, y0, y1, 3, 28], [x0 + 8, x1 - 8, y0 + 8, y1 - 8, 28, height - 9], [x0 + 16, x1 - 16, y0 + 16, y1 - 16, height - 9, height + 3]];
const tanks = [-374, -352].flatMap(x => [-120, -95, -70].map(y => [x, x + 20, y, y + 20, 3, 11]));
const solarRows = Array.from({ length: 8 }, (_, i) => [200, 420, -260 + i * 18, -250 + i * 18, 3, 4.2]);

const island = [
  element("island-fill", "Reclaimed Island<1>", "#d8c8a0", [[-450, 450, -230, 230, -9.5, 3], [-420, 420, -270, 270, -9.5, 3], [-360, 360, -300, 300, -9.5, 3]]),   // from the lakebed (6.5 to 9.5 m deep here, terrain.js) to grade
  element("seawall", "Seawall<1>", "#8c8a84", [[-360, 360, 294, 300, -10, 5], [-360, 360, -300, -294, -10, 5], [444, 450, -230, 230, -10, 5], [-450, -444, -230, 230, -10, 5]]),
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
  element("ferry-piers", "Ferry Piers<1>", "#b8b5ae", [[450, 650, 10, 28, 0, 3], [450, 650, 72, 90, 0, 3]]),
  element("breakwater", "Breakwater<1>", "#7c7973", [[660, 700, -100, 220, -10, 5]]),
  element("marine-terminal", "Marine Terminal Building<1>", "#c5d4de", [[380, 450, 20, 80, 3, 18]]),
  element("airfield-fill", "Airfield Fill<1>", "#d3c296", [[-700, 600, 310, 420, -10, 2]]),
  element("runway", "Runway<1>", "#3b3e43", [[-620, 580, 342, 388, 2, 2.3]]),
  element("air-terminal", "Air Terminal<1>", "#ccd6dd", [[-100, 0, 395, 420, 2, 14]]),
  element("helipad", "Helipad<1>", "#5f666e", [[250, 290, 250, 290, 3, 4]]),
  element("harbour", "Harbour<1>", "#4f86b8", [[-1600, 1600, -700, 1700, -0.6, -0.1]]),
  element("shoreline", "Shoreline<1>", "#d9c79b", [[-1600, 1600, 1700, 1900, -0.6, 2]]),
];

export const MODEL = {
  "model-sites": [
    // the island's corners: 450 m east and west and 300 m north and south of the anchor (111,320 m a degree of latitude)
    { id: "harbour-island", model: "harbour-island", project: "harbour-island", title: "Harbour Island", latitude: 43.608, longitude: -79.356, turn: 0, lot: [[43.610695, -79.361583], [43.610695, -79.350417], [43.605305, -79.350417], [43.605305, -79.361583]] },
  ],
  "model-elements": island,
  surfaces: SURFACES,
  laydown: [
    // Harbour Island's two laydown pads: the towers' on the site offices' first pad, the portal's west of the ramp
    { id: "laydown-hi-01", project: "harbour-island", title: "Towers: rebar, formwork and curtain wall units", box: [40, 110, -130, -80], from: "2027-04-12", until: "2028-12-22" },
    { id: "laydown-hi-02", project: "harbour-island", title: "Tunnel portal: ramp formwork and the gas main's pipe", box: [-120, -50, 160, 220], from: "2027-06-01", until: "2027-12-17" },
  ],
};
