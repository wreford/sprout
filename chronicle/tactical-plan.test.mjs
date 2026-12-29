import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {DEFAULT_AUTO,planAutomation,unitOrder} from './automation.js';
import {endTurn} from './turn-flow.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
const settings={...DEFAULT_AUTO,military:true,attack:true,heal:true,patrol:true,scouts:false,builders:false};
function field(seed=824199,type='archer',hp=100){
 const landing=G.newLanding(seed,{id:'sandbox'}),map=G.campaignMap(landing),geo=G.geometryOf(landing);
 const out=G.transition(E,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});
 assert.equal(out.error,'');const s=G.clone(out.state),home=s.cities[0].tile;
 s.campaign={version:2,freeplay:true};s.rivals.forEach(r=>{r.war=false;r.units=[];r.cities=[];r.defeated=true});
 const foe=geo.adjacent(home).find(k=>!['water','mountain'].includes(map[k].terrain));
 s.units=[{id:801,type,tile:home,mp:2,hp}];s.rivals[0].war=true;s.rivals[0].defeated=false;s.rivals[0].units=[{id:901,type:'warrior',tile:foe,mp:2,hp:100}];
 return {s,map,geo,home,foe};
}
test('archers reposition to attack from full range on eight actual seeded maps, using legal movement and combat',()=>{
 for(const seed of [824199,824201,19681,23151,9,77,111,188]){
  const {s,map,geo,foe}=field(seed),state=G.freeze(s),before=JSON.stringify(state),p=planAutomation(E,state,map,settings);
  assert.deepEqual(p.steps.map(x=>x.type),['move','attack'],String(seed));
  assert(p.steps[0].knownOnly);assert.equal(geo.distance(p.steps[0].tile,foe),2);
  assert.equal(p.state.units[0].hp,100);assert(p.state.rivals[0].units[0].hp<100);assert.equal(p.battles[0].counter,0);
  let replay=state;for(const order of p.steps){const r=G.transition(E,replay,map,order);assert.equal(r.error,'');replay=r.state}
  assert.deepEqual(replay,p.state);assert.equal(JSON.stringify(state),before);assert.deepEqual(planAutomation(E,state,map,settings).steps,p.steps)
 }
})
test('a bonded comrade changes the firing position and raises actual damage',()=>{
 const {s,map,geo,home,foe}=field(),land=map.map(t=>({...t,terrain:'grass'}));s.explored=land.map(t=>t.i);
 const base=planAutomation(E,G.freeze(G.clone(s)),land,settings);
 const future=geo.adjacent(home).filter(k=>geo.distance(k,foe)===2&&k!==base.steps[0].tile).at(-1);
 const ally=geo.around(future,1).find(k=>geo.distance(k,home)===2&&geo.distance(k,base.steps[0].tile)>1);
 s.units[0].bond={id:802,level:3};s.units.push({id:802,type:'warrior',tile:ally,hp:100,mp:0,bond:{id:801,level:3}});
 const supported=planAutomation(E,G.freeze(s),land,settings);
 assert.notEqual(supported.steps[0].tile,base.steps[0].tile);
 assert(geo.distance(supported.steps[0].tile,ally)<=1);
 assert.equal(supported.battles[0].damage,base.battles[0].damage+9);
 assert.equal(supported.battles[0].counter,0);
})
test('a wounded troop leaves a threatened friendly tile to recover instead of waiting in enemy range',()=>{
 const {s,map,geo,home,foe}=field(824199,'warrior',35);
 const land=map.map(t=>({...t,terrain:'grass'}));
 const second=geo.adjacent(home).find(k=>k!==foe);s.rivals[0].units=[{id:901,type:'knight',tile:foe,mp:3,hp:100},{id:902,type:'archer',tile:second,mp:2,hp:100}];
 s.explored=land.map(t=>t.i);
 const p=planAutomation(E,G.freeze(s),land,settings);
 assert.deepEqual(p.steps.map(x=>x.type),['move','fortify']);assert.notEqual(p.state.units[0].tile,home);
 assert.equal(G.owners(p.state)[p.state.units[0].tile],0);assert(!p.state.units[0].standingFortify);
 assert(geo.distance(p.state.units[0].tile,foe)>1);
 const after=G.transition(E,p.state,land,{type:'turn'});assert.equal(after.error,'');
 // Recovery is earned in the real reducer, before visible enemies react.
 const survivor=after.state.units.find(u=>u.id===801);assert(survivor&&survivor.hp>35)
})
test('no orders for waiting or permanently fortified units; unknown pieces do not change a tactical order',()=>{
 const {s,map,geo,home}=field();let hidden=geo.around(home,3).find(k=>geo.distance(home,k)===3);
 s.explored=s.explored.filter(k=>k!==hidden);
 const baseline=unitOrder(E,G.freeze(G.clone(s)),map,s.units[0],'balanced',null,settings);
 s.rivals[0].units.push({id:999,type:'cannon',hp:100,mp:2,tile:hidden});
 const withHidden=unitOrder(E,G.freeze(G.clone(s)),map,s.units[0],'balanced',null,settings);
 assert.deepEqual(withHidden,baseline);
 for(const status of [{held:true},{fortified:true,standingFortify:true}]){
  const q=G.clone(s);Object.assign(q.units[0],status);
  assert.deepEqual(planAutomation(E,G.freeze(q),map,settings).steps,[])
 }
 assert.deepEqual(planAutomation(E,G.freeze(s),map,{...settings,military:false}).steps,[])
})
test('the main turn and real worker replay the same tactical battle and all following actions',async()=>{
 const {s,map}=field(824201),state=G.freeze(s),auto={settings,overrides:{},skip:[]};
 const expected=endTurn(E,state,map,auto,{fresh:true});assert.equal(expected.error,'');assert(expected.battles.some(b=>b.attacker==='Archer'));
 let receive;globalThis.self={postMessage(m){receive(structuredClone(m))}};await import('./turn-worker.js');
 const promise=new Promise(resolve=>{receive=resolve});self.onmessage({data:structuredClone({id:1,source,state,auto,fresh:true})});
 const {out,fault}=await promise;assert(!fault);assert.deepEqual(out.state,JSON.parse(JSON.stringify(expected.state)));
 assert.deepEqual([out.steps,out.battles,out.motions,out.rivalMotions],[expected.steps,expected.battles,expected.motions,expected.rivalMotions]);
});
