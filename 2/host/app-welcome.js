// Explicit app launches opt in; direct data and subview links never download animation assets.
import {introsEnabled,setIntrosEnabled} from "./app-launch.js";
import {sourcePath} from "./canonical-routes.js";
const page = new URL(location.href);
const source=sourcePath(page.pathname);
const allowed = {
  '/2/lab/sprout.html': ['sprout','Sprout'], '/2/apps/iap-room.html': ['iap','IAP'], '/2/lab/': ['lab','Lab'], '/2/lab/index.html': ['lab','Lab'],
  '/2/apps/atlas.html': ['core','CORE'], '/2/apps/site.html': ['site','SITE'], '/2/apps/path.html': ['path','PATH'],
  '/2/apps/wbs.html': ['scope','SCOPE'], '/2/apps/today.html': ['today','TODAY'], '/2/apps/sops.html': ['procs','PROCS'],
  '/2/apps/pulse.html': ['pulse','PULSE'], '/2/apps/requirements.html': ['trace','TRACE'],
  '/2/lab/rounds.html': ['rounds','ROUNDS'], '/2/apps/pack.html': ['pack','PACK'], '/2/apps/stock.html': ['stock','STOCK'], '/2/lab/one-shift-pack.html': ['pack','PACK'],
  '/parametricIDE/': ['xtrud','Xtrůd'], '/parametricIDE/index.html': ['xtrud','Xtrůd'], '/2/apps/xtrud.html': ['xtrud','Xtrůd'], '/2/lab/one-shift-xtrud.html': ['xtrud','Xtrůd'], '/2/lab/mother-of-all-demos/fmc.html': ['path-fmc','Full Monte Carlo']
};
const route = Object.keys(allowed).find(path => source===path);
const entry = route === '/2/apps/path.html' && page.searchParams.get('intro') === 'path-fmc' ? ['path-fmc','Full Monte Carlo'] : allowed[route];
export function showIntro(slug=entry?.[0],label=entry?.[1]) {
  if(!entry||!label||(slug!==allowed[route]?.[0]&&!(slug==='path-fmc'&&route==='/2/apps/path.html'))||typeof HTMLDialogElement==='undefined'||document.querySelector('.taskiap-app-welcome'))return;
  const dialog = document.createElement('dialog');
  dialog.className = 'taskiap-app-welcome';
  dialog.setAttribute('aria-labelledby','taskiap-app-welcome-title');
  dialog.innerHTML = '<style>.taskiap-app-welcome{box-sizing:border-box;width:min(1000px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;color:#edf7fa;background:#142531;border:1px solid #56717e;border-radius:14px;padding:clamp(10px,2vw,20px);font:16px/1.4 system-ui}.taskiap-app-welcome::backdrop{background:#080e14ed}.taskiap-app-welcome h2{margin:0;font-size:clamp(1.05rem,3vw,1.65rem)}.taskiap-app-welcome header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 10px;padding:0}.taskiap-app-welcome iframe{display:block;width:100%;aspect-ratio:8/5;max-height:calc(100dvh - 112px);border:0;border-radius:7px;background:#081820}.taskiap-app-welcome .intro-actions{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}.taskiap-app-welcome [data-intro-off]{background:transparent;color:inherit;border:1px solid #56717e;font-weight:400}.taskiap-app-welcome button{min-height:44px;padding:.45rem .8rem;background:#59d9d5;color:#122636;border:0;border-radius:6px;font:500 15px system-ui;cursor:pointer;white-space:nowrap}.taskiap-app-welcome button:focus-visible{outline:2px solid white;outline-offset:3px}@media(orientation:landscape) and (max-height:550px){.taskiap-app-welcome{inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;border:0;border-radius:0;margin:0;padding:max(4px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(4px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));background:#081820;overflow:hidden}.taskiap-app-welcome header{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(6px,env(safe-area-inset-top));margin:0;z-index:2}.taskiap-app-welcome h2{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}.taskiap-app-welcome button{background:#142531e8;color:#edf7fa;border:1px solid #56717e}.taskiap-app-welcome [data-intro-media]{position:absolute;inset:0;display:grid;place-items:center}.taskiap-app-welcome iframe{display:block;width:100vw;height:100dvh;max-height:100dvh;aspect-ratio:auto;border-radius:0}}</style><header><h2 id="taskiap-app-welcome-title"></h2><div class="intro-actions"><button type="button" data-intro-off>Disable intros</button><button type="button" data-intro-open>Skip to app</button></div></header><div data-intro-media></div>';
  const skip=dialog.querySelector('[data-intro-open]'), media=dialog.querySelector('[data-intro-media]');
  dialog.querySelector('h2').textContent=label+' introduction';
  if(slug==='lab')skip.textContent='Skip to Lab';
  if(slug==='sprout')skip.textContent='Skip to Sprout';
  function preview(forceMotion=false){
    const view=document.createElement('iframe');
    view.title=label+' introductory animation';
    view.sandbox='allow-scripts'; view.allow='autoplay';
    const source=new URL('../../assets/films/'+slug+'.html',import.meta.url);if(forceMotion)source.searchParams.set('play','1');view.src=source.href;
    media.replaceChildren(view);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const play=document.createElement('button');
    play.type='button';play.textContent='Play animation';play.onclick=()=>{preview(true);skip.focus({preventScroll:true});};media.append(play);
  } else preview();
  function dismiss(){
    const live = new URL(location.href);
    live.searchParams.delete('intro');
    history.replaceState(history.state,'',live);
    if(dialog.open) dialog.close();
  }
  const childDismiss=e=>{if(e.source===media.querySelector('iframe')?.contentWindow&&e.data?.type==='taskiap-intro-dismiss')dismiss();};
  window.addEventListener('message',childDismiss);
  skip.onclick=dismiss;
  dialog.querySelector('[data-intro-off]').onclick=()=>{setIntrosEnabled(false);dismiss()};
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  dialog.addEventListener('close',()=>{
    if(new URL(location.href).searchParams.has('intro')) dismiss();
    window.removeEventListener('message',childDismiss);
    dialog.remove();
    const target=document.querySelector('#app h1, #app h2, main h1, .page h1');
    if(target){if(!target.hasAttribute('tabindex'))target.tabIndex=-1;target.focus({preventScroll:true});}
  },{once:true});
  document.body.append(dialog);
  dialog.showModal();
  skip.focus();
}

if(entry&&page.searchParams.get('intro')===entry[0]){if(introsEnabled())showIntro();else{page.searchParams.delete('intro');history.replaceState(history.state,'',page)}}
