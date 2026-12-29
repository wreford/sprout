import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'

const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
function fixture(){
 const s=G.clone(G.newLanding(824201,{id:'sandbox',region:'aegean',victory:'sandbox'})),map=G.campaignMap(s)
 const a=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id})
 assert.equal(a.error,'');const v=G.clone(a.state),c=v.cities[0],tile=c.tile
 v.gold=150;v.techs=['bronze','iron','ironworking','irrigation','masonry',...G.TECHS.map(t=>t.id)]
 v.units.push({id:201,type:'warrior',tile,mp:2,hp:66,xp:8,home:c.id},{id:202,type:'warrior',tile,mp:2,hp:79,xp:6,home:c.id},{id:203,type:'warrior',tile,mp:0,hp:100,home:c.id},{id:204,type:'warrior',tile:G.adjacent(tile)[0],mp:2,hp:100,home:c.id})
 return {s:v,map}
}
const apply=(s,map,p)=>G.transition(E,s,map,{type:'bulk-order',kind:p.kind,reserve:p.reserve,quote:G.bulkOrderQuote(p)})
test('upgrade all uses the same real unit action, preserves XP/HP, ignores spent or away units, and matches exact reviewed gold',()=>{
 const {s,map}=fixture(),p=G.bulkOrderPlan(E,s,map,'upgrade',30);assert(p.eligible.length>=2)
 const units=p.orders.map(q=>q.id);assert(units.includes(201)&&units.includes(202));assert(!units.includes(203)&&!units.includes(204))
 const r=apply(s,map,p);assert.equal(r.error,'');assert.equal(r.state.gold,p.remaining);assert.equal(r.bulk.total,p.total)
 for(const q of p.orders){const before=s.units.find(u=>u.id===q.id),after=r.state.units.find(u=>u.id===q.id);assert.equal(after.type,q.target);assert.equal(after.hp,before.hp);assert.equal(after.xp,before.xp);assert.equal(after.mp,0)}
 let sequential=s;for(const q of p.orders){const out=G.transition(E,sequential,map,{type:'upgrade-unit',unit:q.id});assert.equal(out.error,'');sequential=out.state}
 assert.deepEqual(r.state,sequential)
 const stale=G.clone(s);stale.gold--;const fail=apply(stale,map,p);assert.match(fail.error,/changed/);assert.equal(fail.state,stale)
 assert.equal(s.gold,150)
})
test('reserve caps bulk upgrades; a poor treasury or unknown type cannot spend and an old state remains unchanged',()=>{
 const {s,map}=fixture();const all=G.bulkOrderPlan(E,s,map,'upgrade',0);assert(all.orders.length>=2)
 const reserve=s.gold-all.orders[0].cost,p=G.bulkOrderPlan(E,s,map,'upgrade',reserve);assert.equal(p.orders.length,1);assert.equal(p.remaining,reserve)
 const out=apply(s,map,p);assert.equal(out.error,'');assert.equal(out.state.gold,reserve)
 const none=G.bulkOrderPlan(E,s,map,'upgrade',s.gold);assert.equal(none.orders.length,0);assert.equal(apply(s,map,none).state,s)
 assert.equal(G.bulkOrderPlan(E,s,map,'nope').orders.length,0)
})
test('rush all funds eligible unfinished projects and ignores projects already finishing next turn; exact preview, atomic confirmation',()=>{
 const {s,map}=fixture(),c=s.cities[0];s.gold=500;c.project='builder';c.production=0
 const neighbor=G.adjacent(c.tile).find(k=>k!==c.tile&&map[k].terrain!=='water');assert(neighbor!==undefined)
 s.cities.push({...c,id:200,name:'Test city',tile:neighbor,project:'scout',production:0})
 const other=G.adjacent(c.tile).find(k=>k!==neighbor&&map[k].terrain!=='water');s.cities.push({...c,id:300,name:'Next turn',tile:other,project:'scout',production:G.projectCost(E,s,'scout')-1})
 const p=G.bulkOrderPlan(E,s,map,'rush',100);assert(p.orders.some(q=>q.id===c.id));assert(p.orders.some(q=>q.id===200));assert(!p.eligible.some(q=>q.id===300))
 const out=apply(s,map,p);assert.equal(out.error,'');assert.equal(out.state.gold,p.remaining)
 for(const q of p.orders){const n=out.state.cities.find(u=>u.id===q.id);assert.equal(n.production,G.projectCost(E,s,n.project))}
 assert.equal(out.state.cities.find(q=>q.id===300).production,s.cities.find(q=>q.id===300).production)
 const changed=G.clone(s);changed.cities[0].project='warrior';assert.match(apply(changed,map,p).error,/changed/)
})

test('single and bulk rush share editable Sprout cost, with identical previews and legacy fallback',async()=>{
 const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),modified=await createEngine(source.replace('((target - stored) * 2) max 0','((target - stored) * 3) max 0'));
 const {s,map}=fixture();s.gold=500;s.cities[0].project='builder';s.cities[0].production=0;
 const p=G.bulkOrderPlan(modified,s,map,'rush',0),q=p.orders.find(x=>x.id===s.cities[0].id);assert(q);assert.equal(q.cost,G.rushPrice(modified,s,s.cities[0]));assert.equal(q.cost,3*G.projectCost(modified,s,'builder'));
 const r=G.transition(modified,s,map,{type:'bulk-order',kind:'rush',reserve:0,quote:G.bulkOrderQuote(p)});assert.equal(r.error,'');assert.equal(r.state.gold,p.remaining)
 const old=await createEngine(source.replace('rush-price : [target stored | ((target - stored) * 2) max 0]',''));assert.equal(G.rushPrice(old,s,s.cities[0]),2*G.projectCost(old,s,'builder'))
})
