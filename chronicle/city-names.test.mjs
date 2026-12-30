import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {REGIONAL_CITY_NAMES} from './city-names.js';
import {watchStart} from './watch-model.js';
import {beginSaga,advanceSaga,sagaProgress} from './saga-engine.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('./game.sp',import.meta.url),'utf8'));
const start=(region='nile',regionalNames=1,seed=824201)=>G.newLanding(seed,{id:'random',region,rivals:2,regionalNames});
function settle(s){
 const r=G.transition(E,s,G.campaignMap(s),{type:'settle',unit:s.units.find(u=>u.type==='settler').id});
 assert.equal(r.error,'');return r.state
}
test('each real region founds a named settlement deterministically, never a fixed Northstar',()=>{
 const names=[];
 for(const {key} of G.REGIONS){
  const s=settle(start(key)),again=settle(start(key));
  assert.equal(s.cities[0].name,again.cities[0].name,key)
  assert(REGIONAL_CITY_NAMES[key].flat().includes(s.cities[0].name),key);
  assert.notEqual(s.cities[0].name,'Northstar');
  assert.equal(G.playerFactionName(s),s.cities[0].name);
  assert.equal(G.rivalPerspective(s,0).rivals[0].name,s.cities[0].name);
  assert(s.log.some(row=>row.text===s.cities[0].name+' founded.'));
  names.push(s.cities[0].name)
 }
 assert(new Set(names).size>=14,names.join(', '))
});
test('early eras use natural place-names, and many cities cannot reuse names',()=>{
 const s={seed:42,arrival:{region:'nile',year:-3000},cities:[],rivals:[],cityStates:[]};
 const pool=REGIONAL_CITY_NAMES.nile[0];
 for(let i=0;i<35;i++){
  const name=G.regionalCityName(s,12);assert(!s.cities.some(c=>c.name===name));
  if(i<pool.length)assert(pool.includes(name));
  s.cities.push({id:i+1,name})
 }
 assert.equal(new Set(s.cities.map(c=>c.name)).size,35);
 assert(!s.cities.some(c=>c.name==='Northstar'));
});
test('legacy newWorld and prior landing defaults stay unchanged until an explicit rename',()=>{
 const old=G.newWorld(),legacy=settle(start('nile',0));
 assert.equal(old.cities[0].name,'Northstar');assert.equal(legacy.cities[0].name,'Northstar');
 assert.equal(G.playerFactionName(legacy),'Northstar');assert.equal(legacy.regionalNames,undefined);
});
test('renaming changes only the intended city and journal, retains history and survives serialization',()=>{
 const before=settle(start('aegean')),map=G.campaignMap(before),id=before.cities[0].id;
 const oldCity=before.cities[0];
 const out=G.transition(E,before,map,{type:'rename-city',city:id,name:'  Marble   Haven  '});
 assert.equal(out.error,'');assert.equal(out.state.cities[0].name,'Marble Haven');
 assert.equal(out.state.cities[0].id,id);assert.equal(out.state.turn,before.turn);
 assert.equal(G.playerFactionName(out.state),'Marble Haven');
 const {name,renamed,...unchanged}=out.state.cities[0];assert.deepEqual(unchanged,Object.fromEntries(Object.entries(oldCity).filter(([k])=>k!=='name')));
 assert.equal(out.state.log[0].text,oldCity.name+' renamed to Marble Haven.');
 assert.deepEqual(out.state.log.slice(1),before.log.slice(0,39));
 const {cities,log,...rest}=out.state,{cities:oldCities,log:oldLog,...oldRest}=before;
 assert.deepEqual(rest,oldRest);assert.equal(before.cities[0].name,oldCity.name);
 let book=G.newArchive(before.seed,true,{id:'random',region:'aegean',regionalNames:1});
 book=G.commit(book,before,true);book=G.commit(book,out.state,true);
 const reloaded=readSave(saveText(book));assert.equal(G.current(reloaded).cities[0].name,'Marble Haven');
 assert(book.branches[book.active].history.some(s=>s.cities[0]?.name===oldCity.name));
 const repeat=G.transition(E,out.state,map,{type:'rename-city',city:id,name:'Marble Haven'});
 assert.equal(repeat.state,out.state);assert.equal(repeat.error,'');
});
test('invalid, duplicate, foreign, inactive or invisible-control names never mutate state',()=>{
 const s=G.clone(settle(start('nile')));s.cities.push({...s.cities[0],id:777,name:'Reed Isle'});const state=G.freeze(s),id=state.cities[0].id,map=G.campaignMap(state);
 for(const name of ['', '  ', 'A'.repeat(33), '<script>', 'New\tTown', 'New\u202eTown', 'New\u200bTown', 'reed  isle', state.rivals[0].cities[0].name]){
  const bad=G.transition(E,state,map,{type:'rename-city',city:id,name});assert(bad.error,name);assert.equal(bad.state,state)
 }
 for(const city of [state.rivals[0].cities[0].id,-1,9999]){const r=G.transition(E,state,map,{type:'rename-city',city,name:'New Town'});assert(r.error);assert.equal(r.state,state)}
 const lost=G.freeze({...state,victory:'Defeat'});assert(G.transition(E,lost,map,{type:'rename-city',city:id,name:'New Town'}).error);
 const beforeLanding=start('nile');assert(G.renameCityName(beforeLanding,id,'New Town').error);
 const rival=G.rivalPerspective(state,0);assert(G.renameCityName(rival,rival.cities[0].id,'New Town').error);
 for(const name of ['Élysée','京都','St. John’s','New-Town 2'])assert(!G.renameCityName(state,id,name).error,name)
});
test('the Watch path explicitly opts in to identical city names and avoids old faction labels',()=>{
 const opts={id:'random',region:'andes',rivals:2,regionalNames:1};
 const watched=watchStart(E,824201,{scenario:opts});
 assert.equal(watched.state.cities[0].name,settle(G.newLanding(824201,opts)).cities[0].name);
 assert(watched.events.some(e=>e.kind==='foundation'&&e.title.includes(watched.state.cities[0].name)));
});
test('next saga worlds opt in without renaming archived settlements',()=>{
 const a=beginSaga(G,G.newArchive(824201,true,{id:'random',pace:'marathon'})).archive;
 const original=G.current(a),s=G.clone(original),tile=G.originTile(s);
 s.landing=false;s.cities=[{id:1234,name:'Northstar',tile,buildings:[]},{id:1235,name:'Meridian',tile:tile+1,buildings:[]}];
 s.techs=['writing','pottery','masonry','irrigation'];s.expeditions=[{world:'eloi',choice:2,artifact:'Eloi token',turn:20},{world:'roc',choice:2,artifact:'Guardian clasp',turn:24}];
 s.gold=8000;s.turn=27;
 const book=G.commit(a,G.freeze(s),true);assert(sagaProgress(G,book).complete);
 const next=advanceSaga(G,E,book,{regionalNames:1});assert.equal(next.error,'');assert.equal(G.current(next.archive).regionalNames,1);
 const newState=settle(G.current(next.archive));assert.notEqual(newState.cities[0].name,'Northstar');
 const previous=next.archive.saga.worlds.stranded;assert.equal(G.current(previous).cities[0].name,'Northstar');
});
