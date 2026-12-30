import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {DEFAULT_AUTO,automationAssigned,automationEnabled,standingUnitOverrides,planAutomation} from './automation.js';
import {citySelectionFacts} from './city-selection.js';
import {endTurn} from './turn-flow.js';import {saveText,readSave} from './world-saves.js';import {cityGrowthLabel,pendingOrders} from './turn-review.js';import {turnHeadline,turnSummary,turnChanges} from './headline.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function fixture(pace='standard'){let s=G.newLanding(824201,{id:'sandbox',pace,victory:'sandbox',rivals:1}),map=G.campaignMap(s);s=go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});return {s,map}}
function go(s,map,a){const r=G.transition(E,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
const unit=(s,id)=>s.units.find(u=>u.id===id);
const next=(s,f)=>{const q=G.clone(s);q.turn++;f(q);return q}
const log=(q,text)=>{q.log=[{turn:q.turn,text},...q.log]};

test('city growth label uses actual Sprout pace and food, not a duplicate formula',()=>{
 const {s,map}=fixture(),c=s.cities[0],e=G.economy(E,s,map,c),q=G.growthEstimate(E,c,e.food,32,s);
 const expected=q.turns===1?'Growth next turn':'Growth ~'+q.turns+' turns';assert.equal(cityGrowthLabel(E,s,c,e.food),expected);
 let pop=c.pop,stock=c.food;
 for(let i=1;i<=q.turns;i++){[pop,stock]=G.nextGrowth(E,{...c,food:stock},e.food,s);assert.equal(pop>c.pop,i===q.turns)}
 const slow=fixture('marathon').s,slowCity={...slow.cities[0],pop:1,food:12};
 assert.equal(cityGrowthLabel(E,s,{...c,pop:1,food:12},3),'Growth next turn');
 assert.equal(cityGrowthLabel(E,slow,slowCity,3),'Growth ~27 turns');
 assert.equal(cityGrowthLabel(E,s,{...c,pop:12},20),'Max population');
 assert.equal(cityGrowthLabel(E,s,{...c,pop:5,food:0},0),'Growth stalled');
 assert.equal(cityGrowthLabel(E,s,{...c,pop:11,food:0},23,5),'Growth 5+ turns');
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8');assert.match(js,/if\(c\)\{const e=cityEconomy\(c\),facts=citySelectionFacts\(engine,state,map,c,e\)/);assert.match(js,/else if\(c\)\{const p=.*cityGrowthLabel\(engine,state,c,e.food\)/);assert.equal(citySelectionFacts(E,s,map,c,e).growth,expected);assert.equal(citySelectionFacts(E,slow,G.campaignMap(slow),slowCity,{...G.economy(E,slow,G.campaignMap(slow),slowCity),food:3}).growth,'Growth ~27 turns');
});

test('explicit Auto/manual is portable, immutable, pauses correctly and applies after two actual turns',()=>{
 let {s,map}=fixture();const id=s.units.find(u=>u.type==='scout').id;
 const legacy={ [id]:true },settings={...DEFAULT_AUTO,scouts:true,builders:false,horizon:0};
 assert.equal(standingUnitOverrides(s,legacy)[id],true);const was=s;
 s=go(s,map,{type:'unit-auto',unit:id,enabled:false});
 assert.equal(unit(was,id).autoOrder,undefined);assert.equal(unit(s,id).autoOrder,false);assert.equal(s.turn,was.turn);assert.equal(s.gold,was.gold);assert.deepEqual(s.log,was.log);assert.equal(unit(s,id).mp,unit(was,id).mp);
 assert.equal(standingUnitOverrides(s,legacy)[id],false);
 const at=unit(s,id).tile;
 for(let i=0;i<2;i++){const r=endTurn(E,s,map,{settings,overrides:standingUnitOverrides(s,legacy),skip:[]});assert.equal(r.error,'');s=r.state;assert.equal(unit(s,id).tile,at);assert.equal(unit(s,id).autoOrder,false);assert(!r.steps.some(a=>a.unit===id))}
 const book={version:1,active:0,branches:[{name:'Origin',history:[s]}]},back=G.current(readSave(saveText(book)));
 assert.equal(standingUnitOverrides(back)[id],false,'restore needs no old local preference');
 const branch=G.fork(book,0,0);assert.equal(unit(G.current(branch),id).autoOrder,false);
 s=go(back,map,{type:'unit-auto',unit:id,enabled:true});assert(automationAssigned(settings,unit(s,id),standingUnitOverrides(s),s));assert(automationEnabled(settings,unit(s,id),standingUnitOverrides(s),s));
 s=go(s,map,{type:'hold',unit:id});assert.equal(unit(s,id).autoOrder,true);assert(automationAssigned(settings,unit(s,id),standingUnitOverrides(s),s));assert(!automationEnabled(settings,unit(s,id),standingUnitOverrides(s),s));
 const held=endTurn(E,s,map,{settings,overrides:standingUnitOverrides(s),skip:[]});assert.equal(held.error,'');assert.equal(unit(held.state,id).tile,at);s=held.state;
 s=go(s,map,{type:'unit-auto',unit:id,enabled:false});assert(G.resting(unit(s,id)),'turning Auto off does not wake a sleeping unit');
 s=go(s,map,{type:'wake',unit:id});assert(!G.resting(unit(s,id)));assert.equal(unit(s,id).autoOrder,false);
 s=go(s,map,{type:'unit-auto',unit:id,enabled:true});
 const plan=planAutomation(E,s,map,settings,new Set(),standingUnitOverrides(s));assert(plan.steps.some(a=>a.unit===id),'explicit Auto resumes actual scout order');assert.notEqual(unit(plan.state,id).tile,at);
 const reset=go(s,map,{type:'unit-auto-clear'});assert.equal(unit(reset,id).autoOrder,undefined);assert(!G.transition(E,s,map,{type:'unit-auto',unit:s.units.find(u=>u.type==='traveler').id,enabled:true}).state.units.find(u=>u.type==='traveler').autoOrder);
});

test('quiet summary preserves new danger and groups routine changes once without rewriting journal',()=>{
 const {s}=fixture(),c=s.cities[0],q=next(s,q=>{
  q.cities[0].pop++;q.cities[0].buildings.push('granary');q.units.push({id:9000,type:'warrior',tile:c.tile,home:c.id,mp:2,hp:100});q.fieldFinds=[{key:'ruin:5',kind:'archive',tile:5,turn:s.turn,searchTurn:s.turn}];log(q,c.name+' grew to '+q.cities[0].pop+' population.');log(q,c.name+' finished Granary.');
 });
 const steps=[{type:'move',unit:123},{type:'improve',unit:124}],oldLog=JSON.stringify(q.log),summary=turnSummary(s,q,{steps});
 assert.equal(summary.text,'Turn '+q.turn+' · 1 cache ready');assert.equal(JSON.stringify(q.log),oldLog);
 q.rivals[0].war=true;const danger=turnSummary(s,q,{steps});assert.equal(danger.kind,'threat');assert.match(danger.text,/declares war on you/);assert.match(danger.text,/cache ready/);
 assert.equal(turnSummary(s,next(s,()=>{}),{steps}).text,'','no routine auto toast');
 const boring=next(s,r=>{r.cities[0].pop++;log(r,r.cities[0].name+' grew to '+r.cities[0].pop+' population.');log(r,'Ancient gate awakened: +4 science and up to 2 relic charges.');log(r,'Astronomy inspired · 96 science saved.')});
 assert.equal(turnSummary(s,boring,{steps}).text,'');assert.match(boring.log[0].text,/Astronomy inspired/);
 const rare=next(s,r=>{log(r,'Relic discovered: Lost compass.');log(r,'A trade opens near your settlement.')});assert.match(turnSummary(s,rare,{steps}).text,/Relic discovered/);assert.doesNotMatch(turnSummary(s,rare,{steps}).text,/auto orders/);

 const automated=turnSummary(s,s,{steps,paused:true},true);assert.match(automated.text,/Automation paused · 2 auto orders/);
 const recruited=q.units.at(-1);const gone=next(q,r=>{r.units=r.units.filter(u=>u.id!==recruited.id)});
 assert.deepEqual(turnChanges(q,gone),['1 unit lost']);assert.deepEqual(turnChanges(q,gone,[{type:'settle',unit:recruited.id}]),[]);
});

test('a threatened fortified standing unit keeps its real warning without a repeated manual order',()=>{
 const {s}=fixture();const q=G.clone(s),c=q.cities[0],geo=G.geometryOf(q),tile=geo.adjacent(c.tile)[0];q.cities=[];q.rivals[0].war=true;q.rivals[0].units=[];q.units.push({id:9100,type:'warrior',tile,mp:2,hp:100,fortified:true,standingFortify:true});q.explored=[...new Set([...q.explored,tile])];
 const danger=next(q,r=>r.rivals[0].units.push({id:9200,type:'warrior',tile,mp:2,hp:100}));
 assert(!pendingOrders(danger).units.some(u=>u.id===9100));assert.equal(turnHeadline(q,danger).text,'Enemy near your fortified Infantry.');assert.match(turnSummary(q,danger).text,/Enemy near your fortified Infantry/);
});
