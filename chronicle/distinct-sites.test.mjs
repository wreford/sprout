import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {atlasJourneyAction,nearbyRuinAction} from './atlas-journey.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const opts={id:'random',region:'aegean',rivals:1,pace:'marathon',openingPace:1,openingAdventure:1,foundingCouncil:1,firstRuin:1,spacedGates:1,distinctSites:1,riverNetworks:1,frontierEncounters:1};
const apply=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state};
function founded(extra={}){const s=G.newLanding(824201,{...opts,...extra}),map=G.campaignMap(s);return apply(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id,councilChoice:0})}
function beside(old,map,tile){const s=G.clone(old),hero=s.units.find(u=>u.type==='traveler');hero.tile=G.geometryOf(s).adjacent(tile).find(k=>!['water','mountain'].includes(map[k].terrain));hero.mp=G.movement(hero);s.explored=[...new Set([...s.explored,tile,hero.tile])];return {s,hero}}
test('ordinary ruins are physically distinct from the same preserved gate network, deterministic, safe and reachable',()=>{
 for(const seed of [824201,824239,17,91872])for(const region of ['aegean','nile','indus']){
  const a=G.newLanding(seed,{...opts,region}),b=G.newLanding(seed,{...opts,region,distinctSites:0}),map=G.campaignMap(a);
  assert.deepEqual(a.gateSites,b.gateSites);assert(a.ruinSites.length>=2);assert(a.ruinSites.every(k=>!a.gateSites.includes(k)&&map[k].ruin&&!map[k].site&&!map[k].resource&&!G.riverChannel(map[k])));
  assert.deepEqual(G.campaignMap(JSON.parse(JSON.stringify(a))),map);
 }
});
test('standing on the gate no longer grants a ruin cache or opens a second encounter; crossing earns one receipt',()=>{
 let original=founded(),map=G.campaignMap(original),tile=original.gateSites[0],{s,hero}=beside(original,map,tile);
 const legacy=G.clone(s);delete legacy.ruinSites;const before=[s.sites.length,G.pendingFinds(s).length,(s.relics||[]).length],oldMove=apply(legacy,G.campaignMap(legacy),{type:'move',unit:hero.id,tile});
 s=apply(s,map,{type:'move',unit:hero.id,tile});
 assert.deepEqual([s.sites.length,G.pendingFinds(s).length,(s.relics||[]).length],before);assert.equal(oldMove.gold-s.gold,15);assert.equal(oldMove.science-s.science,6);assert.equal(nearbyRuinAction(s),null);
 s=apply(s,map,{type:'attune-gate',unit:hero.id,tile});assert(s.attunedGates.includes(tile));
 s=G.clone(s);s.turn+=Math.max(G.gateCooldown(s),G.expeditionCooldown(s))+1;s.units.find(u=>u.id===hero.id).mp=3;
 assert.equal(atlasJourneyAction(E,s,map,tile).type,'expedition-open');
 const opening=G.expeditionOptions(s,map).find(g=>g.tile===tile);
 const choice=opening.world.choices.findIndex((_,i)=>{const p=G.expeditionChoice(E,s,opening.world,i,tile);return p.affordable&&!p.requiresCity&&p.hp<100});
 const crossed=apply(s,map,{type:'expedition',tile,choice});assert.equal(crossed.expeditions.filter(e=>e.tile===tile).length,1);
 assert.equal(atlasJourneyAction(E,crossed,map,tile),null);assert(G.transition(E,crossed,map,{type:'expedition',tile,choice}).error);
 assert(!G.pendingFinds(crossed).some(q=>q.tile===tile));
});
test('ordinary ruins still award the real encounter, but never awaken as a gate',()=>{
 const original=founded(),map=G.campaignMap(original),tile=original.ruinSites[0],{s,hero}=beside(original,map,tile);
 const moved=apply(s,map,{type:'move',unit:hero.id,tile});
 assert(moved.sites.includes(tile));assert.equal(moved.gold,s.gold+15);assert.equal(moved.science,s.science+6);
 assert(G.pendingFinds(moved).some(q=>q.key==='ruin:'+tile));assert.equal(nearbyRuinAction(moved).key,'ruin:'+tile);
 assert.equal(atlasJourneyAction(E,moved,map,tile),null);assert(G.transition(E,moved,map,{type:'attune-gate',tile,unit:hero.id}).error);
});
test('upgrade of an existing saved world removes unstarted duplicate gate offers without taking earned rewards',()=>{
 const old=G.clone(founded({distinctSites:0})),[a,b,c]=old.gateSites;
 old.fieldFinds=[...old.fieldFinds,{key:'ruin:'+a,kind:'caravan',tile:a,turn:1},{key:'ruin:'+b,kind:'archive',tile:b,turn:1,resolved:3,choice:0},{key:'ruin:'+c,kind:'workshop',tile:c,turn:1,searchTurn:2}];
 old.sites=[a,b,c];old.deferredRuins=[{key:'ruin:'+a,tile:a,kind:'caravan',seenTurn:1}];
 const fixed=G.ensureDistinctSites(old);assert.equal(fixed.gold,old.gold);assert.equal(fixed.science,old.science);
 assert.deepEqual(fixed.gateSites,old.gateSites);assert.deepEqual(fixed.sites,old.sites);
 assert(!fixed.fieldFinds.some(q=>q.key==='ruin:'+a));assert(fixed.fieldFinds.some(q=>q.key==='ruin:'+b&&q.resolved===3));assert(fixed.fieldFinds.some(q=>q.key==='ruin:'+c&&q.searchTurn===2));assert.equal(fixed.deferredRuins.length,0);assert.equal(G.ensureDistinctSites(fixed),fixed);
});
