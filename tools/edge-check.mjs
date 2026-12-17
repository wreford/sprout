// Edge check for taskiap.com: Chromium with Edge's Windows user agent over the shown pages, then four pages with
// WebAssembly taken away (Edge's Enhanced Security Mode as it blocks it). Read-only: nothing in the repo changes.
//   python3 -m http.server 8897 &  then  NODE_PATH=/opt/node22/lib/node_modules node tools/edge-check.mjs http://localhost:8897/
// One line per page: errors, failed requests and the text of any banner, notice or error element. Exits 0 always.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8897/').replace(/\/?$/, '/');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0';
const PAGES = ['/', '/2/apps/home.html', '/2/apps/rfi.html', '/2/apps/path.html', '/2/apps/schedule.html', '/2/apps/pulse.html', '/2/apps/site.html',
  '/2/sqlite/', '/2/lab/', '/pmp-field-drill/', '/all.html', '/about.html'];
const NO_WASM = ['/2/apps/home.html', '/2/apps/rfi.html', '/2/sqlite/'];   // the old pages (the IDE, the editor, Bloom) are hidden: decision 134
const WAIT = 20000;
const short = (s, n = 140) => String(s).replace(/\s+/g, ' ').trim().slice(0, n);
const rel = u => String(u).replace(BASE, '/');

// the visible text of anything that looks like a banner, a notice or an error, and the status lines
const BANNERS = () => [...new Set([...document.querySelectorAll('[class*="banner"], [class*="notice"], [class*="error"], [role="alert"], [role="status"], #banner, #notes, #msg, .snapnote')]
  .filter(e => (e.checkVisibility ? e.checkVisibility() : !!e.offsetParent) && e.innerText.trim())
  .map(e => e.innerText.replace(/\s+/g, ' ').trim().slice(0, 160)))];
// an app page is settled when its first live view came (data-idle) or it said it could not start
const SETTLED = () => document.body.dataset.idle === '1' || !document.querySelector('#app .opening, #app .snap') || /could not start|didn't open/.test(document.body.innerText);

async function visit(context, path, noWasm) {
  const page = await context.newPage(), errors = [], consoleErrors = [], failed = [];
  page.on('pageerror', e => errors.push(short(e.message)));
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(short(m.text())) });
  page.on('requestfailed', r => failed.push(`${rel(r.url())} (${short(r.failure()?.errorText || '', 40)})`));
  let status = 'ok';
  try {
    const r = await page.goto(BASE + path.replace(/^\//, ''), { waitUntil: 'domcontentloaded', timeout: WAIT });
    if (r && !r.ok()) status = 'HTTP ' + r.status();
    await page.waitForLoadState('networkidle', { timeout: WAIT }).catch(() => {});
    if (/^\/2\/(apps|ide|editor)/.test(path)) await page.waitForFunction(SETTLED, null, { timeout: WAIT }).catch(() => { status = 'app not settled in 20 s' });
  } catch (e) { status = 'failed: ' + short(e.message, 80) }
  const banners = await page.evaluate(BANNERS).catch(() => []);
  const text = noWasm ? await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 400)).catch(() => '') : '';
  await page.close().catch(() => {});
  const line = [`${noWasm ? '[no WebAssembly] ' : ''}${path}`, status,
    `page errors ${errors.length}${errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''}`,
    `console errors ${consoleErrors.length}${consoleErrors.length ? ': ' + consoleErrors.slice(0, 3).join(' | ') : ''}`,
    `failed requests ${failed.length}${failed.length ? ': ' + failed.slice(0, 4).join(', ') : ''}`,
    `banners: ${banners.length ? banners.map(b => JSON.stringify(b)).join(' / ') : 'none'}`].join('  ·  ');
  console.log(line + (noWasm ? `\n    body: ${JSON.stringify(text)}` : ''));
}

const browser = await chromium.launch();
try {
  console.log(`Edge check over ${BASE} (Chromium ${browser.version()}, Edge Windows user agent)\n`);
  const ctx = await browser.newContext({ userAgent: UA, deviceScaleFactor: 1, viewport: { width: 1280, height: 800 } });
  for (const p of PAGES) await visit(ctx, p, false);
  await ctx.close();

  console.log('\nSecond pass: WebAssembly removed from the page and from the host\'s workers (Enhanced Security Mode)\n');
  const ctx2 = await browser.newContext({ userAgent: UA, deviceScaleFactor: 1, viewport: { width: 1280, height: 800 } });
  await ctx2.addInitScript(() => { delete globalThis.WebAssembly });
  // init scripts don't reach workers: the host's worker and the store's get the same line put before their code
  await ctx2.route(/\/host\/(worker|store-worker)\.js(\?.*)?$/, async route => {
    try { const r = await route.fetch(); const body = await r.text();
      await route.fulfill({ status: r.status(), headers: { ...r.headers(), 'content-type': 'text/javascript' }, body: 'delete globalThis.WebAssembly;\n' + body }) }
    catch (e) { await route.continue().catch(() => {}) }
  });
  for (const p of NO_WASM) await visit(ctx2, p, true);
  await ctx2.close();
} catch (e) { console.log('the check itself failed: ' + short(e.stack || e.message, 300)) }
finally { await browser.close().catch(() => {}); process.exitCode = 0 }
