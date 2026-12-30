import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {cityDiplomacyFacts,cityDiplomacyHtml,cityDiplomacyList,giftText} from './city-state-view.js';import {collectWatchEvents,sceneRecipe} from './watch-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const l=G.newLanding(824201,{id:'sandbox',size:'large',rivals:3,pace:'standard',cityStateDensity:'dense',cityStateStrength:10}),map=G.campaignMap(l);
const base=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state;
const edit=(s,f)=>{let d=G.clone(s);f(d);return G.freeze(d)};
const c=base.cityStates[0],known=edit(base,d=>{d.explored=[...new Set([...d.explored,c.tile])];d.gold=100});
const allied=edit(known,d=>{d.cityStatePacts=[c.id];d.cityStateQuests={[c.id]:[{type:'learn',key:'writing',from:0,need:1,done:1,paid:[0,0,160,0]}]};d.explored=[...new Set([...d.explored,...d.rivals.map(r=>r.cities[0].tile)])]});
test('fog hides unknown cities; unallied gift is explicitly potential and actual compact cost quoted',()=>{
 const hidden=edit(known,d=>{d.explored=d.explored.filter(x=>x!==c.tile)});assert.equal(cityDiplomacyHtml(G,E,hidden,map,c.id),'');const html=cityDiplomacyHtml(G,E,known,map,c.id);
 assert.match(html,/Potential: \+20 gold/);assert.match(html,/25 gold/);assert.doesNotMatch(html,/data-do="city-state-favour"/);
});
test('closest friendship shows real 10x capital bonus rather than the old base offer',()=>{
 const close=edit(allied,d=>{d.cityStateClosest=[c.id]});const q=cityDiplomacyFacts(G,E,close,map,c.id);assert.deepEqual(q.actual,[0,0,30,0]);assert.deepEqual(G.cityStateYield(close,close.cities[0],E),q.actual);const h=cityDiplomacyHtml(G,E,close,map,c.id);
 assert.match(h,/\+30 gold \/ turn/);assert.match(h,/\+10 gold<\/b> \/ turn extra/);assert.match(h,/Closest friend/);assert.match(h,/\+160 gold received/);
});
test('favours and requests on the menu are actual legal actions; one-tap claimed gifts vanish',()=>{
 const q=cityDiplomacyFacts(G,E,allied,map,c.id),o=q.favour.options.find(x=>x.ready);assert(o);const h=cityDiplomacyHtml(G,E,allied,map,c.id);assert.match(h,/data-do="city-state-favour"/);assert.match(h,/1 owed/);
 const next=G.transition(E,allied,map,{type:'city-state-favour',id:c.id,...(o.choice?{choice:o.choice}:{})});assert.equal(next.error,'');assert.match(cityDiplomacyHtml(G,E,next.state,map,c.id),/0 owed/);assert.match(cityDiplomacyHtml(G,E,next.state,map,c.id),/Previous favours/);
 assert.doesNotMatch(cityDiplomacyList(G,E,next.state,map,'ready'),/data-do="city-state-menu"/);
});
test('list filters ready, friends and unaffiliated cities; no unnecessary mandatory action',()=>{
 assert.match(cityDiplomacyList(G,E,allied,map,'ready'),/1 favour ready/);assert.match(cityDiplomacyList(G,E,known,map,'ready'),/No cities in this view/);assert.match(cityDiplomacyList(G,E,known,map,'other'),/Potential|potential/);
 assert.match(cityDiplomacyList(G,E,allied,map,'friend'),/Friend|Compact/);
});
test('all nine specialty paintings exist; Watch reuses actual specialty image',()=>{
 for(const k of Object.keys(G.CITY_STATE_SPECIALTIES))assert(existsSync(new URL('art/city-'+k+'-v93.webp',import.meta.url)),k);
 const events=collectWatchEvents(edit(known,d=>{d.explored=d.explored.filter(x=>x!==c.tile)}),known,map),ev=events.find(x=>x.kind==='city-state');
 assert(ev);assert.equal(sceneRecipe(ev,known).art.file,'city-'+G.cityStateSpecialty(known,map,c)+'-v93.webp');
});
test('compact action quotes the exact cheapest ready terms or missing requirement before secondary details',async()=>{
 const {cityDiplomacyNext}=await import('./city-state-view.js');
 let q=cityDiplomacyFacts(G,E,known,map,c.id),n=cityDiplomacyNext(q,known);assert.equal(n.kind,'compact');assert.equal(n.cost,25);assert(n.ready);assert.equal(n.short,'Delegation · 25 gold');
 const free=edit(known,d=>d.cities[0].buildings.push('market'));q=cityDiplomacyFacts(G,E,free,map,c.id);n=cityDiplomacyNext(q,free);assert.equal(n.cost,0);assert(n.ready);assert.equal(n.short,'Free compact ready');
 const h=cityDiplomacyHtml(G,E,free,map,c.id);assert.match(h,/Sign free compact<\/span><span>Free/);assert(h.indexOf('city-state-sign')<h.indexOf('Find on map'));
 const result=G.transition(E,free,map,{type:'city-state-pact',id:c.id});assert.equal(result.error,'');assert.equal(result.state.gold,free.gold);assert.match(cityDiplomacyHtml(G,E,result.state,map,c.id),/Friendship compact/);
 const poor=edit(known,d=>d.gold=9),locked=cityDiplomacyNext(cityDiplomacyFacts(G,E,poor,map,c.id),poor);assert(!locked.ready);assert.equal(locked.short,'Need 16 more gold');assert.match(cityDiplomacyHtml(G,E,poor,map,c.id),/data-do="city-state-sign"[^>]+disabled/);
});
test('earned free favour comes before request history and only the real eligible action is emphasized',async()=>{
 const {cityDiplomacyNext}=await import('./city-state-view.js'),q=cityDiplomacyFacts(G,E,allied,map,c.id),next=cityDiplomacyNext(q,allied);assert.equal(next.kind,'favour');assert.equal(next.ready.length,1);assert.deepEqual(next.ready,q.favour.options.filter(x=>x.ready));
 const h=cityDiplomacyHtml(G,E,allied,map,c.id);assert(h.indexOf('data-do="city-state-favour"')<h.indexOf('>Requests<'));assert.match(h,/class="choice dip-favour primary"/);assert(h.includes(next.ready[0].detail));
 const ended=edit(allied,d=>d.victory='Defeat · old era');assert.equal(cityDiplomacyNext(cityDiplomacyFacts(G,E,ended,map,c.id),ended).kind,'none');assert.doesNotMatch(cityDiplomacyHtml(G,E,ended,map,c.id),/data-do="city-state-favour"/);
});
