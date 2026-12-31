import {singleCityStatus} from './single-city.js';
// Atlas is the narrative constant. The civilization is not her inventory.
// These definitions describe successor campaigns; the engine owns transition,
// save migration, remapping unit ids and actual carryover effects.
import {citylessProgress,citylessGoals} from './cityless-expedition.js';
import {closingGateStatus} from './closing-gate.js';
import {freedomStatus} from './broken-union.js';
const chapters=[
 {id:'stranded',name:'I · Stranded',art:'saga-stranded-v88.webp',scenario:'random',era:'random',region:'random',size:'compact',rivals:3,
  intro:'The gate falls silent. Atlas must convince people who have never seen her world that tomorrow is worth building.',
  clue:'A familiar symbol appears on a stone that was old before she arrived.',
  goals:[['cities',2],['discoveries',4],['worlds',1]]},
 {id:'first-gate',name:'II · The First Gate',art:'saga-first-gate-v88.webp',scenario:'gateway',era:'classical',region:'random',size:'large',rivals:6,
  intro:'What looked like a broken machine is part of a network. The stories of other worlds may be records of journeys already taken.',
  clue:'A traveller’s mark recurs beneath the doorway. The handwriting is almost hers.',
  goals:[['cities',3],['discoveries',10],['worlds',3]]},
 {id:'roads',name:'III · Roads of the Twelve',art:'saga-roads-v88.webp',scenario:'navigation',era:'classical',region:'aegean',size:'grand',rivals:12,
  intro:'The gate has scattered knowledge and people among rival kingdoms. Atlas needs a civilization that can make peace as effectively as it wages war.',
  clue:'Three independent maps describe the same impossible island. None of the mapmakers has met the others.',
  goals:[['cities',4],['discoveries',10],['pacts',3],['domestic',1]]},
 {id:'archive',name:'IV · The Broken Archive',art:'saga-archive-v88.webp',scenario:'gateway',era:'renaissance',region:'random',size:'large',rivals:8,
  intro:'A chronicle contains fragments of her own journal, long before she wrote them. If history can remember someone who has not yet arrived, perhaps it can also forget.',
  clue:'Someone has erased every reference to the final doorway except an illustration of the sky.',
  goals:[['cities',3],['discoveries',18],['archive',1],['worlds',2]]},
 {id:'far-shore',name:'V · The Far Shore',art:'saga-far-shore-v88.webp',scenario:'maritime',era:'industrial',region:'aegean',size:'grand',rivals:12,
  intro:'The route home follows the sea roads. The ruined map links lost continents, improbable islands and the stories she once read as a child.',
  clue:'The chart is not a map of the sea. It is a map of choices.',
  goals:[['cities',4],['discoveries',24],['maritime',1],['worlds',2]]},
 {id:'home',name:'VI · Home',art:'saga-home-v88.webp',scenario:'gateway',era:'modern',region:'random',size:'huge',rivals:12,
  intro:'The last gate offers a way back, but no proof that the world beyond it is the world Atlas left. She can go home, or stay to see what this world becomes.',
  clue:'The last page is blank. For the first time, the book does not know what happens next.',
  goals:[['cities',4],['worlds',6],['celestial',1],['discoveries',27]]}
]
export const SAGA_CHAPTERS=Object.freeze(chapters.map(x=>Object.freeze({...x,goals:Object.freeze(x.goals.map(Object.freeze))})))
const labels={cities:'Cities established',discoveries:'Technologies discovered',worlds:'Different worlds explored',pacts:'Active peaceful pacts',domestic:'Domestic trade route',archive:'Completed Archive',maritime:'Maritime trade route',celestial:'Completed Celestial Atlas',turns:'Era turns played'}
export const chapterOf=id=>SAGA_CHAPTERS.find(x=>x.id===id)??SAGA_CHAPTERS[0]
export function chapterSettings(id,overrides={}){
 const q=chapterOf(id)
 // Explicit chapter goal is separate from the civilization's ordinary standings.
 // Free play prevents the normal scenario's victory rule from ending this story.
 return {id:q.scenario,era:q.era,region:q.region,size:q.size,rivals:q.rivals,pace:'marathon',victory:'sandbox',turnLimit:150,...overrides}
}
export function chapterFacts(s){
 const cities=s.cities??[],buildings=new Set(cities.flatMap(c=>c.buildings??[]))
 return {cities:cities.length,discoveries:new Set(s.techs??[]).size,worlds:new Set((s.expeditions??[]).map(e=>e.world)).size,
 pacts:(s.rivals??[]).filter(r=>r.treaty&&!r.war&&!r.defeated).length,domestic:Number(!!s.domesticTrade),maritime:Number(!!s.maritimeTrade),archive:Number(buildings.has('archive')),celestial:Number(buildings.has('celestial'))}
}
// Later landings already know earlier-era technology. Require four fresh
// discoveries (or every remaining discovery), rather than rewarding the landing.
export function discoveryGoal(chapter,era,techs,eras){
 const cutoff=eras.findIndex(e=>e.id===era),before=cutoff>0?techs.filter(t=>eras.findIndex(e=>e.id===t.era)<cutoff).length:0
 return Math.min(techs.length,Math.max(chapter.goals.find(([k])=>k==='discoveries')?.[1]??0,before+Math.min(4,techs.length-before)))
}
export function chapterProgress(s,id=s.sagaChapter??'stranded',{siteCount=Infinity,discoveryTarget=s.sagaDiscoveryGoal}={}){
 const field=citylessProgress(s);
 if(field){const chapter=chapterOf(id);return {chapter,goals:citylessGoals(s),complete:field.complete,atlasAlive:field.atlasAlive,next:SAGA_CHAPTERS[SAGA_CHAPTERS.indexOf(chapter)+1]??null,field}}
 const single=singleCityStatus(s);if(single){const chapter=chapterOf(id),atlasAlive=(s.units??[]).some(u=>u.type==='traveler');return {chapter,goals:single.goals,complete:atlasAlive&&single.complete,atlasAlive,next:SAGA_CHAPTERS[SAGA_CHAPTERS.indexOf(chapter)+1]??null,singleCity:single}}
 const trial=closingGateStatus(s);
 if(trial){const chapter=chapterOf(id),atlasAlive=(s.units??[]).some(u=>u.type==='traveler');return {chapter,goals:trial.goals,complete:atlasAlive&&trial.complete,atlasAlive,next:SAGA_CHAPTERS[SAGA_CHAPTERS.indexOf(chapter)+1]??null,trial}}
 const chapter=chapterOf(id),facts={...chapterFacts(s),turns:Math.max(0,(s.turn||1)-1)},
      duration=Number.isInteger(s.chronoJump?.goals?.turns)&&s.chronoJump?.duration==='epic'?s.chronoJump.goals.turns:0,
      entries=duration>0?[...chapter.goals,['turns',duration]]:chapter.goals;
 const goals=entries.map(([key,target])=>{
  // Older random worlds could have fewer doorways or rivals. Retain their game,
  // and scale only those geographic requirements; never invent discoveries.
  const max=key==='worlds'?siteCount:key==='pacts'?(s.rivals??[]).filter(r=>!r.defeated).length:Infinity
  const routeTarget=['cities','worlds','pacts','turns'].includes(key)&&Number.isInteger(s.chronoJump?.goals?.[key])&&s.chronoJump.goals[key]>0?s.chronoJump.goals[key]:target;
  const need=Math.min(key==='discoveries'?(discoveryTarget??target):routeTarget,max)
  const note=key==='pacts'&&need<routeTarget?(need===0?'No surviving rivals. Diplomacy milestone waived.':'Only '+max+' surviving rival'+(max===1?'':'s')+'; peace with each is enough.'):key==='discoveries'&&facts[key]<need?((need-facts[key])+' more '+(need-facts[key]===1?'discovery':'discoveries')+' to learn.'):''
  return {key,label:labels[key],value:facts[key],target:need,done:facts[key]>=need,...(note?{note}:{})}
 })
 const freedom=freedomStatus(s);if(freedom)goals.push({key:'freedom',label:'Open the Lantern Road',value:freedom.progress,target:3,done:freedom.complete,note:freedom.complete?'Sanctuary network established.':'Build Granary + Market in your first city; sign Lantern Ferry compact.'});
 const atlasAlive=(s.units??[]).some(u=>u.type==='traveler'),complete=atlasAlive&&goals.every(q=>q.done)
 const idx=SAGA_CHAPTERS.indexOf(chapter)
 return {chapter,goals,complete,atlasAlive,next:SAGA_CHAPTERS[idx+1]??null}
}
// All memories are kept, even if the player takes only a limited set of tools.
// Never pass these as new-world expeditions: those affect world-specific gates.
export function journeyMemories(s){
 const field=citylessProgress(s),fieldArtifacts=(field?.earned||[]).map(r=>['field-'+r.id,{id:'field-'+r.id,artifact:r.name,choice:'field-cache',turn:r.turn}]);
 const artifacts=[...new Map([...fieldArtifacts,...(s.sagaCarryover?.artifacts??[]).map(e=>[e.id,e]),...(s.expeditions??[]).map(e=>[e.world,{id:e.world,artifact:e.artifact,choice:e.choice,turn:e.turn}])]).values()]
 // A second encounter can recruit the same named companion. Prefer the
 // mastered individual, then the more experienced one, then journey progress.
 // Sort a fresh list; never alter the immutable chapter's unit ordering.
 const candidates=(s.units??[]).filter(u=>u.companion).slice().sort((a,b)=>Number(!!b.mastered)-Number(!!a.mastered)||(Number(b.companion==='plateau'&&b.type==='scout'&&b.trailblazer===1)-Number(a.companion==='plateau'&&a.type==='scout'&&a.trailblazer===1))||(b.xp??0)-(a.xp??0)||(b.journeyProgress??0)-(a.journeyProgress??0)||(a.id??0)-(b.id??0))
 const companions=[],seen=new Set()
 for(const u of candidates)if(!seen.has(u.companion)){
  seen.add(u.companion);companions.push({id:u.companion,type:u.type,xp:u.xp??0,mastery:u.mastery??null,mastered:!!u.mastered,progress:u.journeyProgress??0,...(u.companion==='plateau'&&u.type==='scout'&&u.trailblazer===1?{trailblazer:1}:{})})
 }
 return {seed:s.seed,turn:s.turn,arrival:s.arrival??null,outcome:s.victory||s.campaign?.achieved||null,artifacts,companions,knowledge:[...new Set(s.techs??[])],cityNames:(s.cities??[]).map(c=>c.name)}
}
export function carryoverOffer(s){
 const memory=journeyMemories(s)
 return {memory,limits:{artifacts:2,companions:1,knowledge:1},artifacts:memory.artifacts,companions:memory.companions,knowledge:memory.knowledge}
}
export function selectCarryover(s,choice={}){
 const offer=carryoverOffer(s),choose=(available,asked,max,key=x=>x.id)=>[...new Set(asked??[])].map(id=>available.find(o=>key(o)===id)).filter(Boolean).slice(0,max)
 return {artifacts:choose(offer.artifacts,choice.artifacts,2),companions:choose(offer.companions,choice.companions,1),knowledge:choose(offer.knowledge,choice.knowledge,1,x=>x)}
}
