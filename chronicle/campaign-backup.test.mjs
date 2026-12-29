import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {beginSaga,advanceSaga,openSagaChapter,sagaFinished} from './saga-engine.js'
import {SAGA_CHAPTERS} from './atlas-saga.js'
import {gameStorageKey} from './game-storage.js'
import {packValue,saveText,readSave} from './world-saves.js'
import {makeCampaignBackup,prepareCampaignBackup,confirmCampaignBackup,readCampaignBackup,campaignRestoreLabel,BACKUP_MAX_BYTES,mountCampaignBackup} from './campaign-backup.js'

const now=new Date('2026-12-28T22:00:00Z'),fresh=()=>G.newArchive(824201,true,{id:'random',pace:'marathon'}),sp=readFileSync(new URL('game.sp',import.meta.url),'utf8')
test('backup from ordinary game preserves content exactly, including source versions',()=>{
 const ESource='-- alternate local rules\n'+sp
 const a=fresh(),withRules={...G.fork(a,0,0),rules:{base:sp,mod:ESource}}
 const text=makeCampaignBackup(withRules,{now,practice:true}),loaded=prepareCampaignBackup(text)
 assert.deepEqual(loaded.archive,withRules)
 assert.deepEqual(loaded.preview,{chapters:1,timelines:2,snapshots:2,rules:2,turn:1,seed:824201,cityCount:0,size:'compact',chapter:null,branch:'Fork 1',sourceMode:'practice',created:now.toISOString(),bytes:new TextEncoder().encode(text).length})
 assert.equal(JSON.parse(text).format,'chrono-traveller-backup')
 assert.equal(JSON.stringify(loaded.archive),JSON.stringify(withRules))
})
test('full 6-chapter saga backup does not invoke storage trimming and reopens every branch',async()=>{
 const engine=await createEngine(sp)
 let a=beginSaga(G,fresh()).archive;a={...a,rules:{base:sp,alternate:'-- Alternate\n'+sp}}
 for(const ch of SAGA_CHAPTERS){
  let s=G.current(a),map=G.campaignMap(s)
  if(s.landing){
   const result=G.transition(engine,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id})
   assert.equal(result.error,'');s=result.state;a=G.commit(a,s)
  }
  // Test a real saga archive boundary with many independent, non-deduplicable
  // chronicle entries; game rules are not being benchmarked by this fixture.
  const state=G.clone(s),tile=state.cities[0].tile
  while(state.cities.length<4)state.cities.push({...state.cities[0],id:state.nextId++,name:'City '+state.nextId})
  state.cities[0].buildings=['archive','celestial']
  state.techs=G.TECHS.map(t=>t.id)
  state.expeditions=G.DIMENSIONS.slice(0,6).map(d=>({world:d.id,choice:0,artifact:d.choices[0].artifact,turn:1}))
  state.rivals.forEach(r=>{r.treaty=true;r.war=false})
  state.domesticTrade={from:'City 0',to:'City 1',turn:1,tile,kind:'road'}
  state.maritimeTrade={...state.domesticTrade,kind:'sea'}
  for(let t=2;t<=100;t++)a=G.commit(a,G.freeze({...state,turn:t,log:[{turn:t,text:ch.id+' '+t+' '+'x'.repeat(6500)}]}),true)
  a=G.fork(a,0,51);a={...a,active:0}
  const result=advanceSaga(G,engine,a);assert.equal(result.error,'');a=result.archive
 }
 assert(sagaFinished(a));const text=makeCampaignBackup(a,{now}),loaded=prepareCampaignBackup(text)
 assert(text.length>3_600_000)
 assert.deepEqual(loaded.archive,a);assert.equal(loaded.preview.chapters,6);assert.equal(loaded.preview.timelines,12);assert.equal(loaded.preview.snapshots,912);assert.equal(loaded.preview.rules,2)
 let fromBackup=loaded.archive
 for(const ch of SAGA_CHAPTERS){fromBackup=openSagaChapter(G,fromBackup,ch.id).archive;assert.equal(fromBackup.saga.active,ch.id);assert.equal(fromBackup.branches[0].history.length,100);assert.equal(fromBackup.branches[1].history.length,52)}
 const compact=readSave(saveText(a,3_600_000));assert(compact.branches[0].history.length<100)
})
test('legacy raw JSON and packed saves import without resetting or migrating them',()=>{
 const original=G.newArchive(123),raw=prepareCampaignBackup(JSON.stringify(original)),packed=prepareCampaignBackup(packValue(original))
 assert.deepEqual(raw.archive,original);assert.deepEqual(packed.archive,original)
 assert.equal(raw.preview.sourceMode,'unknown');assert.equal(packed.preview.sourceMode,'unknown')
 assert(Object.isFrozen(raw.archive.branches[0].history[0]))
})
test('broken roots, malformed timeline heads, invalid inactive history, world geometry and rule source all reject',()=>{
 const base=fresh()
 for(const value of [null,{},[],{format:'wrong'}, {...base,version:2},{...base,active:9},{...base,branches:[]},{...base,branches:[{name:'bad',history:[{}]}]},{...base,branches:[...base.branches,{name:'Lost history',history:[null]}]},{...base,rules:{bad:43}}]){
  assert.throws(()=>prepareCampaignBackup(JSON.stringify(value)))
 }
 const state=G.clone(G.current(base));state.world={w:100000,h:100000};assert.throws(()=>prepareCampaignBackup(JSON.stringify(G.commit(base,state))),/geometry/)
 const s=G.clone(G.current(base));s.units[0].tile=-1;assert.throws(()=>prepareCampaignBackup(JSON.stringify(G.commit(base,s))),/cities or units/)
 const inactive=beginSaga(G,base).archive;inactive.saga.worlds.broken={active:0,branches:[{name:'Origin',history:[false]}]};assert.throws(()=>prepareCampaignBackup(JSON.stringify(inactive)))
 assert.throws(()=>prepareCampaignBackup('{broken'),/Invalid JSON/)
})
test('packed references, compressed runs, hostile keys and exponential graphs are refused before unpack',()=>{
 const p=(nodes,shapes=[],root=[nodes.length-1])=>JSON.stringify({packed:1,nodes,shapes,root})
 for(const text of [p([['r',0,1e12]]),p([['a',[0]]]),p([['a',[99]]]),p([[0,1]],[['__proto__']]),p([[0,1]],[['prototype']]),p([[0,1]],[['x','x']]),p([[0,1,2]],[['x']]),p([['a',[2,3]]]),p([['a'] ],[],[-1]),'{"__proto__":{"polluted":true}}']){
  assert.throws(()=>prepareCampaignBackup(text))
 }
 const boom=[['a',0]];for(let i=0;i<100;i++)boom.push(['a',[i],[i]])
 assert.throws(()=>prepareCampaignBackup(p(boom)),/expanded data/)
 assert.equal({}.polluted,undefined)
})
test('invalid or oversized file cannot be read; valid file is inspected without replacement',async()=>{
 let read=0
 await assert.rejects(readCampaignBackup({size:BACKUP_MAX_BYTES+1,text:async()=>{read++;return '{}'}}),/32 MiB/)
 assert.equal(read,0)
 const text=makeCampaignBackup(fresh(),{now})
 const candidate=await readCampaignBackup({size:text.length,text:async()=>{read++;return text}})
 assert.equal(candidate.preview.turn,1);assert.equal(read,1)
})
test('explicit matching confirmation required; imported origin never selects a storage destination',async()=>{
 const a=fresh(),candidate=prepareCampaignBackup(makeCampaignBackup(a,{practice:false,now})),storage=new Map([['chronicle-v1-save','main data'],['chrono-practice:chronicle-v1-save','practice data']])
 let calls=0
 const restore=(archive,{practice})=>{calls++;storage.set(gameStorageKey('chronicle-v1-save',practice?'?practice=1':''),JSON.stringify(archive));return true}
 await assert.rejects(confirmCampaignBackup(candidate,{practice:true,confirmation:campaignRestoreLabel(false),restore}),/Confirm/)
 await assert.rejects(confirmCampaignBackup({archive:a},{practice:true,confirmation:campaignRestoreLabel(true),restore}),/validate/)
 assert.equal(calls,0)
 await confirmCampaignBackup(candidate,{practice:true,confirmation:campaignRestoreLabel(true),restore})
 assert.equal(calls,1);assert.equal(storage.get('chronicle-v1-save'),'main data');assert.deepEqual(JSON.parse(storage.get('chrono-practice:chronicle-v1-save')),a)
})
test('restore refusal propagates, never attempts a second destination',async()=>{
 const candidate=prepareCampaignBackup(makeCampaignBackup(fresh(),{now}));let calls=0
 await assert.rejects(confirmCampaignBackup(candidate,{practice:false,confirmation:campaignRestoreLabel(false),restore:()=>{calls++;return false}}),/not replaced/)
 assert.equal(calls,1)
})

// A tiny fake DOM tests actual event wiring without touching the user's browser.
function hostFixture(){
 const doc={createElement(tag){return {tag,children:[],attributes:{},isConnected:true,disabled:false,hidden:false,textContent:'',append(...items){this.children.push(...items)},replaceChildren(...items){this.children=items},setAttribute(k,v){this.attributes[k]=v}}}}
 return {...doc.createElement('div'),ownerDocument:doc}
}
test('UI preview, cancellation and explicit button click are separate actions',async()=>{
 const host=hostFixture();let imported=0
 const a=fresh();mountCampaignBackup(host,{practice:true,getArchive:()=>a,restore:(got,{practice})=>{assert(practice);assert.deepEqual(got,a);imported++;return true}})
 const [,,, ,input,summary,status,confirm]=host.children
 assert(confirm.hidden&&confirm.disabled)
 const text=makeCampaignBackup(a,{now})
 input.files=[{size:text.length,text:async()=>text}]
 await input.onchange();assert.equal(imported,0);assert.equal(confirm.textContent,'Replace practice campaign');assert(!confirm.hidden&&!confirm.disabled)
 assert(summary.children.some(e=>e.textContent.includes('source and destination differ')))
 input.files=[];await input.onchange();assert(confirm.hidden);assert.equal(imported,0)
 input.files=[{size:text.length,text:async()=>text}];await input.onchange();await confirm.onclick();assert.equal(imported,1);assert(confirm.hidden);assert.equal(status.textContent,'Campaign restored.')
})
test('a long journey through Huge worlds makes a backup that can be opened again',()=>{
 // Thirteen peoples who have seen nearly all of 6,996 hexes, for 100 turns.
 const base=G.newArchive(5,true,{id:'random',size:'huge',rivals:12}),s=G.current(base),n=G.campaignMap(s).length
 const seen=miss=>Array.from({length:n},(_,i)=>i).filter(i=>i!==miss)
 const history=Array.from({length:100},(_,t)=>G.freeze({...s,turn:t+1,explored:seen(t),rivals:s.rivals.map((r,j)=>({...r,explored:seen(t+100*(j+1))}))}))
 const a={...base,branches:[{name:'Origin',history}]},loaded=prepareCampaignBackup(makeCampaignBackup(a,{now}))
 assert.equal(loaded.preview.snapshots,100);assert.deepEqual(loaded.archive.branches[0].history.at(-1),history.at(-1))
})
test('a campaign too large to be read back is refused when the backup is made',()=>{
 let deep=[0];for(let i=0;i<40;i++)deep=[deep,deep]
 assert.throws(()=>makeCampaignBackup({...fresh(),extra:deep},{now}),/too large/)
})
test('a changed backup is refused with a clear sentence, whatever was changed',()=>{
 const text=makeCampaignBackup({...G.fork(fresh(),0,0),rules:{base:sp}},{now});let x=11;const next=m=>(x=(x*1103515245+12345)%2147483648)%m,whole=JSON.stringify(prepareCampaignBackup(text).archive)
 for(let i=0;i<200;i++){
  const at=next(text.length),c=String.fromCharCode(48+next(10));if(text[at]===c)continue;const changed=text.slice(0,at)+c+text.slice(at+1);let r;
  // A letter of the word "seal" itself: the file reads as an older one, and nothing in it has changed.
  try{r=prepareCampaignBackup(changed)}catch(e){assert(e.message.length>10);continue}
  assert.equal(JSON.stringify(r.archive),whole,'taken although it changed at '+at)
 }
 const poorer=text.replace(/"seal":"([0-9a-f]{16})"/,(q,s)=>'"seal":"'+(s[0]==='0'?'1':'0')+s.slice(1)+'"');assert.notEqual(poorer,text);assert.throws(()=>prepareCampaignBackup(poorer),/damaged.*not touched/)
 assert.throws(()=>prepareCampaignBackup(text.replace('"mode":"main"','"mode":"practice"')),/damaged/);assert.throws(()=>prepareCampaignBackup(text.slice(0,-40)),/damaged or incomplete/)
 // Laid out differently, as an editor may do, but saying the same.
 assert.equal(JSON.stringify(prepareCampaignBackup(JSON.stringify(JSON.parse(text),null,1)).archive),whole)
})
test('a backup from before the seal opens as it did',()=>{
 const a={...fresh(),rules:{base:sp}},text=makeCampaignBackup(a,{now,practice:true}),old=text.replace(/"seal":"[0-9a-f]{16}",/,'');assert.notEqual(old,text)
 const r=prepareCampaignBackup(old);assert.deepEqual(r.archive,a);assert.equal(r.preview.sourceMode,'practice');assert.equal(r.preview.created,now.toISOString())
 for(const value of ['',null,5])assert.throws(()=>prepareCampaignBackup(text.replace(/"seal":"[0-9a-f]{16}"/,'"seal":'+JSON.stringify(value))),/damaged/)
})
