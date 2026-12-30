import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {museumOffer,MUSEUM_LINE} from './porcelain-museum.js';
import {museumRecordHtml} from './expedition-view.js';
import {snapshotThoughts} from './atlas-dialogue.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const go=(s,map,action)=>{const r=G.transition(E,G.freeze(s),map,action);assert.equal(r.error,'',JSON.stringify(action));return r.state};
function fixture({culture=true,pace='standard',choice=0,visit=true}={}){
 const book=G.newArchive(824201,true,{id:'gateway',culture,pace,victory:'sandbox'}),start=G.current(book),map=G.campaignMap(start),tile=start.gateSites[0];
 let q=G.clone(go(start,map,{type:'settle',unit:start.units.find(u=>u.type==='settler').id}));
 const h=q.units.find(u=>u.type==='traveler');Object.assign(h,{tile,mp:3,hp:100});q.explored=G.geometryOf(q).around(tile,3);q.traveler.charge=6;q.gatewayLinks={[tile]:'porcelain'};q.gold=70;q.arrivalQuestRewarded=true;
 q=G.clone(go(q,map,{type:'attune-gate',tile,unit:h.id}));q.gatewayLinks={[tile]:'porcelain'};
 if(visit)q=go(q,map,{type:'expedition',tile,choice});
 return {book,map,q,tile}
}
const edit=(s,fn)=>{s=G.clone(s);fn(s);return G.freeze(s)};
const withLibrary=(s,map)=>{
 const prepared=edit(s,s=>{s.techs=[...new Set([...s.techs,'writing'])];s.cities[0].queue=[];s.cities[0].project='library';s.cities[0].production=G.projectCost(E,s,'library')});
 const next=go(prepared,map,{type:'turn'});assert(next.cities[0].buildings.includes('library'));return next
}
test('only the actual recovered catalogue in a culture game offers the sequel',()=>{
 for(const options of [{visit:false},{choice:1},{choice:2},{culture:false}]){const {q}=fixture(options);assert.equal(museumOffer(q),null);assert.equal(museumRecordHtml(museumOffer(q)),'')}
 const {q}=fixture();assert.equal(museumOffer(q).reason,'Build a Library or Great Library');assert.match(museumRecordHtml(museumOffer(q)),/disabled/);
 assert(!snapshotThoughts(q,G).some(x=>x.key==='museum:porcelain'))
});
for(const pace of ['standard','marathon'])test(pace+': optional library exhibition pays exact price/reward once, survives save and preserves artifact',()=>{
 const {book,map,q}=fixture({pace}),s=withLibrary(q,map),offer=museumOffer(s),scale=pace==='marathon'?2:1;
 assert.equal(offer.cost,12*scale);assert.equal(offer.reward,8*scale);assert(offer.ready);assert.match(museumRecordHtml(offer),new RegExp(offer.cost+' gold → \\+'+offer.reward+' culture'));
 const poor=edit(s,q=>q.gold=offer.cost-1);assert.equal(museumOffer(poor).reason,'Need '+offer.cost+' gold');
 for(const invalid of [poor,edit(s,q=>q.units=q.units.filter(u=>u.type!=='traveler')),edit(s,q=>q.victory='Won'),edit(s,q=>q.factionName='Rival')]){
  const r=G.transition(E,invalid,map,{type:'publish-museum'});assert(r.error);assert.equal(r.state,invalid)
 }
 const prior=E.hash(s),after=go(s,map,{type:'publish-museum'});
 assert.equal(E.hash(s),prior);assert.equal(s.gold-after.gold,offer.cost);assert.equal(after.culture.points-s.culture.points,offer.reward);
 assert.equal(after.expeditions[0].artifact,s.expeditions[0].artifact);assert.deepEqual(after.expeditions[0].museum,{turn:s.turn,cost:offer.cost,reward:offer.reward,city:offer.city,cityName:offer.cityName});
 assert.equal(museumRecordHtml(museumOffer(after)),'');assert(snapshotThoughts(after,G).some(n=>n.key==='museum:porcelain'&&n.text===MUSEUM_LINE));
 const reload=G.current(readSave(saveText(G.commit(book,after))));assert.deepEqual(reload,after);
 const duplicate=G.transition(E,reload,map,{type:'publish-museum'});assert.match(duplicate.error,/already/);assert.deepEqual(duplicate.state,reload)
});
test('ordinary historic route/order sequence gains no automatic changes or reward',()=>{
 const {map,q}=fixture(),s=withLibrary(q,map),next=go(s,map,{type:'turn'});
 assert.equal(next.expeditions[0].museum,undefined);assert.equal(next.log.some(l=>l.text.includes('public museum')),false);
 assert.equal(snapshotThoughts(next,G).some(n=>n.key==='museum:porcelain'),false);
 // A rewind to the record before publication does not inherit an invented receipt.
 const fork=G.fork(G.commit(G.newArchive(824201,true),s,true),0,1);
 assert.equal(museumOffer(G.current(fork)).published,false)
});
