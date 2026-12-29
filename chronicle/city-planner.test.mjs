import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {cityPlanner,cityPlannerHtml,applyCityPlan} from './city-planner.js';
const E=await createEngine(readFileSync(new URL('./game.sp',import.meta.url),'utf8'));
function start(options={}){
 const a=G.newLanding(824201,{id:'random',pace:'marathon',...options}),map=G.campaignMap(a);
 const r=G.transition(E,a,map,{type:'settle',unit:a.units.find(u=>u.type==='settler').id});
 assert.equal(r.error,'');return {s:r.state,map,id:r.state.cities[0].id};
}
function developed(){
 const {s:old,map,id}=start(),s=G.clone(old),c=s.cities[0];
 s.techs.push(...['masonry','writing','currency','pottery','bronze'].filter(t=>!s.techs.includes(t)));
 c.pop=3;c.food=9;c.production=39;c.project='builder';c.queue=['scout'];
 return {s:G.freeze(s),map,id};
}
test('strategy planner compares with existing orders and does not mutate immutable game',()=>{
 const {s,map,id}=start(),before=JSON.stringify(s),p=cityPlanner(E,s,map,id);
 assert.equal(p.horizon,12);assert(p.options.some(o=>o.id==='growth'));
 assert.equal(JSON.stringify(s),before);
 assert.deepEqual(cityPlanner(E,s,map,id),p);
 const exact=G.forecastDevelopment(E,s,map,[],12).state,c=exact.cities[0],e=G.economy(E,exact,map,c);
 assert.equal(p.base.population,c.pop);
 assert.deepEqual(p.base.rates,['food','prod','gold','science'].map(k=>e[k]));
 assert.equal(p.base.empireGold,exact.gold);
 for(const q of p.options){
  const r=applyCityPlan(E,s,map,q.orders);assert.equal(r.error,'',q.id);
  assert.equal(r.state.gold,s.gold);
  assert.equal(r.state.turn,s.turn);
  assert.equal(JSON.stringify(s),before);
 }
});
test('district plans retain current and queued production, use paced costs, and compare actual forecast',()=>{
 const {s,map,id}=developed(),p=cityPlanner(E,s,map,id,{focus:'science',horizon:24}),q=p.options.find(o=>o.id==='science');
 assert.equal(q.project,'library');assert.equal(q.cost,G.projectCost(E,s,'library'));
 assert(q.keepsCurrent);assert(q.orders.some(o=>o.type==='queue-project'&&o.project==='library'));
 const r=applyCityPlan(E,s,map,q.orders);assert.equal(r.error,'');
 const c=r.state.cities[0];assert.equal(c.workPolicy,'science');assert.equal(c.project,'builder');
 assert.deepEqual(c.queue,['scout','library']);
 assert.equal(c.production,s.cities[0].production);
 const out=G.forecastDevelopment(E,r.state,map,[],24);
 assert.equal(q.deadline,out.deadlines[id+':library']??null);
 assert(q.deadline!==null);assert(out.state.cities[0].buildings.includes('library'));
 assert.equal(q.readyQuarter,true);
 const y=G.economy(E,out.state,map,out.state.cities[0]);
 assert.deepEqual(q.after.rates,['food','prod','gold','science'].map(k=>y[k]));
 assert.deepEqual(q.changes,q.after.rates.map((v,i)=>v-p.base.rates[i]));
 assert.equal(q.goldChange,out.state.gold-p.base.empireGold);
 const actual=G.transition(E,r.state,map,{type:'turn'});assert.equal(actual.error,'');
 assert(actual.state.cities[0].project||actual.state.cities[0].buildings.includes('library'));
});
test('locked foundation and full queue never offer invalid construction; illegal compound order rolls back',()=>{
 const early=start(),p=cityPlanner(E,early.s,early.map,early.id);
 const science=p.options.find(q=>q.id==='science');assert.match(science.note,/Writing/);
 assert(!science.orders.some(q=>q.type==='project'||q.type==='queue-project'));
 const {s:initial,map,id}=developed(),s=G.clone(initial);s.cities[0].queue=Array(G.QUEUE_LIMIT).fill('scout');
 const full=G.freeze(s),q=cityPlanner(E,full,map,id).options.find(o=>o.id==='science');
 assert.match(q.note,/queue slot/);assert(!q.orders.some(o=>o.type==='queue-project'));
 const r=applyCityPlan(E,full,map,[{type:'work-policy',city:id,key:'science'},{type:'queue-project',city:id,project:'library'}]);
 assert(r.error);assert.equal(r.state,full);
});
test('planner only names visible prospective diplomatic partners and includes clear assumptions and actions',()=>{
 const {s:original,map,id}=start(),s=G.clone(original);
 for(const r of s.rivals)r.name='Unseen-hidden-rival-'+r.name;
 const a=G.freeze(s),markup=cityPlannerHtml(G,E,a,map,id,{focus:'industry',horizon:24});
 assert.match(markup,/Keep current orders/);assert.match(markup,/24 turns/);assert.match(markup,/no wars, new exploration, future diplomacy/);
 assert.match(markup,/data-do="city-planner-apply"/);assert(!markup.includes('Unseen-hidden-rival-'));
 const p=cityPlanner(E,a,map,id,{focus:'industry',horizon:24});
 assert(p.options.every((o,i)=>i===0||p.options[i-1].score>=o.score));
});
test('no planner actions after victory, before landing, or on unknown city',()=>{
 const s=G.newLanding(123),m=G.campaignMap(s);assert.equal(cityPlanner(E,s,m,-1),null);
 const {s:state,map,id}=start();assert.equal(cityPlanner(E,state,map,-1),null);
 assert.equal(cityPlanner(E,G.freeze({...state,victory:'Victory'}),map,id),null);
});
