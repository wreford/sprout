// The Site app's two host views (2/apps/site.sp): map, the site from above on OpenStreetMap tiles, and scene, the model
// in 3D (over the same tiles when ground is true). The page says what to show (the anchor, the lot, each element's
// solids and where it stands that day, the laydown, the crane's reach, what is chosen); this only draws it and sends
// back pick with the element tapped. The Earth's math is the engine's (engine/geo.js: one anchor, local metres from it);
// the tiles' math and the map under the model are Xtrůd's (parametricIDE/gis.js); the 3D is three.js, as Xtrůd's
// viewport uses it (MIT, parametricIDE/vendor). Tiles: tile.openstreetmap.org, under its tile usage policy (light use,
// the attribution shown, no bulk download: only the tiles in view are fetched, and the browser caches them).
import { geoOf, localOf } from '../../engine/geo.js';
import { contours, range, heightAt, cutFill } from '../../engine/terrain.js';
import { installGis, loadGis, paintGis, inspectGis } from './site-gis.js';
import { held } from './menu.js';
import { footprintIndex, contourChunks, overlaps } from './site-spatial.js';
import {neutralHex} from './model-palette.js';
import { DENSE_LIMIT,batchable,denseScene,disposeDense,hitId,pickable } from './site-dense.js';

const TILE = 256, MAXZ = 19, RAD = Math.PI / 180;
const tileUrl = (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
const tiles = new Map(), TILE_LIMIT = 128;
function tile(z, x, y, redraw) {
  const k = `${z}/${x}/${y}`; let t = tiles.get(k);
  if (!t) {
    t = new Image(); t.crossOrigin = 'anonymous'; t.listeners = new Set();
    t.onload = () => { for (const f of t.listeners) f(); t.listeners.clear() };
    t.onerror = () => { t.failed = true; t.listeners.clear() };
    t.src = tileUrl(z, x, y);
  } else tiles.delete(k);  // LRU; only the tiles on screen are requested
  tiles.set(k,t);
  if (!t.complete && !t.failed) t.listeners.add(redraw);
  if (tiles.size > TILE_LIMIT) for (const [key,img] of tiles) {
    if (tiles.size <= TILE_LIMIT) break;
    if (img.complete && img !== t) tiles.delete(key);
  }
  return t;
}
// web Mercator: latitude and longitude to world pixels at zoom z, and back
const world = (lat, lon, z) => { const n = TILE * 2 ** z, s = Math.sin(lat * RAD); return [(lon + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n] };
const latLon = (wx, wy, z) => { const n = TILE * 2 ** z; return [Math.atan(Math.sinh(Math.PI * (1 - 2 * wy / n))) / RAD, wx / n * 360 - 180] };
const mpp = (lat, z) => 156543.03392 * Math.cos(lat * RAD) / 2 ** z;   // metres a pixel
const anchorOf = n => ({ latitude: n.anchor[0], longitude: n.anchor[1], turn: n.anchor[2] || 0 });
const ll = (a, x, y) => geoOf(a, x * 1000, -y * 1000);   // site metres (x east, y north) to latitude and longitude
const siteOf = (a, la, lo) => { const [x, z] = localOf(a, la, lo); return [x / 1000, -z / 1000] };   // and back
// the map's layers, each on until turned off (a big site draws faster with fewer)
const LAYERS = [['ground', 'Topo / elevation contours'], ['work', 'Work and its labels'], ['laydown', 'Laydown and crane reach']];
const FILL = { built: 1, 'going-in': 0.85, there: 0.9, later: 0.18, gone: 0 };

// Optional overlay parent surfaces are visual context only. They never take
// an original component ID, selection, inspector entry or detail count.
// LOD3 is optional. Ordinary apps, LOD0-2 and a standalone renderer never
// load its fine model until the user explicitly requests it.
let fineModel=null,fineLoading=null,fineUnavailable=false;
const fineSceneItems=n=>n.fine&&fineModel?fineModel(n):(n.items||[]);
const backdropRows=n=>(n.backdrop||[]).map((it,i)=>({...it,id:'@backdrop/'+(it.id||i),context:true,chosen:false}));
const renderRows=n=>[...backdropRows(n),...fineSceneItems(n)];
export const openXray = (...args) => import('./site-xray.js').then(m=>m.openXray(...args));

export function disposeSiteTree(el) {
  if(!el)return;
  const views=el.matches?.('.v-map,.v-scene')?[el]:el.querySelectorAll?.('.v-map,.v-scene')||[];
  for(const view of views){const u=view._ui;if(!u||u.disposed)continue;u.disposed=true;cancelAnimationFrame(u.frame);u.resize?.disconnect();u.gis?.unwatch?.();
    for(const img of tiles.values())img.listeners?.delete(u.repaint);
    if(u.r){u.ctl.dispose();u.group.traverse(m=>{m.dispose?.();m.geometry?.dispose()});for(const m of u.mats.values())m.dispose();u.toonBands?.dispose();if(u.ground){u.ground.geometry.dispose();u.ground.material.map?.dispose();u.ground.material.dispose()}u.r.dispose();u.r.forceContextLoss()}
    view._ui=null;
  }
}
export function site(el, n, tag, send) {
  el._send = send;el._sitePending=n;
  if(n.fine===true&&!fineModel&&!fineUnavailable){
    fineLoading??=import('./site-fine-model.js').then(m=>{fineModel=typeof m.fineSceneItems==='function'?m.fineSceneItems:null;fineUnavailable=!fineModel},()=>{fineUnavailable=true});
    fineLoading.then(()=>{if(el.isConnected&&el._sitePending===n)site(el,n,tag,send)});
    return;
  }
  el.toggleAttribute('data-fine-unavailable',n.fine===true&&fineUnavailable);
  const key = JSON.stringify(n); if (el._key === key && el._made === tag) return; el._key = key;
  if (el._made !== tag) { el._made = tag; el.innerHTML = ''; el._ui = null }
  (tag === 'map' ? map : scene)(el, n);
}

// ---- the map: north up, pan with a finger or the mouse, pinch or the wheel to zoom, tap a footprint for its record
function map(el, n) {
  const started=performance.now();let u = el._ui;
  if (!u) {
    el.innerHTML = `<canvas class="site-canvas"></canvas><div class="site-credit">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</div><div class="site-tools"><div class="site-btns"><button class="v-button site-measure" type="button" aria-pressed="false">Measure</button><button class="v-button site-cutfill" type="button" aria-pressed="false">Cut and fill</button><button class="v-button site-layers" type="button" aria-expanded="false">Layers</button></div><div class="site-layer-list" hidden>${LAYERS.map(([k, t]) => `<label><input type="checkbox" data-layer="${k}" checked> ${t}</label>`).join('')}</div><div class="site-read" role="status" hidden></div></div>`;
    const c = el.querySelector('canvas'); u = el._ui = { c, z: 20.4, at: null, pts: new Map(), meas: null, off: new Set(), projection: new Map(), frame: 0 };
    u.repaint=()=>paint(el);
    installGis(el, u, u.repaint);
    xrayCanvas(c,u,el.querySelector('.site-btns'), e => { flushMap(el); return mapXray(u,e) });
    el.querySelector('.site-layers').onclick = e => { const l = el.querySelector('.site-layer-list'); l.hidden = !l.hidden; e.currentTarget.setAttribute('aria-expanded', String(!l.hidden)); e.currentTarget.classList.toggle('on', !l.hidden) };
    el.querySelector('.site-layer-list').onchange = e => { const k = e.target.dataset.layer; if (k) { e.target.checked ? u.off.delete(k) : u.off.add(k); paint(el) } };
    el.querySelector('.site-cutfill').onclick = e => { u.cf = !u.cf; e.currentTarget.setAttribute('aria-pressed', String(u.cf)); e.currentTarget.classList.toggle('on', u.cf); paint(el) };
    el.querySelector('.site-measure').onclick = e => { u.meas = u.meas ? null : []; e.currentTarget.textContent = u.meas ? 'Done measuring' : 'Measure'; e.currentTarget.setAttribute('aria-pressed', String(!!u.meas)); e.currentTarget.classList.toggle('on', !!u.meas); paint(el) };
    const fit = () => { const r = el.getBoundingClientRect(), d = Math.min(matchMedia("(pointer: coarse)").matches?1.5:2,devicePixelRatio || 1); u.dpr=d; const w=Math.round(r.width*d),h=Math.round(r.height*d); if(c.width!==w||c.height!==h){c.width=w;c.height=h} place(el); paint(el) };
    u.resize = new ResizeObserver(fit); u.resize.observe(el);
    let moved = 0, pinch = 0;
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); u.pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (u.pts.size === 2) pinch = spread(u.pts) });
    c.addEventListener('pointermove', e => { const p = u.pts.get(e.pointerId); if (!p) { if (probe(el, e)) paint(el); return } const dx = e.clientX - p[0], dy = e.clientY - p[1]; u.pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (u.pts.size === 1) { moved += Math.abs(dx) + Math.abs(dy); u.at[0] -= dx; u.at[1] -= dy; paint(el) }
      else if (u.pts.size === 2) { const s = spread(u.pts); zoomBy(u, Math.log2(s / pinch), mid(u.pts), c); pinch = s; moved = 99; paint(el) } });
    const up = e => { const was = u.pts.has(e.pointerId); u.pts.delete(e.pointerId); if (was && !held() && e.button === 0 && moved < 6 && e.type === 'pointerup') { flushMap(el); if (probe(el, e)) paint(el); else (u.meas ? mark : pick)(el, e) } };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); zoomBy(u, -e.deltaY / 400, [e.clientX, e.clientY], c); paint(el) }, { passive: false });
  }
  const key=n.anchor.join(); if(u.anchorKey!==key){u.anchorKey=key;u.projection.clear();u.at=null;u.footprints=null;u.contourWorld=new WeakMap()}
  const focusKey=String(n.focus||'');if(u.focusKey!==focusKey){u.focusKey=focusKey;u.at=null}
  u.n = n; u.a = anchorOf(n); u.sorted=renderRows(n).sort((p,q)=>p.box[5]-q.box[5]);
  u.footprints=footprintIndex(u.sorted,(x,y)=>projectWorld(u,x,y),u.footprints);
  u.bounds=extent(n,u.a); loadGis(u, n.model || ''); grounds(el, n.model); place(el);
  paint(el);el.dataset.prepareMs=(performance.now()-started).toFixed(1);
}
function place(el) {   // once, when the map has a size: what is drawn fits, a tenth to spare (the island about 2 km), around its middle
  const u = el._ui, r = el.getBoundingClientRect(); if (!u || u.at || !u.n || !r.width || !r.height) return;
  const e = u.bounds || [-25, 25, -25, 25];
  u.z = Math.max(12, Math.min(22, Math.log2(156543.03392 * Math.cos(u.a.latitude * RAD) * Math.min(r.width, r.height) / (1.1 * Math.max(e[1] - e[0], e[3] - e[2])))));
  u.at = world(...ll(u.a, (e[0] + e[1]) / 2, (e[2] + e[3]) / 2), u.z) }
const spread = pts => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 };
const mid = pts => { const [a, b] = [...pts.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
function zoomBy(u, dz, [cx, cy], c) {   // about the point under the fingers or the pointer
  const z = Math.max(12, Math.min(22, u.z + dz)), k = 2 ** (z - u.z), r = c.getBoundingClientRect(), ox = cx - r.left - r.width / 2, oy = cy - r.top - r.height / 2;
  u.at = [(u.at[0] + ox) * k - ox, (u.at[1] + oy) * k - oy]; u.z = z }
// All updates in a browser frame (including tile loads and pinch events) share one repaint.
function paint(el) { const u=el._ui; if(!u||u.disposed||u.frame)return; u.frame=requestAnimationFrame(()=>{u.frame=0;if(el.isConnected&&el._ui===u)paintNow(el)}) }
function flushMap(el) { const u=el._ui; if(u?.frame){cancelAnimationFrame(u.frame);u.frame=0;paintNow(el)} }
function projectWorld(u,x,y) {
  const key=x+','+y;let w=u.projection.get(key);
  if(!w){w=world(...ll(u.a,x,y),0);if(u.projection.size<60000)u.projection.set(key,w)}
  return w;
}
function paintNow(el) {
  const u = el._ui; if (!u?.n || !u.at || !u.c.width || u.disposed) return;
  const started=performance.now(), { c, n, a } = u, g = c.getContext('2d'), d = u.dpr || 1, W = c.width / d, H = c.height / d;
  g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#e8e4d8'; g.fillRect(0, 0, W, H);
  const tz = Math.min(MAXZ, Math.floor(u.z)), k = 2 ** (u.z - tz), x0 = u.at[0] - W / 2, y0 = u.at[1] - H / 2, size = TILE * k, nT = 2 ** tz;
  for (let ty = Math.floor(y0 / size); ty <= Math.floor((y0 + H) / size); ty++) for (let tx = Math.floor(x0 / size); tx <= Math.floor((x0 + W) / size); tx++) {
    if (ty < 0 || ty >= nT) continue; const t = tile(tz, ((tx % nT) + nT) % nT, ty, u.repaint);
    if (t.complete && !t.failed && t.naturalWidth) g.drawImage(t, tx * size - x0, ty * size - y0, size + 0.5, size + 0.5) }
  const scale=2**u.z, project=(x,y)=>projectWorld(u,x,y);
  const viewport=[(x0-4)/scale,(x0+W+4)/scale,(y0-4)/scale,(y0+H+4)/scale];
  const P = (x, y) => {const w=project(x,y);return [w[0]*scale-x0,w[1]*scale-y0]};
  const L = ([la, lo]) => { const w = world(la, lo, u.z); return [w[0] - x0, w[1] - y0] };
  const poly = (pts, fill, stroke, dash) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill() } if (stroke) { g.setLineDash(dash || []); g.strokeStyle = stroke; g.stroke(); g.setLineDash([]) } };
  const rect = b => [P(b[0], b[2]), P(b[1], b[2]), P(b[1], b[3]), P(b[0], b[3])];
  // the ground (decision 146): each surface's contours drawn over what lies at or under its highest height (the lakebed's
  // over the water, the finished grade's over the fill) and under the rest: the lakebed's every metre (each fifth
  // darker, every other one named), the finished grade's every 0.2 m
  const ground = (s) => { const bed = s.kind === 'existing'; if (u.off.has('ground')) return;
    g.save(); g.globalAlpha = u.gis?.topoAlpha ?? 1;
    for (const { level, seg } of s.lines) { const strong = bed ? level % 5 === 0 : Math.round(level * 10) % 10 === 0;
      let cached=u.contourWorld.get(seg);if(!cached){cached=contourChunks(seg,project);u.contourWorld.set(seg,cached)}
      const {coords,chunks}=cached;
      g.beginPath(); for(const {from,end,bounds} of chunks){if(!overlaps(bounds,viewport))continue;
        for (let i=from;i<end;i+=4) { const ax=coords[i]*scale-x0,ay=coords[i+1]*scale-y0,bx=coords[i+2]*scale-x0,by=coords[i+3]*scale-y0;
          if((ax<0&&bx<0)||(ax>W&&bx>W)||(ay<0&&by<0)||(ay>H&&by>H))continue;
          g.moveTo(ax,ay);g.lineTo(bx,by) }}
      g.setLineDash([]); g.lineWidth = strong ? 1.6 : 0.8; g.strokeStyle = bed ? (strong ? 'rgba(14,52,92,0.8)' : 'rgba(14,52,92,0.45)') : (strong ? 'rgba(122,86,30,0.8)' : 'rgba(122,86,30,0.45)'); g.stroke();
      if (bed && level % 2 === 0) { const k = 4 * Math.floor(seg.length / 8); label(g, `${level} m`, ...P(seg[k], seg[k + 1]), '#0e345c') } } g.restore(); };
  const surfaces = [...(u.ground || [])].sort((p, q) => p.top - q.top);
  g.lineWidth = 2; poly((n.lot || []).map(L), 'rgba(255,255,255,0.25)', '#7a2e8c', [8, 5]);   // the lot
  paintGis(u, g, P);
  u.hits = [];
  const visible=u.off.has('work')?[]:u.footprints.visible(viewport);
  let previous=-1,it=null,pick=null,f=0,painted=0;
  // Visible footprints retain the original sorted item/solid order. Use the
  // exact projected quadrilateral for painting and for the pointer hit.
  for(const entry of visible){
    if(entry.row!==previous){
      g.globalAlpha=1;previous=entry.row;it=u.sorted[entry.row];f=FILL[it.state]??1;
      while(surfaces.length&&it.box[5]>surfaces[0].top)ground(surfaces.shift());
      if(!f){pick=null;continue}
      pick=[];if(pickable(it))u.hits.push([it,pick]);g.globalAlpha=f;g.lineWidth=it.chosen?3:1;
    }
    if(!pick)continue;
    const q=entry.q.map(w=>[w[0]*scale-x0,w[1]*scale-y0]);
    poly(q,neutralHex(it.colour),it.chosen?'#1d1d1d':!it.context&&it.state==='going-in'?'#d2691e':'rgba(0,0,0,0.45)',it.state==='later'?[3,3]:null);
    if(pickable(it))pick.push(q);if(!it.context)painted++;
  }
  g.globalAlpha=1;
  const contextShapes=backdropRows(n).reduce((s,it)=>s+(it.shapes?.length||0),0);
  el.dataset.contextShapes=String(contextShapes);el.dataset.totalShapes=String(u.footprints.entries.length-contextShapes);el.dataset.visibleShapes=String(painted);
  surfaces.forEach(ground);
  // A CWA is identified by actual WBS links, not a guessed polygon. Outline the model envelopes.
  if(n.cwa && !u.off.has('work')) {
    const boundary=u.bounds;
    if(boundary){g.lineWidth=2;poly(rect(boundary),null,'#007e8e',[8,4]);label(g,'Linked model extents',...centre(rect(boundary)),'#005f70')}
  }

  if (u.cf) cutAndFill(u, g, P);   // over what is built, which stands on it
  if (!u.off.has('work')) for (const it of n.items || []) if (['built', 'going-in'].includes(it.state) && /trailer-|Crane/.test(it.label)) { const s0 = it.shapes?.[0], [cx, cy] = centre(rect(Array.isArray(s0) ? s0 : it.box)); label(g, it.label, cx, cy, '#1d1d1d') }
  // over a site: the laydown that day and the crane's reach
  if (!u.off.has('laydown')) for (const r of n.areas || []) { poly(rect(r.box), 'rgba(110,90,160,0.22)', '#5b4a8a', [4, 3]); label(g, r.label, ...centre(rect(r.box)), '#3d3160') }
  (u.off.has('laydown') ? [] : n.rings || []).forEach((r, i) => { const m = mpp(a.latitude, u.z), [cx, cy] = P(r.x, r.y), t = (i ? -60 : -120) * RAD; g.beginPath(); g.arc(cx, cy, r.r / m, 0, 2 * Math.PI); g.setLineDash([6, 4]); g.strokeStyle = '#b06a00'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]); label(g, r.label, cx + Math.cos(t) * r.r / m, cy + Math.sin(t) * r.r / m - 8, '#7a4a00') });
  // north arrow (the map is north up) and a scale bar of a round length
  g.save(); g.translate(W - 28, 34); g.fillStyle = '#1d1d1d'; g.beginPath(); g.moveTo(0, -18); g.lineTo(8, 8); g.lineTo(0, 3); g.lineTo(-8, 8); g.closePath(); g.fill(); g.font = 'bold 12px system-ui'; g.textAlign = 'center'; g.fillText('N', 0, 22); g.restore();
  const m = mpp(a.latitude, u.z), want = 100 * m, nice = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find(v => v >= want / 2) || 1000, px = nice / m;
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(8, H - 30, px + 50, 22); g.fillStyle = '#1d1d1d'; g.fillRect(14, H - 16, px, 3); g.fillRect(14, H - 22, 2, 9); g.fillRect(14 + px - 2, H - 22, 2, 9);
  g.font = '12px system-ui'; g.textAlign = 'left'; g.fillText(`${nice} m`, 20 + px, H - 13);
  if (u.ground?.length && !u.off.has('ground')) { const t = 'Contours: lakebed every 1 m, finished grade every 0.2 m', w = g.measureText(t).width, beside = px + 88 + w < W - 230, x = beside ? px + 74 : 8, y = beside ? H - 30 : H - 56; g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x, y, w + 14, 22); g.fillStyle = '#1d1d1d'; g.fillText(t, x + 7, y + 17) }   // beside the scale bar, or above it on a narrow map: clear of the map's credit
  measured(el, g, P); profile(u, g, W, H, el.querySelector('.site-read'));
  el.dataset.ms=(performance.now()-started).toFixed(1);el.dataset.paints=String((+el.dataset.paints||0)+1);
}
// the site's surfaces (records of kind surfaces for the page's model), read from the store once a model, and their
// contour lines worked out by the engine (engine/terrain.js), kept for the tab
const grounded = new Map();
function grounds(el, model) {
  const u = el._ui; if (!model) { u.ground = null; return }
  if (!grounded.has(model)) grounded.set(model, import('./store.js').then(S => S.list('surfaces')).then(all => all.filter(s => s.model === model).map(s => ({ kind: s.kind, top: s.kind === 'existing' ? 0 : range(s)[1], lines: contours(s, s.kind === 'existing' ? 1 : 0.2), s }))).catch(() => []));
  grounded.get(model).then(g => { if (el._ui === u && u.n?.model === model && u.ground !== g) { u.ground = g; paint(el) } });
}
const centre = q => [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
function label(g, t, x, y, colour) { g.font = '12px system-ui'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.strokeText(t, x, y + 4); g.fillStyle = colour; g.fillText(t, x, y + 4) }
const beamBox = s => { const [a, b] = [s.from, s.to], h = s.size / 2; return [Math.min(a[0], b[0]) - h, Math.max(a[0], b[0]) + h, Math.min(a[1], b[1]) - h, Math.max(a[1], b[1]) + h, Math.min(a[2], b[2]), Math.max(a[2], b[2])] };
const inside = ([x, y], q) => { let r = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) r = !r; return r };
// ---- Measure (2D and 2.5D): tap points on the map for each leg's length, the length in all, the area inside three or
// more, and the ground's height at the last point on each of the site's surfaces (engine/terrain.js heightAt); only
// looking, nothing is kept. Lengths in the site's own flat metres (geo.js: good to centimetres across a site)
function mark(el, e) {
  const u = el._ui, r = u.c.getBoundingClientRect(), wx = u.at[0] - r.width / 2 + e.clientX - r.left, wy = u.at[1] - r.height / 2 + e.clientY - r.top;
  u.meas.push(siteOf(u.a, ...latLon(wx, wy, u.z))); u.probe = null; paint(el);
}
const metres = d => `${d < 100 ? d.toFixed(1) : Math.round(d).toLocaleString('en-CA')} m`;
const areaOf = q => Math.abs(q.reduce((t, p, i) => { const n = q[(i + 1) % q.length]; return t + p[0] * n[1] - n[0] * p[1] }, 0)) / 2;
function measured(el, g, P) {
  const u = el._ui, q = u.meas, out = el.querySelector('.site-read'), vol = u.cf ? volumes(u, q && q.length > 2 ? q : null) : ''; out.hidden = !q && !vol; if (!q) { out.textContent = vol; return }
  const legs = q.slice(1).map((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1])), all = legs.reduce((t, d) => t + d, 0), shut = q.length > 2, area = shut ? areaOf(q) : 0;
  const pts = q.map(p => P(...p));
  if (shut) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = 'rgba(29,29,29,0.12)'; g.fill(); g.beginPath(); g.moveTo(...pts.at(-1)); g.lineTo(...pts[0]); g.setLineDash([5, 4]); g.lineWidth = 1.5; g.strokeStyle = '#1d1d1d'; g.stroke(); g.setLineDash([]) }
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#1d1d1d'; g.stroke();
  for (const p of pts) { g.beginPath(); g.arc(...p, 4, 0, 2 * Math.PI); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#1d1d1d'; g.stroke() }
  legs.forEach((d, i) => label(g, metres(d), (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2 - 10, '#1d1d1d'));
  const last = q.at(-1), heights = last ? (u.ground || []).map(s => [s.kind === 'existing' ? 'lakebed' : 'finished grade', heightAt(s.s, ...last)]).filter(([, h]) => h != null) : [];
  out.textContent = !q.length ? `Tap the map to add points.${vol ? ` ${vol}` : ''}`
    : `${q.length} ${q.length === 1 ? 'point' : 'points'}${legs.length ? `: ${metres(all)}${shut ? ` along, ${area < 10000 ? `${Math.round(area).toLocaleString('en-CA')} m²` : `${(area / 10000).toFixed(2)} ha`} inside` : ''}` : ''}.`
      + (heights.length ? ` Ground at the last: ${heights.map(([k, h]) => `${k} ${h.toFixed(1)} m`).join(', ')}.` : '') + (vol ? ` ${vol}` : '');
}
// ---- the ground profile (2.5D): along what's measured, the lakebed and the finished grade (each surface's height every
// so far, heightAt) as two lines over the length, the water's datum dashed, each line named at its end; the pointer on it,
// or a tap, reads one place. In a white box on the map, as the scale bar is, in two colours checked for colour-blind reading
const PROFILE = [[true, 'lakebed', '#1f5fa8'], [false, 'finished grade', '#a8641a']], STEPS = 160;
function profile(u, g, W, H, out) {
  const q = u.meas; u.prof = null; if (!q || q.length < 2 || !u.ground?.length) return;
  const legs = q.slice(1).map((p, i) => Math.hypot(p[0] - q[i][0], p[1] - q[i][1])), all = legs.reduce((t, d) => t + d, 0); if (!all) return;
  const along = d => { let i = 0; while (i < legs.length - 1 && d > legs[i]) d -= legs[i++]; const f = legs[i] ? Math.min(1, d / legs[i]) : 0; return [q[i][0] + (q[i + 1][0] - q[i][0]) * f, q[i][1] + (q[i + 1][1] - q[i][1]) * f] };
  const spots = Array.from({ length: STEPS + 1 }, (_, k) => along(all * k / STEPS));
  const lines = PROFILE.map(([bed, name, colour]) => ({ name, colour, h: spots.map(p => u.ground.filter(s => (s.kind === 'existing') === bed).map(s => heightAt(s.s, ...p)).find(v => v != null) ?? null) })).filter(l => l.h.some(v => v != null));
  if (!lines.length) return;
  const vs = lines.flatMap(l => l.h).filter(v => v != null), lo = Math.floor(Math.min(0, ...vs)), hi = Math.ceil(Math.max(0, ...vs)) || 1;
  const bh = Math.min(120, Math.round(H * 0.24)), box = [8, H - 68 - bh, W - 16, bh], x0 = box[0] + 44, x1 = box[0] + box[2] - 92, y0 = box[1] + 22, y1 = box[1] + box[3] - 20;
  const X = k => x0 + (x1 - x0) * k / STEPS, Y = v => y1 - (y1 - y0) * (v - lo) / (hi - lo || 1);
  u.prof = { box, x0, x1, all };
  g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(...box); g.textAlign = 'right';   // in the scale bar's font g.fillStyle = '#5a6270';
  g.fillText(`${hi} m`, x0 - 6, y0 + 4); g.fillText(`${lo} m`, x0 - 6, y1 + 4); g.textAlign = 'left'; g.fillText('0', x0, y1 + 15); g.textAlign = 'right'; g.fillText(metres(all), x1, y1 + 15);
  g.beginPath(); g.moveTo(x0, Y(0)); g.lineTo(x1, Y(0)); g.setLineDash([4, 4]); g.lineWidth = 1; g.strokeStyle = '#a3b1c4'; g.stroke(); g.setLineDash([]);
  const ends = [];
  for (const l of lines) { g.beginPath(); let on = false, last = null; l.h.forEach((v, k) => { if (v == null) { on = false; return } on ? g.lineTo(X(k), Y(v)) : g.moveTo(X(k), Y(v)); on = true; last = [X(k), Y(v)] });
    g.lineWidth = 2; g.strokeStyle = l.colour; g.stroke(); if (last) ends.push([l.name, last[1]]) }
  if (ends.length === 2 && Math.abs(ends[0][1] - ends[1][1]) < 14) { const m = (ends[0][1] + ends[1][1]) / 2, up = ends[0][1] <= ends[1][1] ? 0 : 1; ends[up][1] = m - 7; ends[1 - up][1] = m + 7 }
  g.textAlign = 'left'; g.fillStyle = '#1c1f24'; for (const [name, y] of ends) g.fillText(name, x1 + 6, y + 4);
  if (u.probe != null) { const k = u.probe, x = X(k); g.beginPath(); g.moveTo(x, y0 - 4); g.lineTo(x, y1); g.lineWidth = 1; g.strokeStyle = '#5a6270'; g.stroke();
    const said = lines.filter(l => l.h[k] != null).map(l => { g.beginPath(); g.arc(x, Y(l.h[k]), 4, 0, 2 * Math.PI); g.fillStyle = l.colour; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); return `${l.name} ${l.h[k].toFixed(1)} m` });
    const read = `${metres(all * k / STEPS)} along: ${said.join(', ') || 'no ground known'}`; g.fillStyle = '#1c1f24'; g.textAlign = 'left'; g.fillText(read, box[0] + 8, box[1] + 14); out.textContent += ` Profile at ${read}.` }
  else { g.fillStyle = '#5a6270'; g.textAlign = 'left'; g.fillText('Ground along the line (tap it to read a place)', box[0] + 8, box[1] + 14) }
}
function probe(el, e) {   // the pointer or a tap on the profile: the place it's over, read; false when it isn't on it
  const u = el._ui, f = u.prof; if (!f) return false; const r = u.c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, [bx, by, bw, bh] = f.box;
  if (x < bx || x > bx + bw || y < by || y > by + bh) return false;
  u.probe = Math.max(0, Math.min(STEPS, Math.round((x - f.x0) / (f.x1 - f.x0) * STEPS))); return true;
}
// ---- Cut and fill (2.5D): each design surface against the lakebed as surveyed, a square for each of its grid points
// coloured by how far the design is above it (fill, brown) or below it (cut or dredged, violet), deeper the stronger;
// with the engine's volumes (cutFill): over all of it, or inside the shape measured
function cutAndFill(u, g, P) {
  const bed = u.ground?.find(s => s.kind === 'existing')?.s; if (!bed) return;
  for (const { s, kind } of u.ground) { if (kind === 'existing') continue; const h = s.step * 0.51;   // a hair over half, so no seams
    for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) { const v = s.z[j * s.nx + i]; if (v == null) continue;
      const x = s.origin[0] + i * s.step, y = s.origin[1] + j * s.step, b = heightAt(bed, x, y); if (b == null) continue;
      const d = v / 10 - b, a = 0.12 + 0.5 * Math.min(1, Math.abs(d) / 12), q = [P(x - h, y - h), P(x + h, y - h), P(x + h, y + h), P(x - h, y + h)];
      g.beginPath(); q.forEach((p, k) => k ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = d >= 0 ? `rgba(150,90,30,${a})` : `rgba(90,60,170,${a})`; g.fill() } }
}
const m3 = v => v >= 1e6 ? `${(v / 1e6).toFixed(2)} million m³` : `${Math.round(v).toLocaleString('en-CA')} m³`;
function volumes(u, shape) {
  const bed = u.ground?.find(s => s.kind === 'existing')?.s; if (!bed) return '';
  const t = u.ground.filter(s => s.kind !== 'existing').map(s => cutFill(bed, s.s, shape ? (x, y) => inside([x, y], shape) : null)).reduce((a, b) => ({ fill: a.fill + b.fill, cut: a.cut + b.cut, area: a.area + b.area }), { fill: 0, cut: 0, area: 0 });
  if (!t.area) return shape ? 'No design grade inside the shape.' : '';
  return `${shape ? 'Inside the shape' : 'From the lakebed as surveyed to the design'}: fill ${m3(t.fill)} (brown), cut ${m3(t.cut)} (violet), over ${(t.area / 1e4).toFixed(1)} ha.`;
}
function xrayCanvas(canvas,u,toolbar,hit) {
  const selected=()=>u.n?.items?.find(x=>x.chosen);
  const target=(item, type='element')=>({model:u.n?.model,project:u.n?.project,date:u.n?.date,id:item?.id,label:item?.label,type});
  canvas.tabIndex=0;canvas.setAttribute('aria-label','SITE view. Use the context menu for X-ray, or select a component and press the X-ray button.');
  canvas._siteXrayTarget=e=>{
    const at=e && 'clientX' in e && (e.clientX||e.clientY) ? hit(e) : null;
    return target(at?.item||(!at&&selected()),at?.type);
  };
  const b=Object.assign(document.createElement('button'),{type:'button',className:'v-button site-xray-button',textContent:'X-ray',title:'See the selected record’s project relationships'});
  b.onclick=()=>openXray(target(selected()),b);toolbar.append(b);
}
function mapXray(u,e){
  const r=u.c.getBoundingClientRect(),p=[e.clientX-r.left,e.clientY-r.top];
  const bins=(u.hits||[]).filter(([it,shapes])=>it.state!=='later'&&it.box[1]-it.box[0]<1500&&shapes.some(q=>inside(p,q)));
  const site=u.at&&siteOf(u.a,...latLon(u.at[0]+p[0]-r.width/2,u.at[1]+p[1]-r.height/2,u.z));
  const a=site&&!u.off.has('laydown')&&(u.n.areas||[]).find(({box:b})=>site[0]>=b[0]&&site[0]<=b[1]&&site[1]>=b[2]&&site[1]<=b[3]);
  // A discreet component beats a planning area; the marked area beats a
  // large base slab, then the visible topmost component wins.
  const small=bins.findLast(([it])=>it.box[1]-it.box[0]<30);
  if(small)return {item:small[0],type:'element'};
  if(a)return {item:a,type:'area'};
  return {item:bins.at(-1)?.[0],type:'element'};
}
function pick(el, e) {   // the highest element under the tap (the upper office over the lower), else nothing chosen
  const u = el._ui, r = u.c.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top];
  const coords = siteOf(u.a, ...latLon(u.at[0] + p[0] - r.width / 2, u.at[1] + p[1] - r.height / 2, u.z));
  if (inspectGis(u, e, coords)) return;
  const hit = [...u.hits].reverse().find(([it, qs]) => it.state !== 'later' && qs.some(q => inside(p, q)) && it.box[1] - it.box[0] < 30);
  el._send({ ...u.n.on, is: hit ? hit[0].id : '' });
}

// ---- the scene: three.js, orbit and zoom (a finger turns it, two pinch and pan), tap a component for its record
let THREE = null;
async function three() { return THREE ??= await import('../../parametricIDE/vendor/three.min.js') }
function scene(el, n) {
  if (!el._ui) { const u=el._ui = { pending: n }; el.innerHTML = `<div class="site-gl"></div><div class="site-credit"></div>`;
    three().then(T => {if(!u.disposed&&el._ui===u)build(el,T)}).catch(e => { if(u.disposed)return; el.querySelector('.site-gl').textContent = 'This browser has no WebGL, so the model can\'t be drawn: the map shows the site.'; console.warn(e) }); return }
  el._ui.pending = n; if (el._ui.ready) fill(el);
}
function build(el, T) {
  const u = el._ui, box = el.querySelector('.site-gl'), r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(matchMedia("(pointer: coarse)").matches?1.25:2, devicePixelRatio || 1)); box.appendChild(r.domElement);
  const sc = new T.Scene(); sc.background = new T.Color(0xe3e5e5);
  const cam = new T.PerspectiveCamera(40, 1, 0.5, 2000);   // placed by fill, to fit what is drawn
  const ctl = new T.OrbitControls(cam, r.domElement); ctl.maxPolarAngle = Math.PI / 2.05; ctl.enableDamping = false;
  sc.add(new T.HemisphereLight(0xffffff, 0x959595, 1.6)); const sun = new T.DirectionalLight(0xffffff, 1.8); sun.position.set(-30, 60, 20); sc.add(sun);
  const group = new T.Group(); sc.add(group);
  const toonBands=new T.DataTexture(new Uint8Array([135,166,194,222,255]),5,1,T.RedFormat);toonBands.minFilter=toonBands.magFilter=T.NearestFilter;toonBands.needsUpdate=true;
  Object.assign(u, { T, r, sc, cam, ctl, group, toonBands, ready: true, items:new Map(), mats:new Map(), extras:[], frame:0, geometryBuilds:0 });
  const draw = () => { if(u.frame||u.disposed)return; u.frame=requestAnimationFrame(()=>{
    u.frame=0;if(u.disposed||!el.isConnected)return;const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
    if(r.domElement.width!==Math.round(w*r.getPixelRatio())||r.domElement.height!==Math.round(h*r.getPixelRatio())){r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
    const t0=performance.now();r.render(sc,cam);el.dataset.ms=(performance.now()-t0).toFixed(1);
    el.dataset.geometryBuilds=String(u.geometryBuilds);el.dataset.drawCalls=String(r.info.render.calls);
  }) };
  u.draw=draw;ctl.addEventListener('change',draw);u.resize=new ResizeObserver(draw);u.resize.observe(box);
  const tools=Object.assign(document.createElement('div'),{className:'site-scene-tools'});el.append(tools);
  const cast=(e,area=false)=>{
    const b = r.domElement.getBoundingClientRect(), ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1), cam);
    return ray.intersectObjects(group.children.filter(m => m.visible && (m.userData.id || m.userData.pickable || area&&m.userData.area)), false);
  };
  xrayCanvas(r.domElement,u,tools,e=>{
    const hits=cast(e,true);
    for(const hit of hits){
      const o=hit.object;if(o.userData.area)return {item:o.userData.area,type:'area'};
      const it=u.byId?.get(hitId(hit));
      if(it&&it.box[1]-it.box[0]<1500)return {item:it,type:'element'};
    }
    return {type:'element'};
  });
  const fitButton=Object.assign(document.createElement('button'),{type:'button',className:'v-button site-fit-extent',textContent:'Fit all',title:'Fit the whole model including offshore links'});
  fitButton.hidden=true;fitButton.onclick=()=>{u.fitAll=!u.fitAll;fitScene(el,true);u.draw?.()};tools.append(fitButton);u.fitButton=fitButton;
  let down = null; r.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY] });
  r.domElement.addEventListener('pointerup', e => { const p=down;down=null;
    if (!p || held() || e.button!==0 || Math.hypot(e.clientX-p[0],e.clientY-p[1])>6) return;
    const hit=cast(e)[0];el._send({ ...u.n.on,is:hitId(hit) });
  });
  fill(el);
}
// site metres (x east, y north, z up) to the scene's (x east, y up, z south), as Xtrůd's viewport has plan north at -Z
const V = (T, x, y, z) => new T.Vector3(x, z, -y);
function fill(el) {
  const started=performance.now(),u = el._ui, { T, group } = u, n = u.n = u.pending, a = anchorOf(n);
  const mats=u.mats, mat = (colour, f, line) => { const k = colour + ' ' + f + ' ' + line, o = { color: colour, transparent: f < 1, opacity: f, depthWrite: f >= 0.5 }; if (!mats.has(k)) mats.set(k, line === true ? new T.LineBasicMaterial(o) : line === 'flat' ? new T.MeshBasicMaterial({ ...o, side: T.DoubleSide }) : new T.MeshToonMaterial({...o,gradientMap:u.toonBands,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1})); return mats.get(k) };
  const remove=m=>{group.remove(m);m.geometry.dispose()};
  const items=renderRows(n),seen=new Set();
  u.byId=new Map((n.items||[]).map(it=>[it.id,it]));
  const eligible=items.filter(batchable),size=eligible.reduce((s,it)=>s+(it.shapes?.length||0),0),batched=size>=DENSE_LIMIT;
  if(batched){u.dense=denseScene(T,group,eligible,mat,u.dense);if(u.dense.fresh)u.geometryBuilds+=u.dense.built}
  else if(u.dense){disposeDense(group,u.dense);u.dense=null}
  el.dataset.contextShapes=String(items.filter(it=>it.context).reduce((s,it)=>s+(it.shapes?.length||0),0));
  el.dataset.totalShapes=String(items.filter(it=>!it.context).reduce((s,it)=>s+(it.shapes?.length||0),0));el.dataset.batchedShapes=String(u.dense?.shapes||0);
  for (const it of items) {
    if(batched&&batchable(it))continue;
    seen.add(it.id);
    const signature=JSON.stringify(it.shapes||[]), f=FILL[it.state]??1;
    let row=u.items.get(it.id);
    if(row&&row.signature!==signature){for(const {m,edge} of row.shapes){remove(m);if(edge)remove(edge)}u.items.delete(it.id);row=null}
    if(!row&&!f)continue;
    if(!row){row={signature,shapes:[]};u.items.set(it.id,row);
      for(const s of it.shapes||[]){
        let m;
        if(Array.isArray(s)){m=new T.Mesh(new T.BoxGeometry(Math.max(.02,s[1]-s[0]),Math.max(.02,s[5]-s[4]),Math.max(.02,s[3]-s[2])),mat(neutralHex(it.colour),f));m.position.copy(V(T,(s[0]+s[1])/2,(s[2]+s[3])/2,(s[4]+s[5])/2))}
        else {const p=V(T,...s.from),q=V(T,...s.to),len=p.distanceTo(q);m=new T.Mesh(new T.BoxGeometry(s.size,s.size,len),mat(neutralHex(it.colour),f));m.position.copy(p.clone().add(q).multiplyScalar(.5));m.lookAt(q)}
        m.matrixAutoUpdate=false;m.updateMatrix();group.add(m);row.shapes.push({m,edge:null});u.geometryBuilds++;
      }
    }
    for(const shape of row.shapes){const {m}=shape;m.visible=!!f;m.material=mat(neutralHex(it.colour),f);m.userData.id=pickable(it)?it.id:'';
      const outlined=!!f&&!it.context&&it.state!=='later',edgeColour=it.chosen?0x111111:it.state==='going-in'?0xd2691e:0x454747,edgeAlpha=it.chosen||it.state==='going-in'?1:.55;
      if(outlined&&!shape.edge){const edge=shape.edge=new T.LineSegments(new T.EdgesGeometry(m.geometry),mat(edgeColour,edgeAlpha,true));edge.position.copy(m.position);edge.quaternion.copy(m.quaternion);edge.matrixAutoUpdate=false;edge.updateMatrix();group.add(edge)}
      if(shape.edge){shape.edge.visible=outlined;if(outlined)shape.edge.material=mat(edgeColour,edgeAlpha,true)}
    }
  }
  for(const [id,row] of u.items)if(!seen.has(id)){for(const {m,edge} of row.shapes){remove(m);if(edge)remove(edge)}u.items.delete(id)}
  const cwaBounds=n.cwa?extent(n,a):null;
  const extraKey=JSON.stringify([n.anchor,n.areas,n.rings,n.lot,cwaBounds]);
  if(extraKey!==u.extraKey){
    u.extraKey=extraKey;for(const m of u.extras)remove(m);u.extras=[];
    const extra=m=>{group.add(m);u.extras.push(m)};
    for(const r of n.areas||[]){const b=r.box,m=new T.Mesh(new T.PlaneGeometry(b[1]-b[0],b[3]-b[2]),mat(0x6e5aa0,.35,'flat'));m.rotation.x=-Math.PI/2;m.position.copy(V(T,(b[0]+b[1])/2,(b[2]+b[3])/2,.03));m.userData.area=r;extra(m)}
    for(const r of n.rings||[]){const m=new T.Mesh(new T.RingGeometry(r.r-.15,r.r+.15,96),mat(0xb06a00,.9,'flat'));m.rotation.x=-Math.PI/2;m.position.copy(V(T,r.x,r.y,.05));extra(m)}
    const lot=(n.lot||[]).map(([la,lo])=>{const d=localXY(a,la,lo);return V(T,d[0],d[1],.06)});
    if(lot.length)extra(new T.LineLoop(new T.BufferGeometry().setFromPoints(lot),mat(0x7a2e8c,1,true)));
    if(cwaBounds){const b=cwaBounds, z=b[4]-.12, pts=[[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]]].map(([x,y])=>V(T,x,y,z));
      const frame=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),mat(0x00bacc,1,true));frame.material.depthTest=false;frame.renderOrder=3;extra(frame)}

  }
  fitScene(el);
  ground(el, n, a);
  el.dataset.prepareMs=(performance.now()-started).toFixed(1);u.draw?.();
}
// A global assembly frontier includes individual segments of the long shore
// links; bounding every segment zooms the useful island away. Frame the core
// using its existing published fill extent; Fit all restores the full corridor.
function fitScene(el,force=false){
 const u=el._ui,{n,T,cam,ctl}=u,a=anchorOf(n);
 const island=n.focus==='#site-assemblies'&&n.backdrop?.find(it=>it.id==='hi-island-fill');
 if(!island)u.fitAll=false;
 if(u.fitButton){u.fitButton.hidden=!island;u.fitButton.textContent=u.fitAll?'Fit island':'Fit all';u.fitButton.title=u.fitAll?'Frame the island workfaces':'Fit all linked model components including shore corridors'}
 let e=extent(n,a);
 if(island&&!u.fitAll){
  const b=island.box,pad=30;
  const hits=(n.items||[]).filter(it=>FILL[it.state]!==0&&it.box[0]<=b[1]+pad&&it.box[1]>=b[0]-pad&&it.box[2]<=b[3]+pad&&it.box[3]>=b[2]-pad);
  e=[b[0]-pad,b[1]+pad,b[2]-pad,b[3]+pad,Math.min(b[4],...hits.map(it=>it.box[4])),Math.max(b[5],...hits.map(it=>it.box[5]))];
 }
 const fitKey=String(n.anchor)+'/'+(n.focus||'')+'/'+(u.fitAll?'all':'core');
 if(e&&(force||u.fitted!==fitKey)){
  u.fitted=fitKey;const diagonal=Math.hypot(e[1]-e[0],e[3]-e[2],e[5]-e[4]);
  const box=el.querySelector('.site-gl'),aspect=(box.clientWidth||1)/(box.clientHeight||1),halfV=cam.fov*Math.PI/360,
   half=Math.min(halfV,Math.atan(Math.tan(halfV)*aspect)),d=n.focus?Math.max(1,.55*diagonal/Math.sin(half)):Math.max(1,diagonal),
   c=V(T,(e[0]+e[1])/2,(e[2]+e[3])/2,n.focus?(e[4]+e[5])/2:e[4]);
  cam.position.copy(c).add(new T.Vector3(1,.8,1).normalize().multiplyScalar(d));cam.near=d/150;cam.far=20*d;cam.updateProjectionMatrix();
  ctl.target.copy(c);ctl.minDistance=10*cam.near;ctl.maxDistance=cam.far/3;ctl.update();
 }
}
// the extent of what is drawn, [x0, x1, y0, y1, z0, z1] in site metres: each element's box and the lot, leaving out an
// element more than 1,500 m across (the island's harbour and shoreline are backdrop: the view fits the island, not the lake;
// its tunnel and gas main, 1.55 km to the shore, are left out too)
function extent(n, a) {
  const bs = (n.items || []).filter(it => FILL[it.state] !== 0 && (n.cwa || (it.box[1] - it.box[0] <= 1500 && it.box[3] - it.box[2] <= 1500))).map(it => it.box);
  for (const [la, lo] of n.lot || []) { const [x, y] = localXY(a, la, lo); bs.push([x, x, y, y, 0, 0]) }
  return bs.length ? [0, 1, 2, 3, 4, 5].map(i => (i % 2 ? Math.max : Math.min)(...bs.map(b => b[i]))) : null;
}
function localXY(a, la, lo) {   // latitude and longitude to site metres, through the anchor (the engine's localOf, in metres)
  const r = 6378137, s = Math.sin(a.latitude * RAD), w = Math.sqrt(1 - 0.00669437999014 * s * s), north = (la - a.latitude) * RAD * r * (1 - 0.00669437999014) / (w * w * w), east = (lo - a.longitude) * RAD * r / w * Math.cos(a.latitude * RAD), t = (a.turn || 0) * RAD;
  return [east * Math.cos(t) - north * Math.sin(t), east * Math.sin(t) + north * Math.cos(t)] }
// the map under the model: Xtrůd's way (gis.js mapAround), the tiles round the anchor drawn into one square picture, laid
// flat under the model, centred on the anchor and turned by its turn; a plain ground when ground is false
async function ground(el, n, a) {
  const u = el._ui, { T } = u, want = n.focus?'none':n.ground ? [a.latitude, a.longitude, a.turn].join() : 'plain'; if (u.groundKey === want) return; u.groundKey = want;
  if (u.ground) { u.sc.remove(u.ground); u.ground.material.map?.dispose(); u.ground.material.dispose(); u.ground.geometry.dispose(); u.ground = null }
  const credit = el.querySelector('.site-credit'); credit.innerHTML = '';
  if(n.focus)return;
  if (!n.ground) { const g = new T.Mesh(new T.CircleGeometry(120, 64), new T.MeshLambertMaterial({ color: 0xcbd0ce })); g.rotation.x = -Math.PI / 2; g.position.y = -0.32; u.sc.add(u.ground = g); u.draw?.(); return }
  const { mapAround } = await import('./gis.js'), metres = 240, m = await mapAround(a, metres, 1024);
  if (u.disposed || u.groundKey !== want) return;
  const tex = new T.CanvasTexture(m.canvas); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const g = new T.Mesh(new T.PlaneGeometry(m.metres, m.metres), new T.MeshBasicMaterial({ map: tex })); g.rotation.x = -Math.PI / 2; g.rotation.z = (a.turn || 0) * RAD; g.position.y = -0.32;
  u.sc.add(u.ground = g); credit.innerHTML = `© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors${m.missing ? ` · ${m.missing} of ${m.total} tiles didn't load` : ''}`; u.draw?.();
}
