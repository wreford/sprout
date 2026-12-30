import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {watchStart,watchStep} from './watch-model.js'
import {ATLAS_DIALOGUE} from './atlas-dialogue.js'
import {CIVIC_BY_ID} from './civics.js'
import {PARALLEL_HISTORIES} from './parallel-histories.js'
import {DIALOGUE,FACTS,QUIET_TURNS,indexLines,lineHolds,pickLine} from './dialogue-lines.js'
import {COMPANION_LINES,SOURCES,HISTORY} from './companion-dialogue.js'
import {momentsBetween,WORKS} from './dialogue-moments.js'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8'),src=read('game.sp'),LINES=indexLines(COMPANION_LINES),WHO=Object.keys(G.COMPANIONS)
// Three of the seven come with worlds that may still be on their way. Their lines wait, and are checked in full once the game knows them.
const COMING=['sampo','vineta','redoubt'].filter(id=>!WHO.includes(id))
const words=t=>t.toLowerCase().replace(/’/g,"'").replace(/[^a-z' ]/g,' ').split(/\s+/).filter(Boolean)
const runs=(t,n)=>{const w=words(t);return w.slice(0,Math.max(0,w.length-n+1)).map((_,i)=>w.slice(i,i+n).join(' '))}
const cut=f=>{const i=f.indexOf(':');return i<0?[f]:[f.slice(0,i),f.slice(i+1)]},holds=(id,s,m)=>lineHolds(COMPANION_LINES.find(l=>l.id===id),s,m)
// Everything the game itself has a word for: its journal, its worlds, and Watch.
const EVENTS=new Set([...Object.keys(ATLAS_DIALOGUE),...G.DIMENSIONS.map(w=>w.id),...COMING,...[...read('watch-model.js').matchAll(/add\('([a-z-]+)'/g)].map(m=>m[1])])
const n=v=>+v>0,tech=v=>G.TECHS.some(t=>t.id===v),person=v=>WHO.includes(v)||COMING.includes(v),crisis=v=>['begun','over'].includes(v)
const VALUES={cities:n,gates:n,'gates-from':n,'cities-from':n,'discoveries-from':n,learned:tech,with:person,'mastery-of':person,road:v=>v==='2',treaty:v=>Object.hasOwn(G.TREATY_TYPES,v),built:v=>WORKS.includes(v)&&!!G.PROJECTS[v],route:v=>['domestic','rail','sea'].includes(v),
 civic:v=>!!CIVIC_BY_ID[v],kept:v=>!!G.VOWS[v],order:v=>['rally','ward'].includes(v),earth:v=>PARALLEL_HISTORIES.some(h=>h.id===v),harvest:v=>crisis(v)||['reserve','trade'].includes(v),rome:v=>crisis(v)||['roads','records'].includes(v)}
// What is wrong with a list of lines, in words.
function faults(lines){
 const out=[],ids=new Set(),texts=new Set()
 for(const l of lines){const [kind,who]=l.speaker.split(':'),t=words(l.text).join(' ')
  if(ids.has(l.id))out.push(l.id+': the same id twice');ids.add(l.id)
  if(texts.has(t))out.push(l.id+': the same words twice');texts.add(t)
  if(kind!=='companion'||!person(who))out.push(l.id+': unknown character '+l.speaker)
  if(!EVENTS.has(l.trigger))out.push(l.id+': unknown trigger '+l.trigger)
  if(!l.facts.length)out.push(l.id+': no prerequisite')
  for(const f of l.facts){const [name,v]=cut(f);if(!Object.hasOwn(FACTS,name)||!(VALUES[name]?VALUES[name](v):v===undefined))out.push(l.id+': unknown prerequisite '+f)}
  if(!/^https:\/\/(www\.gutenberg\.org\/ebooks\/\d+|digital\.library\.upenn\.edu\/women\/sultana\/dream\/dream\.html)$/.test(l.source?.url||'')&&!(who==='ravenna'&&l.source?.url===SOURCES.ravenna.url))out.push(l.id+': no public-domain or historical source')
 }
 return out
}
test('no line is there twice, and every character, trigger, prerequisite and source is a real one',()=>{
 assert.deepEqual(faults([...COMPANION_LINES]),[])
 const ok=COMPANION_LINES[0],bad=(q,word)=>assert(faults([ok,{...ok,id:'x',text:'Something else.',...q}]).join().includes(word),word)
 bad({id:ok.id},'same id');bad({text:ok.text.toUpperCase()},'same words');bad({speaker:'companion:nobody'},'unknown character');bad({speaker:'atlas'},'unknown character');bad({trigger:'sunset'},'unknown trigger');bad({facts:['learned:wands']},'unknown prerequisite');bad({facts:['at-war:2']},'unknown prerequisite');bad({facts:[]},'no prerequisite');bad({source:null},'source')
})
test('everyone Atlas can bring home has lines, each one short sentence, from the book of their own world',()=>{
 assert(COMPANION_LINES.length>=300);for(const id of WHO){
  const own=COMPANION_LINES.filter(l=>l.speaker==='companion:'+id),w=G.DIMENSIONS.find(w=>w.id===id);assert(own.length>=15,id+' '+own.length);assert(new Set(own.map(l=>l.trigger)).size>=10,id)
  assert.equal(SOURCES[id].url,w.url);assert(w.source.startsWith(SOURCES[id].title));assert(SOURCES[id].year===null||w.source.endsWith(', '+SOURCES[id].year))
  // Someone just brought home says so only on the road that brings them.
  assert(w.choices[2].recruit);const joins=own.filter(l=>l.trigger===id);assert(joins.length>=3);for(const l of joins)assert.deepEqual([l.world,...l.facts],[id,'road:2'])
 }
 for(const l of COMPANION_LINES){const n=l.text.split(' ').length;assert(n>=8&&n<=16,l.id+' has '+n+' words');assert.match(l.text,/^[A-Z].*[.?]$/,l.id);assert(!/[.?!] [A-Z]|["'—–!]/.test(l.text),l.id)}
 // A real turning point keeps what happened apart from what the game made up.
 for(const [id,h] of Object.entries(HISTORY)){assert.equal(PARALLEL_HISTORIES.find(p=>p.id===id).year,h.year);assert(h.happened&&h.invented&&h.sources.every(q=>SOURCES[q]))}
 for(const l of COMPANION_LINES)if(l.facts.some(f=>/^(rome|earth):/.test(f)))assert(Object.values(HISTORY).some(h=>h.sources.some(q=>SOURCES[q]===l.source)),l.id)
})
test('no five words in a row repeat the game’s own writing, the pilot, or another line',()=>{
 const theirs=new Map();for(const f of readdirSync(new URL('.',import.meta.url)).filter(f=>f.endsWith('.js')&&!/^(dialogue|companion-dialogue|game-aot)/.test(f)))for(const [,t] of read(f).matchAll(/'((?:[^'\\\n]|\\.)*)'/g))for(const q of runs(t,5))theirs.set(q,f)
 const ours=new Map();for(const l of [...DIALOGUE,...COMPANION_LINES])for(const q of runs(l.text,5)){assert(!theirs.has(q),l.id+' echoes “'+q+'” in '+theirs.get(q));assert(!ours.has(q)||ours.get(q)===l.id,l.id+' and '+ours.get(q)+' share “'+q+'”');ours.set(q,l.id)}
 // Nobody has a catchphrase: no three opening words come up more than three times.
 const opens={};for(const l of COMPANION_LINES){const k=l.speaker+' '+words(l.text).slice(0,3).join(' ');opens[k]=(opens[k]||0)+1}for(const [k,c] of Object.entries(opens))assert(c<=3,k+' '+c)
})
// A state in which all a line asks for is so. Two things that can't both be true have none.
function scene(l){
 const who=l.speaker.split(':')[1],m={trigger:l.trigger,turn:20},s={seed:3,turn:20,arrival:{},cities:[{id:10,buildings:[]}],units:[{id:1,type:'traveler',hp:100}],techs:[],openingTechBase:0,attunedGates:[],expeditions:[],rivals:['qin','wu'].map(id=>({name:id,leaderId:id,cities:[{id:90}]})),log:[],scenario:{},campaign:{stages:[]}},r=s.rivals[0]
 const pal=id=>{if(!s.units.some(u=>u.companion===id))s.units.push({id:s.units.length+1,type:'builder',companion:id});return s.units.find(u=>u.companion===id)},grow=n=>{while(s.cities.length<n)s.cities.push({id:20+s.cities.length,buildings:[]})}
 pal(who);grow(l.trigger==='expansion'?2:1);if(l.world)m.world=l.world
 const set={cities:grow,'cities-from':grow,gates(n){s.attunedGates=Array.from({length:n},(_,i)=>i)},'gates-from'(n){set.gates(n)},'discoveries-from'(n){while(s.techs.length<n)s.techs.push(m.tech='t'+s.techs.length)},learned(v){m.tech=v;s.techs.push(v)},with:pal,'mastery-of'(v){pal(v).mastered=true;m.companion=v},'own-mastery'(){set['mastery-of'](who)},road(v){s.expeditions=[{world:l.world,choice:+v}]},'atlas-hurt'(){s.units[0].hp=20},
  'at-war'(){r.war=true;m.rival=0},'no-war'(){},truce(){m.rival=0;r.peaceUntil=30},'they-declared'(){m.rival=0;r.war=true;r.warSince=20;s.log=[{turn:20,text:r.name+' declares war.'}]},treaty(v){m.rival=0;r.treaty=true;r.tradeType=v},'treaty-any'(){m.rival=0;r.treaty=true},built(v){s.cities[0].buildings=[v];m.work=v},route(v){m.route=v;if(v==='sea')s.maritimeTrade={};else s.domesticTrade={kind:v==='rail'?'rail':'road'}},civic(v){m.civic=v;s.culture={completed:[v]}},
  kept(v){m.vow=v;s.vows={last:{kind:v,kept:true}}},'vow-kept'(){set.kept('soil')},'vow-broken'(){m.vow='soil';s.vows={last:{kind:'soil',kept:false}}},order(v){m.order=v;s.commandMoments=[{mode:v}]},'city-lost'(){m.city=90},won(){s.victory='Gateway victory'},earth(v){s.scenario.parallel=v},
  harvest(v){const h=s.harvestCrisis??={ends:30};if(v==='over')h.ends=10;else if(v!=='begun')h.choice=v},rome(v){const h=s.romanCrisis??={ends:30};if(v==='over')h.ends=10;else if(v!=='begun')h.choice=v}}
 for(const f of l.facts){const [name,v]=cut(f);set[name](/^\d+$/.test(v)?+v:v)}
 return {s,m}
}
const every=(s,q)=>s.units.forEach(u=>Object.assign(u,q)),undo={cities:s=>s.cities=[],'cities-from':s=>s.cities=[],gates:s=>s.attunedGates=[],'gates-from':s=>s.attunedGates=[],'discoveries-from':s=>s.openingTechBase=99,learned:s=>s.openingTechBase=99,with:(s,v)=>s.units=s.units.filter(u=>u.companion!==v),'mastery-of':s=>every(s,{mastered:false}),'own-mastery':s=>every(s,{mastered:false}),road:s=>s.expeditions=[],'atlas-hurt':s=>every(s,{hp:100}),
 'at-war':s=>s.rivals.forEach(r=>r.war=false),'no-war':s=>s.rivals[1].war=true,truce:s=>s.rivals[0].peaceUntil=0,'they-declared':s=>s.log=[],treaty:s=>s.rivals[0].treaty=false,'treaty-any':s=>s.rivals[0].treaty=false,built:s=>s.cities.forEach(c=>c.buildings=[]),route:s=>{delete s.maritimeTrade;delete s.domesticTrade},civic:s=>s.culture={},kept:s=>s.vows={},'vow-kept':s=>s.vows={},'vow-broken':s=>s.vows={},order:s=>s.commandMoments=[],'city-lost':s=>s.rivals.forEach(r=>r.cities=[]),won:s=>s.victory='Defeat',earth:s=>s.scenario={},harvest:s=>delete s.harvestCrisis,rome:s=>delete s.romanCrisis}
test('a line holds when all it asks for is so, and is silent without any one part of it or without its speaker',()=>{
 for(const l of COMPANION_LINES){const {s,m}=scene(l);assert(lineHolds(l,s,m),l.id+' '+l.facts);if(l.trigger==='foundation')assert.equal(s.cities.length,1,l.id)
  for(const f of l.facts){const [name,v]=cut(f),t=structuredClone(s);undo[name](t,v);assert(!lineHolds(l,t,m),l.id+' without '+f)}
  const gone=structuredClone(s);gone.units=gone.units.filter(u=>u.companion!==l.speaker.split(':')[1]);assert(!lineHolds(l,gone,m),l.id+' speaker gone');assert(!lineHolds(l,s,{...m,trigger:'none'}));assert.equal(lineHolds(l,{},m),false)
 }
})
test('the real rules bring each of them home, and only then do they speak',async()=>{
 const e=await createEngine(src)
 for(const id of WHO)for(const choice of [0,1,2]){
  const s=G.clone(G.newWorld()),map=G.makeMap(s.seed),dry=k=>!['water','mountain'].includes(map[k].terrain),site=map.find(t=>t.site&&G.adjacent(t.i).some(dry)).i
  s.scenario={expandedWorlds:true};s.gold=99;s.explored=map.map(t=>t.i);s.attunedGates=[site];s.gatewayLinks={[site]:id};s.units=[{id:9001,type:'traveler',tile:G.adjacent(site).find(dry),mp:3,hp:100}];s.traveler={anchor:9001,charge:3,max:3,used:0}
  const out=G.transition(e,s,map,{type:'expedition',tile:site,choice,unit:9001});assert.equal(out.error,'',id+' '+choice);const m=momentsBetween(s,out.state).find(m=>m.world===id);assert(m,id)
  const said=pickLine(out.state,m,{lines:LINES});assert.equal(!!said,choice===2,id+' '+choice);if(said)assert.equal(said.speaker,'companion:'+id)
 }
})
const guest=(s,id)=>({...G.clone(s),units:[...G.clone(s.units),{id:9100,type:G.COMPANIONS[id].unit,companion:id,tile:G.originTile(s),mp:2,hp:100}]})
test('the real councils of 476 and 1816 are answered by the choice that was made, and by its end',async()=>{
 const e=await createEngine(src)
 for(const [earth,era,type,crisis,choices] of [['roman-crossroads','classical','roman-choice','romanCrisis',{roads:'rome',records:'rome'}],['failed-summer','industrial','harvest-choice','harvestCrisis',{reserve:'harvestReserve',trade:'harvestTrade'}]]){
  let s=G.newLanding(10477,{id:'sandbox',parallel:earth,era,rivals:3,difficulty:'easy',culture:true});const map=G.campaignMap(s),go=(s,a)=>{const q=G.transition(e,s,map,a);assert.equal(q.error,'',a.type);return q.state}
  const town=G.clone(go(guest(s,'eloi'),{type:'settle',unit:s.units.find(u=>u.type==='settler').id}));assert(town[crisis],earth);town.gold=50
  const first=momentsBetween(s,town).find(m=>m.trigger==='foundation');assert(holds(earth==='failed-summer'?'elian-summer-sky-colour':'elian-rome-town-who',town,first))
  for(const [key,word] of Object.entries(choices)){const after=go(town,{type,key}),m=momentsBetween(town,after).find(m=>m.trigger===word);assert(m,key)
   const lines=(LINES.get(word)||[]).filter(l=>/^(rome|harvest):/.test(l.facts[0]));for(const l of lines)assert.equal(lineHolds(l,after,m),l.speaker==='companion:eloi'&&l.facts.includes((earth==='failed-summer'?'harvest:':'rome:')+key),l.id)}
  s=go(town,{type,key:Object.keys(choices)[0]});let was=s;while(s.turn<=s[crisis].ends){was=s;s=go(s,{type:'turn'})}
  assert(FACTS[earth==='failed-summer'?'harvest':'rome'](s,{},'over'));if(earth==='failed-summer')assert(holds('elian-harvest-over-first',s,momentsBetween(was,s).find(m=>m.trigger==='harvestEnd')))
 }
})
test('a real war, armistice and treaty are heard by the companion who is there',async()=>{
 const e=await createEngine(src),old=guest(G.newWorld(),'roc'),map=G.makeMap(old.seed),at=(a,b,t)=>momentsBetween(a,b).find(m=>m.trigger===t);old.gold=200;old.explored=map.map(t=>t.i);old.rivals.forEach(r=>r.units??=[])
 const war=G.transition(e,old,map,{type:'war',rival:1}).state;assert(holds('idris-war-eat',war,at(old,war,'war')));assert(!holds('idris-war-declared-wind',war,at(old,war,'war')),'they did not declare it')
 const s=G.clone(war);let n=0;while(!G.armisticeOffer(e,s,s.rivals[1]).ready&&n++<40)s.turn++
 const peace=G.transition(e,s,map,{type:'peace',rival:1}).state;assert(holds('idris-peace-oil',peace,at(s,peace,'peace')))
 const t=G.clone(old);t.techs=[...t.techs,'currency'];const pact=G.transition(e,t,map,{type:'trade',rival:0,kind:'commerce'}).state;assert(holds('idris-trade-merchant',pact,at(t,pact,'trade')));assert(!holds('marika-trade-commerce-door',pact,at(t,pact,'trade')),'Marika is not here')
 const two=G.clone(old);two.cities.push({...G.clone(two.cities[0]),id:777});const lost=G.clone(two);lost.rivals[2].cities.push(lost.cities.pop());assert(holds('idris-loss-late',lost,at(two,lost,'loss')));assert(!momentsBetween(lost,two).some(m=>m.trigger==='expansion'),'a city won back is not a new one')
})
test('a real game with all of them in it stays quiet, repeats nothing and is not changed by listening',async()=>{
 const e=await createEngine(src),a=watchStart(e,824199,{scenario:{id:'random',era:'foundations',victory:'sandbox',culture:true}});let s=G.clone(a.state),last=-Infinity;const seen=new Set(),said=[]
 WHO.forEach((id,i)=>s.units.push({id:9200+i,type:G.COMPANIONS[id].unit,companion:id,tile:G.originTile(s),mp:2,hp:100}));s=G.freeze(s);assert.deepEqual(momentsBetween(s,s),[])
 for(let i=0;i<30;i++){const next=watchStep(e,s,a.map,'science').state,hash=e.hash(next);let heard=0
  for(const m of momentsBetween(s,next)){const l=pickLine(next,m,{seen,lastTurn:last,lines:LINES});assert.equal(pickLine(next,m,{seen,lastTurn:last,lines:LINES}),l);if(l){assert(lineHolds(l,next,m));assert(!seen.has(l.id));heard++;seen.add(l.id);last=next.turn;said.push(l)}}
  assert(heard<=1);assert.equal(e.hash(next),hash);s=next}
 assert(said.length>=4&&said.length<=1+30/QUIET_TURNS,said.map(l=>l.id).join());assert(new Set(said.map(l=>l.speaker)).size>=2)
})
test('the lines stay data alone; only the optional Journal view imports them',()=>{
 for(const f of ['companion-dialogue.js','dialogue-moments.js'])assert(!/\bimport\b|\b(document|window|Math)\.|\bDate\b/.test(read(f).replace(/^\s*\/\/.*$/gm,'').replace(/'[^'\n]*'/g,'')),f)
 for(const f of readdirSync(new URL('.',import.meta.url)).filter(f=>f.endsWith('.js')&&f!=='journal-voices.js'))assert(!/from '\.\/(companion-dialogue|dialogue-moments)\.js/.test(read(f)),f)
 assert.match(read('journal-voices.js'),/from '\.\/companion-dialogue\.js'/)
})
