// One small, cacheable visual vocabulary for landing, launcher, and intros.
const brand=(icon,intro=null,label=null)=>Object.freeze({icon,intro,label});
export const BRANDS=Object.freeze({
 home:brand('taskiap-mark',null,'Project home'),today:brand('today','today','TODAY'),pulse:brand('pulse-mark','pulse','PULSE'),
 rounds:brand('rounds','rounds','ROUNDS'),site:brand('site','site','SITE'),path:brand('path','path','PATH'),
 'iap-room':brand('iap-mark','iap','IAP'),lab:brand('lab-mark','lab','Lab'),wbs:brand('scope','scope','SCOPE'),pack:brand('pack','pack','PACK'),
 requirements:brand('trace','trace','TRACE'),atlas:brand('core-mark','core','CORE'),sops:brand('procs','procs','PROCS'),
 xtrud:brand('xtrud-mark','xtrud','XTRŮD'),hal:brand('hal',null,'HAL'),sprout:brand('sprout','sprout','Sprout')
});
const aliases={iap:'iap-room',core:'atlas',scope:'wbs',trace:'requirements',procs:'sops','path-fmc':'path','schedule':'path','schedule-studio':'path','path-controls':'path','site-inspect':'site','xtrud-study':'xtrud','core-workbench':'atlas','rounds-pack':'rounds','field-reports':'pulse'};
export const brandOf=key=>BRANDS[aliases[key]||key]||null;
export const brandURL=key=>{const b=brandOf(key);return b?'/icons/'+b.icon+'.svg':null};
export function brandImage(key,size=32){
 const src=brandURL(key);if(!src)return null;
 const img=document.createElement('img');img.src=src;img.alt='';img.width=size;img.height=size;img.className='app-brand-mark';img.decoding='async';return img;
}
