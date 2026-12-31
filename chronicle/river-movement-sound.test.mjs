import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {actionCue,riverMovementCue} from './sound-policy.js';
import {riverChannel} from './rivers.js';
import {renderTacticalCue} from './tactical-sfx.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function field(bridge=false,rail=false){
 const a=G.newArchive(824201,true,{id:'sandbox',region:'nile',size:'compact',rivals:2,riverNetworks:1});
 const l=G.current(a),map=G.campaignMap(l),land=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});
 assert.equal(land.error,'');const d=G.clone(land.state),g=G.geometryOf(d),hero=d.units.find(u=>u.type==='traveler');
 const blocked=new Set([...d.units,...d.cities,...(d.cityStates||[]),...d.rivals.flatMap(r=>[...r.cities,...r.units])].map(q=>q.tile));
 const free=k=>!blocked.has(k)&&map[k].terrain==='grass'&&!map[k].site;
 const target=map.find(t=>riverChannel(t)&&free(t.i)&&g.adjacent(t.i).some(k=>free(k)&&!riverChannel(map[k])));
 assert(target);const from=g.adjacent(target.i).find(k=>free(k)&&!riverChannel(map[k]));
 d.explored=map.map(t=>t.i);d.rivals.forEach(r=>{r.defeated=true;r.units=[];r.cities=[]});
 d.campaign={version:2,freeplay:true};d.techs=[];hero.tile=from;hero.mp=3;
 if(bridge)d.improvements[target.i]='trade';if(rail)d.cities[0].buildings.push('railway');
 const s=G.freeze(d),action={type:'move',unit:hero.id,tile:target.i,knownOnly:true},out=G.transition(E,s,map,action);
 assert.equal(out.error,'');assert.deepEqual(out.motion.tiles,[from,target.i]);return {a,s,map,out,from,target:target.i,hero:hero.id};
}
test('actual paid ford and built crossing yield different short movement sounds, no gameplay change',()=>{
 for(const [bridge,rail,want,cost] of [[false,false,'ford-step',2],[true,false,'bridge-step',1],[false,true,'move',1]]){
  const {s,map,out,hero}=field(bridge,rail);
  assert.equal(out.state.units.find(u=>u.id===hero).mp,3-cost);
  assert.equal(actionCue('move','grass',false,s,out.state,out,map),want);
  assert.equal(actionCue('move','grass',true,s,out.state,out,map),null);
  if(want!=='move')assert(renderTacticalCue(want,0).samples.length>0);
  assert.equal(riverMovementCue(map,s,s,out),null,'no committed motion');
  assert.equal(riverMovementCue(map,s,out.state,{...out,error:'failed'}),null);
 }
});
test('only traversed known river hexes can emit a river cue; one sound for a multi-hex path',()=>{
 const {s,map,out,from,target,hero}=field(),after=G.clone(out.state),g=G.geometryOf(s),dry=g.adjacent(target).find(k=>k!==from&&map[k].terrain==='grass'&&!riverChannel(map[k]));
 assert(Number.isInteger(dry));after.units.find(u=>u.id===hero).tile=dry;
 const receipt={motion:{unit:hero,tiles:[from,target,dry]}};
 assert.equal(riverMovementCue(map,s,after,receipt),'ford-step');
 assert.equal(riverMovementCue(map,s,after,{motion:{unit:hero,tiles:[from,dry]}}),null);
 after.explored=after.explored.filter(k=>k!==target);
 assert.equal(riverMovementCue(map,s,after,receipt),null);
 after.explored=map.map(t=>t.i).filter(k=>k!==map[target].riverTo);
 assert.equal(riverMovementCue(map,s,after,receipt),null);
});
