import {brandOf,brandImage} from './brands.js';
import {VIEWS,routeOf,relatedViews,currentContext,viewURL,PROJECT,relatedGroups} from './workspace-views.js';
export function mountViews(){
 if(document.querySelector('.workspace-views-button'))return;
 const key=routeOf(location.href),related=relatedViews(key);if(!related.length)return;
 const anchor=document.querySelector('.mainwrap > .top #theme,[data-hal-anchor]');
 if(!anchor)return;
 const b=document.createElement('button');b.type='button';b.className='workspace-views-button';b.textContent='Views';b.title='Related project views';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','workspace-views-panel');anchor.before(b);
 const pane=document.createElement('section');pane.id='workspace-views-panel';pane.className='workspace-views-panel';pane.hidden=true;pane.setAttribute('aria-label','Related project views');document.body.append(pane);
 const style=document.createElement('style');style.textContent=`
.workspace-views-button{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:0 7px;min-height:44px;min-width:44px;border:0;border-radius:8px;color:inherit;background:transparent;font:700 12px/1 system-ui;white-space:nowrap;cursor:pointer}
.workspace-views-button::after{content:'▾';font-size:10px;opacity:.7}.workspace-views-button:hover,.workspace-views-button[aria-expanded=true]{background:#779aac30}.workspace-views-button:focus-visible,.workspace-views-panel a:focus-visible{outline:2px solid #60d9d3;outline-offset:2px}
.workspace-views-panel{position:fixed;z-index:110;box-sizing:border-box;width:min(330px,calc(100vw - 20px));max-height:min(510px,calc(100dvh - 76px));overflow:auto;overscroll-behavior:contain;padding:12px;border:1px solid #526873;border-radius:12px;background:#18252f;color:#eef5f7;box-shadow:0 12px 38px #0008;font:14px/1.3 system-ui}
.workspace-views-panel[hidden]{display:none!important}
body.framed .workspace-views-panel,body:has(.est) .workspace-views-panel{background:var(--bg,#18252f);color:var(--fg,#eef5f7);border-color:var(--line,#526873);box-shadow:0 8px 28px #0004}
body.framed .workspace-views-panel .wv-context,body.framed .workspace-views-panel .wv-link small,body:has(.est) .workspace-views-panel .wv-context,body:has(.est) .workspace-views-panel .wv-link small{color:var(--muted,#b4c7cf)}
body.framed .workspace-views-panel .wv-group,body:has(.est) .workspace-views-panel .wv-group{color:var(--accent,#7fdbd5)}
body.framed .workspace-views-panel .wv-link:hover,body:has(.est) .workspace-views-panel .wv-link:hover{background:var(--soft,#29434d)}
body.framed .workspace-views-panel .wv-close,body:has(.est) .workspace-views-panel .wv-close{border-color:var(--line,#526873)}
/* On tiny screens the same related links are inside Views rather than
   competing with the model, HAL and the current project's title. */
@media(max-width:599px){.lens-head nav:has(.workspace-views-button) a,.lens:has(.workspace-views-button) .lens-head nav a,header:has(.workspace-views-button) #development,header:has(.workspace-views-button) #pulse,header:has(.workspace-views-button) #view3d{display:none!important}}
.wv-header{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:0 3px 8px}.wv-header b{font-size:14px}.wv-close{min-width:36px;min-height:36px;padding:3px;border:1px solid #526873;border-radius:8px;background:transparent;color:inherit;font:21px/1 system-ui;cursor:pointer}
.wv-context{margin:0 3px 12px;overflow-wrap:anywhere;color:#b4c7cf;font-size:11px}.wv-group{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#7fdbd5;margin:10px 4px 4px;font-weight:700}.wv-link{display:block;box-sizing:border-box;min-height:44px;padding:7px 9px;border-radius:7px;color:inherit!important;text-decoration:none!important;font:inherit;white-space:normal!important}.wv-link:hover{background:#29434d}.wv-link strong,.wv-link small{display:block}.wv-link small{color:#b4c7cf;font-size:11px;margin-top:2px}.wv-link[aria-disabled=true]{opacity:.5}
body:has(.capturing,.keybar) .workspace-views-button,html[data-view=wall] .workspace-views-button{display:none!important}
@media(max-width:360px){.workspace-views-button{padding:0 3px;font-size:11px;gap:2px;min-width:43px}}
.wv-intro{width:100%;text-align:left;min-height:44px;margin:0 0 9px;padding:8px;border-radius:7px;border:1px solid #415f68;background:#2a5961;color:#eefafa;cursor:pointer;font:650 12px system-ui}.wv-intro::before{content:"";display:inline-block;width:0;height:0;border-top:5px solid transparent;border-bottom:5px solid transparent;border-left:8px solid currentColor;margin-right:7px}.wv-branded{display:flex!important;gap:8px;align-items:center}.wv-branded img{border-radius:6px;flex:none}.wv-branded span{min-width:0}
@media print{.workspace-views-button,.workspace-views-panel{display:none!important}}`;document.head.append(style);
 function close(focus=false){pane.hidden=true;b.setAttribute('aria-expanded','false');if(focus)b.focus({preventScroll:true})}
 function place(){if(pane.hidden)return;const r=b.getBoundingClientRect(), w=Math.min(330,innerWidth-20);pane.style.left=Math.max(10,Math.min(innerWidth-w-10,r.right-w))+'px';pane.style.top=Math.max(8,r.bottom+5)+'px';pane.style.maxHeight=Math.max(80,innerHeight-r.bottom-15)+'px'}
 function open(){
  const current=currentContext();pane.replaceChildren();
  const head=document.createElement('div');head.className='wv-header';const h=document.createElement('b');h.textContent='Switch view';const x=document.createElement('button');x.type='button';x.className='wv-close';x.textContent='×';x.setAttribute('aria-label','Close views');x.onclick=()=>close(true);head.append(h,x);pane.append(head);const branded=brandOf(current.route);if(branded?.intro&&['atlas','site','path','iap-room','wbs','today','sops','pulse','requirements','rounds','pack','xtrud','xtrud-study'].includes(current.route)){const intro=document.createElement('button');intro.type='button';intro.className='wv-intro';intro.textContent='Play '+branded.label+' introduction';intro.onclick=()=>{close();import('./app-welcome.js').then(m=>m.showIntro(branded.intro,branded.label));};pane.append(intro)}
  const note=document.createElement('p');note.className='wv-context';note.textContent=(current.project===PROJECT?'Harbour Island':current.project||(current.route==='xtrud'?'Independent CAD workspace':'All projects'))+' · '+(VIEWS[current.route]?.label||'Project');pane.append(note);const chosen=['activity','object','report','package','wbs'].filter(k=>current[k]);if(chosen.length){const sel=document.createElement('p');sel.className='wv-context';sel.textContent=chosen.map(k=>k.charAt(0).toUpperCase()+k.slice(1)+': '+current[k]).join(' · ');pane.append(sel)}
  for(const [label,subset] of relatedGroups(current.route)){
   const title=document.createElement('div');title.className='wv-group';title.textContent=label;pane.append(title);
   for(const k of subset){const v=VIEWS[k],href=viewURL(k,current),a=document.createElement(href?'a':'span');a.className='wv-link';if(href)a.href=href;else a.setAttribute('aria-disabled','true');const strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=v.label;small.textContent=href?v.description:'Harbour Island only';const mark=brandImage(k,26);if(mark){a.classList.add('wv-branded');const copy=document.createElement('span');copy.append(strong,small);a.append(mark,copy)}else a.append(strong,small);pane.append(a)}
  }
  pane.hidden=false;b.setAttribute('aria-expanded','true');place();pane.querySelector('a[href]')?.focus({preventScroll:true})
 }
 b.onclick=()=>pane.hidden?open():close(true);
 document.addEventListener('pointerdown',e=>{if(!pane.hidden&&!pane.contains(e.target)&&e.target!==b)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden){e.preventDefault();close(true)}});
 document.addEventListener('focusin',e=>{if(!pane.hidden&&e.target!==b&&!pane.contains(e.target))close()});
 addEventListener('resize',place);addEventListener('scroll',place,{passive:true});addEventListener('hashchange',()=>close());
}
