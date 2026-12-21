import {brandImage,brandOf} from '../2/host/brands.js';
import {PRIMARY,VIEWS,viewURL} from '../2/host/workspace-views.js';
const $ = id => document.getElementById(id);
const player = $('player'), body = $('dialog-body'), context = $('context'), menu = $('site-menu'), launcher=$('site-launcher');
const directory = new URL('./films/', import.meta.url);
const groups = [
  ['Plan the work', [
    ['iap','IAP','Try the crew planning wall and room codes. Same-browser sessions.'], ['core','CORE','Connect the project records.'], ['site','SITE','See work in its location.'],
    ['path','PATH','Forecast the finish.'], ['path-fmc','Full Monte Carlo','Compare schedule risk.'],
    ['scope','SCOPE','See the cost of the work.'], ['xtrud','Xtrůd','Change the model and see what moves.']
  ]],
  ['Run the work', [
    ['today','TODAY','Focus on the next move.'], ['pack','PACK','Review work-package constraints.'],
    ['procs','PROCS','Follow controlled steps.'], ['rounds','ROUNDS','Plan recurring checks and walkdowns.']
  ]],
  ['See and verify', [
    ['pulse','PULSE','Capture field notes, photos and observations.'],
    ['trace','TRACE','Follow the evidence to the decision.'], ['lab','Lab','Explore interactive simulations, prototypes and experiments.']
  ]]
];
const appPaths = {
  iap:'apps/iap-room.html', lab:'lab/', core:'apps/atlas.html', site:'apps/site.html', path:'apps/path.html', scope:'apps/wbs.html',
  today:'apps/today.html', procs:'apps/sops.html', pulse:'apps/pulse.html', trace:'apps/requirements.html',
  'path-fmc':'apps/path.html', rounds:'lab/rounds.html', pack:'apps/pack.html', xtrud:'apps/xtrud.html'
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
for(const key of PRIMARY.filter(k=>k!=='home')){
 const a=node('a',null,'menu-tile'),mark=brandImage(key,32);const dest=new URL(viewURL(key,{project:'harbour-island'}),location.href),intro=brandOf(key)?.intro;if(intro)dest.searchParams.set('intro',intro);a.href=dest.href;if(mark)a.append(mark);a.append(node('strong',VIEWS[key].label));$('landing-app-grid').append(a)
}
const rounds=node('a',null,'menu-tile'),roundsMark=brandImage('rounds',32);rounds.href='/2/lab/rounds.html?intro=rounds';rounds.append(roundsMark,node('strong','ROUNDS'));$('landing-app-grid').append(rounds);
const lab=node('a',null,'menu-tile'),labMark=brandImage('lab',32);lab.href='/2/lab/?intro=lab';lab.append(labMark,node('strong','Lab'));$('landing-app-grid').append(lab);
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
$('watch-hal').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault(); play('hal-showcase', 'Meet HAL', true, true);
});
const locationOptions = new URL(location.href);
const viaHome = locationOptions.searchParams.get('watch') === 'hal';
locationOptions.searchParams.delete('watch');
$('open-project').href += locationOptions.search + (['#films','#tools','#meet-hal'].includes(locationOptions.hash) ? '' : locationOptions.hash);
if (viaHome) {
  history.replaceState(null, '', locationOptions);
  play('hal-showcase', 'Meet HAL', true);
}
const spotlight=$('spotlight-media'),spotlightPlay=$('spotlight-play');
function playSpotlight(){if(player.open||spotlight.querySelector('iframe'))return;const iframe=node('iframe');iframe.title='PULSE code-based introduction';iframe.sandbox='allow-scripts';iframe.className='spotlight-frame loading';iframe.addEventListener('load',()=>{if(!iframe.isConnected)return;setTimeout(()=>{if(!iframe.isConnected)return;iframe.classList.remove('loading');for(const child of [...spotlight.children])if(child!==iframe)child.remove()},180)},{once:true});iframe.src=new URL('pulse.html',directory).href;spotlight.append(iframe)}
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
    if(hasIntro)dest.searchParams.set('intro', slug);
    if(slug==='iap')dest.searchParams.set('project','harbour-island');
    button.href = dest.href;
    button.setAttribute('aria-label', 'Open ' + label + (slug==='lab'?'':' app') + (hasIntro?' with introduction':''));

    const mark=brandImage(slug,51),copy=node('div',null,'tool-copy');copy.append(node('strong',label),node('span',detail));if(mark)button.append(mark);button.append(copy,node('span','›','tool-next'));
    item.append(button);
    if(hasIntro){const preview=node('button',null,'tool-preview');preview.type='button';preview.title='Watch '+label+' introduction';preview.setAttribute('aria-label',preview.title);preview.onclick=()=>play(slug,label);item.append(preview)}
    list.append(item);
  }
  section.append(list); $('collections').append(section);
}
