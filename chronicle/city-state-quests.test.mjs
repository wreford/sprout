// What independent cities ask of a friend: met by real play, thanked once, kept per civilization.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {watchStart,watchStep} from './watch-model.js';import {endTurn} from './turn-flow.js';import {saveText,readSave} from './world-saves.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
const go=(s,map,order)=>{const out=G.transition(E,s,map,order);assert.equal(out.error,'',JSON.stringify(order));return out.state},edit=(s,f)=>{const d=G.clone(s);f(d);return G.freeze(d)};
function world(seed=824201,more={}){
 const l=G.newLanding(seed,{id:'sandbox',size:'grand',rivals:2,pace:'standard',cityStateDensity:'normal',cityStateStrength:1,...more}),map=G.campaignMap(l);let s=go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});
 s=edit(s,d=>{d.gold=2000;d.explored=[...new Set([...d.explored,...d.cityStates.map(c=>c.tile)])].sort((a,b)=>a-b);d.rivals.forEach(r=>{r.units=[]})});return {s,map}
}
const signAll=(s,map)=>s.cityStates.reduce((x,c)=>go(x,map,{type:'city-state-pact',id:c.id}),s),only=(s,id,q)=>edit(s,d=>{d.cityStatePacts=[id];d.cityStateQuests={[id]:[q]}});
const stores=s=>[s.cities[0].food,s.cities[0].production,s.gold,s.science];

test('nothing is asked before a city is found and its compact signed, and nothing unknown is told',()=>{
 const {s,map}=world(),c=s.cityStates[2],dark=edit(s,d=>{d.explored=d.explored.filter(k=>k!==c.tile)});assert.equal(G.cityStateQuests(E,dark,map,c.id),null);assert.equal(G.cityStateQuests(E,s,map,99),null);
 const open=G.cityStateQuests(E,s,map,c.id);assert.equal(open.signed,false);assert.deepEqual(open.quests,[]);assert(open.more);assert(!('cityStateQuests' in go(s,map,{type:'turn'})));
 const signed=go(s,map,{type:'city-state-pact',id:c.id}),view=G.cityStateQuests(E,signed,map,c.id);assert(view.signed);assert.equal(view.quests.length,1);assert(!view.quests[0].done&&view.quests[0].value<view.quests[0].need);assert.deepEqual(Object.keys(signed.cityStateQuests),[String(c.id)]);assert(signed.log.some(l=>l.text.startsWith(c.name+' asks: ')));assert.equal(signed.cityStates.length,s.cityStates.length);assert.deepEqual(signed.cityStates,s.cityStates)
});
test('every quest is new, can be met, reads as a sentence, and suits the city’s specialty',()=>{
 const kinds=new Set();for(const seed of [824201,501,77]){const {s,map}=world(seed,{cityStateDensity:'dense'}),all=signAll(s,map);
  for(const c of all.cityStates){const v=G.cityStateQuests(E,all,map,c.id);kinds.add(v.specialty);assert.equal(v.name,G.CITY_STATE_SPECIALTIES[v.specialty].name);for(const q of v.quests){assert(q.value<q.need);assert.doesNotMatch(q.text,/undefined|NaN/);assert.doesNotMatch(q.text,/Build a (Market|Library|Granary|Workshop) in/)}
   if(v.specialty==='gate')assert(G.geometryOf(s).around(c.tile,3).some(k=>map[k].site));if(v.specialty==='harbour')assert(G.geometryOf(s).around(c.tile,3).some(k=>map[k].terrain==='water'))}}
 assert(kinds.size>=8,[...kinds].join())
});
test('each kind of quest is met by the real thing, once, and pays exactly what was shown',()=>{
 const {s,map}=world(),ring=c=>G.geometryOf(s).around(c.tile,5),charted=c=>ring(c).filter(k=>s.explored.includes(k)).length,c=[...s.cityStates].sort((a,b)=>charted(a)-charted(b))[0],id=c.id;
 const cases=[
  [{type:'build',key:'mint',from:0,need:1},d=>d.cities[0].buildings.push('mint')],
  [{type:'learn',key:'navigation',from:0,need:1},d=>d.techs.push('navigation')],
  [{type:'improve',key:'farm',from:0,need:2},d=>{const own=G.owners(d);Object.keys(own).filter(k=>own[k]===0).slice(0,2).forEach(k=>{d.improvements[k]='farm'})}],
  [{type:'pact',from:0,need:1},d=>{d.rivals[0].treaty=true}],[{type:'gate',from:0,need:1},d=>{d.attunedGates=[map.find(t=>t.site).i]}],
  [{type:'grow',from:s.cities[0].pop,need:2},d=>{d.cities[0].pop+=2}],[{type:'train',from:0,need:1},d=>{d.units.push({id:9999,type:'warrior',tile:d.cities[0].tile,mp:2,hp:100})}],
  [{type:'wonder',from:0,need:1},d=>d.cities[0].buildings.push('canal')],[{type:'explore',from:charted(c),need:10},d=>{d.explored=[...new Set([...d.explored,...G.geometryOf(d).around(c.tile,5)])].sort((a,b)=>a-b)}]
 ];
 for(const [q,change] of cases){
  const asked=only(s,id,q),idle=go(asked,map,{type:'turn'});assert(!idle.cityStateQuests[id][0].done,q.type);
  const ready=edit(asked,change),paid=go(ready,map,{type:'turn'}),bare=go(edit(ready,d=>{d.cityStateQuests={[id]:[{...q,done:1},{...q,done:1}]}}),map,{type:'turn'}),due=G.cityStateQuests(E,ready,map,id).thanks;
  assert.equal(paid.cityStateQuests[id][0].done,paid.turn,q.type);assert.deepEqual(stores(paid).map((n,i)=>n-stores(bare)[i]),[...due],q.type);assert(paid.log.some(l=>l.text.startsWith(c.name+' thanks you: ')));
  const later=go(paid,map,{type:'turn'});assert.equal(later.log.filter(l=>l.text.startsWith(c.name+' thanks you: ')).length,1);assert.equal(later.cityStateQuests[id][0].done,paid.turn)
 }
});
test('the thanks are eight turns of the gift, twice that in Marathon, and follow 3 and 10 times',()=>{
 for(const [pace,turns] of [['standard',8],['marathon',16]])for(const n of [1,3,10]){const {s,map}=world(824201,{pace,cityStateStrength:n});for(const c of s.cityStates.slice(0,4)){const q=G.cityStateQuests(E,s,map,c.id),gift=G.cityStateOffer(s,c.id,E).reward;assert.deepEqual([...q.thanks],gift.map(v=>v*turns));assert.deepEqual([...q.thanks],G.cityStateQuests(null,s,map,c.id).thanks)}}
 // Rules written before this one still play, with the same thanks.
 assert(src.includes('city-state-thanks :'))
});
test('a second, different quest comes after a pause, and never a third',()=>{
 const {s,map}=world(),all=signAll(s,map),met=edit(all,d=>{for(const k in d.cityStateQuests)d.cityStateQuests[k][0].done=d.turn}),wait=(x,n)=>go(edit(x,d=>{d.turn+=n-1}),map,{type:'turn'}),soon=wait(met,7),later=wait(met,8),end=wait(edit(later,d=>{for(const k in d.cityStateQuests)for(const q of d.cityStateQuests[k])q.done=d.turn}),30);
 for(const c of all.cityStates){assert.equal(soon.cityStateQuests[c.id].length,1);const [a,b]=later.cityStateQuests[c.id];assert(b&&!b.done);assert.notDeepEqual([a.type,a.key],[b.type,b.key]);assert.equal(end.cityStateQuests[c.id].length,2);assert.equal(G.cityStateQuests(E,end,map,c.id).more,false)}
});
test('saves, branches, rewinding and the turn worker keep the record; older campaigns gain it only through a compact',()=>{
 const {s,map}=world(),c=s.cityStates[0],asked=only(s,c.id,{type:'learn',key:'navigation',from:0,need:1}),done=go(edit(asked,d=>{d.techs.push('navigation')}),map,{type:'turn'}),file={version:1,active:0,branches:[{name:'Origin',history:[asked,done]}]};
 assert.deepEqual(readSave(saveText(file)),file);const back=G.current(G.fork(readSave(saveText(file)),0,0));assert(!back.cityStateQuests[c.id][0].done);assert.deepEqual(G.current(G.fork(file,0,1)),done);assert.deepEqual(endTurn(E,G.freeze(structuredClone(done)),map,null).state,endTurn(E,done,map,null).state);
 // Signed before quests existed: the first one is asked on the next turn.
 const before=edit(s,d=>{d.cityStatePacts=[c.id];delete d.cityStateQuests}),after=go(before,map,{type:'turn'});assert.equal(after.cityStateQuests[c.id].length,1);
 const plain=G.newLanding(824201,{id:'sandbox',rivals:1});assert(!('cityStateQuests' in plain)&&!('cityStates' in plain));
 const map0=G.campaignMap(plain),t=go(go(plain,map0,{type:'settle',unit:plain.units.find(u=>u.type==='settler').id}),map0,{type:'turn'});assert(!('cityStateQuests' in t));assert(t.rivals.every(r=>!('cityStateQuests' in r)))
});
test('rivals and Watch meet quests by their own play, each with a record of its own, the same way every time',()=>{
 const play=()=>{const w=watchStart(E,77,{scenario:{id:'random',size:'large',pace:'standard',victory:'sandbox',cityStateDensity:'normal',cityStateStrength:1}});let s=w.state;const places=JSON.stringify(s.cityStates);for(let i=0;i<45&&!s.victory;i++)s=watchStep(E,s,w.map,'balanced').state;assert.equal(JSON.stringify(s.cityStates),places);return s},s=play(),done=r=>Object.values(r.cityStateQuests||{}).flat().filter(q=>q.done).length;
 assert(done(s)>0);assert(s.rivals.filter(r=>done(r)>0).length>=2);for(const r of [s,...s.rivals])for(const id of Object.keys(r.cityStateQuests||{}))assert(r.cityStatePacts.includes(+id));assert(s.rivals.every(r=>Object.values(r.cityStateQuests||{}).flat().every(q=>q.type!=='gate')));assert.deepEqual(play(),s)
});
test('the largest map with every city signed answers in a moment',()=>{
 const {s,map}=world(824201,{size:'huge',rivals:12,cityStateDensity:'dense'}),all=edit(signAll(s,map),d=>{d.explored=map.map(t=>t.i)});assert.equal(all.cityStates.length,s.cityStates.length);
 const time=x=>{let best=1e9;for(let i=0;i<5;i++){const t=performance.now();go(x,map,{type:'move',unit:x.units[0].id,tile:G.geometryOf(x).adjacent(x.units[0].tile).find(k=>!['water','mountain'].includes(map[k].terrain)&&!x.cityStates.some(c=>c.tile===k))});best=Math.min(best,performance.now()-t)}return best};
 const extra=time(all)-time(edit(all,d=>{d.cityStatePacts=[]}));assert(extra<60,extra+' ms')
});
