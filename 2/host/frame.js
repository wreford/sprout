// 2.0's frame, 1.0's look (workspace/look.css): the dark side menu with every app and its icon (1.0's icons), the bar along
// the top with the menu (a phone's), Find, the light-or-dark button. One list of
// apps: 2/apps/index.html, which the host reads too. A page keeps its own parts (.top, #edit, #app, the footer,
// where the demonstration's one line is); this wraps them. Plain JavaScript, no Sprout: the plain pages wear it as the Sprout apps do.
import {brandImage} from './brands.js';
import { icon } from './icons.js';
import { GLOSSARY } from './glossary.js';
import { VIEWS, PRIMARY as PRIMARY_KEYS, COMBINED, WORKBENCHES, routeOf, currentContext, viewURL } from './workspace-views.js';
import { CORE_REGISTER_ROUTES, REGISTER_BY_ROUTE, coreKindURL } from './core-directory.js';
const THEME = 'taskiap.workspace.theme';   // CORE's key: the same look in both
const LIST = new URL('../apps/index.html', import.meta.url).href;
// a 2.0 app's icon where its name isn't one of 1.0's
const ICON = { today: 'calendar', minutes: 'meetings', site: 'model', daily: 'weather', 'change-orders': 'changes', 'toolbox-talks': 'announce',
  report: 'reports', path: 'forecast', 'org-chart': 'crew', waiting: 'proposals', calculators: 'tools', parametricIDE: 'xtrud', sqlite: 'sql', editor: 'code', ide: 'customize', 'start-again': 'time',
  notes: 'drawing', bootcamp: 'safety', about: 'help', pack:'packages', rounds:'safety', handoff:'reports', xtrud:'xtrud', 'site-path':'model', 'site-pulse':'pulse', 'site-pack':'packages', 'pulse-path':'schedule', 'rounds-pack':'safety', 'scope-path':'budget' };
// the site beside the apps, in the menu after them: what the front page linked before it opened the project home (the owner, 16DEC2026)
const BESIDE = [['../../index.html#tools', 'films', 'Tool animations'], ['../lab/', 'lab', 'Lab'], ['../../all.html', 'notes', 'Notes'], ['../../pmp-field-drill/', 'bootcamp', 'Bootcamp'], ['../../about.html', 'about', 'About']];
const iconOf = n => icon(ICON[n] || n);
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const de = document.documentElement, dark = () => de.dataset.theme === 'dark' || (!de.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
try { const t = localStorage.getItem(THEME); if (t) de.dataset.theme = t } catch (e) {}

// which page this is: app.html?name=rfi or rfi.html is rfi, budget.html budget, the SQLite page sqlite, the list apps
const here = (() => { const u = new URL(location.href), f = u.pathname.split('/').filter(Boolean);
  if (f.at(-1) === 'app.html') return u.searchParams.get('name') || ''; if (f.at(-2) === 'sqlite' || f.at(-1) === 'sqlite') return 'sqlite';
  const last = (f.at(-1) || '').replace(/\.html$/, ''); return last === 'index' || last === 'apps' ? 'apps' : last })();
const nameOf = href => { const u = new URL(href, LIST); return u.searchParams.get('name') || (u.pathname.includes('/parametricIDE/') ? 'parametricIDE' : u.pathname.split('/').filter(Boolean).at(-1).replace(/\.html$/, '')) };

// One compact launcher for both prerendered pages and shells assembled on demand.
// The source catalogue still owns which links exist; grouping only changes navigation.
const PRIMARY = PRIMARY_KEYS.map(key=>[key,VIEWS[key].label]);
// Project registers belong in CORE; the workbenches and integrated views
// are lenses on those same records, not another collection of apps.
const TOOL_GROUPS = [
  ['Combined views', COMBINED],
  ['Detailed views', WORKBENCHES],
  ['Reporting', ['daily','report','handoff']],
  ['Project tools', ['time', 'calculators', 'waiting', 'portfolio', 'budget', 'metrics', 'charts3d', 'org-chart', 'library']]
];
function arrangeLauncher(nav) {
  if (!nav || nav.dataset.launcher === '8') return;
  const links = [...nav.querySelectorAll('a[href]')];
  if (!links.length) return;
  const groups = links.map(a => ({a, key: routeOf(a.href)==='rounds-pack'?'rounds-pack':routeOf(a.href)==='core-workbench'?'core-workbench':routeOf(a.href)==='xtrud-study'?'xtrud-study':nameOf(a.getAttribute('href')), used: false}));
  // Older prerendered shells may not have the new working app routes yet.
  for (const key of [...PRIMARY_KEYS,...COMBINED,...WORKBENCHES]) {
    if (groups.some(x => x.key === key)) continue;
    const a = Object.assign(document.createElement('a'), {href:new URL(VIEWS[key].path||key+'.html', LIST).href});
    a.innerHTML = `<i>${iconOf(key==='iap-room'?'schedule':key==='core-workbench'?'atlas':['path-controls','schedule-studio'].includes(key)?'path':key==='site-inspect'?'site':key)}</i><span>${esc(VIEWS[key].label)}</span>`;
    if (key === routeOf(location.href)) { a.className='on'; a.setAttribute('aria-current','page') }
    groups.push({a,key,used:false});
  }
  const hasCore = groups.some(x => x.key === 'atlas');
  const take = key => {
    const item = groups.find(x => !x.used && x.key === key);
    if (item) { for (const duplicate of groups.filter(x=>x.key===key)) duplicate.used=true; item.a.dataset.viewKey=key; if(VIEWS[key]){const span=item.a.querySelector('span');if(span)span.textContent=VIEWS[key].label;item.a.title=VIEWS[key].description;}const mark=brandImage(key,30),slot=item.a.querySelector('i');if(mark&&slot){slot.replaceChildren(mark);item.a.classList.add('branded-app')}return item.a }
  };
  const section = document.createElement('div'); section.className = 'launcher';
  const heading = document.createElement('h4'); heading.textContent = 'Tools'; section.append(heading);
  const grid = document.createElement('div'); grid.className = 'launcher-grid';
  for (const [key, label] of PRIMARY) {
    const a = take(key); if (!a) continue;
    const title = a.querySelector('span'); if (title) {
      const old = title.textContent;
      if (!a.title && old !== label) a.title = old;
      title.textContent = label;
    }
    if (key === 'atlas' && CORE_REGISTER_ROUTES.has(here)) { a.classList.add('on'); a.setAttribute('aria-current','location'); }
    if (key === 'iap-room') a.title = 'Interactive planning crew room';
    if (key === 'home') { a.classList.add('launcher-home'); section.append(a) }
    else grid.append(a);
  }
  const lab=take('lab')||Object.assign(document.createElement('a'),{href:'/2/lab/'});
  lab.href='/2/lab/';lab.dataset.viewKey='lab';lab.classList.add('branded-app');lab.replaceChildren(Object.assign(document.createElement('i'),{}),Object.assign(document.createElement('span'),{textContent:'Lab'}));lab.querySelector('i').append(brandImage('lab',30));grid.append(lab);
  section.append(grid);const intros=document.createElement('a');intros.className='launcher-intros';intros.href='/#tools';intros.innerHTML='<span class="launcher-play" aria-hidden="true"></span><span>Tool introductions</span>';section.append(intros);
  const extra = document.createElement('div'); extra.className = 'launcher-tools';
  const add = (label, items) => {
    if (!items.length) return;
    const group = document.createElement('details'); group.className = 'launcher-group';
    const summary = document.createElement('summary'); summary.textContent = label;
    group.append(summary, ...items);
    if (items.some(a => a.matches('.on,[aria-current="page"]'))) group.open = true;
    extra.append(group);
  };
  for (const [label, keys] of TOOL_GROUPS) add(label, keys.map(take).filter(Boolean));
  // The CORE directory exposes every consolidated register, even when it has no records.
  // Unknown links stay visible until explicitly classified; do not silently hide new tools.
  const other = [];
  for (const item of groups) if (!item.used && !['rounds-pack','apps','index','lab'].includes(item.key) && !(hasCore && CORE_REGISTER_ROUTES.has(item.key))) other.push(item.a);
  add('More tools & resources', other);
  nav.replaceChildren(section, extra); nav.dataset.launcher = '8';
}

const page = document.querySelector('.page'), top = document.querySelector('.top');
const made = document.querySelector('.shell');   // the page as built (tools/prerender): the frame is there already, only wired here
if (page && top) {
  document.body.classList.add('framed');
  const shell = made || Object.assign(document.createElement('div'), { className: 'shell' });
  if (!made) {
    shell.innerHTML = `<aside id="side" aria-label="Tools"><a class="brand" href="${new URL('home.html', LIST).href}"><span><img class="brandic" alt="" width="28" height="28">Task<b>IAP</b> <small class="beta">BETA</small></span><small>One store, this browser</small></a><nav id="nav"></nav></aside><div class="mainwrap"></div>`;
    page.before(shell); shell.querySelector('.mainwrap').append(top, page);
    // the bar: its own links go to the menu; Edit (an app's) stays, Find (the host's) comes in before it
    const edit = top.querySelector('#edit'); top.textContent = '';
    top.insertAdjacentHTML('beforeend', `<button id="menu" class="iconbtn" aria-label="Tools" title="Tools">${icon('menu')}</button>`);
    if (edit) top.append(edit);
    top.insertAdjacentHTML('beforeend', `<span class="sp"></span><button id="theme" class="iconbtn">${icon('theme')}</button>`) }
  // Set the shared mark on both generated and live app shells.
  const mark = shell.querySelector('.brandic');
  if (mark?.getAttribute('src') !== '/icons/taskiap-mark.svg') mark?.setAttribute('src', '/icons/taskiap-mark.svg');
  if (here === 'home') {
    const meet = Object.assign(document.createElement('a'), {
      className: 'chip meet-hal', href: new URL('../../index.html?watch=hal#meet-hal', LIST).href,
      textContent: 'Meet HAL'
    });
    top.querySelector('#theme')?.before(meet);
  }
  // A direct old register URL still lands on its working page, with a short return to the CORE type.
  if (CORE_REGISTER_ROUTES.has(here) && !top.querySelector('.core-register-back')) {
    const register = REGISTER_BY_ROUTE.get(here);
    const back = Object.assign(document.createElement('a'), { className:'chip core-register-back', href:new URL(coreKindURL(register.kind),LIST).href, textContent:'‹ CORE' });
    back.setAttribute('aria-label', 'Back to CORE: ' + register.label);
    top.querySelector('#theme')?.before(back);
  }
  new ResizeObserver(() => de.style.setProperty('--barh', top.offsetHeight + 'px')).observe(top);   // the bar's height: an app's own bars stick beneath it (tab.css)
  const side = shell.querySelector('#side'), menu = top.querySelector('#menu'), theme = top.querySelector('#theme');
  side.setAttribute('aria-label','Tools');menu.setAttribute('aria-label','Open tools');menu.title='Tools';
  const narrow = matchMedia('(max-width: 980px)'), mainwrap = shell.querySelector('.mainwrap');
  const close = Object.assign(document.createElement('button'), { className: 'launcher-close', type: 'button', textContent: '×' });
  close.setAttribute('aria-label', 'Close tools'); side.querySelector('.brand').after(close);
  const shade = Object.assign(document.createElement('div'), { className: 'launcher-shade' }); shade.hidden = true; shell.prepend(shade);
  menu.setAttribute('aria-controls', 'side'); menu.setAttribute('aria-expanded', 'false');
  const refreshViewLinks = () => {const context=currentContext();for(const a of side.querySelectorAll('a[data-view-key]')){const key=a.dataset.viewKey;if(!VIEWS[key])continue;const href=viewURL(key,context);if(href){const dest=new URL(href,location.href);a.href=dest.href;a.removeAttribute('aria-disabled');a.title=VIEWS[key].description;}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.title=VIEWS[key].description+' · Harbour Island only';}const active=key===routeOf(location.href);if(!CORE_REGISTER_ROUTES.has(here)){a.classList.toggle('on',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');if(active)a.closest('details')?.setAttribute('open','');}}};
  const setMenu = (open, restore = false) => {
    if(open)refreshViewLinks();
    if(!narrow.matches){side.removeAttribute('role');side.removeAttribute('aria-modal');shell.classList.toggle('launcher-collapsed',!open);side.inert=!open;menu.setAttribute('aria-expanded',String(open));shade.hidden=true;side.classList.remove('open');if(mainwrap)mainwrap.inert=false;return}
    const active = open;
    side.classList.toggle('open', active); shade.hidden = !active;
    menu.setAttribute('aria-expanded', String(active)); side.inert = narrow.matches && !active; if (mainwrap) mainwrap.inert = active;
    if (active) {
      side.setAttribute('role','dialog');side.setAttribute('aria-modal','true');
      close.focus({preventScroll:true});
    } else {
      side.removeAttribute('role');side.removeAttribute('aria-modal');
      if(restore)menu.focus({preventScroll:true});
    }
  };
  setMenu(!narrow.matches);
  menu.onclick = e => { e.stopPropagation(); setMenu(narrow.matches?!side.classList.contains('open'):shell.classList.contains('launcher-collapsed')) };
  close.onclick = () => setMenu(false, true);
  shade.onclick = () => setMenu(false, true);
  document.addEventListener('keydown', e => {
    if(!narrow.matches||!side.classList.contains('open'))return;
    if(e.key==='Escape'){e.preventDefault();setMenu(false,true);return}
    if(e.key!=='Tab')return;
    const focusable=[...side.querySelectorAll('a[href],button:not([disabled]),summary,input:not([disabled]),[tabindex]')]
      .filter(el=>{
        const closed=el.closest('details:not([open])');
        if(closed&&!closed.querySelector(':scope > summary')?.contains(el))return false;
        const box=el.getBoundingClientRect();
        return (el.tabIndex>=0||el.matches('summary:not([tabindex])'))&&box.width>0&&box.height>0&&getComputedStyle(el).visibility==='visible';
      });
    if(!focusable.length)return;
    const first=focusable[0],last=focusable.at(-1),active=document.activeElement;
    if(!side.contains(active)||(e.shiftKey&&active===first)||(!e.shiftKey&&active===last)){
      e.preventDefault();(e.shiftKey?last:first).focus();
    }
  });
  narrow.addEventListener('change', () => {shell.classList.remove('launcher-collapsed');setMenu(!narrow.matches)});
  side.addEventListener('click', e => { if (narrow.matches && e.target.closest('a[href]') && !e.target.closest('a[href="#start-again"]')) setMenu(false) });
  if (made) {arrangeLauncher(shell.querySelector('#nav'));refreshViewLinks();}
  addEventListener('hashchange',refreshViewLinks);
  const scopeStyle=document.createElement('style');scopeStyle.textContent='#nav a[aria-disabled=true]{opacity:.45;cursor:not-allowed}';document.head.append(scopeStyle);
  for(const ev of ['pointerover','focusin','contextmenu','click'])side.addEventListener(ev, e=>{if(e.target.closest('a[data-view-key]'))refreshViewLinks()},true);
  const label = () => { const t = dark() ? 'Switch to light' : 'Switch to dark'; theme.title = t; theme.setAttribute('aria-label', t) }; label();
  theme.onclick = () => { de.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem(THEME, de.dataset.theme) } catch (e) {} label() };
  // the menu: the list of apps, the site beside them, then the registers folded (open when one of them is in view), then the tools
  const link = (href, name, text) => `<a href="${esc(href)}"${GLOSSARY[text] && GLOSSARY[text] !== text ? ` title="${esc(GLOSSARY[text])}"` : ''}${name === here ? ' class="on" aria-current="page"' : ''}><i>${iconOf(name)}</i><span>${esc(text)}</span></a>`;
  if (!made) fetch(LIST).then(r => r.text()).then(html => {
    const d = new DOMParser().parseFromString(html, 'text/html'), items = sel => [...d.querySelectorAll(`${sel} > li > a:first-child`)].map(a => [new URL(a.getAttribute('href'), LIST).href, nameOf(a.getAttribute('href')), a.textContent]);
    const apps = items('#apps'), regs = items('#registers'), inRegs = regs.some(([, n]) => n === here);
    shell.querySelector('#nav').innerHTML = `<div class="ng"><h4>Tools</h4>${apps.map(a => link(...a)).join('')}</div>`
      + `<div class="ng"><h4>Resources</h4>${BESIDE.map(([p, n, t]) => link(new URL(p, LIST).href, n, t)).join('')}</div>`
      + `<details class="ng moreapps"${inRegs ? ' open' : ''}><summary><h4>Registers <small>(${regs.length})</small></h4></summary>${regs.map(a => link(...a)).join('')}</details>`
      + `<div class="ng"><h4>Data tools</h4>${link(new URL('../sqlite/', LIST).href, 'sqlite', 'SQLite')}${link('#start-again', 'start-again', 'Start again')}</div>`;
    arrangeLauncher(shell.querySelector('#nav'));refreshViewLinks();
  }).catch(() => {});
  // Start again: every record in this browser cleared and the demonstration written again, as the host's worker starts
  // (tab.js); a page the host doesn't run opens the project home to do it
  side.addEventListener('click', async e => { if (!e.target.closest('a[href="#start-again"]')) return; e.preventDefault();
    if (!confirm('This clears every record in this browser. Start again?')) return;
    (await import('./store.js')).clearSoon(); self.appName ? location.reload() : location.assign(new URL('app.html?name=home', LIST)) });
}

// the right-click menu on a plain page (decision 144): a link's own (Open, Open in a new tab, Copy link, a record's id); an
// app's page (tab.js) puts its own over it
if (page) import('./menu.js').then(M => M.attach({ targetOf: el => M.linkTarget(el), itemsFor: M.linkItems }, true)).catch(() => {});

// what's new in TaskIAP since this browser was last here (news.js): once, a small popup with a close button; a first visit
// has no last time, so it only notes the newest day
import('./news.js').then(({ NEWS }) => { const KEY = 'taskiap.news-seen', newest = NEWS[0]?.day; let seen = null;
  try { seen = localStorage.getItem(KEY) } catch (e) { return }
  const keep = () => { try { localStorage.setItem(KEY, newest) } catch (e) {} };
  if (!newest || seen === newest || de.dataset.view === 'wall') return; if (!seen) return keep();
  const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], dmy = d => d.slice(8) + M[+d.slice(5, 7) - 1] + d.slice(0, 4);
  const fresh = NEWS.filter(n => n.day > seen), box = Object.assign(document.createElement('aside'), { className: 'news' });
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', "What's new");
  box.innerHTML = `<header><b>What's new</b><button class="shut" aria-label="Close" title="Close">×</button></header>` + fresh.map(n => `<p class="day">${dmy(n.day)}</p><ul>${n.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('');
  box.querySelector('.shut').onclick = () => { keep(); box.remove() }; document.body.append(box);
}).catch(() => {});

// Shared local command line on every framed application.
if (location.pathname.includes("/2/apps/")) import("./hal-bar.js").catch(() => {});

// Only explicit introduction links load the opt-in app welcome module.
if (new URLSearchParams(location.search).has("intro")) import("./app-welcome.js").catch(() => {});
