// A whole six-chapter saga, played by the real rules (Watch), saved the way the page saves it at
// every crossing, and then visited again chapter by chapter.
//   node --expose-gc benchmark-saga.mjs [seed] [most turns in one chapter]
// Every chapter's goals are played for. If a chapter runs out of turns first, the missing goals are
// written in so that the saga can go on, and the row says which: that crossing was not earned.
import {performance} from 'node:perf_hooks'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {watchStep} from './watch-model.js'
import {SAGA_CHAPTERS,carryoverOffer} from './atlas-saga.js'
import {beginSaga,advanceSaga,openSagaChapter,sagaProgress,sagaFinished} from './saga-engine.js'
import {saveText,readSave,packValue} from './world-saves.js'
export const ROOMS=[3600000,1800000,900000,400000]; // What the page tries, in this order.
const sha=x=>createHash('sha256').update(typeof x==='string'?x:JSON.stringify(x)).digest('hex').slice(0,12),ms=x=>Math.round(x)
const books=a=>({[a.saga.active]:{active:a.active,branches:a.branches},...a.saga.worlds}),turnsKept=a=>Object.fromEntries(SAGA_CHAPTERS.flatMap(c=>books(a)[c.id]?[[c.id,Math.max(...books(a)[c.id].branches.map(b=>b.history.length))]]:[]))
export function saveSizes(archive){
 let t=performance.now();const whole=packValue(archive).length,packMs=ms(performance.now()-t)
 return {wholeChars:whole,packMs,rooms:ROOMS.map(room=>{t=performance.now();const text=saveText(archive,room),saveMs=ms(performance.now()-t);t=performance.now();const back=readSave(text),readMs=ms(performance.now()-t);return {room,chars:text.length,fits:text.length<=room,saveMs,readMs,kept:turnsKept(back),presentKept:Object.entries(books(archive)).every(([id,b])=>b.branches.every((q,i)=>sha(q.history.at(-1))===sha(books(back)[id].branches[i].history.at(-1))))}})}
}
// Settle, then play until the goals are met. Watch is the player, and every turn is stored as the page stores it.
function playChapter(engine,archive,limit){
 let s=G.current(archive);const map=G.campaignMap(s);let turns=0
 if(s.landing){const out=G.transition(engine,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});if(out.error)throw Error(out.error);s=engine.intern(out.state);archive=G.commit(archive,s)}
 while(turns<limit&&!sagaProgress(G,archive,map).complete&&!s.victory){s=engine.intern(watchStep(engine,s,map,'balanced').state);archive=G.commit(archive,s,true);turns++}
 const p=sagaProgress(G,archive,map),missing=[...p.goals.filter(g=>!g.done).map(g=>g.key),...(p.atlasAlive?[]:['atlas'])]
 return {archive,turns,missing,ended:s.victory||null}
}
function writeIn(archive,missing){
 const s=G.clone(G.current(archive)),add=(k,b)=>{if(!s.cities.some(c=>c.buildings.includes(b)))s.cities[0].buildings.push(b)},need=Object.fromEntries(sagaProgress(G,archive).goals.map(g=>[g.key,g.target]))
 for(const k of missing){
  if(k==='archive'||k==='celestial')add(k,k)
  if(k==='domestic')s.domesticTrade={turn:s.turn,from:s.cities[0].name,to:s.cities[0].name,tile:s.cities[0].tile,kind:'road'}
  if(k==='maritime')s.maritimeTrade={turn:s.turn,from:s.cities[0].name,to:s.cities[0].name,tile:s.cities[0].tile,kind:'sea'}
  if(k==='discoveries')for(const t of G.TECHS)if(s.techs.length<need[k]&&!s.techs.includes(t.id))s.techs.push(t.id)
  if(k==='pacts')for(const r of s.rivals)if(s.rivals.filter(r=>r.treaty&&!r.war&&!r.defeated).length<need[k]&&!r.defeated){r.treaty=true;r.war=false}
  if(k==='worlds')for(const d of G.DIMENSIONS)if(new Set((s.expeditions||[]).map(e=>e.world)).size<need[k]&&!(s.expeditions||[]).some(e=>e.world===d.id))s.expeditions=[...(s.expeditions||[]),{world:d.id,choice:0,artifact:d.choices[0].artifact,turn:s.turn}]
  if(k==='cities')while(s.cities.length<need[k])s.cities.push({...s.cities[0],id:s.nextId++,name:'City '+s.nextId})
  if(k==='atlas')s.units.push({id:s.nextId++,type:'traveler',tile:s.cities[0].tile,mp:0})
 }
 s.victory='';return G.commit(archive,G.freeze(s))
}
export async function playSaga({seed=824201,limit=150,strength=1}={}){
 const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),engine=await createEngine(source),chapters=[],left={}
 let a=beginSaga(G,G.newArchive(seed,true,{id:'random',pace:'marathon',pantheonStrength:strength,cityStateDensity:'dense',cityStateStrength:strength})).archive
 for(const c of SAGA_CHAPTERS){
  const at=G.current(a),begin=performance.now(),played=playChapter(engine,a,limit);a=played.archive
  if(c.id==='stranded'){a=G.fork(a,0,Math.min(5,a.branches[0].history.length-1));a={...a,active:0}} // A second timeline to bring through.
  const row={chapter:c.id,hexes:G.geometryOf(at).n,rivals:at.rivals.length,turns:played.turns,playSeconds:ms((performance.now()-begin)/100)/10,ended:played.ended,writtenIn:played.missing}
  if(played.missing.length)a=writeIn(a,played.missing)
  const offer=carryoverOffer(G.current(a)),out=advanceSaga(G,engine,a,{artifacts:offer.artifacts.slice(0,2).map(q=>q.id),companions:offer.companions.slice(0,1).map(q=>q.id),knowledge:offer.knowledge.slice(-1)})
  if(out.error)throw Error(c.id+': '+out.error)
  left[c.id]=a;a=out.archive;const save=saveSizes(a);globalThis.gc?.();chapters.push({...row,save,heapMB:globalThis.gc?ms(process.memoryUsage().heapUsed/1e6):null})
 }
 // Back through every chapter from the saved text, as after a reload, and two turns on in each.
 const saved=readSave(packValue(a)),home=sha(G.current(a)),visits=[]
 let b=saved
 for(const c of SAGA_CHAPTERS){
  const out=openSagaChapter(G,b,c.id);if(out.error)throw Error(out.error);b=out.archive
  const was=G.current(left[c.id]),now=G.current(b),map=G.campaignMap(now),fresh=await createEngine(source)
  let x=was,y=now;for(let i=0;i<2&&!x.victory;i++){x=watchStep(engine,x,G.campaignMap(x),'balanced').state;y=watchStep(fresh,y,map,'balanced').state}
  visits.push({chapter:c.id,sameState:sha(was)===sha(now),sameMap:sha(map)===sha(G.campaignMap(was)),sameTimelines:sha(left[c.id].branches)===sha(b.branches),sameNextTurns:sha(x)===sha(y),nextTurn:y.turn})
 }
 return {seed,limit,finished:sagaFinished(a),chapters,visits,homeUnchanged:sha(G.current(openSagaChapter(G,b,'home').archive))===home}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(JSON.stringify(await playSaga({seed:+(process.argv[2]||824201),limit:+(process.argv[3]||150)}),null,1))
