// The promises independent cities make as a whole: attainable requests, exact previews, nothing
// paid twice, rivals treated alike, and the same history every time.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {planAutomation,DEFAULT_AUTO} from './automation.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),edit=(s,f)=>{const d=G.clone(s);f(d);return G.freeze(d)},go=(s,map,order={type:'turn'})=>{const out=G.transition(E,s,map,order);assert.equal(out.error,'',JSON.stringify(order));return out.state};
const sorted=a=>[...new Set(a)].sort((x,y)=>x-y),learn=(key,done)=>({type:'learn',key,from:0,need:1,...(done?{done}:{})});
// A settled world, one turn old, with every city found and its compact signed.
function world(seed=824201,more={}){
 const l=G.newLanding(seed,{id:'sandbox',size:'large',rivals:5,pace:'standard',cityStateDensity:'dense',cityStateStrength:1,...more}),map=G.campaignMap(l);let s=go(go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}),map);
 s=edit(s,d=>{d.gold=5000;d.explored=sorted([...d.explored,...d.cityStates.map(c=>c.tile)])});const found=s;for(const c of s.cityStates)s=go(s,map,{type:'city-state-pact',id:c.id});return {map,found,s}
}
const base=world(),quests=(s,id)=>s.cityStateQuests[id],view=(s,map,id)=>G.cityStateQuests(E,s,map,id),stores=s=>[s.cities[0].food,s.cities[0].production,s.gold,s.science];

test('every specialty has two different requests that can be met, early and at the very end of a long game',()=>{
 const kinds={early:new Set(),late:new Set()};
 for(const seed of [824201,501,77])for(const age of ['early','late']){const {map,found}=world(seed,{size:'huge',rivals:3});
  const ready=age==='early'?found:edit(found,d=>{d.techs=G.TECHS.map(t=>t.id);d.explored=map.map(t=>t.i);d.cities[0].buildings=Object.keys(G.PROJECTS).filter(k=>['building','megaproject'].includes(G.PROJECTS[k].type));d.attunedGates=map.filter(t=>t.site).map(t=>t.i);d.rivals.forEach(r=>{r.treaty=true})});let s=ready;
  for(const c of ready.cityStates)s=go(s,map,{type:'city-state-pact',id:c.id});s=edit(s,d=>{for(const k in d.cityStateQuests)d.cityStateQuests[k][0].done=d.turn;d.turn+=7;d.rivals.forEach(r=>{r.units=[]})});s=go(s,map);
  for(const c of s.cityStates){const v=view(s,map,c.id),[a,b]=quests(s,c.id);kinds[age].add(v.specialty);assert.equal(v.quests.length,2,age+' '+v.specialty);assert.notDeepEqual([a.type,a.key],[b.type,b.key]);assert(!b.done&&v.quests[1].value<b.need);assert.doesNotMatch(v.quests[1].text,/undefined/);if(age==='late')assert(!['learn','build','explore','gate','pact','wonder'].includes(b.type),b.type)}}
 for(const age of ['early','late'])assert.equal(kinds[age].size,Object.keys(G.CITY_STATE_SPECIALTIES).length,[...kinds[age]].join())
});
test('a request the world can no longer meet is exchanged for another, unpaid',()=>{
 const {map,s}=base,c=s.cityStates[0],stuck=q=>edit(s,d=>{d.cityStatePacts=[c.id];d.cityStateQuests={[c.id]:[q]};d.rivals.forEach(r=>{r.treaty=true});d.attunedGates=map.filter(t=>t.site).map(t=>t.i)});
 for(const q of [{type:'pact',from:5,need:1},{type:'gate',from:map.filter(t=>t.site).length,need:1}]){const a=go(stuck(q),map),[now]=quests(a,c.id);assert.equal(quests(a,c.id).length,1);assert.notEqual(now.type,q.type);assert(!now.done);assert(a.log.some(l=>l.text.startsWith(c.name+' asks for something else: ')));assert(!a.log.some(l=>l.text.startsWith(c.name+' thanks you')))}
});
test('the preview is what arrives, at 1, 3 and 10 times, and the record keeps what was paid',()=>{
 for(const n of [1,3,10]){const {map,s}=world(824201,{cityStateStrength:n});for(const c of s.cityStates.slice(0,4)){
  const ready=edit(s,d=>{d.techs.push('navigation');d.cityStatePacts=[c.id];d.cityStateQuests={[c.id]:[learn('navigation')]}}),said=view(ready,map,c.id).thanks,a=go(ready,map),bare=go(edit(ready,d=>{d.cityStateQuests={[c.id]:[learn('navigation',1),learn('sailing',1)]}}),map);
  assert.deepEqual([...quests(a,c.id)[0].paid],[...said]);assert.deepEqual([...view(a,map,c.id).quests[0].paid],[...said]);assert.deepEqual(stores(a).map((v,i)=>v-stores(bare)[i]),[...said]);assert(said.some(v=>v>=16*n))}}
});
test('nothing is claimed twice: not by more orders in a turn, a reload, or a branch',()=>{
 const {map,s}=base,c=s.cityStates[0],ready=edit(s,d=>{d.cityStatePacts=[c.id];d.cityStateQuests={[c.id]:[{type:'pact',from:0,need:1}]};d.rivals.forEach(r=>{r.treaty=false;r.war=false});d.units.push({id:9001,type:'envoy',tile:d.rivals[0].cities[0].tile,mp:2},{id:9002,type:'envoy',tile:d.rivals[1].cities[0].tile,mp:2})});
 const a=go(ready,map,{type:'trade',unit:9001,rival:0}),paid=x=>x.log.filter(l=>l.text.startsWith(c.name+' thanks you')).length;assert.equal(paid(a),1);const b=go(a,map,{type:'trade',unit:9002,rival:1});assert.equal(paid(b),1);assert.deepEqual(quests(b,c.id)[0],quests(a,c.id)[0]);
 const file={version:1,active:0,branches:[{name:'Origin',history:[ready,b]}]},again=G.current(G.fork(readSave(saveText(file)),0,1));assert.equal(paid(go(again,map)),1);
 const ask={type:'city-state-favour',id:c.id,...(G.cityStateFavour(E,b,map,c.id).options[0].choice?{choice:'keep'}:{})},f=G.transition(E,edit(b,d=>{d.rivals[2].treaty=false;d.explored=sorted([...d.explored,...d.rivals[2].cities.map(v=>v.tile)])}),map,ask);assert.equal(f.error,'');assert(G.transition(E,f.state,map,ask).error);assert.equal(f.state.cityStateFavours[c.id].length,1);
 assert(G.transition(E,b,map,{type:'city-state-pact',id:c.id}).error,'a second compact')
});
test('many civilizations competing at once: one friend each, ties hold, and their order on the list decides nothing',()=>{
 const {map,s}=base,c=s.cityStates[0],set=(scores,holder=-1)=>edit(s,d=>{[d,...d.rivals].forEach((r,i)=>{r.cityStatePacts=[];delete r.cityStateQuests;delete r.cityStateClosest;const n=scores[i];if(n===undefined)return;r.cityStatePacts=[c.id];r.cityStateQuests={[c.id]:[learn('writing',1)]};r.cities[0].buildings=['market','mint','harbor','lighthouse'].slice(0,n);r.research=null;if(i===holder)r.cityStateClosest=[c.id]})});
 const settle=x=>{const a=go(x,map);return [a,...a.rivals].map((r,i)=>r.cityStateClosest?.includes(c.id)?i:-1).filter(i=>i>=0)};
 assert.deepEqual(settle(set([1,0,2,0,1,0])),[2]);assert.deepEqual(settle(set([2,2,2,2,2,2])),[]);assert.deepEqual(settle(set([2,2,2,2,2,2],3)),[3]);assert.deepEqual(settle(set([0,2,0,2,0,1],0)),[]);assert.deepEqual(settle(set([3,2,2,2,2,2],4)),[0]);
 for(const id of s.cityStates.map(v=>v.id)){const a=go(s,map),holders=[a,...a.rivals].filter(r=>r.cityStateClosest?.includes(id));assert(holders.length<=1)}
});
test('rewinding and playing the same orders gives the same world; other orders leave no trace of the first',()=>{
 const {map,s}=base,play=(x,n)=>{const line=[x];for(let i=0;i<n;i++){const plan=planAutomation(E,x,map,{...DEFAULT_AUTO,allowTrade:true,envoys:true,research:true,production:true,scouts:true,builders:true,settlers:true});x=go(plan.state,map);line.push(x)}return line},one=play(s,12),middle=one[5];
 assert(one.some(x=>Object.keys(x.cityStateFavours||{}).length||Object.values(x.cityStateQuests).flat().some(q=>q.done)));assert.deepEqual(play(readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:one.slice(0,6)}]})).branches[0].history[5],7),one.slice(5));
 let idle=middle;for(let i=0;i<7;i++)idle=go(idle,map);assert.deepEqual(middle,one[5]);assert.deepEqual(idle.cityStateFavours||{},middle.cityStateFavours||{},'nothing is asked for without an order')
});
test('older saves go on: a compact without records, and records without what was paid or said',()=>{
 const {map,s}=base,c=s.cityStates[0],load=x=>G.current(readSave(saveText({version:1,active:0,branches:[{name:'Origin',history:[x]}]}))),v84=load(edit(s,d=>{for(const r of [d,...d.rivals])for(const k of ['cityStateQuests','cityStateFavours','cityStateClosest'])delete r[k]})),a=go(v84,map);assert(s.cityStates.every(v=>quests(a,v.id).length===1));
 const v86=load(edit(s,d=>{d.cityStateQuests[c.id]=[learn('writing',1),learn('sailing',1)];d.cityStateFavours={[c.id]:[{turn:1}]}})),b=go(v86,map),q=view(b,map,c.id).quests[0];assert(q.done&&!('paid' in q));assert.deepEqual(G.cityStateFavour(E,b,map,c.id).given,[{turn:1}]);assert.equal(G.cityStateFavour(E,b,map,c.id).owed,1)
});
test('a crowded world stays quiet: three lines a turn at most, and everyone is still paid',()=>{
 const {map,s}=world(501,{size:'huge',rivals:2}),n=s.cityStates.length;assert(n>12);const all=go(edit(s,d=>{d.techs.push('navigation');for(const c of d.cityStates)d.cityStateQuests[c.id]=[learn('navigation')]}),map),mine=all.log.filter(l=>l.turn===all.turn&&/thanks you|asks|independent cities\./.test(l.text));
 assert(s.cityStates.every(c=>quests(all,c.id)[0].done));assert.equal(mine.length,4);assert.match(mine.at(-1).text,new RegExp('^And '+(n-3)+' more from the independent cities'));assert(all.log.filter(l=>l.turn===all.turn&&/closest friend/.test(l.text)).length<=3)
});
test('what is not found stays unknown, everywhere',()=>{
 const {map,s}=base,[hidden,...rest]=s.cityStates,dark=edit(s,d=>{const homes=new Set(d.rivals.flatMap(r=>r.cities.map(c=>c.tile)));d.explored=d.explored.filter(k=>k!==hidden.tile&&!homes.has(k));d.rivals.forEach(r=>{r.treaty=false;r.war=false});d.rivals[0].cityStateClosest=rest.map(c=>c.id);d.rivals[0].cityStatePacts=rest.map(c=>c.id)});
 assert.equal(view(dark,map,hidden.id),null);assert.equal(G.cityStateFavour(E,dark,map,hidden.id),null);assert.equal(G.cityStateFriendship(E,dark,hidden.id),null);const told=JSON.stringify(rest.map(c=>[view(dark,map,c.id),G.cityStateFavour(E,dark,map,c.id),G.cityStateFriendship(E,dark,c.id)]));for(const name of [hidden.name,...dark.rivals.map(r=>r.name)])assert(!told.includes(name),name)
});
test('no favour, quest or friendship ever costs anything',()=>{
 const {map,s}=base,rich=edit(s,d=>{for(const c of d.cityStates)d.cityStateQuests[c.id]=[learn('writing',1),learn('sailing',1)];d.cities[0].project='monument';d.gold=100});let x=rich,asked=0;for(let i=0;i<40;i++){const o=G.cityStateFavourOrder(E,x,map);if(!o)break;const y=go(x,map,o);asked++;assert(stores(y).every((v,k)=>v>=stores(x)[k]),JSON.stringify(o));assert(y.units.length>=x.units.length);x=y}assert(asked>=8,asked)
});
test('the closest friend is told exactly what the friendship is worth, at 1, 3 and 10 times',()=>{
 for(const n of [1,3,10]){const {map,s}=world(824201,{cityStateStrength:n});for(const type of ['merchant','scholar','agrarian','artisan']){
  const c=s.cityStates.find(v=>v.type===type),only=close=>edit(s,d=>{d.cityStatePacts=[c.id];d.cityStateClosest=close?[c.id]:[]}),none=edit(s,d=>{d.cityStatePacts=[];d.cityStateClosest=[]}),all=x=>[...G.cityStateYield(x,x.cities[0],E)],f=G.cityStateFriendship(E,only(false),c.id);
  assert.deepEqual([...f.gift],all(only(true)),type);assert.deepEqual([...f.extra],all(only(true)).map((v,i)=>v-all(only(false))[i]));assert.deepEqual(all(none),[0,0,0,0]);assert.equal(Math.max(...f.extra),n*(type==='agrarian'?2:1));
  const half=G.cityStateYield(only(false),s.cities[0],E);assert.deepEqual([...G.cityStateOffer(only(false),c.id,E).reward],[...half])}}
});
