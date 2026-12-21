// Routing remains complete; this is only the presentation of the working
// navigation. Experimental routes remain reachable through the Lab directory.
import {TREE,VIEWS,viewAliases,viewURL} from './workspace-views.js';
import {searchable} from './search-index.js';
export const LAB_ONLY=new Set(['charts3d','triage','contract-blackout','xtrud-study','path-multiverse','path-hail-mary','learning-curve','lessons-ahead','till-receipt','milestones-ahead','carbon','holdback','sprout','sqlite','introductions','notes','bootcamp','feature-comparison']);
const flatten=items=>items.flatMap(x=>typeof x==='string'?[x]:flatten(x[1]));
const keys=family=>flatten(TREE.find(([name])=>name===family)?.[1]||[]);
const take=(...families)=>families.flatMap(keys).filter(k=>!LAB_ONLY.has(k)&&!['home','lab','about'].includes(k));
const prioritized=(first,rest)=>[...new Set([...first,...rest])];
export const NAV_GROUPS=[
 ['Daily work',prioritized(['today','personal-todo','handoff','daily','report'],take('TODAY'))],
 ['Planning',prioritized(['schedule','path','iap-room','risks','assumptions'],take('PATH','IAP'))],
 ['Field execution',prioritized(['pulse','pack','rounds','stock','quantity-progress','turnover-systems'],take('PULSE','PACK','ROUNDS','STOCK'))],
 ['Design & site',prioritized(['site','drawing-viewer','xtrud'],take('SITE','XTRŮD'))],
 ['Cost & contracts',prioritized(['wbs','estimate-control','commercial-controls','commitments'],take('SCOPE'))],
 ['Records & assurance',prioritized(['requirements','document-workspace','atlas','sops','actions','lessons'],take('TRACE','CORE','PROCS','Project'))]
];
export const QUICK_WORK_KEYS=['home','today','pulse','site','schedule','pack'];
export const WORK_NAV_KEYS=['home',...NAV_GROUPS.flatMap(([,k])=>k),'lab','about'];
export const NAV_LABELS={home:'Project home',today:'Day plan',pulse:'Field log',rounds:'Walkdowns',site:'Model & map',path:'Schedule forecast',schedule:'Gantt schedule','iap-room':'Crew planning',wbs:'Scope & work breakdown',pack:'Work packages',stock:'Materials & kits',requirements:'Requirements',atlas:'Project records',sops:'Procedures',xtrud:'CAD workspace',lab:'Lab · experiments',about:'About', 'core-workbench':'Record analysis', 'schedule-studio':'Schedule logic editor', 'path-controls':'Schedule controls', 'pack-jar':'Flexible crew work', 'pack-unlock':'Constraint review'};
export const GROUP_MARKS={'Daily work':'today',Planning:'path','Field execution':'pack','Design & site':'site','Cost & contracts':'wbs','Records & assurance':'atlas'};
export const DEFAULT_WORK_SCREENS=new Set(['home','today','personal-todo','schedule','path','iap-room','risks','pulse','pack','rounds','stock','site','drawing-viewer','wbs','estimate-control','commitments','requirements','document-workspace','atlas','sops','actions','lab','about']);
// Fail in tests if a new route escapes both the working tree and the Lab.
export const navigationCoverage=()=>Object.keys(VIEWS).filter(k=>!WORK_NAV_KEYS.includes(k)&&!LAB_ONLY.has(k));

// Include membership even for the six frequent links outside the grouped tree.
export const toolSearchText=key=>searchable(key,NAV_LABELS[key],VIEWS[key]?.label,VIEWS[key]?.description,...viewAliases(key),...NAV_GROUPS.filter(([,keys])=>keys.includes(key)).map(([name])=>name));
export const visibleToolRows=(workspace,visible)=>[...new Set(WORK_NAV_KEYS)].filter(key=>visible.has(key)).map(key=>({name:key,title:NAV_LABELS[key]||VIEWS[key].label,aliases:toolSearchText(key),go:viewURL(key,{project:workspace})})).filter(row=>row.go);
