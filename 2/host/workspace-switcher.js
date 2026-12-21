// Framed apps already have the canonical tree. Standalone workbenches use it too.
import {mountTree} from './workspace-tree.js';
export function mountViews(){
 if(document.body.classList.contains('framed')||document.querySelector('.workspace-views-button'))return;
 const anchor=document.querySelector('[data-hal-anchor]');if(!anchor)return;
 import('./menu.js').then(M=>M.attachPageMenu()).catch(()=>{});
 const b=document.createElement('button');b.type='button';b.className='workspace-views-button';b.textContent='☰ Tools';b.setAttribute('aria-label','Open project tools');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','workspace-views-panel');anchor.before(b);
 const pane=document.createElement('section');pane.id='workspace-views-panel';pane.className='workspace-views-panel';pane.hidden=true;pane.setAttribute('aria-label','Project tools');document.body.append(pane);
 const head=document.createElement('header');head.className='wv-header';const h=document.createElement('b');h.textContent='Project tools';const x=document.createElement('button');x.type='button';x.className='wv-close';x.textContent='×';x.setAttribute('aria-label','Close tools');head.append(h,x);
 const body=document.createElement('div');pane.append(head,body);const tree=mountTree(body,{onNavigate:()=>close()});
 const style=document.createElement('style');style.textContent=`
.workspace-views-button{min-height:44px;min-width:44px;border:0;border-radius:8px;background:transparent;color:inherit;font:700 12px system-ui;cursor:pointer;white-space:nowrap}
.workspace-views-panel{position:fixed;z-index:110;width:min(330px,calc(100vw - 20px));max-height:calc(100dvh - 66px);overflow:auto;overscroll-behavior:contain;padding:10px;border:1px solid var(--line,#526873);border-radius:10px;background:var(--bg,#16181d);color:var(--fg,#eef0f3);box-shadow:0 8px 28px #0005;font:14px/1.3 system-ui}
.workspace-views-panel[hidden]{display:none!important}.wv-header{display:flex;align-items:center;justify-content:space-between;padding:0 4px 6px}.wv-close{min-height:44px;min-width:44px;border:1px solid var(--line,#526873);border-radius:8px;background:transparent;color:inherit;font-size:22px;cursor:pointer}
body:has(.capturing,.keybar) .workspace-views-button,html[data-view=wall] .workspace-views-button{display:none!important}
@media print{.workspace-views-button,.workspace-views-panel{display:none!important}}`;document.head.append(style);
 function close(focus=false){pane.hidden=true;b.setAttribute('aria-expanded','false');if(focus)b.focus({preventScroll:true})}
 function place(){if(pane.hidden)return;const r=b.getBoundingClientRect(),w=Math.min(330,innerWidth-20);pane.style.left=Math.max(10,Math.min(innerWidth-w-10,r.right-w))+'px';pane.style.top=Math.max(8,r.bottom+5)+'px';pane.style.maxHeight=Math.max(80,innerHeight-r.bottom-15)+'px'}
 function open(){tree.refresh();pane.hidden=false;b.setAttribute('aria-expanded','true');place();x.focus({preventScroll:true})}
 b.onclick=()=>pane.hidden?open():close(true);x.onclick=()=>close(true);
 document.addEventListener('pointerdown',e=>{if(!pane.hidden&&!pane.contains(e.target)&&e.target!==b)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pane.hidden){e.preventDefault();close(true)}});
 document.addEventListener('focusin',e=>{if(!pane.hidden&&e.target!==b&&!pane.contains(e.target))close()});
 addEventListener('resize',place);addEventListener('scroll',place,{passive:true});addEventListener('hashchange',()=>close());
}
