// Gear on a new journey, for sagas that began before the backpack existed.
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {packItems,packLoot,stashItems,chronoGems,sanctuaryOf,packTravelPlan} from './atlas-pack.js';
import {journeyPack} from './pack-carry.js';
import {beginSaga,advanceSaga,openSagaChapter,restartParallelSaga,unifyRogueCampaign} from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';
import {makeCampaignBackup,prepareCampaignBackup} from './campaign-backup.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const book=seed=>G.newArchive(seed,true,{id:'random',victory:'sandbox'});
const go=(a,...orders)=>{for(const o of orders){const s=G.current(a),r=G.transition(E,s,G.campaignMap(s),typeof o==='function'?o(s):o);assert.equal(r.error,'');a=G.commit(a,r.state)}return a};
const jump=(a,choice)=>{const r=advanceSaga(G,E,a,choice);assert.equal(r.error,'');return r.archive};
const open=(a,id)=>{const r=openSagaChapter(G,a,id);assert.equal(r.error,'');return r.archive};
const again=a=>{const r=restartParallelSaga(G,a,book(77),{duration:'short'});assert.equal(r.error,'');return G.current(r.archive)};
const owned=s=>[...packItems(s),...stashItems(s)];
// Won with three gates explored, so there is gear to be had in this world.
function won(a){
 const s=G.clone(G.current(a)),tile=G.originTile(s);s.landing=false;
 s.cities=['One','Two','Three','Four'].map((name,i)=>({id:9001+i,name,tile:tile+i,buildings:i?[]:['archive','celestial'],pop:1,food:0,production:0,project:'scout'}));
 s.nextId=9100;s.techs=G.TECHS.map(t=>t.id);s.expeditions=G.DIMENSIONS.slice(0,3).map((d,j)=>({world:d.id,choice:0,artifact:d.choices[0].artifact,turn:20+j}));
 for(const r of s.rivals){r.treaty=true;r.war=false}
 s.domesticTrade={from:'One',to:'Two'};s.maritimeTrade={from:'One',to:'Two'};s.turn=60;return G.commit(a,G.freeze(s),true)
}
// Up to 1.05 no snapshot of any world held a backpack.
const before106=a=>{const old=b=>({...b,branches:b.branches.map(v=>({...v,history:v.history.map(s=>{const n=G.clone(s);delete n.backpack;return G.freeze(n)})}))});
 return {...old(a),saga:{...a.saga,worlds:Object.fromEntries(Object.entries(a.saga.worlds).map(([id,b])=>[id,old(b)]))}}};
const oldSaga=()=>unifyRogueCampaign(G,readSave(saveText(before106(jump(won(beginSaga(G,book(41),{parallel:true,duration:'short'}).archive))))));
const take=s=>({type:'gear-take',key:packLoot(s)[0].id}),store=s=>({type:'gear-discard',key:packItems(s)[0].id});
test('gear, gems and facilities gathered in an older world come along when its later world was never handed a pack',()=>{
 let a=oldSaga();assert(!G.current(a).backpack);a=go(open(a,'stranded'),take,store,take);
 assert(chronoGems(G.current(a))>0);
 const left=G.current(a),plan=packTravelPlan(left);
 for(const from of [a,open(a,'first-gate'),readSave(saveText(a)),prepareCampaignBackup(makeCampaignBackup(a)).archive]){
  const n=again(from);assert.deepEqual(packItems(n),plan.items);assert.deepEqual(stashItems(n),plan.stash);assert.equal(chronoGems(n),plan.gems);assert(!packLoot(n).length)
 }
});
test('what both worlds hold is kept once each, with one starter kit, and used charges stay used',()=>{
 let a=won(oldSaga());a=go(a,take);const paid=G.clone(G.current(a));paid.backpack={...paid.backpack,gems:4};a=go(G.commit(a,G.freeze(paid)),{type:'sanctuary-build',key:'supply'});
 const later=G.current(a);a=go(open(a,'stranded'),take);
 const hurt=G.clone(G.current(a)),hero=hurt.units.find(u=>u.type==='traveler');hero.hp=30;hero.mp=3;
 const found=packItems(hurt).find(x=>x.id.startsWith('loot:'));a=go(G.commit(a,G.freeze(hurt)),{type:'gear-use',key:found.type==='forge'?found.id:packItems(hurt).find(x=>x.type==='salve').id});
 const older=G.current(a),n=again(a),all=owned(n),ids=all.map(x=>x.id);
 assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual(packItems(n),packItems(later));assert.deepEqual(sanctuaryOf(n).facilities,sanctuaryOf(later).facilities);
 for(const s of [later,older])for(const x of owned(s))if(!x.id.startsWith('starter:'))assert.deepEqual(all.find(y=>y.id===x.id),x);
 assert.equal(all.filter(x=>x.id.startsWith('starter:')).length,2);
 assert.equal(chronoGems(n),packTravelPlan(later).gems+packTravelPlan(older).gems);
 // The next journey starts from this one alone.
 const once=restartParallelSaga(G,a,book(77),{duration:'short'}).archive,twice=G.current(restartParallelSaga(G,once,book(78),{duration:'short'}).archive);
 assert.deepEqual(owned(twice),all);assert.equal(chronoGems(twice),chronoGems(n));
});
test('once a crossing has handed the pack on, an older world or fork adds nothing',()=>{
 let a=jump(won(beginSaga(G,book(41),{parallel:true,duration:'short'}).archive));const now=G.current(a);
 a=go(open(a,'stranded'),take,store);a=G.fork(a,0,0);
 const n=again(a),plan=packTravelPlan(now);
 assert.deepEqual(journeyPack(G,a),plan);assert.deepEqual(packItems(n),plan.items);assert.deepEqual(stashItems(n),plan.stash);assert.equal(chronoGems(n),plan.gems);
});
test('older worlds nobody gathered gear in stay as they were',()=>{
 const a=oldSaga(),n=again(a),later=G.current(a);
 assert.deepEqual(journeyPack(G,a),packTravelPlan(later));assert.deepEqual(owned(n),packItems(later));assert.equal(chronoGems(n),0);
});
