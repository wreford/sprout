import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import * as P from './atlas-pack.js';import {createEngine} from './engine.js';import {socketMenuHtml} from './atlas-pack-view.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function fixture(native='charged'){
 const a=G.newArchive(824201,true,{id:'gateway',victory:'sandbox'}),l=G.current(a),map=G.campaignMap(l),s=G.clone(G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state);
 s.backpack={version:1,items:[{id:'forge',type:'forge',source:'Workshop find',charges:2,...(native?{affix:native}:{})},{id:'seed',type:'seedvault',source:'Sanctuary workshop',charges:1}],stash:[],claimed:[],gems:2,layout:{forge:{x:0,y:0,rot:0},seed:{x:2,y:0,rot:0}}};
 return {a,s:G.freeze(s),map}
}
test('both legal enhancements preserve native affix, quote actual layout and warn about a lost workshop link, never spend in preview',()=>{
 const {a,s,map}=fixture(),before=JSON.stringify(s),options=P.socketPreviewOptions(s,'forge'),h=socketMenuHtml(s,'forge');assert.deepEqual(options.map(o=>o.key),['compact','potent']);assert.match(h,/Native Time cell retained/);assert.match(h,/2 gems · 1 after spending/);assert.match(h,/Item spaces 2 → 1 · Pack 3\/6 → 2\/6/);assert.match(h,/Unlinks Garden workshop/);assert.match(h,/Production 24 → 34/);assert.match(h,/Keeps Garden workshop/);assert.equal(JSON.stringify(s),before);
 assert.equal(P.packCombos(s)[0].name,'Garden workshop');
 for(const o of options){
  const r=G.transition(E,s,map,{type:'gear-socket',key:'forge',socket:o.key});assert.equal(r.error,'');const n=r.state,item=P.packItems(n).find(x=>x.id==='forge');assert.deepEqual(item,o.item);assert.deepEqual(P.packLayout(n),o.layout);assert.equal(P.slotsUsed(P.packItems(n)),o.pack[1]);assert.equal(P.chronoGems(n),1);assert.equal(item.affix,'charged');assert.equal(P.packCombos(n).length,o.key==='compact'?0:1);assert.equal(P.socketPreviewOptions(n,'forge').length,0);assert(G.transition(E,n,map,{type:'gear-socket',key:'forge',socket:o.key==='compact'?'potent':'compact'}).error);
  assert.deepEqual(G.current(readSave(saveText(G.commit(a,n)))).backpack,n.backpack)
 }
});
test('a time cell adds one exact remaining and maximum charge; other stats stay unchanged',()=>{
 const {s,map}=fixture(null),o=P.socketPreviewOptions(s,'forge').find(o=>o.key==='charged');assert.deepEqual(o.facts.charges,[2,3]);assert.deepEqual(o.facts.max,[2,3]);assert.deepEqual(o.pack,[3,3]);assert.match(socketMenuHtml(s,'forge'),/Charges 2\/2 → 3\/3/);const n=G.transition(E,s,map,{type:'gear-socket',key:'forge',socket:'charged'}).state;assert.deepEqual(P.packItems(n).find(x=>x.id==='forge'),o.item);
 const spent=G.clone(s);spent.backpack.items[0].charges=1;const q=P.socketPreviewOptions(spent,'forge').find(o=>o.key==='charged');assert.deepEqual(q.facts.charges,[1,2]);assert.deepEqual(q.facts.max,[2,3]);
});
