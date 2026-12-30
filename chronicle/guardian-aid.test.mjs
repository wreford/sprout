import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import * as P from './atlas-pack.js';import {createEngine} from './engine.js';import {backpackHtml} from './atlas-pack-view.js';import {saveText,readSave} from './world-saves.js';import {beginSaga,advanceSaga,sagaProgress} from './saga-engine.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const hero=s=>s.units.find(u=>u.type==='traveler'),go=(s,map,action)=>{const r=G.transition(E,G.freeze(s),map,action);assert.equal(r.error,'',action.type+': '+r.error);return r.state};
function fixture(version=1){
 const a=G.newArchive(824201,true,{id:'gateway',victory:'sandbox',guardianAid:version}),l=G.current(a),map=G.campaignMap(l),s=G.clone(go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}));
 Object.assign(hero(s),{hp:50,mp:3});s.backpack={version:1,items:[{id:'salve',type:'salve',charges:2,source:'Recovered'},{id:'ward',type:'ward',charges:1,source:'Gate'}],stash:[],claimed:[],gems:0,layout:{ward:{x:0,y:0,rot:0},salve:{x:2,y:0,rot:0}}};assert(P.validPackLayout(P.packItems(s),s.backpack.layout));return {a,s:G.freeze(s),map}
}
test('Guardian aid requires edge adjacency, actual healing, and a move; ward lasts through one enemy turn only',()=>{
 const {a,s,map}=fixture(),plain=P.gearOffer(G,s,P.packItems(s)[0]);assert(!plain.combo);assert.match(backpackHtml(G,s,{selected:'salve'}),/Place an edge beside Guardian charm/);
 const linked=go(s,map,{type:'gear-move',key:'salve',x:2,y:1});assert.equal(P.packCombos(linked).length,1);assert.equal(P.gearOffer(G,linked,P.packItems(linked)[0]).combo.ward,8);assert.match(backpackHtml(G,linked,{selected:'salve'}),/Ward 0 → 8 through the enemy turn/);
 const n=go(linked,map,{type:'gear-use',key:'salve'});assert.equal(hero(n).hp,90);assert.equal(hero(n).mp,2);assert.equal(hero(n).warded,8);assert.equal(P.packItems(n)[0].charges,1);assert.equal(P.packItems(n)[1].charges,1);assert.match(n.log[0].text,/Guardian aid: 8 ward through the enemy turn/);
 const after=go(n,map,{type:'turn'});assert.equal(hero(after).warded,undefined);
 const loaded=G.current(readSave(saveText(G.commit(a,n))));assert.deepEqual(loaded,n);assert.equal(P.packCombos(loaded).length,1);
 const full=G.clone(linked);hero(full).hp=100;assert(G.transition(E,full,map,{type:'gear-use',key:'salve'}).error);const exhausted=G.clone(linked);hero(exhausted).mp=0;assert(G.transition(E,exhausted,map,{type:'gear-use',key:'salve'}).error);
});
test('duplicate charms never stack; existing stronger ward is kept and final kit charge exhausts normally',()=>{
 const {s,map}=fixture(),q=G.clone(s);q.backpack.items.push({id:'ward-b',type:'ward',charges:1,affix:'compact',source:'Gate'});q.backpack.layout={ward:{x:0,y:0,rot:0},'ward-b':{x:2,y:0,rot:1},salve:{x:1,y:0,rot:0}};hero(q).hp=10;assert(P.validPackLayout(P.packItems(q),q.backpack.layout));assert.equal(P.packCombos(q).length,1);
 const n=go(q,map,{type:'gear-use',key:'salve'});assert.equal(hero(n).warded,8);const strong=G.clone(n);hero(strong).warded=24;
 const next=go(strong,map,{type:'gear-use',key:'salve'});assert.equal(hero(next).warded,24);assert(!P.packItems(next).some(x=>x.id==='salve'));assert.deepEqual(P.packItems(next).map(x=>x.charges),[1,1]);assert(!P.packCombos(next).length);
});
test('old landing and replayed gear actions remain unchanged; only the opted-in next world activates the set',()=>{
 const {a,s,map}=fixture(0),linked=go(s,map,{type:'gear-move',key:'salve',x:2,y:1});assert.equal(linked.guardianAid,undefined);assert(!P.packCombos(linked).length);assert.doesNotMatch(backpackHtml(G,linked,{selected:'salve'}),/Guardian aid/);const n=go(linked,map,{type:'gear-use',key:'salve'});assert.equal(hero(n).warded,undefined);
 let campaign=beginSaga(G,G.commit(a,linked),{parallel:true,duration:'short'}).archive,d=G.clone(G.current(campaign)),tile=d.cities[0].tile;d.cities.push({...d.cities[0],id:991,tile:tile+1,name:'Two'});d.techs=G.TECHS.map(t=>t.id);d.expeditions=[{world:'eloi',choice:0,artifact:'Morlock mechanism',turn:2}];d.turn=20;campaign=G.commit(campaign,G.freeze(d),true);assert(sagaProgress(G,campaign).complete);
 const old=advanceSaga(G,E,campaign,{gear:['salve','ward'],jump:'steady'}),fresh=advanceSaga(G,E,campaign,{gear:['salve','ward'],jump:'steady',guardianAid:1});assert.equal(old.error,'');assert.equal(fresh.error,'');assert.equal(G.current(old.archive).guardianAid,undefined);assert.equal(G.current(fresh.archive).guardianAid,1);assert.equal(P.packCombos(G.current(fresh.archive)).length,1);assert(!P.packCombos(G.current(old.archive)).length);
});
