// Engineering drawings: an A3 sheet in third-angle projection with plan, front and right views at one standard scale,
// a shaded isometric view, overall dimensions, a parts list, the model's design parameters, notes and a title block
// with a signature. buildDrawing(view, model, info) → canvas; drawingPDF(canvas) → a PDF Blob of it.

const SHEETS = { A4: [297, 210], A3: [420, 297], A2: [594, 420] };   // landscape, in mm
const SHEET = { w: 420, h: 297, frame: 10, name: "A3" };            // the one being drawn; the frame 10 mm in
const K = 8;                                           // pixels per millimetre: 3360 × 2376, about 200 dpi
const TB = { w: 170, h: 46 };                          // the title block, bottom right
const FONT = "Helvetica, Arial, sans-serif", SCRIPT = "'Segoe Script','Snell Roundhand','Brush Script MT','Apple Chancery',cursive";
// ISO 5455's enlargements for small parts (a screw is drawn at 10:1, a watch part at 50:1) down to a site plan's 1:5000,
// with the architect's 1:250 between 1:200 and 1:500
const SCALES = [50, 20, 10, 5, 2, 1, 1 / 2, 1 / 2.5, 1 / 4, 1 / 5, 1 / 10, 1 / 15, 1 / 20, 1 / 25, 1 / 50, 1 / 75, 1 / 100, 1 / 200, 1 / 250, 1 / 500, 1 / 1000, 1 / 2000, 1 / 5000];
const scaleText = s => s >= 1 ? `${s}:1` : `1:${+(1 / s).toFixed(1)}`;
const mm = v => Math.round(v).toLocaleString("en-US");

// ---- layout: the largest standard scale at which the three views, their dimensions and the iso view all fit
function layout(X, Y, Z, bomH, first = false) {
  const inner = { w: SHEET.w - 2 * SHEET.frame, h: SHEET.h - 2 * SHEET.frame }, g = 20;
  const tbTop = inner.h - TB.h, bomTop = tbTop - bomH, colX = inner.w - TB.w;
  for (const s of SCALES) {
    const xw = X * s, yh = Y * s, zw = Z * s;
    // third angle: plan above the front view; first angle: front view on top, plan below it
    const front = first ? { x: 26, y: 16, w: xw, h: yh } : null, plan = first ? { x: 26, y: 16 + yh + g, w: xw, h: zw } : { x: 26, y: 8, w: xw, h: zw };
    const fr = front || { x: 26, y: plan.y + zw + g, w: xw, h: yh }, right = { x: fr.x + xw + g, y: fr.y, w: zw, h: yh };
    const low = first ? plan : fr;   // the lowest view, with its dimension and label under it
    if (right.x + zw + 16 > inner.w || low.y + low.h + 20 > inner.h - 2) continue;
    // only the right view's height dimension reaches into the parts-list column; its label stays left of it,
    // unless the view itself is wide enough to push the label across too
    const labelInCol = right.x + zw / 2 + 16 > colX;
    if (right.x + zw + 16 > colX && right.y + yh + (labelInCol ? 14 : 3) > bomTop) continue;
    if (low.y + low.h + 20 > tbTop && low.x + xw > colX) continue;
    // the iso view goes where there is most room: right of the right view, or right of the plan view
    const cells = [
      { x: right.x + zw + 22, y: 4, w: inner.w - 4 - (right.x + zw + 22), h: bomTop - 8 },
      first ? { x: plan.x + xw + g, y: right.y + yh + 16, w: inner.w - 4 - (plan.x + xw + g), h: bomTop - (right.y + yh + 16) - 4 } : { x: plan.x + xw + g, y: 4, w: inner.w - 4 - (plan.x + xw + g), h: right.y - g - 4 },
    ].filter(c => c.w >= 60 && c.h >= 50).sort((a, b) => b.w * b.h - a.w * a.h);
    if (!cells.length) continue;
    const notes = { x: 4, y: low.y + low.h + 22, w: colX - 10, h: inner.h - 9 - (low.y + low.h + 22) };   // clear of the footer line
    return { s, plan, front: fr, right, iso: cells[0], notes, tb: { x: colX, y: tbTop, w: TB.w, h: TB.h }, bom: { x: colX, y: bomTop, w: TB.w, h: bomH }, inner };
  }
  return null;
}

// ---- drawing helpers, all in millimetres on a context scaled by K
function text(ctx, str, x, y, { size = 3.5, weight = 400, align = "left", base = "alphabetic", color = "#000", font = FONT, italic = false } = {}) {
  ctx.font = `${italic ? "italic " : ""}${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.fillStyle = color; ctx.fillText(str, x, y);
}
// a size of type at which `str` fits in `width` millimetres: the given size, or smaller, down to `least`
function fitSize(ctx, str, width, size, { weight = 400, least = 1.8, font = FONT } = {}) {
  for (let s = size; s > least; s -= 0.1) { ctx.font = `${weight} ${s}px ${font}`; if (ctx.measureText(str).width <= width) return s; }
  return least;
}
// `str` cut short with an ellipsis so it fits in `width` at the current font
function clip(ctx, str, width) {
  if (ctx.measureText(str).width <= width) return str;
  let s = str; while (s.length > 1 && ctx.measureText(s + "…").width > width) s = s.slice(0, -1);
  return s.trimEnd() + "…";
}
function line(ctx, x1, y1, x2, y2, w = 0.25) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function arrow(ctx, x, y, dx, dy) {
  const L = 2.6, W = 0.65, px = -dy, py = dx; ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x - dx * L + px * W, y - dy * L + py * W); ctx.lineTo(x - dx * L - px * W, y - dy * L - py * W); ctx.closePath(); ctx.fill();
}
// a horizontal dimension between xa and xb, measured from features at yRef, its line at yDim
function dimH(ctx, xa, xb, yRef, yDim, label) {
  const s = Math.sign(yDim - yRef) || 1;
  line(ctx, xa, yRef + s * 1.5, xa, yDim + s * 2, 0.18); line(ctx, xb, yRef + s * 1.5, xb, yDim + s * 2, 0.18);
  line(ctx, xa, yDim, xb, yDim, 0.18); arrow(ctx, xa, yDim, -1, 0); arrow(ctx, xb, yDim, 1, 0);
  text(ctx, label, (xa + xb) / 2, yDim - 1.1, { align: "center", size: 3.2 });
}
function dimV(ctx, ya, yb, xRef, xDim, label) {
  const s = Math.sign(xDim - xRef) || 1;
  line(ctx, xRef + s * 1.5, ya, xDim + s * 2, ya, 0.18); line(ctx, xRef + s * 1.5, yb, xDim + s * 2, yb, 0.18);
  line(ctx, xDim, ya, xDim, yb, 0.18); arrow(ctx, xDim, ya, 0, -1); arrow(ctx, xDim, yb, 0, 1);
  ctx.save(); ctx.translate(xDim - 1.1, (ya + yb) / 2); ctx.rotate(-Math.PI / 2); text(ctx, label, 0, 0, { align: "center", size: 3.2 }); ctx.restore();
}
// line art comes out of WebGL one pixel thin: spread it to about 0.3 mm so it reads like a pen line
function thicken(src) {
  const c = document.createElement("canvas"); c.width = src.width; c.height = src.height; const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "darken";
  for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) g.drawImage(src, dx, dy);
  return c;
}
function label(ctx, name, scale, x, y) { text(ctx, name, x, y, { size: 3.4, weight: 700, align: "center" }); if (scale) text(ctx, scale, x, y + 4, { size: 2.6, align: "center", color: "#333" }); }

// the first-angle symbol: the cone's side view on the left, its end view (two circles) on the right
function firstAngle(ctx, x, y) {
  ctx.lineWidth = 0.25; ctx.beginPath(); ctx.moveTo(x + 7, y - 1.6); ctx.lineTo(x + 1, y - 3.2); ctx.lineTo(x + 1, y + 3.2); ctx.lineTo(x + 7, y + 1.6); ctx.closePath(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 12.5, y, 3.2, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 12.5, y, 1.6, 0, Math.PI * 2); ctx.stroke();
  line(ctx, x - 0.5, y, x + 16, y, 0.13);
}
// the third-angle symbol: a cone's end view (two circles) on the left of its side view
function thirdAngle(ctx, x, y) {
  ctx.lineWidth = 0.25; ctx.beginPath(); ctx.arc(x + 3.5, y, 3.2, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 3.5, y, 1.6, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 9, y - 1.6); ctx.lineTo(x + 15, y - 3.2); ctx.lineTo(x + 15, y + 3.2); ctx.lineTo(x + 9, y + 1.6); ctx.closePath(); ctx.stroke();
  line(ctx, x - 0.5, y, x + 16, y, 0.13);
}

export async function buildDrawing(view, model, info) {
  const size = SHEETS[info.sheet] ? info.sheet : "A3"; [SHEET.w, SHEET.h] = SHEETS[size]; SHEET.name = size;
  const bb = view.box(); if (bb.isEmpty()) throw new Error("there is nothing to draw yet");
  const X = bb.max.x - bb.min.x, Y = bb.max.y - bb.min.y, Z = bb.max.z - bb.min.z, C = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2];
  // the parts list: one row per part, with how many times the assembly uses it
  const uses = new Map(); if (model.assembly) for (const c of model.assembly.comps) { const i = model.partOf.get(c.part); uses.set(i, (uses.get(i) || 0) + 1); }
  const rows = model.parts.filter(p => p.mesh).map((p, i) => ({ n: i + 1, name: p.name, qty: model.assembly ? uses.get(p.index) || 0 : 1, vol: p.volume / 1000, color: info.colorOf(p) }));
  const ROW = 4.6, first = info.projection === "first";
  // the whole parts list if the sheet has room for it; else as many rows as fit, and a last row saying how many more
  // (the full list is the CSV beside the drawing), rather than no drawing at all
  let L = null, listed = rows.length;
  for (let n = rows.length; n >= 0 && !L; n--) { L = layout(X, Y, Z, 6 + (n + (n < rows.length ? 1 : 0)) * ROW + 2, first); if (L) listed = n; }
  if (!L) throw new Error(`the model doesn't fit an ${SHEET.name} sheet at any standard scale`);

  const canvas = document.createElement("canvas"); canvas.width = SHEET.w * K; canvas.height = SHEET.h * K;
  const ctx = canvas.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.scale(K, K); ctx.strokeStyle = "#000"; ctx.fillStyle = "#000";

  // ---- the frame, with zone letters and numbers in the margin
  const F = SHEET.frame; ctx.lineWidth = 0.7; ctx.strokeRect(F, F, SHEET.w - 2 * F, SHEET.h - 2 * F); ctx.lineWidth = 0.18; ctx.strokeRect(5, 5, SHEET.w - 10, SHEET.h - 10);
  for (let i = 0; i < 8; i++) { const x = F + (SHEET.w - 2 * F) * (i + 0.5) / 8; text(ctx, String(i + 1), x, 8.6, { size: 2.8, align: "center" }); text(ctx, String(i + 1), x, SHEET.h - 6.4, { size: 2.8, align: "center" }); if (i) { const xx = F + (SHEET.w - 2 * F) * i / 8; line(ctx, xx, 5, xx, F, 0.18); line(ctx, xx, SHEET.h - F, xx, SHEET.h - 5, 0.18); } }
  for (let i = 0; i < 6; i++) { const y = F + (SHEET.h - 2 * F) * (i + 0.5) / 6, ch = "ABCDEF"[i]; text(ctx, ch, 7.5, y + 1, { size: 2.8, align: "center" }); text(ctx, ch, SHEET.w - 7.5, y + 1, { size: 2.8, align: "center" }); if (i) { const yy = F + (SHEET.h - 2 * F) * i / 6; line(ctx, 5, yy, F, yy, 0.18); line(ctx, SHEET.w - F, yy, SHEET.w - 5, yy, 0.18); } }
  ctx.save(); ctx.translate(F, F);   // from here on, coordinates are inside the frame

  // ---- the three views at scale, as line drawings
  const S = scaleText(L.s);
  // dimensions read in millimetres, or in inches to a thousandth
  const inch = info.units === "inch", dimText = v => inch ? (v / 25.4).toFixed(3).replace(/\.?0+$/, "") + '"' : mm(v);
  const views = [
    { r: L.plan, dir: [0, 1, 0], up: [0, 0, -1], hw: X / 2, hh: Z / 2 },
    { r: L.front, dir: [0, 0, 1], up: [0, 1, 0], hw: X / 2, hh: Y / 2 },
    { r: L.right, dir: first ? [-1, 0, 0] : [1, 0, 0], up: [0, 1, 0], hw: Z / 2, hh: Y / 2 },   // first angle: the view from the left, drawn on the right
  ];
  for (const v of views) {
    const img = view.renderView({ dir: v.dir, up: v.up, center: C, halfW: v.hw, halfH: v.hh, wpx: Math.max(2, Math.round(v.r.w * K)), hpx: Math.max(2, Math.round(v.r.h * K)), style: "lines" });
    ctx.drawImage(thicken(img), v.r.x, v.r.y, v.r.w, v.r.h);
    await new Promise(requestAnimationFrame);
  }
  const { plan, front, right } = L;
  // centre lines through each view, thin and dashed
  ctx.save(); ctx.setLineDash([6, 1.5, 1, 1.5]); ctx.strokeStyle = "#555";
  for (const r of [plan, front, right]) { line(ctx, r.x + r.w / 2, r.y - 3, r.x + r.w / 2, r.y + r.h + 3, 0.13); line(ctx, r.x - 3, r.y + r.h / 2, r.x + r.w + 3, r.y + r.h / 2, 0.13); }
  ctx.restore();
  // overall dimensions, in millimetres at full size
  if (first) dimH(ctx, front.x, front.x + front.w, front.y, front.y - 8, dimText(X)); else dimH(ctx, front.x, front.x + front.w, front.y + front.h, front.y + front.h + 9, dimText(X));
  dimV(ctx, front.y, front.y + front.h, front.x, front.x - 9, dimText(Y));
  dimV(ctx, plan.y, plan.y + plan.h, plan.x, plan.x - 9, dimText(Z));
  dimH(ctx, right.x, right.x + right.w, right.y, right.y - 8, dimText(Z));
  dimV(ctx, right.y, right.y + right.h, right.x + right.w, right.x + right.w + 9, dimText(Y));
  label(ctx, "PLAN (AERIAL) VIEW", "SCALE " + S, plan.x + plan.w / 2, plan.y + plan.h + 6);
  label(ctx, "FRONT VIEW", "SCALE " + S, front.x + front.w / 2, front.y + front.h + (first ? 6 : 15.5));
  label(ctx, first ? "LEFT VIEW" : "RIGHT VIEW", "SCALE " + S, right.x + right.w / 2, right.y + right.h + 7);

  // ---- the isometric view, shaded, fitted to its cell
  {
    const apart = !!(info.exploded && info.explode); if (apart) info.explode(true);
    try {   // the assembly goes back together even if drawing it apart fails
    const bb = view.box(), C = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2];   // its own box: exploded, it is bigger
    const d = [1, 0.8, 1], n = Math.hypot(...d), dir = d.map(v => v / n), upW = [0, 1, 0];
    const rgt = [upW[1] * dir[2] - upW[2] * dir[1], upW[2] * dir[0] - upW[0] * dir[2], upW[0] * dir[1] - upW[1] * dir[0]], rl = Math.hypot(...rgt), R = rgt.map(v => v / rl);
    const U = [dir[1] * R[2] - dir[2] * R[1], dir[2] * R[0] - dir[0] * R[2], dir[0] * R[1] - dir[1] * R[0]];
    let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
    for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
      const p = [x - C[0], y - C[1], z - C[2]], u = p[0] * R[0] + p[1] * R[1] + p[2] * R[2], v = p[0] * U[0] + p[1] * U[1] + p[2] * U[2];
      lo = [Math.min(lo[0], u), Math.min(lo[1], v)]; hi = [Math.max(hi[0], u), Math.max(hi[1], v)];
    }
    const cell = L.iso, room = { w: cell.w, h: cell.h - 10 }, fit = Math.min(room.w / (hi[0] - lo[0]), room.h / (hi[1] - lo[1])) * 0.94;
    const w = (hi[0] - lo[0]) * fit, h = (hi[1] - lo[1]) * fit, x = cell.x + (cell.w - w) / 2, y = cell.y + (room.h - h) / 2;
    const ctr = [C[0] + R[0] * (lo[0] + hi[0]) / 2 + U[0] * (lo[1] + hi[1]) / 2, C[1] + R[1] * (lo[0] + hi[0]) / 2 + U[1] * (lo[1] + hi[1]) / 2, C[2] + R[2] * (lo[0] + hi[0]) / 2 + U[2] * (lo[1] + hi[1]) / 2];
    const img = view.renderView({ dir, up: upW, center: ctr, halfW: (hi[0] - lo[0]) / 2, halfH: (hi[1] - lo[1]) / 2, wpx: Math.round(w * K), hpx: Math.round(h * K), style: "shaded" });
    ctx.drawImage(img, x, y, w, h);
    label(ctx, apart ? "EXPLODED VIEW" : "ISOMETRIC VIEW", "NOT TO SCALE", cell.x + cell.w / 2, y + h + 6);
    } finally { if (apart) info.explode(false); }
  }

  // ---- notes and design parameters, bottom left
  if (L.notes.h > 18) {
    const nx = L.notes.x + 2; let ny = L.notes.y + 3;
    text(ctx, "NOTES", nx, ny, { size: 3, weight: 700 }); ny += 4.5;
    const own = String(info.notes || "").split(/\n/).map(t => t.trim().toUpperCase()).filter(Boolean).slice(0, 4);   // the drawer's own notes follow the standing ones
    const notes = [inch ? "ALL DIMENSIONS IN INCHES." : "ALL DIMENSIONS IN MILLIMETRES.", `${first ? "FIRST" : "THIRD"}-ANGLE PROJECTION. DO NOT SCALE THE DRAWING.`, `GENERATED FROM ${info.file.toUpperCase()}: EVERY DIMENSION FOLLOWS THE DESIGN PARAMETERS.`, ...own];
    notes.forEach((t, i) => { text(ctx, `${i + 1}.  ${t}`, nx, ny, { size: 2.6 }); ny += 3.8; });
    // the inputs: plain numbers declared before the first part, the block a model starts with
    const firstPart = Math.min(...model.parts.map(p => p.line || Infinity));
    const params = (model.names || []).filter(n => n.line < firstPart).map(n => [n.name, model.values ? model.values[n.name] : undefined]).filter(([, v]) => typeof v === "number" && isFinite(v)).slice(0, 24);
    if (params.length && L.notes.y + L.notes.h - ny > 12) {
      ny += 2.5; text(ctx, "DESIGN PARAMETERS", nx, ny, { size: 3, weight: 700 }); ny += 2;
      const perCol = Math.max(1, Math.floor((L.notes.y + L.notes.h - ny - 1) / 4.2)), colW = 48;
      params.forEach(([k, v], i) => {
        const col = Math.floor(i / perCol), row = i % perCol, x = nx + col * colW, y = ny + 4 + row * 4.2;
        if (x + colW > L.notes.x + L.notes.w) return;
        text(ctx, k, x, y, { size: 2.6, color: "#333" }); text(ctx, v.toLocaleString("en-US", { maximumFractionDigits: 2 }) + (/angle/i.test(k) ? "°" : ""), x + colW - 6, y, { size: 2.6, align: "right", weight: 700 });
      });
    }
  }

  // ---- the parts list, just above the title block
  {
    const b = L.bom, cols = [14, 82, 14, 36, 24]; let y = b.y;
    ctx.lineWidth = 0.35; ctx.strokeRect(b.x, b.y, b.w, b.h - 2);
    // a building's parts run to hundreds of millions of cubic centimetres: past a million, the column is in cubic metres
    const big = rows.some(r => r.vol >= 1e6), head = ["ITEM", "PART", "QTY", big ? "VOLUME m³" : "VOLUME cm³", "COLOUR"];
    ctx.fillStyle = "#eef1f4"; ctx.fillRect(b.x, y, b.w, 6); ctx.fillStyle = "#000";
    let x = b.x; head.forEach((h, i) => { text(ctx, h, x + 1.5, y + 4.2, { size: 2.4, weight: 700 }); x += cols[i]; });
    y += 6; line(ctx, b.x, y, b.x + b.w, y, 0.25);
    for (const r of rows.slice(0, listed)) {
      x = b.x; const vol = big ? r.vol / 1e6 : r.vol, cells = [String(r.n), r.name, String(r.qty), vol.toLocaleString("en-US", big ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 1 })];
      ctx.font = `400 2.5px ${FONT}`; cells[1] = clip(ctx, cells[1], cols[1] - 3);   // a long name stops short of the next column
      cells.forEach((c, i) => { text(ctx, c, i === 1 ? x + 1.5 : x + cols[i] - 1.5, y + 3.3, { size: 2.5, align: i === 1 ? "left" : "right" }); x += cols[i]; });
      ctx.fillStyle = r.color; ctx.fillRect(x + 4, y + 0.9, cols[4] - 8, 2.8); ctx.strokeRect(x + 4, y + 0.9, cols[4] - 8, 2.8); ctx.fillStyle = "#000";
      y += ROW; line(ctx, b.x, y, b.x + b.w, y, 0.13);
    }
    const colsTo = listed < rows.length ? y : b.y + b.h - 2;
    if (listed < rows.length) { text(ctx, `… and ${rows.length - listed} more part${rows.length - listed === 1 ? "" : "s"}: the full list is in the parts list CSV`, b.x + cols[0] + 1.5, y + 3.3, { size: 2.4, italic: true, color: "#333" }); y += ROW; }
    x = b.x; for (let i = 0; i < cols.length - 1; i++) { x += cols[i]; line(ctx, x, b.y, x, colsTo, 0.18); }
  }

  // ---- the title block
  {
    const t = L.tb, x0 = t.x, y0 = t.y; ctx.lineWidth = 0.7; ctx.strokeRect(x0, y0, t.w, t.h);
    const cell = (x, y, w, h, lab, val, o = {}) => {
      ctx.lineWidth = 0.25; ctx.strokeRect(x, y, w, h); text(ctx, lab, x + 1.2, y + 2.6, { size: 1.9, color: "#555", weight: 700 });
      if (val) text(ctx, val, o.align === "center" ? x + w / 2 : x + 1.6, y + h - (o.drop || 1.8), { size: o.size || 3.2, weight: o.weight || 400, align: o.align || "left", font: o.font || FONT, italic: o.italic });
    };
    // row 1: who and what
    // a long company name or title is set smaller until it fits its cell, rather than running out of the block
    const company = info.company || "—", title = (info.title || "").toUpperCase();
    cell(x0, y0, 58, 14, "COMPANY", company, { size: fitSize(ctx, company, 55, 4.6, { weight: 700, least: 2.4 }), weight: 700, drop: 3 });
    cell(x0 + 58, y0, 112, 14, "TITLE", title, { size: fitSize(ctx, title, 109, 4.4, { weight: 700, least: 2.4 }), weight: 700, drop: 3 });
    // row 2: drawn by, with a signature, and the date
    cell(x0, y0 + 14, 42, 11, "DRAWN", info.drawnBy || "—");
    cell(x0 + 42, y0 + 14, 70, 11, "SIGNATURE", info.drawnBy || "", { font: SCRIPT, size: 5.4, italic: true, drop: 2.2 });
    if (info.drawnBy) line(ctx, x0 + 44, y0 + 14 + 9.3, x0 + 42 + 68, y0 + 14 + 9.3, 0.13);
    cell(x0 + 112, y0 + 14, 58, 11, "DATE", info.date);
    // row 3: checked and approved
    cell(x0, y0 + 25, 44, 9, "CHECKED", info.checkedBy || "", { size: 3 });
    cell(x0 + 44, y0 + 25, 44, 9, "APPROVED", info.approvedBy || "", { size: 3 });
    cell(x0 + 88, y0 + 25, 24, 9, "MASS", info.mass || "", { size: 2.8, weight: 700 });
    const matFin = [info.material, info.finish || "AS MODELLED"].filter(Boolean).join(" · ").toUpperCase();
    cell(x0 + 112, y0 + 25, 58, 9, "MATERIAL / FINISH", matFin, { size: fitSize(ctx, matFin, 55, 2.8) });
    // row 4: the drawing's identity
    const r4 = y0 + 34, h4 = 12;
    cell(x0, r4, 46, h4, "DWG NO.", info.dwgNo, { size: fitSize(ctx, String(info.dwgNo || ""), 43, 3.4, { weight: 700 }), weight: 700 });
    cell(x0 + 46, r4, 14, h4, "REV", info.rev || "A", { size: 3.6, weight: 700, align: "center" });
    cell(x0 + 60, r4, 20, h4, "SCALE", S, { size: 3.4, align: "center" });
    cell(x0 + 80, r4, 16, h4, "SIZE", SHEET.name, { size: 3.4, align: "center" });
    cell(x0 + 96, r4, 16, h4, "UNITS", inch ? "inch" : "mm", { size: 3.4, align: "center" });
    cell(x0 + 112, r4, 30, h4, "PROJECTION", ""); (first ? firstAngle : thirdAngle)(ctx, x0 + 118, r4 + 7.4);
    cell(x0 + 142, r4, 28, h4, "SHEET", "1 OF 1", { size: 3.4, align: "center" });
  }
  text(ctx, "Drawn in Xtrůd · parametric CAD, written as code", 3, L.inner.h - 2.5, { size: 2.2, color: "#777" });
  // the revision table, top right inside the frame: the revision this sheet is, what changed, when, and by whom
  {
    const w = 96, x = L.inner.w - w, cols = [10, 52, 20, 14], heads = ["REV", "DESCRIPTION", "DATE", "BY"], by = String(info.drawnBy || "").split(/\s+/).filter(Boolean).map(p => p[0]).join("").toUpperCase().slice(0, 3);
    const row = [info.rev || "A", String(info.revNote || "FIRST ISSUE").toUpperCase().slice(0, 34), info.date || "", by];
    ctx.fillStyle = "#fff"; ctx.fillRect(x, 0, w, 9); ctx.fillStyle = "#000"; ctx.lineWidth = 0.35; ctx.strokeRect(x, 0, w, 9); line(ctx, x, 4, x + w, 4, 0.2);
    let cx = x; heads.forEach((h, i) => { text(ctx, h, cx + 1.2, 2.9, { size: 1.9, weight: 700, color: "#555" }); text(ctx, row[i], cx + 1.2, 7.4, { size: 2.5, weight: i === 0 ? 700 : 400 }); cx += cols[i]; if (i < 3) line(ctx, cx, 0, cx, 9, 0.15); });
  }
  ctx.restore();
  // a stamp across the sheet, if one is asked for: outlined, so the drawing still reads through it
  if (info.stamp) {
    ctx.save(); ctx.translate(SHEET.w / 2, SHEET.h / 2); ctx.rotate(-Math.PI / 9);
    const word = String(info.stamp).toUpperCase().slice(0, 24), size = Math.min(34, SHEET.w * 1.35 / Math.max(6, word.length));
    ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 0.5; ctx.strokeStyle = "#00000059"; ctx.strokeText(word, 0, 0);
    const half = ctx.measureText(word).width / 2 + 6; ctx.lineWidth = 0.9; ctx.strokeRect(-half, -size * 0.72, half * 2, size * 1.44);
    ctx.restore();
  }
  return { canvas, scale: S };
}

// ---- a one-page PDF holding the sheet as a JPEG, on a page the size of the sheet (A4, A3 or A2, landscape)
// a PDF text string: UTF-16 with its byte-order mark, in hex, so accents and dashes survive any reader
const pdfText = s => "<FEFF" + [...String(s)].map(c => { const u = c.codePointAt(0); if (u < 0x10000) return u.toString(16).padStart(4, "0"); const v = u - 0x10000; return ((v >> 10) + 0xd800).toString(16) + ((v & 0x3ff) + 0xdc00).toString(16); }).join("").toUpperCase() + ">";
// meta: { title, subject, author } for the file's properties (a reader shows the title in its window and its search)
export async function drawingPDF(canvas, meta = {}) {
  const jpeg = new Uint8Array(await (await new Promise(r => canvas.toBlob(r, "image/jpeg", 0.93))).arrayBuffer());
  const W = +(canvas.width / K * 72 / 25.4).toFixed(2), H = +(canvas.height / K * 72 / 25.4).toFixed(2), enc = new TextEncoder(), parts = [], offsets = [];
  let length = 0; const push = x => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); length += b.length; };
  const obj = (n, body, stream) => { offsets[n] = length; push(`${n} 0 obj\n${body}\n`); if (stream) { push("stream\n"); push(stream); push("\nendstream\n"); } push("endobj\n"); };
  // the second line's four bytes over 127 tell a reader the file holds binary data; written as bytes, not as text
  push("%PDF-1.4\n"); push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
  const content = enc.encode(`q ${W} 0 0 ${H} 0 0 cm /Sheet Do Q`);
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>`);
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  obj(5, `<< /Length ${content.length} >>`, content);
  const d = new Date(), two = n => String(n).padStart(2, "0"), when = `D:${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`;
  obj(6, `<< ${meta.title ? `/Title ${pdfText(meta.title)} ` : ""}${meta.subject ? `/Subject ${pdfText(meta.subject)} ` : ""}${meta.author ? `/Author ${pdfText(meta.author)} ` : ""}/Creator ${pdfText("Xtrůd")} /Producer ${pdfText("Xtrůd drawing sheet")} /CreationDate (${when}) >>`);
  const xref = length;
  push(`xref\n0 7\n0000000000 65535 f \n${offsets.slice(1).map(o => String(o).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size 7 /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
