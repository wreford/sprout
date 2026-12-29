import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {GEAR,PACK_CAPACITY,packItems,packLoot,stashItems,packTravelPlan,slotsUsed} from './atlas-pack.js';
import {backpackHtml,packTravelHtml,pulseTargetHtml} from './atlas-pack-view.js';
import {beginSaga,advanceSaga,sagaProgress,openSagaChapter,restartParallelSaga} from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const make=()=>G.newArchive(824201,true,{id:'gateway',victory:'sandbox'});
const hero=s=>s.units.find(u=>u.type==='traveler');
const step=(s,order,map=G.campaignMap(s))=>G.transition(E,G.freeze(s),map,order);
const go=(s,order,map)=>{const r=step(s,order,map);assert.equal(r.error,'');return r.state};
function settled(){const a=make(),s=G.current(a);return G.clone(go(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}))}
test('landing has six real weighted spaces with two starter items but no migration mutation',()=>{
 const s=G.current(make()),snapshot=JSON.stringify(s);assert.equal(PACK_CAPACITY,6);assert.equal(slotsUsed(packItems(s)),3);
 assert.deepEqual(packItems(s).map(x=>[x.type,x.charges]),[['pulse',2],['salve',2]]);
 assert.equal(JSON.stringify(s),snapshot);assert.match(backpackHtml(G,s),/3\/6/);
 assert.match(packTravelHtml(s),/name="gear".+checked/);
});
test('actual expedition earns gear; capacity and claim receipt prevent duplicates',()=>{
 let s=settled(),map=G.campaignMap(s),tile=s.gateSites[0];
 Object.assign(hero(s),{tile,mp:3,hp:100});s.attunedGates=[tile];s.gatewayLinks={[tile]:'eloi'};s.explored=G.geometryOf(s).around(tile,3);s.traveler.charge=6;
 s=go(s,{type:'expedition',tile,choice:0},map);
 const first=packLoot(s)[0];assert(first);assert.match(first.id,/world:eloi/);
 // Existing completed field finds give real optional loot. Ensure one
 // resolution has no new ownership until player claims it.
 const withFind=G.clone(s);withFind.fieldFinds.push({key:'ruin:123',kind:'workshop',tile:123,turn:1,resolved:2,choice:0});
 let n=go(withFind,{type:'gear-take',key:first.id},map);assert(packItems(n).some(x=>x.id===first.id));assert(!packLoot(n).some(x=>x.id===first.id));assert(step(n,{type:'gear-take',key:first.id},map).error);
 const forge=packLoot(n).find(x=>x.type==='forge');
 const trial=step(n,{type:'gear-take',key:forge.id},map);
 if(slotsUsed(packItems(n))+2>6)assert.match(trial.error,/full/);
 else{assert.equal(trial.error,'');n=trial.state;assert(slotsUsed(packItems(n))<=6)}
 // Stored item never becomes loot again, and survives the next jump.
 const moved=go(n,{type:'gear-discard',key:first.id},map);assert(stashItems(moved).some(x=>x.id===first.id));assert(!packItems(moved).some(x=>x.id===first.id));assert(!packLoot(moved).some(x=>x.id===first.id));
 assert.equal(packItems(n).some(x=>x.id===first.id),true);
});
test('healing and pulse effect consume charges only on valid use; no hidden restocks',()=>{
 let s=settled();hero(s).hp=55;hero(s).mp=3;const salve=packItems(s).find(x=>x.type==='salve'),pulse=packItems(s).find(x=>x.type==='pulse');
 const n=go(s,{type:'gear-use',key:salve.id});assert.equal(hero(n).hp,95);assert.equal(hero(n).mp,2);assert.equal(packItems(n).find(x=>x.id===salve.id).charges,1);
 const full=go(n,{type:'gear-use',key:salve.id});assert.equal(hero(full).hp,100);assert(!packItems(full).some(x=>x.id===salve.id));assert(step(full,{type:'gear-use',key:salve.id}).error);
 const a=G.clone(full);hero(a).mp=3;const r=a.rivals[0],target={id:a.nextId++,type:'warrior',tile:hero(a).tile,mp:2,hp:70};r.units.push(target);r.war=false;
 assert(step(a,{type:'gear-use',key:pulse.id,rival:0,target:target.id}).error);
 const b=G.clone(a);b.rivals[0].war=true;assert.match(pulseTargetHtml(G,b,pulse.id),/70 → 10 HP/);
 const out=step(b,{type:'gear-use',key:pulse.id,rival:0,target:target.id});assert.equal(out.error,'');assert.equal(out.battle.damage,60);assert.equal(out.state.rivals[0].units.find(x=>x.id===target.id).hp,10);assert.equal(hero(out.state).mp,0);assert.equal(packItems(out.state).find(x=>x.id===pulse.id).charges,1);assert.equal(hero(b).mp,3);assert.equal(packItems(b).find(x=>x.id===pulse.id).charges,2);
});
function solve(a){const s=G.clone(G.current(a)),tile=G.originTile(s);s.landing=false;s.cities=[{id:123,name:'One',tile,buildings:[]},{id:124,name:'Two',tile:tile+1,buildings:[]}];s.techs=G.TECHS.map(t=>t.id);s.expeditions=[{world:'eloi',choice:0,artifact:'Eloi find',turn:20},{world:'roc',choice:0,artifact:'Roc find',turn:24}];s.turn=27;return G.commit(a,G.freeze(s),true)}
test('selected backpack, sanctuary and depleted gear cross authored/procedural route exactly; save, rewind and reopen do not refill',()=>{
 let a=beginSaga(G,make(),{parallel:true,duration:'short'}).archive;
 let s=settled();hero(s).hp=50;s=go(s,{type:'gear-use',key:packItems(s).find(x=>x.type==='salve').id});a=G.commit(a,G.freeze({...s,sagaChapter:'stranded',campaign:{...s.campaign,freeplay:true},sagaDiscoveryGoal:1}));
 a=solve(a);assert(sagaProgress(G,a).complete);
 s=G.current(a);const salve=packItems(s).find(x=>x.type==='salve'),pulse=packItems(s).find(x=>x.type==='pulse'),loot=packLoot(s)[0],selected=[salve.id,loot.id];
 const asked=packTravelPlan(s,selected);assert.equal(asked.error,'');assert.equal(asked.items.length,2);
 assert(packTravelPlan(s,['nonexistent']).error);
 const out=advanceSaga(G,E,a,{gear:selected,jump:'steady'});assert.equal(out.error,'');const n=G.current(out.archive);
 assert.deepEqual(packItems(n),asked.items);assert.equal(packItems(n).find(x=>x.type==='salve').charges,1);
 assert(stashItems(n).some(x=>x.id===pulse.id));assert.equal(packItems(n).some(x=>x.id===pulse.id),false);assert.deepEqual(stashItems(n),asked.stash);
 const saved=readSave(saveText(out.archive,10000));assert.deepEqual(G.current(saved).backpack,n.backpack);
 const prev=openSagaChapter(G,saved,'stranded');const repeat=advanceSaga(G,E,prev.archive,{gear:[pulse.id]});assert.equal(repeat.error,'');assert.deepEqual(G.current(repeat.archive).backpack,n.backpack);
 const fork=G.fork(a,0,0);assert.notDeepEqual(G.current(fork).backpack,n.backpack);
});
test('an emergency jump and explicit new run preserve packed gear and sanctuary, not a fresh starter pack',()=>{
 let a=beginSaga(G,make(),{parallel:true,duration:'short'}).archive,s=G.clone(G.current(a));
 hero(s).hp=30;const salve=packItems(s).find(x=>x.type==='salve');
 s=G.clone(go(s,{type:'gear-use',key:salve.id}));s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · lost';
 a=G.commit(a,G.freeze(s));const out=advanceSaga(G,E,a,{evacuate:true,gear:[salve.id]});assert.equal(out.error,'');
 const n=G.current(out.archive);assert.equal(packItems(n).find(x=>x.id===salve.id).charges,1);assert.equal(packItems(n).length,1);assert.equal(stashItems(n).length,1);
 const fresh=make(),re=restartParallelSaga(G,out.archive,fresh,{duration:'short'});assert.equal(re.error,'');assert.deepEqual(packItems(G.current(re.archive)),packItems(n));assert.deepEqual(stashItems(G.current(re.archive)),stashItems(n));
});
test('a new run from an archived chapter uses the latest physical pack, not historical charges',()=>{
 let a=solve(beginSaga(G,make(),{parallel:true,duration:'short'}).archive);
 const s=G.current(a),salve=packItems(s).find(x=>x.type==='salve');
 const first=advanceSaga(G,E,a,{gear:[salve.id]});assert.equal(first.error,'');
 let now=G.clone(G.current(first.archive));hero(now).hp=35;now=go(now,{type:'gear-use',key:salve.id});
 const current=G.commit(first.archive,now),old=openSagaChapter(G,current,'stranded');
 assert.equal(old.error,'');assert.equal(packItems(G.current(old.archive)).find(x=>x.type==='salve').charges,2);
 const restarted=restartParallelSaga(G,old.archive,make(),{duration:'short'});assert.equal(restarted.error,'');
 assert.equal(packItems(G.current(restarted.archive)).find(x=>x.type==='salve').charges,1);
 assert.deepEqual(stashItems(G.current(restarted.archive)),stashItems(now));
});
test('gate rejects overfilled or forged choices; sanctuary gear can be selected instead',()=>{
 let s=settled();s.expeditions=G.DIMENSIONS.slice(0,6).map(d=>({world:d.id,choice:0,artifact:d.choices[0].artifact,turn:20}));
 const all=[...packItems(s),...packLoot(s)].map(x=>x.id);assert(packTravelPlan(s,all).error);
 const pulse=packItems(s).find(x=>x.type==='pulse');s=go(s,{type:'gear-discard',key:pulse.id});
 assert(stashItems(s).some(x=>x.id===pulse.id));const plan=packTravelPlan(s,[pulse.id]);assert.equal(plan.error,'');assert.equal(plan.items[0].id,pulse.id);assert(!plan.stash.some(x=>x.id===pulse.id));
});
