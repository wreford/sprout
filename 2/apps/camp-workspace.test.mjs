// DOM/state smoke test without a browser or WebGL. Actual SQLite migration,
// geometry and schedule engines have separate focused tests. This exercises
// the monoapp with real seeded data and the production rendering callbacks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {campData,CAMP} from '../demo/longlac-camp/data.js';
import {fieldEntries,imageSource} from '../host/field-events.js';
import {modelData,overviewRows,detailRows,envelope} from './site-inspect-model.js';
import {campScene,createCampProjection,areaFor,REPORT_DATE} from './camp-scene-model.js';
import {roomLayout} from './camp-room-model.js';
import {installationBalance,newInstallClaim,materialFacts,locatedReports,featuredDelivery} from './camp-workflow-model.js';
import {GEOMETRY_KINDS,updateCampModel} from './camp-refresh-model.js';
class El {
 constructor(tag='div',text=''){this.tagName=tag;this.textContent=text;this.children=[];this.attributes={};this.style={};this.hidden=false;this.isConnected=true;this.className='';this.dataset={}}
 append(...a){this.children.push(...a)} prepend(...a){this.children.unshift(...a)} replaceChildren(...a){this.children=[...a]}
 setAttribute(k,v){this.attributes[k]=String(v)} getAttribute(k){return this.attributes[k]??null} removeAttribute(k){delete this.attributes[k];if(k==='href')delete this.href}
 get text(){return this.textContent+this.children.map(x=>x?.text??x??'').join(' ')}
}
const html=fs.readFileSync(new URL('./camp-home.html',import.meta.url),'utf8'),els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()]));
for(const id of ['preview-state','focus-strip','model-pane','view-pane','model-selection'])els.get(id).hidden=true;
const document={querySelector:s=>els.get(s.slice(1)),createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>String(t)};
const db=campData(),location={origin:'https://taskiap.com',href:'https://taskiap.com/2/apps/camp-home.html?project='+CAMP},history={replaceState:(_,__,u)=>location.href=String(u)};
let onSelect,onReport,sceneData,sceneFits=0,writes=0,heard,failRead=false,delayRoom=false,fieldBuilds=0;const reads=[];
const source=fs.readFileSync(new URL('./camp-home.js',import.meta.url),'utf8').replace(/^import .*;\s*$/gm,'').replace("await import('./camp-scene.js?rev=software3d')","await loadSceneModule()").replace("await import('../demo/longlac-camp/data.js')","await loadExample()").replaceAll('import.meta.url',JSON.stringify(import.meta.url));
const S={query:async(sql,bind=[])=>{if(failRead)throw Error('OPFS quota test');if(sql.includes("kind='camp-beds'")){if(delayRoom&&bind[2]==='01')await new Promise(r=>setTimeout(r,35));return db['camp-beds'].filter(r=>r.project===bind[0]&&r.building===bind[1]&&r.room===bind[2]).map(r=>({data:JSON.stringify(r)}))}if(sql.includes('select kind,data'))reads.push([...bind]);return sql.includes('select kind,data')?bind.flatMap(k=>(db[k]||[]).map(r=>({kind:k,data:JSON.stringify(r)}))):[{n:0}]},heard:f=>{heard=f},guardedWrite:async(batch,rev,who)=>{writes++;assert.equal(who,'Test reporter');assert.ok([2,3].includes(batch.length));await new Promise(r=>setTimeout(r,20));for(const [kind,id,r] of batch){assert.equal(r.project,CAMP);db[kind].push(r)}}};
const deps={S,MINING:CAMP,activeWorkspace:()=>CAMP,miningHome:'/2/apps/camp-home.html?project='+CAMP,screenVisible:()=>true,settingsURL:()=>'/2/apps/workspace-settings.html',brandImage:()=>new El('img'),fieldMessages:async()=>db.messages,fieldEntries:(...args)=>{fieldBuilds++;return fieldEntries(...args)},photoReader:()=>({read:async(id)=>imageSource(db.messages.find(m=>m.id===id)?.photo),clear(){}}),capturePhoto:async()=>({name:'test.jpg',text:'data:image/jpeg;base64,AAAA'}),whoOrAsk:()=> 'Test reporter',modelData,overviewRows,detailRows,envelope,campScene,createCampProjection,GEOMETRY_KINDS,updateCampModel,roomLayout,installationBalance,newInstallClaim,materialFacts,locatedReports,featuredDelivery,areaFor,REPORT_DATE,document,location,history,loadExample:async()=>({campData}),loadSceneModule:async()=>({createCampScene:(_,s,r)=>{onSelect=s;onReport=r;return {set:x=>sceneData=x,fit:()=>sceneFits++,render(){}}}}),Worker:class{postMessage({db}){setTimeout(()=>this.onmessage({data:{plan:{finish:'2028-09-17',rows:db.activities}}}),0)}terminate(){}}};
const app=new Function(...Object.keys(deps),source+';return {open,clear,previewExample,openRoom,get:()=>({ready,view,focus,area,picked,report,plan,horizon,activeActivity,roomMode}),saveReport}')( ...Object.values(deps));
const wait=async f=>{for(let i=0;i<100;i++){if(f())return;await new Promise(r=>setTimeout(r,10))}throw Error('Timed out')};
await wait(()=>app.get().ready&&sceneData);
assert.equal(els.get('mono-tabs').children.length,5);
const featured=featuredDelivery(db);assert.deepEqual([featured.received,featured.reported,featured.held],[12,8,4]);
assert.equal(featuredDelivery({...db,inventory:db.inventory.map(r=>({...r,project:'foreign-project'}))}),null);
assert.match(els.get('featured-work').text,/12 received · 8 reported placed · 4 on inspection hold/);
assert.equal(els.get('featured-work').hidden,false);
const follow=els.get('featured-work').children[1];follow.onclick();
assert.equal(app.get().focus,'lc-iwp-housing-A-01');assert.equal(app.get().view,'pack');assert.match(els.get('view-pane').text,/Corridor connection and weather seal inspections/);
app.clear();app.open('model');await wait(()=>sceneData);
assert.equal(app.get().view,'model');assert.ok(sceneData.data.rects.length>4500);
onSelect('lc-el-housing-A-01','lc-el-housing-A-01--level-01');
await wait(()=>app.get().focus==='lc-iwp-housing-A-01');assert.equal(app.get().area,'lc-cwa-housing-A');
app.open('field');await wait(()=>els.get('view-pane').text.includes('Precinct A01'));assert.match(els.get('view-pane').text,/first accommodation modules/);
app.open('pack');assert.match(els.get('view-pane').text,/8 \/ 50 module/);assert.match(els.get('view-pane').text,/First accommodation modules|first accommodation modules/);
app.open('schedule');await wait(()=>app.get().plan);assert.match(els.get('view-pane').text,/Look ahead/);
app.clear();app.open('today');assert.match(els.get('view-pane').text,/Today/);assert.match(els.get('view-pane').text,/Accommodation precinct A/);
app.open('field');assert.match(els.get('view-pane').text,/Model-derived demonstration image/);
app.open('model');await wait(()=>onReport);onReport('lc-field-rich-water');assert.equal(app.get().view,'field');assert.equal(app.get().focus,'lc-iwp-water-01');assert.match(els.get('view-pane').text,/Potable water/);
console.log('Monoapp model → work package → field photo → schedule; clear focus, daily work, marker drilldown all passed.');

const descendants=n=>[n,...n.children.flatMap(descendants)],button=(n,t)=>descendants(n).find(x=>x.tagName==='button'&&x.textContent===t),rowNode=n=>descendants(n).find(x=>x.className==='mono-row');
app.clear();app.open('model');await wait(()=>els.get('model-area').children.length===14);
assert.match(els.get('model-selection').text,/Select a workface/);
els.get('model-area').value='lc-cwa-housing-A';els.get('model-area').onchange();
await wait(()=>app.get().area==='lc-cwa-housing-A'&&sceneFits>0);
assert.equal(app.get().focus,'');app.open('field');assert.match(els.get('view-pane').text,/Precinct A01/);
assert.doesNotMatch(els.get('view-pane').text,/Potable water/);
app.open('schedule');await wait(()=>app.get().plan);
button(els.get('view-pane'),'All remaining').onclick();assert.equal(app.get().horizon,0);
rowNode(els.get('view-pane')).onclick();assert.ok(app.get().activeActivity);assert.match(els.get('view-pane').text,/Open schedule activity/);
app.open('model');await wait(()=>onSelect);onSelect('lc-el-housing-A-01','lc-el-housing-A-01--level-01--room-01');await wait(()=>button(els.get('model-selection'),'Room layout'));await button(els.get('model-selection'),'Room layout').onclick();assert.equal(sceneData.data.rects.length,13);assert.equal(new Set(sceneData.data.rects.filter(r=>r.source.includes('lc-bed')).map(r=>r.source)).size,2);assert.match(els.get('model-selection').text,/Planned bed allocation/);assert.equal(sceneData.reportPins.length,0);button(els.get('model-selection'),'Back to building').onclick();await wait(()=>sceneData.data.rects.length>100);
app.clear();app.open('pack');assert.equal(descendants(els.get('view-pane')).filter(x=>x.className==='mono-row').length,13);
app.open('model');await wait(()=>onSelect);onSelect('lc-el-housing-A-01','lc-el-housing-A-01--level-01');
await wait(()=>app.get().focus==='lc-iwp-housing-A-01');
app.open('field');await button(els.get('view-pane'),'Take photo').onclick();const note=descendants(els.get('view-pane')).find(x=>x.tagName==='textarea');note.value='Test private fixture observation';note.oninput();
app.open('pack');app.open('field');assert.equal(descendants(els.get('view-pane')).find(x=>x.tagName==='textarea').value,note.value);
const beforeCapture=reads.length;await Promise.all([app.saveReport(note.value),app.saveReport(note.value)]);assert.equal(writes,1);assert.deepEqual(reads.slice(beforeCapture),[["field-reports"]]);
const saved=db['field-reports'].find(r=>r.title===note.value);assert.equal(saved.links,'lc-iwp-housing-A-01');assert.equal(saved.about[0].element,'lc-el-housing-A-01--level-01');app.open('model');await wait(()=>!els.get('model-pins').hidden);assert.equal(sceneData.reportPins.length,0);els.get('model-pins').onclick();await wait(()=>sceneData.reportPins.some(p=>p.id===saved.id));assert.equal(sceneData.reportPins.find(p=>p.id===saved.id).position,'Selected model part (not GPS)');app.open('field');
assert.equal(fieldEntries(db,CAMP).observations.filter(q=>q.r.id===saved.id).length,1);
assert.match(els.get('view-pane').text,/Test private fixture observation/);
app.open('pack');assert.match(els.get('view-pane').text,/Pending quantity review/);assert.match(els.get('view-pane').text,/4 inspection hold/);button(els.get('view-pane'),'Add field progress').onclick();const claimNote=descendants(els.get('view-pane')).find(x=>x.tagName==='textarea');claimNote.value='Two additional modules placed for review';claimNote.oninput();const input=descendants(els.get('view-pane')).find(x=>x.type==='number');input.value='43';input.oninput();await app.saveReport(claimNote.value);assert.equal(writes,1);assert.match(els.get('view-pane').text,/Not saved/);const corrected=descendants(els.get('view-pane')).find(x=>x.type==='number');corrected.value='2';corrected.oninput();await app.saveReport(claimNote.value);assert.equal(writes,2);const claim=db['progress-claims'].find(r=>r.id.startsWith('lc-claim-user-'));assert.equal(claim.quantityStatus,'Pending');assert.equal(claim.quantity,2);assert.equal(db.activities.find(r=>r.id==='lc-act-housing-A-install-01').pct,16);assert.equal(db.wbs.find(r=>r.id==='lc-iwp-housing-A-01').completedQuantity,8);assert.equal(db['field-reports'].find(r=>r.id===claim.report).fields.quantity,2);app.open('pack');assert.match(els.get('view-pane').text,/10 module/);app.open('field');
console.log('All 13 areas, exact area-filtered field, plan horizon and activity detail, preserved photo draft, single guarded field event and canonical deduplication passed.');

assert.equal(els.get('model-pane').hidden,true);assert.equal(els.get('view-pane').hidden,false);
app.open('model');assert.equal(els.get('model-pane').hidden,false);assert.equal(els.get('view-pane').hidden,true);assert.equal(els.get('view-pane').children.length,0);
assert.match(fs.readFileSync(new URL('./camp-home.css',import.meta.url),'utf8'),/\.mono \[hidden\]\{display:none!important\}/);
// Measurable race: an older slow room query must not repaint the latest
// selection or fit the camera. One fit, rather than two stale/repeated fits.
onSelect('lc-el-housing-A-01','lc-el-housing-A-01--level-01--room-01');const rooms=db['model-elements'].filter(r=>r.macroOf==='lc-el-housing-A-01'&&r.room&&r.stage==='modules'),r1=rooms.find(r=>r.room==='01'),r2=rooms.find(r=>r.room==='02');
delayRoom=true;const fits=sceneFits;await Promise.all([app.openRoom(r1),app.openRoom(r2)]);assert.equal(app.get().roomMode.room.id,r2.id);assert.equal(sceneFits-fits,1);
const pending=app.openRoom(r1);app.open('field');await pending;assert.equal(app.get().view,'field');assert.equal(app.get().roomMode.room.id,r2.id);delayRoom=false;
const startBuilds=fieldBuilds;for(let i=0;i<10;i++){app.open('pack');app.open('field')}assert.equal(fieldBuilds-startBuilds,0,'no canonical field rebuild on twenty unchanged view transitions');
console.log('Latest room wins: 2 overlapping reads → 1 camera fit; 20 view transitions → 0 field re-indexes.');
failRead=true;const failedApp=new Function(...Object.keys(deps),source+';return {open,previewExample,get:()=>({ready,view,previewData})}')( ...Object.values(deps));
await wait(()=>els.get('view-pane').text.includes('OPFS quota test'));
assert.equal(els.get('model-pane').hidden,true);assert.equal(els.get('view-pane').hidden,false);assert.equal(els.get('preview-state').hidden,true);
await failedApp.previewExample();await wait(()=>failedApp.get().ready&&els.get('model-pane').hidden===false);
assert.equal(els.get('view-pane').hidden,true);assert.equal(els.get('view-pane').children.length,0);assert.equal(els.get('preview-state').hidden,false);assert.match(els.get('featured-work').text,/12 received/);
failedApp.open('field');assert.equal(els.get('model-pane').hidden,true);assert.equal(els.get('view-pane').hidden,false);assert.equal(button(els.get('view-pane'),'Take photo'),undefined);assert.equal(button(els.get('view-pane'),'Write a note'),undefined);assert.equal(writes,2);
console.log('Mutually exclusive panes, explicit failed store, read-only example recovery, stale error cleared, no write controls verified.');

// A saved-store failure at a deep link should keep that exact workface and
// screen when the explicitly requested example opens, instead of forcing model.
location.search='?project='+CAMP+'&view=pack&focus=lc-iwp-housing-A-01';
const direct=new Function(...Object.keys(deps),source+';return {previewExample,get:()=>({ready,view,focus})}')( ...Object.values(deps));
await wait(()=>els.get('view-pane').text.includes('OPFS quota test'));assert(els.get('mono-tabs').children.every(x=>x.disabled));await direct.previewExample();assert.equal(direct.get().view,'pack');assert.equal(direct.get().focus,'lc-iwp-housing-A-01');assert.match(els.get('view-pane').text,/8 \/ 50 module/);assert.equal(writes,2);assert(button(els.get('preview-state'),'Retry saved project'));assert(els.get('mono-tabs').children.every(x=>!x.disabled));console.log('Explicit quota fallback retains the requested package and screen, offers saved-store retry, performs zero writes.');
