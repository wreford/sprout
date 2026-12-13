// 2.0's frame, 1.0's look (workspace/look.css): the dark side menu with every app and its icon (1.0's icons), the bar along
// the top with the menu (a phone's), the project picker, Find, the light-or-dark button and the way to 1.0. One list of
// apps: 2/apps/index.html, which the host reads too. A page keeps its own parts (.top, #edit, #app, the footer,
// where the demonstration's one line is); this wraps them. Plain JavaScript, no Sprout: the plain pages wear it as the Sprout apps do.
import { icon } from './icons.js';
const PICKED = 'taskiap.workspace.project', THEME = 'taskiap.workspace.theme';   // CORE's keys: the same project and look in both
const LIST = new URL('../apps/index.html', import.meta.url).href;
// a 2.0 app's icon where its name isn't one of 1.0's
const ICON = { today: 'calendar', minutes: 'meetings', site: 'model', daily: 'weather', 'change-orders': 'changes', 'toolbox-talks': 'announce',
  report: 'reports', path: 'forecast', 'org-chart': 'crew', waiting: 'proposals', calculators: 'tools', parametricIDE: 'xtrud', sqlite: 'sql', editor: 'code', ide: 'customize' };
const iconOf = n => icon(ICON[n] || n);
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const de = document.documentElement, dark = () => de.dataset.theme === 'dark' || (!de.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
try { const t = localStorage.getItem(THEME); if (t) de.dataset.theme = t } catch (e) {}

// which page this is: app.html?name=rfi or rfi.html is rfi, budget.html budget, the SQLite page sqlite, the list apps
const here = (() => { const u = new URL(location.href), f = u.pathname.split('/').filter(Boolean);
  if (f.at(-1) === 'app.html') return u.searchParams.get('name') || ''; if (f.at(-2) === 'sqlite' || f.at(-1) === 'sqlite') return 'sqlite';
  const last = (f.at(-1) || '').replace(/\.html$/, ''); return last === 'index' || last === 'apps' ? 'apps' : last })();
const nameOf = href => { const u = new URL(href, LIST); return u.searchParams.get('name') || (u.pathname.includes('/parametricIDE/') ? 'parametricIDE' : u.pathname.split('/').filter(Boolean).at(-1).replace(/\.html$/, '')) };

const page = document.querySelector('.page'), top = document.querySelector('.top');
const made = document.querySelector('.shell');   // the page as built (tools/prerender): the frame is there already, only wired here
if (page && top) {
  document.body.classList.add('framed');
  const shell = made || Object.assign(document.createElement('div'), { className: 'shell' });
  if (!made) {
    shell.innerHTML = `<aside id="side" aria-label="Apps"><a class="brand" href="${new URL('./', LIST).href}"><span><img class="brandic" alt="" width="28" height="28">Task<b>IAP</b> 2.0</span><small>Sprout apps, one store, this browser</small></a><nav id="nav"></nav></aside><div class="mainwrap"></div>`;
    shell.querySelector('.brandic').setAttribute('src', '/icons/core-64.png');   // set, not written in the HTML: the one-file build maps it as it's set (offline/single.js), before the browser asks for it
    page.before(shell); shell.querySelector('.mainwrap').append(top, page);
    // the bar: its own links go to the menu; Edit (an app's) stays, Find (the host's) comes in before it
    const edit = top.querySelector('#edit'); top.textContent = '';
    top.insertAdjacentHTML('beforeend', `<button id="menu" class="iconbtn" aria-label="Apps" title="Apps">${icon('menu')}</button><label class="proj" hidden><span class="sr">Project</span><select id="project"></select></label>`);
    if (edit) top.append(edit);
    top.insertAdjacentHTML('beforeend', `<span class="sp"></span><a class="btn small one" href="/workspace/" title="TaskIAP 1.0 (CORE), the same records">1.0</a><button id="theme" class="iconbtn">${icon('theme')}</button>`) }
  new ResizeObserver(() => de.style.setProperty('--barh', top.offsetHeight + 'px')).observe(top);   // the bar's height: an app's own bars stick beneath it (tab.css)
  const side = shell.querySelector('#side'), menu = top.querySelector('#menu'), theme = top.querySelector('#theme');
  menu.onclick = e => { e.stopPropagation(); side.classList.toggle('open') };
  document.addEventListener('click', e => { if (side.classList.contains('open') && !side.contains(e.target)) side.classList.remove('open') });
  const label = () => { const t = dark() ? 'Switch to light' : 'Switch to dark'; theme.title = t; theme.setAttribute('aria-label', t) }; label();
  theme.onclick = () => { de.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem(THEME, de.dataset.theme) } catch (e) {} label() };
  // the menu: the list of apps, then 1.0's registers folded (open when one of them is in view), then the tools
  const link = (href, name, text) => `<a href="${esc(href)}"${name === here ? ' class="on" aria-current="page"' : ''}><i>${iconOf(name)}</i><span>${esc(text)}</span></a>`;
  if (!made) fetch(LIST).then(r => r.text()).then(html => {
    const d = new DOMParser().parseFromString(html, 'text/html'), items = sel => [...d.querySelectorAll(`${sel} > li > a:first-child`)].map(a => [new URL(a.getAttribute('href'), LIST).href, nameOf(a.getAttribute('href')), a.textContent]);
    const apps = items('#apps'), regs = items('#registers'), inRegs = regs.some(([, n]) => n === here);
    shell.querySelector('#nav').innerHTML = `<div class="ng"><h4>Apps</h4>${apps.map(a => link(...a)).join('')}</div>`
      + `<details class="ng moreapps"${inRegs ? ' open' : ''}><summary><h4>1.0's registers <small>(${regs.length})</small></h4></summary>${regs.map(a => link(...a)).join('')}</details>`
      + `<div class="ng"><h4>Under the apps</h4>${link(new URL('./', LIST).href, 'apps', 'All apps, described')}${link(new URL('../sqlite/', LIST).href, 'sqlite', 'SQLite')}${link(new URL('../editor/', LIST).href, 'editor', 'Sprout editor')}${link(new URL('../ide/', LIST).href, 'ide', 'Sprout IDE')}<a href="/workspace/"><i>${icon('home')}</i><span>TaskIAP 1.0 (CORE)</span></a></div>`;
  }).catch(() => {});
}

// the project picker, as 1.0 has it: filled when the host says which projects there are (tab.js sends projects); a pick
// is kept as CORE's and the page opens again with it in view
addEventListener('projects', e => projects(e.detail.projects, e.detail.project));
function projects(list, picked) {
  const box = document.querySelector('.top .proj'), s = box?.querySelector('select'); if (!s || !list?.length) return;
  const opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`, ps = list.filter(p => p.kind === 'portfolios'), js = list.filter(p => p.kind === 'projects');
  s.innerHTML = opt('ALL', 'Everything') + (ps.length ? `<optgroup label="Portfolios">${ps.map(p => opt(p.id, p.title)).join('')}</optgroup>` : '') + `<optgroup label="Projects">${js.map(p => opt(p.id, p.title)).join('')}</optgroup>`;
  s.value = list.some(p => p.id === picked) || picked === 'ALL' ? picked : (js[0]?.id ?? 'ALL'); box.hidden = false;
  s.onchange = () => { try { localStorage.setItem(PICKED, s.value) } catch (e) {} const u = new URL(location.href); u.searchParams.delete('project'); location.href = u.href };
}
