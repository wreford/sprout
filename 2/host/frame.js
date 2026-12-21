import {activeWorkspace,portfolioHome} from './project-workspace.js';
// 2.0's frame, 1.0's look (workspace/look.css): the dark side menu with every app and its icon (1.0's icons), the bar along
// the top with the menu (a phone's), Find, the light-or-dark button. One list of
// apps: 2/apps/index.html, which the host reads too. A page keeps its own parts (.top, #edit, #app, the footer,
// where the demonstration's one line is); this wraps them. Plain JavaScript, no Sprout: the plain pages wear it as the Sprout apps do.
import {installBrandChrome} from './brands.js';
import {sourcePath,canonicalHref} from './canonical-routes.js';
import { icon } from './icons.js';
import {mountTree} from './workspace-tree.js';
import {mountActionOverflow} from './action-overflow.js';
import { routeOf } from './workspace-views.js';

import { CORE_REGISTER_ROUTES, REGISTER_BY_ROUTE, coreKindURL } from './core-directory.js';
const THEME = 'taskiap.workspace.theme';   // CORE's key: the same look in both
const LIST = new URL('../apps/index.html', import.meta.url).href;
const de = document.documentElement, dark = () => de.dataset.theme === 'dark' || (!de.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
try { const t = localStorage.getItem(THEME); if (t) de.dataset.theme = t } catch (e) {}

// which page this is: app.html?name=rfi or rfi.html is rfi, budget.html budget, the SQLite page sqlite, the list apps
const here = (() => { const u = new URL(location.href), f = sourcePath(u.pathname).split('/').filter(Boolean);
  if (f.at(-1) === 'app.html') return u.searchParams.get('name') || ''; if (f.at(-2) === 'sqlite' || f.at(-1) === 'sqlite') return 'sqlite';
  const last = (f.at(-1) || '').replace(/\.html$/, ''); return last === 'index' || last === 'apps' ? 'apps' : last })();
// Generated and standalone frames mount exactly the same navigation, without
// fetching or briefly rebuilding the old app directory.
function arrangeLauncher(nav) {
 if(!nav||nav._tree)return;
 nav._tree=mountTree(nav,{allowReset:true,onNavigate:()=>{if(matchMedia('(max-width:980px)').matches)document.querySelector('.launcher-close')?.click()}});
 nav.dataset.launcher='tree';
}
const page = document.querySelector('.page'), top = document.querySelector('.top');
const made = document.querySelector('.shell');   // the page as built (tools/prerender): the frame is there already, only wired here
if (page && top) {
  document.body.classList.add('framed');
  const shell = made || Object.assign(document.createElement('div'), { className: 'shell' });
  if (!made) {
    shell.innerHTML = `<aside id="side" aria-label="Tools"><a class="brand" href="${canonicalHref(new URL('home.html', LIST).href,LIST)}"><span><img class="brandic" alt="" width="28" height="28">Task<b>IAP</b> <small class="beta">BETA</small></span><small>One store, this browser</small></a><nav id="nav"></nav></aside><div class="mainwrap"></div>`;
    page.before(shell); shell.querySelector('.mainwrap').append(top, page);
    // the bar: its own links go to the menu; Edit (an app's) stays, Find (the host's) comes in before it
    const edit = top.querySelector('#edit'); top.textContent = '';
    top.insertAdjacentHTML('beforeend', `<button id="menu" class="iconbtn" aria-label="Tools" title="Tools">${icon('menu')}</button>`);
    if (edit) top.append(edit);
    top.insertAdjacentHTML('beforeend', `<span class="sp"></span><button id="theme" class="iconbtn">${icon('theme')}</button>`) }
  // Set the shared mark on both generated and live app shells.
  const mark = shell.querySelector('.brandic');
  if (mark?.getAttribute('src') !== '/icons/taskiap-mark.svg') mark?.setAttribute('src', '/icons/taskiap-mark.svg');
  top.querySelector('.meet-hal')?.remove();
  // A context link, not a banner: every core work screen remains a fictional demonstration.
  if(!top.querySelector('.demo-context')){const a=document.createElement('a');a.className='demo-context';a.href='/about.html#limits';a.textContent='Demo';a.title='Fictional project · purpose and limitations';a.setAttribute('aria-label','Fictional demo: purpose and limits');top.querySelector('#theme')?.before(a)}
  // A direct old register URL still lands on its working page, with a short return to the CORE type.
  if (CORE_REGISTER_ROUTES.has(here) && !top.querySelector('.core-register-back')) {
    const register = REGISTER_BY_ROUTE.get(here);
    const back = Object.assign(document.createElement('a'), { className:'chip core-register-back', href:new URL(coreKindURL(register.kind),LIST).href, textContent:'‹ CORE' });
    back.setAttribute('aria-label', 'Back to CORE: ' + register.label);
    top.querySelector('#theme')?.before(back);
  }
  new ResizeObserver(() => de.style.setProperty('--barh', top.offsetHeight + 'px')).observe(top);   // the bar's height: an app's own bars stick beneath it (tab.css)
  const side = shell.querySelector('#side'), menu = top.querySelector('#menu'), theme = top.querySelector('#theme');
  const workspace=activeWorkspace();const brand=side.querySelector('.brand');brand.href=portfolioHome(workspace);
  side.setAttribute('aria-label','Tools');menu.setAttribute('aria-label','Open tools');menu.title='Tools';
  const narrow = matchMedia('(max-width: 980px)'), mainwrap = shell.querySelector('.mainwrap');
  const close = side.querySelector('.launcher-close')||Object.assign(document.createElement('button'), { className: 'launcher-close', type: 'button', textContent: '×' });
  close.setAttribute('aria-label', 'Close tools'); if(!close.isConnected)side.querySelector('.brand').after(close);side.querySelector('.portfolio-switch')?.remove();
  const shade = shell.querySelector(':scope > .launcher-shade')||Object.assign(document.createElement('div'), { className: 'launcher-shade' }); shade.hidden = true; if(!shade.isConnected)shell.prepend(shade);
  installBrandChrome(top,routeOf(location.href),menu);
  menu.setAttribute('aria-controls', 'side'); menu.setAttribute('aria-expanded', 'false');
  const refreshViewLinks = () => shell.querySelector('#nav')?._tree?.refresh();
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
  arrangeLauncher(shell.querySelector('#nav'));refreshViewLinks();mountActionOverflow(top);
  addEventListener('hashchange',refreshViewLinks);
  const scopeStyle=document.createElement('style');scopeStyle.textContent='#nav a[aria-disabled=true]{opacity:.45;cursor:not-allowed}';document.head.append(scopeStyle);
  const label = () => { const t = dark() ? 'Switch to light' : 'Switch to dark'; theme.title = t; theme.setAttribute('aria-label', t) }; label();
  theme.onclick = () => { de.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem(THEME, de.dataset.theme) } catch (e) {} label() };
  // Start again: every record in this browser cleared and the demonstration written again, as the host's worker starts
  // (tab.js); a page the host doesn't run opens the project home to do it
  side.addEventListener('click', async e => { if (!e.target.closest('a[href="#start-again"]')) return; e.preventDefault();
    if (!confirm('This clears every record in this browser. Start again?')) return;
    (await import('./store.js?boot=2')).clearSoon(); self.appName ? location.reload() : location.assign(new URL('app.html?name=home', LIST)) });
}

// the right-click menu on a plain page (decision 144): a link's own (Open, Open in a new tab, Copy link, a record's id); an
// app's page (tab.js) puts its own over it
if (page) import('./menu.js').then(M => M.attachPageMenu()).catch(() => {});

// Shared local command line on every framed application.
if (sourcePath(location.pathname).includes("/2/apps/")) import("./hal-bar.js").catch(() => {});

// Only explicit introduction links load the opt-in app welcome module.
if (new URLSearchParams(location.search).has("intro")) import("./app-welcome.js").catch(() => {});
