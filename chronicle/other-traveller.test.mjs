import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {atlasJourneyAction} from './atlas-journey.js';
import {otherTravellerOffer,otherTravellerHtml} from './other-traveller.js';
import {beginSaga,advanceSaga,sagaProgress,sagaRetreatStatus} from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';
import {watchHeroOrder} from './watch-model.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function go(a,act){const s=G.current(a),r=G.transition(E,s,G.campaignMap(s),act);assert.equal(r.error,'',act.type);return G.commit(a,r.state,act.type==='turn')}
function first(seed=824239,enabled=true){let a=beginSaga(G,G.newArchive(seed,true,{id:'random',size:'compact',region:'nile',rivals:3,pace:'marathon',victory:'sandbox',culture:true,openingPace:1,openingAdventure:1,otherTraveller:enabled?1:0}),{parallel:true,duration:'micro',profile:3}).archive;
 a=go(a,{type:'settle',unit:G.current(a).units.find(u=>u.type==='settler').id});let s=G.current(a),map=G.campaignMap(s),tile=G.knownGates(s,map)[0].tile;assert.equal(otherTravellerOffer(s,map),null);
 for(let i=0;i<14&&!G.expeditionOptions(s,map).length;i++){const step=atlasJourneyAction(E,s,map,tile);a=go(a,step?.type==='move'||step?.type==='attune-gate'?step:{type:'turn'});s=G.current(a)}
 const g=G.expeditionOptions(s,map).find(x=>x.tile===tile);assert(g);return go(a,{type:'expedition',tile:g.tile,choice:0})
}
test('Vale appears after a real expedition, makes an exact once-per-Earth exchange, persists earned trust at crossing',()=>{
 let a=first(),s=G.current(a),map=G.campaignMap(s);const note=otherTravellerOffer(s,map);assert(note?.useful);assert.equal(note.trust,0);assert.equal(note.cost,8);assert.match(otherTravellerHtml(s,map),/Letter from Elias Vale/);
 const q=G.clone(s);q.science=60;a=G.commit(a,G.freeze(q));s=G.current(a);const offer=otherTravellerOffer(s,map);
 assert.equal(watchHeroOrder(E,s,map,'balanced')?.type,'other-traveller-trade');
 const before=JSON.stringify(s),after=go(a,{type:'other-traveller-trade'}),n=G.current(after);assert.equal(JSON.stringify(s),before);assert.equal(n.science,s.science-8);assert.equal(n.traveler.charge,s.traveler.charge+offer.charge);assert.equal(n.otherTraveller.trust,1);
 if(offer.target!==null){assert(!s.explored.includes(offer.target));assert(n.explored.includes(offer.target));assert(G.knownGates(n,map).some(g=>g.tile===offer.target))}
 assert.equal(otherTravellerOffer(n,map).letter,offer.letter);assert.match(otherTravellerHtml(n,map),/Exchange completed/);assert(G.transition(E,n,map,{type:'other-traveller-trade'}).error);
 a=readSave(saveText(after));assert.deepEqual(G.current(a).otherTraveller,n.otherTraveller);
 for(let i=0;i<8&&!sagaRetreatStatus(G,a).voluntary&&!sagaProgress(G,a).complete;i++)a=go(a,{type:'turn'});
 const p=sagaProgress(G,a),cross=advanceSaga(G,E,a,{jump:'shelter',duration:'micro',evacuate:!p.complete});assert.equal(cross.error,'');assert.deepEqual(G.current(cross.archive).otherTraveller,{version:1,trust:1});assert.equal(otherTravellerOffer(G.current(cross.archive),G.campaignMap(G.current(cross.archive))),null);
});
test('old journeys never acquire a letter or trade; poor players cannot spend unavailable science',()=>{const old=G.current(first(824239,false)),map=G.campaignMap(old);assert.equal(otherTravellerOffer(old,map),null);assert(G.transition(E,old,map,{type:'other-traveller-trade'}).error);const s=G.clone(G.current(first()));s.science=0;const offer=otherTravellerOffer(s,G.campaignMap(s));assert(offer&&!offer.affordable);assert(G.transition(E,s,G.campaignMap(s),{type:'other-traveller-trade'}).error);assert.match(otherTravellerHtml(s,G.campaignMap(s)),/disabled/)});
test('simulation Watch accepts the new opt-in, and old API does not opt in',async()=>{const {simulateBatch,simulationWorldSettings}=await import('./simulation.js');const cfg={games:1,turns:1,seed:824201,mode:'cached',policy:'balanced',driver:'watch',campaign:true,size:'compact',rivals:2,pace:'marathon',includeState:true};assert.equal(simulationWorldSettings({otherTraveller:1}).otherTraveller,1);assert(!Object.hasOwn(simulationWorldSettings({}),'otherTraveller'));const run=await simulateBatch(readFileSync(new URL('game.sp',import.meta.url),'utf8'),{...cfg,otherTraveller:1});assert.deepEqual(run.results[0].state.otherTraveller,{version:1,trust:0});const old=await simulateBatch(readFileSync(new URL('game.sp',import.meta.url),'utf8'),cfg);assert.equal(old.results[0].state.otherTraveller,undefined)});
