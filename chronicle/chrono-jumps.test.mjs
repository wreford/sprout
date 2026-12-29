import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {chapterOf,chapterSettings,chapterProgress,SAGA_CHAPTERS} from './atlas-saga.js';
import {sagaSeed} from './saga-engine.js';
import {parallelLegacy,parallelForChapter} from './parallel-histories.js';
import {chronoJumpOptions,chooseChronoJump,jumpDiscoveryGoal,jumpBonusMarks,CHRONO_JUMPS} from './chrono-jumps.js';

const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const chapters=SAGA_CHAPTERS.slice(1);
test('all route offers are deterministic, safe smaller than standard and hard larger where possible; standard seed preserved',()=>{
 for(const seed of [7,824201,19681])for(const chapter of chapters){
  const base=sagaSeed(seed,chapter.id),opts=chronoJumpOptions(seed,chapter.id,base),[safe,std,hard]=opts;
  assert.deepEqual(opts,chronoJumpOptions(seed,chapter.id,base));
  assert.equal(std.seed,base);assert.equal(std.settings.size,chapter.size);assert.equal(std.settings.rivals,chapter.rivals);
  assert.equal(new Set(opts.map(x=>x.seed)).size,3);
  assert(opts.every(x=>x.settings.parallel===parallelForChapter(seed,chapter.id)&&x.settings.rivals<=G.worldSize(x.settings.size).maxRivals));
  assert(G.worldSize(safe.settings.size).w*G.worldSize(safe.settings.size).h<=G.worldSize(std.settings.size).w*G.worldSize(std.settings.size).h);
  assert(G.worldSize(hard.settings.size).w*G.worldSize(hard.settings.size).h>=G.worldSize(std.settings.size).w*G.worldSize(std.settings.size).h);
  assert(safe.settings.rivals<=std.settings.rivals&&std.settings.rivals<=hard.settings.rivals);
  for(const key of ['archive','domestic','maritime','celestial'])if(Object.hasOwn(std.goals,key))assert(safe.goals[key]===1&&hard.goals[key]===1);
 }
});
test('every route opens an actual valid game, settles legally and records viable goals and real starting economics',()=>{
 const root=824201;
 for(const chapter of chapters){
  const opts=chronoJumpOptions(root,chapter.id),arrivals=[];
  for(const opt of opts){
   const initial=G.newLanding(opt.seed,chapterSettings(chapter.id,{...opt.settings,culture:true,cityStateDensity:'normal',cityStateStrength:1}));
   const next=G.freeze({...initial,chronoJump:opt.route,sagaDiscoveryGoal:jumpDiscoveryGoal(G,chapter,initial,opt.route)});
   assert.equal(next.rivals.length,opt.settings.rivals);
   assert.equal(next.scenario.difficulty,opt.settings.difficulty);
   assert.equal(next.scenario.parallel,opt.settings.parallel);
   const map=G.campaignMap(next),siteCount=map.filter(t=>t.site).length;
   const progress=chapterProgress(next,chapter.id,{siteCount});
   const discovery=progress.goals.find(g=>g.key==='discoveries');
   assert(discovery.target<=G.TECHS.length&&discovery.target>discovery.value);
   for(const goal of progress.goals){if(goal.key==='worlds')assert(goal.target<=siteCount);if(goal.key==='pacts')assert(goal.target<=next.rivals.length)}
   const out=G.transition(E,next,map,{type:'settle',unit:next.units.find(u=>u.type==='settler').id});
   assert.equal(out.error,'');assert.equal(out.state.chronoJump.id,opt.id);assert.equal(out.state.cities.length,1);
   arrivals.push(next)
  }
  const [safe,std,hard]=arrivals;
  assert(safe.gold>std.gold&&std.gold>hard.gold,'actual starting resources order in '+chapter.id);
  assert(hard.rivals.every(r=>r.gold>std.rivals[0].gold),'real rival advantage');
 }
});
test('safe milestones actually differ and dangerous chapter bonus is fixed per completed chapter',()=>{
 const q=chapterOf('roads'),safe=chooseChronoJump(8,q.id,'shelter'),hard=chooseChronoJump(8,q.id,'peril');
 const state=G.newLanding(safe.seed,chapterSettings(q.id,{...safe.settings,culture:true}));
 const p=chapterProgress({...state,chronoJump:safe.route},q.id);
 assert.equal(p.goals.find(g=>g.key==='cities').target,3);assert.equal(p.goals.find(g=>g.key==='pacts').target,2);
 assert.equal(jumpBonusMarks({},q.id).length,0);
 const marks=jumpBonusMarks({chronoJump:{...hard.route,bonusMarks:9998}},q.id);
 assert.equal(marks.length,3);assert.equal(new Set(marks).size,3);
 assert.deepEqual(jumpBonusMarks({chronoJump:hard.route},q.id),marks);
 const replay=[...marks,...marks];
 assert.equal(parallelLegacy({roads:{parallelMarks:replay}}).marks,3);
 assert.deepEqual(jumpBonusMarks({chronoJump:{id:'invented'}},q.id),[]);
});

test('duration estimates are explicit planning assumptions and shorter/epic modes change actual maps, pace and goals',async()=>{
 const {CHRONO_DURATIONS,chronoDuration}=await import('./chrono-jumps.js');
 assert.equal(chronoDuration('micro').estimatedMinutes,20);assert.equal(chronoDuration('epic').sixWorldEstimate,'200 h');assert.equal(chronoDuration('epic').fiveJumpEstimate,'166.7 h');
 assert(CHRONO_DURATIONS.every(d=>d.assumption.includes('Manual-play estimate')));
 const q=chapterOf('first-gate'),root=824201,base=sagaSeed(root,q.id),micro=chooseChronoJump(root,q.id,'steady',base,'micro'),epic=chooseChronoJump(root,q.id,'steady',base,'epic');
 assert.equal(micro.settings.size,'compact');assert.equal(epic.settings.size,'huge');
 assert.equal(micro.settings.pace,'standard');assert.equal(epic.settings.pace,'marathon');
 assert(micro.goals.cities<epic.goals.cities&&micro.goals.worlds<epic.goals.worlds);
 for(const opt of [micro,epic]){
  const s=G.newLanding(opt.seed,chapterSettings(q.id,{...opt.settings,culture:true}));
  assert.equal(G.sizeOf(s).id,opt.settings.size);
  assert.equal(G.paceKey(s),opt.settings.pace);
  assert.equal(s.campaign.turnLimit,opt.settings.turnLimit*G.gamePace(s).turnScale)
 }
});
