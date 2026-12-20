import {validDate} from '../../engine/time.js';
// One routing vocabulary for the app launcher, the contextual Views switcher and HAL.
// Only send a selection to a view which explicitly consumes that record type.
export const PROJECT='harbour-island';
const route=(label,description,group='app',project=false,params=[],path=null)=>({label,description,group,project,params,path});
export const VIEWS=Object.freeze({
 home:route('Project home','Project priorities'),
 today:route('TODAY','Shift plan'),
 pulse:route('PULSE','Field capture','app',false,['report']),
 rounds:route('ROUNDS','Plan walkdowns and follow-up','workbench',true,['report','package','date'],'/2/lab/rounds.html'),
 site:route('SITE','Project model','app',false,['object']),
 path:route('PATH','Schedule forecast','app',false,['activity']),
 schedule:route('Schedule','Gantt and pull-planning wall','workbench',false,['activity']),
 'iap-room':route('IAP','Interactive crew planning room','app',true),
 wbs:route('SCOPE','Work breakdown','app',false,['wbs']),
 pack:route('PACK','Work package readiness','app',true,['package']),
 requirements:route('TRACE','Requirements and accountability'),
 atlas:route('CORE','Project data and registers','app',true),
 'core-workbench':route('CORE Workbench','Sheet, board and pivot','workbench',true,[],'/2/apps/atlas.html#workbench'),
 sops:route('PROCS','Controlled procedures'),
 xtrud:route('XTRŮD','Full parametric CAD workspace','app',false),
 'xtrud-study':route('XTRŮD Site study','Concept solid and footprint against shared geometry','workbench',true,['model'],'/2/apps/xtrud.html?view=study'),
 'schedule-studio':route('Schedule Studio','Draft logic, preview CPM and commit','workbench',true,['activity','date']),
 'path-controls':route('PATH Controls','Activity logic, float and variance','workbench',true,['activity','date']),
 'site-inspect':route('SITE Inspector','BIM/GIS section, measure and filter','workbench',true,['object','model']),
 'site-path':route('SITE + PATH','Model over schedule time','combined',true,['activity','object','date']),
 'site-pulse':route('SITE + PULSE','Map field observations and photos','combined',true,['report','date']),
 'site-pack':route('SITE + PACK','Spatial work package coordination','combined',true,['package','model']),
 'pulse-path':route('PULSE + PATH','Field history and activities','combined',true,['report','activity']),
 'rounds-pack':route('ROUNDS + PACK','T–3 and T–1 readiness checks','alias',true,['package','date'],'/2/lab/rounds.html?view=checks'),
 'scope-path':route('SCOPE + PATH','Cost estimate and time phasing','combined',true,['wbs','activity','date']),
 budget:route('Budget','Budget and cost registers'),
 handoff:route('Shift handoff','Open actions and next-shift briefing','app',true,['date']),
 daily:route('Daily site report','Construction report'),
 report:route('Monthly report','Progress reporting'),
 'field-reports':route('Field reports','Field report register','app',false,['report']),
 rfi:route('RFIs','Request for information register')
});
export const PRIMARY=['home','today','pulse','site','path','iap-room','wbs','pack','requirements','atlas','sops','xtrud'];
export const COMBINED=Object.keys(VIEWS).filter(k=>VIEWS[k].group==='combined');
export const WORKBENCHES=Object.keys(VIEWS).filter(k=>VIEWS[k].group==='workbench');
const RELATED={
 home:['today','pulse','iap-room','atlas','handoff'],
 today:['pulse','rounds','pack','handoff','iap-room'],
 pulse:['rounds','site-pulse','pulse-path','handoff'],
 'field-reports':['pulse','site-pulse','pulse-path','rounds'],
 rounds:['pulse','pack','site-pulse','pulse-path','handoff'],
 site:['site-inspect','site-path','site-pulse','site-pack','xtrud-study','xtrud'],
 'site-inspect':['site','site-path','site-pulse','site-pack','xtrud-study','xtrud'],
 path:['schedule-studio','path-controls','schedule','iap-room','site-path','pulse-path','scope-path'],
 'path-controls':['schedule-studio','path','schedule','iap-room','site-path','pulse-path','scope-path'],
 schedule:['schedule-studio','iap-room','path','path-controls','site-path','scope-path'],
 'schedule-studio':['schedule','path','path-controls','site-path','scope-path','iap-room'],
 'iap-room':['schedule','schedule-studio','path','path-controls','today','pack'],
 wbs:['scope-path','budget','path-controls','core-workbench','pack'],
 pack:['site-pack','rounds','scope-path','path-controls'],
 requirements:['atlas','core-workbench','pack','sops'],
 atlas:['core-workbench','requirements','wbs','handoff'],
 'core-workbench':['atlas','requirements','wbs','handoff'],
 sops:['requirements','pack','atlas'],
 xtrud:['xtrud-study','site','site-inspect','site-path','site-pack'],
 'xtrud-study':['xtrud','site','site-inspect','site-path','site-pack'],
 'site-path':['site','path','schedule-studio','path-controls','schedule','site-inspect','site-pulse','site-pack','scope-path'],
 'site-pulse':['site','pulse','pulse-path','site-path','site-inspect','rounds'],
 'site-pack':['site','pack','rounds','site-path','site-inspect','path-controls'],
 'pulse-path':['pulse','path','path-controls','site-pulse','site-path','rounds'],
 'rounds-pack':['rounds','pack','site-pack','pulse','today'],
 'scope-path':['wbs','path','schedule-studio','path-controls','schedule','budget','core-workbench'],
 budget:['wbs','scope-path','path-controls'],
 handoff:['today','rounds','pulse','atlas','daily','report'],
 daily:['handoff','pulse','report'],report:['handoff','daily','scope-path'],rfi:['atlas','requirements','pack']
};
export const FAMILIES=[
 ['PULSE · Field',['pulse','rounds']],
 ['PATH · Planning',['path','schedule','schedule-studio','path-controls','iap-room']],
 ['SITE · Model',['site','site-inspect']],
 ['CORE · Data',['atlas','core-workbench']]
];
export const familyOf=key=>FAMILIES.find(([,keys])=>keys.includes(key));
export const relatedViews=key=>[...new Set([...(familyOf(key)?.[1]||[]),...(RELATED[key]||[])])].filter(k=>k!==key&&VIEWS[k]?.group!=='alias');
export function relatedGroups(key){
 const related=relatedViews(key), family=familyOf(key), same=related.filter(k=>family?.[1].includes(k));
 const other=related.filter(k=>!same.includes(k));
 return [[family?.[0]||'This tool',same],['Combined views',other.filter(k=>VIEWS[k].group==='combined')],['Related tools',other.filter(k=>VIEWS[k].group!=='combined')]].filter(([,keys])=>keys.length);
}
const id=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_.-]{0,119}$/i.test(v)?v:'';
const date=v=>validDate(v)?v:'';
export function routeOf(address){
 const u=new URL(address,'https://taskiap.com'), name=u.pathname.split('/').filter(Boolean).at(-1)?.replace(/\.html$/,'');
 if(/\/parametricIDE\/(?:index\.html)?$/.test(u.pathname))return 'xtrud';
 if(name==='xtrud'&&(u.searchParams.get('view')==='study'||u.searchParams.has('model')))return 'xtrud-study';
 if(name==='app')return u.searchParams.get('name')||'';
 if(name==='atlas'&&/^#workbench(?:=|$)/.test(u.hash))return 'core-workbench';
 
 return name||'';
}
export function contextOf(address,override={}){
 const u=new URL(address,'https://taskiap.com'), key=routeOf(u), v=VIEWS[key], q=u.searchParams;
 const contextual=key==='xtrud'?'':v?.project?(override.project??q.get('project')):PROJECT;
 const c={route:key,project:id(contextual)&&contextual!=='ALL'?contextual:contextual==='ALL'||contextual==='@shared'||contextual===''?'':PROJECT,shared:contextual==='@shared'};
 for(const k of ['activity','report','package','wbs','object','model'])c[k]=id(q.get(k));
 c.date=date(q.get('date')||q.get('day'));
 if(['site-pulse','pulse-path'].includes(key)){
  c.fieldFilter={after:date(q.get('after')??(key==='pulse-path'?q.get('from'):'')),before:date(q.get('before')??(key==='pulse-path'?q.get('to'):'')),type:id(q.get('type')),photos:q.get('photos')==='1'};
 }
 const kind={path:'activity',schedule:'activity',pulse:'report','field-reports':'report','pulse-path':'report',pack:'package','site-pack':'package',wbs:'wbs','scope-path':'wbs',site:'object'}[key];
 const selected=id(q.get('show'));
 if(kind&&selected&&selected!=='pulse-threads')c[kind]||=selected;
 // ROUNDS rows can also be requirements or actions; use only typed observation links.
 if(key==='rounds'&&q.get('view')==='observations')c.report||=selected;
 if((key==='rounds'||key==='rounds-pack')&&q.get('kind')==='package')c.package||=selected;
 if(key==='site-pulse'){const value=q.get('report')||q.get('photo')||'';if(value.startsWith('report:'))c.report=id(value.slice(7));else if(value.startsWith('message:'))c.report='';}
 if(key==='atlas'){
  const m=/^#rec=([^/]+)\/([^/]+)$/.exec(u.hash);
  if(m){try{const k={'activities':'activity','field-reports':'report','wbs':'wbs','model-elements':'object'}[decodeURIComponent(m[1])];if(k)c[k]||=id(decodeURIComponent(m[2]))}catch{}}
 }
 if(c.activity==='delay')c.activity='';
 return c;
}
export function viewURL(key,c={}){
 const v=VIEWS[key];if(!v)return null;
 // Original Sprout apps are explicitly Harbour Island only. Never pass another
 // project's selected record to a fixed-project app, or silently switch projects.
 if(!v.project&&c.project&&c.project!==PROJECT&&key!=='xtrud')return null;
 const u=new URL(v.path||('/2/apps/'+key+'.html'),'https://taskiap.com');
 if(v.project&&c.project)u.searchParams.set('project',c.project);
 if(v.project&&!c.project&&['atlas','core-workbench','handoff'].includes(key))u.searchParams.set('project',c.shared&&key!=='handoff'?'@shared':'ALL');
 for(const p of v.params){
  const value=p==='date'?date(c[p]):id(c[p]);if(!value||!c.project)continue;
  const param=p==='date'&&key==='handoff'?'day':p==='report'&&['pulse','field-reports','pulse-path','rounds'].includes(key)?'show':p==='package'&&['pack','site-pack','rounds','rounds-pack'].includes(key)?'show':!v.project?'show':p;
  if(!u.searchParams.has(param))u.searchParams.set(param,value);
 }
 if(key==='rounds'&&c.report&&c.project){u.searchParams.set('view','observations');u.searchParams.set('show',c.report)}else if(key==='rounds'&&c.package&&c.project){u.searchParams.set('view','checks');u.searchParams.set('show',c.package);u.searchParams.set('kind','package')}
 if(key==='rounds-pack'&&c.package&&c.project){u.searchParams.set('show',c.package);u.searchParams.set('kind','package')}
 if(c.fieldFilter&&['site-pulse','pulse-path'].includes(key)){
  for(const k of ['after','before'])u.searchParams.set(k,c.fieldFilter[k]||'');
  if(c.fieldFilter.type&&c.fieldFilter.type!=='message-photo')u.searchParams.set('type',c.fieldFilter.type);
  if(c.fieldFilter.photos)u.searchParams.set('photos','1');
 }
 return u.pathname+u.search+u.hash;
}
const aliases={'core':'atlas','scope':'wbs','trace':'requirements','procs':'sops','iap':'iap-room','estimating':'scope-path','estimate':'scope-path','bim gis':'site-inspect','reporting':'daily','field reports':'field-reports','core workbench':'core-workbench','path controls':'path-controls','site inspector':'site-inspect','project home':'home','shift handoff':'handoff','xtrud site study':'xtrud-study','field notes':'pulse','field log':'pulse','walkdowns':'rounds','rounds + pack':'rounds'};
export function viewKey(s){
 const n=String(s).trim().toLowerCase().replaceAll('ů','u').replace(/\s*\+\s*/g,' + ').replace(/\s+/g,' ');
 return aliases[n]||Object.keys(VIEWS).find(k=>k===n||VIEWS[k].label.toLowerCase().replaceAll('ů','u')===n)||null;
}
export function currentContext(){
 const address=location.href,key=routeOf(address),override={};
 // CORE filters can change without navigation; the visible select is authoritative.
 if(key==='atlas'||key==='core-workbench'){
  const pick=document.querySelector('#cw-filter select[name="project"],#find select[name="project"]');
  if(pick)override.project=pick.value;else if(!new URL(address).searchParams.has('project')){try{override.project=sessionStorage.getItem('taskiap.core.project')??''}catch{override.project=''}}
 }
 if(key==='iap-room'){const pick=document.querySelector('#lobby:not([hidden]) #project');if(pick?.value)override.project=pick.value}
 const c=contextOf(address,override);
 // Native Sprout pages already render their exact source-linked cross-view
 // URLs from the app's state. Read those rather than guessing from stale ?show
 // after the user has selected or cleared a record in the running app.
 if(document.body.dataset.running?.startsWith(key+' ')&&document.body.dataset.idle==='1'){
  const target={path:['path-controls','site-path'],schedule:['schedule-studio','path-controls'],site:['site-inspect','site-path','site-pack'],pulse:['site-pulse'],wbs:['scope-path']}[key];
  if(target){
   const fields={path:['activity','date'],schedule:['activity','date'],site:['object','model','package','date'],pulse:['report'],wbs:['wbs']}[key];
   for(const f of fields)c[f]='';
   for(const a of document.querySelectorAll('#app a[href]')){
    const k=routeOf(a.href);if(!target.includes(k))continue;
    const r=contextOf(a.href);for(const f of fields)if(r[f])c[f]=r[f];
   }
  }
 }
 return c;
}
