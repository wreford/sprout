// The soil plume simulator and its voxel base (decision 152): node --test 2/lab/plume.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import { grid, index, place, neighbour, setLayers, flow, transport, totals } from './voxel.js';
import { SITE, ASSUMPTIONS, check, start, advance, run, results, timeline, fuel, dateOf } from './plume-model.js';

const runs = new Map(), cached = settings => { const key = JSON.stringify(settings); if (!runs.has(key)) runs.set(key, run(settings)); return runs.get(key) };
const long = extra => cached({ litres: 20000, days: 730, fill: 'coarse', response: 'none', wells: 3, ...extra });

test('the grid: indexes, neighbours, layers by depth and totals over a threshold', () => {
  const g = grid({ nx: 4, ny: 3, nz: 5, size: [2, 2, 1], origin: [0, 0, -5] });
  for (let c = 0; c < g.n; c++) assert.equal(index(g, ...place(g, c)), c);
  assert.equal(neighbour(g, index(g, 3, 1, 2), 0), -1); assert.equal(neighbour(g, index(g, 0, 1, 2), 0), index(g, 1, 1, 2));
  assert.equal(neighbour(g, index(g, 1, 1, 0), 5), -1); assert.equal(neighbour(g, index(g, 1, 1, 0), 4), index(g, 1, 1, 1));
  setLayers(g, [{ name: 'top', bottom: -2 }, { name: 'slope', bottom: (x) => -3 - x / 8 }, { name: 'rock', bottom: -Infinity }]);
  assert.deepEqual([0, 1, 2, 3, 4].map(k => g.layer[index(g, 0, 0, k)]), [2, 2, 1, 0, 0]);   // centres -4.5 to -0.5
  assert.equal(g.layer[index(g, 3, 0, 1)], 1);                                                // x 7: bottom -3.875
  const values = new Float64Array(g.n); values[0] = 5; values[7] = 1; values[9] = 9;
  assert.deepEqual(totals(g, values, 2), { cells: 2, volume: 8, held: 14 });
});

test('a tracer in a straight channel: mass kept, never negative, carried at the water speed over the retardation', () => {
  const nx = 60, g = grid({ nx, ny: 1, nz: 1, size: [1, 1, 1] }), fixed = new Float64Array(nx).fill(NaN);
  fixed[0] = 1; fixed[nx - 1] = 0;
  const water = flow(g, { conductivity: new Float64Array(nx).fill(10), fixed, pump: new Float64Array(nx) });
  const q = 10 / (nx - 1);                                                                   // Darcy: K x gradient x area
  for (let i = 0; i < nx - 1; i++) assert.ok(Math.abs(water.qx[i] - q) < 1e-6, 'flow ' + water.qx[i]);
  for (const retardation of [1, 2]) {
    const move = transport(g, water, { porosity: new Float64Array(nx).fill(.3), retardation, along: .5 }), mass = new Float64Array(nx);
    mass[5] = 100; const ledger = move.carry(mass, null, 20);
    const total = mass.reduce((a, m) => a + m, 0), centre = mass.reduce((a, m, i) => a + m * i, 0) / total, expected = 5 + q / .3 / retardation * 20;
    assert.ok(Math.abs(total + ledger.out - 100) < 1e-9, 'mass ' + total); assert.ok(mass.every(m => m >= 0));
    assert.ok(Math.abs(centre - expected) < .01 * expected, 'centre ' + centre + ' expected ' + expected);
    assert.ok(move.dt <= .9 * move.limit + 1e-12 && Math.abs(10 / move.dt - Math.round(10 / move.dt)) < 1e-9);
  }
});

test('mass balance: spilled = in the ground + broken down + recovered + to the lake, for every fill and response', () => {
  for (const fill of ['coarse', 'fine']) for (const response of ['none', 'wall', 'wells']) {
    const state = long({ fill, response }), r = results(state);
    assert.ok(Math.abs(r.balance) < 1e-6 * r.fuel.spilled, fill + ' ' + response + ' off by ' + r.balance + ' kg');
    assert.ok(Math.abs(r.fuel.spilled - 20000 * ASSUMPTIONS.density) < 1e-9);
    for (const part of ['inGround', 'broken', 'recovered', 'lake']) assert.ok(r.fuel[part] >= 0 && Number.isFinite(r.fuel[part]), part);
    if (response !== 'wells') assert.equal(r.fuel.recovered, 0);
  }
});

test('stable: steps within the limit, no cell below zero or past the spill, nothing fed in by the wall', () => {
  for (const response of ['none', 'wall', 'wells']) {
    const state = start({ litres: 30000, days: 730, response, wells: 6 });
    assert.ok(state.move.dt <= .9 * state.move.limit, response + ' step ' + state.move.dt + ' limit ' + state.move.limit);
    for (let day = 10; day <= 730; day += 10) {
      advance(state, day);
      for (let c = 0; c < state.grid.n; c++) assert.ok(state.mass[c] >= 0 && state.held[c] >= 0 && Number.isFinite(state.mass[c]), response + ' day ' + day);
      assert.ok(fuel(state).reduce((a, m) => a + m, 0) <= state.kg + 1e-9);
    }
    if (response === 'wall') { const wall = state.grid.layers.length - 1; for (let c = 0; c < state.grid.n; c++) if (state.grid.layer[c] === wall) assert.equal(state.mass[c], 0) }
  }
});

test('the first fuel in the lake: a day whenever the lake holds the half litre the page shows as 1 L, and on the timeline', () => {
  for (const extra of [{}, { response: 'wall' }, { response: 'wells' }, { response: 'wells', wells: 6 }, { litres: 1000 }, { fill: 'fine' }]) {
    const state = long(extra), r = results(state), litres = r.fuel.lake / ASSUMPTIONS.density, name = JSON.stringify(extra);
    assert.equal(r.lakeDay !== null, litres >= ASSUMPTIONS.arrival, name + ' ' + litres + ' L, day ' + r.lakeDay);
    if (r.lakeDay === null) continue;
    assert.ok(r.lakeDay <= r.day && state.history.find(h => h.day === r.lakeDay).lake >= ASSUMPTIONS.arrival * ASSUMPTIONS.density, name);
    assert.ok(timeline(state).some(l => l.day === r.lakeDay && l.text === 'First fuel reaches the lake'), name);
    if (r.shoreDay === null) assert.match(timeline(state).at(-1).text, /^Soil at the seawall under the threshold/, name);
  }
});

test('the wall and the wells hold the plume back; more wells recover more', () => {
  const none = results(long({})), wall = results(long({ response: 'wall' })), wells = results(long({ response: 'wells' })), six = results(long({ response: 'wells', wells: 6 }));
  assert.equal(none.shoreDay, 350); assert.equal(wall.shoreDay, null); assert.equal(wells.shoreDay, null);   // soil over the threshold at the seawall
  assert.ok(none.lakeDay < none.shoreDay, 'fuel under the threshold reaches the lake first');
  for (const held of [wall, wells, six]) assert.ok(held.lakeDay > none.lakeDay, 'later to the lake: ' + held.lakeDay);
  assert.ok(six.lakeDay > wells.lakeDay && six.fuel.lake < wells.fuel.lake);
  assert.ok(wall.wallDay > 0 && wall.wallDay <= 730);
  assert.ok(wall.fuel.lake < .75 * none.fuel.lake, 'wall lake ' + wall.fuel.lake); assert.ok(wells.fuel.lake < .2 * none.fuel.lake, 'wells lake ' + wells.fuel.lake);
  assert.ok(wells.peak.volume < .6 * none.peak.volume); assert.ok(six.fuel.recovered > wells.fuel.recovered);
  assert.ok(results(long({ fill: 'fine' })).shoreDay === null, 'fine fill slows it');
  assert.ok(results(long({ litres: 30000 })).shoreDay < none.shoreDay, 'a bigger spill gets there sooner');
});

test('deterministic: the same settings give the same cells, however the run is split', () => {
  const a = run({ days: 360, response: 'wells', wells: 4 }), b = run({ days: 360, response: 'wells', wells: 4 }), c = start({ days: 360, response: 'wells', wells: 4 });
  for (const day of [10, 120, 130, 250, 360]) advance(c, day);
  assert.deepEqual(a.mass, b.mass); assert.deepEqual(a.mass, c.mass); assert.deepEqual(a.held, c.held);
  assert.deepEqual(a.ledger, c.ledger); assert.deepEqual(results(a), results(c));
});

test('results: tonnes, loads and costs from the stated rates, dates as DDMMMYYYY', () => {
  const state = long({ response: 'wells' }), r = results(state), A = ASSUMPTIONS, R = A.rates;
  assert.equal(r.tonnes, r.volume * A.bulk); assert.equal(r.trucks, Math.ceil(r.tonnes / A.payload - 1e-9));
  assert.ok(Math.abs(r.dig - r.volume * (R.dig + R.backfill) - r.tonnes * R.haul) < 1e-6);
  assert.equal(r.response, 3 * (R.well + R.wellDay * 730)); assert.equal(r.total, r.dig + r.response);
  assert.equal(r.volume % (SITE.size[0] * SITE.size[1] * SITE.size[2]), 0);
  assert.equal(results(long({ response: 'wall' })).response, 845 * R.wall);
  assert.equal(dateOf(0), '19APR2027'); assert.equal(dateOf(360), '13APR2028');
  const lines = timeline(state); assert.equal(lines[0].date, '19APR2027'); assert.equal(lines.at(-1).day, 730);
  assert.ok(lines.every(l => /^\d\d[A-Z]{3}\d{4}$/.test(l.date)));
  const year = run({}), most = results(year);                                 // 360 days: the most is the last, no peak line
  assert.equal(most.peak.volume, most.volume); assert.ok(!timeline(year).some(l => l.text.startsWith('Most soil')));
});

test('bad settings are refused', () => {
  for (const bad of [{ litres: 0 }, { litres: 40000 }, { days: 365 }, { days: 740 }, { fill: 'gravel' }, { response: 'pray' }, { wells: 0 }, { wells: 2.5 }])
    assert.throws(() => check(bad), /must be/);
  assert.deepEqual(check({}), { litres: 20000, days: 360, fill: 'coarse', response: 'none', wells: 3 });
});
