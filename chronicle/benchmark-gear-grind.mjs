import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {beginSaga,restartParallelSaga,advanceSaga} from './saga-engine.js';
import {gearTreeStatus,learnGearTree} from './gear-tree.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const opts={id:'random',size:'compact',rivals:2,pace:'marathon',victory:'sandbox',tacticalRules:2,frontierEncounters:1,frontierStories:1,equipmentMode:1,gearTreeMode:1};
let a;
for(const seed of [824201,23151,12345]) {
 const book=G.newArchive(seed,true,opts);a=a?restartParallelSaga(G,a,book,{duration:'micro',profileVersion:4}).archive:beginSaga(G,book,{parallel:true,duration:'micro',profile:4}).archive;
 let s=G.current(a),map=G.campaignMap(s),actions=0,attacks=0;
 function act(action,strict=true){const out=G.transition(E,s,map,action);if(out.error){if(strict)throw Error(JSON.stringify(action)+': '+out.error);return false;}s=out.state;a=G.commit(a,s,action.type==='turn');actions++;if(action.type==='attack'){attacks++;console.log('attack',seed,s.turn,out.battle?.damage,out.battle?.counter,s.units.find(u=>u.type==='traveler')?.hp)}return true}
 act({type:'settle',unit:s.units.find(u=>u.type==='settler').id});
 // Earn discoveries through actual turn transitions before deliberately engaging.
 for(let i=0;i<24&&!s.victory;i++){if(!s.research){const t=G.techCatalog(s).filter(t=>G.availableTech(s,t)).sort((x,y)=>x.cost-y.cost)[0];if(t)act({type:'research',tech:t.id})}act({type:'turn'});}
 for(let i=0;i<50&&!s.victory;i++){
  const u=s.units.find(u=>u.type==='traveler');if(!u)break;
  if(!u.mp){act({type:'turn'});continue}
  const d=G.geometryOf(s).distance,targets=G.combatTargets(s,u).filter(v=>v.rival===-1).sort((x,y)=>d(x.tile,u.tile)-d(y.tile,u.tile));
  const nearby=targets.find(v=>d(v.tile,u.tile)===1);
  if(nearby){act({type:'attack',unit:u.id,target:nearby.id,rival:-1,kind:'hostile'});continue;}
  const q=G.frontierVisible(s).filter(v=>v.type==='frontier-raider').sort((x,y)=>d(x.tile,u.tile)-d(y.tile,u.tile))[0]||G.frontierVisible(s)[0];
  let found=false;
  if(q){const plan=G.travelPlan(E,s,map,u.tile,{knownOnly:true}),choices=G.geometryOf(s).adjacent(q.tile).map(tile=>({tile,route:plan.route(tile)})).filter(r=>r.route?.length).sort((x,y)=>x.route.length-y.route.length);if(choices.length)found=act({type:'move',unit:u.id,tile:choices[0].tile,knownOnly:true},false);}
  if(!found){const order=G.frontierVisible(s).length?null:G.geometryOf(s).adjacent(u.tile).find(t=>!G.knownTiles(s).has(t));if(order!==null&&order!==undefined)found=act({type:'move',unit:u.id,tile:order},false)}
  if(!found)act({type:'turn'});
 }
 console.log('end',seed,s.turn,actions,attacks,s.victory,s.units.find(u=>u.type==='traveler')?.hp,s.techs.length);
 assert(s.victory?.startsWith('Defeat'),'A real campaign defeat must occur');assert(attacks>0);const x=advanceSaga(G,E,a,{evacuate:true,gearTreeMode:1,jump:'steady',duration:'micro'});assert.equal(x.error,'');a=x.archive;assert.equal(a.lastExpedition.kind,'failed');assert(!a.saga.completed.stranded.parallelMarks.some(m=>m.startsWith('crossing:')));
 const status=gearTreeStatus(a);console.log('bank',status.marks,status.available,a.lastExpedition?.kind);
 if(status.available){assert.equal(status.marks,8);if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(a));const learn=learnGearTree(G,a,'warden-gloves');if(learn.error)throw Error(learn.error);a=learn.archive;const hero=G.current(a).units.find(u=>u.type==='traveler');assert.equal(hero.equipment.defense,4);assert.equal(hero.mp,3);console.log('learned',gearTreeStatus(a).tree,hero);break;}
}

assert.equal(gearTreeStatus(a).tree.selected,'warden-gloves');
