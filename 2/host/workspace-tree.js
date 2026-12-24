import {activeWorkspace,MINING,TRAIL} from './project-workspace.js';
import {readVisibility,settingsURL} from './workspace-visibility.js';
// One tree, used by the normal shell and standalone workbenches.
import "./ui-standard.js";
import {VIEWS,routeOf,currentContext} from './workspace-views.js';
import {brandImage} from './brands.js';
import {icon} from './icons.js';
import {appLaunchURL,introsEnabled} from './app-launch.js';
import {NAV_GROUPS,WORK_NAV_KEYS,QUICK_WORK_KEYS,NAV_LABELS,GROUP_MARKS,toolSearchText} from './workspace-navigation.js';
const names=NAV_LABELS;
const flatten=items=>items.flatMap(x=>typeof x==='string'?[x]:flatten(x[1]));
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
import {words,searchable,matches} from './search-index.js';
export function treeStyle(){if(!document.querySelector('link[data-workspace-tree]')){const css=el('link');css.rel='stylesheet';css.href=new URL('./workspace-tree.css',import.meta.url).href;css.dataset.workspaceTree='1';document.head.append(css)}}
export function mountTree(container,{allowReset=false,onNavigate=()=>{}}={}){
 treeStyle();const nav=el('div','workspace-tree'), search=el('input','tree-search');search.type='search';search.placeholder='Find a tool…';search.setAttribute('aria-label','Find a screen');search.autocomplete='off';
 const searchRow=el('div','tree-search-row'),clear=el('button','tree-clear','Clear');clear.type='button';clear.hidden=true;clear.setAttribute('aria-label','Clear screen search');searchRow.append(search,clear);const count=el('p','tree-count');count.setAttribute('role','status');
 const options=el('div','tree-branches'),empty=el('p','tree-empty','No matching screens. Try a different word.');empty.hidden=true;
 const settings=el('a','tree-leaf','Screen settings');settings.href=settingsURL();const chooser=el('a','tree-leaf','Choose portfolio');chooser.href='/';const preferences=el('details','tree-branch tree-preferences');preferences.append(el('summary','tree-summary','Settings'),settings,chooser);nav.append(searchRow,count,options,empty,preferences);const entries=[],groups=[];
 function leaf(key,ancestor){const v=VIEWS[key];if(!v)return null;const a=el('a','tree-leaf');a.dataset.viewKey=key;a.append(el('span','tree-leaf-name',names[key]||v.label));a.title=v.description;entries.push({a,key,words:searchable(toolSearchText(key),...ancestor)});return a}
 function branch(label,items,parents=[]){
  const group=el('details','tree-branch'),summary=el('summary','tree-summary');if(!parents.length){const mark=brandImage(GROUP_MARKS[label],24),slot=el('i','tree-mark');if(mark)slot.append(mark);else slot.innerHTML=icon('tools');summary.append(slot)}
  const name=el('span','tree-summary-name',label);summary.append(name);group.append(summary);groups.push({group,keys:flatten(items)});
  for(const x of items){const node=typeof x==='string'?leaf(x,[...parents,label]):branch(x[0],x[1],[...parents,label]);if(node)group.append(node)}return group
 }
 const direct=key=>{const a=leaf(key,[]);if(a){const mark=brandImage(key,22);if(mark)a.prepend(mark);a.classList.add('tree-direct');options.append(a)}};
 direct('home');
 if(activeWorkspace()===MINING){for(const key of WORK_NAV_KEYS.filter(k=>!['home','lab','about'].includes(k)))direct(key)}
 else if(activeWorkspace()!==TRAIL){
   for(const key of QUICK_WORK_KEYS.slice(1))direct(key);
   const extra=el('details','tree-branch tree-more');extra.append(el('summary','tree-summary','More tools'));
   const extraKeys=[];
   for(const [label,items] of NAV_GROUPS){const secondary=items.filter(k=>!QUICK_WORK_KEYS.includes(k));extraKeys.push(...secondary);if(secondary.length)extra.append(branch(label,secondary))}
   groups.push({group:extra,keys:extraKeys});options.append(extra);
 }
 const resources=el('div','tree-resources');resources.append(leaf('lab',[]),leaf('about',[]));nav.insertBefore(resources,preferences);
 // Reset is a separate, collapsed administrative operation (not a project tool).
 if(allowReset){const admin=el('details','tree-branch tree-admin');admin.append(el('summary','tree-summary','Maintenance'));const reset=el('a','tree-leaf','Reset demonstration data');reset.href='#start-again';admin.append(reset);nav.append(admin);groups.push({group:admin,keys:[]});entries.push({a:reset,key:null,words:'reset demonstration data start again'})}
 let lastRoute='',wasOpen=null,visible=readVisibility(),currentRoute=routeOf(location.href),workspace=activeWorkspace();
 function refresh(){
  const c=currentContext(),active=routeOf(location.href),intro=introsEnabled();visible=readVisibility(workspace);currentRoute=active;for(const {a,key} of entries){if(!key)continue;const href=(visible.has(key)||key===active)?appLaunchURL(key,c,intro):null;if(href){const u=new URL(href,location.href);if(VIEWS[key].group!=='personal'&&(VIEWS[key].group!=='resource'||key==='lab')&&u.origin===location.origin)u.searchParams.set('project',workspace);a.href=u.href;a.removeAttribute('aria-disabled');a.title=VIEWS[key].description}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.title=VIEWS[key].description+' · Harbour Island only'}
   if(key===active){a.classList.add('on');a.setAttribute('aria-current','page')}else{a.classList.remove('on');a.removeAttribute('aria-current')}
  }
  if(lastRoute!==active){for(const {group,keys} of groups){const on=keys.includes(active);group.classList.toggle('tree-current-branch',on);group.open=on}lastRoute=active}
  filter();

 }
 function filter(){const tokens=words(search.value),q=tokens.length>0;if(q&&!wasOpen)wasOpen=new Map(groups.map(({group})=>[group,group.open]));
  const inMono=workspace===MINING&&currentRoute==='home';
  let total=0,shown=0;for(const item of entries){const unavailable=(item.key?((inMono&&['today','pulse','site','schedule','pack'].includes(item.key))||((!visible.has(item.key)&&item.key!==currentRoute)||!item.a.hasAttribute('href'))):(item.a.getAttribute('href')!=='#start-again'||workspace===MINING));item.a.hidden=unavailable||!matches(item.words,tokens);if(!unavailable)total++;if(!item.a.hidden)shown++}
  for(const {group} of [...groups].reverse()){const any=[...group.querySelectorAll('a.tree-leaf')].some(a=>!a.hidden);group.hidden=!any;if(q&&any)group.open=true;else if(!q&&wasOpen)group.open=wasOpen.get(group)??group.open}
  if(!q)wasOpen=null;empty.hidden=shown>0;count.hidden=!q;count.textContent=q?shown+' of '+total+' screens':'';clear.hidden=!search.value;
 }
 clear.onclick=()=>{search.value='';filter();search.focus()};search.addEventListener('input',filter);search.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=entries.find(({a})=>!a.hidden&&a.href)?.a;if(a){e.preventDefault();a.click()}}});
 nav.addEventListener('click',e=>{const a=e.target.closest('.tree-leaf[href]');if(a&&a.getAttribute('href')!=='#start-again')onNavigate()});
 for(const ev of ['focusin','contextmenu','click'])nav.addEventListener(ev,e=>{if(e.target.closest('[data-view-key]'))refresh()},true);
 container.replaceChildren(nav);refresh();return {refresh,search,nav};
}
