import {activeWorkspace,MINING,TRAIL,miningHome,harbourHome,trailHome} from './project-workspace.js';
import {canonicalEntry,canonicalHref,sourcePath} from "./canonical-routes.js";
// One working-interface contract. Shared frame, workbench navigation and Labs
// all reach this module through the canonical tree. No screen-specific rules.
export function installUIStandard(){
 if(typeof document==='undefined'||typeof window==='undefined')return false;
 const u=new URL(location.href),source=sourcePath(u.pathname);
 // Marketing, printed material, cinematic introductions and embedded models
 // retain their intended art direction and their own viewport.
 if(window.parent!==window||u.searchParams.has('embed')||
   !(/^\/2\/(?:apps|lab|ide|editor|sqlite)(?:\/|$)/.test(source)||/^\/parametricIDE(?:\/|$)/.test(source))||
   source.endsWith('/one-shift-one-plan.html'))return false;
 if(activeWorkspace()===TRAIL&&!source.endsWith('/trail-home.html')){location.replace(trailHome);return false}
 document.documentElement.dataset.uiStandard='readable';
 if(!document.documentElement.dataset.uiRouteLinks){
  document.documentElement.dataset.uiRouteLinks='1';
  const linkFor=e=>{const a=e.target.closest?.('a[href]');if(!a||a.hasAttribute('download'))return;
   const raw=a.getAttribute('href');if(!raw||raw.startsWith('#'))return;
   let next=canonicalHref(raw,document.baseURI);
   if(!a.hasAttribute('data-project-switch')){try{const target=new URL(next,document.baseURI),source=sourcePath(target.pathname);
     if(target.origin===location.origin&&/^\/(?:2\/(?:apps|lab|sqlite|editor|ide)|app\/)/.test(source)){
      const workspace=activeWorkspace();if(workspace===TRAIL){next=trailHome;}else if(workspace===MINING||target.searchParams.has('project'))target.searchParams.set('project',workspace);
      if(workspace===MINING)target.searchParams.delete('intro');if(workspace!==TRAIL)next=target.pathname+target.search+target.hash;
     }}catch{}}
   if(next!==raw)a.setAttribute('href',next);
  };
  // No full-DOM observer on large registers: normalize on link interaction,
  // including keyboard navigation and opening a new tab from the context menu.
  for(const ev of ['pointerdown','focusin','contextmenu','click'])document.addEventListener(ev,linkFor,true);
  // A static alias's <base> deliberately points at its working source. A local
  // hash link must still stay on the clean URL and retain current query data.
  if(canonicalEntry(u.pathname)&&u.pathname!==source)document.addEventListener('click',e=>{
   const a=e.target.closest?.('a[href]'),hash=a?.getAttribute('href');
   if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!hash?.startsWith('#')||hash==='#start-again'||a.target&&a.target!=='_self')return;
   e.preventDefault();location.hash=hash;
  });
 }

 if(!document.querySelector('link[data-ui-standard]')){
   const link=document.createElement('link');link.rel='stylesheet';
   link.href=new URL('./ui-standard.css',import.meta.url).href;
   link.dataset.uiStandard='readable';document.head.append(link);
 }
 return true;
}
installUIStandard();
