// The 4D page's pictures (2/lab/4d-wide.webp and 4d-tall.webp): Harbour Island drawn today in more detail than a
// browser draws it live (three pixels a point; in the detailed look, the water's reflection at full size), shown at
// once while the live 3D loads; and the home's first screen (2/lab/hero-wide.webp and hero-tall.webp; the owner,
// 19DEC2026), the island in the low sun with nothing held marked, its colour lifted a little. Run again when the
// island's model, its look or the demonstration's seed changes (a word after it makes only the pictures whose names
// hold it, e.g. hero):
//   NODE_PATH=/opt/node22/lib/node_modules node tools/fourd/poster.cjs [hero]
// It serves the repo itself, opens 2/lab/4d.html?poster (the island alone, the whole window) and waits until the
// island is drawn and PATH's forecast is settled, so the held pieces and the scenery are as the page shows them. 4D's
// pictures are in the look a new browser gets (stylized, decision 151); the home's stay in the detailed look, with the
// low sun of decision 150, until the owner picks the home's look.
const { chromium } = require('playwright');
const { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../..'), PORT = 8000 + Math.floor(Math.random() * 900);
const SHOTS = [   // the file, the window in points, the picture's size as a share of those (the screens it is shown on), the page's ?poster
  ['4d-wide', 1520, 1000, 1.25, ''],     // a desk: the stage about 850 by 560 points at two pixels a point
  ['4d-tall', 780, 1000, 1.5, ''],       // a phone: the stage about 390 by 500 points at three pixels a point
  ['hero-wide', 1600, 1000, 1.5, 'hero'],   // the home on a desk or a phone held sideways: up to about 1600 points across
  ['hero-tall', 430, 932, 2.5, 'hero'],     // the home on a phone held upright: the whole screen at two and a half pixels a point
].filter(s => !process.argv[2] || s[0].includes(process.argv[2]));

(async () => {
  const server = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(`http://localhost:${PORT}/`); break } catch { await new Promise(r => setTimeout(r, 200)) } }
    const browser = await chromium.launch();
    for (const [name, w, h, scale, look] of SHOTS) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3 }), page = await ctx.newPage();
      if (look === 'hero') await page.addInitScript(() => localStorage.setItem('taskiap.look', 'detailed'));
      page.on('pageerror', e => console.log(name, 'page error', e.message));
      await page.goto(`http://localhost:${PORT}/2/lab/4d.html?poster${look ? '=' + look : ''}`);
      await page.waitForFunction(() => document.body.dataset.drawn && window.fourD?.page.forecast?.settled, null, { timeout: 900000, polling: 1000 });
      await page.evaluate(() => new Promise(r => setTimeout(r, 3000)));   // the shadows and the water drawn again with everything in place
      const png = await page.locator('#stage').screenshot({ type: 'png' });
      // made smaller and written as WebP by the browser itself (no image library needed)
      // the hero's colour lifted (more contrast and colour, the corners a little darker); the 4D page's left as drawn, so the live 3D takes over without a jump
      const out = await page.evaluate(async ([b64, W, H, lift]) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
        const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
        if (lift) g.filter = 'contrast(1.12) saturate(1.3)';
        g.drawImage(img, 0, 0, W, H); g.filter = 'none';
        if (lift) { const v = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H * 0.45, Math.hypot(W, H) * 0.6); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = v; g.fillRect(0, 0, W, H) }
        return c.toDataURL('image/webp', lift ? 0.78 : 0.8).split(',')[1];
      }, [png.toString('base64'), Math.round(w * scale), Math.round(h * scale), look === 'hero']);
      const file = path.join(ROOT, '2/lab', `${name}.webp`); fs.writeFileSync(file, Buffer.from(out, 'base64'));
      console.log(name, Math.round(w * scale) + 'x' + Math.round(h * scale), Math.round(fs.statSync(file).size / 1024) + ' KB');
      await ctx.close();
    }
    await browser.close();
  } finally { server.kill() }
})().catch(e => { console.error(e); process.exit(1) });
