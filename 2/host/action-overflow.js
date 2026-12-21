// One secondary action surface. The owning controls, event handlers, data and
// permissions stay in their original screen. No text-based guessing and no
// scanning on each render: CSS handles placement; candidates are read on open.
import {routeOf} from './workspace-views.js';
import {CORE_REGISTER_ROUTES} from './core-directory.js';
const EXPORT='Export CSV', REFRESH='Refresh project data';
const rows=(...pairs)=>pairs.map(([selector,label])=>({selector,label}));
const csv=rows(['.v-csv',EXPORT]);
const nativeExports=new Set(['wbs','schedule','rfi','submittals','minutes','change-orders','register','requirements','document-workspace',...CORE_REGISTER_ROUTES]);
const specs=Object.freeze({
 atlas:rows(['[data-cw-csv]',EXPORT],['a.cw-link[href*="sqlite"]','Open SQL query in Lab'],['[data-cw-sprout]','Open selected data in Sprout']),
 'core-workbench':rows(['[data-cw-csv]',EXPORT],['a.cw-link[href*="sqlite"]','Open SQL query in Lab'],['[data-cw-sprout]','Open selected data in Sprout']),
 wbs:rows(['.secondary-prepare-csv','Prepare CSV export']),
 pack:rows(['#refresh',REFRESH]),
 stock:rows(['#stock-refresh',REFRESH]),
 'site-inspect':rows(['#csv',EXPORT],['#geo','Export GeoJSON']),
 'model-federation':rows(['#export',EXPORT]),
 requirements:rows(['#tw-export','Export filtered CSV'],['#tw-reload',REFRESH]),
 'path-controls':rows(['#export','Export filtered CSV']),
 'schedule-studio':rows(['#export-inputs','Export schedule inputs CSV'],['#reload',REFRESH]),
 'scope-path':rows(['#export',EXPORT],['#refresh',REFRESH]),
 'estimate-control':rows(['#ec-export',EXPORT],['#ec-reload',REFRESH]),
 'turnover-systems':rows(['#to-export','Export filtered CSV'],['#to-refresh',REFRESH]),
 'design-impact':rows(['#di-export',EXPORT],['#di-reload',REFRESH]),
 'document-workspace':rows(['#comm-export','Export shown CSV'],['#comm-reload',REFRESH]),
 commitments:rows(['#comm-export','Export shown CSV'],['#comm-reload',REFRESH]),
 risks:rows(['#rw-export',EXPORT]),
 'commercial-controls':rows(['#cf-reload',REFRESH]),
 'change-orders':rows(['#cf-reload',REFRESH]),
 'transmittal-workspace':rows(['#tr-reload',REFRESH]),
 assumptions:rows(['#reload',REFRESH]),lessons:rows(['#reload',REFRESH]),
 'quantity-progress':rows(['[data-optional-action="claims-csv"]','Export selected claims CSV'],['#reload',REFRESH]),
 'site-pack':rows(['#refresh',REFRESH]),'pulse-path':rows(['#pp-refresh',REFRESH]),
 budget:rows(['[data-b="csv"]','Export budget CSV']),
 time:rows(['[data-b="csv"]','Export current week CSV']),
 library:rows(['[data-csv]','Export bill of materials CSV']),
 'path-multiverse':rows(['#refresh','Refresh scenario snapshot']),
 'path-hail-mary':rows(['#export','Export recovery scenario'])
});
export function actionSpecs(key,source=''){
 const aliases=['packages','submittals','documents'].includes(key)?'document-workspace':key;
 // Native CSS rules and static legacy register routes can coexist.
 const found=[...(nativeExports.has(key)?csv:[]),...(specs[key]||specs[aliases]||[])];
 if(key==='core-workbench'||key==='atlas')return [...specs.atlas];
 if(source.endsWith('/requirements-workspace.html')&&key==='requirements')return [...csv,...specs.requirements];
 return found.filter((v,i,a)=>a.findIndex(x=>x.selector===v.selector)===i);
}
const el=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n};
export function actionAvailable(n){
 if(!n?.isConnected||n.disabled||n.hidden||n.getAttribute('aria-disabled')==='true')return false;
 // The control itself is deliberately hidden by overflow CSS. Inspect its
 // ancestors instead, so inactive tabs, closed disclosures and dialogs stay out.
 for(let p=n.parentElement;p&&p!==document.body;p=p.parentElement){
   if(p.hidden||p.inert||p.getAttribute('aria-hidden')==='true'||(p.tagName==='DIALOG'&&!p.open)||(p.tagName==='DETAILS'&&!p.open))return false;
   if(getComputedStyle(p).display==='none')return false;
 }
 return true;
}
function candidates(config){
 const seen=new Set(),result=[];
 for(const r of config)for(const n of document.querySelectorAll(r.selector)){
  if(seen.has(n)||!actionAvailable(n))continue;
  seen.add(n);result.push({label:n.dataset.optionalLabel||r.label,n});
 }
 return result;
}
export function mountActionOverflow(bar,route=routeOf(location.href)){
 if(!bar||document.querySelector('[data-action-overflow-trigger]'))return false;
 let config=actionSpecs(route,location.pathname);
 if(!config.length)return false;
 const trigger=el('button','action-overflow-trigger','⋯');trigger.type='button';trigger.dataset.actionOverflowTrigger='1';trigger.title='More actions';trigger.setAttribute('aria-label','More actions');trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
 const demo=bar.querySelector('.demo-context'),theme=bar.querySelector('#theme'),anchor=demo||theme||bar.querySelector('[data-hal-anchor]');
 if(anchor)anchor.before(trigger);else bar.append(trigger);
 if(demo)demo.hidden=true;
 const dialog=el('dialog','action-overflow-dialog');dialog.setAttribute('aria-label','More actions');
 const head=el('header','action-overflow-head'),title=el('h2',null,'More actions'),close=el('button','action-overflow-close','×');close.type='button';close.setAttribute('aria-label','Close actions');head.append(title,close);
 const actions=el('div','action-overflow-list');dialog.append(head,actions);document.body.append(dialog);
 const style=el('style');style.dataset.actionOverflowStyle='1';document.head.append(style);
 // Selectors only hide the exact controls declared by the owning screen.
 // Keep local print, work authorization, edit, capture, save and review actions.
 function configure(){
  config=actionSpecs(routeOf(location.href),location.pathname);
  style.textContent=config.length?'body[data-action-overflow] :is('+config.map(x=>x.selector).join(',')+'){display:none!important}':'';
  trigger.hidden=!config.length;if(demo)demo.hidden=!!config.length;
 }
 document.body.dataset.actionOverflow='ready';
 configure();
 function hide(){if(dialog.open)dialog.close()}
 trigger.onclick=()=>{actions.replaceChildren();
   for(const {label,n} of candidates(config)){
    const b=el('button','action-overflow-item',label);b.type='button';
    b.onclick=()=>{hide();if(actionAvailable(n))n.click()};actions.append(b);
   }
   if(!actions.children.length)actions.append(el('p','action-overflow-note','No additional actions are available in this view.'));
   const about=el('a','action-overflow-item','About this demonstration');about.href='/about.html#limits';actions.append(about);
   trigger.setAttribute('aria-expanded','true');dialog.showModal();close.focus({preventScroll:true});
 };
 close.onclick=hide;dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');const active=document.activeElement;if(trigger.isConnected&&!trigger.hidden&&(active===document.body||dialog.contains(active)))trigger.focus({preventScroll:true})});dialog.addEventListener('click',e=>{if(e.target===dialog)hide()});
 addEventListener('hashchange',configure);
 return true;
}
