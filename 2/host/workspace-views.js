import {activeWorkspace,workspaceOfURL,MINING,HARBOUR,TRAIL,miningNative,miningPlain,miningHome,trailHome} from './project-workspace.js';
import {canonicalEntry,canonicalHref,sourcePath} from "./canonical-routes.js";
import {validDate} from '../../engine/time.js';
import {REGISTERS} from './core-directory.js';
// One routing vocabulary for the app launcher, the contextual Views switcher and HAL.
// Only send a selection to a view which explicitly consumes that record type.
export const PROJECT='harbour-island';
const route=(label,description,group='app',project=false,params=[],path=null)=>({label,description,group,project,params,path});
export const VIEWS=Object.freeze({
 home:route('Project home','Project priorities'),
 today:route('TODAY','Shift plan'),
 'personal-todo':route('My tasks','Private browser-only board and calendar','personal',false,[],'/2/apps/personal-todo.html'),
 pulse:route('PULSE','Field capture','app',false,['report']),
 rounds:route('ROUNDS','Plan walkdowns and follow-up','workbench',true,['report','package','date'],'/2/lab/rounds.html'),
 site:route('SITE','Project model','app',false,['object']),
 path:route('PATH','Schedule forecast','app',false,['activity']),
 schedule:route('Schedule','Gantt and pull-planning wall','workbench',false,['activity']),
 'iap-room':route('IAP','Interactive crew planning room','app',true),
 wbs:route('SCOPE','Work breakdown','app',false,['wbs']),
 pack:route('PACK','Work package readiness','app',true,['package']),
 stock:route('STOCK','Material receipt, custody, inspections and kits','app',true,['material','package']),
 requirements:route('TRACE','Requirements allocation, verification and accountability','app',true,[],'/2/apps/requirements-workspace.html'),
 atlas:route('CORE','Project data and registers','app',true),
 'core-workbench':route('CORE Workbench','Sheet, board and pivot','workbench',true,[],'/2/apps/atlas.html#workbench'),
 sops:route('PROCS','Controlled procedures'),
 xtrud:route('XTRŮD','Parametric CAD workspace','app',false,[],'/parametricIDE/'),
 'drawing-viewer':route('Drawings','Orthographic model drawing viewer','workbench',false,['object'],'/2/apps/drawing-viewer.html'),
 'xtrud-study':route('XTRŮD Site study','Concept solid and footprint against shared geometry','workbench',true,['model'],'/2/apps/xtrud.html?view=study'),
 'schedule-studio':route('Schedule Studio','Draft logic, preview CPM and commit','workbench',true,['activity','date']),
 'quantity-progress':route('Quantity progress','Measured quantities, credit steps and reviewed actuals','workbench',true,['package','activity','object','measure','date']),
 'estimate-control':route('Estimate & cost control','Production estimates, quotes and forecast scenarios','workbench',true,['wbs','package','activity','date']),
 'commercial-controls':route('Commercial controls','Procurement, invoices and change lifecycle','workbench',true,['contract','date']),
 'transmittal-workspace':route('Transmittals','Controlled local issue and receipt review','workbench',true,['document']),
 'model-federation':route('Model coordination','External source revisions and envelope clashes','workbench',true,['object','model','source']),
 'feature-comparison':route('Feature comparison','Capability and enterprise readiness comparison','resource',false,[],'/feature-comparison.html'),
 'crew-capacity':route('Crew capacity','Labour allocation, utilisation and schedule','workbench',true,['activity','package','crew','date']),
 'turnover-systems':route('System turnover','Review completion and handover readiness','workbench',true,['system','object','package']),
 'path-controls':route('PATH Controls','Activity logic, float and variance','workbench',true,['activity','date']),
 'site-placement':route('Tower placement','Preview moving a linked tower assembly','workbench',true,['object','model']),
 'design-impact':route('Design impact','Review model and planning impacts','workbench',true,['object','model']),
 'site-inspect':route('Inspect & measure','BIM/GIS section, measure and filter','workbench',true,['object','model']),
 'site-path':route('Project development','Model over schedule time','view',true,['activity','object','date']),
 'site-pulse':route('Spatial observations','Map field observations and photos','view',true,['report','date']),
 'site-pack':route('Workface clashes','Spatial work package coordination','view',true,['package','model']),
 'pulse-path':route('Observation timeline','Field history and activities','view',true,['report','activity']),
 'rounds-pack':route('Workface checks','T–3 and T–1 readiness checks','view',true,['package','date'],'/2/lab/rounds.html?view=checks'),
 'scope-path':route('Time-phased estimate','Cost estimate and time phasing','view',true,['wbs','activity','date']),
 budget:route('Budget builder','Budget and cost registers'),
 'pack-unlock':route('Find unlocks','Compare options for clearing the fewest constraints','view',true,[],'/2/apps/pack.html?view=unlock'),
 'pack-jar':route('FLEX job jar','Crew-specific flexible work','view',true,[],'/2/apps/pack.html?view=jar'),
 'path-multiverse':route('Schedule scenarios','Compare draft schedule scenarios','view',true,['activity','date']),
 'path-hail-mary':route('Schedule recovery','Compare schedule recovery options','view',true,['activity','date']),
 'scope-detail':route('Scope detail','Detailed cost and quantities','view',true,['wbs']),
 'trace-legal':route('Ontario legislation','Legal reference library','view',true),
 triage:route('Triage','Project review stream','view',true,[],'/2/lab/triage.html'),
 'contract-blackout':route('Contract deliverables','Contract obligations','view',true,[],'/2/lab/contract-blackout.html'),
 'sprout':route('Sprout','Project views, programs and examples','view',false,[],'/2/lab/sprout.html'),
 ...Object.fromEntries(REGISTERS.filter(r=>!['requirements','field-reports','daily','rfi','stock','packages','submittals','../lab/contract-blackout'].includes(r.route)).map(r=>[r.route,route(r.label.replace(/^TRACE · /,''),'Project register') ])),
 ...Object.fromEntries([['time','Time'],['calculators','Field calculators'],['waiting','Changes waiting'],['portfolio','Portfolio schedule'],['metrics','Metrics'],['charts3d','3D charts'],['org-chart','Org chart'],['library','Component library'],['carbon','Carbon'],['holdback','Holdback'],['learning-curve','Learning curve'],['lessons-ahead','Lessons ahead'],['milestones-ahead','Milestones ahead'],['people-on-site','People on site'],['rentals','Rentals'],['till-receipt','Till receipt']].map(([k,v])=>[k,route(v,'Project tool')])),
 risks:route('Risk register','Inherent, current and target risk with treatment','workbench',true,[],'/2/apps/risk-workspace.html'),
 assumptions:route('Assumptions','Review assumptions and their impacts','workbench',true,[],'/2/apps/knowledge-workspace.html?view=assumptions'),
 lessons:route('Lessons learned','Find and apply project lessons','workbench',true,[],'/2/apps/knowledge-workspace.html?view=lessons'),
 commitments:route('Commitments','Commercial commitment and invoicing ledger','workbench',true,[],'/2/apps/commitment-workspace.html'),
 'change-orders':route('Change orders','Contract change pricing, review and reconciliation','workbench',true,['contract','date'],'/2/apps/commercial-controls.html?mode=changes'),
 'document-workspace':route('Document control','Packages, submittals and contract deliverables','workbench',true,[],'/2/apps/document-workspace.html'),
 lab:route('Lab','Experiments and concept demos','resource',false,[],'/2/lab/'),
 introductions:route('Tool introductions','Optional demonstrations of project tools','resource',false,[],'/#tools'),
 notes:route('Notes','Design notes','resource',false,[],'/all.html'),
 bootcamp:route('Bootcamp','Field exercises','resource',false,[],'/pmp-field-drill/'),
 about:route('About','Project information','resource',false,[],'/about.html'),
 sqlite:route('SQLite','Database browser','resource',false,[],'/2/sqlite/'),
 handoff:route('Shift handoff','Open actions and next-shift briefing','app',true,['date']),
 daily:route('Daily site report','Construction report'),
 report:route('Monthly report','Progress reporting'),
 'field-reports':route('Field reports','Field report register','app',false,['report']),
 rfi:route('RFIs','Request for information register')
});
export const PRIMARY=['home','today','pulse','site','path','iap-room','wbs','pack','stock','requirements','atlas','sops','xtrud'];
// Compatibility export for older consumers, not a navigation group.
export const COMBINED=['site-path','site-pulse','site-pack','pulse-path','scope-path'];
export const WORKBENCHES=Object.keys(VIEWS).filter(k=>VIEWS[k].group==='workbench');
const RELATED={
 home:['today','pulse','iap-room','atlas','handoff'],
 today:['pulse','rounds','pack','handoff','iap-room'],
 pulse:['quantity-progress','rounds','site-pulse','pulse-path','handoff'],
 'field-reports':['pulse','site-pulse','pulse-path','rounds'],
 rounds:['pulse','pack','site-pulse','pulse-path','handoff'],
 site:['model-federation','site-placement','design-impact','site-inspect','site-path','site-pulse','site-pack','xtrud-study','xtrud'],
 'site-placement':['site','design-impact','site-inspect','site-path','site-pack'],
 'design-impact':['site-placement','site-inspect','path','wbs','requirements','pack','change-orders','xtrud-study'],
 'site-inspect':['model-federation','site','design-impact','site-placement','site-path','site-pulse','site-pack','xtrud-study','xtrud'],
 'quantity-progress':['pack','pulse','path','path-controls','wbs','estimate-control','turnover-systems'],
 'estimate-control':['wbs','scope-path','budget','commitments','commercial-controls','quantity-progress','crew-capacity'],
 'commercial-controls':['commitments','estimate-control','wbs','document-workspace','transmittal-workspace','change-orders'],
 'transmittal-workspace':['document-workspace','requirements','turnover-systems','commercial-controls'],
 'model-federation':['site','site-inspect','design-impact','site-pack','xtrud-study','turnover-systems'],
 'crew-capacity':['path','path-controls','schedule-studio','pack','site-pack','site','turnover-systems'],
 'turnover-systems':['pack','requirements','document-workspace','site-inspect','path','actions','crew-capacity'],
 path:['quantity-progress','crew-capacity','schedule-studio','path-controls','schedule','iap-room','site-path','pulse-path','scope-path'],
 'path-controls':['crew-capacity','schedule-studio','path','schedule','iap-room','site-path','pulse-path','scope-path'],
 schedule:['crew-capacity','schedule-studio','iap-room','path','path-controls','site-path','scope-path'],
 'schedule-studio':['schedule','path','path-controls','site-path','scope-path','iap-room'],
 'iap-room':['schedule','schedule-studio','path','path-controls','today','pack'],
 wbs:['estimate-control','quantity-progress','commercial-controls','scope-path','budget','path-controls','core-workbench','pack'],
 pack:['quantity-progress','turnover-systems','crew-capacity','stock','site-pack','rounds','scope-path','path-controls'],
 stock:['pack','site','wbs','atlas','commitments'],
 requirements:['turnover-systems','document-workspace','atlas','core-workbench','pack','sops'],
 risks:['path','path-controls','assumptions','schedule-studio'],
 assumptions:['path','risks','requirements','wbs'],
 'document-workspace':['transmittal-workspace','turnover-systems','requirements','drawing-viewer','pack','commitments'],
 atlas:['core-workbench','requirements','wbs','handoff'],
 'core-workbench':['atlas','requirements','wbs','handoff'],
 sops:['requirements','pack','atlas'],
 xtrud:['drawing-viewer','xtrud-study','site','site-inspect','site-path','site-pack'],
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
// One home for every screen. Historical combined route URLs still work.
export const TREE=[
 ['Project',['home','metrics','charts3d','people-on-site','org-chart']],
 ['TODAY',['today','personal-todo','handoff','daily','report']],
 ['PULSE',['pulse','field-reports','pulse-path','time']],
 ['ROUNDS',['rounds']],
 ['SITE',['site','model-federation','site-placement','design-impact','site-path','site-pulse','site-pack','site-inspect']],
 ['PATH',['path','schedule','schedule-studio','path-controls','crew-capacity','path-multiverse','path-hail-mary','risks','assumptions','portfolio','milestones-ahead']],
 ['IAP',['iap-room']],
 ['SCOPE',['wbs','estimate-control','commercial-controls','scope-detail','scope-path','budget','commitments','factors','carbon','holdback','learning-curve']],
 ['PACK',['pack','quantity-progress','turnover-systems','pack-unlock','pack-jar','rounds-pack','rentals']],
 ['STOCK',['stock']],
 ['TRACE',['requirements','document-workspace','transmittal-workspace','trace-legal','permits','safety','contract-blackout']],
 ['CORE',['atlas','core-workbench','triage',['Design & decisions',['rfi','decisions','issues']],['Actions & changes',['minutes','actions','punch','change-orders','waiting','till-receipt']],['People & knowledge',['orgs','contacts','pipeline','interactions','lessons','lessons-ahead','fleet','modules','standards']]]],
 ['PROCS',['sops','toolbox-talks']],
 ['XTRŮD',['xtrud','drawing-viewer','xtrud-study','library','calculators']],
 ['Resources',['about','feature-comparison','notes','bootcamp','lab','introductions',['Technical tools',['sprout','sqlite']]]]
];
const nested=items=>items.flatMap(x=>typeof x==='string'?[x]:nested(x[1]));
export const FAMILIES=TREE.map(([label,items])=>[label,nested(items)]);
export const familyOf=key=>FAMILIES.find(([,keys])=>keys.includes(key));
export const relatedViews=key=>[...new Set([...(familyOf(key)?.[1]||[]),...(RELATED[key]||[])])].filter(k=>k!==key&&VIEWS[k]);
export function relatedGroups(key){const related=relatedViews(key);return FAMILIES.map(([label,keys])=>[label,related.filter(k=>keys.includes(k))]).filter(([,keys])=>keys.length)}
const id=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_.-]{0,119}$/i.test(v)?v:'';
const date=v=>validDate(v)?v:'';
const crew=v=>typeof v==='string'&&v.length<=100&&/^[\p{L}\p{N}][\p{L}\p{N} ._&/()-]*$/u.test(v)?v:'';
export function routeOf(address){
 const u=new URL(address,'https://taskiap.com');
 const canonical=canonicalEntry(u.pathname);
 if(canonical?.key==='xtrud-study'&&u.pathname.startsWith('/app/'))return 'xtrud-study';
 if(canonical)u.pathname=sourcePath(u.pathname);
 const name=u.pathname.split('/').filter(Boolean).at(-1)?.replace(/\.html$/,'');
 if(/\/2\/editor\/site\.html$/.test(u.pathname)||/\/2\/ide\/(?:index\.html)?$/.test(u.pathname)||/\/2\/lab\/(?:app-creator|sprout-live)\.html$/.test(u.pathname))return 'sprout';
 if(name==='index'&&/\/2\/lab\/(?:index\.html)?$/.test(u.pathname))return 'lab';
 if(/\/2\/sqlite\/(?:index\.html)?$/.test(u.pathname))return 'sqlite';
 if(name==='pack'&&u.searchParams.get('view')==='unlock')return 'pack-unlock';
 if(name==='pack'&&u.searchParams.get('view')==='jar')return 'pack-jar';
 if(name==='rounds'&&u.searchParams.get('view')==='checks')return 'rounds-pack';
 if(/\/parametricIDE\/(?:index\.html)?$/.test(u.pathname))return 'xtrud';
 if(name==='xtrud'&&(u.searchParams.get('view')==='study'||u.searchParams.has('model')))return 'xtrud-study';
 if(name==='camp-home'||name==='trail-home')return 'home';
 if(name==='app')return u.searchParams.get('name')||'';
 if(name==='core-record')return 'atlas';
 if(name==='requirements-workspace')return 'requirements';
 if(name==='risk-workspace')return 'risks';
 if(name==='commitment-workspace')return 'commitments';
 if(name==='commercial-controls'&&u.searchParams.get('mode')==='changes')return 'change-orders';
 if(name==='knowledge-workspace')return u.searchParams.get('view')==='lessons'?'lessons':'assumptions';
 if(name==='document-workspace'||name==='packages'||name==='submittals')return 'document-workspace';
 if(name==='atlas'&&/^#workbench(?:=|$)/.test(u.hash))return 'core-workbench';
 
 return name||'';
}
export function contextOf(address,override={}){
 const u=new URL(address,'https://taskiap.com'), key=routeOf(u), v=VIEWS[key], q=u.searchParams;
 const contextual=key==='xtrud'||v?.group==='personal'?'':v?.project?(override.project??q.get('project')):PROJECT;
 if(v?.group==='personal')return {route:key,project:'',shared:false};
 const workspaceSelection=workspaceOfURL(u.href);
 const c={route:key,project:id(contextual)&&contextual!=='ALL'?contextual:contextual==='ALL'||contextual==='@shared'||contextual===''?'':PROJECT,shared:contextual==='@shared'};
 if(workspaceSelection===MINING||workspaceSelection===TRAIL)c.project=workspaceSelection;
 for(const k of ['activity','report','package','wbs','object','model','material','system','crew','measure','source','contract','document'])c[k]=k==='crew'?crew(q.get(k)):id(q.get(k));
 c.date=date(q.get('date')||q.get('day'));
 if(workspaceSelection===MINING&&u.pathname.endsWith('/camp-home.html')){c.package=id(q.get('focus')||q.get('package'));c.object=id(q.get('object'));c.report=id(q.get('report'));}
 if(['site-pulse','pulse-path'].includes(key)){
  c.fieldFilter={after:date(q.get('after')??(key==='pulse-path'?q.get('from'):'')),before:date(q.get('before')??(key==='pulse-path'?q.get('to'):'')),type:id(q.get('type')),photos:q.get('photos')==='1'};
 }
 const kind={'drawing-viewer':'object',path:'activity',schedule:'activity',pulse:'report','field-reports':'report','pulse-path':'report',pack:'package',stock:'material','pack-unlock':'package','pack-jar':'package','site-pack':'package',wbs:'wbs','scope-path':'wbs',site:'object'}[key];
 const selected=id(q.get('show'));
 if(kind&&selected&&selected!=='pulse-threads')c[kind]||=selected;
 if(key==='model-federation')c.source||=selected;
 if(key==='document-workspace'&&['documents','packages','submittals'].includes(q.get('kind'))){c.document||=selected;c.documentKind=q.get('kind')}
 if(key==='commitments')c.contract||=selected;
 // ROUNDS rows can also be requirements or actions; use only typed observation links.
 if(key==='rounds'&&q.get('view')==='observations')c.report||=selected;
 if((key==='rounds'||key==='rounds-pack')&&q.get('kind')==='package')c.package||=selected;
 if(key==='site-pulse'){const value=q.get('report')||q.get('photo')||'';if(value.startsWith('report:'))c.report=id(value.slice(7));else if(value.startsWith('message:'))c.report='';}
 if(key==='atlas'){
  const m=/^#rec=([^/]+)\/([^/]+)$/.exec(u.hash);
  if(m){try{const k={'activities':'activity','field-reports':'report','wbs':'wbs','model-elements':'object','inventory':'material'}[decodeURIComponent(m[1])];if(k)c[k]||=id(decodeURIComponent(m[2]))}catch{}}
 }
 if(c.activity==='delay')c.activity='';
 return c;
}
export function viewURL(key,c={}){
 if(key==='packages'||key==='submittals'){
  const address=viewURL('document-workspace',c);if(!address)return null;
  const u=new URL(address,'https://taskiap.com');u.searchParams.set('kind',key);return u.pathname+u.search+u.hash;
 }
 const v=VIEWS[key];if(!v)return null;
 if(c.project===TRAIL){if(key==='home'||key==='site'||key==='today'||key==='pulse'||key==='requirements'||key==='pack'||key==='schedule'){const u=new URL(trailHome,'https://taskiap.com');const select=c.object||c.report||c.activity||c.package;if(select)u.searchParams.set('show',select);return u.pathname+u.search}return null;}
 if(c.project===MINING){
  if(key==='home')return miningHome;
  const mono={today:'today',pulse:'field',site:'model',schedule:'schedule',pack:'pack'}[key];
  if(mono){const u=new URL(miningHome,'https://taskiap.com');u.searchParams.set('view',mono);for(const [param,value] of Object.entries({focus:c.package,object:c.object||c.modelElement,report:c.report,activity:c.activity}))if(value)u.searchParams.set(param,value);return u.pathname+u.search;}
  if(miningNative.has(key)&&!miningPlain.has(key)){const u=new URL('/2/apps/app.html','https://taskiap.com');u.searchParams.set('name',key);u.searchParams.set('project',MINING);const show=c.activity||c.report||c.wbs||c.object;if(show)u.searchParams.set('show',show);return u.pathname+u.search;}
  if(!miningPlain.has(key)&&v.group!=='personal')return null;
 }
 if(v.group==='personal')return canonicalHref(v.path+(c.project===MINING?'?project='+MINING:''));   // navigation only; no personal task data enters project context
 // Original Sprout apps are explicitly Harbour Island only. Never pass another
 // project's selected record to a fixed-project app, or silently switch projects.
 if(c.project!==MINING&&!v.project&&c.project&&c.project!==PROJECT&&!['xtrud','sprout'].includes(key)&&v.group!=='resource')return null;
 const u=new URL(v.path||('/2/apps/'+key+'.html'),'https://taskiap.com');
 if((v.project||c.project===MINING)&&c.project)u.searchParams.set('project',c.project);
 if(v.project&&!c.project&&['atlas','core-workbench','handoff'].includes(key))u.searchParams.set('project',c.shared&&key!=='handoff'?'@shared':'ALL');
 for(const p of v.params){
  const value=p==='date'?date(c[p]):p==='crew'?crew(c[p]):id(c[p]);if(!value||!c.project)continue;
  const param=p==='date'&&key==='handoff'?'day':p==='report'&&['pulse','field-reports','pulse-path','rounds'].includes(key)?'show':p==='package'&&['pack','site-pack','rounds','rounds-pack'].includes(key)?'show':p==='material'&&key==='stock'?'show':!v.project?'show':p;
  if(!u.searchParams.has(param))u.searchParams.set(param,value);
 }
 if(key==='transmittal-workspace'&&c.document&&['documents','packages','submittals'].includes(c.documentKind))u.searchParams.set('kind',c.documentKind);
 if(key==='rounds'&&c.report&&c.project){u.searchParams.set('view','observations');u.searchParams.set('show',c.report)}else if(key==='rounds'&&c.package&&c.project){u.searchParams.set('view','checks');u.searchParams.set('show',c.package);u.searchParams.set('kind','package')}
 if(key==='rounds-pack'&&c.package&&c.project){u.searchParams.set('show',c.package);u.searchParams.set('kind','package')}
 if(c.fieldFilter&&['site-pulse','pulse-path'].includes(key)){
  for(const k of ['after','before'])u.searchParams.set(k,c.fieldFilter[k]||'');
  if(c.fieldFilter.type&&c.fieldFilter.type!=='message-photo')u.searchParams.set('type',c.fieldFilter.type);
  if(c.fieldFilter.photos)u.searchParams.set('photos','1');
 }
 return canonicalHref(u.pathname+u.search+u.hash);
}
const aliases={'feature matrix':'feature-comparison','comparison':'feature-comparison','rules of credit':'quantity-progress','estimate':'estimate-control','procurement':'commercial-controls','transmittals':'transmittal-workspace','federation':'model-federation','turnover':'turnover-systems','system handover':'turnover-systems','crew allocation':'crew-capacity','workforce capacity':'crew-capacity','packages':'document-workspace','design packages':'document-workspace','submittals':'document-workspace','documents':'document-workspace','inventory':'stock','materials':'stock','core':'atlas','scope':'wbs','trace':'requirements','procs':'sops','iap':'iap-room','estimating':'estimate-control','bim gis':'site-inspect','reporting':'daily','field reports':'field-reports','core workbench':'core-workbench','path controls':'path-controls','site inspector':'site-inspect','project home':'home','shift handoff':'handoff','xtrud site study':'xtrud-study','field notes':'pulse','field log':'pulse','walkdowns':'rounds','rounds + pack':'rounds-pack','site + path':'site-path','site + pulse':'site-pulse','site + pack':'site-pack','pulse + path':'pulse-path','scope + path':'scope-path','site inspector':'site-inspect','spatial photos':'site-pulse','workface clashes':'site-pack','project development':'site-path','timeline images':'pulse-path'};
export const viewAliases=key=>Object.keys(aliases).filter(alias=>aliases[alias]===key);
export function viewKey(s){
 const n=String(s).trim().toLowerCase().replaceAll('ů','u').replace(/\s*\+\s*/g,' + ').replace(/\s+/g,' ');
 return aliases[n]||Object.keys(VIEWS).find(k=>k===n||VIEWS[k].label.toLowerCase().replaceAll('ů','u')===n)||null;
}
export function currentContext(){
 const address=location.href,key=routeOf(address),override={};
 // CORE filters can change without navigation; the visible select is authoritative.
 if(key==='atlas'||key==='core-workbench'){
  const pick=document.querySelector('#cw-filter select[name="project"],#find select[name="project"]');
  if(pick)override.project=pick.value;else if(!new URL(address).searchParams.has('project')){try{override.project=sessionStorage.getItem('taskiap.core.project.'+activeWorkspace())??''}catch{override.project=''}}
 }
 if(key==='iap-room'){const pick=document.querySelector('#lobby:not([hidden]) #project');if(pick?.value)override.project=pick.value}
 const c=contextOf(address,override);
 if(activeWorkspace()===MINING||activeWorkspace()===TRAIL){c.project=activeWorkspace();c.shared=false;}else if(!c.project&&VIEWS[key]?.group!=='personal'){c.project=HARBOUR;c.shared=false;}
 // Native Sprout pages already render their exact source-linked cross-view
 // URLs from the app's state. Read those rather than guessing from stale ?show
 // after the user has selected or cleared a record in the running app.
 if(document.body.dataset.running?.startsWith(key+' ')&&document.body.dataset.idle==='1'){
  const target={path:['path-controls','site-path'],schedule:['schedule-studio','path-controls'],site:['site-placement','design-impact','site-inspect','site-path','site-pack'],pulse:['site-pulse'],wbs:['scope-path']}[key];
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
