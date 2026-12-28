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
test('all twelve worlds have a distinct third optional deep route; one-charge choices keep original effects',()=>{
 const names=new Set(),artifacts=new Set()
 for(const w of G.DIMENSIONS){assert.equal(w.choices.length,3);const {s,site}=fixture(w.id),p=G.expeditionChoice(E,s,w,2,site);assert.equal(p.charge,2);assert(p.affordable);assert(p.family);assert(p.recruit||p.boon);names.add(p.name);artifacts.add(p.artifact);for(let i=0;i<2;i++){const original=G.expeditionChoice(E,s,w,i,site);assert.equal(original.charge,1);assert.equal(original.science,w.choices[i].science);assert.equal(original.hp,w.choices[i].hp)}}
 assert.equal(names.size,12);assert.equal(artifacts.size,12);
})
test('third route exact previews and actual rewards for food, production, healing, survey and recruits; no double spend or retroactive effect',()=>{
 for(const w of G.DIMENSIONS){
  const {s,map,site,hero}=fixture(w.id),p=G.expeditionChoice(E,s,w,2,site),n=go(E,s,map,{type:'expedition',tile:site,choice:2});
  const updated=n.units.find(u=>u.id===hero.id);assert.equal(updated.hp,hero.hp-p.hp+p.heal);assert.equal(n.traveler.charge,2);assert.equal(n.traveler.used,s.traveler.used+2);assert.equal(n.science,s.science+p.science);assert.equal(n.gold,s.gold+p.gold);
  assert.equal(n.cities[0].production-s.cities[0].production,p.production);assert.equal(n.cities[0].food-s.cities[0].food,p.food);assert.equal(n.explored.length-s.explored.length,p.revealed);
  assert.equal(n.expeditions[0].artifact,p.artifact);assert.equal(n.expeditions[0].choice,2);assert.equal(n.expeditions[0].boon.charge,2);
  if(p.recruit){const u=n.units.find(u=>!s.units.some(q=>q.id===u.id));assert.equal(u.type,p.recruit);assert.equal(u.tile,n.cities[0].tile);assert.equal(u.home,n.cities[0].id);assert.equal(u.mp,0)}else assert.equal(n.units.length,s.units.length);
  const event=collectWatchEvents(s,n,map).find(q=>q.kind==='dimension');assert(event.detail.includes(G.expeditionBoonText(p)));if(p.boon)assert(sceneRecipe(event,n).boon>=0);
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
  const random=G.newLanding(seed,{id:'random',region});assert.deepEqual(G.campaignMap(random),G.makeMap(seed,region))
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
