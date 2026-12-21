// Light or dark on every page (the owner, 19DEC2026): the choice kept before the first paint, then the switch at the end of
// the page's top bar. The apps' frame (frame.js) makes its own; both keep the same key, so the look is one across the site.
// A plain script in the head, not a module: a module runs after the first paint, so the page would show in the wrong look first.
(() => {
  // Standalone tools use this shared theme even when they have their own navigation.
  const standard = new URL('./ui-standard.js', document.currentScript?.src || location.origin + '/2/host/theme.js');
  import(standard.href).catch(e => console.warn('Working UI style unavailable', e));
  const KEY = 'taskiap.workspace.theme', de = document.documentElement;
  try { const t = localStorage.getItem(KEY); if (t) de.dataset.theme = t } catch (e) {}
  const dark = () => de.dataset.theme === 'dark' || (!de.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  // The button: the frame's (look.css .iconbtn) where the page has it, else the same in the kit's sizes, in the bar's own colour;
  // at the right of a line of links without making it taller. The notes' bar on a phone as the kit's (.k-bar): the links on a
  // second line, and the bar scrolls away. Written now, not once the page is read, so the bar is laid out once.
  document.head.insertAdjacentHTML('beforeend', `<style>:where(#theme) { flex: none; align-self: center; width: var(--target, 44px); height: var(--target, 44px); padding: 0;
    border: 0; border-radius: var(--r-m); background: none; color: inherit; cursor: pointer; } :where(#theme):hover { background: color-mix(in srgb, currentColor 12%, transparent); }
    :where(#theme) svg { display: block; margin: auto; width: 22px; height: 22px; } :where(body:not(.framed) .top, .sb-top) > #theme { margin: -10px 0 -10px auto; }
    @media (max-width: 640px) { header.bar { position: relative; flex-wrap: wrap; row-gap: 0; } header.bar > nav { order: 3; flex: 1 0 100%; margin-left: 0; justify-content: flex-start; }
      header.bar > #theme { margin-left: auto; } }</style>`);
  addEventListener('DOMContentLoaded', () => {
    const bar = document.querySelector('.top, header.bar, .hud, .sb-top');
    if (!bar || document.getElementById('theme')) return;   // a page in the frame has its own
    // icons.js's theme icon: a circle, half filled
    bar.insertAdjacentHTML('beforeend', `<button id="theme" class="iconbtn"><svg class="ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true" focusable="false"><path d="M12 12m-8.5 0a8.5 8.5 0 1 0 17 0 8.5 8.5 0 1 0-17 0"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none"/></svg></button>`);
    const theme = document.getElementById('theme'), label = () => { const t = dark() ? 'Switch to light' : 'Switch to dark'; theme.title = t; theme.setAttribute('aria-label', t) }; label();
    theme.onclick = () => { de.dataset.theme = dark() ? 'light' : 'dark'; try { localStorage.setItem(KEY, de.dataset.theme) } catch (e) {} label() };
  });
})();
