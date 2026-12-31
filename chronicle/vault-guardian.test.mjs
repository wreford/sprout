import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {vaultGuardianReceipt,vaultGuardianNews} from './vault-guardian.js';
import {ruinExpeditionReceipt} from './ruin-encounters.js';
import {ruinLootHtml} from './atlas-pack-view.js';
import {parallelForChapter,parallelMarks} from './parallel-histories.js';
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
import {saveText,readSave} from './world-saves.js';
import {ledgerOf,lifetimeMarks} from './legacy-profile.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const opts={id:'random',region:'nile',size:'compact',rivals:1,pace:'marathon',gearTreeMode:1,frontierEncounters:1,vaultGuardians:1,frontierPressure:1,tacticalRules:2,foundingCouncil:1,firstRuin:1,openingPace:1,openingAdventure:1,riverNetworks:1,spacedGates:1,frontierStories:1,frontierGuide:1};
const step=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'');return out};
const hero=s=>s.units.find(u=>u.type==='traveler');
const mark='project:ruin-expedition';
function fixture(seed=824201,marked=true){
 const options={...opts,vaultGuardians:marked?1:0,parallel:parallelForChapter(seed,'stranded',4)};
 let s=G.newLanding(seed,options),map=G.campaignMap(s);const bare=G.newArchive(seed,true,options);
 s=step(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state;
 const g=G.geometryOf(s),home=s.cities[0].tile,goal=G.knownGates(s,map).map(g=>g.tile).sort((a,b)=>g.distance(home,a)-g.distance(home,b))[0];
 while(!s.sites.includes(goal)&&s.turn<=3){const u=hero(s),p=G.travelPlan(E,s,map,u.tile,{to:goal,knownOnly:true}),path=p.route(goal)||[],last=path.filter(k=>k!==u.tile&&p.dist.get(k)<=u.mp).at(-1);s=step(s,map,last===undefined?{type:'turn'}:{type:'move',unit:u.id,tile:last,knownOnly:true}).state}
 const q=G.pendingFinds(s).find(q=>q.kind==='workshop');assert(q&&q.tile===goal);
 s=step(s,map,{type:'turn'}).state;
 return {s,map,q,options,bare};
}
const challenge=(s,map,q)=>{const quote=G.vaultGuardianOffer(s,map,q.key);assert(quote?.ready);return step(s,map,{type:'vault-guardian',key:q.key,quote:quote.quote}).state};
const strike=(s,map,u=hero(s))=>step(s,map,{type:'attack',unit:u.id,target:s.vaultGuardian.target,rival:-1,kind:'hostile'});
test('first actual workshop offers an optional real guardian, no quest spawn unless explicitly chosen, no debit except one move',()=>{
 const {s,map,q}=fixture(),quote=G.vaultGuardianOffer(s,map,q.key);assert(quote?.ready);assert.equal(quote.hp,40);
 const g=G.geometryOf(s);assert.equal(g.distance(hero(s).tile,quote.tile),1);assert.equal(G.owners(s)[quote.tile],-1);assert(!map[quote.tile].resource&&!map[quote.tile].site&&!G.riverChannel(map[quote.tile]));assert(G.knownTiles(s).has(quote.tile));
 assert.match(ruinLootHtml(G.ruinAdventure(s,q),q.key,quote),/atlas-boar-vault-v206\.webp/);
 const old=fixture(824201,false);assert.equal(G.vaultGuardianOffer(old.s,old.map,old.q.key),null);
 const ordinary=step(s,map,{type:'opening-find',key:q.key,choice:0,loot:'keep'}).state;assert.equal(ordinary.frontierSites.length,s.frontierSites.length);assert.equal(ordinary.cities[0].production,s.cities[0].production+24);assert(!ruinExpeditionReceipt(ordinary));
 const paid=step(s,map,{type:'ruin-encounter',key:q.key}).state;assert(!G.vaultGuardianOffer(paid,map,q.key));assert.equal(paid.frontierSites.length,s.frontierSites.length);
 assert(G.transition(E,s,map,{type:'vault-guardian',key:q.key,quote:'stale'}).error);
 const started=challenge(s,map,q),target=started.frontierSites.find(t=>t.id===started.vaultGuardian.target);
 assert.equal(started.frontierSites.length,s.frontierSites.length+1);assert.equal(started.gold,s.gold);assert.equal(hero(started).hp,hero(s).hp);assert.equal(hero(started).mp,hero(s).mp-1);assert.equal(hero(started).journey?.on,false);assert.equal(G.frontierType(target).name,'Vault boar');assert(!G.vaultGuardianOffer(started,map,q.key));assert(G.transition(E,started,map,{type:'ruin-encounter',key:q.key}).error);
 assert(G.combatTargets(started,hero(started)).some(t=>t.id===target.id));assert(!G.frontierGuideAvailable(started,target,map));assert(!ruinExpeditionReceipt(started));assert(!parallelMarks(started,'stranded').includes(mark));
 const staticReward=step(started,map,{type:'opening-find',key:q.key,choice:0,loot:'keep'}).state;assert.equal(staticReward.cities[0].production,started.cities[0].production+24);assert.equal(staticReward.vaultGuardian.stage,'active');assert(!ruinExpeditionReceipt(staticReward));
});
test('actual battle costs health; only Atlas finishing the marked wild boar earns and banks one existing ruin mark',()=>{
 const {s,map,q,options}=fixture();let n=challenge(s,map,q),first=strike(n,map);assert(first.battle.damage>0&&first.battle.counter>0);assert(first.state.units.find(u=>u.id===hero(n).id).hp<100);assert.equal(first.state.vaultGuardian.stage,'active');assert(!vaultGuardianReceipt(first.state));
 n=first.state;while(n.vaultGuardian.stage==='active'&&n.turn<=12){n=step(n,map,{type:'turn'}).state;if(n.vaultGuardian.stage==='active'){const u=hero(n);assert(u&&u.mp);n=strike(n,map).state}}
 assert.equal(n.vaultGuardian.stage,'complete');assert(vaultGuardianReceipt(n));assert.equal(ruinExpeditionReceipt(n).key,q.key);assert.equal(parallelMarks(n,'stranded').filter(x=>x===mark).length,1);assert(!n.deferredFrontier?.some(d=>d.encounterId===n.vaultGuardian.target));assert(!n.frontierSites.find(t=>t.id===n.vaultGuardian.target).cleared.guide);
 assert.match(vaultGuardianNews(first.state,n),/bank on departure/);assert(!G.ruinAdventure(n,q).encounter.canStart);
 const reward=step(n,map,{type:'opening-find',key:q.key,choice:0,loot:'keep'}).state;assert.equal(parallelMarks(reward,'stranded').filter(x=>x===mark).length,1);
 let a=beginSaga(G,G.newArchive(s.seed,true,options),{parallel:true,duration:'micro',profile:4}).archive;a=G.commit(a,reward,true);assert.equal(lifetimeMarks(a),0);a=readSave(saveText(a));assert(vaultGuardianReceipt(G.current(a)));
 while(G.current(a).turn<6)a=G.commit(a,step(G.current(a),map,{type:'turn'}).state,true);
 const out=advanceSaga(G,E,a,{evacuate:true,gearTreeMode:1,vaultGuardians:1,frontierEncounters:1,jump:'steady',duration:'micro'});assert.equal(out.error,'');assert.equal(out.archive.saga.completed.stranded.parallelMarks.filter(x=>x===mark).length,1);
 const restored=readSave(saveText(out.archive)),reopened=openSagaChapter(G,restored,'stranded').archive,again=advanceSaga(G,E,reopened,{evacuate:true});assert.equal(again.error,'');assert.deepEqual(ledgerOf(again.archive),ledgerOf(restored));
});
test('other attacker cannot earn the mark; hidden, occupied or altered quote cannot introduce a guardian',()=>{
 const {s,map,q}=fixture(),offer=G.vaultGuardianOffer(s,map,q.key),edited=G.clone(s);
 edited.explored=edited.explored.filter(k=>k!==offer.tile);assert(G.vaultGuardianOffer(G.freeze(edited),map,q.key)?.tile!==offer.tile);
 const occupied=G.clone(s);occupied.units.push({id:999,type:'warrior',hp:100,mp:2,tile:offer.tile});assert(G.vaultGuardianOffer(G.freeze(occupied),map,q.key)?.tile!==offer.tile);
 let n=challenge(s,map,q),target=n.frontierSites.find(t=>t.id===n.vaultGuardian.target),test=G.clone(n);
 test.frontierSites.find(t=>t.id===target.id).hp=1;test.units.push({id:999,type:'warrior',hp:100,mp:2,tile:hero(n).tile});n=strike(G.freeze(test),map,test.units.at(-1)).state;
 assert.equal(n.vaultGuardian.stage,'failed');assert.equal(vaultGuardianReceipt(n),null);assert(!parallelMarks(n,'stranded').includes(mark));
 assert(G.ruinAdventure(n,q).encounter.canStart); // The paid route is still available after a failed hunt.
});
