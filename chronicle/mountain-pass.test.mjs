import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';import {productionBlock,productionOptions,productionDefaults,projectYieldLabel,cityProductionAdvice} from './production-view.js';import {productionChoices} from './automation-policy.js';import {chooseDevelopment,DEFAULT_AUTO} from './automation.js';import {watchStart} from './watch-model.js';import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source),go=(s,map,a,e=E)=>{const r=G.transition(e,s,map,a);assert(!r.error,r.error);return r.state};
function fixture(){
 const s=G.clone(G.newWorld()),map=G.makeMap(s.seed).map(t=>({...t,terrain:G.xy(t.i)[0]===4?'mountain':'grass',site:false,resource:''}));s.mountainPass=1;s.campaign={version:2,freeplay:true};s.explored=map.map(t=>t.i);s.units=[];s.techs=['pottery','masonry','currency','architecture'];s.research=null;s.improvements={};
 for(const r of s.rivals){r.defeated=true;r.cities=[];r.units=[];r.war=false;r.treaty=false}
 const a={...s.cities[0],tile:G.id(3,9),pop:4,project:null,buildings:['market'],food:0,production:0},b={...a,id:s.nextId++,name:'Meridian',tile:G.id(5,9),buildings:[]};s.cities=[a,b];return {s,map,a,b}
}
test('every actual production project refers to a real prerequisite technology',()=>{
 const missing=Object.entries(G.PROJECTS).filter(([,p])=>p.req&&!G.techById(p.req)).map(([key,p])=>key+' → '+p.req);
 assert.deepEqual(missing,[]);
});
test('the real Engineering discovery (architecture) unlocks construction in the actual turn reducer',()=>{
 const {s,map,a}=fixture(),req=G.PROJECTS['mountain-pass'].req;assert.equal(G.techById(req).name,'Engineering');assert.equal(req,'architecture');s.techs=['pottery','masonry','currency','writing'];assert(!G.availableProject(s,a,'mountain-pass',map));
 let studying=G.clone(go(s,map,{type:'research',tech:req}));assert(!G.availableProject(studying,studying.cities[0],'mountain-pass',map));studying.science=G.researchQuote(E,studying,G.techById(req)).cost;const researched=go(studying,map,{type:'turn'});assert(researched.techs.includes(req));assert(G.availableProject(researched,researched.cities[0],'mountain-pass',map));
});
test('Mountain Pass legality checks version, engineering, owned charted peak and actual exit; normal units cannot cross',()=>{
 const {s,map,a}=fixture(),targets=G.mountainPassTargets(s,map,a);assert(targets.length>0&&targets.length<=6);assert(G.availableProject(s,a,'mountain-pass',map));assert(G.canQueueProject(s,a,'mountain-pass',map));
 const old={...s,mountainPass:undefined};assert(!G.availableProject(old,a,'mountain-pass',map));assert.equal(productionBlock(old,a,'mountain-pass',map),'Unavailable');assert(!productionOptions(E,old,map,a,'building',false,G.economyView(E,G.freeze(G.clone(old)),map)).some(r=>r.k==='mountain-pass'));
 assert(!G.availableProject({...s,techs:['currency']},a,'mountain-pass',map));assert(!G.availableProject({...s,explored:s.explored.filter(k=>!targets.includes(k))},a,'mountain-pass',map));
 const own=G.owners(s).slice();for(const k of targets)own[k]=1;assert.equal(G.mountainPassTargets(s,map,a,own).length,0);assert(G.travelCostReader(E,s,map)(a.tile,targets[0])>=99);
});
test('one real selected pass opens a previously blocked road, gives only actual network yield and stays fixed',()=>{
 const {s,map,a,b}=fixture();assert.equal(G.domesticNetwork(s,map).routes.length,0);
 const quote=G.projectBenefit(E,s,map,a,'mountain-pass'),plan=G.mountainPassPlan(s,map,a);assert.equal(plan.links,1);assert.deepEqual(quote.pass,plan);assert.deepEqual(quote.delta,[0,0,2,0]);assert.match(projectYieldLabel(quote),/1 new route.*\+2 gold/);
 let next=G.clone(go(s,map,{type:'project',city:a.id,project:'mountain-pass'}));next.cities[0].production=G.projectCost(E,next,'mountain-pass');const projected=G.forecastDevelopment(E,next,map,[],1).state;next=go(next,map,{type:'turn'});const c=next.cities[0],route=G.domesticNetwork(next,map).routes[0];assert(c.buildings.includes('mountain-pass'));assert.equal(c.passTile,plan.tile);assert.equal(projected.cities[0].passTile,plan.tile);assert(route.tiles.includes(c.passTile));assert.equal(route.kind,'road');assert.equal(G.projectBenefit(E,next,map,c,'mountain-pass'),null);assert(G.travelCostReader(E,next,map)(c.tile,c.passTile)>=99);assert(!G.path(E,next,map,c.tile,c.passTile)?.length);
 const fog={...next,explored:next.explored.filter(k=>k!==c.passTile)};assert.equal(G.domesticNetwork(fog,map).routes.length,0);const foreign=G.owners(next).slice();foreign[c.passTile]=1;assert.equal(G.domesticNetwork(next,map,foreign).routes.length,0);
 const nextTurn=go(next,map,{type:'turn'}),future=G.forecastDevelopment(E,next,map,[],1).state;assert.equal(nextTurn.cities[0].passTile,plan.tile);assert.equal(nextTurn.gold,future.gold);assert.equal(nextTurn.cities[0].passTile,c.passTile);
});
test('real route benefit reaches CPU and advice without forcing speculative passes',async()=>{
 const {s,map,a}=fixture(),list=[['mountain-pass',G.PROJECTS['mountain-pass']]],plan=G.mountainPassPlan(s,map,a);assert.equal(productionChoices(E,s,a,list,{passNeed:plan}).length,1);
 const cpu=chooseDevelopment(E,s,map,productionChoices(E,s,a,list,{passNeed:plan}),{...DEFAULT_AUTO,focus:'commerce'}).choice;assert.equal(cpu.key,'mountain-pass');
 const rival=G.clone(s),r=rival.rivals[0];r.defeated=false;r.cities=rival.cities;rival.cities=[{...a,id:rival.nextId++,tile:G.id(11,9),buildings:[],name:'Farhaven'}];r.explored=s.explored;r.techs=s.techs;r.cities[0].project='mountain-pass';r.cities[0].production=100;const view=G.rivalPerspective(rival,0);assert.equal(view.mountainPass,1);assert.equal(G.mountainPassPlan(view,map,view.cities[0]).links,1);r.cities[0].production=G.projectCost(E,view,'mountain-pass');const played=go(rival,map,{type:'turn'}),actual=G.rivalPerspective(played,0),built=actual.cities.find(c=>c.id===view.cities[0].id);assert(built.buildings.includes('mountain-pass'));assert(G.domesticNetwork(actual,map).routes.some(q=>q.tiles.includes(built.passTile)));const ref=await createEngine(source,{aot:false});assert.deepEqual(played,go(rival,map,{type:'turn'},ref));
 const noMarket=G.clone(s);noMarket.cities[0].buildings=[];const p=G.mountainPassPlan(noMarket,map,noMarket.cities[0]);assert.equal(p.links,0);assert.equal(productionChoices(E,noMarket,noMarket.cities[0],list,{passNeed:p}).length,0);
 const opts=productionOptions(E,noMarket,map,noMarket.cities[0],'building',false,G.economyView(E,G.freeze(G.clone(noMarket)),map));assert(productionDefaults(noMarket,opts,'building').situational.some(q=>q.k==='mountain-pass'));
});
test('new journeys, Watch and next jumps opt in; old chapter stays unmodified',()=>{
 const cfg={id:'random',size:'compact',rivals:2,culture:true,mountainPass:1};assert.equal(G.newLanding(824201,cfg).mountainPass,1);assert.equal(watchStart(E,824201,{scenario:cfg}).state.mountainPass,1);
 const old=G.newArchive(824201,true,{...cfg,mountainPass:undefined}),a=beginSaga(G,old,{parallel:true,duration:'micro',profile:4}).archive,q=G.clone(G.current(a));assert.equal(q.mountainPass,undefined);q.units=q.units.filter(u=>u.type!=='traveler');q.victory='Defeat · lost';const result=advanceSaga(G,E,G.commit(a,G.freeze(q)),{evacuate:true,mountainPass:1});assert.equal(result.error,'');assert.equal(G.current(result.archive).mountainPass,1);const back=openSagaChapter(G,result.archive,'stranded');assert.equal(back.error,'');assert.equal(G.current(back.archive).mountainPass,undefined);
});
