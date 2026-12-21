// Run from the repository root: node tools/about/metrics.mjs
// Counts authored, nonblank physical source lines in the current construction tool
// suite. Excludes generated native snapshots, vendor, binaries, old site and games.
// Inline JS/CSS in an HTML file is counted under HTML; totals are additive.
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';
import {resolve,relative,extname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {measureField} from '../../2/lab/performance.js';
import {fresh,seedRows,past} from '../../2/demo/demo.js';
import {sqlite} from '../../2/lab/lab.js';
import * as E from '../../2/host/store-worker.js';
import {calculate} from '../../2/apps/site-path-engine.js';
const root=fileURLToPath(new URL('../..',import.meta.url));
const language={'.js':'JavaScript','.mjs':'JavaScript','.cjs':'JavaScript','.ts':'TypeScript','.sp':'Sprout','.html':'HTML','.css':'CSS','.sql':'SQL','.c':'C','.h':'C headers','.wat':'WebAssembly text','.py':'Python','.sh':'Shell','.svg':'SVG'};
const roots=['2/apps','2/host','2/sprout','2/ide','2/editor','2/demo','2/lab','2/sqlite','engine','assets/films','icons','tools/about','tools/ui','tools/demo','tools/routes','parametricIDE','sprout3/sprout3.js','sprout3/words.js','index.html','about.html','assets/front.js','assets/front.css','assets/about-metrics.js','assets/about-metrics.css'];
function walk(path){let s;try{s=statSync(path)}catch{return[]}if(s.isFile())return[path];if(!s.isDirectory()||['vendor','node_modules','.git','perf','stress'].includes(basename(path)))return[];return readdirSync(path).flatMap(f=>walk(resolve(path,f)))}
function group(p){
 if(/(?:^|\/)(?:tests?|test[^/]*|[^/]*\.test\.[^/]+)(?:\/|$)/.test(p)||p.startsWith('tools/about/')||p.startsWith('tools/ui/'))return 'Tests & measurement';
 if(p.startsWith('2/ide/')||p.startsWith('2/editor/')||p.startsWith('2/lab/sprout')||p.startsWith('2/lab/app-creator'))return 'Sprout IDE & source tooling';
 if(p.startsWith('parametricIDE/'))return 'XTRŮD full CAD';
 if(p.startsWith('2/lab/triage'))return 'TRIAGE (Lab review)';
 if(p.startsWith('2/sprout/')||p.startsWith('sprout3/'))return 'Sprout language & runtime';
 if(p.startsWith('2/sqlite/')||/\/(?:host|engine)\/(?:store|worker|loop|changes|sqlite-taskiap)(?:[.-])/.test(p))return 'Persistence & event loop';
 if(p.startsWith('engine/'))return 'Shared engine (geometry, time, risk)';
 if(p.startsWith('2/demo/'))return 'Example project data';
 if(p.startsWith('assets/')||p.startsWith('icons/')||['index.html','about.html'].includes(p))return 'Website & introductions';
 if(/\/rounds(?:[.-])/.test(p)||/\/pulse(?:[.-])/.test(p)||/\/site-pulse(?:[.-])/.test(p)||/\/field-(?:events|viewport)(?:[.-])/.test(p)||/\/capture\.js$/.test(p))return 'PULSE & ROUNDS (field)';
 if(/\/(?:path|schedule|iap-room|gantt|portfolio|schedule-logic)(?:[.-])/.test(p))return 'PATH & IAP (planning)';
 if(/\/(?:site|xtrud|scene|gis)(?:[.-])/.test(p))return 'SITE & XTRŮD (spatial)';
 if(/\/(?:scope|wbs|budget|pack)(?:[.-])/.test(p))return 'SCOPE & PACK (work and cost)';
 if(/\/(?:today|home|report|daily|handoff|metrics|charts3d)(?:[.-])/.test(p))return 'TODAY & reporting';
 if(p.startsWith('2/lab/')||p.startsWith('tools/demo/'))return 'Lab & interactive demos';
 if(p.startsWith('2/apps/')||/\/(?:core-directory|project-graph|csv|trace|sheet|library)\./.test(p))return 'CORE, TRACE & registers';
 return 'HAL & shared interface';
}
const groups={},languages={};let included=0,ignoredGenerated=0,total=0;
for(const file of [...new Set(roots.flatMap(p=>walk(resolve(root,p))))].sort()){
 const p=relative(root,file).replaceAll('\\','/'),lang=language[extname(file)];if(!lang||p.includes('/vendor/')||p.includes('.tmp.')||p.startsWith('parametricIDE/perf'))continue;
 const s=readFileSync(file,'utf8');
 if(p.startsWith('2/apps/')&&lang==='HTML'&&/self\.appName\s*=/.test(s)){ignoredGenerated++;continue}
 const count=s.split(/\r?\n/).filter(l=>l.trim()).length;
 included++;total+=count;languages[lang]=(languages[lang]||0)+count;const key=group(p);groups[key]=(groups[key]||0)+count;
}
const field=await measureField();const db=fresh(),t=[];await calculate(db,'harbour-island','2027-04-19');let forecast;
for(let i=0;i<5;i++){const start=performance.now();forecast=await calculate(db,'harbour-island','2027-04-19');t.push(performance.now()-start)}
t.sort((a,b)=>a-b);
// Measure the actual Harbour Island fixture in SQLite, with its full-text index
// and historical changes, rather than an unrelated synthetic throughput number.
const S=await sqlite(),store=new S.oo1.DB(':memory:');E.ready(store);
const records=seedRows(null),put=records.map(([k,id,r,pos])=>[k,id,JSON.stringify(r),pos]),log=past(records),seedStart=performance.now();
E.write(store,{put,seed:true,past:log});const seedMs=Math.round(performance.now()-seedStart),projectRecords=store.selectValue('select count(*) from records');store.close();
let baseline={};try{const p=JSON.parse(readFileSync(resolve(root,'assets/about-metrics.json'),'utf8')).performance;for(const k of ['beforeMs','comparisonAfterMs','baselineMeasuredAt','multiverse','coreDirectory','registerStartup','quietHotPaths'])if(p[k])baseline[k]=p[k]}catch{}

const legislation=JSON.parse(readFileSync(resolve(root,"2/demo/ontario-law/manifest.json"),"utf8"));
const snapshot={generatedAt:new Date().toISOString(),scope:'TaskIAP 2.0 applications, restored Xtrůd CAD and its Sprout3 runtime, shared engine, Sprout IDE/source tooling, Lab, website, SVG marks and code-based introductions; authored nonblank physical lines, including comments. Vendor, generated native app snapshots, canonical route copies, binaries, articles and unrelated legacy prototypes excluded.',files:included,ignoredGenerated,total,languages,groups,performance:{...baseline,...field,projectRecords,seedMs,deliverables:db.deliverables.length,legalInstruments:legislation.docs.length,legalProvisions:legislation.docs.reduce((n,r)=>n+r.sectionCount,0),legalCompressedBytes:legislation.docs.reduce((n,r)=>n+(r.compressedBytes||0),0),modelElements:db['model-elements'].length,workDetails:db.wbs.filter(x=>x.planningDetail).length,cpmMs:Math.round(t[2]*10)/10,cpmActivities:forecast.rows.length,environment:'Node '+process.versions.node+' · cloud test computer',measuredAt:new Date().toISOString()}};
writeFileSync(resolve(root,'assets/about-metrics.json'),JSON.stringify(snapshot,null,2)+'\n');console.log(JSON.stringify(snapshot,null,2));
