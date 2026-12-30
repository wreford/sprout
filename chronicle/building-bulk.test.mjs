import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {vowDeeds} from './vows.js'
import {ERRANDS} from './expedition-errands.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
function fixture(){
 const l=G.newLanding(824201,{id:'sandbox',region:'nile',victory:'sandbox',culture:true,expandedWorks:1,rosterVersion:5}),map=G.campaignMap(l),a=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(a.error,'')
 const s=G.clone(a.state),c=s.cities[0];s.gold=400;s.arrivalQuestRewarded=true;s.techs=['masonry','pottery','writing','currency','weaving','specialties','architecture','sailing','navigation','metallurgy'];s.research=null;
 c.project='warrior';c.production=7;c.queue=['monument','builder','fairtown'];c.pop=4;
 const tile=map.find(t=>G.geometryOf(s).distance(t.i,c.tile)>=4&&t.terrain==='grass'&&G.geometryOf(s).adjacent(t.i).some(k=>map[k].terrain==='water')).i;
 s.cities.push({...c,id:300,name:'Harbor town',tile,project:'harbor',production:8,buildings:['granary'],queue:['lighthouse','scout'],repeatProject:'scout'});
 return {s:G.freeze(s),map}
}
const plan=(s,map,reserve=0,e=E)=>G.bulkOrderPlan(e,s,map,'buildings',reserve)
const buy=(s,map,p,e=E)=>G.transition(e,s,map,{type:'bulk-order',kind:'buildings',reserve:p.reserve,quote:G.bulkOrderQuote(p)})
test('building-only bulk uses cheapest legal orders, buys multiple per city, preserves unrelated work and never overcharges',()=>{
 const {s,map}=fixture(),p=plan(s,map);assert(p.orders.length>4);assert.equal(p.reserve,0);assert(p.orders.every(q=>G.ordinaryBuilding(q.target)));assert(p.orders.every(q=>!['warrior','builder','lanterns','fairtown','mountain-pass','greatlibrary'].includes(q.target)))
 assert.deepEqual(p.orders.map(q=>q.cost),p.orders.map(q=>q.cost).sort((a,b)=>a-b))
 assert.equal(new Set(p.orders.map(q=>q.id+':'+q.target)).size,p.orders.length);assert.equal(p.total,p.orders.reduce((a,q)=>a+q.cost,0));assert(p.remaining>=0);assert(p.eligible.slice(p.orders.length).every(q=>q.cost>p.remaining))
 const result=buy(s,map,p);assert.equal(result.error,'');assert.equal(result.state.gold,p.remaining);assert.deepEqual(result.bulk,{count:p.orders.length,total:p.total});assert.equal(result.state.turn,s.turn)
 for(const q of p.orders){const c=result.state.cities.find(c=>c.id===q.id);assert(c.buildings.includes(q.target));assert(!c.queue?.includes(q.target));assert.notEqual(c.project,q.target)}
 const a=result.state.cities[0];assert.equal(a.project,'warrior');assert.equal(a.production,7);assert(a.queue.includes('builder'));assert(a.queue.includes('fairtown'));assert(!a.queue.includes('monument'));assert.deepEqual(result.state.units,s.units);
 assert.equal(s.gold,400);assert(!s.cities[0].buildings.includes('granary'))
})
test('active harbor uses its stored production, unlocks lighthouse within this same quote, and promotes unrelated queue without clearing it',()=>{
 const {s:initial,map}=fixture(),s=G.freeze({...initial,gold:1000}),p=plan(s,map),h=p.orders.find(q=>q.id===300&&q.target==='harbor'),l=p.orders.find(q=>q.id===300&&q.target==='lighthouse');assert(h&&l);assert(p.orders.indexOf(h)<p.orders.indexOf(l));
 assert.equal(h.cost,G.rushPrice(E,s,s.cities[1]));assert.equal(l.cost,G.rushPrice(E,s,{project:'lighthouse',production:0}));
 const r=buy(s,map,p);assert.equal(r.error,'');const city=r.state.cities[1];assert(city.buildings.includes('harbor'));assert(city.buildings.includes('lighthouse'));assert.equal(city.project,'scout');assert.equal(city.production,0);assert.equal(city.repeatProject,'scout')
 // A separately queued city task, already pending before a bulk quote, cannot be silently changed.
 const changed=G.clone(s);changed.cities[0].queue.push('builder');const stale=buy(changed,map,p);assert.match(stale.error,/changed/);assert.equal(stale.state,changed)
})
test('reserve, stale funds, locked prerequisites and direct unquoted actions are all enforced',()=>{
 const {s,map}=fixture(),all=plan(s,map),reserve=s.gold-all.orders[0].cost,p=plan(s,map,reserve);
 assert.equal(p.orders.length,1);assert.equal(p.remaining,reserve);assert.equal(buy(s,map,p).state.gold,reserve)
 const stale=G.clone(s);stale.gold--;assert.match(buy(stale,map,all).error,/changed/);assert.equal(buy(stale,map,all).state,stale)
 assert(G.transition(E,s,map,{type:'buy-buildings'}).error);assert.equal(plan(s,map,s.gold).orders.length,0)
 const limited=G.clone(s);limited.techs=[];const legal=plan(limited,map);assert(legal.orders.every(q=>q.target==='granary'))
})
test('ordinary paid completion shares rush policy, records chapters, inspires technology and counts real building quests/vows without a turn',async()=>{
 const {s,map}=fixture(),modified=await createEngine(source.replace('((target - stored) * 2) max 0','((target - stored) * 3) max 0')),d=G.clone(s);d.gold=10000;const frozen=G.freeze(d),p=plan(frozen,map,0,modified),q=p.orders.find(x=>x.id===frozen.cities[0].id&&x.target==='foundry');assert(q);assert.equal(q.cost,G.rushPrice(modified,frozen,{project:'foundry',production:0}));
 const r=buy(frozen,map,p,modified);assert.equal(r.error,'');assert.equal(r.state.turn,frozen.turn);assert(r.state.chapters.some(x=>x.key==='forge'));assert(G.earnedInsight(r.state,'mathematics'));assert.equal(r.state.gold,p.remaining);
 const deeds=vowDeeds(frozen,r.state,{type:'buy-buildings'},G.isMilitary);assert.equal(deeds.beams,p.orders.length);assert.equal(deeds.watch,undefined);assert.equal(ERRANDS.build.deed(null,frozen,r.state,null,{type:'buy-buildings'}),p.orders.length)
})

test('actual paid buildings fulfill a real roof-beams vow and pending building quest once; reward does not fund the quote',()=>{
 const {s,map}=fixture(),d=G.clone(s);d.gold=400;d.expeditions=[{world:'atlantis',choice:0,turn:1,tile:d.cities[0].tile,artifact:'Atlas relic',boon:{errand:{kind:'build',need:1,done:0,pays:'gold',amount:12}}}];
 const vowed=G.transition(E,G.freeze(d),map,{type:'vow',kind:'beams',size:0});assert.equal(vowed.error,'');const p=plan(vowed.state,map),r=buy(vowed.state,map,p);assert.equal(r.error,'');assert(r.state.vows.last.kept);assert.equal(r.state.expeditions[0].boon.errand.turn,r.state.turn);assert.equal(r.state.gold,p.remaining+12);assert.equal(r.state.turn,d.turn)
})
