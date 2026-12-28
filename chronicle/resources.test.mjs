import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {unitOrder,DEFAULT_AUTO,settlementSupplyProspect,diplomaticOpportunity,chooseDevelopment} from './automation.js';
import {productionChoices} from './automation-policy.js';
import {collectWatchEvents,sceneRecipe,watchStart,watchStep} from './watch-model.js';
import {atlasMoments,ATLAS_SCENES} from './atlas-scenes.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
function fixture(){
 const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:'grass',resource:'',site:false}));
 s.campaign={version:2,freeplay:true};s.explored=map.map(t=>t.i);s.techs=[];s.units=[];s.gold=50;s.research=null;s.improvements={};
 for(const r of s.rivals){r.units=[];r.techs=[];r.research=null;r.treaty=false;r.war=false;r.explored=map.map(t=>t.i)}
 const [a,b,c]=[s.cities[0],s.rivals[0].cities[0],s.rivals[1].cities[0]],ore=G.adjacent(a.tile)[0],fish=G.adjacent(b.tile)[0],far=G.around(b.tile,2).find(k=>G.distance(k,b.tile)===2),gems=G.adjacent(c.tile)[0];
 Object.assign(map[a.tile],{resource:'grain'});s.improvements[a.tile]='farm';
 Object.assign(map[ore],{resource:'ore',terrain:'hill'});
 Object.assign(map[b.tile],{resource:'ore',terrain:'hill'});s.improvements[b.tile]='mine';
 Object.assign(map[fish],{resource:'fish',terrain:'water'});
 Object.assign(map[far],{resource:'fish',terrain:'water'});
 Object.assign(map[c.tile],{resource:'ore',terrain:'hill'});s.improvements[c.tile]='mine';
 Object.assign(map[gems],{resource:'gems',terrain:'desert'});s.improvements[gems]='trade';
 return {s,map,a,b,c,ore,fish,far,gems}
}
const pact=(s,j)=>{s.rivals[j].treaty=true;s.rivals[j].tradeType='resources';s.rivals[j].tradeSince=s.turn};
test('actual territory and improvements connect resources; fish need a nearby coastal city',()=>{
 const {s,map,a,b,ore,fish,far}=fixture(),own=G.owners(s);
 assert.deepEqual(G.resourceStocks(s,map,own).slice(0,3),[[1,0,0,0],[0,1,1,0],[0,0,1,1]]);
 assert(!G.resourceConnected(s,map,ore,own));assert(G.resourceConnected(s,map,fish,own));assert(!G.resourceConnected(s,map,far,own));
 s.units=[{id:9400,type:'builder',tile:ore,mp:2}];const q=G.transition(E,s,map,{type:'improve',unit:9400});
 assert.equal(q.error,'');assert.equal(q.state.improvements[ore],'mine');assert.equal(G.resourceStocks(q.state,map)[0][2],1);assert.equal(s.improvements[ore],undefined);
 // A lost or neutralized connected mine is not an endlessly duplicated inventory.
 const lost=G.clone(q.state);lost.cities[0].tile=G.id(1,16);
 assert.equal(G.resourceStocks(lost,map)[0][2],0);
});
test('resource accords import missing types once, pay for actual exports and follow changing territory',()=>{
 const {s,map,b}=fixture();pact(s,0);
 assert.deepEqual(G.supplyOffer(E,s,map,0).imports,['fish','ore']);
 assert.deepEqual(G.supplyOffer(E,s,map,0).exports,['grain']);
 assert.deepEqual(G.supplyNetwork(E,s,map),[2,3,2,0]);
 const perspective=G.rivalPerspective(s,0);
 assert.deepEqual(G.supplyNetwork(E,perspective,map),[2,0,3,0]); // grain in, fish and ore out
 pact(s,1);
 assert.deepEqual(G.supplyNetwork(E,s,map),[2,3,6,0]);
 assert.deepEqual(G.supplyOffer(E,s,map,1).shared,['ore']);
 assert.deepEqual(G.supplyOffer(E,s,map,1).imports,['gems']);
 assert.deepEqual(G.supplyOffer(E,s,map,1).total,[0,0,4,0]);
 s.rivals[0].war=true;assert.deepEqual(G.supplyNetwork(E,s,map),[0,3,4,0]);
 s.rivals[0].war=false;s.rivals[0].cities[0].tile=G.id(0,16); // original ore/fish are lost
 assert.deepEqual(G.supplyNetwork(E,s,map),[0,3,6,0]);
 const oldSource=src.split('-- Connected supplies from actual borders.')[0];E.replaceSource(oldSource);
 try{assert.deepEqual(G.supplyNetwork(E,s,map),[0,3,6,0])}finally{E.replaceSource(src)}
});
test('real resource treaty applies to city, forecast and both parties, and its illustrated history survives war',()=>{
 const {s,map,b}=fixture();s.units=[{id:9401,type:'envoy',tile:G.adjacent(b.tile)[0],mp:2}];
 const result=G.transition(E,s,map,{type:'trade',unit:9401,rival:0,kind:'resources'});
 assert.equal(result.error,'');assert.equal(result.state.gold,38);assert.equal(G.treatyKind(result.state.rivals[0]),'resources');
 assert.deepEqual(result.state.resourceAccord,{turn:s.turn,partner:s.rivals[0].name});
 assert.equal(G.rivalPerspective(result.state,0).resourceAccord.partner,'Northstar');
 assert.equal(s.resourceAccord,undefined);
 const no=G.clone(result.state);no.rivals[0].treaty=false;
 const eco=G.economy(E,result.state,map,result.state.cities[0]),base=G.economy(E,no,map,no.cities[0]);
 assert.deepEqual([eco.food-base.food,eco.prod-base.prod,eco.gold-base.gold,eco.science-base.science],[2,3,2,0]);
 const view=G.economyView(E,result.state,map);assert.deepEqual(view.get(result.state.cities[0]),eco);
 const projection=G.forecastDevelopment(E,result.state,map,[],1).state,actual=G.transition(E,result.state,map,{type:'turn'}).state;
 assert.equal(projection.cities[0].production,actual.cities[0].production);assert.equal(projection.cities[0].food,actual.cities[0].food);
 const event=collectWatchEvents(s,result.state,map).find(q=>q.kind==='resource-accord');assert(event);assert.match(event.detail,/fish, ore/);assert.match(event.detail,/grain/);
 assert.equal(sceneRecipe(event,result.state).atlas,'resource-accord');assert.equal(sceneRecipe(event,result.state).variant,3);
 assert(existsSync(new URL('art/'+ATLAS_SCENES['resource-accord'].file,import.meta.url)));
 const war=G.transition(E,result.state,map,{type:'war',rival:0});assert.equal(war.error,'');assert.equal(G.supplyNetwork(E,war.state,map),null);
 assert(atlasMoments(JSON.parse(JSON.stringify(war.state))).includes('resource-accord'));
});
test('shared envoy policy weighs actual supplies and infrastructure, builders seek first connected deposits',()=>{
 const {s,map,a,b,ore,fish}=fixture();map[fish].resource=''; // only ore from partner
 s.cities[0].buildings=['library'];s.units=[{id:9402,type:'envoy',tile:G.adjacent(b.tile)[0],mp:2}];
 assert.equal(G.bestTreaty(E,s,map,0,'industry').kind,'resources');assert.equal(G.bestTreaty(E,s,map,0,'science').kind,'knowledge');
 const settings={...DEFAULT_AUTO,envoys:true,allowTrade:true};
 assert.equal(unitOrder(E,s,map,s.units[0],'industry',null,settings).kind,'resources');
 const other=G.clone(s);delete other.improvements[b.tile];
 assert.notEqual(G.bestTreaty(E,other,map,0,'industry').kind,'resources');
 // A nearby deposit is more valuable than building a redundant ordinary farm.
 const home=G.adjacent(a.tile).find(k=>k!==ore&&G.distance(k,ore)===1);
 assert(Number.isInteger(home));const builder={id:9403,type:'builder',tile:home,mp:2};s.units=[builder];
 const order=unitOrder(E,s,map,builder,'industry');assert.equal(order.type,'move');assert.equal(order.tile,ore);
});

test('settlement resource prospect values only discovered unclaimed access, never rival deposits or imaginary fish',()=>{
 const {s,map,a,b}=fixture(),site=G.id(7,13),ore=G.adjacent(site)[0],fish=G.around(site,2).find(k=>G.distance(site,k)===2);
 map[ore].resource='ore';map[ore].terrain='hill';map[fish].resource='fish';map[fish].terrain='water';
 assert.deepEqual(settlementSupplyProspect(E,s,map,site),{resources:['ore'],value:8});
 const blind=G.clone(s);blind.explored=blind.explored.filter(k=>k!==ore);assert.deepEqual(settlementSupplyProspect(E,blind,map,site),{resources:[],value:0});
 s.rivals[0].cities[0].tile=ore;assert.deepEqual(settlementSupplyProspect(E,s,map,site),{resources:[],value:0});
});

test('envoy training is a genuine investment in known reachable future treaty income',()=>{
 const {s,map,a,b}=fixture();s.techs=['currency'];s.gold=50;s.cities[0].project=null;
 // A contacted partner is reachable within two hexes of its city.
 const near=G.id(3,6);s.cities[0].tile=near;
 const option=diplomaticOpportunity(E,s,map,s.cities[0],'industry');assert(option);assert(option.value>0);assert(option.cost<=20);
 const choices=productionChoices(E,s,s.cities[0],[['envoy',G.PROJECTS.envoy]],{train:true});
 const settings={...DEFAULT_AUTO,production:true,train:true,envoys:true,allowTrade:true,horizon:0,focus:'industry'};
 const plan=chooseDevelopment(E,s,map,choices,settings);assert.equal(plan.choice.order.project,'envoy');assert.equal(plan.choice.trade.kind,option.kind);
 assert.equal(chooseDevelopment(E,s,map,choices,{...settings,allowTrade:false}).choice,null);
 const blind=G.clone(s);blind.explored=[near];assert.equal(diplomaticOpportunity(E,blind,map,blind.cities[0]),null);assert.equal(chooseDevelopment(E,blind,map,choices,settings).choice,null);
});

test('a legacy seeded Watch campaign retains its useful resource accord after opening expansion',()=>{
 const a=watchStart(E,825190,{scenario:{id:'industry',region:'mekong',rivals:1,victory:'sandbox',difficulty:'easy'}});let s=G.clone(a.state),event=null;delete s.gateSites;delete s.openingTechBase;delete s.fieldFinds;const legacyMap=G.campaignMap(s);
 for(let i=0;i<20&&!event;i++){const result=watchStep(E,s,legacyMap,'commerce');s=result.state;event=result.events.find(q=>q.kind==='resource-accord')}
 assert(event);assert.equal(s.turn,13);assert.equal(event.title,'Resource accord with Zhou');
 assert.deepEqual(G.supplyNetwork(E,s,legacyMap),[0,3,3,0]);assert(s.resourceAccord);assert.equal(s.cities.length,2);
 assert.equal(a.state.resourceAccord,undefined);assert.equal(a.state.turn,1);
});

test('the revised opening still produces a useful negotiated accord in a real campaign',()=>{
 const a=watchStart(E,825190,{scenario:{id:'industry',region:'mekong',rivals:1,victory:'sandbox',difficulty:'easy'}});let s=a.state,event=null;
 for(let i=0;i<20&&!event;i++){const result=watchStep(E,s,a.map,'commerce');s=result.state;event=result.events.find(q=>q.kind==='resource-accord')}
 assert(event);assert.equal(s.turn,12);assert.equal(event.title,'Resource accord with Zhou');
 assert.deepEqual(G.supplyNetwork(E,s,a.map),[0,3,3,0]);assert(s.resourceAccord);assert.equal(s.cities.length,3);
 assert(G.allFinds(s).some(q=>q.kind==='council'&&q.resolved===1));
 assert.equal(a.state.resourceAccord,undefined);assert.equal(a.state.turn,1)
});

test('resource income is part of the actual forecast cache and live editable Sprout rules',()=>{
 const {s,map,b}=fixture();pact(s,0);s.cities[0].project=null;
 const cache=new Map(),withOre=G.forecastDevelopment(E,s,map,[],1,cache).state;
 const lost=G.clone(s);delete lost.improvements[b.tile];
 const withoutOre=G.forecastDevelopment(E,lost,map,[],1,cache).state,uncached=G.forecastDevelopment(E,lost,map,[],1,new Map()).state;
 assert.deepEqual(withoutOre,uncached);assert.equal(withOre.cities[0].production-withoutOre.cities[0].production,3);
 const immutable=G.freeze(s),view=G.economyView(E,immutable,map),base=view.get(immutable.cities[0]);
 E.replaceSource(src.replace('grain * 2 + (fish * 2), ore * 3','grain * 2 + (fish * 2), ore * 5'));
 try{
  assert.equal(view.get(immutable.cities[0]).prod,base.prod+2);
  assert.equal(G.supplyNetwork(E,immutable,map)[1],5);
 }finally{E.replaceSource(src)}
 assert.equal(view.get(immutable.cities[0]).prod,base.prod);
});
