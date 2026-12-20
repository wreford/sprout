// PULSE's field capture, as host glue (2/apps/pulse.sp): the camera, the GPS fix with how sure it is, the compass heading,
// a small map pin, the phone's signal, a text box that completes as CORE's minutes do, and the add-to-home-screen hint.
// The steps, the record and the outbox are the page's, in Sprout; this only reaches what a page can't (the phone's
// sensors and the browser). The camera, the fix and the compass are 1.0's PULSE's own (pulse/app.js: locate, onOri,
// cardinal, a2hs), made into functions that give back what they found.
const pad = n => String(n).padStart(2, '0');
const zoneOf = d => { const m = -d.getTimezoneOffset(), s = m >= 0 ? '+' : '-', a = Math.abs(m); return `${s}${pad(Math.floor(a / 60))}:${pad(a % 60)}` };
const num = (v, dp) => typeof v === 'number' && isFinite(v) ? +v.toFixed(dp) : undefined;

// ---- the compass: iOS asks once, at a tap (DeviceOrientationEvent.requestPermission); the last heading is kept
let heading = null, headingAcc = null, listening = false;
function onOri(e) {   // 1.0's onOri: iOS gives webkitCompassHeading; others an absolute alpha
  let h = null;
  if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) { h = e.webkitCompassHeading; if (typeof e.webkitCompassAccuracy === 'number') headingAcc = e.webkitCompassAccuracy }
  else if (e.absolute && typeof e.alpha === 'number') h = (360 - e.alpha) % 360;
  if (h == null) return;
  const so = (screen.orientation && screen.orientation.angle) || 0;
  heading = (h + so + 360) % 360;
}
function listen() { if (listening) return; listening = true; addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', onOri) }
async function compass() {   // at a tap: permission where it's asked for, then a moment for a first reading
  const D = self.DeviceOrientationEvent;
  if (D && typeof D.requestPermission === 'function') { try { if (await D.requestPermission() !== 'granted') return } catch (e) { return } }
  listen(); for (let i = 0; i < 10 && heading == null; i++) await new Promise(ok => setTimeout(ok, 100));
}
// ---- the fix (1.0's locate): where the phone is, how sure, its height and course if given, when; or why there's none
function locate() {
  return new Promise(ok => {
    if (!navigator.geolocation) return ok({ error: 'This browser has no location service.' });
    navigator.geolocation.getCurrentPosition(p => { const c = p.coords; ok({ latitude: c.latitude, longitude: c.longitude, accuracy: num(c.accuracy, 1), altitude: num(c.altitude, 1), course: num(c.heading, 1), time: new Date(p.timestamp).toISOString(),
      text: `${c.latitude.toFixed(5)}, ${c.longitude.toFixed(5)} ±${c.accuracy < 10 ? c.accuracy.toFixed(1) : Math.round(c.accuracy)} m` }) },
      e => ok({ error: e.code === 1 ? 'Location permission was refused. Allow it for this site in the browser settings, then tap Update.' : e.code === 3 ? 'No GPS fix within 20 seconds. Step outside or near a window and tap Update.' : `Location is not available: ${e.message || 'unknown error'}` }),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  });
}
// a fix and the compass together; the event's fields: latitude, longitude, accuracy (m), altitude, course (the GPS's,
// only while moving), compass and its accuracy (degrees), time (the fix's, UTC), zone (this phone's offset), text (the line
// shown), or error; a field it hasn't is left out
export async function fix() {
  const [g] = await Promise.all([locate(), compass()]), d = new Date();
  const out = { ...g, zone: zoneOf(d), now: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
  if (heading != null) { out.compass = num(heading, 1); if (headingAcc != null) out['compass-accuracy'] = Math.round(headingAcc) }
  for (const k of Object.keys(out)) if (out[k] === undefined || out[k] === null) delete out[k];
  return out;
}
// ---- a photo: the camera (capture: the phone's own, facing out) or a picture; made at most 1024 px as a JPEG data
// address, with its file's name; none when none is taken
export function photo(camera) {
  return new Promise(ok => {
    const f = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    if (camera) f.setAttribute('capture', 'environment');
    // Keep the native chooser attached (iOS), but never leave a hidden input or
    // a pending promise behind when a worker cancels, retakes or leaves it.
    Object.assign(f.style,{position:'fixed',width:'1px',height:'1px',opacity:'0',pointerEvents:'none'});
    f.tabIndex = -1; f.setAttribute('aria-hidden','true');
    let settled = false;
    const done = result => { if (settled) return; settled = true; f.remove(); ok(result) };
    f.oncancel = () => done(null);
    f.onchange = async () => {
      const file = f.files?.[0]; if (!file) return done(null);
      let img, url;
      try {
        // ImageBitmap is fast where supported. Safari/HEIC may only decode via
        // HTMLImageElement; use the same orientation-aware browser decode.
        if (typeof createImageBitmap === 'function') {
          try { img = await createImageBitmap(file,{imageOrientation:'from-image'}) }
          catch { try { img = await createImageBitmap(file) } catch {} }
        }
        if (!img) {
          url = URL.createObjectURL(file);
          img = new Image();
          await new Promise((resolve,reject) => { img.onload=resolve;img.onerror=reject;img.src=url });
        }
        const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
        if(!w||!h) return done(null);
        const k=Math.min(1,1024/Math.max(w,h));
        const c=Object.assign(document.createElement('canvas'),{width:Math.max(1,Math.round(w*k)),height:Math.max(1,Math.round(h*k))});
        c.getContext('2d').drawImage(img,0,0,c.width,c.height);
        done({text:c.toDataURL('image/jpeg',0.72),name:file.name||'photo.jpg'});
      } catch { done(null) }
      finally { img?.close?.(); if(url) URL.revokeObjectURL(url) }
    };
    document.body.append(f);
    try { f.click() } catch { done(null) }
  });
}

// ---- pin [latitude, longitude, accuracy, heading]: a small map, OpenStreetMap's tile under the spot (z 17; light use,
// the browser caches it, attributed), a dot, how sure as a ring, the heading as a wedge; tapped, the map opens. Without a
// signal the tile doesn't come: the pin shows on plain ground, with its numbers.
const W = 160, H = 110, Z = 17, RAD = Math.PI / 180;
export function pin(el, n) {
  const k = JSON.stringify([n.latitude, n.longitude, n.accuracy, n.heading]); if (el._k === k) return; el._k = k;
  const lat = +n.latitude, lon = +n.longitude; if (!isFinite(lat) || !isFinite(lon)) { el.innerHTML = ''; el.removeAttribute('href'); return }
  const size = 256 * 2 ** Z, s = Math.sin(lat * RAD), x = (lon + 180) / 360 * size, y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * size;
  const tx = Math.floor(x / 256), ty = Math.floor(y / 256), px = x - tx * 256, py = y - ty * 256, mpp = 156543.03392 * Math.cos(lat * RAD) / 2 ** Z;
  const r = Math.max(4, Math.min(60, (+n.accuracy || 0) / mpp)), h = +n.heading;
  el.href = `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lon.toFixed(6)}#map=18/${lat.toFixed(6)}/${lon.toFixed(6)}`; el.target = '_blank'; el.rel = 'noopener';
  el.setAttribute('aria-label', `On the map: ${lat.toFixed(5)}, ${lon.toFixed(5)}${isFinite(h) && n.heading !== '' ? `, facing ${Math.round(h)}°` : ''}`);
  // the tiles around the spot, so it sits in the middle
  const left = W / 2 - px, top = H / 2 - py, tiles = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const l = left + dx * 256, t = top + dy * 256; if (l > W || t > H || l + 256 < 0 || t + 256 < 0) continue;
    tiles.push(`<img src="https://tile.openstreetmap.org/${Z}/${tx + dx}/${ty + dy}.png" alt="" style="left:${l}px;top:${t}px" onerror="this.remove()">`) }
  el.innerHTML = `${tiles.join('')}<i class="ring" style="width:${2 * r}px;height:${2 * r}px"></i>${isFinite(h) && n.heading !== '' ? `<i class="wedge" style="transform:translate(-50%,-100%) rotate(${h}deg)"></i>` : ''}<i class="dot"></i><small>© OpenStreetMap</small>`;
}

// ---- signal: the page told when the phone gains or loses its signal, and once as it first draws ([on …, online : true])
export function signal(el, send) { const say = () => send({ ...el._on, online: navigator.onLine }); el._say = say;
  addEventListener('online', () => el.isConnected && say()); addEventListener('offline', () => el.isConnected && say()); setTimeout(say) }

// ---- write: a box that colours and completes what's typed as CORE's minutes do (1.0's complete.js: a record's id, a
// person, a date said as fri or 3 weeks), from what the page knows ([ids : [[id, title, status]], people : [...], today])
let cx = null;
export function write(el, n, send) {
  if (!el._box) { const box = el._box = document.createElement(n.lines > 1 ? 'textarea' : 'input'); if (n.lines > 1) box.rows = n.lines; else box.type = 'text';
    box.className = 'v-text-box'; el.appendChild(box);
    box.onchange = () => send({ ...el._n.on, text: box.value });
    (cx ??= import('./complete.js')).then(C => C.attach(box, { mode: 'notes', get today() { return el._n.known?.today || '' },
      ids: () => (el._n.known?.ids || []).map(r => r[0]), people: () => el._n.known?.people || [],
      person: w => { w = String(w || '').toLowerCase(); return (el._n.known?.people || []).find(p => p.split(' ')[0].toLowerCase() === w) || null },
      rec: id => { const r = (el._n.known?.ids || []).find(x => x[0] === id), s = r && String(r[2] || ''); return r ? { title: r[1] || id, status: s, open: !!s && !/^(Closed|Done|Answered|Approved|Resolved|Issued)$/.test(s) } : null } })).catch(() => {}) }
  const box = el._box; box.placeholder = n.hint || ''; box.setAttribute('aria-label', n.hint || '');
  if (document.activeElement !== box && box.value !== String(n.text ?? '')) { box.value = n.text ?? ''; box.dispatchEvent(new Event('keyup')) }
}

// ---- the add-to-home-screen hint (1.0's a2hs): what to tap on this phone, until it's dismissed (kept, as 1.0 keeps it)
// or the page runs from the home screen
const HINT = 'taskiap.capture.a2hs-dismissed';
let installer = null; globalThis.addEventListener?.('beforeinstallprompt', e => { e.preventDefault(); installer = e; document.querySelectorAll('.v-home-hint .install').forEach(b => { b.hidden = false }) });
export function homeHint(el) {
  if (el._made) return; el._made = 1;
  let gone = false; try { gone = !!localStorage.getItem(HINT) } catch (e) {}
  if (gone || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) { el.hidden = true; return }
  const ua = navigator.userAgent, iOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), share = '<b>Share</b>';
  const how = iOS ? (/CriOS|FxiOS|EdgiOS/.test(ua) ? `On iPhone, tap ${share} (in the address bar or the ⋯ menu), then <b>Add to Home Screen</b>. If it isn't offered in this browser, open this page in Safari and do the same there.` : `Tap ${share} at the bottom of Safari (or beside the address bar), scroll down, then tap <b>Add to Home Screen</b>, then <b>Add</b>. It opens full screen, like an app.`)
    : /Android/.test(ua) ? (/EdgA/.test(ua) ? 'In Edge, tap the <b>⋯</b> menu at the bottom, then <b>Add to phone</b>.' : 'In Chrome, tap the <b>⋮</b> menu at the top right, then <b>Add to Home screen</b> or <b>Install app</b>. In Samsung Internet, use the menu, then <b>Add page to</b>, then <b>Home screen</b>.')
    : `This is made for a phone: open <b>${location.host}${location.pathname}${location.search}</b> on it. On a computer, Chrome and Edge show an install icon at the right of the address bar.`;
  el.innerHTML = `<div class="hint-head"><b>Keep PULSE on the Home Screen</b><button type="button" class="v-button x" aria-label="Dismiss this hint">×</button></div><p>${how}</p><button type="button" class="v-button install"${installer ? '' : ' hidden'}>Install app</button>`;
  el.querySelector('.x').onclick = () => { el.hidden = true; try { localStorage.setItem(HINT, 'true') } catch (e) {} };
  el.querySelector('.install').onclick = () => { if (!installer) return; installer.prompt(); installer.userChoice.then(() => { installer = null; el.hidden = true }) };
}
