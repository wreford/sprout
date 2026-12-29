import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {atlasJourneyStatus,atlasCompactJourney} from './atlas-journey.js';import {atlasMoments} from './atlas-scenes.js';import {turnHeadline} from './headline.js';import {watchStart,watchStep} from './watch-model.js';import {endTurn,travelToGate} from './turn-flow.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),hero=s=>s.units.find(u=>u.type==='traveler');
function begin(o={}){let s=G.newLanding(824201,{id:'random',size:'compact',pace:'standard',victory:'gateway',...o});const map=G.campaignMap(s);s=G.clone(G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state);s.rivals.forEach(r=>{r.units=[]});s.arrivalQuestRewarded=true;return {s,map}}
const turn=(s,map)=>{const r=G.transition(E,G.freeze(G.clone(s)),map,{type:'turn'});assert.equal(r.error||'','');return G.clone(r.state)};
function crossed(s,map,n){const {distance}=G.geometryOf(s),home=G.originTile(s),sites=map.filter(t=>t.site).map(t=>t.i).sort((a,b)=>distance(b,home)-distance(a,home)).slice(0,n);s.explored=map.map(t=>t.i);s.attunedGates=sites;s.gatewayLinks=Object.fromEntries(sites.map((k,i)=>[k,G.DIMENSIONS[i].id]));s.expeditions=sites.map((k,i)=>({world:G.DIMENSIONS[i].id,tile:k,choice:0,artifact:'x',turn:1}));return sites}
test('new campaigns have the stages; older ones, version one and The Twelve Doorways keep their own goal',()=>{
 for(const id of ['random','river','industry','sandbox'])assert(G.staged(G.newLanding(5,{id})),id);assert(!G.staged(G.newLanding(5,{id:'gateway'})));assert(!G.staged(G.newLanding(5)));
 const {s,map}=begin(),old=G.clone(s);delete old.campaign.gate;for(const q of [s,old]){crossed(q,map,3);q.techs=['irrigation','masonry','writing','sailing','currency'];q.cities.push({...G.clone(q.cities[0]),id:901},{...G.clone(q.cities[0]),id:902})}
 assert.equal(G.campaignOutcome(E,old,map),'Gateway victory');assert.equal(G.campaignProgress(E,old,map).find(p=>p.name==='Gateway').goals.length,3);assert.equal(G.campaignOutcome(E,s,map),'');assert.equal(G.campaignProgress(E,s,map).find(p=>p.name==='Gateway').stages.length,3);
});
test('the plan grows with the world and never asks for more ruins than there are',()=>{
 const plan=size=>{const s=G.newLanding(5,{id:'random',size});return G.gatewayStages(E,s,G.campaignMap(s)).plan},[a,b,c,d]=['compact','large','grand','huge'].map(plan);for(const k of ['gates','worlds','cities','linked','restored'])assert(a[k]<b[k]&&b[k]<c[k]&&c[k]<d[k],k);
 const {s,map}=begin(),few=map.map(t=>({...t,site:false}));few.filter(t=>t.terrain!=='water').slice(0,2).forEach(t=>{t.site=true});const p=G.gatewayStages(E,s,few).plan;assert.equal(p.gates,2);assert.equal(p.restored,2);assert(G.campaignProgress(E,s,map.map(t=>({...t,site:false}))).find(q=>q.name==='Gateway').unavailable);
});
test('each stage needs the one before it, one a turn, and a finished stage survives a later loss',()=>{
 let {s,map}=begin();s.techs=['irrigation','writing','navigation','printing','electricity','radio','sailing'];s.cities[0].buildings.push('observatory','powergrid');let q=turn(s,map);assert.equal(G.stagesDone(q),0,'later goals alone open nothing');
 crossed(q,map,4);const before=G.freeze(G.clone(q));q=turn(q,map);assert.deepEqual(q.campaign.stages,[q.turn]);const line=turnHeadline(before,q);assert.equal(line.kind,'stage');assert.match(line.text,/stage 1 of 3 complete · Discovery/);assert(atlasMoments(q).includes('gate-discovery'));assert(!atlasMoments(q).includes('gate-network'));
 q.attunedGates=[];q.expeditions=[];q=turn(q,map);assert.equal(G.stagesDone(q),1);const card=G.campaignProgress(E,q,map).find(p=>p.name==='Gateway');assert(card.stages[0].done&&card.stages[1].open&&!card.stages[2].open);assert(card.goals.filter(g=>g.done).length>=4);
});
test('restoring a gate: only after the network, by Atlas’s side, once each, for science, and never by itself',()=>{
 let {s,map}=begin({pace:'marathon'});const sites=crossed(s,map,4),id=hero(s).id;hero(s).tile=sites[0];s.science=5000;const go=q=>G.transition(E,G.freeze(G.clone(q)),map,{type:'restore-gate',unit:id,tile:sites[0]});
 assert.match(go(s).error,/Network stage/);assert(atlasJourneyStatus(E,s,map,sites[0]).gate.visited);
 s=G.clone(s);s.campaign.stages=[5,9];const cost=G.restoreCost(E,s);assert.equal(cost,600);const card=atlasJourneyStatus(E,s,map,sites[0]);assert.equal(card.action.type,'restore-gate');assert.match(card.detail,/600 science/);assert.match(atlasCompactJourney(E,s,map,sites[0]),/>Restore</);
 const next=endTurn(E,G.freeze(G.clone(s)),map,null).state;assert.equal(G.restoredGates(next).length,0);assert(next.science>=5000);
 const poor=G.clone(s);poor.science=599;assert.match(go(poor).error,/takes 600 science/);assert.equal(atlasJourneyStatus(E,poor,map,sites[0]).action,null);const away=G.clone(s);hero(away).tile=G.originTile(s);if(G.geometryOf(s).distance(G.originTile(s),sites[0])>1)assert.match(go(away).error,/stand by/);
 const out=go(s);assert.equal(out.error||'','');assert.equal(out.state.science,4400);assert.deepEqual(out.state.restoredGates,[sites[0]]);assert.equal(hero(out.state).mp,0);assert(G.gateCooldown(out.state)>0);assert(G.restoreCost(E,out.state)>cost);const again=G.clone(out.state);hero(again).mp=3;assert.match(go(again).error,/stand by/);
 const other=G.clone(out.state);hero(other).mp=3;hero(other).tile=sites[1];assert.match(G.transition(E,other,map,{type:'restore-gate',unit:id,tile:sites[1]}).error,/settle/);
});
test('a journey can go to a gate worth restoring, and stops there for the player',()=>{
 let {s,map}=begin({pace:'marathon'});const sites=crossed(s,map,4);s.campaign.stages=[5,9];s.science=5000;const near=atlasJourneyStatus(E,s,map).gates.filter(g=>g.restore&&!g.adjacent&&Number.isFinite(g.cost)).sort((a,b)=>a.cost-b.cost)[0];assert(near);
 let q=G.transition(E,G.freeze(s),map,{type:'journey',unit:hero(s).id,tile:near.tile});assert.equal(q.error||'','');q=q.state;for(let i=0;i<25&&hero(q).journey.on;i++)q=endTurn(E,q,map,null).state;assert.equal(hero(q).journey.why,'restore');assert.equal(G.restoredGates(q).length,0);
});
test('a whole Standard game wins the Gateway by its three stages, in order, well after the old turn nine to eleven',()=>{
 const w=watchStart(E,5,{scenario:{id:'random',size:'compact',pace:'standard',victory:'gateway'}});let s=w.state;while(!s.victory&&s.turn<120)s=watchStep(E,s,w.map,'balanced').state;
 assert.equal(s.victory,'Gateway victory');const [a,b,c]=s.campaign.stages;assert(a<b&&b<c&&c===s.turn);assert(s.turn>=25);assert.equal(G.restoredGates(s).length,3);
});
test('stages go on in Sandbox and after Keep playing, so gates can still be restored, and nothing ends the game',()=>{
 for(const victory of ['sandbox','played on']){
  let {s,map}=begin({pace:'marathon',victory:victory==='sandbox'?'sandbox':'all'});if(victory!=='sandbox'){s.victory='A rival claims the era';s=G.clone(G.transition(E,G.freeze(s),map,{type:'continue-campaign'}).state)}
  assert(s.campaign.freeplay);const sites=crossed(s,map,4);s.techs=['irrigation','writing','navigation','printing','electricity','radio','sailing'];s.cities[0].buildings.push('observatory','powergrid');s=turn(s,map);assert.equal(G.stagesDone(s),1);
  s.campaign.stages=[5,9];hero(s).tile=sites[0];hero(s).mp=3;s.science=5000;s.lastGateTurn=undefined;const out=G.transition(E,G.freeze(s),map,{type:'restore-gate',unit:hero(s).id,tile:sites[0]});assert.equal(out.error||'','');
  const q=G.clone(out.state);q.restoredGates=sites.slice(0,3);const end=turn(q,map);assert.equal(G.stagesDone(end),3);assert.equal(end.victory,'');
 }
});

test('arrival at a restorable gate without enough science stops with the truthful reason',()=>{
 const {s,map}=begin({pace:'marathon'}),sites=crossed(s,map,4);s.campaign.stages=[5,9];s.science=0;hero(s).tile=sites[0];hero(s).mp=3;hero(s).journey={gate:sites[0],on:true};delete s.lastGateTurn;
 const before=G.freeze(s),result=travelToGate(E,before,map).state;assert.equal(hero(result).journey.why,'science');assert.equal(result.science,0);assert.equal(G.restoredGates(result).length,0);
 assert.match(turnHeadline(before,result).text,/needs more science/);
});
