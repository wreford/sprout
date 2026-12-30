import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';
import {citySelectionFacts,citySelectionHtml} from './city-selection.js';
import {atlasJourneyStatus,atlasJourneyAction,atlasJourneyCard,atlasCompactJourney,atlasGatesMenu,gatesLabel,atlasNextAction} from './atlas-journey.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function setup(){
 const s=G.clone(G.newLanding(824201,{id:'gateway',region:'aegean',victory:'sandbox',pace:'marathon'})),map=G.campaignMap(s),hero=s.units.find(u=>u.type==='traveler'),site=s.gateSites[0];s.explored=map.map(t=>t.i);return {s,map,hero,site}
}
test('no ruins known keeps a readable gate control without fog leakage',()=>{
 const {s,map}=setup();s.explored=s.explored.filter(k=>!map[k].site);const q=atlasJourneyStatus(E,s,map);assert.equal(q.gates.length,0);assert.equal(q.action,null);assert.match(q.detail,/Explore/);assert.match(atlasJourneyCard(E,s,map),/Gates/);assert.doesNotMatch(atlasGatesMenu(E,s,map),/data-do="locate-gate"/)
});
test('nearby dormant target offers actual legal awakening, then explains cooldown and movement',()=>{
 const {s,map,hero,site}=setup();hero.tile=site;const q=atlasJourneyStatus(E,s,map,site);assert.equal(q.action.type,'attune-gate');
 const out=G.transition(E,s,map,q.action);assert.equal(out.error,'');assert(out.state.attunedGates.includes(site));
 const rested=G.clone(out.state);rested.units.find(u=>u.type==='traveler').mp=0;const r=atlasJourneyStatus(E,rested,map,site);assert.equal(r.action,null);assert.match(r.detail,/Next turn|ready in/);
});
test('exact gate selection advances via the known legal route and cannot leak a second target',()=>{
 const {s,map,hero}=setup();const site=s.gateSites.find(t=>G.geometryOf(s).distance(hero.tile,t)>3);assert(site!==undefined);
 const q=atlasJourneyStatus(E,s,map,site);assert.equal(q.gate.tile,site);assert.equal(q.action?.type,'move');assert.equal(q.action.gate,site);assert.equal(q.action.knownOnly,true);
 const result=G.transition(E,s,map,q.action);assert.equal(result.error,'');assert(result.state.units.find(u=>u.id===hero.id).mp<hero.mp);
 const hidden=G.clone(s);hidden.explored=hidden.explored.filter(k=>k!==site);assert.equal(atlasJourneyAction(E,hidden,map,site),null)
});
test('held Atlas stays asleep, known gate and reason remain visible',()=>{
 const {s,map,hero,site}=setup();hero.tile=site;hero.held=true;const q=atlasJourneyStatus(E,s,map,site);assert.match(q.detail,/Wake/);assert.equal(atlasJourneyAction(E,s,map,site),null);assert.match(atlasJourneyCard(E,s,map,site),/Gates/);
});
test('an awakened gate with zero relic charge or a visited destination is not actionable',()=>{
 const {s,map,hero,site}=setup();hero.tile=site;s.attunedGates=[site];s.traveler.charge=0;
 let q=atlasJourneyStatus(E,s,map,site);assert.match(q.detail,/Needs 1 relic charge/);assert.equal(q.action,null);
 const next=G.clone(s);next.traveler.charge=6;next.expeditions=[{world:G.dimensionFor(next,site).id,turn:next.turn}];
 q=atlasJourneyStatus(E,next,map,site);assert(q.gate.visited);assert.equal(q.action,null);
});

test('compact phone inspector offers one permanently readable gate row and exact legal action',()=>{
 const {s,map,hero,site}=setup();hero.tile=site
 const html=atlasCompactJourney(E,s,map,site)
 assert.match(html,/class="atlas-compact"/);assert.match(html,/data-do="atlas-gates"/)
 assert.match(html,new RegExp('data-do="atlas-gate-step" data-id="'+site+'"'))
 assert.match(html,/Awaken gate/)
 const rest=G.clone(s);rest.units.find(u=>u.type==='traveler').held=true
 const sleeping=atlasCompactJourney(E,rest,map,site)
 assert.match(sleeping,/data-do="atlas-gates"/);assert.doesNotMatch(sleeping,/data-do="atlas-gate-step"/)
})
test('a gate behind a closed ring of hostile units has no route, and says so',()=>{
 const {s,map,hero}=setup(),geo=G.geometryOf(s),far=s.gateSites.find(t=>geo.distance(hero.tile,t)>3);s.rivals[0].war=true;s.rivals[0].units=geo.adjacent(hero.tile).map((tile,i)=>({id:9000+i,type:'warrior',tile,mp:2,hp:100}));
 const q=atlasJourneyStatus(E,s,map,far);assert.equal(q.action,null);assert.match(q.detail,/No known passable route/);
});

import {mapNotice,atlasMapGate} from './atlas-journey.js';
test('the map presents a single relevant notice, not a duplicate order summary',()=>{
 assert.deepEqual(mapNotice(),{kind:'none',label:''});
 assert.equal(mapNotice({finds:2,council:'Council',moving:true,threats:2}).label,'2 threats');
 assert.equal(mapNotice({finds:2,council:'Council',moving:true}).kind,'label');
 assert.equal(mapNotice({finds:2,council:'Council'}).label,'Council');
 assert.equal(mapNotice({finds:2}).kind,'finds');
 assert.equal(mapNotice({tactical:true}).label,'Tactical map');
});
test('tired Atlas can set a standing wait order without adding an extra row',()=>{
 const {s,map,hero,site}=setup();hero.tile=site;
 assert.equal(atlasMapGate(E,s,map).showRow,true);
 const rest=G.clone(s);rest.units.find(u=>u.type==='traveler').mp=0;
 const q=atlasMapGate(E,rest,map);assert.equal(q.showRow,true);assert.match(q.status,/Next turn/i);assert.match(atlasCompactJourney(E,rest,map),/Wait here/);
});
test('mobile map tools fold but retain controls, pinch contract and Next Action',()=>{
 const html=readFileSync(new URL('index.html',import.meta.url),'utf8'),js=readFileSync(new URL('game.js',import.meta.url),'utf8'),css=readFileSync(new URL('atlas-journey.css',import.meta.url),'utf8');
 for(const id of ['map-tools-toggle','map-tools-extra','center','zoom-in','zoom-out','map-key','mini-toggle','next'])assert(html.includes('id="'+id+'"'));
 assert.match(html,/aria-expanded="false" aria-controls="map-tools-extra"/);assert.match(html,/pinch to zoom/);
 assert.match(css,/#map-tools-toggle\[aria-expanded=false\]\+#map-tools-extra\{display:none\}/);
 assert.match(js,/u\.mp\?quick\('move'/);assert.match(js,/hasGateAction\?atlasCompactJourney/);assert.match(js,/quick\('auto',atlasExploring\(u\)\?'Pause auto':'Auto explore','atlas-adventure'/);
});

test('threat shortcut opens actual unit production in change-now mode, not the ongoing queue',()=>{
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8');
 assert.match(js,/data-do="project-dialog" data-category="unit" data-mode="now"/);
 assert.match(js,/case 'project-dialog':projectDialog\(id,d.category,d.mode\|\|null\)/);
 assert.match(js,/Your unit will fall/);
});


test('the main Atlas button describes the actual action and respects manual pause',()=>{
 const {s,map,hero,site}=setup();delete s.landing;hero.tile=site;s.explored=s.explored.filter(k=>!map[k].site);
 assert.deepEqual(atlasNextAction(E,s,map,hero),{kind:'explore',label:'Auto explore'});
 const paused=G.clone(s);paused.units.find(u=>u.type==='traveler').journey={gate:null,on:false};assert.equal(atlasNextAction(E,paused,map,paused.units.find(u=>u.type==='traveler')).kind,'manual');
 const known=G.clone(s);known.explored.push(site);const h=known.units.find(u=>u.type==='traveler');assert.deepEqual(atlasNextAction(E,known,map,h),{kind:'awaken',label:'Awaken gate',tile:site});const done=G.transition(E,known,map,{type:'attune-gate',unit:h.id,tile:site});assert.equal(done.error,'');
 const ready=G.clone(done.state);ready.turn+=G.expeditionCooldown(ready)+1;ready.units.find(u=>u.type==='traveler').mp=3;assert.equal(atlasNextAction(E,ready,map,ready.units.find(u=>u.type==='traveler')).kind,'enter');
 const resting=G.clone(ready);resting.units.find(u=>u.type==='traveler').held=true;assert.equal(atlasNextAction(E,resting,map,resting.units.find(u=>u.type==='traveler')).kind,'manual');
});

test('selecting an automatic unit does not show unrelated manual movement highlights',()=>{const js=readFileSync(new URL('game.js',import.meta.url),'utf8');assert.match(js,/function manualMoveReady\(u\)\{return !!u\?\.mp&&!G\.resting\(u\)&&!isAutoUnit\(u\)&&!G\.quietJourney\(state,u\)&&u.journey\?\.why!=='enter'\}/)});

test('city selection is a city summary, not a misleading production-unit portrait',()=>{
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8'),row=js.split('\n').find(l=>l.includes('return citySelectionHtml(facts'));assert(row);assert.doesNotMatch(row,/thumb\(c\.project|cycle-unit/);
 const {s,map}=setup(),out=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(out.error,'');
 const q=G.clone(out.state),c=q.cities[0];q.techs=G.TECHS.map(t=>t.id);
 for(const [project,verb] of [['builder','Training'],['granary','Building']]){
  c.project=project;const f=citySelectionFacts(E,q,map,c,G.economy(E,q,map,c)),html=citySelectionHtml(f,{yieldHtml:'',governorHtml:''});assert(f.hasProject);assert.equal(f.verb,verb);assert.match(html,/selection-line city-selection/);assert(html.includes('Production: '+verb+' '));assert.doesNotMatch(html,/<img|cycle-unit/);
 }
});


test('a gate with its own main action does not duplicate the button in Atlas’s inspector',()=>{const {s,map,hero,site}=setup();hero.tile=site;const view=atlasCompactJourney(E,s,map,site,{suppressStep:true});assert.match(view,/Ancient ruins/);assert.doesNotMatch(view,/data-do="atlas-gate-step"/);assert.match(view,/data-do="atlas-gates"/)});

test('compact cooldown says the actual remaining turns in one readable line without hiding the legal action',()=>{
 const {s,map,hero,site}=setup();hero.tile=site;s.lastGateTurn=s.turn;hero.mp=0;
 const n=G.gateCooldown(s),html=atlasCompactJourney(E,s,map,site);
 assert(n>0);assert.match(html,new RegExp('<small>Awaken in '+n+' turn'));
 assert.match(html,/Wait here/);assert.match(html,/Awakening ready in/);
 const next=G.clone(s);next.attunedGates=[site];next.expeditions=[{world:'previous-test-world',turn:next.turn}];
 const k=G.expeditionCooldown(next);assert(k>0);assert.match(atlasCompactJourney(E,next,map,site),new RegExp('<small>Opens in '+k+' turn'));
 const resting=G.clone(s);resting.units.find(u=>u.type==='traveler').held=true;assert.doesNotMatch(atlasCompactJourney(E,resting,map,site),/<small>Awaken in/);
});
test('an automatic journey without its next destination does not suggest a second auto order',()=>{
 const {s,map,hero}=setup();hero.mp=0;hero.journey={gate:null,on:true,mode:'expedition'};
 const html=atlasCompactJourney(E,s,map);assert.match(html,/<strong>Auto exploration<\/strong><small>Continues next turn/);assert.doesNotMatch(html,/data-do="atlas-gate-step"/);
 const far=G.geometryOf(s).around(hero.tile,3).find(k=>k!==hero.tile&&map[k].site)||s.gateSites.find(k=>G.geometryOf(s).distance(hero.tile,k)>2);
 assert(far!==undefined);const manual=G.clone(s);manual.units.find(u=>u.type==='traveler').journey={gate:null,on:false};const h=atlasCompactJourney(E,manual,map,far);assert.match(h,/Auto travel/);
});
