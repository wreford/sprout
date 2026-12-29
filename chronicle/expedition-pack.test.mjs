import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {expeditionLootPreview,packItems,packLoot,gearStats,chronoGems,slotsUsed} from './atlas-pack.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const hero=s=>s.units.find(u=>u.type==='traveler');
const go=(s,map,a)=>{const r=G.transition(E,G.freeze(s),map,a);assert.equal(r.error,'');return r.state};
function ready(seed=824201){let s=G.clone(G.current(G.newArchive(seed,true,{id:'gateway',victory:'sandbox'}))),map=G.campaignMap(s),tile=s.gateSites[0];
 s=G.clone(go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}));
 Object.assign(hero(s),{tile,mp:3,hp:100});s.explored=G.geometryOf(s).around(tile,3);s.traveler.charge=6;
 s=G.clone(go(s,map,{type:'attune-gate',tile,unit:hero(s).id}));
 return {s,map,tile,w:G.dimensionFor(s,tile)};
}
test('every legal literary route predicts exact rolled equipment without mutating the world',()=>{
 for(const seed of [824201,824199,19681]){
  const {s,map,tile,w}=ready(seed),before=JSON.stringify(s);
  for(const [choice,p] of w.choices.entries()){
   const q=expeditionLootPreview(s,w.id,choice,p.artifact);assert(q);assert.equal(q.source,p.artifact);
   const a=go(G.clone(s),map,{type:'expedition',tile,choice}),actual=packLoot(a).find(x=>x.id===q.id);
   assert.deepEqual(q,actual);assert(!packItems(a).some(x=>x.id===q.id));
   assert.equal(expeditionLootPreview(a,w.id,choice,p.artifact),null);
   const b=go(G.clone(s),map,{type:'expedition',tile,choice,loot:'pack'}),packed=packItems(b).find(x=>x.id===q.id);
   assert(packed);assert.deepEqual(gearStats(packed),gearStats(q));assert.equal(chronoGems(b)-chronoGems(s),Number(q.gemAward));
   assert(!packLoot(b).some(x=>x.id===q.id));assert.deepEqual(b.expeditions,a.expeditions);assert.equal(b.science,a.science);assert.equal(b.gold,a.gold);assert.equal(hero(b).hp,hero(a).hp);
  }assert.equal(JSON.stringify(s),before);
 }
});
test('full pack leaves the actual expedition reward claimable, never discards gear',()=>{
 const {s,map,tile,w}=ready();s.backpack={version:1,items:[{id:'full:ward1',type:'ward',charges:1},{id:'full:ward2',type:'ward',charges:1}],claimed:[],stash:[],gems:0};
 assert.equal(slotsUsed(packItems(s)),6);const q=expeditionLootPreview(s,w.id,0,w.choices[0].artifact);
 const out=go(s,map,{type:'expedition',tile,choice:0,loot:'pack'});
 assert.deepEqual(packItems(out),packItems(s));assert.deepEqual(packLoot(out).find(x=>x.id===q.id),q);assert.equal(chronoGems(out),0);
});
test('blocked crossing cannot grant gear, charge, or an expedition',()=>{
 const {s,map,tile,w}=ready();hero(s).hp=1;s.traveler.charge=1;const before=JSON.stringify(s);
 const r=G.transition(E,s,map,{type:'expedition',tile,choice:2,loot:'pack'});assert(r.error);assert.equal(JSON.stringify(s),before);assert(!packLoot(s).some(x=>x.id.includes('world:')));
});
test('all routes share exact deterministic loot derivation, including subsequent gates',()=>{
 const {s,map,tile}=ready();let n=0;
 for(const w of G.DIMENSIONS){
  const a=G.clone(s);a.gatewayLinks[tile]=w.id;
  // An already visited, different world is an ordinary second-gate receipt.
  const old=G.DIMENSIONS.find(q=>q.id!==w.id);
  a.expeditions=[{world:old.id,tile:-1,choice:0,artifact:old.choices[0].artifact,turn:1}];
  for(const [choice,p] of w.choices.entries()){
   const q=expeditionLootPreview(a,w.id,choice,p.artifact);assert(q);
   const b=go(G.clone(a),map,{type:'expedition',tile,choice});assert.deepEqual(packLoot(b).find(x=>x.id===q.id),q);n++;
  }
 }assert.equal(n,G.DIMENSIONS.length*3);
});
test('the three new full illustrations are used by real dimension records and Watch recipes',async()=>{
 const {dimensionImage,DIMENSIONS}=await import('./dimensions.js');
 const {sceneRecipe}=await import('./watch-model.js');
 const {s}=ready();for(const w of DIMENSIONS.slice(0,3)){
  const a=dimensionImage(w);assert.deepEqual(a,{file:'world-'+w.id+'-v119.webp',index:0,cols:1,rows:1});
  const bytes=readFileSync(new URL('art/'+a.file,import.meta.url));assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert(bytes.length<350000);
  assert.deepEqual(sceneRecipe({kind:'dimension',world:w.id,title:w.name},s).art,a);
 }
});
test('packing on return persists exact gear, charge, gem and one-time claim through a saved archive',async()=>{
 const {saveText,readSave}=await import('./world-saves.js'),{s,map,tile,w}=ready();
 const q=expeditionLootPreview(s,w.id,0,w.choices[0].artifact);
 const n=go(s,map,{type:'expedition',tile,choice:0,loot:'pack'});
 const a=G.commit(G.newArchive(n.seed,true,{id:'gateway',victory:'sandbox'}),n,true);
 const restored=G.current(readSave(saveText(a,10000)));
 assert.deepEqual(restored.backpack,n.backpack);assert.deepEqual(restored.expeditions,n.expeditions);assert.deepEqual(restored.traveler,n.traveler);
 assert(packItems(restored).some(x=>x.id===q.id));assert(!packLoot(restored).some(x=>x.id===q.id));
});
