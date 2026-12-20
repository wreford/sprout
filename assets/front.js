const $ = id => document.getElementById(id);
const player = $('player'), body = $('dialog-body'), context = $('context'), more = $('more');
const directory = new URL('./films/', import.meta.url);
let inventory = {};
const ready = fetch(new URL('manifest.json', directory)).then(res => {
  if (!res.ok) throw new Error('Film manifest unavailable');
  return res.json();
}).then(data => { inventory = data; }).catch(() => {});
const featured = [
  ['taskiap', 'TaskIAP', 'The connected set of tools.'],
  ['hal-showcase', 'HAL showcase', 'A day in the life of the project assistant.']
];
const groups = [
  ['Tool previews', [
    ['core','CORE'], ['site','SITE'], ['path','PATH'], ['today','TODAY'], ['scope','SCOPE'],
    ['pack','PACK'], ['procs','PROCS'], ['pulse','PULSE'], ['rounds','ROUNDS'], ['trace','TRACE'], ['xtrud','Xtrůd']
  ]],
  ['More films', [['hal-intro','HAL introduction'], ['hal-a-day-in-the-life','HAL: A Day in the Life'], ['path-fmc','PATH: Full Monte Carlo']]]
];
const privatePreviews = [
  ['sprout', 'Sprout'], ['taskiap-flagship','TaskIAP: flagship'], ['taskiap-cinematic','TaskIAP: cinematic']
];
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function show(title, content, append = false) {
  if (!append) body.replaceChildren();
  body.append(content);
  $('dialog-title').textContent = title;
  if (!player.open) player.showModal();
}
function play(item, media, title) {
  const source = new URL(item[media], directory);
  const view = document.createElement(media === 'video' ? 'video' : 'iframe');
  if (media === 'video') {
    view.controls = true; view.playsInline = true; view.preload = 'metadata';
    if (item.poster) view.poster = new URL(item.poster, directory).href;
  } else {
    view.title = title + ' animation'; view.sandbox = 'allow-scripts'; view.loading = 'lazy';
  }
  if (player.open) {
    const back = node('button', 'Back to Sprout');
    back.type = 'button'; back.onclick = openSprout;
    show(title, back);
    body.append(view);
  } else show(title, view);
  view.src = source.href;
}
function card([slug, title, description]) {
  const item = inventory[slug];
  if (!item) return null;
  const card = node('article', null, 'film-card');
  const poster = node('div', title, 'poster');
  if (item.poster) {
    const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    img.src = new URL(item.poster, directory).href; poster.append(img);
  }
  const content = node('div', null, 'card-body'); content.append(node('h3', title));
  if (description) content.append(node('p', description));
  const actions = node('div', null, 'film-actions');
  for (const [media, label] of [['video','Watch film'],['animation','Open animation']]) {
    if (!item[media]) continue;
    const button = node('button', label); button.type = 'button';
    button.setAttribute('aria-label', label + ': ' + title);
    button.onclick = () => play(item, media, title); actions.append(button);
  }
  content.append(actions); card.append(poster,content);
  return card;
}
function cardList(entries, container) {
  for (const entry of entries) { const tile = card(entry); if (tile) container.append(tile); }
  return container.childElementCount;
}
function closeContext() { context.hidden = true; more.setAttribute('aria-expanded', 'false'); }
function openContext(x, y) {
  context.hidden = false;
  context.style.left = Math.max(6, Math.min(x, innerWidth - context.offsetWidth - 6)) + 'px';
  context.style.top = Math.max(6, Math.min(y, innerHeight - context.offsetHeight - 6)) + 'px';
  more.setAttribute('aria-expanded', 'true');
  $('sprout-option').focus({ preventScroll: true });
}
async function openSprout() {
  closeContext(); await ready;
  const holder = node('div');
  holder.append(node('p','Sprout is the language behind TaskIAP. Explore its animation and the full-length cuts here.'));
  const list = node('div', null, 'cards');
  if (cardList(privatePreviews, list)) holder.append(list);
  show('Sprout', holder);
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
$('open-project').href += location.search + location.hash.replace(/^#films$/, '');
ready.then(() => {
  let count = cardList(featured, $('featured'));
  for (const [label, entries] of groups) {
    const list = node('div', null, 'cards');
    const n = cardList(entries, list); if (!n) continue;
    count += n;
    const section = node('details'); section.append(node('summary', label + ' (' + n + ')'), list); $('collections').append(section);
  }
  $('film-empty').hidden = Boolean(count);
});
