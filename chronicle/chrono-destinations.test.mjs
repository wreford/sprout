import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {chronoJumpOptions,chooseChronoJump,chronoDuration,jumpDiscoveryGoal} from './chrono-jumps.js'
import {destinationJumpOptions,firstDestinationOptions} from './chrono-destinations.js'
import {beginSaga,advanceSaga,restartAtDestination,sagaProgress,sagaSeed,openSagaChapter} from './saga-engine.js'
import {chapterSettings,SAGA_CHAPTERS} from './atlas-saga.js'
import {travelHtml,locationRestartHtml,routeGoalText,beginLocationHtml} from './saga-view.js'
import {readSave,saveText} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const cfg={culture:true,openingAdventure:1,openingPace:1,foundingCouncil:1,rosterVersion:5,worldLaws:1}
const fixture=(profile=4)=>{
 let a=beginSaga(G,G.newArchive(824201,true,{id:'random',...cfg}),{parallel:true,duration:'micro',profile}).archive
 if(profile===1)a={...a,saga:{...a.saga,jumpProfileVersion:1}}
 const s=G.clone(G.current(a));s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · lost';return G.commit(a,G.freeze(s),true)
}
test('destination profiles deterministic, three distinct histories even for an old archive; location display uses exact route geometry, actual year and goals',()=>{
 for(const seed of [824201,7,1999])for(const chapter of SAGA_CHAPTERS.slice(1)){
  const opts=destinationJumpOptions(G,seed,chapter.id,undefined,1)
  assert.deepEqual(opts,destinationJumpOptions(G,seed,chapter.id,undefined,1))
  assert.equal(opts.length,3);assert.equal(new Set(opts.map(j=>j.history.id)).size,3)
  for(const j of opts){assert.equal(j.settings.pace,'marathon');assert.equal(j.route.duration,j.duration.id);assert.equal(j.route.history,j.history.id);assert.equal(j.route.destinationVersion,1);assert.equal(j.settings.rivals<=G.worldSize(j.settings.size).maxRivals,true);assert(j.quote.includes(j.history.id));assert(j.duration.assumption.includes('Manual-play estimate'))}
 }
 for(const rootSeed of [1,824201,42,9999]){const opts=firstDestinationOptions(G,rootSeed);assert.equal(opts.length,5);assert.equal(new Set(opts.map(j=>j.arrival.region+j.history.name)).size,5);assert.equal(opts.filter(j=>j.history.id==="broken-union").length,1);assert.deepEqual(opts,firstDestinationOptions(G,rootSeed));assert.deepEqual([...new Set(opts.map(j=>j.duration.id))].sort(),['epic','marathon','micro','session']);assert(opts.some(j=>j.duration.estimatedMinutes===20));assert(opts.some(j=>j.duration.sixWorldEstimate==='200 h'))}
})
test('each real offered next destination binds exact location, map, rivals, route duration and goals; altered quote cannot cross',()=>{
 const a=fixture(1),before=E.hash(a),p=sagaProgress(G,a),opts=destinationJumpOptions(G,a.saga.rootSeed,p.next.id,undefined,1);
 const html=travelHtml(G,a,p,{escape:true});assert(!html.includes('chrono-duration'));assert.match(html,/Choose a destination/);assert.match(html,/data-destination-duration=/);
 for(const j of opts){assert(html.includes(j.history.name));assert(html.includes(j.arrival.name));assert(html.includes(j.duration.estimate));assert(html.includes(routeGoalText(j)));const jump={evacuate:true,jump:j.id,duration:j.duration.id,destinationQuote:j.quote,...cfg};
  const r=advanceSaga(G,E,a,jump);assert.equal(r.error,'');const s=G.current(r.archive)
  assert.equal(s.seed,j.seed);assert.deepEqual(s.arrival,j.arrival);assert.equal(G.sizeOf(s).id,j.settings.size);assert.equal(s.rivals.length,j.settings.rivals);assert.equal(s.scenario.parallel,j.history.id);assert.equal(G.paceKey(s),'marathon');assert.deepEqual(s.chronoJump,j.route);assert.equal(s.sagaDiscoveryGoal,jumpDiscoveryGoal(G,p.next,s,j.route));assert.equal(r.archive.saga.jumpProfileVersion,1);
  assert.deepEqual(G.current(openSagaChapter(G,r.archive,'stranded').archive),G.current(a));assert.deepEqual(readSave(saveText(r.archive)),r.archive)
  const altered=advanceSaga(G,E,a,{...jump,duration:j.duration.id==='epic'?'micro':'epic'});assert(altered.error);assert.equal(altered.archive,a)
 }
 assert.equal(E.hash(a),before)
})
test('first restart choice is a real seeded destination, no reroll; backup warning and exact profile bounds',()=>{
 const a=fixture(4),options=firstDestinationOptions(G,824201),html=locationRestartHtml(G,options)
 assert.match(html,/Download a complete backup/);assert(!html.includes('Choose your journey length'));assert(!html.includes('Micro journey'));assert(!html.includes('Epic odyssey'))
 for(const j of options){assert(html.includes(j.history.name));assert(html.includes(j.arrival.name));assert(html.includes(j.duration.estimate));assert(html.includes(routeGoalText(j)))}
 // Verify the actual short, ordinary and vast maps, rather than synthesizing a preview-only state.
 for(const j of [options.find(x=>x.duration.id==='micro'),options.find(x=>x.duration.id==='epic')]){
  const newBook=G.newArchive(j.seed,true,{...cfg,...j.settings}),result=restartAtDestination(G,a,newBook,j);assert.equal(result.error,'');const s=G.current(result.archive)
  assert.equal(s.seed,j.seed);assert.deepEqual(s.arrival,j.arrival);assert.equal(s.scenario.parallel,j.history.id);assert.equal(G.sizeOf(s).id,j.settings.size);assert.equal(s.rivals.length,j.settings.rivals);assert.equal(G.paceKey(s),'marathon');assert.deepEqual(s.chronoJump,j.route);assert.equal(s.sagaDiscoveryGoal,jumpDiscoveryGoal(G,SAGA_CHAPTERS[0],s,j.route));assert.equal(result.archive.saga.duration,j.duration.id)
  assert.equal(restartAtDestination(G,a,newBook,{...j,quote:'altered'}).archive,a)
  const wrong=G.newArchive(j.seed+1,true,{...cfg,...j.settings});assert.equal(restartAtDestination(G,a,wrong,j).archive,a)
 }
 assert(!beginLocationHtml(G,a).includes('Choose your journey length'))
})
test('legacy caller still chooses explicit length and seed exactly as before, with no new route marker',()=>{
 const a=fixture(4),p=sagaProgress(G,a),base=sagaSeed(a.saga.rootSeed,p.next.id),old=chooseChronoJump(a.saga.rootSeed,p.next.id,'steady',base,'micro',4)
 const r=advanceSaga(G,E,a,{evacuate:true,jump:'steady',duration:'micro'});assert.equal(r.error,'');const s=G.current(r.archive)
 assert.equal(s.seed,old.seed);assert.deepEqual(s.chronoJump,old.route);assert.equal(s.chronoJump.destinationVersion,undefined);assert.deepEqual(chronoJumpOptions(a.saga.rootSeed,p.next.id,base,'micro',4).find(j=>j.id==='steady'),old);assert.equal(chronoDuration('micro').estimatedMinutes,20)
})

test('modern ordinary short destinations have substantive goals, not a speed slider',()=>{
 let checked=0;
 for(const seed of [1,2,7,17,824201,824239])for(const chapter of SAGA_CHAPTERS.slice(1)){
  for(const j of destinationJumpOptions(G,seed,chapter.id,undefined,5)){
   if(j.duration.id!=='micro'||j.route.specialRule)continue;checked++;
   assert.equal(j.settings.pace,'marathon');assert(j.fresh>=5);
   if(j.goals.cities!==undefined)assert(j.goals.cities>=2);
   if(j.goals.worlds!==undefined)assert(j.goals.worlds>=2);
  }
 }
 assert(checked>0)
});

test('illustrated destination deck has one direct action per real offer and optional world-rule details',()=>{
 const choices=firstDestinationOptions(G,824201,5),html=locationRestartHtml(G,choices);
 assert.equal((html.match(/class="destination-card"/g)||[]).length,choices.length);
 assert.equal((html.match(/data-do="saga-confirm-restart"/g)||[]).length,choices.length);
 assert.equal((html.match(/<details><summary>/g)||[]).length,choices.length);
 for(const j of choices){
  assert(html.includes('src="art/'+j.history.art+'"'));
  assert(html.includes(j.duration.estimate));assert(html.includes(routeGoalText(j)));
 }
 assert(!html.includes('<details open'));assert.match(html,/Download a complete backup/);
});
