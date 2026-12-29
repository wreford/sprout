// A forecast remembers a city's yield under every fact that can change it. Of all the
// discoveries only YIELD_TECHS are part of that name, so these tests fail the day a yield
// rule starts to read another one.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {watchStart,watchStep} from './watch-model.js';
import {CIVICS} from './civics.js';import {LEADERS} from './leaders.js';import {PANTHEONS} from './pantheons.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),TECHS=G.TECHS.map(t=>t.id),NAMED=[...G.YIELD_TECHS];
const start=watchStart(E,824201,{scenario:{id:'random',size:'large',pace:'standard',victory:'sandbox',pantheonStrength:10,cityStateDensity:'dense',cityStateStrength:10}}),map=start.map;
const played=[];let s=start.state;while(s.turn<60&&(s.cities.length<4||s.turn<30)){s=watchStep(E,s,map,'expansion').state;if(s.cities.length&&s.turn%6===0)played.push(s)}played.push(s);
const change=(q,more)=>G.freeze({...G.clone(q),...more}),withCities=(q,f)=>change(q,{cities:G.clone(q).cities.map(f)});
// Everything a city can have, on top of what the played worlds hold.
const buildings=Object.keys(G.PROJECTS).filter(k=>G.PROJECTS[k].type!=='unit'),full=withCities(s,(c,i)=>({...c,pop:12-i%3,buildings:[...buildings]}));
const worlds=[...played,full,
 ...Object.keys(LEADERS).map(leaderId=>change(full,{leaderId,turn:200})),
 ...Object.keys(PANTHEONS).map(pantheon=>change(full,{society:{...G.society(full),pantheon,cohesion:90}})),
 ...CIVICS.map(q=>change(full,{culture:{...(full.culture||{stock:0,learned:[]}),policies:[q.id]}})),
 ...Object.keys(G.WORK_POLICIES).map(workPolicy=>withCities(full,c=>({...c,workPolicy}))),
 change(full,{goldenAge:{...(full.goldenAge||{}),until:999}}),change(full,{expeditions:G.DIMENSIONS.slice(0,6).map(d=>({world:d.id,choice:0,artifact:d.choices[0].artifact,turn:1}))})];
const yieldsOf=q=>q.cities.map(c=>G.economy(E,q,map,c));
test('a city yield asks only about the discoveries that its remembered name holds',()=>{
 const asked=new Set(),other=new Set();
 for(const q of worlds)for(const techs of [q.techs,[],TECHS]){
  const watched=new Proxy([...techs],{get(list,key){if(key==='includes')return id=>{asked.add(id);return list.includes(id)};other.add(String(key));return Reflect.get(list,key)}});
  yieldsOf({...q,techs:watched})
 }
 assert.deepEqual([...asked].sort(),[...NAMED].sort());assert.deepEqual([...other],[])
});
test('any other discovery leaves every city yield as it was, and a named one can change it',()=>{
 for(const q of [s,full]){
  const known=yieldsOf({...q,techs:NAMED});assert.deepEqual(yieldsOf({...q,techs:TECHS}),known);
  for(const id of TECHS.filter(t=>!NAMED.includes(t)))assert.deepEqual(yieldsOf({...q,techs:[...NAMED,id]}),known,id)
 }
 for(const id of NAMED)assert(worlds.some(q=>JSON.stringify(yieldsOf({...q,techs:NAMED}))!==JSON.stringify(yieldsOf({...q,techs:NAMED.filter(t=>t!==id)}))),id+' changes no yield in these worlds')
});
test('one forecast memory gives the same yields as a fresh one, whatever is discovered in between',()=>{
 const cache=new Map();let last=null;
 for(const techs of [[],['irrigation'],['pottery'],['navigation'],[...NAMED],TECHS,s.techs,[]])for(const q of [s,full]){
  const state={...q,techs},kept=G.forecastEconomies(E,state,map,cache);assert.deepEqual(kept,G.forecastEconomies(E,state,map,new Map()));last=kept}
 assert(last.length>=4)
});
test('remembered borders follow every growth, monument and lost city, and never outlive their rivals',()=>{
 const cache=new Map(),grown=(i,more)=>withCities(s,(c,j)=>j===i?{...c,...more}:c);let kinds=new Set();
 const states=[s,grown(0,{pop:12}),grown(1,{buildings:['monument']}),change(s,{cities:G.clone(s).cities.slice(1)}),change(s,{rivals:[]}),change(s,{rivals:G.clone(s).rivals.map(r=>({...r,cities:r.cities.map(c=>({...c,pop:12}))}))}),s];
 for(const q of [...states,...states]){const {own}=G.forecastLinks(E,q,map,cache);assert.deepEqual([...own],[...G.owners({...q})]);kinds.add(own.join())}
 assert(kinds.size>=3)
});
