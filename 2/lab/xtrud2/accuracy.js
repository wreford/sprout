// Xtrůd 2.0's accuracy test (docs/XTRUD-GAP.md, section 6.1): reference parts whose volume, surface area and centre of
// mass are known exactly, built and checked against the maths. The kernel makes circles of flats (cad.js's segs), so a
// part with curved faces gets a looser tolerance, stated with it; the flats always make a part a little small.
import { sprout, text } from "../lab.js";
import { build, treeOf } from "./build.js";

const PI = Math.PI, q = 1 - PI / 4;
// pieces [volume, [x, y, z]] added (a negative volume takes away): their volume and centre
const mix = ps => { const v = ps.reduce((t, p) => t + p[0], 0); return { volume: v, centre: [0, 1, 2].map(k => ps.reduce((t, p) => t + p[0] * p[1][k], 0) / v) }; };
const sliver = r => r * (5 / 6 - PI / 4) / q;   // how far a fillet's sliver (a square less a quarter circle) sits from its corner

// the bracket (bracket.sp): an L 80 × 60 of 8 plate, 60 wide; four Ø9 holes; R4 at the heel, R3 at the toe
const bracket = { ...mix([[80 * 8 * 60, [40, 4, 30]], [8 * 52 * 60, [4, 34, 30]],
    ...[[30, 4, 30], [60, 4, 30], [4, 30, 15], [4, 30, 45]].map(c => [-PI * 4.5 ** 2 * 8, c]),
    [-q * 16 * 60, [sliver(4), sliver(4), 30]], [-q * 9 * 60, [80 - sliver(3), 8 - sliver(3), 30]]]),
  area: 280 * 60 + 2 * 1056 + 4 * (2 * PI * 4.5 * 8 - 2 * PI * 4.5 ** 2) - (2 - PI / 2) * (4 + 3) * 60 - 2 * q * (16 + 9) };
// the spool (spool.sp): flanges Ø220 × 24 on a pipe Ø114 bore Ø100, 400 long; twelve Ø18 bolt holes in each flange
const spool = { volume: 677792 * PI, centre: [0, 0, 200],
  area: PI * (2 * (110 ** 2 - 50 ** 2) + 2 * (110 ** 2 - 57 ** 2) + 2 * 2 * 110 * 24 + 2 * 57 * 352 + 2 * 50 * 400) + 24 * (2 * PI * 9 * 24 - 2 * PI * 81) };
// the rack (rack.sp), ten frames 1,500 apart: every part centred on its frame but the stringers, 750 on; areas add up part by part
const rack = (() => { const plate = 1.8e6 - 4 * PI * 144 * 20, post = 100 * 100 * 2980, bolt = PI * 100 * 150, beam = 100 * 2300 * 200, str = 1500 * 80 * 120;
  const per = mix([[2 * plate, [0, 1200, 10]], [2 * post, [0, 1200, 1510]], [8 * bolt, [0, 1200, -25]], [beam, [0, 1200, 1400]], [beam, [0, 1200, 2900]], [3 * str, [750, 1200, 1560]], [3 * str, [750, 1200, 3060]]]);
  return { volume: 10 * per.volume, centre: [6750 + per.centre[0], 1200, per.centre[2]],
    area: 20 * (2 * 300 ** 2 + 4 * 300 * 20 + 4 * (2 * PI * 12 * 20 - 2 * PI * 144)) + 20 * (2 * 100 ** 2 + 4 * 100 * 2980) + 80 * (2 * PI * 100 + 2 * PI * 10 * 150)
      + 20 * 2 * (100 * 2300 + 100 * 200 + 2300 * 200) + 60 * 2 * (1500 * 80 + 1500 * 120 + 80 * 120) }; })();

// each part: its page, the answer, and its tolerances: volume and area as a fraction, the centre in mm
export const PARTS = [
  { id: "box", page: "model : box [30, 20, 10]", volume: 6000, area: 2200, centre: [15, 10, 5], tol: [1e-9, 1e-9, 1e-9], why: "flat faces only: exact" },
  { id: "cylinder", page: "model : cylinder [10, 20]", volume: 2000 * PI, area: 600 * PI, centre: [0, 0, 10], tol: [3e-3, 2e-3, 1e-9], why: "R10 as 56 flats: volume −0.21%, area −0.10%" },
  { id: "bracket", file: "bracket.sp", ...bracket, tol: [3e-4, 3e-4, 0.01], why: "Ø9 holes as 24 flats, fillets as 6 chords" },
  { id: "spool", file: "spool.sp", ...spool, tol: [1e-3, 1e-3, 1e-6], why: "the revolve as 96 flats, Ø18 holes as 48: volume −0.06%" },
  { id: "rack", file: "rack.sp", ...rack, tol: [1e-4, 1e-4, 0.01], why: "Ø24 holes as 64 flats, Ø20 bolts as 56" },
];

// build each part and measure it: [{ id, volume, area, centre (errors: fractions, and mm), ok, why }]
export async function accuracy() {
  const S = await sprout(), words = await text("2/lab/xtrud2/words.sp"), rows = [];
  for (const p of PARTS) {
    const b = await build(treeOf(S, words, p.page ?? await text("2/lab/xtrud2/" + p.file), p.id + ".sp"));
    const row = { id: p.id, why: p.why, volume: b.volume / p.volume - 1, area: b.area / p.area - 1, centre: Math.hypot(...b.centre.map((c, k) => c - p.centre[k])) };
    row.ok = Math.abs(row.volume) <= p.tol[0] && Math.abs(row.area) <= p.tol[1] && row.centre <= p.tol[2];
    rows.push(row);
  }
  return rows;
}
