import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {CLASSIC_ERRANDS,classicErrandPick} from './classic-errands.js';
import {ERRANDS,errandText,errandReward} from './expedition-errands.js';
import {expeditionRoute,expeditionScreenHtml} from './expedition-view.js';
import {projectErrandLabel} from './production-view.js';
import {watchStart,collectWatchEvents,sceneRecipe} from './watch-model.js';
import {snapshotThoughts,journalThoughts} from './atlas-dialogue.js';
import {beginSaga,advanceSaga,sagaProgress} from './saga-engine.js';
import {saveText,readSave} from './world-saves.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
const world=id=>G.DIMENSIONS.find(w=>w.id===id),atlas=s=>s.units.find(u=>u.type==='traveler');
const go=(s,map,action,engine=E)=>{const r=G.transition(engine,s,map,action);assert.equal(r.error,'',JSON.stringify(action)+': '+r.error);return r.state};
const edit=(s,fn)=>{const q=G.clone(s);fn(q);return G.freeze(q)};
const errand=s=>s.expeditions[0].boon.errand;
const dry=t=>t&&t.terrain!=='water'&&t.terrain!=='mountain';
function fixture(id,{enabled=true,pace='standard'}={}){
 const landing=G.newLanding(824201,{id:'gateway',region:'aegean',pace,victory:'sandbox',...(enabled?{classicErrands:1}:{})}),map=G.campaignMap(landing),site=landing.gateSites[0];
 const s=go(landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});
 return {map,site,s:edit(s,q=>{const a=atlas(q);a.tile=site;a.hp=80;a.mp=3;q.gold=60;q.traveler.charge=4;q.attunedGates=[site];q.gatewayLinks={[site]:id};q.explored=G.geometryOf(q).around(site,3).slice();q.arrivalQuestRewarded=true})}
}
const enter=(f,choice,engine=E)=>go(f.s,f.map,{type:'expedition',tile:f.site,choice},engine);
const amount=(s,pays)=>pays==='science'||pays==='gold'?s[pays]:s.cities[0][pays];
const noErrand=s=>edit(s,q=>{delete q.expeditions[0].boon.errand});
function actualDeed(s,map,kind){
 const geo=G.geometryOf(s),c=s.cities[0],hero=atlas(s);
 if(kind==='build'){
  const prepared=edit(s,q=>{const city=q.cities[0];city.queue=[];city.project='granary';city.production=G.projectCost(E,q,'granary')});
  return {prepared,action:{type:'turn'}};
 }
 if(kind==='farm'){
  const own=G.owners(s);
  const tile=map.find(t=>own[t.i]===0&&t.i!==c.tile&&!s.improvements[t.i]&&G.improvementKinds(E,s,t).includes('farm'))?.i;
  assert.notEqual(tile,undefined,'an actual workable farm site');
  let id;const prepared=edit(s,q=>{id=q.nextId++;q.units.push({id,type:'builder',home:c.id,tile,mp:2})});
  return {prepared,action:{type:'improve',unit:id,kind:'farm'}};
 }
 if(kind==='chart'){
  for(const tile of map.filter(t=>!s.explored.includes(t.i)&&t.terrain==='grass'))for(const to of geo.adjacent(tile.i).filter(k=>map[k].terrain==='grass')){
   const prepared=edit(s,q=>{atlas(q).tile=tile.i;atlas(q).mp=3});
   const r=G.transition(E,prepared,map,{type:'move',unit:hero.id,tile:to});
   if(!r.error&&r.state.explored.length>prepared.explored.length)return {prepared,action:{type:'move',unit:hero.id,tile:to}};
  }
 }
 if(kind==='heights'||kind==='roam'){
  const at=s.expeditions[0].tile;
  const eligible=kind==='heights'?t=>ERRANDS.heights.spot({adjacent:geo.adjacent},s,map,t.i):t=>geo.distance(t.i,at)>=errand(s).need;
  for(const to of map.filter(t=>dry(t)&&eligible(t)))for(const from of geo.adjacent(to.i).filter(k=>dry(map[k]))){
   const prepared=edit(s,q=>{atlas(q).tile=from;atlas(q).mp=3;q.explored=[...new Set([...q.explored,from,to.i])].sort((a,b)=>a-b)});
   const action={type:'move',unit:hero.id,tile:to.i},r=G.transition(E,prepared,map,action);
   if(!r.error&&atlas(r.state).tile===to.i&&errand(r.state).done>errand(s).done)return {prepared,action};
  }
 }
 if(kind==='sign'){
  const j=s.rivals.findIndex(r=>!r.treaty&&!r.defeated);assert(j>=0);
  const prepared=edit(s,q=>{q.gold+=20;q.techs=[...new Set([...q.techs,'currency'])];q.rivals[j].war=false;q.explored=[...new Set([...q.explored,q.rivals[j].cities[0].tile])].sort((a,b)=>a-b)});
  return {prepared,action:{type:'trade',rival:j}};
 }
 throw Error('No real action for '+kind);
}
test('only fourteen distinct authored choices in seven classic worlds gain new follow-ups',()=>{
 assert.equal(Object.keys(CLASSIC_ERRANDS).length,7);
 for(const [id,routes] of Object.entries(CLASSIC_ERRANDS)){
  assert(G.DIMENSIONS.slice(0,19).some(w=>w.id===id));assert.equal(routes.length,2);assert.notEqual(routes[0].errand[0],routes[1].errand[0]);
  for(let i=0;i<2;i++){const p=world(id).choices[i];assert.equal(p.errand,undefined);assert(ERRANDS[routes[i].errand[0]]);assert(routes[i].errand[3]<=7);assert.equal(classicErrandPick({},id,i,p),p);assert.notEqual(classicErrandPick({classicErrands:1},id,i,p),p);}
  const third=world(id).choices[2];assert.equal(classicErrandPick({classicErrands:1},id,2,third),third)
 }
 const authored=world('sampo').choices[1];assert(authored.errand);assert.equal(classicErrandPick({classicErrands:1},'sampo',1,authored),authored);
 assert.equal(classicErrandPick({classicErrands:1},'toString',0,authored),authored)
});
for(const [id,routes] of Object.entries(CLASSIC_ERRANDS))for(let choice=0;choice<2;choice++)test(id+' route '+choice+': exact preview, immutable legacy outcome, and one real paid completion',()=>{
 const f=fixture(id),legacy=fixture(id,{enabled:false}),w=world(id),[kind,need,pays,reward]=routes[choice].errand,p=G.expeditionChoice(E,f.s,w,choice,f.site),old=G.expeditionChoice(E,legacy.s,w,choice,legacy.site);
 assert.deepEqual(p.errand,{kind,need,done:0,pays,amount:reward});assert.equal(old.errand,null);
 assert.deepEqual({...p,errand:null},old);
 const preview=expeditionRoute(p,{hp:80,charges:4,max:6,boon:G.expeditionBoonText(p,false,E)});
 const html=expeditionScreenHtml({world:w,hp:80,charges:4,max:6,art:'',routes:[preview],tile:f.site});
 assert(preview.rewards.includes(errandText(p.errand)));assert(html.includes(errandText(p.errand)));
 const before=E.hash(f.s),s=enter(f,choice),oldResult=enter(legacy,choice);
 assert.equal(E.hash(f.s),before);assert.deepEqual(errand(s),p.errand);assert.equal(oldResult.expeditions[0].boon,undefined);
 const equivalent=G.clone(s);delete equivalent.classicErrands;delete equivalent.expeditions[0].boon;assert.deepEqual(equivalent,oldResult);
 // Watch scene and journal use the reducer's recorded receipt, not a new
 // reward computation; the player has not done the follow-up yet.
 const event=collectWatchEvents(f.s,s,f.map).find(e=>e.kind==='dimension');
 assert(event.detail.includes('Quest 0/'+need));
 if(kind==='build')assert(projectErrandLabel(s,'granary').includes(errandReward(p.errand)));
 let next=s,steps=0;
 while(errand(next).turn===undefined){
  const {prepared,action}=actualDeed(next,f.map,kind),baseline=noErrand(prepared),reference=go(baseline,f.map,action),after=go(prepared,f.map,action);
  assert(errand(after).done>errand(next).done,kind);assert(++steps<=need);
  const paid=errand(after).turn!==undefined?reward:0;
  assert.equal(amount(after,pays)-amount(reference,pays),paid,'actual resource difference matches quoted reward');
  next=after;
 }
 assert.equal(errand(next).done,need);assert.equal(errand(next).turn,next.turn);
 const receipt='Errand done · '+w.name+' · '+errandReward(p.errand)+'.';assert.equal(next.log.filter(l=>l.text===receipt).length,1);
 assert(G.expeditionBoonText(next.expeditions[0].boon,true,E).includes('Quest completed on turn '+next.turn));
 const again=go(next,f.map,{type:'turn'});assert.deepEqual(errand(again),errand(next));assert.equal(again.log.filter(l=>l.text===receipt).length,1);
});
test('Marathon uses the existing Sprout reward multiplier, not a second invented payout',async()=>{
 const f=fixture('atlantis',{pace:'marathon'}),w=world('atlantis'),p=G.expeditionChoice(E,f.s,w,0,f.site);
 assert.deepEqual(p.errand,{kind:'build',need:1,done:0,pays:'science',amount:12});
 assert.equal(p.errand.amount,E.runPolicy('errand-pay',[6,G.gamePace(f.s).chapterScale]));
 const mod=E.source.replace('errand-pay : [amount scale | amount * scale]','errand-pay : [amount scale | amount * 5]');assert.notEqual(mod,E.source);
 const custom=await createEngine(mod);assert.equal(G.expeditionChoice(custom,f.s,w,0,f.site).errand.amount,30);
});
test('existing authored and third-route options are unchanged with the new world marker',()=>{
 for(const [id,choice] of [['sampo',1],['atlantis',2],['eloi',2],['laputa',0]]){
  const a=fixture(id),b=fixture(id,{enabled:false});
  assert.deepEqual(G.expeditionChoice(E,a.s,world(id),choice,a.site),G.expeditionChoice(E,b.s,world(id),choice,b.site));
  const x=G.clone(enter(a,choice));delete x.classicErrands;assert.deepEqual(x,enter(b,choice))
 }
});
test('the spare clause remains achievable when a chart is complete or no treaty partners remain',()=>{
 let f=fixture('hollow');f={...f,s:edit(f.s,q=>{q.explored=f.map.map(t=>t.i)})};
 const p=G.expeditionChoice(E,f.s,world('hollow'),0,f.site);assert.equal(p.errand.kind,'roam');
 let s=enter(f,0),step=actualDeed(s,f.map,p.errand.kind);s=go(step.prepared,f.map,step.action);assert.notEqual(errand(s).turn,undefined);
 f=fixture('atlantis');f={...f,s:edit(f.s,q=>{q.rivals.forEach(r=>{r.treaty=true;r.war=false})})};
 const offer=G.expeditionChoice(E,f.s,world('atlantis'),1,f.site);assert.equal(offer.errand.kind,'build');
 s=enter(f,1);step=actualDeed(s,f.map,'build');s=go(step.prepared,f.map,step.action);assert.notEqual(errand(s).turn,undefined);
});
test('the marker persists through serialization/new Watch and explicit new saga jumps; old worlds retain their old receipts',()=>{
 const f=fixture('atlantis'),s=enter(f,0),book=G.commit(G.newArchive(s.seed,true),s,true),restored=G.current(readSave(saveText(book)));
 assert.equal(restored.classicErrands,1);assert.deepEqual(errand(restored),errand(s));
 const old=fixture('eloi',{enabled:false}),oldState=enter(old,0);
 assert.equal(oldState.expeditions[0].boon,undefined);assert.deepEqual(go(oldState,old.map,{type:'turn'}).expeditions,oldState.expeditions);
 assert.equal(watchStart(E,824201,{scenario:{id:'random',classicErrands:1}}).state.classicErrands,1);
 const a=beginSaga(G,G.newArchive(824201,true,{id:'random',pace:'marathon'})).archive,q=G.clone(G.current(a)),tile=G.originTile(q);
 q.landing=false;q.cities=[{id:1234,name:'First',tile,buildings:[]},{id:1235,name:'Second',tile:tile+1,buildings:[]}];q.techs=['writing','pottery','masonry','irrigation'];q.expeditions=[{world:'eloi',choice:2,artifact:'Eloi token',turn:20},{world:'roc',choice:2,artifact:'Guardian clasp',turn:24}];q.gold=8000;q.turn=27;
 const current=G.commit(a,G.freeze(q),true);assert(sagaProgress(G,current).complete);const next=advanceSaga(G,E,current,{classicErrands:1});assert.equal(next.error,'');
 assert.equal(G.current(next.archive).classicErrands,1);assert.equal(G.current(next.archive.saga.worlds.stranded).classicErrands,undefined)
});

test('new original Atlantis painting is shared by the actual gate, story journal and Watch event',()=>{
 const f=fixture('atlantis'),w=world('atlantis'),art=G.dimensionImage(w),next=enter(f,0);
 assert.deepEqual(art,{file:'world-atlantis-v161.webp',index:0,cols:1,rows:1});
 const bytes=readFileSync(new URL('art/'+art.file,import.meta.url));assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
 const event=collectWatchEvents(f.s,next,f.map).find(q=>q.kind==='dimension');assert(event);assert.deepEqual(sceneRecipe(event,next).art,art);
 assert.equal(snapshotThoughts(next,G).find(q=>q.key==='world:atlantis').art,art.file);
});

test('Atlas writes one original journal reflection only when a classic lesson is actually completed',()=>{
 const f=fixture('atlantis'),before=enter(f,0);assert(!snapshotThoughts(before,G).some(q=>q.key==='errand:atlantis'));
 const deed=actualDeed(before,f.map,'build'),done=go(deed.prepared,f.map,deed.action),note=snapshotThoughts(done,G).find(q=>q.key==='errand:atlantis');
 assert.equal(note.turn,errand(done).turn);assert.match(note.text,/drawing has become a building/);assert.equal(note.art,'world-atlantis-v161.webp');
 const base=G.newArchive(f.s.seed,true),a=G.commit(base,before,true),b=G.commit(a,done,true),c=G.commit(b,go(done,f.map,{type:'turn'}),true);
 assert.equal(journalThoughts(c,G).filter(q=>q.key==='errand:atlantis').length,1);assert(!journalThoughts(G.fork(c,0,0),G).some(q=>q.key==='errand:atlantis'));
 const old=edit(done,q=>delete q.classicErrands);assert(!snapshotThoughts(old,G).some(q=>q.key==='errand:atlantis'));
});
