import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {gearStats,packItems,packLoot,packTravelPlan,stashItems,slotsUsed,ruinLoot} from './atlas-pack.js';
import {ruinLootHtml} from './atlas-pack-view.js';
import {watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js';
import {policyTurn} from './simulation.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const step=(s,map,a)=>G.transition(E,G.freeze(s),map,a);
const go=(s,map,a)=>{const r=step(s,map,a);assert.equal(r.error,'');return r.state};
const hero=s=>s.units.find(u=>u.type==='traveler');
function fixture(){
 const a=G.newLanding(824201,{id:'gateway',victory:'sandbox',pace:'standard'}),map=G.campaignMap(a);
 let s=G.clone(go(a,map,{type:'settle',unit:a.units.find(u=>u.type==='settler').id}));s.fieldFinds=[];s.sites=[];
 // Choose a genuine site with a useful deeper cache. The existing receipt
 // is what a move into this discovered ruin would have recorded.
 for(const tile of map.filter(t=>t.site).map(t=>t.i)){
  const q={key:'ruin:'+tile,kind:'workshop',tile,turn:s.turn};
  s.fieldFinds=[q];s.sites=[tile];hero(s).tile=tile;hero(s).mp=3;s.explored=[...new Set([...s.explored,tile])].sort((a,b)=>a-b);
  if(G.ruinAdventure(s,q)?.canSearch)return {s,map,q};
 }
 throw Error('Fixture needs a useful reachable ruin');
}
test('actual movement into a previously unknown ruin opens the same seeded cache',()=>{
 const {s,map,q}=fixture();s.fieldFinds=[];s.sites=[];const g=G.geometryOf(s);
 hero(s).tile=g.adjacent(q.tile).find(k=>!['water','mountain'].includes(map[k].terrain));hero(s).mp=3;
 const found=go(s,map,{type:'move',unit:hero(s).id,tile:q.tile});assert(found.sites.includes(q.tile));
 const notice=G.pendingFinds(found).find(x=>x.key===q.key);assert(notice);
 const result=G.ruinAdventure(found,notice);assert(result?.item);assert.deepEqual(result.item,ruinLoot(found,notice));
 assert(!packLoot(found).some(x=>x.id===result.item.id));
});
test('a revealed ruin exposes its exact cache without claiming or rerolling; old resolved receipts retain their roll',()=>{
 const {s,map,q}=fixture(),before=JSON.stringify(s),display=G.ruinAdventure(s,q);
 assert.equal(display.item.type,'forge');assert.deepEqual(display.item,ruinLoot(s,q));assert(!packLoot(s).some(x=>x.id===display.item.id));assert.equal(JSON.stringify(s),before);
 assert.match(ruinLootHtml(display,q.key),/Artificer’s tools/);assert.match(ruinLootHtml(display,q.key),/Search deeper.*1 turn/s);
 const saved=G.commit(G.newArchive(s.seed,true),s);const reloaded=G.current(readSave(saveText(saved)));
 assert.deepEqual(G.ruinAdventure(reloaded,q).item,display.item);
 const ready=go(s,map,{type:'opening-find',key:q.key,choice:0});assert.deepEqual(packLoot(ready).find(x=>x.id===display.item.id),display.item);
 assert.match(step(ready,map,{type:'opening-find',key:q.key,choice:1}).error,/available/);
 const legacy=G.clone(s);legacy.fieldFinds=[{...q,resolved:s.turn,choice:0}];assert.deepEqual(packLoot(legacy).find(x=>x.id===display.item.id),display.item);
});
test('search consumes only Atlas movement; wait exactly one turn, then explicitly claim the upgraded item once',()=>{
 const {s,map,q}=fixture(),base=G.ruinAdventure(s,q),start=go(s,map,{type:'ruin-search',key:q.key});
 assert.equal(hero(start).mp,0);assert.equal(hero(s).mp,3);assert.equal(start.gold,s.gold);assert.equal(start.science,s.science);assert.equal(start.fieldFinds[0].searchTurn,s.turn);
 const book=G.commit(G.newArchive(s.seed,true),start),restored=G.current(readSave(saveText(book)));
 assert.deepEqual(G.ruinAdventure(restored,restored.fieldFinds[0]).item,base.better);assert(step(restored,map,{type:'opening-find',key:q.key,choice:0}).error);
 const pending=G.ruinAdventure(start,start.fieldFinds[0]);assert(pending.waiting);assert.match(ruinLootHtml(pending,q.key),/ready next turn/);assert.doesNotMatch(ruinLootHtml(pending,q.key),/data-do="ruin-search"/);
 assert(step(start,map,{type:'ruin-search',key:q.key}).error);assert(step(start,map,{type:'opening-find',key:q.key,choice:0}).error);assert(!packLoot(start).some(x=>x.id===base.item.id));
 const ready=go(start,map,{type:'turn'}),info=G.ruinAdventure(ready,ready.fieldFinds[0]);assert.equal(ready.turn,start.turn+1);assert(!info.waiting);assert(info.searched);assert.equal(info.item.id,base.item.id);assert.deepEqual(info.item,base.better);
 const won=go(ready,map,{type:'opening-find',key:q.key,choice:0}),item=packLoot(won).find(x=>x.id===base.item.id);assert.deepEqual(item,base.better);assert(item.gemAward);assert(item.affix);assert(['Rare','Legendary'].includes(item.rarity));assert(item.affix!==base.item.affix||item.gemAward!==base.item.gemAward);
 const event=collectWatchEvents(ready,won,map).find(x=>x.kind==='opening-find'&&x.deepCache);assert(event);assert.equal(sceneRecipe(event,won).art.file,'atlas-ruin-cache-v111.webp');
 assert(step(won,map,{type:'opening-find',key:q.key,choice:1}).error);assert.equal(packLoot(won).filter(x=>x.id===item.id).length,1);
 const packed=go(won,map,{type:'gear-take',key:item.id});assert(packItems(packed).some(x=>x.id===item.id));assert(step(packed,map,{type:'gear-take',key:item.id}).error);
 const next=G.clone(packed);hero(next).mp=3;const before=next.cities[0].production,used=go(next,map,{type:'gear-use',key:item.id});
 assert.equal(used.cities[0].production-before,gearStats(item).power);assert.equal(packItems(used).find(x=>x.id===item.id)?.charges||0,item.charges-1);
});
test('a full backpack never loses recovered loot; unclaimed ruins stay behind when you jump',()=>{
 const {s,map,q}=fixture(),info=G.ruinAdventure(s,q),start=go(s,map,{type:'ruin-search',key:q.key});
 assert(!packTravelPlan(start).items.some(x=>x.id===info.item.id));assert(!packTravelPlan(start).stash.some(x=>x.id===info.item.id));
 const ready=go(start,map,{type:'turn'}),claimed=G.clone(go(ready,map,{type:'opening-find',key:q.key,choice:0}));
 claimed.backpack={version:1,items:[{id:'p1',type:'ward',charges:1},{id:'p2',type:'ward',charges:1}],stash:[],claimed:[],gems:0};
 assert.equal(slotsUsed(packItems(claimed)),6);assert.match(step(claimed,map,{type:'gear-take',key:info.item.id}).error,/full/);
 const plan=packTravelPlan(claimed);assert(plan.stash.some(x=>x.id===info.item.id));assert.equal(plan.stash.filter(x=>x.id===info.item.id).length,1);
 assert(!stashItems(claimed).some(x=>x.id===info.item.id));assert.equal(packLoot(claimed).filter(x=>x.id===info.item.id).length,1);
});
test('search requires actual proximity and movement and uses same policy in Watch and accelerated CPU',()=>{
 const {s,map,q}=fixture();const remote=G.clone(s);hero(remote).tile=map.find(t=>G.geometryOf(s).distance(t.i,q.tile)>3).i;assert(!G.ruinAdventure(remote,q).canSearch);assert.match(step(remote,map,{type:'ruin-search',key:q.key}).error,/too far/);assert.match(ruinLootHtml(G.ruinAdventure(remote,q),q.key),/Locate ruin/);
 const noMoves=G.clone(s);hero(noMoves).mp=0;assert.match(step(noMoves,map,{type:'ruin-search',key:q.key}).error,/no movement/);assert.match(ruinLootHtml(G.ruinAdventure(noMoves,q),q.key),/no movement left/);
 assert.deepEqual(G.findOrder(E,s,'industry',G.PROJECTS),{type:'ruin-search',key:q.key});
 const watch=watchStep(E,s,map,'industry').state,cpu=policyTurn(E,s,map,null,'industry');
 assert.equal(watch.fieldFinds.find(x=>x.key===q.key).searchTurn,s.turn);assert.equal(cpu.fieldFinds.find(x=>x.key===q.key).searchTurn,s.turn);
 const next=watchStep(E,watch,map,'industry').state,sim=policyTurn(E,cpu,map,null,'industry');
 assert(next.fieldFinds.find(x=>x.key===q.key).resolved>s.turn);assert(sim.fieldFinds.find(x=>x.key===q.key).resolved>s.turn);
 assert.deepEqual(packLoot(next).find(x=>x.id===ruinLoot(s,q).id),packLoot(sim).find(x=>x.id===ruinLoot(s,q).id));
});

import {nearbyRuinAction,atlasRuinRow} from './atlas-journey.js';
test('Atlas map offers exactly one optional nearby ruin; search and recovery follow the same receipt',()=>{
 const {s,map,q}=fixture();const start=nearbyRuinAction(s);
 assert.equal(start.key,q.key);assert.equal(start.label,'Explore ruin');
 assert.match(atlasRuinRow(start),/data-do="opening-detail" data-key="ruin:/);
 assert.equal((atlasRuinRow(start).match(/<button/g)||[]).length,1);
 const searching=go(s,map,{type:'ruin-search',key:q.key});
 assert.equal(nearbyRuinAction(searching).label,'Searching · next turn');
 const next=go(searching,map,{type:'turn'});
 assert.equal(nearbyRuinAction(next).label,'Cache ready');
 const claim=go(next,map,{type:'opening-find',key:q.key,choice:0});
 assert.equal(nearbyRuinAction(claim),null);
 const far=G.clone(s);hero(far).tile=map.find(t=>G.geometryOf(s).distance(t.i,q.tile)>3).i;
 assert.equal(nearbyRuinAction(far),null);
 const hidden=G.clone(s);hidden.explored=hidden.explored.filter(k=>k!==q.tile);
 assert.equal(nearbyRuinAction(hidden),null);
 const noMoves=G.clone(s);hero(noMoves).mp=0;assert.equal(nearbyRuinAction(noMoves).key,q.key);
 assert.equal(nearbyRuinAction({...s,victory:{}}),null);
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8');
 assert.match(js,/ruin\?atlasRuinRow\(ruin\):hasGateAction\?atlasCompactJourney/);
 assert.match(js,/hasGateAction=gateAction&&!ruin/);
 // Optional map actions never enter the required-order or reminder engine.
 assert.doesNotMatch(readFileSync(new URL('turn-review.js',import.meta.url),'utf8'),/nearbyRuinAction|ruin-search/);
});
test('a legal resource-tile tap in movement mode hands off to the existing map movement path',()=>{
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8');
 const handler=js.slice(js.indexOf('function selectResource('),js.indexOf('function mapResourceIcon('));
 assert.match(handler,/if\(canDirectMove\(moving,getUnit\(\),tile,reachable\(\)\)\)\{selectTile\(tile\);return\}/);
 assert(handler.indexOf('selectTile(tile)')<handler.indexOf('resourceSelection=tile'));
 assert.match(handler,/moving=false;chooseTab\('orders'\)/);
});
