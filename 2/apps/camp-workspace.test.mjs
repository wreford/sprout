// DOM/state smoke test without a browser or WebGL. Actual SQLite migration,
// geometry and schedule engines have separate focused tests. This exercises
// the monoapp with real seeded data and the production rendering callbacks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {campData,CAMP} from '../demo/longlac-camp/data.js';
import {fieldEntries,imageSource} from '../host/field-events.js';
import {modelData,overviewRows,detailRows,envelope} from './site-inspect-model.js';
import {campScene,areaFor,REPORT_DATE} from './camp-scene-model.js';
class El {
 constructor(tag='div',text=''){this.tagName=tag;this.textContent=text;this.children=[];this.attributes={};this.style={};this.hidden=false;this.isConnected=true;this.className='';this.dataset={}}
 append(...a){this.children.push(...a)} prepend(...a){this.children.unshift(...a)} replaceChildren(...a){this.children=[...a]}
 setAttribute(k,v){this.attributes[k]=String(v)} getAttribute(k){return this.attributes[k]??null}
 get text(){return this.textContent+this.children.map(x=>x?.text??x??'').join(' ')}
}
const html=fs.readFileSync(new URL('./camp-home.html',import.meta.url),'utf8'),els=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()]));
const document={querySelector:s=>els.get(s.slice(1)),createElement:t=>new El(t),createElementNS:(_,t)=>new El(t),createTextNode:t=>String(t)};
const db=campData(),location={origin:'https://taskiap.com',href:'https://taskiap.com/2/apps/camp-home.html?project='+CAMP},history={replaceState:(_,__,u)=>location.href=String(u)};
let onSelect,onReport,sceneData,sceneFits=0;
const source=fs.readFileSync(new URL('./camp-home.js',import.meta.url),'utf8').replace(/^import .*;\s*$/gm,'').replace("await import('./camp-scene.js?rev=software3d')","await loadSceneModule()").replaceAll('import.meta.url',JSON.stringify(import.meta.url));
const S={query:async(sql,bind=[])=>sql.includes('select kind,data')?bind.flatMap(k=>(db[k]||[]).map(r=>({kind:k,data:JSON.stringify(r)}))):[],heard:()=>{}};
const deps={S,MINING:CAMP,activeWorkspace:()=>CAMP,miningHome:'/2/apps/camp-home.html?project='+CAMP,screenVisible:()=>true,settingsURL:()=>'/2/apps/workspace-settings.html',brandImage:()=>new El('img'),fieldMessages:async()=>db.messages,fieldEntries,photoReader:()=>({read:async(id)=>imageSource(db.messages.find(m=>m.id===id)?.photo)}),capturePhoto:async()=>null,whoOrAsk:()=>null,modelData,overviewRows,detailRows,envelope,campScene,areaFor,REPORT_DATE,document,location,history,loadSceneModule:async()=>({createCampScene:(_,s,r)=>{onSelect=s;onReport=r;return {set:x=>sceneData=x,fit:()=>sceneFits++,render(){}}}}),Worker:class{postMessage({db}){setTimeout(()=>this.onmessage({data:{plan:{finish:'2028-09-17',rows:db.activities}}}),0)}terminate(){}}};
const app=new Function(...Object.keys(deps),source+';return {open,clear,get:()=>({ready,view,focus,area,picked,report,plan})}')( ...Object.values(deps));
const wait=async f=>{for(let i=0;i<100;i++){if(f())return;await new Promise(r=>setTimeout(r,10))}throw Error('Timed out')};
await wait(()=>app.get().ready&&sceneData);
assert.equal(els.get('mono-tabs').children.length,5);assert.equal(app.get().view,'model');assert.ok(sceneData.data.rects.length>4500);
onSelect('lc-el-housing-A-01','lc-el-housing-A-01--level-01');
await wait(()=>app.get().focus==='lc-iwp-housing-A-01');assert.equal(app.get().area,'lc-cwa-housing-A');
app.open('field');await wait(()=>els.get('view-pane').text.includes('Precinct A01'));assert.match(els.get('view-pane').text,/first accommodation modules/);
app.open('pack');assert.match(els.get('view-pane').text,/8 \/ 50 module/);assert.match(els.get('view-pane').text,/First accommodation modules|first accommodation modules/);
app.open('schedule');await wait(()=>app.get().plan);assert.match(els.get('view-pane').text,/Look ahead/);
app.clear();app.open('today');assert.match(els.get('view-pane').text,/Today/);assert.match(els.get('view-pane').text,/Accommodation precinct A/);
app.open('field');assert.match(els.get('view-pane').text,/Model-derived demonstration image/);
app.open('model');await wait(()=>onReport);onReport('lc-field-rich-water');assert.equal(app.get().view,'field');assert.equal(app.get().focus,'lc-iwp-water-01');assert.match(els.get('view-pane').text,/Potable water/);
console.log('Monoapp model → work package → field photo → schedule; clear focus, daily work, marker drilldown all passed.');
