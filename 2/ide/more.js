// What the IDE's puzzles and Send this page need of the tab (decision 118): the rest is Sprout, in ide.sp.
// - shipped: the puzzles (puzzles/index.json, in order) as pages named puzzle-…, for the page list start is given
// - which puzzles are done, kept on this device only (localStorage): told to the IDE as it opens, and a puzzle added
//   when its panel shows its check satisfied. No count, no time, no order: a set of names
// - a link opened: the page the address holds (link.js) sent to the IDE as an event, then the address cleared, so a
//   reload doesn't open a second copy. The IDE opens it not saved, under a free name (link-opened)
// - Send this page: when the IDE's sheet shows, the link made from the name and text it carries; Copy and Share act on it
// (where a link may go and a picture come from is the host's, for every page: tab.js allowed, decision 119)
import { send } from '../host/tab.js';
import { make, open, LIMIT } from './link.js';
const KEY = 'taskiap.ide.puzzles';
const done = () => { try { const kept = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(kept) ? kept.filter(name => typeof name === 'string') : [] } catch (e) { return [] } };
const known = new Set(), keep = name => { if (known.has(name)) return; known.add(name); const all = done(); if (!all.includes(name)) try { localStorage.setItem(KEY, JSON.stringify([...all, name])) } catch (e) {} };   // asked of the device once for each

export const shipped = async () => { const names = await fetch(new URL('puzzles/index.json', import.meta.url)).then(r => r.json(), () => []);
  return Object.fromEntries(names.map(name => [`puzzle-${name}`, new URL(`puzzles/${name}.sp`, import.meta.url).href])) };

export function more(app = document.querySelector('#app')) {
  if (done().length) send({ on: 'solved', names: done() });
  const linked = async () => { if(location.hash==='#project-snapshot'){
    const {takeSnapshot}=await import('../host/sprout-context.js'),page=takeSnapshot();
    history.replaceState(history.state,'',location.pathname+location.search);
    if(page)send({on:'link',...page,snapshot:true});else send({on:'link',problem:'That local project snapshot expired. Open it again from the source app.'});
    return;
  }
  if (location.hash==='#living-formula') {
    const { takeFormula }=await import('../host/living-formula.js'), page=takeFormula();
    history.replaceState(history.state,'',location.pathname+location.search);
    if(page)send({on:'link',...page,formula:true}); else send({on:'link',problem:'That calculation snapshot has expired. Open it again from SCOPE.'});
    return
  }
  const page = await open(location.hash); if (!page) return; history.replaceState(history.state, '', location.pathname + location.search); send({ on: 'link', ...page }) };
  linked(); addEventListener('hashchange', linked);
  let link = '', made = null;   // the link the sheet shows, and the page it was made from
  const say = (said, long = 0) => send({ on: 'sent', link, said, share: !!link && typeof navigator.share === 'function', long });
  new MutationObserver(() => {
    const met = app.querySelector('.puzzle.met[id]'); if (met) keep(met.id.replace(/^puzzle-/, ''));
    const page = app.querySelector('.send-sheet .send-text'); if (!page) { made = null; link = ''; return }
    const key = page.title + '\n' + page.textContent; if (made === key) return; made = key; link = '';
    if(page.title.startsWith('project-snapshot-')||/^#taskiap-local-snapshot\s*:\s*true/m.test(page.textContent)){
      say('Local project snapshot: sharing a page with embedded project cells is disabled. Use App Creator to export code without the input snapshot.');return;
    }
    make(page.title, page.textContent, location.href).then(got => { if (made !== key) return; link = got.address || '';
      say(link ? `The link is ready: ${link.length.toLocaleString("en-CA")} characters.` : `This page is too long for a link: its address would be ${got.long.toLocaleString('en-CA')} characters, and a link holds ${LIMIT.toLocaleString('en-CA')} at most.`, got.long || 0) });
  }).observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  app.addEventListener('click', e => {
    const b = e.target.closest('.send-copy, .send-share'); if (!b || !link) return;
    if (b.matches('.send-share')) return void navigator.share({ title: made.split('\n')[0], url: link }).then(() => say('Shared.'), () => {});
    const byHand = () => { const shown = app.querySelector('.send-link'); if (shown) getSelection().selectAllChildren(shown); say('This browser kept its clipboard to itself. The link is selected: copy it by hand.') };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(link).then(() => say('Copied. Paste it wherever it should go.'), byHand); else byHand();
  }, true);
}
