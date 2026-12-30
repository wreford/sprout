import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {fieldLoot,ownedGearComparisons,gearComparisonFacts,gearStats,packItems,packLoot,stashItems,packTravelPlan} from './atlas-pack.js';
import {findLootControls,gearComparisonHtml} from './atlas-pack-view.js';import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const go=(s,map,a)=>{const out=G.transition(E,G.freeze(s),map,a);assert.equal(out.error,'');return out.state};
const pos=(x,y,rot=0)=>({x,y,rot});
function fixture(){
 const landing=G.newLanding(824201,{id:'gateway',victory:'sandbox',pace:'standard'}),map=G.campaignMap(landing),s=G.clone(go(landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id}));
 const tile=map.find(t=>t.site).i,q={key:'ruin:'+tile,kind:'caravan',tile,turn:s.turn};s.fieldFinds=[q];s.sites=[tile];
 s.backpack={version:1,items:[{id:'packed-salve',type:'salve',charges:1,affix:'potent',source:'Earlier gate'}],stash:[{id:'stored-salve',type:'salve',charges:2,socket:'charged',source:'Earlier ruin'}],claimed:[],gems:0,layout:{'packed-salve':pos(0,0)}};
 return {s,map,q,item:fieldLoot(s,q)}
}
test('before claiming a seeded loot reward, compare exact packed and sanctuary copies without changing state',()=>{
 const {s,q,item}=fixture(),before=JSON.stringify(s),pairs=ownedGearComparisons(s,item);
 assert.deepEqual(pairs.map(p=>[p.location,p.item.id]),[['Backpack','packed-salve'],['Sanctuary','stored-salve']]);
 const facts=pairs[0].facts,stats=gearStats(item);assert.deepEqual(facts.charges,[1,item.charges]);assert.deepEqual(facts.max,[2,stats.max]);assert.deepEqual(facts.effect,{label:'Healing HP',values:[55,stats.power]});assert.deepEqual(facts.affix,['potent',stats.affix]);
 assert.deepEqual(pairs[1].facts.socket,['charged',stats.socket]);assert.deepEqual(pairs[1].facts.max,[3,stats.max]);
 const html=findLootControls(s,q,{ruin:true});assert.match(html,/Compare with owned gear/);assert.match(html,/Backpack.*Healing kit → New find/s);assert.match(html,/Charges 1\/2/);assert.match(html,/Healing HP 55/);assert.match(html,/1 more owned copy/);assert.match(html,/Sanctuary/);assert.match(html,/Pack now takes the gear immediately/);
 assert.equal(JSON.stringify(s),before);assert(!packLoot(s).some(x=>x.id===item.id));
});
test('full pack keeps the civilization reward, makes the destination explicit, and later swap preserves the compared item',()=>{
 const {s,map,q,item}=fixture();s.backpack.items.push({id:'ward',type:'ward',charges:1},{id:'forge',type:'forge',charges:1});s.backpack.layout={};
 const html=findLootControls(s,q,{ruin:true});assert.match(html,/value="pack" disabled/);assert.match(html,/Pack full. Keep this find/);
 const claimed=go(s,map,{type:'opening-find',key:q.key,choice:0,loot:'keep'});assert.deepEqual(packLoot(claimed).find(x=>x.id===item.id),item);
 assert.match(gearComparisonHtml(claimed,item.id),/Healing HP 55/);assert.match(gearComparisonHtml(claimed,item.id),/replaced item stays in the sanctuary/);
 const swapped=go(claimed,map,{type:'gear-replace',key:item.id,old:'packed-salve'});assert(packItems(swapped).some(x=>x.id===item.id));assert.equal(stashItems(swapped).find(x=>x.id==='packed-salve').charges,1);assert.equal(stashItems(swapped).find(x=>x.id==='packed-salve').affix,'potent');
 assert(!packLoot(swapped).some(x=>x.id===item.id));const plan=packTravelPlan(swapped);assert(plan.stash.some(x=>x.id==='packed-salve'));
});
test('linked gear is called out, while a unique item adds no comparison clutter; real receipt and save stay stable',()=>{
 const {s,q,item}=fixture();s.backpack.items.push({id:'surgeon',type:'surgeon',charges:1});s.backpack.layout={'packed-salve':pos(1,0),surgeon:pos(0,0)};
 assert.deepEqual(ownedGearComparisons(s,item)[0].combos,['Field clinic']);assert.match(findLootControls(s,q,{ruin:true}),/Linked: Field clinic/);
 const copy=G.current(readSave(saveText(G.commit(G.newArchive(s.seed,true),G.freeze(s)))));assert.deepEqual(ownedGearComparisons(copy,fieldLoot(copy,q)),ownedGearComparisons(s,item));
 const novel={...q,key:'crossroads',kind:'crossroads'};assert.equal(ownedGearComparisons(s,fieldLoot(s,novel)).length,0);assert.doesNotMatch(findLootControls(s,novel),/Compare with owned gear/);assert.match(findLootControls(s,novel),/Restore Atlas’s movement/);
 assert.equal(gearComparisonFacts(item,{id:'x',type:'forge',charges:1}),null);
});
