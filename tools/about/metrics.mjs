// Run from the repository root: node tools/about/metrics.mjs
// Counts authored, nonblank physical source lines in the current construction tool
// suite. Excludes generated native snapshots, vendor, binaries, old site and games.
// Inline JS/CSS in an HTML file is counted under HTML; totals are additive.
import {readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs';
import {resolve,relative,extname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {measureField} from '../../2/lab/performance.js';
import {fresh} from '../../2/demo/demo.js';
import {calculate} from '../../2/apps/site-path-engine.js';
const root=fileURLToPath(new URL('../..',import.meta.url));
const language={'.js':'JavaScript','.mjs':'JavaScript','.cjs':'JavaScript','.ts':'TypeScript','.sp':'Sprout','.html':'HTML','.css':'CSS','.sql':'SQL','.c':'C','.h':'C headers','.wat':'WebAssembly text','.py':'Python','.sh':'Shell','.svg':'SVG'};
const roots=['2/apps','2/host','2/sprout','2/demo','2/lab','2/sqlite','engine','assets/films','icons','tools/about','parametricIDE','sprout3/sprout3.js','sprout3/words.js','index.html','about.html','assets/front.js','assets/front.css','assets/about-metrics.js','assets/about-metrics.css'];
function walk(path){let s;try{s=statSync(path)}catch{return[]}if(s.isFile())return[path];if(!s.isDirectory()||['vendor','node_modules','.git','perf','stress'].includes(basename(path)))return[];return readdirSync(path).flatMap(f=>walk(resolve(path,f)))}
function group(p){
 if(/(?:^|\/)(?:tests?|test[^/]*|[^/]*\.test\.[^/]+)(?:\/|$)/.test(p)||p.startsWith('tools/about/'))return 'Tests & measurement';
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
 if(p.startsWith('2/lab/'))return 'Lab & interactive demos';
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
const snapshot={generatedAt:new Date().toISOString(),scope:'TaskIAP 2.0 applications, restored Xtrůd CAD and its Sprout3 runtime, shared engine, Lab, website, SVG marks and code-based introductions; authored nonblank physical lines, including comments. Vendor, generated native app snapshots, binaries, articles and unrelated legacy prototypes excluded.',files:included,ignoredGenerated,total,languages,groups,performance:{...field,cpmMs:Math.round(t[2]*10)/10,cpmActivities:forecast.rows.length,environment:'Node '+process.versions.node+' · cloud test computer',measuredAt:new Date().toISOString()}};
writeFileSync(resolve(root,'assets/about-metrics.json'),JSON.stringify(snapshot,null,2)+'\n');console.log(JSON.stringify(snapshot,null,2));
