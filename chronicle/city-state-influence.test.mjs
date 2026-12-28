// Which civilization an independent city is closest to, and what that is worth.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {watchStart,watchStep} from './watch-model.js';import {endTurn} from './turn-flow.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),edit=(s,f)=>{const d=G.clone(s);f(d);return G.freeze(d)},go=(s,map,order={type:'turn'})=>{const out=G.transition(E,s,map,order);assert.equal(out.error,'',JSON.stringify(order));return out.state};
const met=n=>Array.from({length:n},(_,i)=>({type:'learn',key:['writing','masonry'][i],from:0,need:1,done:1}));
// A settled world after one turn, so every rival has a court. c is a merchant city the player knows.
function world(more={}){
 const l=G.newLanding(824201,{id:'sandbox',size:'large',rivals:3,pace:'standard',cityStateDensity:'normal',cityStateStrength:1,...more}),map=G.campaignMap(l),s=go(go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}),map),c=s.cityStates[0];
 return {map,c,at:(own,rival=null,f=()=>{})=>edit(s,d=>{d.explored=[...new Set([...d.explored,...d.cityStates.map(v=>v.tile)])].sort((a,b)=>a-b);for(const r of [d,...d.rivals]){r.cityStatePacts=[];delete r.cityStateQuests;delete r.cityStateClosest}
  const give=(r,[quests,craft])=>{r.cityStatePacts=[c.id];r.cityStateQuests={[c.id]:met(quests)};r.cities[0].buildings=['market','mint','harbor','lighthouse'].slice(0,craft)};if(own)give(d,own);if(rival)give(d.rivals[0],rival);f(d)})}
}
const mine=(s,c)=>!!s.cityStateClosest?.includes(c.id),theirs=(s,c)=>!!s.rivals[0].cityStateClosest?.includes(c.id);
test('influence comes from the compact, quests met and buildings of the city’s craft, and is told only for a known city',()=>{
 const {map,c,at}=world(),f=s=>G.cityStateFriendship(E,s,c.id);assert.equal(f(at(null)).influence,0);assert.equal(f(at([0,0])).influence,20);assert.equal(f(at([1,0])).influence,50);assert.equal(f(at([2,3])).influence,92);
 const helped=at([2,0],null,d=>{d.cityStateQuests[c.id][1].helped=true});assert.equal(f(helped).influence,50);assert.equal(f(at([2,3],null,d=>{d.explored=d.explored.filter(k=>k!==c.tile)})),null);assert.equal(f(at([1,2])).craftName,'trade buildings');assert.equal(G.cityStateFriendship(null,at([2,3]),c.id).influence,92);assert(map)
});
test('one closest friend a city, from 50 on; a tie changes nothing and more craft overtakes',()=>{
 const {map,c,at}=world();assert(!mine(go(at([0,4]),map),c));const s=go(at([1,0]),map);assert(mine(s,c));assert(s.log.some(l=>l.text.startsWith(c.name+' now counts you its closest friend')));
 const tie=go(at([1,1],[1,1]),map);assert(!mine(tie,c)&&!theirs(tie,c));assert(mine(go(at([1,1],[1,1],d=>{d.cityStateClosest=[c.id]}),map),c));const kept=go(at([1,1],[1,1],d=>{d.rivals[0].cityStateClosest=[c.id]}),map);assert(theirs(kept,c)&&!mine(kept,c));
 const over=go(at([1,2],[1,1],d=>{d.rivals[0].cityStateClosest=[c.id]}),map);assert(mine(over,c)&&!theirs(over,c));const lost=go(at([1,1],[2,1],d=>{d.cityStateClosest=[c.id]}),map);assert(theirs(lost,c)&&!mine(lost,c));assert(lost.log.some(l=>l.text.startsWith(c.name+' is now closer to ')));
 // A fallen rival holds nobody.
 const fallen=go(at([1,0],[2,4],d=>{d.rivals[0].cityStateClosest=[c.id];d.rivals[0].defeated=true}),map);assert(mine(fallen,c)&&!theirs(fallen,c))
});
test('the closest friend’s gift grows by half, exactly, in the economy, forecasts and at 3 and 10 times',()=>{
 for(const n of [1,3,10]){const {map,c,at}=world({cityStateStrength:n}),plain=at([1,1]),near=at([1,1],null,d=>{d.cityStateClosest=[c.id]}),gold=s=>G.economy(E,s,map,s.cities[0]).gold;assert.equal(gold(near)-gold(plain),n);assert.deepEqual([...G.cityStateYield(near,near.cities[0],E)],[0,0,3*n,0]);assert.deepEqual([...G.cityStateYield(near,near.cities[0])],[0,0,3*n,0]);
  const f=s=>G.forecastDevelopment(E,s,map,[],4).state.gold;assert.equal(f(near)-f(plain),4*n)}
});
test('a rival you have not met is never named, and what it would take is said for one you have',()=>{
 const {map,c,at}=world(),hold=f=>at([1,1],[2,2],d=>{d.rivals[0].cityStateClosest=[c.id];f?.(d)}),dark=hold(d=>{const theirs=new Set(d.rivals[0].cities.map(v=>v.tile));d.explored=d.explored.filter(k=>!theirs.has(k))}),light=hold(d=>{d.explored=[...new Set([...d.explored,d.rivals[0].cities[0].tile])].sort((a,b)=>a-b)});
 const a=G.cityStateFriendship(E,dark,c.id),b=G.cityStateFriendship(E,light,c.id);assert.equal(a.closest,'unknown');assert(!('lead' in a)&&!JSON.stringify(a).includes(dark.rivals[0].name));assert.equal(b.closest,light.rivals[0].name);assert.equal(b.lead,88);assert.equal(b.behind,b.lead-b.influence+1);assert.equal(G.cityStateFriendship(E,at([1,1],null,d=>{d.cityStateClosest=[c.id]}),c.id).closest,'you');
 const lost=go(edit(dark,d=>{d.cityStateClosest=[c.id];delete d.rivals[0].cityStateClosest}),map);assert(lost.log.some(l=>l.text===c.name+' is now closer to an empire you have not met.'))
});
test('the city records never change, saves and branches and the worker agree, and old campaigns stay as they were',()=>{
 const {map,c,at}=world(),s=at([1,1]),a=go(s,map),file={version:1,active:0,branches:[{name:'Origin',history:[s,a]}]};assert.deepEqual(a.cityStates,s.cityStates);assert.deepEqual(readSave(saveText(file)),file);assert(!mine(G.current(G.fork(file,0,0)),c)&&mine(G.current(G.fork(file,0,1)),c));assert.deepEqual(endTurn(E,G.freeze(structuredClone(a)),map,null).state,endTurn(E,a,map,null).state);
 const old=G.newLanding(824201,{id:'sandbox',rivals:1}),m=G.campaignMap(old),t=go(go(old,m,{type:'settle',unit:old.units.find(u=>u.type==='settler').id}),m);assert(!('cityStateClosest' in t)&&t.rivals.every(r=>!('cityStateClosest' in r)))
});
test('rivals compete in Watch: at most one friend a city, changing hands, the same way every time',()=>{
 const play=()=>{const w=watchStart(E,77,{scenario:{id:'random',size:'large',pace:'standard',victory:'sandbox',cityStateDensity:'normal',cityStateStrength:1}});let s=w.state;const seen=new Set();for(let i=0;i<60&&!s.victory;i++){s=watchStep(E,s,w.map,'balanced').state;const all=[s,...s.rivals].flatMap(r=>r.cityStateClosest||[]);assert.equal(new Set(all).size,all.length);for(const [i,r] of [s,...s.rivals].entries())for(const id of r.cityStateClosest||[]){assert(r.cityStatePacts.includes(id));seen.add(i)}}return {s,seen}},{s,seen}=play();
 assert(seen.size>=2,[...seen].join());assert.deepEqual(play().s,s)
});
