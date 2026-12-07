// The browser page (index.html) in headless Chromium (software rendering, the cloud machine: not a phone): the site
// served from its root, the page opened, Run it pressed, and every row read back. node 2/lab/stress/run.js chromium
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
export const about = 'the browser page in headless Chromium (software, not a phone)';
export async function inProcess(say) {
  const root = fileURLToPath(new URL('../../../', import.meta.url)), port = 8700 + Math.floor(Math.random() * 200);
  const server = spawn('python3', ['-m', 'http.server', String(port)], { cwd: root, stdio: 'ignore' });
  const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
  let browser;
  try {
    for (let k = 0; k < 50; k++) { try { await fetch(`http://localhost:${port}/`); break } catch (e) { await new Promise(r => setTimeout(r, 100)) } }
    browser = await chromium.launch({ args: ['--js-flags=--expose-gc'] });
    const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://localhost:${port}/2/lab/stress/index.html`); await page.click('#go');
    await page.waitForFunction(() => document.body.dataset.done !== undefined || /Error/.test(document.body.textContent), null, { timeout: 900000, polling: 1000 });
    const rows = await page.$$eval('#t tbody tr', trs => trs.map(tr => ({ bad: tr.className === 'bad', cells: [...tr.cells].map(td => td.textContent) })));
    const ua = await page.evaluate(() => navigator.userAgent);
    say(`  ${ua} (headless, software rendering, the cloud machine)`);
    for (const r of rows) say(`  ${r.bad ? 'RED ' : ''}${r.cells.join(' | ')}`);
    if (errors.length) say('  page errors: ' + errors.join(' / '));
    return rows.map(r => ({ name: r.cells[1], bad: r.bad, compiled: r.cells[2], referee: r.cells[3], said: r.cells[4], where: 'Chromium ' + ua.match(/Chrome\/([\d.]+)/)?.[1] + ', headless, software' }));
  } finally { await browser?.close(); server.kill() }
}
