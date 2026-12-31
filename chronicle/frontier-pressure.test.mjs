import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {planAutomation} from './automation.js';
import {endTurn} from './turn-flow.js';
import {turnSummary} from './headline.js';
import {sagaProgress,sagaRetreatStatus,advanceSaga,unifyRogueCampaign} from './saga-engine.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const go=(s,map,a)=>{const r=G.transition(E,s,map,a);assert.equal(r.error,'');return r.state};
const hero=s=>s.units.find(u=>u.type==='traveler');
function exposed(seed,pressure=true,target=null){
 const options={id:'random',region:'nile',size:'compact',pace:'marathon',rivals:1,frontierEncounters:1,frontierStories:1,foundingCouncil:1,...(pressure?{frontierPressure:1}:{})};
 const l=G.newLanding(seed,options),map=G.campaignMap(l),f=go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}),u=hero(f);
 const q=[...G.travelPlan(E,f,map,u.tile,{maxCost:u.mp,knownOnly:true}).dist].find(([k])=>{const risk=G.frontierPressureRisk(E,f,map,u,k);return risk&&(!target||risk.name===target)});
 const tile=q?.[0]??(seed===824199?188:186);
 const s=go(f,map,{type:'move',unit:u.id,tile,knownOnly:true});
 return {s,map,options,land:l}
}
test('two actual seeded frontier expeditions warn a full turn, then deal exact Sprout damage',()=>{
 for(const [seed,name,damage] of [[824199,'Wolf pack',9],[42,'Raider camp',17]]){
  const {s,map}=exposed(seed,true,name),u=hero(s),quote=G.frontierPressureRisk(E,s,map,u);assert.equal(u.hp,100);assert.equal(quote.name,name);assert.equal(quote.damage,damage);assert(!quote.armed);
  const warned=go(s,map,{type:'turn'}),w=hero(warned);assert.equal(w.hp,100);assert.deepEqual(w.frontierWarned,{id:quote.id,turn:warned.turn});assert(G.frontierPressureRisk(E,warned,map,w).armed);
  const restored=readSave(saveText(G.commit(G.newArchive(seed,true,{frontierPressure:1,frontierEncounters:1}),warned,true)));assert.deepEqual(G.current(restored),warned);
  const struck=go(warned,map,{type:'turn'});assert.equal(hero(struck).hp,100-damage);assert(struck.log.some(q=>q.text.includes(name+' strikes Atlas Jackson')&&q.text.includes(damage+' HP lost')));
  const retreat=G.frontierWithdrawal(E,warned,map,w);assert(retreat);const away=go(warned,map,retreat);assert.equal(G.frontierPressureRisk(E,away,map,hero(away)),null);
  const safe=go(away,map,{type:'turn'});assert.equal(hero(safe).hp,100);assert.equal(hero(safe).frontierWarned,undefined);
 }
});
test('old unmarked worlds remain passive; a hidden site cannot warn or strike; standing guard reduces exact risk',()=>{
 const old=exposed(824199,false),next=go(go(old.s,old.map,{type:'turn'}),old.map,{type:'turn'});assert.equal(hero(next).hp,100);assert.equal(hero(next).frontierWarned,undefined);
 const {s,map}=exposed(824199),q=G.frontierPressureRisk(E,s,map,hero(s)),hidden=G.clone(s);hidden.explored=hidden.explored.filter(k=>k!==q.tile);assert.equal(G.frontierPressureRisk(E,G.freeze(hidden),map,hero(hidden)),null);
 const w=go(s,map,{type:'turn'}),guard=go(w,map,{type:'fortify',unit:hero(w).id});assert.equal(G.frontierPressureRisk(E,guard,map,hero(guard)).damage,4);assert.equal(hero(go(guard,map,{type:'turn'})).hp,96);
});
test('a deliberately ignored fatal warning removes Atlas; earned memories may still cross through actual retreat',()=>{
 const {s,map,options}=exposed(42,true,'Raider camp'),w=go(s,map,{type:'turn'}),raw=G.clone(w);hero(raw).hp=10;
 const a=unifyRogueCampaign(G,G.commit(G.newArchive(raw.seed,true,options),G.freeze(raw),true)),before=G.current(a);
 assert.equal(G.frontierPressureRisk(E,before,map,hero(before)).damage,10);
 const fallen=go(before,map,{type:'turn'});assert.equal(hero(fallen),undefined);assert.equal(hero(G.ensureHero(fallen)),undefined);assert(fallen.log.some(x=>x.text.includes('unit lost')));
 const book=G.commit(a,fallen,true),p=sagaProgress(G,book,map),r=sagaRetreatStatus(G,book,p);assert(!p.atlasAlive&&!p.complete&&r.emergency&&r.allowed);
 const escaped=advanceSaga(G,E,book,{evacuate:true});assert.equal(escaped.error,'');assert(escaped.archive.saga.completed[p.chapter.id].lost);assert.equal(escaped.archive.saga.completed[p.chapter.id].retreat.kind,'emergency');
});
test('ordinary auto units use the same warned retreat order, not an unseen loss',()=>{
 const {s,map}=exposed(824199),w=go(s,map,{type:'turn'}),q=G.clone(w),u=hero(q);u.type='scout';u.autoOrder=true;u.hp=6;
 const initial=G.freeze(q),plan=planAutomation(E,initial,map,{research:false,production:false,scouts:true,builders:false,settlers:false,military:false,runOnNext:true},new Set(),{},32);
 assert(plan.steps.some(a=>a.type==='move'&&a.unit===u.id));const escaped=plan.state.units.find(a=>a.id===u.id);assert.equal(G.frontierPressureRisk(E,plan.state,map,escaped),null);assert.equal(escaped.hp,6);
});
test('rival held scout gets the same full warning and the same damage as a player scout',()=>{
 const {s,map}=exposed(824199),raw=G.clone(s),r=raw.rivals[0],site=G.frontierPressureRisk(E,s,map,hero(s));
 const unit={id:raw.nextId++,type:'scout',tile:hero(s).tile,hp:100,mp:0,home:r.cities[0].id,held:true};
 // This controlled rival unit has already explored the site. Holding prevents
 // the ordinary CPU retreat for this test, exactly like a player's Wait.
 r.explored=[...new Set([...r.explored,site.tile,unit.tile])];r.units.push(unit);
 const w=go(G.freeze(raw),map,{type:'turn'}),u=w.rivals[0].units.find(u=>u.id===unit.id);
 assert(u);assert.equal(u.hp,100);assert.deepEqual(u.frontierWarned,{id:site.id,turn:w.turn});
 assert.equal(G.frontierPressureRisk(E,G.rivalPerspective(w,0),map,u).damage,site.damage);
 const struck=go(w,map,{type:'turn'});assert.equal(struck.rivals[0].units.find(u=>u.id===unit.id).hp,100-site.damage);
});

test('real player warning and strike receipts carry exact danger and never repeat on same-turn review',()=>{
 for(const [seed,name,damage] of [[824199,'Wolf pack',9],[42,'Raider camp',17]]){
  const {s,map}=exposed(seed,true,name),u=hero(s),risk=G.frontierPressureRisk(E,s,map,u);
  const warned=endTurn(E,s,map);assert.equal(warned.error,'');assert.deepEqual(warned.frontierPressureEvents,[{kind:'warning',unitId:u.id,unitName:'Atlas Jackson',tile:u.tile,siteId:risk.id,siteTile:risk.tile,name,damage,lost:false}]);
  assert.equal(warned.state.frontierPressureEvents,undefined);assert.match(turnSummary(s,warned.state,warned).text,new RegExp(name+' threatens Atlas Jackson · retreat or risk '+damage+' HP'));assert.equal(turnSummary(s,warned.state,warned).focusUnit,u.id);
  // A reload/preview of the same completed turn does not play or report again.
  assert.doesNotMatch(turnSummary(warned.state,warned.state,warned).text,/threatens Atlas Jackson/);
  const struck=endTurn(E,warned.state,map);assert.equal(struck.error,'');assert.deepEqual(struck.frontierPressureEvents,[{...warned.frontierPressureEvents[0],kind:'strike'}]);assert.equal(hero(struck.state).hp,100-damage);
  assert.match(turnSummary(warned.state,struck.state,struck).text,new RegExp(name+' strikes Atlas Jackson · '+damage+' HP lost'));assert.equal(turnSummary(warned.state,struck.state,struck).focusUnit,undefined);
  const w=hero(warned.state),away=go(warned.state,map,G.frontierWithdrawal(E,warned.state,map,w)),safe=endTurn(E,away,map);assert.equal(safe.frontierPressureEvents,undefined);
 }
});
test('actual automatic scout retreat suppresses a resolved warning; real strike survives even if later moves',()=>{
 const {s,map}=exposed(824199),q=G.clone(s),u=hero(q);u.type='scout';u.autoOrder=true;u.hp=6;
 const auto={settings:{research:false,production:false,scouts:true,builders:false,settlers:false,military:false,runOnNext:true},overrides:{},skip:[]};
 const warned=G.transition(E,G.freeze(q),map,{type:'turn'});assert.equal(warned.frontierPressureEvents?.[0].kind,'warning');
 const actual=endTurn(E,G.freeze(q),map,auto,{fresh:false});assert.equal(actual.error,'');assert(!actual.frontierPressureEvents?.some(e=>e.kind==='warning'));assert.equal(actual.state.units.find(a=>a.id===u.id).hp,6);
 const fatal=G.transition(E,warned.state,map,{type:'turn'});assert.equal(fatal.frontierPressureEvents[0].kind,'strike');assert.equal(fatal.frontierPressureEvents[0].damage,6);assert.equal(fatal.frontierPressureEvents[0].lost,true);
});
test('no receipt exposes private rival pressure or changes old world state',()=>{
 const old=exposed(824199,false);assert.equal(endTurn(E,old.s,old.map).frontierPressureEvents,undefined);
 const {s,map}=exposed(824199),q=G.clone(s),u=hero(q),risk=G.frontierPressureRisk(E,s,map,u);
 const away=G.travelPlan(E,s,map,u.tile,{knownOnly:true,maxCost:3}).dist;
 const safe=[...away.keys()].find(k=>k!==u.tile&&!G.frontierPressureRisk(E,s,map,u,k));assert(Number.isInteger(safe));
 const r=q.rivals[0],id=q.nextId++;r.explored=[...new Set([...r.explored,risk.tile,u.tile])];r.units.push({id,type:'scout',tile:u.tile,hp:100,mp:0,home:r.cities[0].id,held:true});u.tile=safe;
 const warned=G.transition(E,G.freeze(q),map,{type:'turn'});assert.deepEqual(warned.state.rivals[0].units.find(v=>v.id===id).frontierWarned,{id:risk.id,turn:warned.state.turn});assert(!warned.frontierPressureEvents?.some(v=>v.unitId===id));
});
