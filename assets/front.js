const $ = id => document.getElementById(id);
const player = $('player'), body = $('dialog-body'), context = $('context'), more = $('more');
const directory = new URL('./films/', import.meta.url);
const groups = [
  ['Plan the work', [
    ['core','CORE','Trace links between project records.'], ['site','SITE','Locate work on the site model.'],
    ['path','PATH','Forecast the finish.'], ['path-fmc','Full Monte Carlo','Compare schedule risk.'],
    ['scope','SCOPE','Check cost by work package.'], ['xtrud','Xtrůd','Change the model and see what moves.']
  ]],
  ['Run the work', [
    ['today','TODAY','Review today’s work and open holds.'], ['pack','PACK','Find work that’s ready.'],
    ['procs','PROCS','Follow controlled steps.']
  ]],
  ['See and verify', [
    ['pulse','PULSE','Record field updates.'], ['rounds','ROUNDS','Capture what a walkdown reveals.'],
    ['trace','TRACE','Trace a decision to its source.']
  ]]
];
const appPaths = {
  core:'apps/atlas.html', site:'apps/site.html', path:'apps/path.html', scope:'apps/wbs.html',
  today:'apps/today.html', procs:'apps/sops.html', pulse:'apps/pulse.html', trace:'apps/requirements.html',
  'path-fmc':'lab/mother-of-all-demos/fmc.html', rounds:'lab/rounds.html', pack:'lab/one-shift-pack.html', xtrud:'lab/one-shift-xtrud.html'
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
  view.src = new URL(slug + (film ? '.mp4' : '.html'), directory).href;
  if (autoplay) view.play().catch(() => {});
}
function closeContext() { context.hidden = true; more.setAttribute('aria-expanded', 'false'); }
function openContext(x, y) {
  context.hidden = false;
  context.style.left = Math.max(6, Math.min(x, innerWidth - context.offsetWidth - 6)) + 'px';
  context.style.top = Math.max(6, Math.min(y, innerHeight - context.offsetHeight - 6)) + 'px';
  more.setAttribute('aria-expanded', 'true');
  $('sprout-option').focus({ preventScroll: true });
}
function openSprout() {
  closeContext(); play('sprout', 'Sprout');
}
more.onclick = () => {
  if (!context.hidden) return closeContext();
  const rect = more.getBoundingClientRect(); openContext(rect.right - 122, rect.bottom + 6);
};
$('sprout-option').onclick = openSprout;
document.addEventListener('contextmenu', event => {
  if (player.open || event.target.closest('a, button, input, textarea, video, iframe') || getSelection()?.toString()) return;
  event.preventDefault(); openContext(event.clientX, event.clientY);
});
document.addEventListener('pointerdown', event => {
  if (!context.contains(event.target) && !more.contains(event.target)) closeContext();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !context.hidden) { closeContext(); more.focus(); }
});
player.addEventListener('close', () => { body.replaceChildren(); });
$('watch-hal').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault(); play('hal-showcase', 'Meet HAL', true, true);
});
const locationOptions = new URL(location.href);
const viaHome = locationOptions.searchParams.get('watch') === 'hal';
locationOptions.searchParams.delete('watch');
if(['walk','prep'].includes(locationOptions.searchParams.get('plan')))locationOptions.searchParams.delete('plan');
$('open-project').href += locationOptions.search + (['#films','#tools','#meet-hal'].includes(locationOptions.hash) ? '' : locationOptions.hash);
if (viaHome) {
  history.replaceState(null, '', locationOptions);
  play('hal-showcase', 'Meet HAL', true);
}
for (const [title, entries] of groups) {
  const section = node('section', null, 'tool-group');
  section.append(node('h3', title));
  const list = node('ul', null, 'tool-list');
  for (const [slug, label, detail] of entries) {
    const item = node('li'), button = node('a', null, 'tool');
    const dest = new URL('../2/' + appPaths[slug], import.meta.url);
    dest.searchParams.set('intro', slug);
    button.href = dest.href;
    button.setAttribute('aria-label', 'Open ' + label + ' app with introduction');
    button.append(node('strong',label), node('span',detail),node('span','›','tool-next'));
    item.append(button); list.append(item);
  }
  section.append(list); $('collections').append(section);
}
