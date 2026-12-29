import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {DEFAULT_AUTO,planAutomation,cityAdvisor} from './automation.js'
import {spendingLedger,purchaseMandate} from './automation-budget.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
function fixture(){
 const l=G.newLanding(824201,{id:'sandbox',region:'aegean',victory:'sandbox',rivals:1}),map=G.campaignMap(l)
 const q=G.transition(E,l,map,{type:'settle',unit:l.units.find(x=>x.type==='settler').id});assert.equal(q.error,'');const s=G.clone(q.state),c=s.cities[0];
 s.gold=200;s.techs=G.TECHS.map(t=>t.id);const skip=new Set(s.units.map(u=>u.id));
 for(const id of [900,901,902])s.units.push({id,type:'warrior',tile:c.tile,mp:2,hp:100,xp:0,home:c.id})
 const cost=G.upgradeOffer(E,s,s.units.at(-1)).cost;
 return {s,map,c,skip,cost}
}
const configs=(c,cap,reserve=20)=>({...DEFAULT_AUTO,research:false,production:false,scouts:false,builders:false,settlers:false,envoys:false,military:true,trainMilitary:true,attack:false,patrol:false,heal:false,treasuryReserve:reserve,horizon:0,cityGovernors:{[c.id]:{mode:'governor',focus:'industry',spendCap:cap}}})
test('a city cap prevents repeated automatic purchases in the same turn even after save/reload',()=>{
 const {s,map,c,skip,cost}=fixture(),settings=configs(c,cost);
 const plan=planAutomation(E,s,map,settings,skip),paid=plan.steps.filter(a=>a.type==='upgrade-unit');
 assert.equal(paid.length,1);assert.equal(paid[0].autoBudget.cost,cost);assert.equal(plan.state.gold,s.gold-cost);
 assert.equal(spendingLedger(plan.state).byCity[c.id],cost)
 const reload=JSON.parse(JSON.stringify(plan.state)),again=planAutomation(E,reload,map,settings,skip)
 assert(!again.steps.some(a=>a.type==='upgrade-unit'));assert.equal(again.state.gold,reload.gold)
 assert.equal(spendingLedger(again.state).total,cost)
 const note=cityAdvisor(E,reload,map,c,settings,skip);assert(!note.steps.some(a=>a.type==='upgrade-unit'))
 const turn=G.transition(E,reload,map,{type:'turn'});assert.equal(turn.error,'');assert.equal(spendingLedger(turn.state).total,0)
 const next=planAutomation(E,turn.state,map,settings,skip);assert.equal(next.steps.filter(a=>a.type==='upgrade-unit').length,1)
})
test('zero city cap and global reserve block automated spending, manual orders remain under player control',()=>{
 const {s,map,c,skip,cost}=fixture();
 for(const settings of [configs(c,0),configs(c,null,s.gold-cost+1)]){
  const p=planAutomation(E,s,map,settings,skip);assert(!p.steps.some(a=>a.type==='upgrade-unit'));assert.equal(p.state.gold,s.gold)
 }
 const u=s.units.at(-1),manual=G.transition(E,s,map,{type:'upgrade-unit',unit:u.id});assert.equal(manual.error,'');assert.equal(manual.state.gold,s.gold-cost);assert.equal(spendingLedger(manual.state).total,0)
})
test('guarded paid action rejects stale quotes or a forged cap/turn without any partial change',()=>{
 const {s,map,c,cost}=fixture(),u=s.units.at(-1),permit=purchaseMandate(s,c.id,cost,{reserve:20,cap:cost});
 const a={type:'upgrade-unit',unit:u.id,autoBudget:permit};assert(permit)
 for(const bad of [{...permit,turn:s.turn-1},{...permit,cost:cost-1},{...permit,city:c.id+1},{...permit,cap:0},{...permit,reserve:s.gold}]){
  const out=G.transition(E,s,map,{...a,autoBudget:bad});assert.match(out.error,/mandate/);assert.equal(out.state,s)
 }
 const ok=G.transition(E,s,map,a);assert.equal(ok.error,'')
 const next=G.transition(E,ok.state,map,{...a,unit:s.units.at(-2).id});assert.match(next.error,/mandate/);assert.equal(next.state,ok.state)
})
test('enabled treaty purchases use the same mandate and ledger, without disabling diplomacy manually',()=>{
 const {s,map,c,skip}=fixture();s.units=s.units.filter(u=>u.id<900);s.rivals[0].cities[0].tile=G.adjacent(c.tile)[0];s.rivals[0].units=[];s.rivals[0].treaty=false;s.rivals[0].war=false;
 s.explored=[...new Set([...s.explored,s.rivals[0].cities[0].tile])];s.units.push({id:903,type:'envoy',tile:c.tile,home:c.id,mp:2})
 const settings={...configs(c,12),allowTrade:true},p=planAutomation(E,s,map,settings,skip);const order=p.steps.find(a=>a.type==='trade');assert(order);assert.equal(order.autoBudget.cost,12);assert.equal(p.state.gold,s.gold-12);assert.equal(spendingLedger(p.state).byCity[c.id],12)
 const blocked=planAutomation(E,s,map,{...configs(c,0),allowTrade:true},skip);assert(!blocked.steps.some(a=>a.type==='trade'));assert.equal(blocked.state.gold,s.gold)
 const manual=G.transition(E,s,map,{type:'trade',unit:903,rival:0,kind:'standard'});assert.equal(manual.error,'');assert.equal(manual.state.gold,s.gold-12);assert.equal(spendingLedger(manual.state).total,0)
})
