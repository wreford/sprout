// One small, cacheable visual vocabulary for landing, launcher, and intros.
const brand=(icon,intro=null,label=null)=>Object.freeze({icon,intro,label});
export const BRANDS=Object.freeze({
 home:brand('taskiap-mark',null,'Project home'),today:brand('today','today','TODAY'),pulse:brand('pulse-mark','pulse','PULSE'),
 rounds:brand('rounds','rounds','ROUNDS'),site:brand('site','site','SITE'),path:brand('path','path','PATH'),
 'iap-room':brand('iap-mark','iap','IAP'),lab:brand('lab-mark','lab','Lab'),wbs:brand('scope','scope','SCOPE'),pack:brand('pack','pack','PACK'),stock:brand('stock','stock','STOCK'),
 requirements:brand('trace','trace','TRACE'),atlas:brand('core-mark','core','CORE'),sops:brand('procs','procs','PROCS'),
 xtrud:brand('xtrud-mark','xtrud','XTRŮD'),hal:brand('hal',null,'HAL'),sprout:brand('sprout','sprout','Sprout')
});
const aliases={"change-orders":"wbs","quantity-progress":"pack","estimate-control":"wbs","commercial-controls":"wbs","transmittal-workspace":"requirements","model-federation":"site","crew-capacity":"path","turnover-systems":"pack","design-impact":"site","requirements-workspace":"requirements","core-record":"atlas","knowledge-workspace":"atlas","document-workspace":"atlas","commitment-workspace":"scope","risk-workspace":"path",inventory:'stock',iap:'iap-room',core:'atlas',scope:'wbs',trace:'requirements',procs:'sops','path-fmc':'path','schedule':'path','schedule-studio':'path','path-controls':'path','site-inspect':'site','xtrud-study':'xtrud','drawing-viewer':'xtrud','core-workbench':'atlas','rounds-pack':'rounds','field-reports':'pulse','pack-unlock':'pack','pack-jar':'pack','path-multiverse':'path','path-hail-mary':'path','scope-detail':'wbs','scope-path':'wbs','trace-legal':'requirements','site-path':'site','site-pulse':'site','site-pack':'site','pulse-path':'pulse','personal-todo':'today','handoff':'today','app-creator':'sprout','sprout-live':'sprout','contract-blackout':'requirements','triage':'atlas','project-shape':'atlas','missing-records':'atlas'};
export const brandOf=key=>BRANDS[aliases[key]||key]||null;
export const brandURL=key=>{const b=brandOf(key);return b?'/icons/'+b.icon+'.svg':null};
export function brandImage(key,size=32){
 const src=brandURL(key);if(!src)return null;
 const img=document.createElement('img');img.src=src;img.alt='';img.width=size;img.height=size;img.className='app-brand-mark';img.decoding='async';return img;
}

// Same SVG in the launcher, favicon, and compact current-app chrome. Reuse
// existing art; only decorative mark is added, with the app title accessible.
export function installBrandChrome(bar,key,after){
 const b=brandOf(key);if(!b||!bar||bar.querySelector('.current-app-mark'))return null;
 const url=brandURL(key),fav=document.querySelector('link[rel=icon]');
 if(fav&&fav.getAttribute('href')!==url)fav.href=url;
 const same=[...bar.querySelectorAll('img')].find(img=>new URL(img.src,document.baseURI).pathname===url);if(same)return same;
 const img=brandImage(key,25);img.classList.add('current-app-mark');img.title=b.label;img.alt=b.label;
 if(after?.parentElement===bar)after.after(img);else bar.prepend(img);
 return img;
}
