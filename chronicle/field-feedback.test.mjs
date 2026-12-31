import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {citylessProgress} from './cityless-expedition.js';
import {fieldFeedback,FIELD_CUES} from './field-feedback.js';
import {actionCue,turnCue} from './sound-policy.js';
import {mapEventEffects} from './map-events.js';
import {renderTacticalCue,TACTICAL_VARIANTS} from './tactical-sfx.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
test('three relics and home have distinct finite original tactile cues',()=>{
 const hashes=new Set();
 for(const key of [...Object.values(FIELD_CUES),'field-home'])for(let i=0;i<TACTICAL_VARIANTS;i++){
  const {samples,rate}=renderTacticalCue(key,i);
  assert.equal(rate,24000);assert(samples.length<=rate*.85);
  let power=0,peak=0;for(const n of samples){assert(Number.isFinite(n));peak=Math.max(peak,Math.abs(n));power+=n*n}
  assert(peak>.08&&peak<.72);assert(Math.sqrt(power/samples.length)>.009);
  assert.equal(samples[0],0);assert(Math.abs(samples.at(-1))<.005);
  hashes.add(createHash('sha256').update(Buffer.from(samples.buffer)).digest('hex'));
 }
 assert.equal(hashes.size,12)
});
test('actual field receipts emit one correct tactile cue and local non-portal glint; no reward on inspection, death or replay',()=>{
 let s=G.newLanding(824207,{id:'random',size:'compact',rivals:3,region:'aegean',pace:'marathon',victory:'sandbox',culture:true,openingAdventure:1,frontierEncounters:1,riverNetworks:1,spacedGates:1,gearTreeMode:1,citylessContract:2,tacticalRules:2,frontierPressure:1,frontierTactics:1});
 const map=G.campaignMap(s),geo=G.geometryOf(s),earned=[];
 const act=o=>{const prev=s,r=G.transition(E,s,map,o);assert.equal(r.error,'');s=r.state;
  const fb=fieldFeedback(prev,s);assert.deepEqual(fieldFeedback(s,s),[]);assert.deepEqual(mapEventEffects(s,s,o.type),[]);
  if(fb.length){
   const q=fb.at(-1);assert.equal(q.cue,q.kind==='field-home'?'field-home':FIELD_CUES[q.relic]);
   assert.equal(o.type==='turn'?turnCue(prev,s,r):actionCue(o.type,map[o.tile]?.terrain,false,prev,s,r,map),q.cue);
   assert.deepEqual(mapEventEffects(prev,s,o.type),fb.map(({cue,...effect})=>effect));
   earned.push(q.cue);
   assert.deepEqual(fieldFeedback({...prev,seed:prev.seed+1},s),[]);
   assert.deepEqual(fieldFeedback(prev,{...s,explored:[]}),[]);
  }
 };
 for(let i=0;i<260&&!citylessProgress(s).complete&&!citylessProgress(s).failed;i++){
  const p=citylessProgress(s),target=p.nextTile,hostile=s.frontierSites.find(v=>v.tile===target&&v.hp>0),hero=s.units.find(v=>v.type==='traveler');
  if(hostile){
   let moved=false;
   for(const u of [...s.units].filter(u=>G.isMilitary(u)&&u.mp).sort((a,b)=>Number(a.type==='traveler')-Number(b.type==='traveler'))){
    const range=G.MILITARY[u.type].range;
    const t=G.combatTargets(s,u).find(t=>t.kind==='hostile'&&t.id===hostile.id);if(t&&G.attackPreview(s,map,u,t,E).remainingHP>0){act({type:'attack',unit:u.id,target:t.id,kind:'hostile',rival:-1});moved=true;break}
    const plan=G.travelPlan(E,s,map,u.tile,{knownOnly:true,maxEdge:G.movement(u)}),choices=[...plan.dist].filter(([k])=>k!==target&&geo.distance(k,target)<=range).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
    if(!choices.length||choices[0][0]===u.tile)continue;
    const to=plan.route(choices[0][0])?.filter(k=>plan.dist.get(k)<=u.mp).at(-1);
    if(to!==undefined){act({type:'move',unit:u.id,tile:to,knownOnly:true});moved=true;break}
   }
   if(moved)continue
  }else if(hero.mp){
   const plan=G.travelPlan(E,s,map,hero.tile,{knownOnly:true,maxEdge:G.movement(hero)}),to=plan.route(target)?.filter(k=>plan.dist.get(k)<=hero.mp).at(-1);
   if(to!==undefined){act({type:'move',unit:hero.id,tile:to,knownOnly:true});continue}
  }
  act({type:'turn'})
 }
 assert(citylessProgress(s).complete,JSON.stringify(citylessProgress(s)));
 assert.deepEqual(earned,['field-sun','field-lens','field-hourglass','field-home']);
});
