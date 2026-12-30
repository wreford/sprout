import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {productionChoices} from './automation-policy.js';
import {DEFAULT_AUTO,planAutomation,cityAdvisor} from './automation.js';
import {citySelectionFacts,citySelectionHtml} from './city-selection.js';
import {productionGroups,productionOptions} from './production-view.js';
import {culturePerTurn} from './civics.js';
import {saveText,readSave} from './world-saves.js';
import {programRateText,programOutput} from './city-programs.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source),oldSource=source.split('\n-- Standing city production programs convert')[0],oldEngine=await createEngine(oldSource);
const go=(s,map,a,engine=E)=>{const r=G.transition(engine,G.freeze(G.clone(s)),map,a);assert.equal(r.error,'');return G.clone(r.state)};
const fail=(s,map,a)=>{const r=G.transition(E,G.freeze(G.clone(s)),map,a);assert(r.error);assert.deepEqual(r.state,s)};
function fixture(){
 const a=G.newArchive(824201,true,{id:'gateway',size:'compact',region:'nile',rivals:2,victory:'sandbox',culture:true}),l=G.current(a),map=G.campaignMap(l),s=go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}),c=s.cities[0];
 s.techs.push('writing','currency','printing','masonry');s.research=null;s.researchQueue=[];s.culture.auto=false;s.culture.study=null;s.culture.points=5;s.gold=30;s.science=4;c.project=null;c.production=12;c.queue=[];s.rivals.forEach(r=>{r.defeated=true;r.war=false;r.treaty=false});s.campaign={...s.campaign,freeplay:true};return {a,s,map,c};
}
const city=s=>s.cities[0],pick=(s,map,key)=>go(s,map,{type:'project',city:city(s).id,project:key});
test('actual new production converts once each turn; stock, history, unit count, completion and queues unchanged',()=>{
 for(const [key,resource] of [['program-research','science'],['program-commerce','gold'],['program-culture','culture']]){
  const {s,map,c}=fixture();assert(G.programAvailable(s,c,key));assert(!G.availableProject(s,c,key,map));let n=pick(s,map,key),baseline=G.clone(s);
  assert.equal(city(n).project,key);assert.equal(city(n).production,12);assert(G.availableProject(n,city(n),key,map));
  for(let i=0;i<3;i++){
   const e=G.economy(E,n,map,city(n)),expected=Math.floor(e.prod/2),before=resource==='culture'?n.culture.points:n[resource];assert.equal(e.program.amount,expected);assert.equal(e.program.resource,resource);
   const next=go(n,map,{type:'turn'}),other=go(baseline,map,{type:'turn'});
   assert.equal(city(next).project,key);assert.equal(city(next).production,12);assert.deepEqual(city(next).buildings,c.buildings);assert.equal(next.units.length,n.units.length);assert(!next.log.some(q=>q.turn===next.turn&&q.text.includes('finished '+G.PROJECTS[key].name)));
   const actual=resource==='culture'?next.culture.points-baseline.culture.points:next[resource]-baseline[resource],baseGain=resource==='culture'?other.culture.points-baseline.culture.points:other[resource]-baseline[resource],programGain=(resource==='culture'?next.culture.points:n[resource]) - before;
   assert.equal(resource==='culture'?next.culture.points-other.culture.points:next[resource]-other[resource],(i===0?0:resource==='culture'?n.culture.points-baseline.culture.points:n[resource]-baseline[resource])+expected,JSON.stringify({key,expected,actual,baseGain,programGain}));
   n=next;baseline=other;
  }
  assert.equal(G.rushPrice(E,n,city(n)),0);fail(n,map,{type:'buy',city:city(n).id});assert(!G.ordinaryBuilding(key));
 }
});
test('real unlocks, manual-only, no purchase/queue/repeat, stop resumes existing commitment with exact old bank',()=>{
 const {s,map,c}=fixture(),bare=G.clone(s);bare.techs=[];assert(!Object.keys(G.CITY_PROGRAMS).some(k=>G.programAvailable(bare,city(bare),k)));fail(bare,map,{type:'project',city:c.id,project:'program-research'});
 const noCulture=G.clone(s);delete noCulture.culture;assert(!G.programAvailable(noCulture,city(noCulture),'program-culture'));fail(noCulture,map,{type:'project',city:c.id,project:'program-culture'});
 s.cities[0].project='workshop';s.cities[0].queue=['builder','granary'];s.cities[0].repeatProject='warrior';const n=pick(s,map,'program-commerce');assert.deepEqual(city(n).queue,['builder','granary']);assert.equal(city(n).repeatProject,'warrior');
 fail(n,map,{type:'queue-project',city:c.id,project:'program-research'});fail(n,map,{type:'repeat-project',city:c.id,project:'program-commerce'});
 const turned=go(n,map,{type:'turn'});assert.equal(city(turned).production,12);assert.deepEqual(city(turned).queue,['builder','granary']);
 const next=go(turned,map,{type:'stop-program',city:c.id});assert.equal(city(next).project,'builder');assert.deepEqual(city(next).queue,['granary']);assert.equal(city(next).production,12);fail(next,map,{type:'stop-program',city:c.id});
 const manual=pick(turned,map,'granary');assert.equal(city(manual).project,'granary');assert.equal(city(manual).production,12);assert.deepEqual(city(manual).queue,['builder']);
 const settings={...DEFAULT_AUTO,production:true,train:true,cityGovernors:{[c.id]:{mode:'buildings',focus:'balanced'}},horizon:0};
 assert.equal(cityAdvisor(E,n,map,city(n),settings).committed,'program-commerce');assert(!planAutomation(E,turned,map,settings).steps.some(o=>o.type==='project'));
 const auto=productionChoices(E,s,c,Object.entries(G.PROJECTS),{train:true,trainMilitary:true});assert(!auto.some(q=>G.programOf(q.key)));
});
test('old Sprout source fallback, save and forecast exactly honor active program; no program leaks into a finite cached forecast',()=>{
 const {a,s,map,c}=fixture(),n=pick(s,map,'program-research'),e=G.economy(E,n,map,city(n)),legacy=G.economy(oldEngine,n,map,city(n));assert.deepEqual(e,legacy);
 assert.deepEqual(programOutput(E,n,city(n),'program-research',13),{resource:'science',amount:6,gross:13});
 const cache=new Map(),projected=G.forecastEconomies(E,n,map,cache),base=G.forecastEconomies(E,s,map,cache);assert.equal(projected[0].science-base[0].science,e.program.amount);assert(!base[0].program);
 const f=G.forecastDevelopment(E,n,map,[],3);assert.equal(city(f.state).project,'program-research');assert.equal(city(f.state).production,c.production);assert.equal(f.deadlines[c.id+':program-research'],undefined);assert(f.state.science>n.science);
 const restored=G.current(readSave(saveText(G.commit(a,G.freeze(n),true),10000)));assert.deepEqual(restored,n);assert.equal(city(go(restored,map,{type:'turn'})).project,'program-research');
});
test('read-only program cards use actual current values and no ETA; active city states true ongoing queue pause',()=>{
 const {s,map,c}=fixture();assert(productionGroups(s,c).some(([,k])=>k==='program'));const frozen=G.freeze(G.clone(s)),opts=productionOptions(E,frozen,map,city(frozen),'program',false,G.economyView(E,frozen,map));assert.equal(opts.length,3);assert(opts.every(q=>q.enabled&&q.eta===null&&q.program.amount===Math.floor(G.economy(E,s,map,c).prod/2)));assert(opts.every(q=>q.programText===programRateText(q.program)));
 const n=pick(s,map,'program-research');n.cities[0].queue=['builder'];const facts=citySelectionFacts(E,n,map,city(n),G.economy(E,n,map,city(n))),html=citySelectionHtml(facts,{yieldHtml:'',governorHtml:''});assert(facts.standing);assert.equal(facts.queueText,'Orders paused');assert.match(html,/Ongoing/);assert.doesNotMatch(html,/Next turn|of 0 production|NaN/);
 const q=G.queueForecast(E,city(n),8,120,n);assert.deepEqual(q,[{project:'program-research',turns:null,standing:true},{project:'builder',turns:null,standing:false}]);
 assert.equal(culturePerTurn(E,n,3),culturePerTurn(E,n)+3);
});
test('three ordinary unselected r185 turn snapshots remain byte-identical',async()=>{
 const {createHash}=await import('node:crypto'),s=G.newLanding(824201,{id:'gateway',size:'compact',region:'nile',rivals:2,victory:'sandbox',culture:true}),map=G.campaignMap(s),founded=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});let n=G.transition(E,founded.state,map,{type:'project',city:founded.state.cities[0].id,project:'granary'}).state;
 const hist=[];for(let i=0;i<3;i++){const r=G.transition(E,n,map,{type:'turn'});assert.equal(r.error,'');n=r.state;hist.push(n)}
 assert.equal(createHash('sha256').update(JSON.stringify(hist)).digest('hex'),'74a76c02830a0481f8b9db8fbd46c07618406ac34020433b9d87a3f047d3bf04');
});
