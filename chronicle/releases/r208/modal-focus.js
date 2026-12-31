// Shared native-dialog focus lifecycle, including menus which replace their
// contents in place. The browser still owns modal trapping and Escape.
const linkedHeading=(content)=>Array.from(content.querySelectorAll('h1,h2,h3,[role="heading"]')).find(h=>h.textContent.trim()&&!h.closest('[hidden]'))||null;
const titleOf=content=>linkedHeading(content)?.textContent.trim()||'';
export function modalControlKey(node){
 if(!node||!node.matches('button,input,select,textarea,a[href],summary'))return null;
 if(node.id)return 'id:'+node.id;
 const d=node.dataset;
 if(!d.do&&!d.support)return null;
 // Keep identities semantic, not visual state such as aria-pressed or glow.
 const keys=['do','support','id','mode','key','tech','project','city','kind','choice','queue','category','rival','target'];
 return node.tagName+':'+keys.filter(k=>Object.hasOwn(d,k)).map(k=>k+'='+JSON.stringify(d[k])).join(':')
}
const available=node=>node?.isConnected&&!node.disabled&&!node.closest('[hidden],[inert]')&&node.getClientRects().length>0;
export function replaceModalContent(dialog,content,html){
 const wasOpen=dialog.open,previousTitle=wasOpen?titleOf(content):null,active=dialog.ownerDocument.activeElement,
 key=wasOpen&&dialog.contains(active)?modalControlKey(active):null;
 content.innerHTML=html;content.scrollTop=0;
 const heading=linkedHeading(content);
 if(heading){
  if(!heading.id)heading.id='active-dialog-title';
  heading.tabIndex=-1;
  dialog.setAttribute('aria-labelledby',heading.id);dialog.removeAttribute('aria-label')
 }else{
  content.tabIndex=-1;dialog.removeAttribute('aria-labelledby');dialog.setAttribute('aria-label','Game details')
 }
 if(!wasOpen)dialog.showModal();
 const same=wasOpen&&previousTitle&&previousTitle===titleOf(content),matches=same&&key?Array.from(dialog.querySelectorAll('button,input,select,textarea,a[href],summary')).filter(n=>modalControlKey(n)===key&&available(n)):[];
 // New screen: announce its heading, not a potentially consequential action.
 // A repeated filter or preference screen keeps its exact surviving control.
 if(matches.length===1)matches[0].focus();
 else (heading||content).focus({preventScroll:true})
}
export function recoverModalFocus(dialog){
 const doc=dialog.ownerDocument,active=doc.activeElement;
 if(dialog.open||active&&active!==doc.body&&active!==doc.documentElement&&active.isConnected)return;
 for(const selector of ['#home-play','#app .nav button[aria-selected="true"]','#more']){
  const target=doc.querySelector(selector);
  if(available(target)){target.focus({preventScroll:true});return}
 }
}
