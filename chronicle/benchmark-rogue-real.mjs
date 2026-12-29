// An earned-run acceptance harness. NO assignment to game state, synthetic
// milestones, cloned cities, patched science balances or invented expeditions.
// Only real generation, transition, Watch, and saga reducers are permitted.
// node benchmark-rogue-real.mjs 824201 120 shelter,steady,peril,shelter,steady
// Optional fourth argument is chapter ID to retreat after five actual turns.
// A missing goal stops the run and exits nonzero, never fills a milestone in.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {advanceSaga,beginSaga,sagaProgress,sagaRetreatStatus,sagaFinished,openSagaChapter} from './saga-engine.js'
import {parallelForChapter} from './parallel-histories.js'
import {watchStep} from './watch-model.js'
import {packTravelPlan,packItems,stashItems,chronoGems} from './atlas-pack.js'
import {readSave,saveText,packValue} from './world-saves.js'
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,16)
const source=()=>readFileSync(new URL('game.sp',import.meta.url),'utf8')
function missing(p){return p.goals.filter(q=>!q.done).map(q=>q.key+': '+q.value+'/'+q.target)}
function style(p){const needs=new Set(p.goals.filter(q=>!q.done).map(q=>q.key))
 if(needs.has('cities'))return 'expansion'
 if(needs.has('domestic')||needs.has('maritime')||needs.has('pacts'))return 'commerce'
 if(needs.has('archive')||needs.has('celestial'))return 'wonders'
 if(needs.has('discoveries'))return 'science'
 return 'balanced'
}
function dispatch(engine,s,map,order){const r=G.transition(engine,s,map,order);return r.error?s:r.state}
function instruct(engine,s,map,p){
 // A saga player does not need to trust unrelated development heuristics.
 // Intentionally choose actual eligible projects needed for the visible goal.
 // All costs, work, prerequisites and turns are still paid normally.
 const pending=new Set(p.goals.filter(g=>!g.done).map(g=>g.key))
 for(const [need,project] of [['archive','archive'],['celestial','celestial']]){
  if(!pending.has(need)||s.cities.some(c=>c.project===project))continue
  const c=s.cities.filter(c=>!c.project&&G.availableProject(s,c,project,map)).sort((a,b)=>b.pop-a.pop||a.id-b.id)[0]
  if(c)s=dispatch(engine,s,map,{type:'project',city:c.id,project})
 }
 if(pending.has('domestic')&&s.cities.length>1&&!s.cities.some(c=>c.buildings.includes('market')||c.project==='market')){
  const c=s.cities.find(c=>!c.project&&G.availableProject(s,c,'market',map));if(c)s=dispatch(engine,s,map,{type:'project',city:c.id,project:'market'})
 }
 if(pending.has('maritime')){
  for(const c of s.cities.filter(c=>!c.project&&!c.buildings.includes('harbor')&&G.availableProject(s,c,'harbor',map)))s=dispatch(engine,s,map,{type:'project',city:c.id,project:'harbor'})
 }
 return s
}
export async function playRealRogue({seed=824201,limit=120,routes=['shelter','steady','peril','shelter','steady'],retreatChapter=null,onChapter=()=>{}}={}){
 const E=await createEngine(source()),newBook=G.newArchive(seed,true,{id:'random',size:'compact',rivals:2,pace:'standard',culture:true,openingPace:1,tacticalRules:2,parallel:parallelForChapter(seed,'stranded',3)}),start=beginSaga(G,newBook,{parallel:true,duration:'micro',profile:3});
 if(start.error)throw Error(start.error)
 let a=start.archive,chapters=[],sequence=0
 while(!sagaFinished(a)){
  let s=G.current(a),p=sagaProgress(G,a),map=G.campaignMap(s),turns=0
  if(s.openingPace!==1||G.tacticalRules(s)!==2)throw Error('Current journey rules missing in '+p.chapter.id)
  if(s.landing){const first=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});if(first.error)throw Error(first.error);s=first.state;a=G.commit(a,s);p=sagaProgress(G,a,map)}
  let escaped=false
  while(!p.complete&&turns<limit){
   if(p.chapter.id===retreatChapter&&turns>=5&&sagaRetreatStatus(G,a,p).voluntary){escaped=true;break}
   if(s.victory||!p.atlasAlive){escaped=true;break}
   const q=instruct(E,s,map,p),next=watchStep(E,q,map,style(p),{encounters:true}).state
   if(next===s||next.turn!==s.turn+1)throw Error('Game did not advance at '+p.chapter.id+' turn '+s.turn)
   s=next;a=G.commit(a,s,true);turns++;p=sagaProgress(G,a,map)
  }
  const row={chapter:p.chapter.id,history:s.scenario.parallel,route:s.chronoJump?.id||'landing',seed:s.seed,turns,success:p.complete&&!escaped,retreat:escaped,goals:p.goals.map(q=>({key:q.key,value:q.value,target:q.target,done:q.done})),missing:missing(p),cityCount:s.cities.length,heroAlive:p.atlasAlive,victory:s.victory||'',pack:{items:packItems(s).length,stash:stashItems(s).length,gems:chronoGems(s)},state:sha(s)}
  if(!p.complete&&!escaped){chapters.push(row);onChapter(row);return {seed,completed:false,chapters,blocked:row.chapter+' at '+turns+' turns: '+row.missing.join(', ')}}
  const plan=packTravelPlan(s),next=advanceSaga(G,E,a,{jump:routes[sequence++%routes.length],duration:'micro',evacuate:escaped})
  if(next.error)throw Error(next.error+' at '+row.chapter)
  const receipt=next.archive.saga.completed[row.chapter];if(!receipt||receipt.turn!==s.turn||!!receipt.lost!==escaped)throw Error('Invalid chapter receipt')
  if(escaped&&receipt.parallelMarks.some(m=>m.startsWith('crossing:')||m.startsWith('jump:')))throw Error('Unearned victory credit')
  row.receipt={marks:receipt.parallelMarks?.length||0,loss:receipt.retreat??null}
  if(p.next){const landing=G.current(next.archive);if(sha(packItems(landing))!==sha(plan.items)||sha(stashItems(landing))!==sha(plan.stash)||chronoGems(landing)!==plan.gems-(receipt.retreat?.gemCost||0))throw Error('Crossing changed owned gear')}
  // Full in-memory lossless save followed by actual decode before the next
  // chapter. Also prove the regular bounded game-save path retains its head.
  const packed=readSave(packValue(next.archive));if(sha(packed)!==sha(next.archive))throw Error('Lossless save differs after '+row.chapter)
  const bounded=readSave(saveText(next.archive));if(sha(G.current(bounded))!==sha(G.current(next.archive)))throw Error('Bounded save lost the current world')
  row.savedHead=sha(G.current(packed));chapters.push(row);onChapter(row);a=packed
 }
 const visits=chapters.map(row=>{const q=openSagaChapter(G,a,row.chapter);if(q.error)throw Error(q.error);return {chapter:row.chapter,sameHead:sha(G.current(q.archive))===row.state}})
 if(visits.some(v=>!v.sameHead))throw Error('Returning to an archived world changed its head')
 return {seed,completed:true,won:chapters.filter(q=>q.success).length,retreated:chapters.filter(q=>q.retreat).length,chapters,visits}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=await playRealRogue({seed:Number(process.argv[2]||824201),limit:Number(process.argv[3]||120),routes:process.argv[4]?.split(',')||undefined,retreatChapter:process.argv[5]||null,onChapter:r=>console.error(JSON.stringify(r))})
 console.log(JSON.stringify(result,null,2));if(!result.completed)process.exitCode=1
}
