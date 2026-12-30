import test from 'node:test';import assert from 'node:assert/strict';import {existsSync,statSync} from 'node:fs';
import * as G from './game-model.js?v=91-scouts-20261228';
import {TECH_ART,techPicture,atCurrentRate,rateNote,unlockLine,techRequirements,unmetRequirements,discoveryUnlocks} from './research-view.js?v=91-scouts-20261228';
test('opening and illustrated historical discoveries have paintings; other discoveries keep symbols',()=>{
 assert.deepEqual(Object.keys(TECH_ART).sort(),['irrigation','masonry','sailing','pottery','writing','currency','metallurgy','navigation','printing','sanitation','steam','electricity','radio','paved-roads','field-engineering'].sort());
 assert(Object.keys(TECH_ART).every(id=>G.techCatalog({pavedRoads:1,fieldworks:1}).some(t=>t.id===id)));
 assert(!G.techCatalog({}).some(t=>t.id==='paved-roads'||t.id==='field-engineering'));
 assert.equal(TECH_ART['field-engineering'],'frontier-fort-map-v178.webp');
 assert(!G.techCatalog({pavedRoads:1}).some(t=>t.id==='field-engineering'));
 for(const [id,file] of Object.entries(TECH_ART)){const at=new URL('./art/'+file,import.meta.url);assert(existsSync(at),file);assert(statSync(at).size<100000);const html=techPicture(id,'<svg/>');assert(html.includes(file));assert(html.indexOf('<svg/>')<html.indexOf(file),'the symbol stays beneath')}
 for(const t of G.TECHS)if(!TECH_ART[t.id])assert.equal(techPicture(t.id,'<svg/>'),'<span class="tech-icon"><svg/></span>');
 assert(!techPicture('constructor','<svg/>').includes('art/'));
});
test('a forecast names the current rate and never promises more than the next turn',()=>{
 assert.equal(atCurrentRate(G.researchEstimate(14,1,80),'~66 turns'),'~66 turns at the current rate');
 assert.equal(atCurrentRate(G.researchEstimate(80,1,80),'Next turn'),'Next turn');
 assert.equal(atCurrentRate(G.researchEstimate(0,0,80),'Stalled'),'Stalled');
 assert.equal(rateNote(1),'Turns at the current rate, +1 science');assert.equal(rateNote(0),'No science income yet');
});
test('short unlock lists stay on the card and long ones fold with nothing left out',()=>{
 assert.equal(unlockLine([]),null);assert.deepEqual(unlockLine(['Harbor','Navigation']),{text:'Opens Harbor · Navigation',more:null});
 for(const t of G.TECHS){const names=[...Object.values(G.PROJECTS).filter(p=>p.req===t.id).map(p=>p.name),...G.TECHS.filter(x=>x.req===t.id).map(x=>x.name)],line=unlockLine(names);if(names.length<=3)assert(!line?.more);else{assert.deepEqual(line.more,names);assert(line.text.endsWith('and '+(names.length-2)+' more'))}}
});

test('all direct prerequisites and unlocks are described, with learned prerequisites omitted',()=>{
 const techs=[{id:'a',name:'Writing'},{id:'b',name:'Currency'},{id:'c',name:'Charter',req:'a',also:['b','a']}];
 assert.deepEqual(techRequirements(techs[2]),['a','b']);
 assert.deepEqual(unmetRequirements(techs[2],['a'],techs),['Currency']);
 assert.deepEqual(unmetRequirements(techs[2],[],techs),['Writing','Currency']);
 assert.deepEqual(discoveryUnlocks(techs[1],techs,{market:{req:'b'}},k=>k),['market','Charter']);
});

import {compactTechRow,activeResearchLine,researchScreenHtml} from './research-view.js?v=91-scouts-20261228';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import {chooseDevelopment} from './automation.js?v=99-harvest';
import {researchChoices} from './automation-policy.js?v=92-culture';
test('portrait default begins with useful choices and no repeated science, mode tabs, era deck or large advisor',()=>{
 const tech=G.TECHS.find(t=>t.id==='irrigation'),row=compactTechRow({tech,picture:'<img alt="">',costIcon:'<svg/>',enabled:true,cost:80,time:'~30 turns',accessibleTime:'~30 turns at the current rate',recommended:true,saving:6,objective:'Build a farm',unlocks:['Writing','Field terraces'],leads:['Writing']});
 assert.match(row,/data-do="research" data-tech="irrigation"/)
 assert.match(row,/Farms yield \+1 extra food/)
 assert.match(row,/Suggested/)
 assert.match(row,/~30 turns/)
 assert.match(row,/−6 inspired/)
 assert.doesNotMatch(row,/<details/,'quick choice is full-width, no second tap')
 assert.match(row,/Leads to Writing/);assert.doesNotMatch(row,/Build a farm/,'earned inspiration has no repeated objective')
 const h=researchScreenHtml({active:'',queueCount:2,available:[row],future:'FUTURE_PRIVATE',known:'KNOWN_PRIVATE',eraProgress:'ERA_PRIVATE',context:'CONTEXT_PRIVATE',queueHtml:'QUEUE_PRIVATE'});
 assert.match(h,/Planner · 2/)
 assert(h.indexOf('Planner')<h.indexOf('data-tech="irrigation"'))
 assert.doesNotMatch(h,/Stored science|Per turn|era-overview|subtabs|national-advisor|PRIVATE/)
})
test('planner alone shows queued orders, prerequisites, era progress, and conditions',()=>{
 const tech=G.TECHS.find(t=>t.id==='astronomy'),row=compactTechRow({tech,picture:'<svg/>',costIcon:'<svg/>',planning:true,enabled:true,requirements:['Engineering'],route:['Writing','Engineering'],cost:110,time:'~24 turns'});
 assert.match(row,/data-do="plan-research" data-tech="astronomy"/)
 assert.match(row,/Needs Engineering/);assert.match(row,/Via Writing → Engineering/)
 const h=researchScreenHtml({planning:true,active:'ACTIVE',queueCount:2,queueHtml:'QUEUE',available:[],future:row,known:'KNOWN',eraProgress:'ERA',context:'CONTEXT'});
 for(const t of ['Research plan','data-mode="now"','ACTIVE','QUEUE','data-tech="astronomy"','KNOWN','Era progress','ERA','Research conditions','CONTEXT'])assert(h.includes(t),t)
 const done=compactTechRow({tech,picture:'<svg/>',done:true});assert.match(done,/disabled/);assert.match(done,/Known/)
 const blocked=compactTechRow({tech,picture:'<svg/>',requirements:['Engineering']});assert.match(blocked,/disabled/);assert.match(blocked,/Needs Engineering/)
})
test('current discovery is one compact progress line, with exact remaining science and ETA',()=>{
 const h=activeResearchLine({tech:{name:'Pottery'},picture:'<img alt="">',progress:'<div role="progressbar"></div>',time:'~6 turns',remaining:18,saving:2})
 assert.match(h,/Current research/);assert.match(h,/Pottery/);assert.match(h,/~6 turns/);assert.match(h,/18 science left/);assert.match(h,/role="progressbar"/)
 assert.doesNotMatch(h,/Stored science|Per turn|science income/)
})
test('recommendation and queue use real shared Sprout strategy and orders, not UI-only assumptions',async()=>{
 const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),s=G.clone(G.newWorld()),map=G.campaignMap(s);s.research=null;
 const available=G.TECHS.filter(t=>G.availableTech(s,t)),suggested=chooseDevelopment(E,s,map,researchChoices(E,available),{focus:'balanced',horizon:0});
 assert.equal(suggested.horizon,0);assert(available.some(t=>t.id===suggested.choice.key))
 const chosen=G.transition(E,s,map,suggested.choice.order);
 assert.equal(chosen.error,'');assert.equal(chosen.state.research,suggested.choice.key);
 const plan=G.transition(E,chosen.state,map,{type:'plan-research',tech:'astronomy'});
 assert.equal(plan.error,'');assert(G.queuedResearch(plan.state).includes('astronomy'))
 assert.equal(s.research,null)
 const cleared=G.transition(E,plan.state,map,{type:'clear-research-plan'});assert.equal(cleared.error,'');assert.equal(G.queuedResearch(cleared.state).length,0)
})
test('live entry wiring opens ordinary selector by default, keeps planner click actions, and uses ATLAS in the game header only',()=>{
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8'),html=readFileSync(new URL('index.html',import.meta.url),'utf8')
 assert.match(html,/<div class="brand">[^\n]*<h1>ATLAS<\/h1>/)
 assert.match(html,/<h1>ATLAS<br><em>CHRONOEXPLORER<\/em><\/h1>/)
 assert.match(js,/if\(t==='research'&&tab!=='research'\)researchPlanning=false/)
 assert.match(js,/if\(!researchPlanning\)return researchScreenHtml\(base\)/)
 assert.match(js,/case 'research-mode':researchPlanning=d.mode==='plan';render\(\);sheet.scrollTop=0/)
 assert.doesNotMatch(js,/getItem\(gameStorageKey\('chrono-research-mode'\)\)/)
 assert.match(js,/case 'plan-research':if\(act\(\{type:'plan-research',tech:d.tech\}\)/)
})

test('only the redundant choose-research footer disappears; all distinct next actions remain',()=>{
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8'),css=readFileSync(new URL('research-view.css',import.meta.url),'utf8');
 assert.match(js,/next\.dataset\.redundant=String\(tab==='research'&&qa.kind==='research'&&!researchPlanning&&!autoRunning&&!thinking&&!state.landing&&!state.victory&&!snapshotPreview\)/);
 assert.match(css,/#app\[data-screen=research\]:has\(#next\[data-redundant=true\]\) #turn-control\{display:none\}/);
 assert.match(css,/#app\[data-screen=research\]:has\(#next\[data-redundant=true\]\) \.inspector\{bottom:0\}/);
})

import {discoveryChart,discoveryChartState,researchChartHtml} from './research-view.js';
test('research chart shows every actual prerequisite and direct successor exactly once',()=>{
 for(const focus of G.TECHS){
  const chart=discoveryChart(G.TECHS,focus.id);
  assert.equal(chart.centre,focus);
  assert.deepEqual(chart.parents.map(t=>t.id),techRequirements(focus));
  assert.deepEqual(chart.children.map(t=>t.id),G.TECHS.filter(t=>techRequirements(t).includes(focus.id)).map(t=>t.id));
  assert(chart.children.length<=4,'all paths fit a phone row');
 }
 assert.equal(discoveryChart([],null),null);
 assert.deepEqual(discoveryChart(G.TECHS,'tides').parents.map(t=>t.id),['electricity','navigation']);
});
test('chart distinguishes known, active, queued, available, locked without changing the campaign',()=>{
 const known=['irrigation'],active='writing',queue=['architecture'],available=new Set(['pottery']);
 for(const [id,want] of [['irrigation','known'],['writing','active'],['architecture','planned'],['pottery','available'],['electricity','locked']])assert.equal(discoveryChartState(id,known,active,queue,available),want);
 const h=researchChartHtml({techs:G.TECHS,focus:'writing',known,active,queue,available,picture:()=>'<svg/>',quote:{cost:18,saving:0},costIcon:'<svg/>',time:'~8 turns',route:[],forecast:'ETA unknown'});
 assert.match(h,/class="discovery-node known" data-do="research-focus" data-tech="irrigation"/);
 assert.match(h,/class="discovery-node active chosen"[^>]*aria-pressed="true"/);
 assert.match(h,/also needs Currency/);assert.match(h,/Research in progress/);assert.doesNotMatch(h,/data-do="plan-research"/);
 assert.equal((h.match(/class="discovery-links"/g)||[]).length,2);
 assert.equal((h.match(/class="(?:earned|unearned)"/g)||[]).length,5);
});
test('every planned path uses the existing research reducer, including multi-parent goals',async()=>{
 const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),s=G.clone(G.newWorld()),m=G.campaignMap(s);
 s.techs=[];s.research=null;s.researchQueue=[];s.science=0;
 for(const id of ['tides','lenses','canning','weather','parts','specialties']){
  const focus=G.TECHS.find(t=>t.id===id),route=G.researchPath(s,id),quote=G.researchQuote(E,s,focus);
  const h=researchChartHtml({techs:G.TECHS,focus:id,known:s.techs,active:s.research,queue:[],available:new Set(G.TECHS.filter(t=>G.availableTech(s,t)).map(t=>t.id)),picture:()=>'<svg/>',quote,costIcon:'<svg/>',time:'~10 turns',route,forecast:'ETA unknown'});
  assert.match(h,new RegExp('data-do="plan-research" data-tech="'+id+'"'));
  assert(h.includes(String(quote.cost)+' science'));
  for(const req of techRequirements(focus))assert(h.includes(G.TECHS.find(t=>t.id===req).name));
  const planned=G.transition(E,s,m,{type:'plan-research',tech:id});
  assert.equal(planned.error,'');assert.deepEqual([planned.state.research,...G.queuedResearch(planned.state)],route);
  assert.equal(s.research,null);assert.deepEqual(s.researchQueue,[]);
 }
});
test('chart is opt-in planner; quick chooser remains compact and browsing nodes does not issue an order',()=>{
 const pathHtml='<section>CHART_ONLY</section>',future='LONG_CATALOG';
 const h=researchScreenHtml({planning:true,pathHtml,future,available:['CHOICE']});
 assert(h.indexOf('CHART_ONLY')<h.indexOf('All discoveries'));
 assert.match(h,/<details class="tech-group discovery-catalog"><summary>All discoveries<\/summary>/);
 assert.doesNotMatch(researchScreenHtml({planning:false,pathHtml,future}),/CHART_ONLY|LONG_CATALOG/);
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8');
 assert.match(js,/case 'research-focus':if\(tab==='research'&&researchPlanning&&G.techCatalog\(state\).some\(t=>t.id===d.tech\)\)\{researchFocus=d.tech;render\(\);sheet.scrollTop=0;\}break/);
 assert.match(js,/G.researchPath\(state,focus.id\)/);assert.match(js,/G.researchPlanForecast\(engine,state,rate,route\)/);
});


test('the simple research page makes current-rate estimates explicit without adding a setting',()=>{const view=researchScreenHtml({available:['CHOICE'],rateHint:'Estimated at +1 science/turn'});assert.match(view,/Estimated at \+1 science\/turn/);assert.match(view,/CHOICE/);assert.match(researchScreenHtml({available:['CHOICE'],active:'ACTIVE',rateHint:'Estimated at +1 science/turn'}),/Switch research · Estimated at \+1 science\/turn/);assert.match(researchScreenHtml({available:['CHOICE'],rateHint:'No science income yet'}),/No science income yet/)});

test('quick cards expose next discoveries as context rather than guaranteed unlocks',()=>{
 const row=compactTechRow({tech:{id:'a',name:'Writing',desc:'Libraries'},picture:'<svg/>',costIcon:'<svg/>',enabled:true,cost:48,time:'Stalled',objective:'Visit a ruin',leads:['Engineering','Mathematics','Printing'],unlocks:['Library','Engineering','Mathematics','Printing']});
 assert.match(row,/Leads to Engineering · Mathematics \+1 more/);
 assert.match(row,/aria-label="[^"]*Leads to Engineering · Mathematics · Printing/);
 assert.match(row,/Inspiration: Visit a ruin/);assert.match(row,/Stalled/);
 assert.doesNotMatch(row,/Opens |<details/);
 const planner=compactTechRow({tech:{id:'a',name:'Writing',desc:'Libraries'},picture:'<svg/>',costIcon:'<svg/>',planning:true,enabled:true,objective:'Visit a ruin',unlocks:['Library','Engineering','Mathematics','Printing']});
 assert(planner.indexOf('</button>')<planner.indexOf('<details'));
 assert.match(planner,/Visit a ruin/);assert.match(planner,/Library · Engineering · Mathematics · Printing/);
});
