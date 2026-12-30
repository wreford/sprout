import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {researchChoices} from './automation-policy.js';
import {chooseDevelopment,DEFAULT_AUTO} from './automation.js';
import {watchStart} from './watch-model.js';
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
import {techPicture} from './research-view.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src),key='paved-roads';
const loc=(x,y)=>G.id(x,y),go=(s,map,a,e=E)=>{const r=G.transition(e,s,map,a);assert.equal(r.error,'');return r.state};
function fixture(modern=true,distance=7){
 const s=G.clone(G.newWorld(824201)),map=G.makeMap(s.seed).map(t=>({...t,terrain:'grass',resource:'',site:false})),a={...s.cities[0],tile:loc(3,9),pop:4,buildings:['market'],project:null,food:0,production:0},mid={...a,id:s.nextId++,name:'Waystop',tile:loc(7,9),buildings:[]},b={...a,id:s.nextId++,name:'Meridian',tile:loc(3+distance,9),buildings:[]};
 s.cities=[a,mid,b];s.campaign={version:2,freeplay:true};s.explored=map.map(t=>t.i);s.units=[];s.techs=['irrigation','masonry','currency','writing','architecture'];s.research=null;s.researchInsights={};if(modern)s.pavedRoads=1;
 for(const r of s.rivals){r.defeated=true;r.units=[];r.cities=[];r.war=false;r.treaty=false}
 return {s,map,a,mid,b}
}
test('one versioned classical discovery requires real Currency and Engineering; old research cannot start or queue it',()=>{
 const f=fixture(),t=G.techById(key);assert.equal(t.name,'Paved roads');assert.equal(t.era,'classical');assert.deepEqual(G.techNeeds(t),['currency','architecture']);assert(G.techCatalog(f.s).includes(t));assert(G.availableTech(f.s,t));assert.equal(G.researchQuote(E,f.s,t).base,40);assert.equal(G.researchQuote(E,f.s,t).objective,'Link two cities by a market road');
 const old=fixture(false);assert(!G.techCatalog(old.s).includes(t));assert(!G.availableTech(old.s,t));assert.equal(G.researchPath(old.s,key),null);assert(G.transition(E,old.s,old.map,{type:'research',tech:key}).error);
 const no=G.clone(f.s);no.techs=no.techs.filter(t=>t!=='architecture');assert(!G.availableTech(no,t));assert.deepEqual(G.researchPath(no,key),['architecture',key]);
 assert.match(techPicture(key,'△'),/tech-paved-roads-v169.webp/);
});
test('actual owner graph expands from six to eight only in new researched worlds; no unknown, neutral, sea or mountain bypass',()=>{
 for(const distance of [7,8]){const {s,map,a,b,mid}=fixture(true,distance);const before=G.domesticNetwork(s,map);assert.equal(before.routes.length,1);assert.equal(before.counts[b.id]||0,0);assert.equal(G.marketRoadLimit(s),6);assert.equal(G.pavedRoadOpportunity(s,map),1);
 const completed={...s,techs:[...s.techs,key]},own=G.owners(s),after=G.domesticNetwork(completed,map);assert.equal(G.marketRoadLimit(completed),8);assert.equal(after.routes.length,2);const route=after.routes.find(r=>[r.from,r.to].includes(b.id));assert(route);assert.equal(route.length,distance);assert.equal(route.kind,'road');assert(route.tiles.every(k=>own[k]===0&&s.explored.includes(k)));assert.deepEqual(G.domesticBonus(E,after,b),[0,0,1,0]);assert.deepEqual(G.domesticBonus(E,before,b),[0,0,0,0]);
 for(const blocked of ['water','mountain']){const barrier=map.map(t=>G.xy(t.i)[0]===8?{...t,terrain:blocked}:t);assert.equal(G.domesticNetwork(completed,barrier).counts[b.id]||0,0)}
 const unseen={...completed,explored:s.explored.filter(k=>G.xy(k)[0]!==8)};assert.equal(G.domesticNetwork(unseen,map).counts[b.id]||0,0);
 const rival=own.slice();for(const t of map)if(G.xy(t.i)[0]===8)rival[t.i]=1;assert.equal(G.domesticNetwork(completed,map,rival).counts[b.id]||0,0);
 const legacy={...completed};delete legacy.pavedRoads;assert.equal(G.domesticNetwork(legacy,map).counts[b.id]||0,0);const rail={...completed,cities:completed.cities.map(c=>c.id===a.id?{...c,buildings:['market','railway']}:c)};assert(G.domesticNetwork(rail,map).routes.every(r=>r.kind==='rail'));
 }
 const {s,map,a,b}=fixture(true,9);s.techs.push(key);assert.equal(G.domesticNetwork(s,map,Array(G.N).fill(0)).counts[b.id]||0,0);a.buildings.push('railway');assert(G.domesticNetwork(s,map,Array(G.N).fill(0)).routes.some(r=>[r.from,r.to].includes(b.id)));
});
test('actual research completion creates one road and correct shared Sprout gold; inspiration earned once and forecast cache switches network',async()=>{
 const {s,map,b}=fixture();const before=G.economy(E,s,map,b),network=G.domesticNetwork(s,map),next=go(s,map,{type:'turn'});assert(next.researchInsights[key]);assert.equal(G.researchQuote(E,next,G.techById(key)).saving,12);let q=G.clone(next);q.science=G.researchQuote(E,q,G.techById(key)).cost;q=go(q,map,{type:'research',tech:key});const done=go(q,map,{type:'turn'});assert(done.techs.includes(key));assert.equal(G.domesticNetwork(done,map).counts[b.id],1);
 const post=G.economy(E,done,map,done.cities.find(c=>c.id===b.id)),without=G.economy(E,{...done,techs:done.techs.filter(t=>t!==key)},map,done.cities.find(c=>c.id===b.id));assert.equal(post.gold-without.gold,1);
 const cache=new Map(),old=G.freeze(G.clone(s)),modern=G.freeze({...G.clone(s),techs:[...s.techs,key]});assert.equal(G.forecastLinks(E,old,map,cache).network.counts[b.id]||0,0);assert.equal(G.forecastLinks(E,modern,map,cache).network.counts[b.id],1);assert.deepEqual(G.forecastEconomies(E,modern,map,cache),G.forecastEconomies(E,modern,map,new Map()));assert.equal(G.forecastLinks(E,old,map,cache).network.counts[b.id]||0,0);
 const later=go(done,map,{type:'turn'});assert.deepEqual(later.researchInsights[key],next.researchInsights[key]);const ref=await createEngine(src,{aot:false});assert.deepEqual(done,go(q,map,{type:'turn'},ref));
});
test('actual shared research adviser prioritizes useful links rather than unconditionally boosting road tech',()=>{
 const {s,map}=fixture();s.science=40;s.techs=G.techCatalog(s).filter(t=>t.id!==key&&['foundations','classical'].includes(t.era)).map(t=>t.id);const frozen=G.freeze(s),available=researchChoices(E,G.techCatalog(frozen).filter(t=>G.availableTech(frozen,t)));const plan=chooseDevelopment(E,frozen,map,available,{...DEFAULT_AUTO,focus:'commerce',horizon:8});assert.equal(G.pavedRoadOpportunity(frozen,map),1);assert.equal(plan.choice.key,key);
 const only=available.filter(c=>c.key===key),base=only[0].priority;assert.equal(chooseDevelopment(E,frozen,map,only,{...DEFAULT_AUTO,focus:'commerce',horizon:0}).choice.priority-base,E.runPolicy('paved-roads-priority',1));
 const no=G.clone(s);no.cities[0].buildings=[];const n=G.freeze(no);assert.equal(G.pavedRoadOpportunity(n,map),0);assert.equal(chooseDevelopment(E,n,map,only,{...DEFAULT_AUTO,focus:'commerce',horizon:0}).choice.priority,base);
 const rival=G.rivalPerspective({...s,rivals:[{...s.rivals[0],cities:s.cities,units:[],techs:s.techs,explored:s.explored,defeated:false}]},0);assert.equal(rival.pavedRoads,1);
});
test('new Journey/Watch and jump marker persists, no legacy archive retrofit',()=>{
 const cfg={id:'gateway',size:'compact',rivals:2,culture:true,pace:'marathon'};assert.equal(watchStart(E,824201,{scenario:{...cfg,pavedRoads:1}}).state.pavedRoads,1);assert.equal(watchStart(E,824201,{scenario:cfg}).state.pavedRoads,undefined);
 const a=G.newArchive(824201,true,cfg),b=beginSaga(G,a,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(b));q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost';const before=G.commit(b,G.freeze(q)),cross=advanceSaga(G,E,before,{evacuate:true,pavedRoads:1});assert.equal(cross.error,'');assert.equal(G.current(cross.archive).pavedRoads,1);assert.equal(G.current(openSagaChapter(G,cross.archive,'stranded').archive).pavedRoads,undefined);
});
