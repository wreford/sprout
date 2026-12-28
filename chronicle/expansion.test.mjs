import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {settlementOpportunity,chooseDevelopment,planAutomation,DEFAULT_AUTO} from './automation.js';import {productionChoices} from './automation-policy.js';import {watchStart,watchStep} from './watch-model.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
function fresh(){const a=watchStart(E,824201,{scenario:{id:'industry',rivals:1,region:'andes',victory:'sandbox'}}),s=G.clone(a.state);s.units=s.units.filter(u=>u.type!=='settler');s.cities[0].project=null;s.cities[0].production=24;s.explored=a.map.map(t=>t.i);return {s,map:a.map}}
test('settlement investment uses known accessible land, respects hostile range and leaves state untouched',()=>{
 const {s,map}=fresh(),c=s.cities[0],before=G.clone(s),site=settlementOpportunity(E,s,map,c);
 assert(site);assert(site.cost<=12);assert(G.distance(c.tile,site.tile)>=3);assert(s.explored.includes(site.tile));assert(!['water','mountain'].includes(map[site.tile].terrain));assert(G.owners(s)[site.tile]<=0);assert.deepEqual(s,before);
 const choices=productionChoices(E,s,c,Object.entries(G.PROJECTS).filter(([k])=>G.availableProject(s,c,k)),{train:true,trainMilitary:true});
 const plan=chooseDevelopment(E,s,map,choices,{focus:'military',horizon:8});assert(plan.alternatives.some(q=>q.order.project==='settler'&&q.site));
 const blind=G.clone(s);blind.explored=[c.tile];assert.equal(settlementOpportunity(E,blind,map,c),null);assert(!chooseDevelopment(E,blind,map,choices,{focus:'military',horizon:0}).alternatives.some(q=>q.order.project==='settler'));
 s.rivals[0].war=true;s.rivals[0].units=[{id:999,type:'warrior',tile:site.tile,mp:2,hp:100}];const safe=settlementOpportunity(E,s,map,c);assert(!safe||G.distance(safe.tile,site.tile)>2);
});
test('existing or queued settlers prevent duplicate automated training, manual production still allowed',()=>{
 const {s}=fresh(),c=s.cities[0],projects=[['settler',G.PROJECTS.settler]];
 assert.equal(productionChoices(E,s,c,projects,{train:true}).length,1);c.queue=['settler'];assert.equal(productionChoices(E,s,c,projects,{train:true}).length,0);assert(G.availableProject(s,c,'settler'));c.queue=[];
 s.units.push({id:999,type:'settler',tile:c.tile,mp:2});assert.equal(productionChoices(E,s,c,projects,{train:true}).length,0);
});
test('military and science Watch campaigns actually expand by turn 31 without fabricated cities',()=>{
 for(const [seed,focus] of [[824201,'military'],[825190,'science']]){
  const a=watchStart(E,seed,{scenario:{id:'industry',rivals:1,region:'andes',victory:'sandbox'}});let s=a.state;
  for(let n=0;n<30;n++)s=watchStep(E,s,a.map,focus).state;
  assert(s.cities.length>=2,focus);assert(s.cities.some(c=>c.founded>1));assert(s.rivals[0].cities.length>=2);
  assert.equal(a.state.cities.length,1);assert.equal(s.turn,31)
 }
});

test('specialty automation counts each actual order and never produces NaN',()=>{
 const {s,map}=fresh(),c=s.cities[0];s.units=[{id:999,type:'warrior',tile:c.tile,home:c.id,mp:2,xp:6,hp:100}];
 const settings={...DEFAULT_AUTO,military:true,trainMilitary:true,patrol:true,scouts:false,builders:false};
 const p=planAutomation(E,s,map,settings);assert(p.steps.some(a=>a.type==='specialize'));assert.equal(p.counts.specialize,1);assert(Object.values(p.counts).every(Number.isFinite));assert.equal(s.units[0].specialty,undefined);
});
