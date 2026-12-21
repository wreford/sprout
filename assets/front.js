import {canonicalHref} from "../2/host/canonical-routes.js";
import {brandImage,brandOf} from '../2/host/brands.js';

import {introsEnabled} from '../2/host/app-launch.js';
const $ = id => document.getElementById(id);
const player = $('player'), body = $('dialog-body'), context = $('context'), menu = $('site-menu'), launcher=$('site-launcher');
const directory = new URL('./films/', import.meta.url);
const groups = [
  ['Planning and engineering', [
    ['iap','IAP','Pull planning and crew room codes (same browser).'], ['core','CORE','Project records, registers and data analysis.'], ['site','SITE','Project model, maps and spatial records.'],
    ['path','PATH','Schedule, forecast and risk.'],
    ['scope','SCOPE','Work breakdown, quantities and cost.'], ['xtrud','Xtrůd','Parametric CAD and geometry.']
  ]],
  ['Field execution', [
    ['today','TODAY','Priorities, tasks and calendar.'], ['pack','PACK','Work packages, turnover and quantity progress.'], ['stock','STOCK','Materials, custody and kit readiness.'],
    ['procs','PROCS','Procedure demonstrations and hold points.'], ['rounds','ROUNDS','Plan recurring checks and walkdowns.']
  ]],
  ['Field updates and assurance', [
    ['pulse','PULSE','Capture field notes, photos and observations.'],
    ['trace','TRACE','Requirements, traceability and accountability.'], ['lab','Lab','Simulations and experimental tools.']
  ]]
];
const appPaths = {
  iap:'apps/iap-room.html', lab:'lab/', core:'apps/atlas.html', site:'apps/site.html', path:'apps/path.html', scope:'apps/wbs.html',
  today:'apps/today.html', procs:'apps/sops.html', pulse:'apps/pulse.html', trace:'apps/requirements.html',
  'path-fmc':'apps/path.html', rounds:'lab/rounds.html', pack:'apps/pack.html', stock:'apps/stock.html', xtrud:'apps/xtrud.html'
};
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function show(title, content) {
  body.replaceChildren(content);
  $('dialog-title').textContent = title;
  if (!player.open) player.showModal();
}
function play(slug, title, film = false, autoplay = false) {
  const active=$('spotlight-media');if(active?.querySelector('iframe')){const mark=brandImage('pulse',76),replay=node('button','Play PULSE introduction','spotlight-play');replay.id='spotlight-play';replay.onclick=playSpotlight;active.replaceChildren(mark,replay)}
  const view = document.createElement(film ? 'video' : 'iframe');
  if (film) {
    view.controls = true;
    view.playsInline = true;
    view.preload = 'metadata';
  } else {
    view.title = title + ' animation';
    view.sandbox = 'allow-scripts';
  }
  show(title, view);
  const source=new URL(slug+(film?'.mp4':'.html'),directory);if(!film&&['iap','lab'].includes(slug))source.searchParams.set('play','1');view.src=source.href;
  if (autoplay) view.play().catch(() => {});
}
function closeContext() { context.hidden = true; }
function openContext(x, y) {
  context.hidden = false;
  context.style.left = Math.max(6, Math.min(x, innerWidth - context.offsetWidth - 6)) + 'px';
  context.style.top = Math.max(6, Math.min(y, innerHeight - context.offsetHeight - 6)) + 'px';
  $('sprout-option').focus({ preventScroll: true });
}
function openSprout() {
  closeContext(); play('sprout', 'Sprout');
}
menu.onclick=()=>{if(launcher.open)launcher.close();else{launcher.showModal();menu.setAttribute('aria-expanded','true');$('launcher-close').focus()}};
$('launcher-close').onclick=()=>launcher.close();
launcher.addEventListener('close',()=>{menu.setAttribute('aria-expanded','false');menu.focus({preventScroll:true})});
launcher.addEventListener('click',e=>{if(e.target===launcher||e.target.closest('a'))launcher.close()});
$('menu-sprout').onclick=()=>{launcher.close();openSprout()};
import('../2/host/workspace-tree.js?rev=three-chooser').then(({mountTree})=>mountTree($('landing-app-grid'),{onNavigate:()=>launcher.close()})).catch(()=>{/* Keep the explicit menu links usable. */});
$('sprout-option').onclick = openSprout;
$('source-option').onclick=()=>{closeContext();location.href='/2/editor/site.html?file=index.html'};
document.addEventListener('contextmenu', event => {
  if (player.open || event.target.closest('a, button, input, textarea, video, iframe') || getSelection()?.toString()) return;
  event.preventDefault(); openContext(event.clientX, event.clientY);
});
document.addEventListener('pointerdown', event => {
  if (!context.contains(event.target) && !menu.contains(event.target)) closeContext();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !context.hidden) { closeContext(); menu.focus(); }
});
player.addEventListener('close', () => { body.replaceChildren(); });
$('watch-hal')?.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault(); play('hal-showcase', 'Meet HAL', true, true);
});
const locationOptions = new URL(location.href);
const catalog=$('tool-catalog');function revealCatalog(){if(catalog&&!catalog.open&&['#tools','#films'].includes(location.hash))catalog.showModal()}revealCatalog();addEventListener('hashchange',revealCatalog);$('menu-show-tools').onclick=()=>{launcher.close();if(!catalog.open)catalog.showModal()};
const viaHome = locationOptions.searchParams.get('watch') === 'hal';
const welcome=$('welcome'),welcomeScene=$('welcome-scene'),welcomeSkip=$('welcome-skip');
const introKey='taskiap.welcome-seen.v1',motion=matchMedia('(prefers-reduced-motion: reduce)');
let seenInSession=false,disposeWelcome=null,welcomeRun=0;
function hasSeen(){try{return seenInSession||localStorage.getItem(introKey)==='1'}catch{return seenInSession}}
function markSeen(){seenInSession=true;try{localStorage.setItem(introKey,'1')}catch{}}
async function welcomeIntro(){
 if(welcome.open||player.open)return;
 const run=++welcomeRun;welcomeScene.replaceChildren();welcome.showModal();welcomeSkip.focus({preventScroll:true});
 markSeen();
 try{
  const {intro}=await import('../2/host/intro.js');
  if(!welcome.open||run!==welcomeRun)return;
  disposeWelcome=intro(welcomeScene,{independent:true,onFinish:()=>{if(welcome.open&&run===welcomeRun)welcome.close()}});
 }catch{if(welcome.open&&run===welcomeRun)welcome.close()}
}
welcomeSkip.onclick=()=>welcome.close();
welcome.addEventListener('close',()=>{++welcomeRun;disposeWelcome?.();disposeWelcome=null;welcomeScene.replaceChildren()});
$('replay-intro').onclick=()=>{launcher.close();welcomeIntro()};
// The chooser must appear immediately. The code-based introduction is available from the menu.

locationOptions.searchParams.delete('watch');
// Portfolio choices always retain their own explicit project; marketing query parameters never override them.
if (viaHome) {
  history.replaceState(null, '', locationOptions);
  location.replace('/2/lab/hal-showcase.html');
}
const spotlight=$('spotlight-media'),spotlightPlay=$('spotlight-play');
function playSpotlight(){if(player.open||welcome.open||spotlight.querySelector('iframe'))return;const iframe=node('iframe');iframe.title='PULSE code-based introduction';iframe.sandbox='allow-scripts';iframe.className='spotlight-frame loading';iframe.addEventListener('load',()=>{if(!iframe.isConnected)return;setTimeout(()=>{if(!iframe.isConnected)return;iframe.classList.remove('loading');for(const child of [...spotlight.children])if(child!==iframe)child.remove()},180)},{once:true});iframe.src=new URL('pulse.html',directory).href;spotlight.append(iframe)}
spotlightPlay.onclick=playSpotlight;
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>.5)){observer.disconnect();playSpotlight()}},{threshold:.55});observer.observe(spotlight)
}
for (const [title, entries] of groups) {
  const section = node('section', null, 'tool-group');
  section.append(node('h3', title));
  const list = node('ul', null, 'tool-list');
  for (const [slug, label, detail] of entries) {
    const item = node('li'), button = node('a', null, 'tool');
    const dest = new URL('../2/' + appPaths[slug], import.meta.url);
    const hasIntro=Boolean(brandOf(slug)?.intro)||slug==='path-fmc';
    if(hasIntro&&introsEnabled())dest.searchParams.set('intro', slug);
    if(slug==='iap')dest.searchParams.set('project','harbour-island');
    button.href = canonicalHref(dest.href,location.href);
    button.addEventListener('click',()=>{const u=new URL(button.href);if(hasIntro&&introsEnabled())u.searchParams.set('intro',slug);else u.searchParams.delete('intro');button.href=u.href},{capture:true});
    button.setAttribute('aria-label', 'Open ' + label + (slug==='lab'?'':' app') + (hasIntro?' with introduction':''));

    const mark=brandImage(slug,51),copy=node('div',null,'tool-copy');copy.append(node('strong',label),node('span',detail));if(mark)button.append(mark);button.append(copy,node('span','›','tool-next'));
    item.append(button);
    if(hasIntro){const preview=node('button',null,'tool-preview');preview.type='button';preview.title='Watch '+label+' introduction';preview.setAttribute('aria-label',preview.title);preview.onclick=()=>play(slug,label);item.append(preview)}
    list.append(item);
  }
  section.append(list); $('collections').append(section);
}
