import {activeWorkspace,MINING,miningHome,harbourHome} from './project-workspace.js';
import {screenVisible,settingsURL} from './workspace-visibility.js';
// One tree, used by the normal shell and standalone workbenches.
import "./ui-standard.js";
import {TREE,VIEWS,routeOf,currentContext,viewURL} from './workspace-views.js';
import {sourcePath} from './canonical-routes.js';
import {brandImage,brandOf} from './brands.js';
import {icon} from './icons.js';
import {appLaunchURL,introsEnabled,setIntrosEnabled} from './app-launch.js';
const branchKey={Project:'home',TODAY:'today',PULSE:'pulse',ROUNDS:'rounds',SITE:'site',PATH:'path',IAP:'iap-room',SCOPE:'wbs',PACK:'pack',STOCK:'stock',TRACE:'requirements',CORE:'atlas',PROCS:'sops','XTRŮD':'xtrud',Resources:'lab'};
const branchPurpose={TODAY:'Day plan',PULSE:'Field log',ROUNDS:'Walkdowns',SITE:'Model & map',PATH:'Schedule & risk',IAP:'Crew planning',SCOPE:'Cost & quantities',PACK:'Work packages',STOCK:'Materials',TRACE:'Requirements',CORE:'Records',PROCS:'Procedures',XTRŮD:'CAD'};
const flatten=items=>items.flatMap(x=>typeof x==='string'?[x]:flatten(x[1]));
const names={home:'Project home',today:'Day plan',pulse:'Field log',rounds:'Walkdown planner',site:'Model & map',path:'Forecast', 'iap-room':'Crew planning room',wbs:'Work breakdown',pack:'Packages',stock:'Materials & kits',requirements:'Requirements',atlas:'Data browser',sops:'Procedures',xtrud:'CAD workspace',lab:'Lab home'};
const isReplayRoute=k=>(k!=='sprout'||sourcePath(location.pathname)==='/2/lab/sprout.html')&&['today','pulse','rounds','site','path','iap-room','wbs','pack','pack-jar','pack-unlock','stock','requirements','atlas','core-workbench','sops','xtrud','xtrud-study','lab','sprout'].includes(k);
const leaves=new Set(TREE.flatMap(([,items])=>flatten(items)));
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const plain=s=>String(s||'').toLocaleLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
export function treeStyle(){if(!document.querySelector('link[data-workspace-tree]')){const css=el('link');css.rel='stylesheet';css.href=new URL('./workspace-tree.css',import.meta.url).href;css.dataset.workspaceTree='1';document.head.append(css)}}
export function mountTree(container,{extra=[],allowReset=false,onNavigate=()=>{}}={}){
 treeStyle();const nav=el('div','workspace-tree'), search=el('input','tree-search');search.type='search';search.placeholder='Find a screen…';search.setAttribute('aria-label','Find a screen');search.autocomplete='off';
 const options=el('div','tree-branches'),empty=el('p','tree-empty','No matching screens. Try a different word.');empty.hidden=true;
 const settings=el('a','tree-leaf','Screen settings');settings.href=settingsURL();const chooser=el('a','tree-leaf','Choose portfolio');chooser.href='/';nav.append(search,options,empty,settings,chooser);const entries=[],groups=[];
 function leaf(key,ancestor){const v=VIEWS[key];if(!v)return null;const a=el('a','tree-leaf');a.dataset.viewKey=key;a.append(el('span','tree-leaf-name',activeWorkspace()===MINING?(v.label==='Work breakdown'?'SCOPE':v.label):names[key]||v.label));a.title=v.description;entries.push({a,key,words:plain([key,names[key],v.label,v.description,...ancestor].join(' '))});return a}
 function branch(label,items,parents=[]){
  const group=el('details','tree-branch'),summary=el('summary','tree-summary');if(!parents.length){const mark=brandImage(branchKey[label],24),slot=el('i','tree-mark');if(mark)slot.append(mark);else slot.innerHTML=icon('tools');summary.append(slot)}
  const name=el('span','tree-summary-name',label);summary.append(name);if(!parents.length&&branchPurpose[label])summary.append(el('span','tree-purpose',branchPurpose[label]));group.append(summary);groups.push({group,keys:flatten(items)});
  for(const x of items){const node=typeof x==='string'?leaf(x,[...parents,label]):branch(x[0],x[1],[...parents,label]);if(node)group.append(node)}return group
 }
 if(activeWorkspace()===MINING){for(const key of [...new Set(TREE.flatMap(([,items])=>flatten(items)))]){const a=leaf(key,[]);if(a){const mark=brandImage(key,22);if(mark)a.prepend(mark);options.append(a)}}}else for(const [label,items] of TREE)options.append(branch(label,items));
 const leftovers=extra.filter(x=>x.key&&!leaves.has(x.key)&&!['apps','index','start-again','films','lab'].includes(x.key));
 const extraGroup=el('details','tree-branch');extraGroup.append(el('summary','tree-summary','Other resources'));groups.push({group:extraGroup,keys:[]});
 const seen=new Set();
 for(const item of leftovers){if(seen.has(item.key))continue;seen.add(item.key);const a=item.a.cloneNode(true);a.className='tree-leaf';a.removeAttribute('aria-current');extraGroup.append(a);entries.push({a,key:null,words:plain(a.textContent+' '+item.key+' Other resources')})}
 if(allowReset){const a=el('a','tree-leaf','Reset demonstration data');a.href='#start-again';extraGroup.append(a);entries.push({a,key:null,words:'reset demonstration data start again'})}
 if(extraGroup.children.length>1)options.append(extraGroup);else groups.pop();
 const intro=el('button','tree-intro');intro.type='button';intro.hidden=true;nav.append(intro);
 const preference=el('button','tree-intro');preference.type='button';preference.setAttribute('role','switch');nav.append(preference);
 preference.onclick=()=>{setIntrosEnabled(!introsEnabled());refresh()};
 let lastRoute='',wasOpen=null;
 function refresh(){
  const c=currentContext(),active=routeOf(location.href);for(const {a,key} of entries){if(!key)continue;const href=appLaunchURL(key,c);if(href){a.href=href;a.removeAttribute('aria-disabled');a.title=VIEWS[key].description}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.title=VIEWS[key].description+' · Harbour Island only'}
   if(key===active){a.classList.add('on');a.setAttribute('aria-current','page')}else{a.classList.remove('on');a.removeAttribute('aria-current')}
  }
  if(lastRoute!==active){for(const {group,keys} of groups){const on=keys.includes(active);group.classList.toggle('tree-current-branch',on);if(on)group.open=true}lastRoute=active}
  filter();
  const enabled=introsEnabled();preference.hidden=activeWorkspace()===MINING;preference.textContent='Optional introductions: '+(enabled?'On':'Off');preference.setAttribute('aria-checked',String(enabled));
  const b=brandOf(c.route);intro.hidden=activeWorkspace()===MINING||!b?.intro||!isReplayRoute(c.route);if(!intro.hidden){intro.textContent='Play '+b.label+' introduction';intro.onclick=()=>{onNavigate();import('./app-welcome.js').then(m=>m.showIntro(b.intro,b.label))}}
 }
 function filter(){const q=plain(search.value).trim(),words=q.split(/\s+/).filter(Boolean);if(q&&!wasOpen)wasOpen=new Map(groups.map(({group})=>[group,group.open]));
  const inMono=activeWorkspace()===MINING&&routeOf(location.href)==='home';
  for(const item of entries)item.a.hidden=(item.key?((inMono&&['today','pulse','site','schedule','pack'].includes(item.key))||(!screenVisible(item.key)||!item.a.hasAttribute('href'))):(item.a.getAttribute('href')!=='#start-again'||activeWorkspace()===MINING))||!!q&&!words.every(w=>item.words.includes(w));
  for(const {group} of [...groups].reverse()){const any=[...group.querySelectorAll('a.tree-leaf')].some(a=>!a.hidden);group.hidden=!any;if(q&&any)group.open=true;else if(!q&&wasOpen)group.open=wasOpen.get(group)??group.open}
  if(!q)wasOpen=null;empty.hidden=entries.some(({a})=>!a.hidden);
 }
 search.addEventListener('input',filter);search.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=entries.find(({a})=>!a.hidden&&a.href)?.a;if(a){e.preventDefault();a.click()}}});
 nav.addEventListener('click',e=>{const a=e.target.closest('.tree-leaf[href]');if(a&&a.getAttribute('href')!=='#start-again')onNavigate()});
 for(const ev of ['pointerover','focusin','contextmenu','click'])nav.addEventListener(ev,e=>{if(e.target.closest('[data-view-key]'))refresh()},true);
 container.replaceChildren(nav);refresh();return {refresh,search,nav};
}
