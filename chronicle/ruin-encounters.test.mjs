import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {gearStats,packItems,packLoot,packTravelPlan,stashItems,slotsUsed,ruinLoot,encounterLoot,fieldLoot,duplicateQuote} from './atlas-pack.js';
import {ruinLootHtml,encounterArtHtml,findLootControls} from './atlas-pack-view.js';
import {readSave,saveText} from './world-saves.js';
import {beginSaga,advanceSaga,sagaProgress,openSagaChapter} from './saga-engine.js';
import {watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js';
import {policyTurn} from './simulation.js';
import {nearbyRuinAction} from './atlas-journey.js';
import {turnChanges} from './headline.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const hero=s=>s.units.find(u=>u.type==='traveler');
const step=(s,map,a)=>G.transition(E,G.freeze(s),map,a);
const go=(s,map,a)=>{const r=step(s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state};
const receipt=(s,key)=>G.allFinds(s).find(q=>q.key===key);
function fixture(kind){
 const a=G.newLanding(824201,{id:'gateway',victory:'sandbox',pace:'standard',rivals:1}),map=G.campaignMap(a);
 const s=G.clone(go(a,map,{type:'settle',unit:a.units.find(u=>u.type==='settler').id})),tile=map.find(t=>t.site).i;
 s.fieldFinds=[{key:'ruin:'+tile,kind,tile,turn:s.turn}];s.sites=[tile];
 s.explored=[...new Set([...s.explored,tile])].sort((a,b)=>a-b);Object.assign(hero(s),{tile,mp:3,hp:100});s.gold=100;s.traveler.charge=6;s.arrivalQuestRewarded=true;
 return {s,map,q:s.fieldFinds[0]}
}
const defs=Object.entries(G.RUIN_ENCOUNTERS);
for(const [kind,d] of defs)test(kind+' encounter: exact preview, cost, timer, actual gear, distinct effect and one claim only',()=>{
 const {s,map,q}=fixture(kind),before=JSON.stringify(s),info=G.ruinAdventure(s,q),option=info.encounter;
 assert(option.canStart);assert.equal(option.id,d.id);assert.equal(option.item.id,ruinLoot(s,q).id);assert.equal(option.item.type,d.type);assert.equal(gearStats(option.item).affix,d.affix);assert(['Rare','Legendary'].includes(gearStats(option.item).rarity));
 assert.equal(JSON.stringify(s),before);assert(!packLoot(s).some(x=>x.id===option.item.id));assert.equal(fieldLoot(s,q).type,ruinLoot(s,q).type);
 const preview=ruinLootHtml(info,q.key);assert.match(preview,/class="ruin-encounter-offer"/);assert(preview.includes(d.title));assert(preview.includes(gearStats(option.item).name));assert(preview.includes(option.costText));assert.match(preview,/data-do="ruin-encounter"/);assert.match(encounterArtHtml(d),/role="img"/);assert(encounterArtHtml(d).includes('--ruin-x:'+(d.index%2)*100+'%;--ruin-y:'+Math.floor(d.index/2)*100+'%'));
 const started=go(s,map,{type:'ruin-encounter',key:q.key}),p=receipt(started,q.key);
 assert.deepEqual(p.encounter,{route:d.id,started:s.turn,ready:s.turn+d.turns});assert.equal(hero(started).mp,0);assert.equal(hero(started).hp,hero(s).hp-(d.cost.hp||0));assert.equal(started.gold,s.gold-(d.cost.gold||0));assert.equal(started.traveler.charge,s.traveler.charge-(d.cost.charge||0));assert.equal(started.traveler.used,s.traveler.used+(d.cost.charge||0));
 assert.equal(started.science,s.science);assert.equal(started.cities[0].food,s.cities[0].food);
 assert.equal(JSON.stringify(s),before);assert.deepEqual(G.ruinAdventure(started,p).item,option.item);assert(G.ruinAdventure(started,p).waiting);assert.match(nearbyRuinAction(started).label,new RegExp(d.turns+' '+(d.turns===1?'turn':'turns')+' left'));
 let n=G.current(readSave(saveText(G.commit(G.newArchive(s.seed,true),started))));assert.deepEqual(receipt(n,q.key).encounter,p.encounter);assert.deepEqual(G.ruinAdventure(n,receipt(n,q.key)).item,option.item);
 for(let t=1;t<=d.turns;t++){
  assert(step(n,map,{type:'ruin-encounter',key:q.key}).error);assert(step(n,map,{type:'ruin-search',key:q.key}).error);assert.match(step(n,map,{type:'opening-find',key:q.key,choice:0}).error,/ready in/);assert(!packLoot(n).some(x=>x.id===option.item.id));
  const prev=n;n=go(n,map,{type:'turn'});assert.equal(!!G.ruinAdventure(n,receipt(n,q.key)).waiting,t<d.turns);
  assert.equal(turnChanges(prev,n).includes('1 cache ready'),t===d.turns);
 }
 assert.equal(nearbyRuinAction(n).label,'Cache ready');assert.deepEqual(fieldLoot(n,receipt(n,q.key)),option.item);assert.match(findLootControls(n,receipt(n,q.key),{ruin:true}),/Pack now/);
 const recover=G.OPENING_FINDS[kind].choices[0],beforeFood=n.cities[0].food,oldScience=n.science,oldExplored=n.explored.length;
 const won=go(n,map,{type:'opening-find',key:q.key,choice:0,loot:'pack'});
 assert.equal(won.science,oldScience+(recover.science||0)+(d.bonus.science||0));assert.equal(won.cities[0].food,beforeFood+(recover.food||0)+(d.bonus.food||0));
 if(d.bonus.radius){const g=G.geometryOf(n);assert(g.around(q.tile,d.bonus.radius).every(t=>won.explored.includes(t)));assert(won.explored.length>=oldExplored)}
 const packed=packItems(won).find(x=>x.id===option.item.id);assert(packed);assert.equal(packed.charges,option.item.charges);assert.equal(gearStats(packed).size,gearStats(option.item).size);assert.equal(gearStats(packed).power,gearStats(option.item).power);assert.equal(packLoot(won).some(x=>x.id===option.item.id),false);
 assert.equal(duplicateQuote(n,option.item),null);assert(step(won,map,{type:'opening-find',key:q.key,choice:0}).error);assert(step(won,map,{type:'gear-take',key:option.item.id}).error);assert.equal(nearbyRuinAction(won),null);
 const event=collectWatchEvents(n,won,map).find(x=>x.kind==='opening-find'&&x.encounter===kind);assert(event);
 assert.deepEqual(sceneRecipe(event,won).art,{file:'ruin-encounters-v114.webp',cols:2,rows:2,index:d.index});
});

test('declining, choosing deeper search, or insufficient costs cannot accidentally commit an alternate route',()=>{
 for(const [kind,d] of defs){
  const {s,map,q}=fixture(kind);
  const normal=go(s,map,{type:'opening-find',key:q.key,choice:0});assert.deepEqual(packLoot(normal).find(x=>x.id===ruinLoot(s,q).id),ruinLoot(s,q));assert.equal(receipt(normal,q.key).encounter,undefined);
  const poor=G.clone(s),h=hero(poor);poor.gold=0;poor.traveler.charge=0;h.hp=18;
  assert(!G.ruinAdventure(poor,q).encounter.canStart);const denied=step(poor,map,{type:'ruin-encounter',key:q.key});assert(denied.error);assert.equal(denied.state,poor);
  assert(step({...s,explored:s.explored.filter(t=>t!==q.tile)},map,{type:'ruin-encounter',key:q.key}).error);
  assert(step({...s,sites:[]},map,{type:'ruin-encounter',key:q.key}).error);
  if(G.ruinAdventure(s,q).canSearch){const deep=go(s,map,{type:'ruin-search',key:q.key});assert(!G.ruinAdventure(deep,receipt(deep,q.key)).encounter.canStart);assert(step(deep,map,{type:'ruin-encounter',key:q.key}).error)}
 }
});

test('observatory’s true map revelation and full bag fallback survive an actual saga jump, unclaimed loot stays behind',()=>{
 const {s,map,q}=fixture('observatory'),begin=go(s,map,{type:'ruin-encounter',key:q.key}),id=encounterLoot(s,q).id;
 assert(!packTravelPlan(begin).stash.some(x=>x.id===id));let ready=go(go(begin,map,{type:'turn'}),map,{type:'turn'});
 ready=G.clone(ready);ready.backpack={version:1,items:[{id:'full-1',type:'ward',charges:1},{id:'full-2',type:'ward',charges:1}],stash:[],claimed:[],gems:0,autoSellDuplicates:true};
 const seen=new Set(G.geometryOf(ready).around(q.tile,2).filter(t=>t!==q.tile));ready.explored=ready.explored.filter(t=>!seen.has(t));
 assert.equal(slotsUsed(packItems(ready)),6);assert.match(findLootControls(ready,receipt(ready,q.key),{ruin:true}),/Pack full/);
 const won=go(ready,map,{type:'opening-find',key:q.key,choice:0,loot:'pack'});assert(won.explored.length>ready.explored.length);assert(packLoot(won).some(x=>x.id===id));assert.equal(packItems(won).some(x=>x.id===id),false);
 function solve(state){
  const a=beginSaga(G,G.newArchive(s.seed,true),{parallel:true,duration:'short'}).archive,b=G.clone(state),tile=G.originTile(b);
  b.landing=false;b.sagaChapter='stranded';b.sagaDiscoveryGoal=1;b.campaign={...b.campaign,freeplay:true};b.turn+=30;
  b.cities=[{...b.cities[0],id:123,name:'Home',tile},{...b.cities[0],id:124,name:'Harbor',tile:tile+1}];b.techs=G.TECHS.map(t=>t.id);b.expeditions=[{world:'eloi',choice:0,artifact:'Eloi find',turn:20},{world:'roc',choice:0,artifact:'Roc find',turn:24}];
  const book=G.commit(a,G.freeze(b),true);assert(sagaProgress(G,book).complete);return book;
 }
 const old=solve(won),plan=packTravelPlan(G.current(old));assert(plan.stash.some(x=>x.id===id));const out=advanceSaga(G,E,old,{jump:'steady'});assert.equal(out.error,'');assert(stashItems(G.current(out.archive)).some(x=>x.id===id));
 const save=readSave(saveText(out.archive));assert.equal(stashItems(G.current(save)).filter(x=>x.id===id).length,1);
 const returnOld=openSagaChapter(G,save,'stranded');assert.equal(returnOld.error,'');const twice=advanceSaga(G,E,returnOld.archive,{jump:'steady'});assert.equal(twice.error,'');assert.equal(stashItems(G.current(twice.archive)).filter(x=>x.id===id).length,1);
 const unfinished=solve(begin),left=advanceSaga(G,E,unfinished,{jump:'steady'});assert.equal(left.error,'');assert(!packItems(G.current(left.archive)).some(x=>x.id===id));assert(!stashItems(G.current(left.archive)).some(x=>x.id===id));
});

test('Watch and accelerated CPU share explicitly opted-in encounters and preserve default replay policy',()=>{
 const {s,map,q}=fixture('workshop');
 assert.notEqual(G.findOrder(E,s,'industry',G.PROJECTS)?.type,'ruin-encounter');
 assert.deepEqual(G.findOrder(E,s,'industry',G.PROJECTS,{encounters:true}),{type:'ruin-encounter',key:q.key});
 const watch=watchStep(E,s,map,'industry',{encounters:true}).state,cpu=policyTurn(E,s,map,null,'industry',{encounters:true});
 assert.deepEqual(receipt(watch,q.key).encounter,receipt(cpu,q.key).encounter);assert.equal(receipt(watch,q.key).encounter.route,'workshop-v1');
 const next=watchStep(E,watch,map,'industry',{encounters:true}).state,sim=policyTurn(E,cpu,map,null,'industry',{encounters:true});
 assert(receipt(next,q.key).resolved!==undefined);assert(receipt(sim,q.key).resolved!==undefined);const id=encounterLoot(s,q).id;
 assert.deepEqual(packLoot(next).find(x=>x.id===id),packLoot(sim).find(x=>x.id===id));
});
