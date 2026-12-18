// The 4D page's pictures (2/lab/4d-wide.webp and 4d-tall.webp): Harbour Island drawn today in more detail than a
// browser draws it live (three pixels a point, the water's reflection at full size), shown at once while the live 3D
// loads. Run again when the island's model, its look or the demonstration's seed changes:
//   NODE_PATH=/opt/node22/lib/node_modules node tools/fourd/poster.cjs
// It serves the repo itself, opens 2/lab/4d.html?poster (the island alone, the whole window) and waits until the
// island is drawn and PATH's forecast is settled, so the held pieces and the scenery are as the page shows them.
const { chromium } = require('playwright');
const { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '../..'), PORT = 8000 + Math.floor(Math.random() * 900);
const SHOTS = [   // name, the window in points, the picture's size as a share of those (the screens it is shown on)
  ['wide', 1520, 1000, 1.25],   // a desk: the stage about 850 by 560 points at two pixels a point
  ['tall', 780, 1000, 1.5],     // a phone: the stage about 390 by 500 points at three pixels a point
];

(async () => {
  const server = spawn('python3', ['-m', 'http.server', String(PORT)], { cwd: ROOT, stdio: 'ignore' });
  try {
    for (let i = 0; i < 50; i++) { try { await fetch(`http://localhost:${PORT}/`); break } catch { await new Promise(r => setTimeout(r, 200)) } }
    const browser = await chromium.launch();
    for (const [name, w, h, scale] of SHOTS) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3 }), page = await ctx.newPage();
      page.on('pageerror', e => console.log(name, 'page error', e.message));
      await page.goto(`http://localhost:${PORT}/2/lab/4d.html?poster`);
      await page.waitForFunction(() => document.body.dataset.drawn && window.fourD?.page.forecast?.settled, null, { timeout: 900000, polling: 1000 });
      await page.evaluate(() => new Promise(r => setTimeout(r, 3000)));   // the shadows and the water drawn again with everything in place
      const png = await page.locator('#stage').screenshot({ type: 'png' });
      // made smaller and written as WebP by the browser itself (no image library needed)
      const out = await page.evaluate(async ([b64, W, H]) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
        const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W, H);
        return c.toDataURL('image/webp', 0.8).split(',')[1];
      }, [png.toString('base64'), Math.round(w * scale), Math.round(h * scale)]);
      const file = path.join(ROOT, '2/lab', `4d-${name}.webp`); fs.writeFileSync(file, Buffer.from(out, 'base64'));
      console.log(name, Math.round(w * scale) + 'x' + Math.round(h * scale), Math.round(fs.statSync(file).size / 1024) + ' KB');
      await ctx.close();
    }
    await browser.close();
  } finally { server.kill() }
})().catch(e => { console.error(e); process.exit(1) });
