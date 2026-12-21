// One working-interface contract. Shared frame, workbench navigation and Labs
// all reach this module through the canonical tree. No screen-specific rules.
export function installUIStandard(){
 if(typeof document==='undefined'||typeof window==='undefined')return false;
 const u=new URL(location.href);
 // Marketing, printed material, cinematic introductions and embedded models
 // retain their intended art direction and their own viewport.
 if(window.parent!==window||u.searchParams.has('embed')||
   !(/^\/2\/(?:apps|lab|ide|editor|sqlite)(?:\/|$)/.test(u.pathname)||/^\/parametricIDE(?:\/|$)/.test(u.pathname))||
   u.pathname.endsWith('/one-shift-one-plan.html'))return false;
 document.documentElement.dataset.uiStandard='readable';
 if(!document.querySelector('link[data-ui-standard]')){
   const link=document.createElement('link');link.rel='stylesheet';
   link.href=new URL('./ui-standard.css',import.meta.url).href;
   link.dataset.uiStandard='readable';document.head.append(link);
 }
 return true;
}
installUIStandard();
