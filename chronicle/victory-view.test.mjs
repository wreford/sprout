import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {sagaProgress,sagaRetreatStatus,unifyRogueCampaign} from './saga-engine.js';
import {victoryHeading,victoryCardView,chapterMilestones} from './victory-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function turn201(){
 let archive=G.newArchive(824201,true,{id:'sandbox',size:'compact',rivals:1,pace:'marathon',culture:true}),s=G.current(archive),map=G.campaignMap(s);
 s=G.clone(G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}).state);
 const capital=s.cities[0];
 const tiles=map.filter(t=>!G.owners(s)[t.i]&&t.terrain==='grass').map(t=>t.i);
 s.cities.push({...capital,id:75,tile:tiles[0]??30,name:'Riverside'},{...capital,id:76,tile:tiles[1]??90,name:'Seaforth'});
 s.cities[0].buildings=[...capital.buildings,'celestial'];s.techs=['sailing','navigation'];s.rivals[0].treaty=true;s.rivals[0].war=false;s.gold=9200;s.science=4031;s.turn=201;s.campaign={version:2,turnLimit:600,victory:'sandbox',freeplay:true};s.victory='';
 return {archive:G.commit(archive,G.freeze(s),true),s,map}
}
test('a controlled turn 201 sandbox has no deadline, even when original scenario eligibility is false',()=>{
 const {s,map}=turn201(),before=G.clone(s),paths=G.campaignProgress(E,s,map);
 assert.equal(G.campaignOutcome(E,s,map),'');assert.deepEqual(victoryHeading(s),{open:true,title:'Milestones',turn:'Turn 201'});
 for(const name of ['Celestial','Federation']){
  const p=paths.find(p=>p.name===name);assert(p.unavailable&&!p.complete&&p.goals.every(g=>g.done));
  assert.deepEqual(victoryCardView(p,{open:true}),{complete:true,badge:'Milestone reached',note:'',claim:'',danger:false})
 }
 const heritage=paths.find(p=>p.name==='Heritage');assert.match(victoryCardView(heritage,{open:true}).note,/Optional milestone/);
 assert.deepEqual(s,before,'read-only presentation');
});
test('an open map without any gateway never promises a reachable gateway milestone',()=>{
 const {s,map}=turn201(),path=G.campaignProgress(E,s,map.map(t=>({...t,site:false}))).find(p=>p.name==='Gateway');
 assert.equal(victoryCardView(path,{open:true,gateAvailable:false}).badge,'Unavailable');assert.equal(victoryCardView(path,{open:true,gateAvailable:false}).note,'No gateways in this world.');
 assert.equal(victoryCardView({name:'Conquest',goals:[{value:0,target:0,done:true}]},{open:true}).badge,'Milestone reached')
});
test('non-open scenarios preserve deadline, eligibility and claim semantics',()=>{
 const {s,map}=turn201(),normal={...s,campaign:{version:2,turnLimit:600,victory:'celestial'}},paths=G.campaignProgress(E,normal,map);
 assert.equal(victoryHeading(normal).turn,'Turn 201/600');assert.equal(victoryCardView(paths.find(p=>p.name==='Celestial')).badge,'Achieved');assert.equal(victoryCardView(paths.find(p=>p.name==='Federation')).note,'Not enabled for this scenario.');
 const full={...s,campaign:{version:2,turnLimit:600,victory:'all',claims:{celestial:{by:0,since:201}}}};
 const rule=G.victoryRule(E,full),path=G.campaignProgress(E,full,map).find(p=>p.name==='Celestial');
 assert(rule&&path.claim);assert.equal(victoryCardView(path,{rule}).badge,'Your claim');assert.match(victoryCardView(path,{rule}).claim,/You win on turn/);
});
test('departure is exact saga readiness; incomplete practice or chapter cannot get a fake jump',()=>{
 const {archive}=turn201();assert.equal(chapterMilestones(archive,null),null);
 const active=unifyRogueCampaign(G,archive),s=G.current(active),map=G.campaignMap(s),p=sagaProgress(G,active,map),r=sagaRetreatStatus(G,active,p),view=chapterMilestones(active,p,r);
 assert.equal(p.complete,false);assert(r.voluntary);assert.equal(view.action.do,'saga-escape');assert.match(view.action.detail,/no victory rewards/);assert.match(view.action.detail,r.gemCost?/^1 Chrono gem/:/^No gem toll/);
 const early=G.commit(active,G.freeze({...G.clone(s),turn:5})),ep=sagaProgress(G,early,map);
 assert.equal(chapterMilestones(early,ep,sagaRetreatStatus(G,early,ep)).action,null);
 const ready={...p,complete:true,atlasAlive:true};assert.equal(chapterMilestones(active,ready,{allowed:false}).action.do,'saga-travel');
 assert.equal(chapterMilestones(active,{...ready,next:null},{allowed:false}).action.label,'Complete expedition');
 const finished={...active,saga:{...active.saga,completed:{[p.chapter.id]:{turn:201}},worlds:{[p.next.id]:archive}}};
 assert.equal(chapterMilestones(finished,p,r).action.do,'saga-open');
});
