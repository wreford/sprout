// GIS, light (ACE whitepaper §10): one geographic anchor (a point and a turn), local millimetres everywhere else. From
// the anchor come the map under the model (OpenStreetMap tiles, drawn to one picture) and the sun (its height and
// bearing for a date and a solar time at that latitude). Flat local frame: right for a site a few kilometres across.

// the sun for a day of the year and a solar time (hours, 12 = noon) at a latitude: degrees up, and bearing from north
// (clockwise). The plain textbook formulas: declination from the day, hour angle from the time.
export function sunAt(latitude, dayOfYear, solarHour) {
  const r = Math.PI / 180, dec = 23.44 * Math.sin(2 * Math.PI * (284 + dayOfYear) / 365) * r, lat = latitude * r, H = 15 * (solarHour - 12) * r;
  const up = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H));
  const bearing = (Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) / r + 180 + 360) % 360;
  return { up: up / r, bearing };
}
// the sun as the viewport's light takes it: degrees round from +Z towards +X, and degrees up. Plan north is -Z; the
// anchor's turn is the bearing plan north points to
export function sunLight(anchor, s) { return { around: (180 - (s.bearing - anchor.turn) + 720) % 360, height: Math.max(2, s.up) }; }
export const compass = b => ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(((b % 360) + 360) % 360 / 45) % 8];
export const dayOfYear = d => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);

// the map under the model: OpenStreetMap tiles around the anchor, at a zoom that shows `metres` across, drawn into one
// square canvas of `px` pixels whose centre is the anchor. Resolves with { canvas, metres, zoom, missing } (tiles that
// could not be fetched are left blank and counted, so the caller can say so).
export async function mapAround(anchor, metres, px = 1024) {
  const lat = anchor.latitude, lon = anchor.longitude, mpp = metres / px;
  const zoom = Math.max(1, Math.min(19, Math.floor(Math.log2(156543.03392 * Math.cos(lat * Math.PI / 180) / mpp))));
  const scale = 156543.03392 * Math.cos(lat * Math.PI / 180) / 2 ** zoom, drawn = metres / scale;   // tile pixels across
  const n = 2 ** zoom, tx = (lon + 180) / 360 * n, ty = (1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * n;
  const cx = tx * 256, cy = ty * 256, x0 = cx - drawn / 2, y0 = cy - drawn / 2;
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = px; const g = canvas.getContext("2d");
  g.fillStyle = "#e8e4d8"; g.fillRect(0, 0, px, px);
  const k = px / drawn, jobs = []; let missing = 0, total = 0;
  for (let ty2 = Math.floor(y0 / 256); ty2 <= Math.floor((y0 + drawn) / 256); ty2++) for (let tx2 = Math.floor(x0 / 256); tx2 <= Math.floor((x0 + drawn) / 256); tx2++) {
    if (ty2 < 0 || ty2 >= n) continue; const wx = ((tx2 % n) + n) % n; total++;
    jobs.push(new Promise(ok => {
      const img = new Image(); img.crossOrigin = "anonymous";
      const done = () => ok(); const t = setTimeout(() => { missing++; img.src = ""; done(); }, 8000);
      img.onload = () => { clearTimeout(t); g.drawImage(img, (tx2 * 256 - x0) * k, (ty2 * 256 - y0) * k, 256 * k + 0.5, 256 * k + 0.5); done(); };
      img.onerror = () => { clearTimeout(t); missing++; done(); };
      img.src = `https://tile.openstreetmap.org/${zoom}/${wx}/${ty2}.png`;
    }));
  }
  await Promise.all(jobs);
  return { canvas, metres, zoom, missing, total };
}

// ---- the local frame and the Earth. A point in the model (x, z in millimetres: +X plan east, -Z plan north) and its
// latitude and longitude, through the anchor: plan north points to the bearing `turn`. Flat about the anchor, but on
// the WGS 84 ellipsoid's own radii there (a degree north is shorter at the equator than at the pole, and a degree east
// shrinks with the latitude): good to centimetres across a site of a few kilometres. One sphere for both would be off
// by a tenth of a percent, a metre in a kilometre.
const R = 6378137, RAD = Math.PI / 180, E2 = 0.00669437999014;
const radii = lat => { const s = Math.sin(lat * RAD), w = Math.sqrt(1 - E2 * s * s); return { north: R * (1 - E2) / (w * w * w), east: R / w * Math.cos(lat * RAD) }; };
export function geoOf(anchor, x, z) {
  const t = (anchor.turn || 0) * RAD, e = x / 1000, n = -z / 1000, r = radii(anchor.latitude);
  const east = e * Math.cos(t) + n * Math.sin(t), north = n * Math.cos(t) - e * Math.sin(t);
  return [anchor.latitude + north / r.north / RAD, anchor.longitude + east / r.east / RAD];
}
export function localOf(anchor, lat, lon) {
  const t = (anchor.turn || 0) * RAD, r = radii(anchor.latitude), north = (lat - anchor.latitude) * RAD * r.north, east = (lon - anchor.longitude) * RAD * r.east;
  const e = east * Math.cos(t) - north * Math.sin(t), n = east * Math.sin(t) + north * Math.cos(t);
  return [e * 1000, -n * 1000];
}
// metres between two places on the Earth (haversine, on the Earth's mean radius: within half a percent anywhere)
export function metresBetween(a, b) {
  const dl = (b[0] - a[0]) * RAD, dn = (b[1] - a[1]) * RAD, h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(dn / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}
// degrees, minutes and seconds, the way a survey writes them
export function dms(deg, pos = "N", neg = "S") {
  // counted in hundredths of a second first, so 59.999″ comes out as the next minute, never as 60.00″
  const h = Math.round(Math.abs(deg) * 360000), d = Math.floor(h / 360000), m = Math.floor(h % 360000 / 6000), s = h % 6000 / 100;
  return `${d}° ${m}′ ${s.toFixed(2)}″ ${deg < 0 ? neg : pos}`;
}
// Universal Transverse Mercator on WGS 84 (the Krüger series, as surveyors use it): zone, hemisphere, easting and
// northing in metres, and the EPSG code (326zz north, 327zz south). inZone keeps a point on a given zone's grid.
export function utmOf(lat, lon, inZone = null) {
  const zone = inZone || utmZone(lat, lon), lon0 = (zone - 1) * 6 - 180 + 3, a = 6378137, f = 1 / 298.257223563, k0 = 0.9996;
  const e2 = f * (2 - f), ep2 = e2 / (1 - e2), p = lat * RAD, N = a / Math.sqrt(1 - e2 * Math.sin(p) ** 2), T = Math.tan(p) ** 2, C = ep2 * Math.cos(p) ** 2, A = Math.cos(p) * (lon - lon0) * RAD;
  const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * p - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * p) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * p) - (35 * e2 ** 3 / 3072) * Math.sin(6 * p));
  const easting = k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T ** 2 + 72 * C - 58 * ep2) * A ** 5 / 120) + 500000;
  let northing = k0 * (M + N * Math.tan(p) * (A ** 2 / 2 + (5 - T + 9 * C + 4 * C ** 2) * A ** 4 / 24 + (61 - 58 * T + T ** 2 + 600 * C - 330 * ep2) * A ** 6 / 720));
  if (lat < 0) northing += 10000000;
  return { zone, north: lat >= 0, easting, northing, epsg: (lat >= 0 ? 32600 : 32700) + zone };
}
// the UTM zone: six degrees of longitude each, with the grid's own exceptions (south-west Norway is all 32V, and
// Svalbard has only 31X, 33X, 35X and 37X), and 180° east in zone 60, not a 61st
export function utmZone(lat, lon) {
  const z = lon >= 180 ? 60 : Math.floor((((lon + 180) % 360 + 360) % 360) / 6) + 1;
  if (lat >= 56 && lat < 64 && lon >= 3 && lon < 12) return 32;
  if (lat >= 72 && lat < 84 && lon >= 0 && lon < 42) return lon < 9 ? 31 : lon < 21 ? 33 : lon < 33 ? 35 : 37;
  return z;
}
// the model on the survey grid: the UTM easting and northing of its origin, which way its +X runs on the grid, and the
// grid's convergence (how far grid north is turned from true north there, east positive) and scale factor. Grid north
// is true north only on a zone's central meridian: a degree and more off it, a model set out by true north alone would
// sit a metre askew 50 m away. Worked out from the anchor and a point a kilometre along +X, so the signs take care of
// themselves.
export function gridOf(anchor) {
  const u = utmOf(anchor.latitude, anchor.longitude), [la, lo] = geoOf(anchor, 1e6, 0), v = utmOf(la, lo, u.zone);
  const de = v.easting - u.easting, dn = v.northing - u.northing, len = Math.hypot(de, dn);
  const [nla, nlo] = geoOf({ ...anchor, turn: 0 }, 0, -1e6), w = utmOf(nla, nlo, u.zone);
  return { ...u, xAxis: [de / len, dn / len], convergence: Math.atan2(u.easting - w.easting, w.northing - u.northing) / RAD, scale: len / 1000 };
}
// the day at a latitude: sunrise and sunset in solar hours, the hours of daylight, and the sun's height at noon
export function daylight(latitude, doy) {
  const dec = 23.44 * Math.sin(2 * Math.PI * (284 + doy) / 365) * RAD, lat = latitude * RAD, c = (Math.sin(-0.833 * RAD) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
  const noon = 90 - Math.abs(latitude - dec / RAD);
  if (c <= -1) return { rise: 0, set: 24, hours: 24, noon, always: "day" };
  if (c >= 1) return { rise: 12, set: 12, hours: 0, noon, always: "night" };
  const h = Math.acos(c) / RAD / 15; return { rise: 12 - h, set: 12 + h, hours: 2 * h, noon };
}
// hours as h:mm, rounded to the minute first (5.999 hours is 6:00, not 5:00)
export const hoursText = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
// the sun's path across one day, every quarter hour it is up: [{ hour, up, bearing }]
export function sunPath(latitude, doy) { const out = []; for (let h = 0; h <= 24; h += 0.25) { const s = sunAt(latitude, doy, h); if (s.up > 0) out.push({ hour: h, ...s }); } return out; }
// a shadow's length on level ground, for a height and the sun's height in degrees (null with the sun down)
export const shadowOf = (height, up) => up > 0.5 ? height / Math.tan(up * RAD) : null;

// ---- the lot: corners as [lat, lon], to the local plan (millimetres), its area, and how near each footprint comes
export const lotLocal = (anchor, corners) => corners.map(([la, lo]) => localOf(anchor, la, lo));
export function polygonArea(pts) { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a) / 2; }
export function inside(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; }
function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
// how far inside the lot a footprint keeps (negative: it reaches outside). Its corners, and also the lot's own corners:
// on a lot with a corner that cuts in (an L or a notch), a footprint can have all four corners inside and still cross
// the edge, and then the lot's corner is inside the footprint.
export function clearance(rect, poly) {
  const cs = [[rect[0], rect[1]], [rect[2], rect[1]], [rect[2], rect[3]], [rect[0], rect[3]]];
  let gap = Math.min(...cs.map(c => { const d = Math.min(...poly.map((p, i) => segDist(c, p, poly[(i + 1) % poly.length]))); return inside(c, poly) ? d : -d; }));
  for (const [x, y] of poly) if (x > rect[0] && x < rect[2] && y > rect[1] && y < rect[3]) gap = Math.min(gap, -Math.min(x - rect[0], rect[2] - x, y - rect[1], rect[3] - y));
  return gap;
}
// the area the footprints cover together: their union, exactly (strip by strip between the footprints' own x edges,
// the y spans in each strip merged), so two that overlap count once and a small one isn't rounded up to a grid
export function coveredArea(rects) {
  rects = rects.filter(r => r[2] > r[0] && r[3] > r[1]); if (!rects.length) return 0;
  const xs = [...new Set(rects.flatMap(r => [r[0], r[2]]))].sort((a, b) => a - b), byX = rects.slice().sort((a, b) => a[0] - b[0]);
  let area = 0;
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = xs[i], b = xs[i + 1], spans = [];
    for (const r of byX) { if (r[0] > a) break; if (r[2] >= b) spans.push([r[1], r[3]]); }
    if (!spans.length) continue; spans.sort((p, q) => p[0] - q[0]);
    let len = 0, [lo, hi] = spans[0];
    for (const [p, q] of spans) { if (p > hi) { len += hi - lo; lo = p; hi = q; } else if (q > hi) hi = q; }
    area += (len + hi - lo) * (b - a);
  }
  return area;
}
// the line a setback keeps to: the lot's edges each moved in by `d`, met where they cross (null when the lot is too
// small for it). Right for a lot whose corners don't cut in sharply, which is nearly every lot.
export function insetPolygon(poly, d) {
  if (poly.length < 3) return null; const sign = signedArea(poly) > 0 ? 1 : -1, n = poly.length, lines = [];
  for (let i = 0; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!L) continue; const nx = -(q[1] - p[1]) / L * sign, ny = (q[0] - p[0]) / L * sign; lines.push([[p[0] + nx * d, p[1] + ny * d], [q[0] - p[0], q[1] - p[1]]]); }
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const [p, r] = lines[(i + lines.length - 1) % lines.length], [q, s] = lines[i], c = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(c) < 1e-9) { out.push(q); continue; }
    const t = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / c; out.push([p[0] + t * r[0], p[1] + t * r[1]]);
  }
  return signedArea(out) * signedArea(poly) > 0 && out.every(pt => inside(pt, poly)) ? out : null;
}
export function signedArea(pts) { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }

// ---- out to GIS: each component's footprint as a polygon in longitude and latitude, with its properties. Rings run
// anticlockwise, closed, as RFC 7946 asks of GeoJSON and Google Earth of KML (the other way round, some tools read a
// hole, and an extruded block shows its insides)
const ccw = ring => signedArea(ring) < 0 ? ring.slice().reverse() : ring;
const footRing = (anchor, r) => { const cs = ccw([[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]].map(([x, z]) => { const [la, lo] = geoOf(anchor, x, z); return [+lo.toFixed(8), +la.toFixed(8)]; })); return [...cs, cs[0]]; };
const lotRing = corners => { const cs = ccw(corners.map(([la, lo]) => [+lo.toFixed(8), +la.toFixed(8)])); return [...cs, cs[0]]; };
const filled = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v != null));
export function toGeoJSON(anchor, items, boundary) {
  const features = items.map(it => ({ type: "Feature", properties: { name: it.name, ...filled(it.props || {}), base_mm: Math.round(it.base), height_mm: Math.round(it.height) }, geometry: { type: "Polygon", coordinates: [footRing(anchor, it.rect)] } }));
  if (boundary) features.unshift({ type: "Feature", properties: { name: boundary.name, role: "lot", setback_mm: boundary.setback }, geometry: { type: "Polygon", coordinates: [lotRing(boundary.corners)] } });
  features.unshift({ type: "Feature", properties: { name: anchor.name || "anchor", role: "anchor", turn: anchor.turn || 0 }, geometry: { type: "Point", coordinates: [anchor.longitude, anchor.latitude] } });
  return JSON.stringify({ type: "FeatureCollection", features }, null, 1);
}
// and as KML, for Google Earth: each footprint a block from the ground to its top, with what it is beside it, and the
// lot drawn on the ground
export function toKML(anchor, items, title = "model", boundary = null) {
  const x = s => String(s).replace(/[<&>"]/g, c => ({ "<": "&lt;", "&": "&amp;", ">": "&gt;", '"': "&quot;" }[c]));
  const data = o => { const e = Object.entries(filled(o)); return e.length ? `<ExtendedData>${e.map(([k, v]) => `<Data name="${x(k)}"><value>${x(v)}</value></Data>`).join("")}</ExtendedData>` : ""; };
  const pm = items.map(it => { const top = ((it.base + it.height) / 1000).toFixed(2);
    return `<Placemark><name>${x(it.name)}</name><styleUrl>#part</styleUrl>${data({ ...(it.props || {}), base_m: (it.base / 1000).toFixed(2), top_m: top })}<Polygon><extrude>1</extrude><altitudeMode>relativeToGround</altitudeMode><outerBoundaryIs><LinearRing><coordinates>${footRing(anchor, it.rect).map(([lo, la]) => `${lo},${la},${top}`).join(" ")}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>`; });
  if (boundary) pm.unshift(`<Placemark><name>${x(boundary.name || "lot")}</name><styleUrl>#lot</styleUrl>${data({ role: "lot", setback_mm: boundary.setback })}<Polygon><tessellate>1</tessellate><altitudeMode>clampToGround</altitudeMode><outerBoundaryIs><LinearRing><coordinates>${lotRing(boundary.corners).map(([lo, la]) => `${lo},${la},0`).join(" ")}</coordinates></LinearRing></outerBoundaryIs></Polygon></Placemark>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${x(title)}</name><Style id="part"><PolyStyle><color>b3e07d25</color></PolyStyle><LineStyle><color>ff333333</color></LineStyle></Style><Style id="lot"><PolyStyle><fill>0</fill></PolyStyle><LineStyle><color>ff178a00</color><width>2</width></LineStyle></Style>\n${pm.join("\n")}\n</Document></kml>\n`;
}
// a model point as true east and north of the anchor, in metres (for plans drawn north up)
export function trueEN(anchor, x, z) { const t = (anchor.turn || 0) * RAD, e = x / 1000, n = -z / 1000; return [e * Math.cos(t) + n * Math.sin(t), n * Math.cos(t) - e * Math.sin(t)]; }
export const enLocal = (anchor, east, north) => { const t = (anchor.turn || 0) * RAD, e = east * Math.cos(t) - north * Math.sin(t), n = east * Math.sin(t) + north * Math.cos(t); return [e * 1000, -n * 1000]; };
