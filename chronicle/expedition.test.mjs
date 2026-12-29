import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStart,watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src)
const world=id=>G.DIMENSIONS.find(w=>w.id===id)
const go=(engine,s,map,action)=>{const r=G.transition(engine,s,map,action);assert.equal(r.error,'');return r.state}
function fixture(id){
 const s=G.clone(G.newLanding(824201,{id:'gateway',region:'aegean',victory:'sandbox'})),map=G.campaignMap(s),site=s.gateSites[0],hero=s.units.find(u=>u.type==='traveler'),settler=s.units.find(u=>u.type==='settler');
 const settled=G.clone(go(E,s,map,{type:'settle',unit:settler.id})),atlas=settled.units.find(u=>u.id===hero.id);
 atlas.tile=site;atlas.hp=45;atlas.mp=3;settled.traveler.charge=4;settled.attunedGates=[site];settled.gatewayLinks={[site]:id};settled.explored=G.around(site,3).slice();settled.arrivalQuestRewarded=true;
 return {s:settled,map,site,hero:atlas}
}
test('every world has a distinct third optional deep route; one-charge choices keep original effects',()=>{
 const names=new Set(),artifacts=new Set()
 for(const w of G.DIMENSIONS){assert.equal(w.choices.length,3);const {s,site}=fixture(w.id),p=G.expeditionChoice(E,s,w,2,site);assert.equal(p.charge,2);assert(p.affordable);assert(p.family);assert(p.recruit||p.boon);names.add(p.name);artifacts.add(p.artifact);for(let i=0;i<2;i++){const original=G.expeditionChoice(E,s,w,i,site);assert.equal(original.charge,1);assert.equal(original.science,w.choices[i].science);assert.equal(original.hp,w.choices[i].hp)}}
 assert.equal(names.size,G.DIMENSIONS.length);assert.equal(artifacts.size,G.DIMENSIONS.length);
})
test('third route exact previews and actual rewards for food, production, healing, survey and recruits; no double spend or retroactive effect',()=>{
 for(const w of G.DIMENSIONS){
  const {s,map,site,hero}=fixture(w.id),p=G.expeditionChoice(E,s,w,2,site),n=go(E,s,map,{type:'expedition',tile:site,choice:2});
  const updated=n.units.find(u=>u.id===hero.id);assert.equal(updated.hp,hero.hp-p.hp+p.heal);assert.equal(n.traveler.charge,2);assert.equal(n.traveler.used,s.traveler.used+2);assert.equal(n.science,s.science+p.science);assert.equal(n.gold,s.gold+p.gold);
  assert.equal(n.cities[0].production-s.cities[0].production,p.production);assert.equal(n.cities[0].food-s.cities[0].food,p.food);assert.equal(n.explored.length-s.explored.length,p.revealed);
  assert.equal(n.expeditions[0].artifact,p.artifact);assert.equal(n.expeditions[0].choice,2);assert.equal(n.expeditions[0].boon.charge,2);
  if(p.recruit){const u=n.units.find(u=>!s.units.some(q=>q.id===u.id));assert.equal(u.type,p.recruit);assert.equal(u.tile,n.cities[0].tile);assert.equal(u.home,n.cities[0].id);assert.equal(u.mp,0)}else assert.equal(n.units.length,s.units.length);
  const event=collectWatchEvents(s,n,map).find(q=>q.kind==='dimension');assert(event.detail.includes(G.expeditionBoonText(p,true)));if(p.boon)assert(sceneRecipe(event,n).boon>=0);
  const retry=G.clone(n);retry.units.find(u=>u.id===hero.id).mp=3;assert(G.transition(E,retry,map,{type:'expedition',tile:site,choice:0}).error);
  const poor=G.clone(s);poor.traveler.charge=1;assert.match(G.transition(E,poor,map,{type:'expedition',tile:site,choice:2}).error,/2 relic charges/);assert.equal(G.expeditionChoice(E,poor,w,2,site).affordable,false);
 }
})
test('low health prevents risky expedition, healing respects cap, missing city prevents material or recruited return',()=>{
 let {s,map,site,hero}=fixture('eloi');hero.hp=18;assert.match(G.transition(E,s,map,{type:'expedition',tile:site,choice:2}).error,/injured/);
 s.cities=[];hero.hp=100;assert.match(G.transition(E,s,map,{type:'expedition',tile:site,choice:2}).error,/Settle a city/);
 ({s,map,site,hero}=fixture('circe'));hero.hp=96;const p=G.expeditionChoice(E,s,world('circe'),2,site);assert.equal(p.heal,4);assert.equal(go(E,s,map,{type:'expedition',tile:site,choice:2}).units.find(u=>u.id===hero.id).hp,100)
})
test('expedition rewards and gateway victory remain actual editable Sprout contracts with legacy fallback',async()=>{
 const {s,map,site}=fixture('wonderland'),p=G.expeditionChoice(E,s,world('wonderland'),2,site);
 const old=await createEngine(src);old.replaceSource(src.split('-- Beyond the safe paths')[0]);assert.deepEqual(G.expeditionChoice(old,s,world('wonderland'),2,site),p);
 const mod=await createEngine(src);mod.replaceSource(src.replace('and capital) [amount, 0])\n heal','and capital) [amount * 2, 0])\n heal'));
 const q=G.expeditionChoice(mod,s,world('wonderland'),2,site);assert.equal(q.production,48);assert.equal(go(mod,s,map,{type:'expedition',tile:site,choice:2}).cities[0].production-s.cities[0].production,48)
})
test('new gateway campaign has twelve land-reachable sites, two visible close gates, deterministic persisted map and unchanged older saves',()=>{
 for(const region of G.REGIONS.map(r=>r.key))for(const seed of [824201,23151,825190,9542,19592]){
  const s=G.newLanding(seed,{id:'gateway',region}),map=G.campaignMap(s),start=G.originTile(s),reachable=new Set([start]),q=[start];
  for(let i=0;i<q.length;i++)for(const k of G.adjacent(q[i]))if(!reachable.has(k)&&!['water','mountain'].includes(map[k].terrain)){reachable.add(k);q.push(k)}
  assert.equal(s.gateSites.length,12,region+' '+seed);assert.equal(map.filter(t=>t.site).length,12);
  assert(s.gateSites.every(k=>reachable.has(k)&&G.distance(k,start)>=2));assert(s.gateSites.filter(k=>G.distance(k,start)<=3).length>=2);
  assert.deepEqual(G.campaignMap(JSON.parse(JSON.stringify(s))),map);
  const legacy=G.clone(s);delete legacy.gateSites;assert.deepEqual(G.campaignMap(legacy),G.makeMap(seed,region));
  const random=G.newLanding(seed,{id:'random',region});assert(G.makeMap(seed,region).filter(t=>t.site).every(t=>G.campaignMap(random)[t.i].site));const oldRandom=G.clone(random);delete oldRandom.gateSites;assert.deepEqual(G.campaignMap(oldRandom),G.makeMap(seed,region))
 }
})
test('gateway scenario requires two cities, five discoveries and six worlds while old goal unchanged; continue may explore all twelve',()=>{
 const {s,map}=fixture('eloi');s.campaign={version:2,victory:'gateway',turnLimit:150};s.cities.push({...s.cities[0],id:999,tile:G.id(8,10)});s.techs=['irrigation','masonry','writing','sailing','currency'];
 s.expeditions=G.DIMENSIONS.slice(0,5).map(w=>({world:w.id,choice:0,artifact:w.choices[0].artifact}));assert.equal(G.campaignOutcome(E,s,map),'');
 s.expeditions.push({world:G.DIMENSIONS[5].id,choice:0});assert.equal(G.campaignOutcome(E,s,map),'Gateway victory');const goals=G.campaignProgress(E,s,map).find(q=>q.name==='Gateway').goals;assert.equal(goals[0].target,2);assert.equal(goals[2].target,6);
 const old=G.clone(s);delete old.gateSites;assert.equal(G.campaignOutcome(E,old,map),'');assert.equal(G.campaignProgress(E,old,map).find(q=>q.name==='Gateway').goals[2].target,3)
})
test('real independent Watch chooses deep routes according to strategy and keeps legal economy and site layout',()=>{
 const start=watchStart(E,824201,{story:true,scenario:{id:'gateway',region:'aegean',rivals:1,victory:'sandbox',difficulty:'easy'}});
 let s=start.state,events=[];while(s.turn<22&&!s.victory){const r=watchStep(E,s,start.map,'industry');assert(r.state.turn>s.turn);s=r.state;events.push(...r.events)}
 assert((s.expeditions||[]).some(e=>e.choice===2));assert(events.some(e=>e.kind==='dimension'&&e.boonType));assert(s.traveler.charge>=0);
 assert.deepEqual(G.campaignMap(s),start.map)
})
test('Atlas’s manual guided journey and autonomous Watch share return routing to known awakened unvisited gates',()=>{
 const {s,map,site,hero}=fixture('eloi');hero.tile=G.originTile(s);s.explored=map.map(t=>t.i);const gate=G.knownGates(s,map).find(g=>g.attuned);
 assert(gate);assert(G.distance(hero.tile,gate.tile)>1);
 // Conceal other gates while keeping ordinary land known so only the returned gate is a target.
 s.explored=s.explored.filter(k=>k===site||!map[k].site);
 const route=G.heroJourneyOrder(E,s,map);assert(route);assert.equal(route.type,'move');assert(route.attuned);assert.equal(route.gate,site);assert(route.knownOnly);
 const n=go(E,s,map,route);assert(G.distance(n.units.find(u=>u.id===hero.id).tile,site)<G.distance(hero.tile,site));
 const done=G.clone(s);done.expeditions=[{world:'eloi',choice:0}];assert.equal(G.heroJourneyOrder(E,done,map),null);
 const poor=G.clone(s);poor.traveler.charge=0;assert.equal(G.heroJourneyOrder(E,poor,map),null)
})
test('shared Sprout expedition planner values a missing appropriate companion more than duplicate recruits',()=>{
 const score=(count,kind,focus)=>E.runPolicy('expedition-boon-value',[0,0,0,0,16,count,kind,2,focus]);
 assert(score(0,'warrior','military')>score(1,'warrior','military'));assert(score(1,'warrior','military')>score(2,'warrior','military'));assert(score(0,'warrior','military')>score(0,'builder','military'));
 assert(score(0,'builder','industry')>score(0,'warrior','industry'));
 assert(E.runPolicy('expedition-boon-value',[20,0,0,0,0,0,'',2,'growth'])>E.runPolicy('expedition-boon-value',[20,0,0,0,0,0,'',2,'science']))
})

test('every named companion comes home from actual deep expeditions with lasting editable traits and unique portraits',async()=>{
 const old=await createEngine(src);old.replaceSource(src.split('-- Named companions')[0]);
 for(const [key,profile] of Object.entries(G.COMPANIONS)){
  const {s,map,site}=fixture(key),p=G.expeditionChoice(E,s,world(key),2,site),n=go(E,s,map,{type:'expedition',tile:site,choice:2});
  const u=n.units.find(u=>u.companion===key);
  assert(u);assert.equal(G.unitTitle(u),profile.name);assert.equal(u.type,profile.unit);assert.equal(u.mp,0);assert.equal(u.home,n.cities[0].id);
  assert.equal(p.companion,key);assert.deepEqual(G.companionStats(u,E),profile.stats);assert.deepEqual(G.companionStats(u,old),profile.stats);
  assert.deepEqual(G.companionStats({type:u.type},E),[0,0,0,0]);assert.equal(n.expeditions[0].boon.companion,key);
  assert.equal(G.unitTitle(JSON.parse(JSON.stringify(u))),profile.name);
  const event=collectWatchEvents(s,n,map).find(q=>q.kind==='dimension');assert(event.detail.includes('Recruited '+profile.name));assert(event.detail.includes(G.companionPerk(u,E)));assert.equal(sceneRecipe(event,n).companion,profile.art);
  assert(!s.units.some(q=>q.companion));
 }
})
test('Elian and Sera give their own home actual additional resources once per legal improvement, including legacy rules',async()=>{
 for(const key of ['eloi','barsoom']){
  const {s,map,site}=fixture(key),n=G.clone(go(E,s,map,{type:'expedition',tile:site,choice:2})),u=n.units.find(u=>u.companion===key),home=n.cities[0];
  u.tile=G.around(home.tile,1).find(k=>G.owners(n)[k]===0&&!['water','mountain'].includes(map[k].terrain));u.mp=2;
  const [,food,craft]=G.companionStats(u,E),result=go(E,n,map,{type:'improve',unit:u.id});
  assert.equal(result.cities[0].food-home.food,food);assert.equal(result.cities[0].production-home.production,craft);assert(G.transition(E,result,map,{type:'improve',unit:u.id}).error);
  const regular=G.clone(n);delete regular.units.find(v=>v.id===u.id).companion;const plain=go(E,regular,map,{type:'improve',unit:u.id});
  assert.equal(plain.cities[0].food,home.food);assert.equal(plain.cities[0].production,home.production);
 }
})
test('Mara sees farther in real movement and Idris retains defence after equipment upgrades',()=>{
 const {s,map,site}=fixture('plateau'),n=G.clone(go(E,s,map,{type:'expedition',tile:site,choice:2})),u=n.units.find(u=>u.companion==='plateau');u.mp=3;
 const to=G.adjacent(u.tile).find(k=>!['water','mountain'].includes(map[k].terrain));assert.notEqual(to,undefined);n.explored=[u.tile,to];
 const regular=G.clone(n);delete regular.units.find(v=>v.id===u.id).companion;
 assert.equal(G.sightRadius(u,E),3);const a=go(E,n,map,{type:'move',unit:u.id,tile:to}),b=go(E,regular,map,{type:'move',unit:u.id,tile:to});assert(a.explored.length>b.explored.length);
 const f=fixture('roc'),state=G.clone(go(E,f.s,f.map,{type:'expedition',tile:f.site,choice:2})),guard=state.units.find(v=>v.companion==='roc');guard.mp=2;state.techs=['masonry','bronze'];state.gold=100;
 assert.equal(G.combatStats(guard,E).defense,G.combatStats({...guard,companion:null},E).defense+12);
 const upgraded=go(E,state,f.map,{type:'upgrade-unit',unit:guard.id}),v=upgraded.units.find(u=>u.id===guard.id);
 assert.equal(G.unitTitle(v),'Idris');assert.equal(v.companion,'roc');assert.equal(G.combatStats(v,E).defense,G.combatStats({...v,companion:null},E).defense+12);
})
test('modding companion traits changes actual improvement rewards; old unnamed recruited units keep original mechanics',async()=>{
 const mod=await createEngine(src);mod.replaceSource(src.replace('"eloi", [0, 4, 0, 0]','"eloi", [0, 9, 0, 0]'));
 const {s,map,site}=fixture('eloi'),n=G.clone(go(mod,s,map,{type:'expedition',tile:site,choice:2})),u=n.units.find(u=>u.companion==='eloi');u.mp=2;
 assert.equal(G.companionPerk(u,mod),'+9 home food per improvement');
 const done=go(mod,n,map,{type:'improve',unit:u.id});assert.equal(done.cities[0].food-n.cities[0].food,9)
})
test('companion AI values lasting skills according to its own focus',()=>{
 const score=(kind,focus)=>E.runPolicy('companion-value',[...G.companionStats({companion:kind},E),focus]);
 for(const [kind,focus] of [['plateau','expansion'],['eloi','growth'],['barsoom','industry'],['roc','military']]){
  assert(score(kind,focus)>score(kind,'balanced'));assert(score(kind,focus)>0)
 }
})

test('companion builders master their own craft after three valid improvements, with no retroactive yield or duplicate reward',()=>{
 for(const key of ['eloi','barsoom']){
  const f=fixture(key),p=G.COMPANIONS[key];let s=go(E,f.s,f.map,{type:'expedition',tile:f.site,choice:2}),id=s.units.find(u=>u.companion===key).id;
  const locations=G.around(s.cities[0].tile,1).filter(k=>G.owners(s)[k]===0&&!['water','mountain'].includes(f.map[k].terrain));assert(locations.length>=4);
  for(let i=0;i<4;i++){
   const next=G.clone(s),u=next.units.find(u=>u.id===id);u.tile=locations[i];u.mp=2;
   const before=JSON.stringify(next),result=go(E,next,f.map,{type:'improve',unit:id}),v=result.units.find(u=>u.id===id);
   assert.equal(JSON.stringify(next),before);assert.equal(G.companionJourney(v,E).progress,Math.min(3,i+1));assert.equal(!!v.mastered,i>=2);
   const [,food,craft]=G.companionStats(u,E);assert.equal(result.cities[0].food-next.cities[0].food,food);assert.equal(result.cities[0].production-next.cities[0].production,craft);
   assert.equal((result.companionMoments||[]).length,i>=2?1:0);
   if(i===2){const event=collectWatchEvents(next,result,f.map).find(e=>e.kind==='companion-mastery');assert.equal(event.title,p.mastery);assert.equal(sceneRecipe(event,result).companion,p.art);assert.equal(event.turn,result.turn)}
   if(i===3)assert(!collectWatchEvents(next,result,f.map).some(e=>e.kind==='companion-mastery'));
   const invalid=G.transition(E,{...result,units:result.units.map(q=>q.id===id?{...q,mp:2}:q)},f.map,{type:'improve',unit:id});assert(invalid.error);
   s=result
  }
  const v=s.units.find(u=>u.id===id);assert.deepEqual(G.companionStats(v,E),p.stats.map((n,i)=>n+p.bonus[i]));assert(G.companionJourneyText(v,E).startsWith('Mastered'));
 }
})
test('Mara earns mastery only on newly charted hexes and actual movement then reveals a wider radius',()=>{
 const f=fixture('plateau'),s=G.clone(go(E,f.s,f.map,{type:'expedition',tile:f.site,choice:2})),u=s.units.find(q=>q.companion==='plateau');
 u.mp=3;u.journeyProgress=29;const to=G.adjacent(u.tile).find(k=>!['water','mountain'].includes(f.map[k].terrain));assert.notEqual(to,undefined);
 s.explored=G.around(to,3);const old=go(E,s,f.map,{type:'move',unit:u.id,tile:to});assert.equal(old.units.find(q=>q.id===u.id).journeyProgress,29);
 s.explored=[u.tile,to];const next=go(E,s,f.map,{type:'move',unit:u.id,tile:to}),v=next.units.find(q=>q.id===u.id);assert(v.mastered);assert.equal(G.sightRadius(v,E),4);assert.equal(G.companionJourney(v,E).progress,30);assert.equal(next.companionMoments[0].tile,to);assert.equal(next.explored.length,G.around(to,3).length);
 const resume=G.clone(next),w=resume.units.find(q=>q.id===u.id);w.mp=3;const dest=G.adjacent(to).find(k=>!['water','mountain'].includes(f.map[k].terrain));const later=go(E,resume,f.map,{type:'move',unit:u.id,tile:dest});assert(G.around(dest,4).every(k=>later.explored.includes(k)));
})
test('Idris survives real attacks to master defence, preserved on upgrade, not earned by a fatal attack',()=>{
 const f=fixture('roc'),s=G.clone(go(E,f.s,f.map,{type:'expedition',tile:f.site,choice:2})),u=s.units.find(q=>q.companion==='roc'),r=s.rivals[0];
 u.mp=2;u.journeyProgress=2;r.war=true;
 const tile=G.adjacent(u.tile).find(k=>!['water','mountain'].includes(f.map[k].terrain));assert.notEqual(tile,undefined);r.units=[{id:s.nextId++,type:'warrior',tile,hp:100,mp:2}];s.explored=[...new Set([...s.explored,tile])];
 const action={type:'attack',unit:u.id,target:r.units[0].id,rival:0,kind:'unit'};
 const target=G.combatTargets(s,u).find(q=>q.id===action.target),preview=G.attackPreview(s,f.map,u,target,E);assert(preview.remainingHP>0);const result=go(E,s,f.map,action),v=result.units.find(q=>q.id===u.id);assert(v.mastered);assert.equal(G.health(v),preview.remainingHP);assert.equal(G.companionStats(v,E)[3],18);
 const fatal=G.clone(s);fatal.units.find(q=>q.id===u.id).hp=1;const lost=go(E,fatal,f.map,action);assert(!lost.units.some(q=>q.id===u.id));assert(!lost.companionMoments?.length);
 const trained=G.clone(result),w=trained.units.find(q=>q.id===u.id);w.mp=2;w.tile=trained.cities[0].tile;trained.techs=['masonry','bronze'];trained.gold=100;const upgraded=go(E,trained,f.map,{type:'upgrade-unit',unit:u.id});assert.equal(G.companionStats(upgraded.units.find(q=>q.id===u.id),E)[3],18)
})
test('mastery rules are editable, old sources use base defaults, and a new fork cannot duplicate a completed milestone',async()=>{
 const old=await createEngine(src);old.replaceSource(src.split('-- Companions earn mastery')[0]);const u={companion:'barsoom',mastered:true,journeyProgress:3};assert.deepEqual(G.companionStats(u,old),[0,0,10,0]);
 const mod=await createEngine(src);mod.replaceSource(src.replace('"eloi", 3, "plateau"','"eloi", 1, "plateau"').replace('"eloi", [0, 4, 0, 0], "plateau", [1, 0, 0, 0], "barsoom", [0, 0, 5, 0], "roc", [0, 0, 0, 6]','"eloi", [0, 8, 0, 0], "plateau", [1, 0, 0, 0], "barsoom", [0, 0, 5, 0], "roc", [0, 0, 0, 6]'));
 const f=fixture('eloi'),s=G.clone(go(mod,f.s,f.map,{type:'expedition',tile:f.site,choice:2})),a=s.units.find(q=>q.companion==='eloi');a.mp=2;const result=go(mod,s,f.map,{type:'improve',unit:a.id}),v=result.units.find(q=>q.id===a.id);assert(v.mastered);assert.equal(G.companionStats(v,mod)[1],12);assert.equal(G.companionJourney(v,mod).goal,1);
 assert.equal(G.companionJourney(JSON.parse(JSON.stringify(v)),mod).complete,true);assert.equal(result.companionMoments.length,1)
})

test('a partially spent Atlas waits for her preferred awakened gate rather than backtracking',()=>{
 const {s,map,hero}=fixture('eloi'),at=x=>G.id(x,8),target=at(13),other=at(5);
 // Only this narrow, revealed corridor is passable. Two successive hill
 // steps force the second to wait for a fresh turn. The other site is
 // reachable backwards with the one remaining movement point.
 const corridor=map.map(t=>({...t,site:t.i===target||t.i===other,terrain:'mountain',resource:''}));
 for(let x=4;x<=14;x++)corridor[at(x)]={...corridor[at(x)],terrain:x===9||x===10?'hill':'meadow'};
 s.explored=Array.from({length:11},(_,i)=>at(i+4));s.rivals=[];s.techs=[];
 s.attunedGates=[target];s.gatewayLinks={[target]:'eloi'};s.gateSites=[other,target];hero.tile=at(8);hero.mp=3;
 const first=G.heroJourneyPlan(E,s,corridor);assert.equal(first.gate,target);assert.equal(first.order.tile,at(9));
 const n=go(E,s,corridor,first.order),h=n.units.find(u=>u.id===hero.id);assert.equal(h.mp,1);
 const waiting=G.heroJourneyPlan(E,n,corridor);assert.deepEqual(waiting,{order:null,waiting:true,gate:target});assert.equal(G.heroJourneyOrder(E,n,corridor),null);
 const refreshed=G.clone(n);refreshed.units.find(u=>u.id===hero.id).mp=3;
 const next=G.heroJourneyPlan(E,refreshed,corridor);assert.equal(next.gate,target);assert.equal(next.order.tile,at(11));assert(!next.waiting);
 // Without the original known goal (e.g. already visited), the other gate
 // can be selected normally instead of phantom-waiting.
 const visited=G.clone(n);visited.expeditions=[{world:'eloi',choice:0}];
 const alternate=G.heroJourneyPlan(E,visited,corridor);
 assert.equal(alternate.gate,other);assert(alternate.order);
});
