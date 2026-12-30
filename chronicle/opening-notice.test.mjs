import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {openingNotice} from './opening.js';import {createEngine} from './engine.js';import {mapNotice} from './atlas-journey.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
// Controlled turn/milestone setup mirrors the real paired Nile run, but the
// optional finds below are awarded by the real movement/turn action reducer.
const archive=G.newArchive(824201,true,{id:'random',region:'nile',size:'compact',pace:'marathon',rivals:2,victory:'sandbox',openingPace:1,openingAdventure:1,openingArtisans:2,regionalNames:1});
const map=G.campaignMap(G.current(archive)),go=(s,action)=>{const r=G.transition(E,G.freeze(s),map,action);assert.equal(r.error,'');return r.state};
export function noticeFixture(){
 let s=G.current(archive);s=go(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});s=go(s,{type:'opening-find',key:'council',choice:0});
 s=G.clone(s);const hero=s.units.find(u=>u.type==='traveler'),site=156;assert(map[site].site);hero.tile=G.geometryOf(s).adjacent(site).find(k=>!['water','mountain'].includes(map[k].terrain));hero.mp=3;
 s=go(s,{type:'move',unit:hero.id,tile:site});assert.equal(s.deferredRuins[0].kind,'workshop');
 s=G.clone(s);s.turn=11;s=go(s,{type:'work-policy',city:s.cities[0].id,key:'balanced'});assert.equal(G.pendingFinds(s)[0].turn,11);const first=s;
 s=G.clone(s);s.turn=21;s.techs=G.TECHS.slice(0,4).map(t=>t.id);s=go(s,{type:'work-policy',city:s.cities[0].id,key:'balanced'});assert.equal(G.pendingFinds(s)[1].turn,21);return {first,s,archive:G.commit(archive,s)};
}
test('actual deferred workshop and later crossroads display newest exact title with count, no model mutation',()=>{
 const {first,s,archive}=noticeFixture(),before=JSON.stringify(s),list=G.pendingFinds(s);
 assert.deepEqual(list.map(q=>q.kind),['workshop','crossroads']);assert.equal(openingNotice(G.pendingFinds(first)).text,'The abandoned workshop');
 assert.equal(openingNotice(list).text,'A civilization takes root · +1');assert.equal(openingNotice(list).label,'Optional discovery: A civilization takes root and 1 other discovery. Open discoveries.');
 assert.equal(openingNotice([...list].reverse()).text,'A civilization takes root · +1');assert.equal(openingNotice([list[0],{...list[1],turn:11}]).text,'A civilization takes root · +1');
 assert.equal(openingNotice(G.pendingFinds(G.current(readSave(saveText(archive))))).text,openingNotice(list).text);assert.equal(JSON.stringify(s),before);
 const resolved=go(s,{type:'opening-find',key:'crossroads',choice:1});assert.equal(openingNotice(G.pendingFinds(resolved)).text,'The abandoned workshop');
 const both=go(resolved,{type:'opening-find',key:list[0].key,choice:0});assert.equal(openingNotice(G.pendingFinds(both)).text,'');assert.equal(G.pendingFinds(s).length,2);
});
test('same one quiet map lane; movement, threat, council still override optional finds',()=>{
 const {s}=noticeFixture(),finds=G.pendingFinds(s).length;assert.equal(mapNotice({finds}).kind,'finds');assert.equal(mapNotice({finds,moving:true}).kind,'label');assert.equal(mapNotice({finds,threats:1}).kind,'attention');assert.equal(mapNotice({finds,council:'Harvest council'}).kind,'attention');
 assert.equal(openingNotice([]).text,'');assert.equal(openingNotice(G.pendingFinds({...s,victory:'Won'})).text,'');
});
