import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';import * as G from './game-model.js';import * as P from './atlas-pack.js';import {expeditionGearReceiptHtml} from './atlas-pack-view.js';import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function go(s,map,a){const r=G.transition(E,G.freeze(s),map,a);assert.equal(r.error,'',a.type+': '+r.error);return r.state}
function ready(){
 const archive=G.newArchive(824201,true,{id:'gateway',victory:'sandbox'}),s0=G.current(archive),map=G.campaignMap(s0),tile=s0.gateSites[0];
 let s=G.clone(go(s0,map,{type:'settle',unit:s0.units.find(u=>u.type==='settler').id}));const h=s.units.find(u=>u.type==='traveler');Object.assign(h,{tile,mp:3,hp:100});s.explored=G.geometryOf(s).around(tile,3);s.traveler.charge=6;s.turn=2;s.gatewayLinks={[tile]:'farther'};
 s=G.clone(go(s,map,{type:'attune-gate',tile,unit:h.id}));return {archive,s,map,tile,w:G.dimensionFor(s,tile)}
}
const read=s=>P.expeditionGearReceipts(s).get(s.expeditions.at(-1));
test('actual turn-2 gate receipt follows the exact seeded ID: saved, packed, sanctuary, and consumed',()=>{
 const {archive,s,map,tile,w}=ready(),q=P.expeditionLootPreview(s,w.id,0,w.choices[0].artifact);
 assert(q);assert.equal(q.type,'folio');
 let unclaimed=go(s,map,{type:'expedition',tile,choice:0}),r=read(unclaimed);assert.deepEqual(r,{item:q,status:'unclaimed'});assert.match(expeditionGearReceiptHtml(r),/Saved for later · \d+\/\d+ charges/);
 let packed=go(unclaimed,map,{type:'gear-take',key:q.id});r=read(packed);assert.equal(r.status,'packed');assert.equal(r.item.id,q.id);assert.equal(r.item.charges,q.charges);assert.match(expeditionGearReceiptHtml(r),/Packed · \d+\/\d+ charges/);
 let stored=go(packed,map,{type:'gear-discard',key:q.id});r=read(stored);assert.equal(r.status,'sanctuary');assert.equal(r.item.charges,q.charges);assert.match(expeditionGearReceiptHtml(r),/Sanctuary · \d+\/\d+ charges/);
 let spent=packed;
 for(let i=0;i<q.charges;i++){let n=G.clone(spent);n.units.find(u=>u.type==='traveler').mp=3;spent=go(n,map,{type:'gear-use',key:q.id});if(i<q.charges-1)assert.equal(read(spent).item.charges,q.charges-i-1)}
 r=read(spent);assert.equal(r.status,'claimed');assert.deepEqual(r.item,q);assert.match(expeditionGearReceiptHtml(r),/Claimed · no longer held here/);assert.doesNotMatch(expeditionGearReceiptHtml(r),/\d+\/\d+ charges/);
 const saved=readSave(saveText(G.commit(archive,stored)));assert.equal(read(G.current(saved)).status,'sanctuary');
 const branch=G.fork(G.commit(archive,packed,true),0,0);assert.equal(P.expeditionGearReceipts(G.current(branch)).size,0);assert.equal(read(packed).status,'packed');
});
test('unknown records, duplicate history, full pack and missing Atlas never invent ownership',()=>{
 const {s,map,tile,w}=ready(),q=P.expeditionLootPreview(s,w.id,0,w.choices[0].artifact),full=G.clone(s);
 full.backpack={version:1,items:Array.from({length:6},(_,i)=>({id:'full-'+i,type:'salve',source:'test',charges:1})),stash:[],claimed:[],gems:0};
 const unclaimed=go(full,map,{type:'expedition',tile,choice:0,loot:'pack'});assert.deepEqual(read(unclaimed),{item:q,status:'unclaimed'});
 const invalid=G.clone(unclaimed);invalid.expeditions.push({world:'unknown',choice:0,artifact:'Invented',turn:1});invalid.expeditions.push({...invalid.expeditions[0]});const original=JSON.stringify(invalid);
 assert.equal(P.expeditionGearReceipts(invalid).size,1);assert.equal(read(invalid),undefined);assert.equal(JSON.stringify(invalid),original);
 const dead=G.clone(unclaimed);dead.units=dead.units.filter(u=>u.type!=='traveler');delete dead.arrival;assert.equal(P.expeditionGearReceipts(dead).size,0);
 const before=G.clone(s);before.expeditions=[{world:w.id,choice:99,artifact:'Bad choice',turn:2}];assert.equal(P.expeditionGearReceipts(before).size,0);
});
