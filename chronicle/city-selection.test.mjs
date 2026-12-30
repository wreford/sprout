import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {citySelectionFacts,citySelectionHtml} from './city-selection.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const l=G.newLanding(824201,{id:'sandbox',region:'nile',size:'compact',pace:'marathon',rivals:1}),map=G.campaignMap(l);
const settled=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state;
const fixture=(project,stock=0)=>{const s=G.clone(settled),c=s.cities[0];s.techs=G.TECHS.map(t=>t.id);c.project=project;c.production=stock;c.queue=['scout','granary'];c.repeatProject='scout';return {s,c,e:G.economy(E,s,map,c)}};
const html=q=>citySelectionHtml(q,{yieldHtml:'<div class="yield-strip">Actual yields</div>',governorHtml:'<button data-do="city-governor">Governor</button>'});
test('a short project is the production action itself, with exact quote, growth ETA and queue context',()=>{
 const {s,c,e}=fixture('builder',12),before=JSON.stringify(s),q=citySelectionFacts(E,s,map,c,e),cost=G.projectCost(E,s,c.project),eta=G.projectEstimate(E,c.production,e.prod,cost);
 assert.equal(q.title,'Builder');assert.equal(q.cost,cost);assert.equal(q.stock,12);assert.equal(q.left,cost-12);assert.equal(q.eta,eta.turns===1?'Next turn':'~'+eta.turns+' turns');
 assert.equal(q.queueText,'2 queued');assert.match(q.queueDetail,/Scout, Granary.*Repeat Scout/);
 const h=html(q);assert(h.includes('12 / '+cost));assert.match(h,/Production: Training Builder/);assert.match(h,/2 queued/);assert.equal((h.match(/data-do="project-dialog"/g)||[]).length,1);assert.equal((h.match(/class="yield-strip"/g)||[]).length,1);assert.match(h,/city-governor/);assert.equal(JSON.stringify(s),before);
});
test('a long project shows actual stock/target and an honest next-turn completion or bounded forecast',()=>{
 const {s,c,e}=fixture('broadcast',38),q=citySelectionFacts(E,s,map,c,e);assert.equal(q.title,'National Broadcast Network');assert(q.cost>q.stock);assert.match(html(q),/National Broadcast Network/);
 c.production=q.cost-1;const soon=citySelectionFacts(E,s,map,c,e);assert.equal(soon.eta,'Next turn');assert.equal(soon.left,1);
 c.production=0;const stalled=citySelectionFacts(E,s,map,c,{...e,prod:0});assert.equal(stalled.eta,'Stalled');
 const beyond=citySelectionFacts(E,s,map,c,{...e,prod:1});assert.equal(beyond.eta,'120+ turns');
});
test('idle or unavailable production and stalled or capped growth never invent an ETA or meter',()=>{
 const {s,c,e}=fixture(null);c.food=0;c.pop=10;c.queue=[];delete c.repeatProject;
 const idle=citySelectionFacts(E,s,map,c,{...e,food:0});assert.equal(idle.hasProject,false);assert.equal(idle.growth,'Growth stalled');assert(!Object.hasOwn(idle,'eta'));assert(!html(idle).includes('--city-build-pct'));assert.match(html(idle),/Choose production/);
 c.project='broadcast';s.techs=[];const blocked=citySelectionFacts(E,s,map,c,e);assert.equal(blocked.hasProject,false);assert.match(html(blocked),/Current project unavailable/);
 c.pop=12;assert.equal(citySelectionFacts(E,s,map,c,e).growth,'Max population');
});
test('selected city exact forecast agrees with actual model production transition and current food',()=>{
 const {s,c,e}=fixture('builder');const q=citySelectionFacts(E,s,map,c,e);assert.equal(q.foodRate,e.food);assert.equal(q.foodStock,c.food);
 let current=s;
 for(let i=1;i<=Math.min(3,q.eta==='Next turn'?1:3);i++){
  const old=current.cities[0],rate=G.economy(E,current,map,old).prod,expected=E.run('production',[old.production,rate,G.projectCost(E,current,old.project)]);
  const out=G.transition(E,current,map,{type:'turn'});assert.equal(out.error,'');const next=out.state.cities[0];assert.equal(next.production,expected[1]);current=out.state;if(expected[0])break;
 }
});
