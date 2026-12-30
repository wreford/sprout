import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';import {knownReachable} from './automation.js';import {mapStyle,quietMapStyle,TACTICAL_PALETTE,movementCostLabel,rosterUnits,rosterStatus} from './map-options.js';
test('map modes are visual-only and every actual terrain has a tactical color',()=>{
 assert.equal(mapStyle('tactical'),'tactical');assert.equal(mapStyle('yields'),'yields');assert.equal(mapStyle('invalid'),'landscape');assert.equal(quietMapStyle('yields'),'landscape');assert.equal(quietMapStyle('tactical'),'tactical');assert.equal(quietMapStyle(null),'landscape');assert.deepEqual(Object.keys(TACTICAL_PALETTE).sort(),Object.keys(G.TERRAIN).sort());
});
test('movement annotations are exact legal route costs from Sprout, not hex distance',async()=>{
 const e=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),s=G.newWorld(),m=G.makeMap(s.seed),u=s.units.find(x=>x.mp>0),destinations=knownReachable(e,s,m,u);
 assert(destinations.size>0);for(const [k,cost] of destinations){assert.equal(movementCostLabel(destinations,k),String(cost));assert(cost<=u.mp);const q=G.transition(e,s,m,{type:'move',unit:u.id,tile:k,knownOnly:true});assert.equal(q.error,'');assert.equal(q.state.units.find(x=>x.id===u.id).mp,u.mp-cost)}
 assert.equal(movementCostLabel(destinations,u.tile),'');assert.equal(movementCostLabel(new Set([1]),1),'');
});
test('roster filters order manual ready, automated, explicitly waiting, then spent',()=>{
 const u=[{id:3,mp:0,type:'scout'},{id:1,mp:2,type:'builder'},{id:2,mp:1,type:'warrior'},{id:4,mp:2,type:'settler'}],waiting=new Set([4]),auto=q=>['scout','builder'].includes(q.type);
 assert.deepEqual(rosterUnits(u,waiting,auto,'all').map(x=>[x.unit.id,x.status]),[[2,'ready'],[1,'auto'],[4,'waiting'],[3,'spent']]);
 assert.deepEqual(rosterUnits(u,waiting,auto,'ready').map(x=>x.unit.id),[2]);assert.deepEqual(rosterUnits(u,waiting,auto,'auto').map(x=>x.unit.id),[1,3]);assert.equal(rosterStatus(u[3],waiting,auto),'waiting');
});

import {cityArtStage,cityLandmarks} from './map-options.js';
test('city map architecture follows actual infrastructure and technology, not discovery count',()=>{
 const early={pop:1,buildings:[]},big={pop:5,buildings:[]};
 assert.equal(cityArtStage(early,G.TECHS.map(t=>t.id)),0);
 assert.equal(cityArtStage(big,['irrigation','pottery','writing','bronze','sailing','currency','navigation','iron']),0);
 assert.equal(cityArtStage(big,['masonry']),1);
 assert.equal(cityArtStage(big,['masonry','chivalry']),2);
 assert.equal(cityArtStage(big,['steam']),3);
 assert.equal(cityArtStage({...early,buildings:['railway']},[]),3);
 assert.equal(cityArtStage({...early,buildings:['observatory']},[]),1);
 assert.deepEqual(cityLandmarks({buildings:['railway','observatory','pyramid','workshop']}),['observatory','railway']);
 assert.deepEqual(cityLandmarks({buildings:['pyramid']},1),['pyramid']);
 assert.deepEqual(cityLandmarks({buildings:['monument','workshop']}),[]);
 assert.deepEqual(cityLandmarks({project:'celestial',buildings:['observatory']},1),['observatory']);
 assert.deepEqual(cityLandmarks({buildings:['celestial','observatory','pyramid']},1),['celestial']);
 assert.deepEqual(cityLandmarks({buildings:['celestial','observatory','pyramid']},2),['celestial','observatory']);
});

import {cityHeritage,cityHeritageArt} from './map-options.js';
test('culture follows founder rather than current faction; industry keeps actual physical skyline',()=>{
 const town={pop:4,buildings:['library']};
 assert.equal(cityHeritageArt(town,'hatshepsut','andes'),0);
 assert.equal(cityHeritageArt(town,'qin','nile'),1);
 assert.equal(cityHeritageArt(town,'pachacuti','mekong'),2);
 assert.equal(cityHeritageArt(town,'mansa','nile'),3);
 assert.equal(cityHeritageArt(town,null,'mekong'),1);
 assert.equal(cityHeritageArt(town,null,'aegean'),-1);
 assert.equal(cityHeritageArt({...town,heritage:'andean'},'qin','nile'),2);
 assert.equal(cityHeritageArt({...town,pop:1},'qin','nile'),-1);
 assert.equal(cityHeritageArt({...town,buildings:['steelworks']},'qin','nile'),-1);
 assert.equal(cityHeritage('boudica','andes'),'local');
});
test('newly settled city records the selected historical region and rival founders from actual campaign',async()=>{
 const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),
 s=G.newLanding(825190,{region:'andes',rivals:3}),map=G.makeMap(s.seed,s.arrival.region);
 const settled=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});
 assert.equal(settled.error,'');assert.equal(settled.state.cities[0].heritage,'andean');
 for(const r of settled.state.rivals)assert.equal(r.cities[0].heritage,cityHeritage(r.leaderId));
 assert.equal(JSON.parse(JSON.stringify(settled.state)).cities[0].heritage,'andean');
});
import {cityGrowthLayout} from './map-options.js';
test('living city footprint is bounded, population driven and grounded at every scale',()=>{
 for(const r of [18,27,28,40,64,100]){
  const layouts=[1,2,4,7,12].map(pop=>cityGrowthLayout({pop},r));
  assert(layouts[0].core.size<layouts[1].core.size&&layouts[1].core.size<layouts[2].core.size&&layouts[2].core.size<layouts[3].core.size);
  assert.equal(layouts[3].core.size,layouts[4].core.size);
  for(const {core,housing} of layouts){assert.equal(core.y,-r*.18);assert(housing.length<=2);for(const p of housing)assert(Math.abs(p.x)+p.size/2<r*.87);}
  assert.deepEqual(layouts.map(l=>l.housing.length),r<28?[0,0,0,0,0]:[0,1,2,2,2]);
  const neutral=cityGrowthLayout({pop:12,neutral:true},r);assert.equal(neutral.housing.length,0);assert.equal(neutral.core.size,r*1.48);assert.equal(neutral.core.y,-r*.18);assert(Math.abs(layouts[3].core.y+r*.18)<r*.002);
  const animated=cityGrowthLayout({pop:4},r,.75);assert.equal(animated.core.y,-r*.18);
 }
});
