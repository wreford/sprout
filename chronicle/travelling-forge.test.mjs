import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import * as P from './atlas-pack.js';import {createEngine} from './engine.js';import {travellingForgeHtml,backpackHtml,packTravelHtml} from './atlas-pack-view.js';import {saveText,readSave} from './world-saves.js';import {beginSaga,advanceSaga} from './saga-engine.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const q={key:'ruin:123',kind:'workshop',tile:123,turn:1,resolved:2,choice:0},hero=s=>s.units.find(u=>u.type==='traveler');
const specialSeed=Array.from({length:300},(_,i)=>824201+i).find(seed=>P.fieldLoot({seed,rareGear:1,turn:2},q)?.trait);
function fixture(two=true){
 assert(specialSeed);const a=G.newArchive(specialSeed,true,{id:'gateway',victory:'sandbox',rareGear:1}),l=G.current(a),map=G.campaignMap(l),s=G.clone(G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state);
 Object.assign(hero(s),{mp:3});s.fieldFinds=[q];s.turn=2;if(two)s.cities.push({...s.cities[0],id:991,name:'Frontier',tile:s.cities[0].tile+1,production:7,project:null});s.cities[0].production=5;s.cities[0].project='builder';
 const raw=P.packLoot(s).find(P.travellingForge);assert(raw);const r=G.transition(E,G.freeze(s),map,{type:'gear-take',key:raw.id});assert.equal(r.error,'');return {a,s:r.state,map,key:raw.id,raw}
}
function go(s,map,act){const r=G.transition(E,G.freeze(s),map,act);assert.equal(r.error,'',r.error);return r.state}
test('versioned rare/legendary forge rolls are stable and do not perturb original rarity, affixes, charges or gems',()=>{
 let variants=0,ordinary=0;for(let seed=824201;seed<824501;seed++){
  const s={seed,turn:2},old=P.fieldLoot(s,q),fresh=P.fieldLoot({...s,rareGear:1},q),{trait,...same}=fresh;
  assert.deepEqual(same,old);if(trait){variants++;assert.equal(trait,'travelling-forge');assert(P.travellingForge(fresh));assert(['Rare','Legendary'].includes(old.rarity))}else ordinary++;
  assert.deepEqual(P.fieldLoot({...s,rareGear:1},q),fresh);
 }
 assert(variants>=5&&ordinary>=50);const {s,raw}=fixture();assert.deepEqual(P.packItems(s).find(x=>x.id===raw.id).trait,raw.trait);assert.equal(P.gearStats(raw).name,'Travelling forge');assert(P.gearStats(raw).detail.includes('any owned city'));
 // The same deterministic gate source can produce the variant; compare exact old object, ignoring only the new trait.
 let gateVariants=0;
 for(let seed=824201;seed<824501;seed++){const base={seed,units:[{type:'traveler'}],expeditions:[]};const old=P.expeditionLootPreview(base,'eloi',0,'Mechanism'),fresh=P.expeditionLootPreview({...base,rareGear:1},'eloi',0,'Mechanism');if(!old)continue;const {trait,...same}=fresh;assert.deepEqual(same,old);if(trait)gateVariants++}
 assert(gateVariants>0);
});
test('travelling forge targets any owned city with exact current project and production quote; failed target does not spend',()=>{
 const {s,map,key}=fixture(),item=P.packItems(s).find(x=>x.id===key),p=P.gearStats(item).power,offer=P.gearOffer(G,s,item),before=JSON.stringify(s),html=travellingForgeHtml(G,s,key);
 assert.equal(offer.targets.length,2);assert.match(html,/Builder/);assert.match(html,/No active project · production is stored/);assert(html.includes('Production 7 → '+(7+p)));assert.match(backpackHtml(G,s,{selected:key}),/Choose a city/);
 for(const target of [undefined,999999]){const r=G.transition(E,s,map,{type:'gear-use',key,...(target!==undefined?{target}:{})});assert(r.error);assert.equal(JSON.stringify(s),before)}
 const n=go(s,map,{type:'gear-use',key,target:991});assert.equal(n.cities[0].production,5);assert.equal(n.cities[1].production,7+p);assert.equal(hero(n).mp,hero(s).mp-1);assert.equal(P.packItems(n).find(x=>x.id===key)?.charges||0,item.charges-1);assert.match(n.log[0].text,/Travelling forge.*production in Frontier/);
 const plain=G.clone(s);delete plain.backpack.items.find(x=>x.id===key).trait;const old=go(plain,map,{type:'gear-use',key,target:991});assert.equal(old.cities[0].production,5+p);assert.equal(old.cities[1].production,7);
 const one=fixture(false),single=go(one.s,one.map,{type:'gear-use',key:one.key});assert.equal(single.cities[0].production,5+P.gearStats(one.raw).power);
 const exhausted=G.clone(s);hero(exhausted).mp=0;assert(G.transition(E,exhausted,map,{type:'gear-use',key,target:991}).error);
});
test('same physical item survives storage, save and actual crossing without reroll or duplicate',()=>{
 const {a,s,map,key}=fixture(),item=P.packItems(s).find(x=>x.id===key),stored=go(s,map,{type:'gear-discard',key});assert.deepEqual(P.stashItems(stored).find(x=>x.id===key),item);
 assert.deepEqual(P.stashItems(G.current(readSave(saveText(G.commit(a,stored))))).find(x=>x.id===key),item);
 let book=beginSaga(G,G.commit(a,stored),{parallel:true,duration:'short'}).archive,d=G.clone(G.current(book));d.techs=G.TECHS.map(t=>t.id);d.expeditions=[{world:'eloi',choice:0,artifact:'Morlock mechanism',turn:2}];d.turn=20;book=G.commit(book,G.freeze(d),true);
 const crossed=advanceSaga(G,E,book,{gear:[key],rareGear:1,jump:'steady'});assert.equal(crossed.error,'');const next=G.current(crossed.archive);assert.deepEqual(P.packItems(next).find(x=>x.id===key),item);assert.equal(next.rareGear,1);assert(!P.stashItems(next).some(x=>x.id===key));assert.match(packTravelHtml(next),/Travelling forge/);
 assert.deepEqual(P.packItems(G.current(readSave(saveText(crossed.archive)))).find(x=>x.id===key),item);
});
