// The map under the model, for 2.0's Site: copied from Xtrůd 1.0's GIS (parametricIDE/gis.js, © 2026 TaskIAP, MIT) on 13DEC2026,
// only what Site uses.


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

