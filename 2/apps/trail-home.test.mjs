import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {trailData,TRAIL_PROJECT} from '../demo/cedar-creek-trail/data.js';
import {terrainMesh,trailScene,trailOverview,trailOpeningView,trailSelectionBox,selectionSummary} from './trail-scene-model.js';
import * as workflow from './trail-workflow.js';
import * as story from './trail-story.js';
import * as recovery from './trail-recovery.js';
const html=readFileSync(new URL('trail-home.html',import.meta.url),'utf8'),css=readFileSync(new URL('trail-home.css',import.meta.url),'utf8');
let js=readFileSync(new URL('trail-home.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'').replace("await import('./camp-scene.js?rev=software3d')","{createCampScene:sceneFactory}").replace('else load();','');
class Node{
 constructor(tag='div',text=''){this.tagName=tag;this.textContent=text;this.children=[];this.dataset={};this.attrs={};this.value='';this.hidden=false}
 append(...xs){this.children.push(...xs)}replaceChildren(...xs){this.children=xs}setAttribute(k,v){this.attrs[k]=v}
 querySelector(k){return this.children.find(n=>n.tagName===k)||null}scrollIntoView(){}focus(){}
}
const ids=new Map([...html.matchAll(/id="([^"]+)"/g)].map(([,id])=>[id,new Node()]));
assert.equal(ids.size,[...html.matchAll(/id="([^"]+)"/g)].length,'unique HTML IDs');
const $=id=>{assert(ids.has(id)||id==='actual-day','missing DOM node '+id);if(id==='actual-day')return ids.get('context').children.flatMap(x=>x.children||[]).flatMap(x=>x.children||[]).find(x=>x.id===id);return ids.get(id)};
const tabs=['plan','checks','field'].map(t=>{const n=$('tab-'+t);n.dataset.tab=t;return n});
const stages=['design','reported'].map(t=>{const n=new Node('button');n.dataset.stage=t;return n});
const document={getElementById:$,createElement:t=>new Node(t),querySelectorAll:s=>s==='[data-tab]'?tabs:stages};
const db=trailData();let rev=100,sceneInput=null;
const S={lasting:true,idle:async()=>{},query:async()=>Object.entries(db).flatMap(([kind,rs])=>rs.map((r,pos)=>({kind,id:r.id,data:JSON.stringify(r),pos,revision:rev}))),guardedWrite:async(put,expected)=>{assert.equal(expected,rev);for(const [k,id,r] of put){const i=db[k].findIndex(x=>x.id===id);if(i<0)db[k].push(r);else db[k][i]=r}rev++},heard:()=>{}};
const createCampScene=()=>({set:x=>sceneInput=x,fit(){},zoom(){},dispose(){}});
const params={...workflow,...story,...recovery,activeWorkspace:()=>TRAIL_PROJECT,TRAIL:TRAIL_PROJECT,trailHome:'/2/apps/trail-home.html',S,terrainMesh,trailScene,trailOverview,trailOpeningView,trailSelectionBox,selectionSummary,document,Option:class extends Node{constructor(label,value){super('option',label);this.value=value}},sceneFactory:createCampScene,location:{search:''},addEventListener(){},innerWidth:390,matchMedia:()=>({matches:true})};
const func=new Function(...Object.keys(params),js+'\nreturn {state,load,select,setTab,complete,review};');
const app=func(...Object.values(params));await app.load();
assert.equal($('progress').textContent,'9 / 18 done');assert.equal($('check-count').textContent,'2/5');assert.equal($('field-count').textContent,5);assert.equal($('packages').children.length,3);assert.equal($('tasks').children.length,18);assert.equal(sceneInput.data.rootCount,9);assert.equal(sceneInput.reportPins.length,0);
stages[1].onclick();assert(sceneInput.data.rects.some(x=>x.state==='ghost'));$('pins').onclick();assert.equal(sceneInput.reportPins.length,5);$('pins').onclick();assert.equal(sceneInput.reportPins.length,0);
const firstAction=$('next').children[1].children[0];assert.equal(firstAction.textContent,'Review check');firstAction.onclick();assert.equal(app.state.detail.id,'cedar-trail-req-east');
tabs[1].onclick();assert.equal($('panel-checks').hidden,false);assert.equal($('panel-plan').hidden,true);
const req=db.requirements.find(r=>r.id.endsWith('req-east')),task=db.activities.find(a=>a.id.endsWith('act-east-base'));
app.select('activities',task.id);assert.equal($('context').hidden,false);assert.equal(app.state.selected,'cedar-trail-el-east-base');await app.complete(task);assert.equal(db.activities.find(a=>a.id===task.id).pct,50,'blocked by open check');
app.select('requirements',req.id);await app.review(req);assert.equal(db.requirements.find(r=>r.id===req.id).status,'Reviewed');const continueButton=$('context').children.flatMap(x=>x.children||[]).find(x=>x.textContent.startsWith('Continue: East base'));assert(continueButton);continueButton.onclick();assert.equal(app.state.detail.id,task.id);
app.select('activities',task.id);await app.complete(db.activities.find(a=>a.id===task.id));assert.equal(db.activities.find(a=>a.id===task.id).pct,100);assert.equal($('progress').textContent,'10 / 18 done');assert.equal(db.actions.find(a=>a.id.endsWith('east-review')).status,'Done');assert.equal(db.requirements.find(r=>r.id.endsWith('req-east')).reviewed,'2027-05-14');const nextButton=$('context').children.flatMap(x=>x.children||[]).find(x=>x.textContent.startsWith('Next: Place east'));assert(nextButton);nextButton.onclick();assert.equal($('actual-day').value,'2027-05-17');
app.setTab('field');assert.equal($('context').hidden,true);assert.equal($('panel-field').hidden,false);assert.equal($('photos').children.length,5);assert.match($('photos').children[0].children[1].children[1].textContent,/Before work/);assert.match($('photos').children[4].children[1].children[2].textContent,/unreceived/);app.select('field-reports','cedar-trail-field-east');const contextButtons=$('context').children.flatMap(x=>x.children||[]).filter(b=>b.tagName==='button');const eastAction=contextButtons.find(x=>x.textContent.includes('Action: Review east base'));assert(eastAction);eastAction.onclick();assert.equal(app.state.detail.id,'cedar-trail-action-east-review');assert(css.includes('100dvh')&&css.includes('max-width:799px'));console.log('Trail workspace DOM smoke: tabs, model stages/pins, links, required review before completion, guarded write and progress refresh pass.');
