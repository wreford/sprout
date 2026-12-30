import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import * as G from './game-model.js'
import {createEngine} from './engine.js'
import {ATLAS_EMOTION_ART,emotionArt,emotionPortrait} from './atlas-emotions.js'
import {snapshotThoughts,changeThoughts,journalThoughts} from './atlas-dialogue.js'
import {adventureJournal} from './journal-view.js'
import {HOME_SCENES} from './home-art.js'
import {readSave,saveText} from './world-saves.js'
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'))
const go=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'',JSON.stringify(a));return out.state};
const edit=(s,fn)=>{const q=G.clone(s);fn(q);return G.freeze(q)};
const config={id:'random',region:'nile',size:'compact',rivals:1,pace:'marathon',openingAdventure:1,openingPace:1,expandedWorlds:true};
const has=(entries,key,mood)=>entries.some(q=>q.key===key&&q.art===emotionArt(mood));
test('original gallery paintings are only render assets, with named emotional studies',()=>{
 for(const [kind,art] of Object.entries(ATLAS_EMOTION_ART)){
  assert(existsSync(new URL('art/'+art.file,import.meta.url)));assert(art.alt);
  assert.equal(emotionPortrait(art.file),art);
  const scene=HOME_SCENES.find(s=>s.file===art.file);assert(scene&&scene.effects===false);assert.equal(scene.world,undefined);assert.equal(emotionArt(kind),art.file);
 }
 assert.equal(emotionPortrait('atlas-gate-v29.webp'),null);
});
test('genuine city founding, deferred observatory recovery, danger from an actual expedition, and healing produce the matching portraits',()=>{
 let book=G.newArchive(824202,true,config),s=G.current(book),map=G.campaignMap(s),hero=s.units.find(u=>u.type==='traveler');
 assert(!has(snapshotThoughts(s,G),'foundation','relief'));
 s=go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert(has(snapshotThoughts(s,G),'foundation','relief'));book=G.commit(book,s);
 s=go(s,map,{type:'opening-find',key:'council',choice:0});
 s=go(s,map,{type:'move',unit:hero.id,tile:140,knownOnly:true});
 assert.equal(s.deferredRuins[0].kind,'observatory');assert(!has(snapshotThoughts(s,G),'first-observatory','wonder'));
 s=go(s,map,{type:'turn'});s=go(s,map,{type:'attune-gate',unit:hero.id,tile:140});
 while(s.turn<11)s=go(s,map,{type:'turn'});
 const receipt=G.pendingFinds(s).find(q=>q.kind==='observatory');assert(receipt);assert(!has(snapshotThoughts(s,G),'first-observatory','wonder'));
 s=go(s,map,{type:'opening-find',key:receipt.key,choice:0});assert(has(snapshotThoughts(s,G),'first-observatory','wonder'));assert.equal(snapshotThoughts(s,G).find(q=>q.key==='first-observatory').turn,11);
 book=G.commit(book,s,true);
 // The controlled HP starting point exercises an actual risky route's HP loss.
 const low=edit(s,q=>{q.units.find(u=>u.id===hero.id).hp=40});book=G.commit(book,low,true);
 const route=G.expeditionOptions(low,map).find(g=>g.tile===140);assert.equal(route.world.id,'laputa');
 const hurt=go(low,map,{type:'expedition',tile:140,unit:hero.id,choice:2});assert.equal(hurt.units.find(u=>u.id===hero.id).hp,30);
 assert(has(changeThoughts(low,hurt),'first-danger','scared-resilient'));assert.equal(changeThoughts(hurt,hurt).length,0);book=G.commit(book,hurt,true);
 const healed=go(hurt,map,{type:'gadget',gadget:'medkit',unit:hero.id});assert.equal(healed.units.find(u=>u.id===hero.id).hp,70);
 assert(has(changeThoughts(hurt,healed),'first-recovery','relief'));book=G.commit(book,healed,true);
 const raw=saveText(book),restored=readSave(raw),before=JSON.stringify(restored),notes=journalThoughts(restored,G);
 for(const [key,mood] of [['foundation','relief'],['first-observatory','wonder'],['first-danger','scared-resilient'],['first-recovery','relief']]){
  assert(has(notes,key,mood));assert.equal(notes.filter(q=>q.key===key).length,1);
 }
 assert.deepEqual(journalThoughts(restored,G),notes);assert.equal(JSON.stringify(restored),before);
 assert(!journalThoughts(G.fork(restored,0,0),G).some(q=>q.key==='first-danger'));
});
test('no arbitrary war, sight, inherited science, repeated event or invalid receipt earns an emotion',()=>{
 const initial=G.current(G.newArchive(42,true,config));
 const s=edit(initial,q=>{q.landing=false;q.techs=['astronomy'];q.openingTechBase=1;q.fieldFinds=[{key:'ruin:a',kind:'observatory',turn:1},{key:'ruin:b',kind:'observatory',turn:1,resolved:2,choice:0}];});
 assert(!snapshotThoughts(s,G).some(q=>q.art===emotionArt('wonder')));
 const war=edit(s,q=>{q.rivals[0].war=true});assert(!changeThoughts(s,war).some(q=>emotionPortrait(q.art)));
 const peace=edit(war,q=>{q.rivals[0].war=false});assert(has(changeThoughts(war,peace),'first-peace','relief'));
 const earned=edit(s,q=>{q.openingTechBase=0;q.scenario={...q.scenario,era:'foundations'}});assert(has(snapshotThoughts(earned,G),'tech:astronomy','wonder'));
 const recovered=edit(s,q=>{q.turn=3;q.fieldFinds=[{key:'ruin:a',kind:'observatory',resolved:3,choice:1},{key:'ruin:b',kind:'observatory',resolved:2,choice:0}]});
 const notes=snapshotThoughts(recovered,G).filter(q=>q.key==='first-observatory');assert.equal(notes.length,1);assert.equal(notes[0].turn,2);
});
test('Journal prioritizes one emotional image among recent memories; older paintings remain folded, no extra prompt',()=>{
 const generic={key:'g',title:'Plain note',art:'atlas-gate-v29.webp',text:'A quiet memory',turn:10},note=(kind,turn)=>({...generic,key:kind,title:kind,art:emotionArt(kind),turn});
 const h=adventureJournal({turn:10,entries:[generic,note('wonder',9),note('weariness',8),note('relief',7)]});
 const [recent,older]=h.split('Earlier memories');assert.match(recent,/atlas-emotion-wonder-v183/);assert.doesNotMatch(recent,/atlas-emotion-weariness-v183|atlas-gate-v29.webp/);assert.match(older,/atlas-emotion-relief-v183/);assert.match(h,/alt="Atlas studies an ancient astronomical instrument with wonder."/);
 assert.equal((recent.match(/<img /g)||[]).length,1);assert.doesNotMatch(h,/showModal|data-do="emotion/);
});

test('fierce tears accompany a genuine CPU capture, not war declaration or a city renaming',()=>{
 // Controlled battlefield from the actual capture regression, with Atlas
 // safely at the surviving capital. The normal rival turn captures Haven.
 const s=G.clone(G.newWorld()),map=G.makeMap(s.seed),r=s.rivals[0];
 s.campaign={version:2,freeplay:true};s.explored=map.map(t=>t.i);
 s.units=[{id:9999,type:'traveler',tile:s.cities[0].tile,home:s.cities[0].id,mp:3,hp:100}];s.traveler={anchor:9999,charge:6,max:6,used:0};
 const tile=G.id(7,7),captured={...s.cities[0],id:9901,name:'Haven',tile,hp:1,pop:1,buildings:[],production:0,project:null};
 s.cities.push(captured);r.war=true;r.warSince=1;r.explored=map.map(t=>t.i);r.focus='military';r.units=[{id:9900,type:'knight',tile:G.adjacent(tile)[0],mp:3,hp:100}];r.gold=0;s.rivals.slice(1).forEach(x=>{x.defeated=true;x.units=[];x.cities=[]});
 const old=G.freeze(s),renamed=edit(old,q=>{q.cities[1].name='New Haven'});
 assert(!has(changeThoughts(old,renamed),'first-loss','fierce-tears'));
 const out=G.transition(E,old,map,{type:'turn'});assert.equal(out.error,'');assert(out.battles.some(b=>b.capture?.id===9901));assert(out.state.rivals[0].cities.some(c=>c.id===9901));assert(!out.state.cities.some(c=>c.id===9901));
 assert(has(changeThoughts(old,out.state),'first-loss','fierce-tears'));
 const a={version:1,active:0,branches:[{name:'Origin',history:[old,out.state]}]};assert(has(journalThoughts(readSave(saveText(a)),G),'first-loss','fierce-tears'));assert(!has(journalThoughts(G.fork(a,0,0),G),'first-loss','fierce-tears'));
});
test('a risky real return can earn the fear reflection without an artificial low-HP start; rest still illustrates actual weariness',()=>{
 let s=G.newLanding(824202,config),map=G.campaignMap(s),hero=s.units.find(u=>u.type==='traveler');
 s=go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});s=go(s,map,{type:'move',unit:hero.id,tile:140,knownOnly:true});s=go(s,map,{type:'turn'});s=go(s,map,{type:'attune-gate',unit:hero.id,tile:140});
 while(!G.expeditionOptions(s,map).some(g=>g.tile===140))s=go(s,map,{type:'turn'});
 const safe=go(s,map,{type:'expedition',tile:140,unit:hero.id,choice:0});assert(!has(changeThoughts(s,safe),'first-danger','scared-resilient'));
 const risk=go(s,map,{type:'expedition',tile:140,unit:hero.id,choice:2});assert.equal(risk.units.find(u=>u.id===hero.id).hp,90);assert(has(changeThoughts(s,risk),'first-danger','scared-resilient'));
 const old=edit(s,q=>{q.units.find(u=>u.id===hero.id).hp=40}),hurt=go(old,map,{type:'expedition',tile:140,unit:hero.id,choice:2});
 const pause=go(hurt,map,{type:'hold',unit:hero.id});assert(!has(changeThoughts(hurt,pause),'first-injured-rest','weariness'));
 const rested=go(pause,map,{type:'turn'});assert(has(changeThoughts(pause,rested),'first-injured-rest','weariness'));
 assert(!has(changeThoughts(rested,rested),'first-injured-rest','weariness'));
 const unheld=go(hurt,map,{type:'turn'});assert(!has(changeThoughts(hurt,unheld),'first-injured-rest','weariness'));
 const healthyRest=go(risk,map,{type:'hold',unit:hero.id}),healthyNext=go(healthyRest,map,{type:'turn'});assert(!has(changeThoughts(healthyRest,healthyNext),'first-injured-rest','weariness'));
});
test('the playful archive is a real selected tablet translation, never a new cat encounter or invented discovery',()=>{
 let s=G.newLanding(824203,config),map=G.campaignMap(s),hero=s.units.find(u=>u.type==='traveler');
 s=go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});s=go(s,map,{type:'move',unit:hero.id,tile:156,knownOnly:true});
 assert.equal(s.deferredRuins[0].kind,'archive');assert(!has(snapshotThoughts(s,G),'first-translated-archive','playful-stoic'));
 while(s.turn<11)s=go(s,map,{type:'turn'});
 const q=G.pendingFinds(s).find(q=>q.kind==='archive');assert(q);assert(!has(snapshotThoughts(s,G),'first-translated-archive','playful-stoic'));
 const other=go(s,map,{type:'opening-find',key:q.key,choice:1});assert(!has(snapshotThoughts(other,G),'first-translated-archive','playful-stoic'));
 const translated=go(s,map,{type:'opening-find',key:q.key,choice:0});assert.equal(translated.science,s.science+24);const before=JSON.stringify(translated),note=snapshotThoughts(translated,G).find(q=>q.key==='first-translated-archive');
 assert(note);assert.equal(note.art,emotionArt('playful-stoic'));assert.equal(note.turn,11);assert.doesNotMatch(note.text,/cat|kitten/i);assert.equal(JSON.stringify(translated),before);
 const later=edit(translated,z=>{z.turn+=2});assert.equal(snapshotThoughts(later,G).filter(n=>n.key===note.key).length,1);
 const future=edit(s,z=>{z.fieldFinds=z.fieldFinds.map(n=>n===z.fieldFinds.find(x=>x.key===q.key)?{...n,choice:0,resolved:z.turn+1}:n)});assert(!has(snapshotThoughts(future,G),'first-translated-archive','playful-stoic'));
});
