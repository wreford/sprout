import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchHeroOrder} from './watch-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function fixture(){
 const a=G.newLanding(824199,{id:'random',size:'compact',victory:'sandbox'}),initial=G.campaignMap(a);
 const r=G.transition(E,a,initial,{type:'settle',unit:a.units.find(u=>u.type==='settler').id});assert.equal(r.error,'');
 const s=G.clone(r.state),at=x=>G.id(x,8),hero=s.units.find(u=>u.type==='traveler'),capital=s.cities[0],other=at(5);
 const map=initial.map(t=>({...t,terrain:'mountain',resource:'',site:t.i===other}));
 for(let x=4;x<=14;x++)map[at(x)]={...map[at(x)],terrain:x===9||x===10?'hill':'grass'};
 s.rivals=[];s.techs=[];s.cities=[{...capital,tile:at(4)},{...capital,id:999999,tile:at(13)}];s.explored=map.map(t=>t.i);s.gateSites=[other];s.attunedGates=[];s.sites=[];s.expeditions=[];s.traveler.charge=6;hero.tile=at(9);hero.mp=1;
 return {s,map,at,hero,capital,other};
}
test('Watch waits for the next city instead of undoing a partly spent vow journey',()=>{
 const {s,map,at,hero,capital,other}=fixture();
 s.vows={now:{kind:'lamp',size:0,need:2,done:1,from:1,by:50,seen:[capital.id]}};
 assert.deepEqual(G.vowVisitPlan(E,s,map),{city:999999,waiting:true,order:null});
 assert.equal(G.heroJourneyPlan(E,s,map).gate,other); // an attractive but unrelated direction
 assert.equal(watchHeroOrder(E,s,map,'balanced'),null);
 hero.mp=3;assert.equal(watchHeroOrder(E,s,map,'balanced').tile,at(11));
});
test('a surveyed visited site is not a perpetual reason to move when there is no real gate or frontier',()=>{
 const {s,map,at,hero,other}=fixture();
 s.vows={};s.attunedGates=[other];s.gatewayLinks={[other]:'eloi'};s.expeditions=[{world:'eloi',tile:other,choice:0,turn:1}];s.sites=[other];hero.tile=at(6);hero.mp=3;
 assert.equal(watchHeroOrder(E,s,map,'balanced'),null);
 // A real neighboring site with unexplored land or unsurveyed loot is useful.
 s.sites=[];assert.equal(watchHeroOrder(E,s,map,'balanced').tile,other);
});
test('world objective makes a new crossing more important than optional restoration',()=>{
 const {s,map,at,hero,other}=fixture(),destination=at(13);
 s.pace='marathon';s.turn=25;s.campaign={version:2,gate:1,stages:[1,2],freeplay:true};
 s.techs=['radio'];s.science=100000;s.attunedGates=[other];s.gatewayLinks={[other]:'eloi'};
 s.expeditions=[{world:'eloi',tile:other,choice:0,turn:1}];map[destination].site=true;s.gateSites=[other,destination];hero.tile=at(6);hero.mp=3;
 s.chronoJump={goals:{worlds:2}};assert(G.worldMilestonePending(s));
 assert.equal(G.heroJourneyPlan(E,s,map).gate,destination);assert.equal(G.heroJourneyPlan(E,s,map).order.type,'move');
 // Historical replay and a completed world objective can still restore.
 assert.equal(G.heroJourneyPlan(E,s,map,{commitRoute:false}).order.type,'restore-gate');
 s.chronoJump.goals.worlds=1;assert(!G.worldMilestonePending(s));
 assert.equal(G.heroJourneyPlan(E,s,map).order.type,'restore-gate');
 s.lastGateTurn=24;assert.deepEqual(G.heroJourneyPlan(E,s,map),{order:null,waiting:true,gate:other});
});
test('a traveller standing at a cooling unvisited doorway holds her position',()=>{
 const {s,map,at,hero,other}=fixture();
 s.pace='marathon';s.turn=25;s.attunedGates=[other];s.gatewayLinks={[other]:'eloi'};s.expeditions=[{world:'hollow',tile:at(14),choice:0,turn:24}];
 hero.tile=at(6);hero.mp=3;s.chronoJump={goals:{worlds:2}};
 assert.deepEqual(G.heroJourneyPlan(E,s,map),{order:null,waiting:true,gate:other});
 assert.equal(watchHeroOrder(E,s,map,'balanced'),null);
 s.turn=33;assert.equal(watchHeroOrder(E,s,map,'balanced').type,'expedition');
});
