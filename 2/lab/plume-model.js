// A fuel spill under Harbour Island's fuel and laydown area, as voxels (decision 152). Made up and illustrative, like the
// rest of the demonstration: not an environmental assessment. Built on the Lab's voxel base (voxel.js).
// Where: Harbour Island (2/demo/harbour-island.js), site metres from the anchor at 43.608 N, 79.356 W; x east, y north,
// z up from the lake's datum, the fill 3 m above the water. The contractor's fuel tank stands at the south edge of the
// towers' laydown pad (laydown-hi-01, x 40 to 110, y -130 to -80). The nearest shore is the south seawall (y -294 to
// -300): the island's groundwater drains to it, so the water under the pad flows south.
import { grid, setLayers, index, flow, transport, totals } from './voxel.js';
import { lakebed } from '../demo/harbour-island/terrain.js';

export const SITE = {
  origin: [22.5, -295, -25], cells: [21, 42, 28], size: [5, 5, 1],   // x 22.5 to 127.5, y -295 (the seawall) to -85, z -25 to +3
  spill: { i: 10, j: 34 },          // x 72.5 to 77.5, y -125 to -120: the tank, at the pad's south edge, 170 m from the seawall
  waterTable: 0,                    // the lake's level; the ground above it is dry
  gradient: .004,                   // the water table falls 0.4 % toward the seawall
  wall: { j: 4, from: 4, to: 16 },  // a sheet-pile wall 20 m in from the seawall, 65 m long, to 1 m into the clay
  wells: { j: 28, spacing: 2 },     // recovery wells in a line 30 m down the flow from the spill, 10 m apart
  start: '2027-04-19',              // the demonstration's today: the day of the spill
};
export const FILLS = {
  coarse: { name: 'Island fill, coarse', conductivity: 50, porosity: .3, pump: 40, colour: { stylized: '#ecd8a0', blueprint: '#2f6ea9' } },
  fine: { name: 'Island fill, fine', conductivity: .5, porosity: .35, pump: 2, colour: { stylized: '#dccb9b', blueprint: '#2f6ea9' } },
};
// the ground under the fill, from the lakebed down (conductivity in m/day)
const GROUND = [
  { name: 'Lakebed silt', conductivity: .05, porosity: .4, colour: { stylized: '#bdb69a', blueprint: '#173f6c' }, bottom: (x, y) => lakebed(x, y) - 1.5 },
  { name: 'Lakebed clay', conductivity: .0005, porosity: .45, colour: { stylized: '#9aa9b6', blueprint: '#6e7f92' }, bottom: (x, y) => lakebed(x, y) - 5.5 },
  { name: 'Glacial till', conductivity: .005, porosity: .25, colour: { stylized: '#c6a385', blueprint: '#1f5b66' }, bottom: -20 },
  { name: 'Bedrock (shale)', conductivity: .001, porosity: .05, colour: { stylized: '#878992', blueprint: '#0b2442' }, bottom: -Infinity },
  { name: 'Sheet-pile wall', conductivity: 0, porosity: 0, colour: { stylized: '#3b4652', blueprint: '#e8f2ff' }, bottom: Infinity },   // placed by hand
];
// the fuel in the soil, in each look: over the threshold, over ten times it, on the top where it lies somewhere below, and
// a trace (a tenth of the threshold to the threshold) on the cut faces and slices
export const FUEL = { stylized: { over: '#f07d1f', strong: '#b3360b', below: '#f4bf86', trace: '#f7d9b0' }, blueprint: { over: '#ffc857', strong: '#fff1c9', below: '#8eb0d6', trace: '#a3925a' } };
export const ASSUMPTIONS = {
  density: .85,          // diesel, kg per litre
  spread: 20,            // litres the spill leaves on each m² of ground as it soaks in
  held: .5,              // the share the dry ground above the water table holds; the rest reaches the water table
  release: .005,         // the share of the fuel caught in the soil that comes loose each day, carried in and on the groundwater
                         // (far more than diesel really dissolves: the spread is exaggerated so it shows within two years)
  retardation: 1.5,      // the moving fuel travels at two thirds of the water's speed (it clings to the soil)
  arrival: .5,           // litres in the lake that count as fuel reaching it (the least the page shows as 1 L)
  halfLife: 730,         // days for half of the fuel in the ground to break down
  along: 5, across: .5, vertical: .005,  // dispersivity, metres: along the flow, across it, up and down
  bulk: 1.9,             // tonnes per m³ of soil
  threshold: 150,        // cleanup threshold, mg of fuel per kg of soil
  payload: 20,           // tonnes a truck carries
  rates: { dig: 18, haul: 95, backfill: 30, wall: 550, well: 30000, wellDay: 250 },   // CAD: per m³, t, m³, m² of wall, well, well-day
};
export const DEFAULTS = { litres: 20000, days: 360, fill: 'coarse', response: 'none', wells: 3 };
export const OPTIONS = { litres: [1000, 30000, 1000], days: [10, 730, 10], wells: [1, 6], responses: ['none', 'wall', 'wells'] };

export function check(settings) {
  const s = { ...DEFAULTS, ...settings }, [lo, hi] = OPTIONS.litres;
  if (!(s.litres >= lo && s.litres <= hi)) throw Error('Spill must be ' + lo + ' to ' + hi + ' L.');
  if (!(s.days >= 0 && s.days <= OPTIONS.days[1]) || s.days % 10) throw Error('Days must be 0 to 730, in tens.');
  if (!FILLS[s.fill]) throw Error('Fill must be coarse or fine.');
  if (!OPTIONS.responses.includes(s.response)) throw Error('Response must be none, wall or wells.');
  if (!(Number.isInteger(s.wells) && s.wells >= OPTIONS.wells[0] && s.wells <= OPTIONS.wells[1])) throw Error('Wells must be 1 to 6.');
  return s;
}
export const wellPlaces = count => Array.from({ length: count }, (_, n) => SITE.spill.i + (n - (count - 1) / 2) * SITE.wells.spacing);
const footprint = litres => { const side = Math.max(1, Math.min(7, Math.round(Math.sqrt(litres / ASSUMPTIONS.spread) / SITE.size[0])));
  const from = side => -Math.floor((side - 1) / 2); return { side, i: SITE.spill.i + from(side), j: SITE.spill.j + from(side) } };

// the ground, its water and the spill, ready to run
export function start(settings) {
  const s = check(settings), [nx, ny, nz] = SITE.cells, g = grid({ nx, ny, nz, size: SITE.size, origin: SITE.origin }), fill = FILLS[s.fill];
  setLayers(g, [{ ...fill, bottom: (x, y) => lakebed(x, y) }, ...GROUND]);
  const columns = nx * ny, wall = g.layers.length - 1, clay = 2, dryFrom = Math.round((SITE.waterTable - g.z0) / g.dz);
  let wallArea = 0;
  if (s.response === 'wall') for (let i = SITE.wall.from; i <= SITE.wall.to; i++) for (let k = nz - 1; k >= 0; k--) {
    const c = index(g, i, SITE.wall.j, k), was = g.layer[c]; g.layer[c] = wall; wallArea += g.dx * g.dz; if (was === clay) break; }
  const conductivity = new Float64Array(g.n), porosity = new Float64Array(g.n);
  for (let c = 0; c < g.n; c++) { const l = g.layers[g.layer[c]]; porosity[c] = l.porosity; conductivity[c] = c / columns < dryFrom ? l.conductivity : 0; }
  const fixed = new Float64Array(columns).fill(NaN), pump = new Float64Array(columns), wells = s.response === 'wells' ? wellPlaces(s.wells) : [];
  for (let i = 0; i < nx; i++) { fixed[i] = 0; fixed[i + nx * (ny - 1)] = SITE.gradient * (ny - 1) * g.dy }
  for (const i of wells) pump[i + nx * SITE.wells.j] = fill.pump;
  const water = flow(g, { conductivity, fixed, pump }), move = transport(g, water, { porosity, ...ASSUMPTIONS });
  // the spill: soaked into the ground under its footprint and caught there, half in the dry ground, half on the water
  // table, where the passing water takes a little of it each day; mass is what moves with the water
  const mass = new Float64Array(g.n), held = new Float64Array(g.n), spot = footprint(s.litres), kg = s.litres * ASSUMPTIONS.density, dryCells = nz - dryFrom;
  for (let a = 0; a < spot.side; a++) for (let b = 0; b < spot.side; b++) {
    for (let k = dryFrom; k < nz; k++) held[index(g, spot.i + a, spot.j + b, k)] += kg * ASSUMPTIONS.held / spot.side ** 2 / dryCells;
    held[index(g, spot.i + a, spot.j + b, dryFrom - 1)] += kg * (1 - ASSUMPTIONS.held) / spot.side ** 2;
  }
  const limit = ASSUMPTIONS.threshold * g.dx * g.dy * g.dz * ASSUMPTIONS.bulk * 1000 / 1e6;   // kg of fuel in a cell at the threshold
  const state = { settings: s, grid: g, water, move, mass, held, kg, limit, wells, wallArea, footprint: spot, dryFrom, day: 0, ledger: { out: 0, pumped: 0, decayed: 0 }, history: [] };
  state.history.push(snapshot(state));
  return state;
}
// the fuel in each cell, caught and moving
export const fuel = state => state.mass.map((m, c) => m + state.held[c]);
// what is over the threshold now: the volume, whether it touches the seawall's row or the row just inside the wall; and
// the fuel gone to the lake so far (kg)
function snapshot(state) {
  const { grid: g, limit } = state, all = fuel(state), row = j => c => Math.floor(c / g.nx) % g.ny === j;
  return { day: state.day, volume: totals(g, all, limit).volume, shore: totals(g, all, limit, row(0)).cells > 0, wall: totals(g, all, limit, row(SITE.wall.j + 1)).cells > 0, lake: state.ledger.out };
}
// run on to a day (a multiple of 10), keeping a snapshot every 10 days; stepping pauses after each step of the transport,
// with true once the day has moved on (so a page can breathe between steps), advance goes straight through
export function* stepping(state, day) {
  while (state.day < day) { for (const _ of state.move.steps(state.mass, state.held, 10, state.ledger)) yield false; state.day += 10; state.history.push(snapshot(state)); yield true }
}
export function advance(state, day) { for (const _ of stepping(state, day)); return state }
export const run = settings => { const s = check(settings); return advance(start(s), s.days) };

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export const dateOf = day => { const d = new Date(Date.parse(SITE.start + 'T00:00:00Z') + day * 864e5); return String(d.getUTCDate()).padStart(2, '0') + MONTHS[d.getUTCMonth()] + d.getUTCFullYear() };
// the results at the state's day
export function results(state) {
  const { grid: g, limit, ledger, settings: s, history } = state, A = ASSUMPTIONS, R = A.rates, all = fuel(state);
  const over = totals(g, all, limit), strong = totals(g, all, limit * 10), tonnes = over.volume * A.bulk;
  const reached = history.find(h => h.shore), atWall = history.find(h => h.wall), lake = history.find(h => h.lake >= A.arrival * A.density), peak = history.reduce((a, h) => h.volume > a.volume ? h : a, history[0]);
  const inGround = all.reduce((a, m) => a + m, 0), trucks = Math.ceil(tonnes / A.payload - 1e-9);
  const dig = over.volume * R.dig + tonnes * R.haul + over.volume * R.backfill;
  const response = s.response === 'wall' ? state.wallArea * R.wall : s.response === 'wells' ? s.wells * (R.well + R.wellDay * state.day) : 0;
  return {
    day: state.day, volume: over.volume, tonnes, strong: strong.volume, trucks, dig, response, total: dig + response,
    shoreDay: reached ? reached.day : null, wallDay: atWall ? atWall.day : null, lakeDay: lake ? lake.day : null, peak,
    fuel: { spilled: state.kg, inGround, broken: ledger.decayed, recovered: ledger.pumped, lake: ledger.out },
    balance: inGround + ledger.decayed + ledger.pumped + ledger.out - state.kg,
  };
}
// a short timeline of what happened, in plain lines
export function timeline(state) {
  const r = results(state), s = state.settings, n = v => Math.round(v).toLocaleString('en-CA'), lines = [[0, n(s.litres) + ' L of diesel spilled at the fuel tank']];
  if (r.peak.day > 0 && r.peak.volume > r.volume) lines.push([r.peak.day, 'Most soil over the threshold: ' + n(r.peak.volume) + ' m³']);
  if (s.response === 'wall' && r.wallDay !== null) lines.push([r.wallDay, 'Soil over the threshold reaches the wall']);
  if (r.lakeDay !== null) lines.push([r.lakeDay, 'First fuel reaches the lake']);
  if (r.shoreDay !== null) lines.push([r.shoreDay, 'Soil over the threshold at the seawall']);
  lines.push([r.day, (r.shoreDay === null ? 'Soil at the seawall under the threshold. ' : '') + n(r.volume) + ' m³ to dig']);
  return lines.sort((a, b) => a[0] - b[0]).map(([day, text]) => ({ day, date: dateOf(day), text }));
}
