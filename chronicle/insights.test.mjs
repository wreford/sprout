import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStart,watchStep,collectWatchEvents,sceneRecipe} from './watch-model.js'
import {researchChoices} from './automation-policy.js'
import {chooseDevelopment,DEFAULT_AUTO} from './automation.js'
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src),tech=id=>G.TECHS.find(t=>t.id===id)
function go(s,map,a,e=E){const r=G.transition(e,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
function start(){return watchStart(E,824201,{scenario:{id:'random',region:'aegean',era:'foundations',rivals:1,difficulty:'easy',victory:'sandbox'}})}
function farmFixture(){
 const {state:s,map}=start(),a=G.clone(go(s,map,{type:'opening-find',key:'council',choice:0})),b=a.units.find(u=>u.type==='builder');b.tile=a.cities[0].tile;
 // The origin of all fresh campaigns is dry grass/forest; a farm is legal.
 assert(G.improvementKinds(E,a,map[b.tile]).includes('farm'));
 return {s:G.freeze(a),map,b}
}
test('actual first farm earns a one-time inspiration, reduces cost, and does not gift spendable science',()=>{
 const {s,map,b}=farmFixture(),n=go(s,map,{type:'improve',unit:b.id,kind:'farm'}),q=G.researchQuote(E,n,tech('irrigation'));
 assert.equal(q.base,16);assert.equal(q.saving,4);assert.equal(q.cost,12);assert.equal(q.earned.tile,b.tile);assert.equal(q.earned.turn,s.turn);assert.equal(q.objective,'Build a farm');
 assert(!G.earnedInsight(s,'irrigation'));assert(!s.techs.includes('irrigation'));assert(!n.techs.includes('irrigation'));
 // The only other possible science effect is the already existing arrival milestone.
 assert.equal(n.science,s.science+(n.arrivalQuestRewarded&&!s.arrivalQuestRewarded?3:0));
 const duplicate=G.transition(E,n,map,{type:'improve',unit:b.id,kind:'farm'});assert(duplicate.error);assert.equal(duplicate.state,n);
 const recovered=JSON.parse(JSON.stringify(n));assert.deepEqual(G.researchQuote(E,recovered,tech('irrigation')),q);
 const event=collectWatchEvents(s,n,map).find(e=>e.kind==='research-insight');assert(event);assert.equal(event.turn,s.turn);assert.match(event.detail,/4 science saved/);
 assert.equal(sceneRecipe(event,n).art.file,'atlas-insight-v68.webp');assert(existsSync(new URL('art/atlas-insight-v68.webp',import.meta.url)));assert(!collectWatchEvents(n,n,map).some(e=>e.kind==='research-insight'));
});
test('discounted science is spent exactly once and queue and projection use the same research cost',()=>{
 const {s,map,b}=farmFixture(),a=G.clone(go(s,map,{type:'improve',unit:b.id,kind:'farm'}));a.rivals=[];a.science=11;a.research='irrigation';a.cities[0].project=null;
 const quote=G.researchQuote(E,a,tech('irrigation')),income=a.cities.reduce((n,c)=>n+G.economy(E,a,map,c).science,G.gateScience(a,E));assert(income>=1);
 assert.equal(G.researchPlanForecast(E,a,income)[0].turns,1);
 const forecast=G.forecastDevelopment(E,a,map,[],1).state,n=go(a,map,{type:'turn'});
 assert(n.techs.includes('irrigation'));assert.equal(n.science,11+income-quote.cost);
 assert.deepEqual(forecast.techs,n.techs);assert.equal(forecast.science,n.science);
 assert.equal(G.earnedInsight(n,'irrigation').saving,4);assert.equal(G.earnedInsight(a,'irrigation').turn,a.turn);
});
test('completed Workshop can inspire and finish Metallurgy on the same projected and real economic turn',()=>{
 const {state:s,map}=start(),a=G.clone(s);a.rivals=[];a.techs=['masonry'];a.research='metallurgy';a.science=17;a.cities[0].project='workshop';a.cities[0].production=22;
 const f=G.forecastDevelopment(E,a,map,[],1).state,n=go(a,map,{type:'turn'});
 assert(n.cities[0].buildings.includes('workshop'));assert.equal(G.earnedInsight(n,'metallurgy').saving,7);
 assert(n.techs.includes('metallurgy'));assert.deepEqual(f.researchInsights,n.researchInsights);assert.deepEqual(f.techs,n.techs);assert.equal(f.science,n.science);
 assert(!G.earnedInsight(a,'metallurgy'));assert(!a.cities[0].buildings.includes('workshop'));
});
test('locked discoveries may be inspired without skipping prerequisites, and a prior saved campaign retains full costs',()=>{
 const {s,map,b}=farmFixture(),a=G.clone(s);const hill=G.adjacent(a.cities[0].tile)[0];a.units.find(u=>u.id===b.id).tile=hill;
 const world=map.map(t=>t.i===hill?{...t,terrain:'hill',resource:'ore'}:t);
 const n=go(a,world,{type:'improve',unit:b.id,kind:'mine'});
 assert(G.earnedInsight(n,'bronze'));assert(G.earnedInsight(n,'masonry'));assert.equal(G.availableTech(n,tech('bronze')),false);assert(G.transition(E,n,world,{type:'research',tech:'bronze'}).error);
 const old=G.clone(a);delete old.researchInsights;const o=go(old,world,{type:'improve',unit:b.id,kind:'mine'});assert.equal(G.earnedInsight(o,'bronze'),null);assert.equal(G.hasInsights(o),false);assert.equal(G.researchQuote(E,o,tech('masonry')).cost,16);assert.equal(G.researchQuote(E,o,tech('masonry')).objective,null);
});
test('shared Sprout inspiration saves actual science, capped at a positive cost, and changes legal AI ranking',async()=>{
 const {s,map,b}=farmFixture(),mod=await createEngine(src.replace('research-insight-saving : [base | (base * 0.30) floor]','research-insight-saving : [base | base * 2]')),n=go(s,map,{type:'improve',unit:b.id,kind:'farm'},mod);
 assert.equal(G.researchQuote(mod,n,tech('irrigation')).cost,1);assert.equal(G.earnedInsight(n,'irrigation').saving,15);
 const a=G.clone(s);a.researchInsights={pottery:{turn:1,tile:a.cities[0].tile,saving:4}};
 const choices=researchChoices(E,[tech('irrigation'),tech('pottery')]),settings={...DEFAULT_AUTO,horizon:0,focus:'growth'};
 assert.equal(chooseDevelopment(E,s,map,choices,settings).choice.key,'irrigation');
 assert.equal(chooseDevelopment(E,a,map,choices,settings).choice.key,'pottery');
 assert.equal(chooseDevelopment(E,a,map,choices,settings).choice.insight,4);
});
test('rivals earn and preserve their own inspirations through the same economy without claiming player knowledge',()=>{
 const {state:s,map}=start(),a=G.clone(s);a.campaign.rivalGrace=0;const r=a.rivals[0];r.techs=[];r.cities[0].pop=2;r.research='pottery';r.science=11;
 const n=go(a,map,{type:'turn'});assert(G.earnedInsight(n.rivals[0],'pottery'));assert.equal(G.earnedInsight(n.rivals[0],'pottery').saving,4);
 assert(n.rivals[0].techs.includes('pottery'));assert(!G.earnedInsight(a.rivals[0],'pottery'));
 assert(!n.techs.includes('pottery'));assert.deepEqual(G.rivalPerspective(n,0).researchInsights,n.rivals[0].researchInsights);
});
test('first council takes precedence over early research and gate scenes; first discovery remains factual',()=>{
 const {state:s,map}=start(),n=watchStep(E,s,map,'industry');
 const council=n.events.find(e=>e.kind==='opening-find'&&e.find==='council');assert(council);assert.equal(council.turn,1);assert.equal(n.events[0].find,'council');
});
