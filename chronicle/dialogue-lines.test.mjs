import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {watchStart,watchStep,collectWatchEvents} from './watch-model.js'
import {ATLAS_DIALOGUE,eventThought} from './atlas-dialogue.js'
import {DIALOGUE,FACTS,QUIET_TURNS,lineHolds,pickLine,momentOf} from './dialogue-lines.js'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8'),src=read('game.sp')
const words=t=>t.toLowerCase().replace(/’/g,"'").replace(/[^a-z' ]/g,' ').split(/\s+/).filter(Boolean)
const runs=(t,n)=>{const w=words(t);return w.slice(0,Math.max(0,w.length-n+1)).map((_,i)=>w.slice(i,i+n).join(' '))}
const by=id=>DIALOGUE.find(l=>l.id===id)

// A state in which every fact of a line is so, and what each fact looks like when it isn't.
const RIVAL={name:'Mali',leaderId:'mansa',cities:[{id:9,tile:3}],units:[],war:false,treaty:false}
function scene(l){
 const s={seed:7,turn:20,arrival:{region:'nile'},cities:[],units:[{id:1,type:'traveler',hp:100}],techs:['irrigation'],openingTechBase:1,attunedGates:[],expeditions:[],rivals:[structuredClone(RIVAL),{...structuredClone(RIVAL),name:'Inca',leaderId:'pachacuti'}],log:[]}
 const m={trigger:l.trigger,turn:20},r=s.rivals[0],who=l.speaker.split(':')[1]
 if(l.world){m.world=l.world;s.expeditions=[{world:l.world,choice:-1,turn:20}]}
 if(l.speaker==='rival')m.rival=0
 if(who)s.units.push({id:2,type:'builder',companion:who})
 for(const f of l.facts){const [name,v]=f.split(':');({
  arrived(){},cities(){s.cities=Array.from({length:+v},(_,i)=>({id:i+10}))},
  gates(){s.attunedGates=Array.from({length:+v},(_,i)=>i)},'gates-from'(){s.attunedGates=Array.from({length:+v},(_,i)=>i)},
  learned(){s.techs.push(v);m.tech=v},'atlas-hurt'(){s.units[0].hp=30},road(){s.expeditions[0].choice=+v},
  'own-mastery'(){s.units[1].mastered=true;m.companion=who},truce(){m.rival=0;r.peaceUntil=35},
  'paid-truce'(){s.log=[{turn:20,text:'Armistice with Mali · 12 gold · 15 turns of peace.'}]},'no-war'(){},
  'they-declared'(){r.war=true;r.warSince=20;s.log=[{turn:20,text:'Mali declares war.'}]},
  'you-declared'(){r.war=true;r.warSince=20;s.log=[{turn:20,text:'War declared on Mali.'}]},
  treaty(){r.treaty=true;r.tradeType=v}
 })[name]()}
 return {s,m}
}
const UNDO={
 arrived:s=>{delete s.arrival},cities:s=>{s.cities.push({id:99})},gates:s=>{s.attunedGates.push(99)},'gates-from':s=>{s.attunedGates=[0]},
 learned:s=>{s.openingTechBase=s.techs.length},'atlas-hurt':s=>{s.units[0].hp=36},road:s=>{s.expeditions[0].choice=(s.expeditions[0].choice+1)%3},
 'own-mastery':s=>{s.units[1].mastered=false},truce:s=>{s.rivals[0].peaceUntil=20},'paid-truce':s=>{s.log=[{turn:20,text:'Armistice with Mali · 15 turns of peace.'},...s.log]},
 'no-war':s=>{s.rivals[1].war=true},'they-declared':s=>{s.log[0].text='War declared on Mali.'},'you-declared':s=>{s.log[0].text='Mali declares war.'},treaty:s=>{s.rivals[0].tradeType='standard'}
}

test('the pilot is thirty short lines: ten thoughts, eight companions, six rulers, six discoveries',()=>{
 const count=f=>DIALOGUE.filter(f).length
 assert.equal(DIALOGUE.length,30)
 assert.equal(count(l=>l.speaker==='atlas'&&!l.world),10);assert.equal(count(l=>l.speaker.startsWith('companion:')),8)
 assert.equal(count(l=>l.speaker==='rival'),6);assert.equal(count(l=>l.speaker==='atlas'&&l.world),6)
 assert.equal(new Set(DIALOGUE.map(l=>l.id)).size,30);assert.equal(new Set(DIALOGUE.map(l=>words(l.text).join(' '))).size,30)
 for(const l of DIALOGUE){
  assert.match(l.id,/^[a-z]+(-[a-z]+)+$/);assert(l.trigger&&l.facts.length,l.id)
  const n=l.text.split(' ').length;assert(n>=8&&n<=16,l.id+' has '+n+' words')
  assert.match(l.text,/^[A-Z][^.!?]*\.$/,l.id+' is one sentence');assert(!/["'—–]/.test(l.text),l.id)
 }
})
test('every trigger is a word the game already uses, and every fact, world, person and book is real',()=>{
 const values={cities:v=>+v>0,gates:v=>+v>0,'gates-from':v=>+v>0,learned:v=>G.TECHS.some(t=>t.id===v),road:(v,l)=>!!G.DIMENSIONS.find(w=>w.id===l.world)?.choices[+v],treaty:v=>Object.hasOwn(G.TREATY_TYPES,v)}
 for(const l of DIALOGUE){
  assert(Object.hasOwn(ATLAS_DIALOGUE,l.trigger),l.id+': '+l.trigger)
  for(const f of l.facts){const [name,v]=f.split(':');assert(Object.hasOwn(FACTS,name),l.id+': '+f);assert(values[name]?values[name](v,l):v===undefined,l.id+': '+f)}
  if(l.speaker.startsWith('companion:'))assert(G.COMPANIONS[l.speaker.split(':')[1]],l.id)
  else assert(['atlas','rival'].includes(l.speaker),l.id)
  if(l.era)assert(G.ERAS.some(e=>e.id===l.era),l.id)
  if(l.world){const w=G.DIMENSIONS.find(w=>w.id===l.world);assert.equal(l.trigger,l.world);assert(w.source.startsWith(l.source.title),l.id);assert(l.source.year===null||w.source.endsWith(String(l.source.year)),l.id)}
 }
 // Someone who has just been rescued says so only on the road that rescues them.
 for(const l of DIALOGUE.filter(l=>l.world&&l.speaker!=='atlas'))assert(G.DIMENSIONS.find(w=>w.id===l.world).choices[+l.facts[0].split(':')[1]].recruit,l.id)
})
test('no line repeats or closely echoes the game’s other writing, or another line',()=>{
 const theirs=new Set(['atlas-dialogue.js','field-notes.js','gate-mystery.js','atlas-saga.js','atlas-scenes.js','dimensions.js','parallel-histories.js','opening.js','vows.js','civics.js','leaders.js','city-state-quests.js','city-state-favours.js','release-notes.js','game-model.js','game.js'].flatMap(f=>runs(read(f),4))),ours=new Map()
 for(const l of DIALOGUE){
  for(const q of runs(l.text,4)){assert(!theirs.has(q),l.id+' echoes “'+q+'”');assert(!ours.has(q),l.id+' and '+ours.get(q)+' share “'+q+'”')}
  for(const q of runs(l.text,4))ours.set(q,l.id)
  assert.equal(l.text.trim(),l.text,l.id)
 }
})
test('a line holds when all its facts do, and goes silent when any one of them does not',()=>{
 for(const l of DIALOGUE){
  const {s,m}=scene(l);assert(lineHolds(l,s,m),l.id)
  for(const f of l.facts){const t=structuredClone(s);UNDO[f.split(':')[0]](t);assert(!lineHolds(l,t,m),l.id+' without '+f)}
  assert(!lineHolds(l,s,{...m,trigger:'none'}),l.id)
  if(l.world)assert(!lineHolds(l,s,{...m,world:'other'}),l.id)
  const gone=structuredClone(s)
  if(l.speaker==='rival')gone.rivals[0].defeated=true;else gone.units=gone.units.filter(u=>l.speaker==='atlas'?u.type!=='traveler':!u.companion)
  assert(!lineHolds(l,gone,m),l.id+' speaker gone')
 }
})
test('unknown facts, an unknown speaker, another era and a bare moment all stay silent',()=>{
 const l=by('atlas-arrival-ancestors'),{s,m}=scene(l)
 assert(!lineHolds({...l,facts:['arrived','knows-the-ending']},s,m));assert(!lineHolds({...l,facts:['toString']},s,m));assert(!lineHolds({...l,speaker:'narrator'},s,m))
 assert(!lineHolds({...l,era:'modern'},s,m));assert(lineHolds({...l,era:'modern'},{...s,scenario:{era:'modern'}},m))
 assert.equal(pickLine(s,null),null);assert.equal(pickLine(null,m),null);assert.equal(pickLine(s,{trigger:'research',turn:20}),null)
 for(const q of DIALOGUE)assert.equal(typeof lineHolds(q,{},{trigger:q.trigger,turn:1}),'boolean')
})
test('the same world and moment always choose the same line, and other worlds can choose another',()=>{
 const {s,m}=scene(by('rival-peace-gold')),freeze=o=>{if(o&&typeof o==='object'){Object.freeze(o);Object.values(o).forEach(freeze)}return o},before=JSON.stringify(s);freeze(s)
 const first=pickLine(s,m);assert.equal(first.speaker==='rival'||first.speaker==='atlas',true);for(let i=0;i<20;i++)assert.equal(pickLine(s,m),first)
 assert.equal(JSON.stringify(s),before)
 const ids=new Set(Array.from({length:60},(_,seed)=>pickLine({...s,seed},m).id));assert(ids.size>=3,[...ids].join())
 // What has been said is not said again, and a short quiet follows every line.
 const seen=new Set();let q;while(q=pickLine(s,m,{seen})){assert(!seen.has(q.id));seen.add(q.id)}
 assert.equal(seen.size,3);assert.equal(pickLine(s,m,{lastTurn:m.turn-QUIET_TURNS+1}),null);assert(pickLine(s,m,{lastTurn:m.turn-QUIET_TURNS}))
})
test('the real rules make each kind of war, peace and treaty true for the ruler concerned only',async()=>{
 const e=await createEngine(src),old=G.clone(G.newWorld()),map=G.makeMap(old.seed);old.gold=200;old.explored=map.map(t=>t.i);old.techs=['writing','currency'];old.rivals.forEach(r=>r.units??=[])
 const war=G.transition(e,old,map,{type:'war',rival:1});assert.equal(war.error,'')
 const m=(trigger,rival)=>({trigger,turn:war.state.turn,rival})
 assert(lineHolds(by('rival-war-conversation'),war.state,m('war',1)));assert(!lineHolds(by('rival-war-counted'),war.state,m('war',1)));assert(!lineHolds(by('rival-war-conversation'),war.state,m('war',0)))
 const s=G.clone(war.state);let turns=0;while(!G.armisticeOffer(e,s,s.rivals[1]).ready&&turns++<40)s.turn++
 const peace=G.transition(e,s,map,{type:'peace',rival:1});assert.equal(peace.error,'')
 const paid=/ gold · /.test(peace.state.log[0].text);assert(lineHolds(by('rival-peace-mothers'),peace.state,m('peace',1)))
 assert.equal(lineHolds(by('rival-peace-gold'),peace.state,m('peace',1)),paid);assert(!lineHolds(by('rival-peace-mothers'),peace.state,m('peace',0)))
 const t=G.clone(old)
 for(const kind of ['knowledge','commerce','standard']){
  const pact=G.transition(e,t,map,{type:'trade',rival:0,kind});assert.equal(pact.error,'',kind)
  assert.equal(lineHolds(by('rival-trade-scholars'),pact.state,m('trade',0)),kind==='knowledge');assert.equal(lineHolds(by('rival-trade-merchants'),pact.state,m('trade',0)),kind==='commerce')
 }
})
test('a real expedition makes its own line true, on its own road and no other',async()=>{
 const e=await createEngine(src)
 for(const l of DIALOGUE.filter(l=>l.world))for(const choice of [0,1,2]){
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed),site=map.find(t=>t.site&&G.adjacent(t.i).some(k=>!['water','mountain'].includes(map[k].terrain))).i
  s.scenario={expandedWorlds:true};s.explored=map.map(t=>t.i);s.attunedGates=[site];s.gatewayLinks={[site]:l.world}
  s.units=[{id:9001,type:'traveler',tile:G.adjacent(site).find(k=>!['water','mountain'].includes(map[k].terrain)),mp:3,hp:100}];s.traveler={anchor:9001,charge:3,max:3,used:0}
  const out=G.transition(e,s,map,{type:'expedition',tile:site,choice,unit:9001});assert.equal(out.error,'',l.world+' '+choice)
  const m=collectWatchEvents(s,out.state,map).map(q=>momentOf(q,out.state)).find(q=>q?.world===l.world);assert(m,l.world)
  assert.equal(lineHolds(l,out.state,m),l.facts.includes('road:'+choice),l.id+' on road '+choice)
 }
})
test('a ruler who really starts a war has counted: the rules give them the larger army',async()=>{
 const e=await createEngine(src),s=G.clone(G.newWorld()),map=G.makeMap(s.seed),r=s.rivals[2],home=r.cities[0].tile
 s.turn=30;s.units=[];s.campaign={version:2,freeplay:true};Object.assign(r,{units:[1,2,3].map(i=>({id:9000+i,type:'warrior',tile:home,mp:2,hp:100})),explored:map.map(t=>t.i),focus:'military',techs:[],science:0})
 const out=G.transition(e,s,map,{type:'turn'});assert.equal(out.error,'');assert(out.state.rivals[2].war)
 const m=collectWatchEvents(s,out.state,map).map(q=>momentOf(q,out.state)).find(q=>q?.trigger==='war');assert.equal(m.rival,2)
 assert(lineHolds(by('rival-war-counted'),out.state,m));assert(!lineHolds(by('rival-war-conversation'),out.state,m))
})
test('a real game stays quiet: at most a line in three turns, none twice, none for routine news',async()=>{
 const e=await createEngine(src),a=watchStart(e,824199),seen=new Set(),said=[];let s=a.state,last=-Infinity
 const hear=(events,state)=>{for(const event of events){
  const m=momentOf(event,state);if(!m){assert.equal(pickLine(state,m),null);continue}
  const theirs=eventThought(event,state);if(theirs&&m.trigger!=='expansion')assert(ATLAS_DIALOGUE[m.trigger]?.includes(theirs.text)||!ATLAS_DIALOGUE[m.trigger],m.trigger+' is the word Watch uses for '+event.kind)
  const before=JSON.stringify(state),l=pickLine(state,m,{seen,lastTurn:last});assert.equal(JSON.stringify(state),before)
  if(l){assert(event.turn-last>=QUIET_TURNS);assert(!seen.has(l.id));seen.add(l.id);last=event.turn;said.push([event.turn,l.id])}
 }}
 hear(a.events,s);for(let i=0;i<30&&!s.victory;i++){const q=watchStep(e,s,a.map,'science');hear(q.events,q.state);s=q.state}
 assert(said.length>=1&&said.length<=1+s.turn/QUIET_TURNS,JSON.stringify(said))
 for(const kind of ['survey','battle','capture','golden-age','city-state','vow'])assert.equal(momentOf({kind,turn:9},s),null)
 assert.equal(momentOf({kind:'rival',title:'Mali founds Gao',turn:9},s),null)
})
test('the file only answers when asked: no page, notice, sound, clock or chance',()=>{
 const code=read('dialogue-lines.js').replace(/^\s*\/\/.*$/gm,'')
 assert(!/\b(document|window|Notification|localStorage|setTimeout|fetch|Audio|Date|random|import)\b/.test(code))
})
