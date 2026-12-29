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
const configs=(c,cap,reserve=20)=>({...DEFAULT_AUTO,research:false,production:false,scouts:false,builders:false,settlers:false,military:true,trainMilitary:true,attack:false,patrol:false,heal:false,treasuryReserve:reserve,horizon:0,cityGovernors:{[c.id]:{mode:'governor',focus:'industry',spendCap:cap}}})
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
 s.explored=[...new Set([...s.explored,s.rivals[0].cities[0].tile])];s.techs.push('currency')
 const settings={...configs(c,12),allowTrade:true},p=planAutomation(E,s,map,settings,skip);const order=p.steps.find(a=>a.type==='trade');assert(order);assert.equal(order.autoBudget.cost,12);assert(p.state.gold>=s.gold-12);assert.equal(spendingLedger(p.state).byCity[c.id],12)
 const blocked=planAutomation(E,s,map,{...configs(c,0),allowTrade:true},skip);assert(!blocked.steps.some(a=>a.type==='trade'));assert(blocked.state.gold>=s.gold)
 const manual=G.transition(E,s,map,{type:'trade',rival:0,kind:'standard'});assert.equal(manual.error,'');assert.equal(manual.state.gold,s.gold-12);assert.equal(spendingLedger(manual.state).total,0)
})

test('inherit follows empire orders without bypassing a saved local spending cap',()=>{
 const {s,map,c,skip,cost}=fixture();
 const settings=configs(c,cost);
 settings.cityGovernors[c.id].mode='inherit';
 const p=planAutomation(E,s,map,settings,skip);
 assert.equal(p.steps.filter(a=>a.type==='upgrade-unit').length,1)
 const reload=JSON.parse(JSON.stringify(p.state)),again=planAutomation(E,reload,map,settings,skip);
 assert.equal(again.steps.filter(a=>a.type==='upgrade-unit').length,0);
 assert.equal(reload.gold,again.state.gold)
 const noGlobal={...settings,treasuryReserve:undefined,cityGovernors:{[c.id]:{mode:'inherit',spendCap:0}}};
 assert(!planAutomation(E,s,map,noGlobal,skip).steps.some(a=>a.type==='upgrade-unit'))
})

test('advisor forecasts actual mandate spending and respects explicit manual units',()=>{
 const {s,map,c,skip,cost}=fixture(),settings=configs(c,cost);
 s.units.find(u=>u.id===900).autoOrder=false;
 const saved=JSON.stringify(s),preview=cityAdvisor(E,s,map,c,settings,skip),plan=planAutomation(E,s,map,settings,skip,{900:false});
 assert.equal(JSON.stringify(s),saved);assert.deepEqual(preview.steps,plan.steps)
 assert(!preview.steps.some(o=>o.unit===900));assert.equal(preview.budget.available,cost);assert.equal(preview.remaining,0);
 assert.equal(preview.state.gold,s.gold-cost);
 assert(!cityAdvisor(E,s,map,c,{...settings,trainMilitary:false},skip).steps.some(o=>o.type==='upgrade-unit'));
 assert(preview.rationale.length>0)
})

test('city governor holds the manual queue instead of silently taking over from an invalid active project',()=>{
 const {s,map,c,skip}=fixture(),settings=configs(c,0);
 c.project='granary';c.buildings.push('granary');c.queue=['market'];c.production=0;
 assert(G.availableProject(s,c,'market',map));assert(!G.availableProject(s,c,'granary',map));
 const p=planAutomation(E,s,map,settings,skip);
 assert(!p.steps.some(o=>o.type==='project'&&o.city===c.id));
 const preview=cityAdvisor(E,s,map,c,settings,skip);
 assert.equal(preview.committed,'market');assert.match(preview.rationale,/existing/);
 const n=G.transition(E,p.state,map,{type:'turn'});assert.equal(n.error,'');
 assert(n.state.cities[0].project==='market'||n.state.cities[0].buildings.includes('market'))
})

test('a delegated merchant favour secures the sole treaty without paying for the same agreement',()=>{
 let f=null;
 for(const seed of [824201,501,77,502]){
  const l=G.newLanding(seed,{id:'sandbox',size:'huge',rivals:1,pace:'standard',cityStateDensity:'dense'}),map=G.campaignMap(l);
  const s=G.clone(G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state);
  const partner=s.cityStates.find(c=>G.cityStateSpecialty(s,map,c)==='merchant');if(!partner)continue;
  f={s,map,partner};break
 }
 assert(f);const {s,map,partner}=f,c=s.cities[0],r=s.rivals[0];
 s.explored=[...new Set([...s.explored,partner.tile,r.cities[0].tile])].sort((a,b)=>a-b);r.war=false;r.defeated=false;r.unavailable=false;r.treaty=false;r.units=[];s.gold=200;s.techs.push('currency');
 s.cityStatePacts=[partner.id];s.cityStateQuests={[partner.id]:[{type:'learn',key:'writing',from:0,need:1,done:1}]};
 assert.equal(G.cityStateFavourOrder(E,s,map)?.id,partner.id);
 const p=planAutomation(E,s,map,{...DEFAULT_AUTO,scouts:false,builders:false,allowTrade:true,treasuryReserve:20});
 assert(p.steps.some(o=>o.type==='city-state-favour'));assert(!p.steps.some(o=>o.type==='trade'));
 assert(G.activeTreaty(p.state.rivals[0]));assert.equal(spendingLedger(p.state).total,0);
})

test('manual and governed campaigns both progress over 12 real turns, with a persistent reserve and read-only matching preview',()=>{
 const l=G.newLanding(8319,{id:'sandbox',region:'aegean',victory:'sandbox',rivals:2,pace:'standard'}),map=G.campaignMap(l);
 const initial=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state;
 let manual=initial,auto=initial,executed=0;
 for(let n=0;n<12;n++){
  const c=auto.cities[0],settings={...DEFAULT_AUTO,production:true,train:true,scouts:true,builders:true,military:true,patrol:true,heal:true,trainMilitary:true,allowTrade:true,treasuryReserve:20,horizon:0,cityGovernors:{[c.id]:{mode:'governor',focus:'industry',spendCap:25}}};
  const p=planAutomation(E,auto,map,settings);executed+=p.steps.length;
  assert(p.steps.filter(o=>o.autoBudget).every(o=>o.autoBudget.reserve===20));
  assert(spendingLedger(p.state).byCity[c.id]===undefined||spendingLedger(p.state).byCity[c.id]<=25);
  if(p.steps.some(o=>o.autoBudget))assert(p.state.gold>=20);
  const a=G.transition(E,p.state,map,{type:'turn'}),m=G.transition(E,manual,map,{type:'turn'});
  assert.equal(a.error,'');assert.equal(m.error,'');auto=JSON.parse(JSON.stringify(a.state));manual=m.state
 }
 assert.equal(auto.turn,initial.turn+12);assert.equal(manual.turn,auto.turn);assert(executed>0);
 assert(auto.cities[0].buildings.length>=manual.cities[0].buildings.length);
})

test('paid independent city compacts never bypass the reserve or city cap; free requests remain free',()=>{
 const l=G.newLanding(824201,{id:'sandbox',size:'huge',rivals:1,pace:'standard',cityStateDensity:'dense'}),map=G.campaignMap(l);
 const s=G.clone(G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state),c=s.cities[0],partner=s.cityStates[0];
 s.explored=[...new Set([...s.explored,partner.tile])].sort((a,b)=>a-b);s.gold=200;s.cities[0].buildings=[];s.rivals[0].war=true;
 const offer=G.cityStateOffer(s,partner.id);assert(offer.cost>0);
 const settings={...DEFAULT_AUTO,scouts:false,builders:false,allowTrade:true,treasuryReserve:20,cityGovernors:{[c.id]:{mode:'inherit',spendCap:0}}};
 const blocked=planAutomation(E,s,map,settings);assert(!blocked.steps.some(o=>o.type==='city-state-pact'));assert.equal(blocked.state.gold,s.gold)
 const allow={...settings,cityGovernors:{[c.id]:{mode:'inherit',spendCap:offer.cost}}},p=planAutomation(E,s,map,allow);
 const order=p.steps.find(o=>o.type==='city-state-pact');assert(order?.autoBudget);assert.equal(order.autoBudget.cost,offer.cost);assert.equal(spendingLedger(p.state).byCity[c.id],offer.cost);
 const forged=G.transition(E,s,map,{...order,autoBudget:{...order.autoBudget,cap:0}});assert(forged.error);assert.equal(forged.state,s)
 const manual=G.transition(E,s,map,{type:'city-state-pact',id:partner.id});assert.equal(manual.error,'');assert.equal(spendingLedger(manual.state).total,0);
 // A free compact remains legal even when the treasury is below reserve.
 for(const key of ['market','library','granary','workshop'])c.buildings.push(key);
 assert.equal(G.cityStateOffer(s,partner.id).cost,0);s.gold=10;
 const free=planAutomation(E,s,map,settings);assert(free.steps.some(o=>o.type==='city-state-pact'&&!o.autoBudget));assert.equal(free.state.gold,10);assert.equal(spendingLedger(free.state).total,0)
})

test('a visible hostile near a city moves permitted defense ahead of buying a peaceful treaty',()=>{
 const l=G.newLanding(824201,{id:'sandbox',region:'aegean',victory:'sandbox',rivals:2}),map=G.campaignMap(l);
 const s=G.clone(G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state),c=s.cities[0];
 const geo=G.geometryOf(s),target=geo.adjacent(c.tile).find(k=>!['water','mountain'].includes(map[k].terrain));
 assert.notEqual(target,undefined)
 s.gold=200;s.techs.push('currency');s.rivals[0].war=true;s.rivals[0].units=[{id:999,type:'warrior',tile:target,mp:2,hp:30}];
 s.rivals[1].war=false;s.rivals[1].treaty=false;s.rivals[1].units=[];s.explored=[...new Set([...s.explored,target,s.rivals[1].cities[0].tile])].sort((a,b)=>a-b);
 s.units.push({id:998,type:'warrior',tile:c.tile,mp:2,hp:100,xp:0,home:c.id});
 const settings={...DEFAULT_AUTO,scouts:false,builders:false,military:true,attack:true,patrol:true,allowTrade:true,treasuryReserve:20,horizon:0,cityGovernors:{[c.id]:{mode:'governor',focus:'military',spendCap:25}}};
 const p=planAutomation(E,s,map,settings),military=p.steps.findIndex(o=>o.unit===998),trade=p.steps.findIndex(o=>o.type==='trade');
 assert(military>=0&&trade>military,JSON.stringify(p.steps));
 assert(cityAdvisor(E,s,map,c,settings).defenseFirst)
})
