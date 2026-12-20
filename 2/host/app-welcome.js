// Landing links opt in; direct app links never download animation assets.
const page = new URL(location.href);
const allowed = {
  '/2/apps/atlas.html': ['core','CORE'], '/2/apps/site.html': ['site','SITE'], '/2/apps/path.html': ['path','PATH'],
  '/2/apps/wbs.html': ['scope','SCOPE'], '/2/apps/today.html': ['today','TODAY'], '/2/apps/sops.html': ['procs','PROCS'],
  '/2/apps/pulse.html': ['pulse','PULSE'], '/2/apps/requirements.html': ['trace','TRACE'],
  '/2/lab/rounds.html': ['rounds','ROUNDS'], '/2/apps/pack.html': ['pack','PACK'], '/2/lab/one-shift-pack.html': ['pack','PACK'],
  '/2/apps/xtrud.html': ['xtrud','Xtrůd'], '/2/lab/one-shift-xtrud.html': ['xtrud','Xtrůd'], '/2/lab/mother-of-all-demos/fmc.html': ['path-fmc','Full Monte Carlo']
};
const route = Object.keys(allowed).find(path => page.pathname.endsWith(path));
const entry = route === '/2/apps/path.html' && page.searchParams.get('intro') === 'path-fmc' ? ['path-fmc','Full Monte Carlo'] : allowed[route];
if (entry && page.searchParams.get('intro') === entry[0] && typeof HTMLDialogElement !== 'undefined') {
  const [slug,label] = entry;
  const dialog = document.createElement('dialog');
  dialog.className = 'taskiap-app-welcome';
  dialog.setAttribute('aria-labelledby','taskiap-app-welcome-title');
  dialog.innerHTML = '<style>.taskiap-app-welcome{box-sizing:border-box;width:min(900px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;color:#edf7fa;background:#142531;border:1px solid #56717e;border-radius:14px;padding:clamp(12px,3vw,24px);font:16px/1.4 system-ui}.taskiap-app-welcome::backdrop{background:#080e14d9}.taskiap-app-welcome h2{margin:0;font-size:clamp(1.25rem,4vw,2rem)}.taskiap-app-welcome header,.taskiap-app-welcome footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:0;padding:0}.taskiap-app-welcome p{color:#b9cbd3;margin:.4em 0 .65em}.taskiap-app-welcome iframe{display:block;width:100%;height:min(52dvh,calc((100vw - 54px) * .5625));border:0;border-radius:7px;background:#081820}.taskiap-app-welcome button{min-height:44px;padding:.45rem .75rem;background:#59d9d5;color:#122636;border:0;border-radius:6px;font:700 15px system-ui;cursor:pointer}.taskiap-app-welcome button:focus-visible{outline:2px solid white;outline-offset:3px}.taskiap-app-welcome footer{justify-content:flex-end;margin-top:12px}</style><header><h2 id="taskiap-app-welcome-title"></h2><button type="button" data-intro-open>Skip to app</button></header><p>See the workflow, then try it on Harbour Island.</p><div data-intro-media></div>';
  const skip=dialog.querySelector('[data-intro-open]'), media=dialog.querySelector('[data-intro-media]');
  dialog.querySelector('h2').textContent=label+' in action';
  function preview(){
    const view=document.createElement('iframe');
    view.title=label+' introductory animation';
    view.sandbox='allow-scripts'; view.allow='autoplay';
    view.src=new URL('../../assets/films/'+slug+'.html',import.meta.url).href;
    media.replaceChildren(view);
    const foot=document.createElement('footer'), open=document.createElement('button');
    open.type='button';open.textContent='Open app';open.onclick=dismiss;
    foot.append(open);media.append(foot);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const play=document.createElement('button');
    play.type='button';play.textContent='Play animation';play.onclick=preview;media.append(play);
  } else preview();
  function dismiss(){
    const live = new URL(location.href);
    live.searchParams.delete('intro');
    history.replaceState(history.state,'',live);
    if(dialog.open) dialog.close();
  }
  skip.onclick=dismiss;
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  dialog.addEventListener('close',()=>{
    if(new URL(location.href).searchParams.has('intro')) dismiss();
    dialog.remove();
    const target=document.querySelector('#app h1, #app h2, main h1, .page h1');
    if(target){if(!target.hasAttribute('tabindex'))target.tabIndex=-1;target.focus({preventScroll:true});}
  },{once:true});
  document.body.append(dialog);
  dialog.showModal();
  skip.focus();
}
