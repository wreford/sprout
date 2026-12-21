// Update pre-rendered navigation only, without running heavy models or
// touching the application view. The hydrated shell uses the same registry.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {DEFAULT_WORK_SCREENS,NAV_GROUPS,NAV_LABELS,QUICK_WORK_KEYS} from '../../2/host/workspace-navigation.js';
import {VIEWS,viewURL,routeOf} from '../../2/host/workspace-views.js';
import {brandURL} from '../../2/host/brands.js';
import {HARBOUR} from '../../2/host/project-workspace.js';
const folder=new URL('../../2/apps/',import.meta.url), e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const href=key=>{const route=viewURL(key,{project:HARBOUR});if(!route)return '';const u=new URL(route,'https://taskiap.com');if(!['personal','resource'].includes(VIEWS[key].group)||key==='lab')u.searchParams.set('project',HARBOUR);return u.pathname+u.search+u.hash};
function menu(current){
 const leaf=(k,direct=false)=>{const to=href(k);if(!to)return '';const icon=direct&&brandURL(k);return '<a class="tree-leaf'+(direct?' tree-direct':'')+(current===k?' on':'')+'" data-view-key="'+e(k)+'" href="'+e(to)+'"'+(current===k?' aria-current="page"':'')+'>'+(icon?'<img src="'+e(icon)+'" alt="" width="22" height="22">':'')+'<span class="tree-leaf-name">'+e(NAV_LABELS[k]||VIEWS[k].label)+'</span></a>'};
 const groups=NAV_GROUPS.map(([label,keys])=>{const shown=keys.filter(k=>!QUICK_WORK_KEYS.includes(k)&&DEFAULT_WORK_SCREENS.has(k));return shown.length?'<details class="tree-branch"'+(shown.includes(current)?' open':'')+'><summary class="tree-summary">'+e(label)+'</summary>'+shown.map(k=>leaf(k)).join('')+'</details>':''}).join('');
 return '<nav id="nav" data-launcher="tree"><div class="workspace-tree"><div class="tree-branches">'+QUICK_WORK_KEYS.map(k=>leaf(k,true)).join('')+'<details class="tree-branch tree-more"'+(!QUICK_WORK_KEYS.includes(current)?' open':'')+'><summary class="tree-summary">More tools</summary>'+groups+'</details></div><div class="tree-resources">'+leaf('lab')+leaf('about')+'</div><a class="tree-leaf" href="/2/apps/workspace-settings.html?project=harbour-island">Screen settings</a><a class="tree-leaf" href="/">Choose project</a></div></nav>';
}
let count=0;const check=process.argv.includes('--check');
for(const name of readdirSync(folder).filter(n=>n.endsWith('.html'))){
 const path=new URL(name,folder),before=readFileSync(path,'utf8');
 if(!/<nav id="nav"[^>]*><div class="workspace-tree"/.test(before))continue;
 const current=routeOf('/2/apps/'+name);
 let after=before.replace(/<nav id="nav"[^>]*>[\s\S]*?<\/nav>/,menu(current));
 if(!after.includes('data-workspace-tree='))after=after.replace('</head>','<link rel="stylesheet" href="../host/workspace-tree.css" data-workspace-tree="1">\n</head>');
 if(before!==after){if(check)throw Error('Stale first-paint navigation: '+name);writeFileSync(path,after)}
 count++;
}
console.log(count+' static app menus '+(check?'verified':'updated'));
