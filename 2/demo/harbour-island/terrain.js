// Harbour Island's ground (decision 146), as three surfaces in site metres from the model's anchor (x east, y north,
// z up from the lake's datum; heights in decimetres; engine/terrain.js reads them): the lakebed as surveyed before the
// work, a 40 m grid over the whole site; the finished grade the fill is built to, a 20 m grid over the island and the
// airfield; and the ferry channel's dredged bottom east of the piers. Made up, like the rest of the demonstration,
// but shaped as a reclaimed island off this waterfront would be: shallow at the shore, a shoal where the island sits,
// deeper to the south, the fill crowned for drainage, the channel dredged to take the ferries at low water.
const SEED = [0.37, 1.91, 4.22, 2.75, 5.48, 3.06];   // the lakebed's small rises and hollows: fixed, so every seed is the same
const ripple = (x, y) => 0.35 * Math.sin(x / 173 + SEED[0]) * Math.cos(y / 211 + SEED[1]) + 0.25 * Math.sin((x + y) / 97 + SEED[2]) + 0.15 * Math.cos((x - 2 * y) / 61 + SEED[3]) + 0.1 * Math.sin(x / 37 + SEED[4]) * Math.sin(y / 41 + SEED[5]);
// the lakebed: about 1.5 m deep at the shore (y 1700), falling to about 11 m offshore; a shoal under the island rises to about 6.5 m
export const lakebed = (x, y) => -1.5 - 9.5 * (1 - Math.exp(-Math.max(0, 1700 - y) / 520)) + 4.3 * Math.exp(-((x / 640) ** 2 + ((y - 20) / 380) ** 2)) + ripple(x, y);
// how far inside a set of boxes a point is (0 at the edge, negative outside)
const inside = (boxes, x, y) => Math.max(...boxes.map(([x0, x1, y0, y1]) => Math.min(x - x0, x1 - x, y - y0, y1 - y)));
const ISLAND = [[-450, 450, -230, 230], [-420, 420, -270, 270], [-360, 360, -300, 300]], AIRFIELD = [[-700, 600, 310, 420]];
// the finished grade: the island 3.0 m above the datum at its seawall, rising 0.4 % to a 3.6 m crown; the airfield 2.0 m, crowned to 2.3 m
export const grade = (x, y) => { const i = inside(ISLAND, x, y), a = inside(AIRFIELD, x, y);
  return i >= 0 ? 3 + Math.min(0.6, i * 0.004) : a >= 0 ? 2 + Math.min(0.3, a * 0.006) : null };
// the ferry channel: dredged to 11.5 m below the datum, 100 m wide, from the piers east to open water
export const channel = (x, y) => x >= 650 && x <= 1600 && y >= 0 && y <= 100 ? -11.5 : null;

const grid = (id, name, kind, date, [x0, x1, y0, y1], step, f) => { const nx = Math.round((x1 - x0) / step) + 1, ny = Math.round((y1 - y0) / step) + 1, z = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const h = f(x0 + i * step, y0 + j * step); z.push(h == null ? null : Math.round(h * 10)) }
  return { id, model: "harbour-island", project: "harbour-island", name, kind, date, origin: [x0, y0], step, nx, ny, unit: "dm", z } };
export const SURFACES = [
  grid("hi-lakebed", "Lakebed, as surveyed", "existing", "2023-09-14", [-1600, 1600, -700, 1900], 40, lakebed),
  grid("hi-grade", "Finished grade", "design", "2024-02-02", [-720, 620, -320, 440], 20, grade),
  grid("hi-channel", "Ferry channel, dredged", "design", "2024-02-02", [640, 1600, -20, 120], 20, channel),
];
