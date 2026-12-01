// Bringing other files in. An SVG or a DXF drawing becomes a shape written into the model as Sprout (outlines as poly
// and circle, so they can be edited like anything else); an STL or OBJ mesh becomes a reference part the model names.

// ---- outlines: [{ points: [[x, y], ...] }] or { circle: radius, at: [x, y] }, in the file's own units, y up
const close = (a, b, t) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= t;
// fewer points, same outline: drop any point that lies within a tolerance of the line through its neighbours
function thin(points, tolerance) {
  if (points.length < 4) return points;
  const keep = new Array(points.length).fill(false); keep[0] = keep[points.length - 1] = true;
  // an outline that ends where it starts has no line from end to end to measure from: split it at its farthest point
  const last = points.length - 1;
  if (Math.hypot(points[0][0] - points[last][0], points[0][1] - points[last][1]) <= tolerance) {
    let far = 0, most = -1; for (let k = 1; k < last; k++) { const d = Math.hypot(points[k][0] - points[0][0], points[k][1] - points[0][1]); if (d > most) { most = d; far = k; } }
    if (far) return [...thin(points.slice(0, far + 1), tolerance), ...thin(points.slice(far), tolerance).slice(1)];
  }
  const walk = (i, j) => {
    let worst = 0, at = -1; const [ax, ay] = points[i], [bx, by] = points[j], len = Math.hypot(bx - ax, by - ay) || 1;
    for (let k = i + 1; k < j; k++) { const d = Math.abs((points[k][0] - ax) * (by - ay) - (points[k][1] - ay) * (bx - ax)) / len; if (d > worst) { worst = d; at = k; } }
    if (worst > tolerance) { keep[at] = true; walk(i, at); walk(at, j); }
  };
  walk(0, points.length - 1);
  return points.filter((_, i) => keep[i]);
}

// an SVG's outlines. Straight edges keep their exact corners; curves are walked in short steps; a circle stays a
// circle. The browser places everything (it knows each shape's transform), and a path with several pieces gives several
// outlines.
export function svgOutlines(text) {
  const doc = new DOMParser().parseFromString(text, "image/svg+xml"), svg = doc.documentElement;
  if (!svg || svg.nodeName.toLowerCase() !== "svg") throw new Error("that is not an SVG file");
  const host = document.createElement("div"); host.style.cssText = "position:absolute;left:-99999px;top:0;width:0;height:0;overflow:hidden";
  // only shapes go into the page to be measured: no scripts, pictures, links, embedded HTML or event handlers
  for (const el of [...svg.querySelectorAll("script,image,use,a,foreignObject,iframe,animate,set,animateTransform,animateMotion,style,feImage")]) el.remove();
  for (const el of [svg, ...svg.querySelectorAll("*")]) for (const at of [...el.attributes]) if (/^on/i.test(at.name) || /^(href|xlink:href)$/i.test(at.name)) el.removeAttribute(at.name);
  host.appendChild(document.importNode(svg, true)); document.body.appendChild(host);
  const out = [], STEPS = 16, num = el => name => parseFloat(el.getAttribute(name)) || 0;
  // an arc of an SVG path, as points: a throwaway path does the geometry
  const arc = (from, rest) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", `M${from[0]} ${from[1]} A${rest.join(" ")}`); const L = p.getTotalLength(), n = Math.max(4, Math.min(48, Math.ceil(L / 2))), pts = []; for (let i = 1; i < n; i++) { const q = p.getPointAtLength(L * i / n); pts.push([q.x, q.y]); } pts.push([rest[5], rest[6]]); return pts; };
  const bezier = (p0, p1, p2, p3) => { const pts = []; for (let i = 1; i <= STEPS; i++) { const t = i / STEPS, u = 1 - t; pts.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return pts; };
  // a path's d, as runs of points, one for each piece that starts with a move
  const pathRuns = d => {
    const runs = []; let run = null, c = [0, 0], start = [0, 0], ctrl = null, lastKind = "";
    for (const [, cmd, body] of d.matchAll(/([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)/g)) {
      const v = (body.match(/-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(Number), rel = cmd === cmd.toLowerCase(), K = cmd.toUpperCase(), at = (x, y) => rel ? [c[0] + x, c[1] + y] : [x, y];
      const take = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }[K];
      if (K === "Z") { if (run) { run.closed = true; c = start.slice(); } ctrl = null; lastKind = K; continue; }
      for (let i = 0; i + take <= v.length; i += take) {
        const a = v.slice(i, i + take), kind = K === "M" && i > 0 ? "L" : K;
        if (kind === "M") { c = at(a[0], a[1]); start = c.slice(); run = { points: [c.slice()], closed: false }; runs.push(run); }
        else if (!run) continue;
        else if (kind === "L") { c = at(a[0], a[1]); run.points.push(c.slice()); }
        else if (kind === "H") { c = [rel ? c[0] + a[0] : a[0], c[1]]; run.points.push(c.slice()); }
        else if (kind === "V") { c = [c[0], rel ? c[1] + a[0] : a[0]]; run.points.push(c.slice()); }
        else if (kind === "C" || kind === "S") {
          const p1 = kind === "C" ? at(a[0], a[1]) : ctrl && /[CS]/.test(lastKind) ? [2 * c[0] - ctrl[0], 2 * c[1] - ctrl[1]] : c.slice(), o = kind === "C" ? 2 : 0, p2 = at(a[o], a[o + 1]), p3 = at(a[o + 2], a[o + 3]);
          run.points.push(...bezier(c, p1, p2, p3)); ctrl = p2; c = p3;
        } else if (kind === "Q" || kind === "T") {
          const q = kind === "Q" ? at(a[0], a[1]) : ctrl && /[QT]/.test(lastKind) ? [2 * c[0] - ctrl[0], 2 * c[1] - ctrl[1]] : c.slice(), o = kind === "Q" ? 2 : 0, p3 = at(a[o], a[o + 1]);
          run.points.push(...bezier(c, [c[0] + 2 / 3 * (q[0] - c[0]), c[1] + 2 / 3 * (q[1] - c[1])], [p3[0] + 2 / 3 * (q[0] - p3[0]), p3[1] + 2 / 3 * (q[1] - p3[1])], p3)); ctrl = q; c = p3;
        } else if (kind === "A") { const end = at(a[5], a[6]); run.points.push(...arc(c, [a[0], a[1], a[2], a[3], a[4], end[0], end[1]])); c = end; }
        lastKind = kind;
      }
      if (!/[CSQT]/.test(K)) ctrl = null;
    }
    return runs;
  };
  try {
    for (const el of host.firstChild.querySelectorAll("path,rect,circle,ellipse,polygon,polyline,line")) {
      if (el.closest("defs,clipPath,mask,symbol,pattern,marker")) continue;
      const m = el.getCTM ? el.getCTM() : null, place = ([x, y]) => m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y], n = num(el), tag = el.tagName.toLowerCase();
      const sx = m ? Math.hypot(m.a, m.b) : 1, sy = m ? Math.hypot(m.c, m.d) : 1;
      if (tag === "circle" && Math.abs(sx - sy) < 1e-6 * sx) { const at = place([n("cx"), n("cy")]); out.push({ circle: n("r") * sx, at: [at[0], -at[1]] }); continue; }
      let runs = [];
      if (tag === "path") runs = pathRuns(el.getAttribute("d") || "");
      else if (tag === "rect" && !n("rx") && !n("ry")) runs = [{ points: [[n("x"), n("y")], [n("x") + n("width"), n("y")], [n("x") + n("width"), n("y") + n("height")], [n("x"), n("y") + n("height")]], closed: true }];
      else if (tag === "polygon" || tag === "polyline") { const v = (el.getAttribute("points") || "").match(/-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [], pts = []; for (let i = 0; i + 1 < v.length; i += 2) pts.push([+v[i], +v[i + 1]]); runs = [{ points: pts, closed: tag === "polygon" }]; }
      else if (tag !== "line") { const L = el.getTotalLength(), k = Math.max(16, Math.min(240, Math.ceil(L / 1.5))), pts = []; for (let i = 0; i < k; i++) { const q = el.getPointAtLength(L * i / k); pts.push([q.x, q.y]); } runs = [{ points: pts, closed: true }]; }   // a rounded rectangle, an ellipse
      for (const r of runs) {
        const first = r.points[0], last = r.points[r.points.length - 1], shut = r.closed || (r.points.length > 3 && Math.hypot(first[0] - last[0], first[1] - last[1]) < 1e-6);
        if (shut && r.points.length >= 3) out.push({ points: r.points.map(place).map(([x, y]) => [x, -y]) });   // SVG counts y downwards
      }
    }
  } finally { host.remove(); }
  return out;
}

// a DXF's outlines: closed polylines and circles as they are, and lines and arcs joined end to end where they meet
export function dxfOutlines(text) {
  const lines = text.split(/\r?\n/), pairs = [];
  for (let i = 0; i + 1 < lines.length; i += 2) pairs.push([parseInt(lines[i], 10), lines[i + 1].trim()]);
  let i = pairs.findIndex((p, k) => p[0] === 2 && p[1] === "ENTITIES" && k > 0 && pairs[k - 1][1] === "SECTION");
  if (i < 0) throw new Error("that DXF has no drawing in it (no ENTITIES section)");
  const out = [], loose = [], arcPoints = (cx, cy, r, a0, a1) => { while (a1 <= a0) a1 += 360; const n = Math.max(4, Math.ceil((a1 - a0) / 6)), pts = []; for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return pts; };
  // a polyline's bulge: the arc between two of its points, as points along it
  const bulged = (p, q, bulge) => {
    if (!bulge) return [q];
    const angle = 4 * Math.atan(bulge), chord = Math.hypot(q[0] - p[0], q[1] - p[1]), r = chord / (2 * Math.sin(angle / 2)), mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const h = r * Math.cos(angle / 2), nx = -(q[1] - p[1]) / chord, ny = (q[0] - p[0]) / chord, c = [mid[0] + nx * h, mid[1] + ny * h];
    const a0 = Math.atan2(p[1] - c[1], p[0] - c[0]), n = Math.max(2, Math.ceil(Math.abs(angle) / (Math.PI / 30))), pts = [];
    for (let k = 1; k <= n; k++) { const a = a0 + angle * k / n; pts.push([c[0] + Math.abs(r) * Math.cos(a), c[1] + Math.abs(r) * Math.sin(a)]); }
    return pts;
  };
  let poly = null;   // an old-style POLYLINE being gathered from its VERTEX records
  for (i++; i < pairs.length && !(pairs[i][0] === 0 && pairs[i][1] === "ENDSEC");) {
    if (pairs[i][0] !== 0) { i++; continue; }
    const kind = pairs[i][1], e = {}; let j = i + 1; const xs = [], ys = [], bulges = [];
    for (; j < pairs.length && pairs[j][0] !== 0; j++) { const [g, v] = pairs[j]; if (g === 10) { xs.push(+v); bulges.push(0); } else if (g === 20) ys.push(+v); else if (g === 42) bulges[bulges.length - 1] = +v; else e[g] = v; }
    if (kind === "LINE") loose.push([[xs[0], ys[0]], [+e[11], +e[21]]]);
    else if (kind === "CIRCLE") out.push({ circle: +e[40], at: [xs[0], ys[0]] });
    else if (kind === "ARC") loose.push(arcPoints(xs[0], ys[0], +e[40], +e[50], +e[51]));
    else if (kind === "LWPOLYLINE" && xs.length > 1) {
      const pts = [[xs[0], ys[0]]], closed = (+e[70] & 1) === 1;
      for (let k = 1; k < xs.length; k++) pts.push(...bulged([xs[k - 1], ys[k - 1]], [xs[k], ys[k]], bulges[k - 1]));
      if (closed) { pts.push(...bulged([xs[xs.length - 1], ys[ys.length - 1]], [xs[0], ys[0]], bulges[bulges.length - 1])); out.push({ points: pts }); } else loose.push(pts);
    } else if (kind === "POLYLINE") poly = { pts: [], closed: (+e[70] & 1) === 1 };
    else if (kind === "VERTEX" && poly) poly.pts.push([xs[0], ys[0]]);
    else if (kind === "SEQEND" && poly) { if (poly.pts.length > 1) { if (poly.closed) out.push({ points: [...poly.pts, poly.pts[0]] }); else loose.push(poly.pts); } poly = null; }
    i = j;
  }
  // join the loose runs end to end into outlines; what does not close is left out and counted
  const all = loose.flat(), span = all.length ? Math.max(...all.map(p => p[0])) - Math.min(...all.map(p => p[0])) + Math.max(...all.map(p => p[1])) - Math.min(...all.map(p => p[1])) : 1, tol = span * 1e-5 + 1e-6;
  let open = 0;
  while (loose.length) {
    let run = loose.pop().slice(), grew = true;
    while (grew && !close(run[0], run[run.length - 1], tol)) {
      grew = false;
      for (let k = 0; k < loose.length; k++) {
        const s = loose[k], end = run[run.length - 1];
        if (close(s[0], end, tol)) { run.push(...s.slice(1)); loose.splice(k, 1); grew = true; break; }
        if (close(s[s.length - 1], end, tol)) { run.push(...s.slice(0, -1).reverse()); loose.splice(k, 1); grew = true; break; }
      }
    }
    if (run.length > 3 && close(run[0], run[run.length - 1], tol)) out.push({ points: run }); else open++;
  }
  // the drawing's units, from its header ($INSUNITS): inches, feet, centimetres and metres are brought to millimetres,
  // the model's own, so a part drawn 4 inches wide comes in 101.6 wide, not 4
  const u = pairs.findIndex(p => p[0] === 9 && p[1] === "$INSUNITS"), code = u >= 0 && pairs[u + 1] ? +pairs[u + 1][1] : 0;
  const MM = { 1: ["inches", 25.4], 2: ["feet", 304.8], 5: ["centimetres", 10], 6: ["metres", 1000] }[code];
  if (MM) for (const o of out) { if (o.points) o.points = o.points.map(([x, y]) => [x * MM[1], y * MM[1]]); else { o.circle *= MM[1]; o.at = o.at.map(v => v * MM[1]); } }
  out.open = open; out.units = MM ? MM[0] : null;
  return out;
}

// outlines as a line of Sprout: one shape, its outlines added together (an outline inside another cuts a hole in it,
// as any shape drawn inside another does), moved so its middle is the origin
export function outlinesToSprout(name, outlines, from) {
  const pts = outlines.flatMap(o => o.points || [[o.at[0] - o.circle, o.at[1] - o.circle], [o.at[0] + o.circle, o.at[1] + o.circle]]);
  if (!pts.length) throw new Error("no closed outlines were found in that file");
  const lo = [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1]))], hi = [Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))], mid = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2];
  const size = [hi[0] - lo[0], hi[1] - lo[1]], tolerance = Math.max(size[0], size[1]) * 0.0008, n = v => String(Math.round(v * 100) / 100);
  const pieces = outlines.map(o => {
    if (o.circle) return `circle [${n(o.circle)}, at : [${n(o.at[0] - mid[0])}, ${n(o.at[1] - mid[1])}]]`;
    let p = o.points.slice(); if (close(p[0], p[p.length - 1], tolerance)) p.pop();
    p = thin([...p, p[0]], tolerance).slice(0, -1);
    return p.length >= 3 ? `poly [${p.map(q => `[${n(q[0] - mid[0])}, ${n(q[1] - mid[1])}]`).join(", ")}]` : null;
  }).filter(Boolean);
  if (!pieces.length) throw new Error("no closed outlines were found in that file");
  const word = String(name).toLowerCase().replace(/\.[a-z0-9]+$/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/^(\d)/, "shape-$1") || "outline";
  const code = `-- from ${from}: ${pieces.length} outline${pieces.length === 1 ? "" : "s"}, ${n(size[0])} × ${n(size[1])} as drawn. Use it like any shape: extrude [${word}, 5]\n${word} : ${pieces[0]}${pieces.slice(1).map(p => ` + (${p})`).join("")}\n`;
  return { word, code, outlines: pieces.length, size };
}

// ---- meshes: an STL (binary or text) or an OBJ, as { positions: Float32Array (x, y, z ...), triangles: Uint32Array }
// with points that coincide made one, so the engine can tell whether the mesh is closed
export function readMesh(buffer, fileName) {
  const bytes = new Uint8Array(buffer), view = new DataView(buffer), text = () => new TextDecoder().decode(bytes);
  const pos = [], tri = [], seen = new Map(), key = (x, y, z) => `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`;
  const point = (x, y, z) => { const k = key(x, y, z); let i = seen.get(k); if (i === undefined) { i = pos.length / 3; pos.push(x, y, z); seen.set(k, i); } return i; };
  const face = (a, b, c) => { if (a !== b && b !== c && a !== c) tri.push(a, b, c); };
  if (/\.obj$/i.test(fileName)) {
    const vs = [];
    for (const line of text().split(/\r?\n/)) {
      const p = line.trim().split(/\s+/);
      if (p[0] === "v") vs.push(point(+p[1], +p[2], +p[3]));
      // a face naming a point the file never gave is left out, not made of points that aren't there
      else if (p[0] === "f") { const ids = p.slice(1).map(s => { const k = parseInt(s, 10); return vs[k < 0 ? vs.length + k : k - 1]; }); if (ids.some(x => x === undefined)) continue; for (let k = 1; k + 1 < ids.length; k++) face(ids[0], ids[k], ids[k + 1]); }
    }
  } else {
    // binary when the size fits the triangle count; some writers pad the end, so a file a little longer that doesn't open
    // as text ("solid …") is binary too
    const count = bytes.length >= 84 ? view.getUint32(80, true) : 0, exact = bytes.length === 84 + count * 50;
    const binary = exact || (count > 0 && bytes.length > 84 + count * 50 && !/^\s*solid\b/.test(new TextDecoder().decode(bytes.subarray(0, 80))));
    if (binary) for (let i = 0; i < count; i++) { const o = 84 + i * 50 + 12, v = k => point(view.getFloat32(o + k * 12, true), view.getFloat32(o + k * 12 + 4, true), view.getFloat32(o + k * 12 + 8, true)); face(v(0), v(1), v(2)); }
    else { const nums = [...text().matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)].map(m => point(+m[1], +m[2], +m[3])); for (let i = 0; i + 2 < nums.length; i += 3) face(nums[i], nums[i + 1], nums[i + 2]); }
  }
  if (!tri.length) throw new Error("no triangles were found in that file");
  return { positions: new Float32Array(pos), triangles: new Uint32Array(tri) };
}
