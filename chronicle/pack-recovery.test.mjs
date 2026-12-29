import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {packItems,packLoot,stashItems,fieldLoot,duplicateQuote,autoSellDuplicates,packTravelPlan,installTravelPack,chronoGems,gearComparisons,slotsUsed} from './atlas-pack.js';
import {findLootControls,gearComparisonHtml,backpackHtml} from './atlas-pack-view.js';
import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const act=(s,map,a)=>G.transition(E,G.freeze(s),map,a);
const go=(s,map,a)=>{const r=act(s,map,a);assert.equal(r.error,'');return r.state};
function fixture(){
 for(let seed=824201;seed<824211;seed++){
  let s=G.newLanding(seed,{id:'gateway',victory:'sandbox',pace:'standard'}),map=G.campaignMap(s);
  s=G.clone(go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}));
  for(const t of map.filter(t=>t.site)){
   const q={key:'ruin:'+t.i,kind:'caravan',tile:t.i,turn:s.turn};s.fieldFinds=[q];s.sites=[t.i];
   const item=fieldLoot(s,q),quote=duplicateQuote(s,item);if(quote)return {s,map,q,item,quote};
  }
 }
 throw Error('Ordinary duplicate fixture unavailable');
}
const choose=(q,loot)=>({type:'opening-find',key:q.key,choice:0,...(loot?{loot}:{})});
const full=s=>{const n=G.clone(s);n.backpack={version:1,items:[{id:'ward-a',type:'ward',charges:1},{id:'ward-b',type:'ward',charges:1}],stash:[],claimed:[],gems:0};return n};
test('direct pack is explicitly chosen with the discovery; full pack still earns the exact reward and preserves the find',()=>{
 const {s,map,q,item}=fixture();assert.match(findLootControls(s,q),/Pack now/);assert.match(findLootControls(s,q),/value="keep" checked/);
 const wanted=go(s,map,choose(q,'pack'));assert(packItems(wanted).some(x=>x.id===item.id));assert(!packLoot(wanted).some(x=>x.id===item.id));assert(act(wanted,map,choose(q,'pack')).error);
 const without=go(s,map,choose(q,'keep'));assert(!packItems(without).some(x=>x.id===item.id));assert(packLoot(without).some(x=>x.id===item.id));assert.deepEqual(wanted.cities,without.cities);assert.equal(wanted.gold,without.gold);
 const f=full(s);assert.match(findLootControls(f,q),/Pack full/);const recovered=go(f,map,choose(q,'pack'));
 assert.equal(slotsUsed(packItems(recovered)),6);assert(packLoot(recovered).some(x=>x.id===item.id));assert.equal(recovered.fieldFinds[0].choice,0);assert.equal(recovered.fieldFinds[0].resolved,s.turn);
 assert(packTravelPlan(recovered).stash.some(x=>x.id===item.id));
});
test('comparison shows current and new real stats; atomic swap stores the old item with its charges, not a sale',()=>{
 const {s,map,q,item}=fixture(),recovered=go(s,map,choose(q,'keep')),pair=gearComparisons(recovered,item.id)[0];assert(pair);assert.equal(pair.old.type,item.type);
 const html=gearComparisonHtml(recovered,item.id);assert.match(html,/New find/);assert.match(html,/Currently packed/);assert.match(html,/sanctuary/);assert.match(backpackHtml(G,recovered),/data-do="gear-compare"/);
 const swap={type:'gear-replace',key:item.id,old:pair.old.id};const n=go(recovered,map,swap);assert(packItems(n).some(x=>x.id===item.id));assert.deepEqual(stashItems(n).find(x=>x.id===pair.old.id),pair.old);assert.equal(n.gold,recovered.gold);assert(act(n,map,swap).error);
 const atFull=go(full(s),map,choose(q,'keep')),one=gearComparisons(atFull,item.id)[0];assert(one);const next=go(atFull,map,{type:'gear-replace',key:item.id,old:one.old.id});assert(slotsUsed(packItems(next))<=6);assert(stashItems(next).some(x=>x.id===one.old.id));
});
test('ordinary duplicate auto-sale is OFF by default, explicit opt-in quotes exact gold, no repeat and keep/pack override',()=>{
 const {s,map,q,item,quote}=fixture();assert(!autoSellDuplicates(s));assert.match(backpackHtml(G,s),/Auto-sell ordinary duplicates.*OFF/s);
 const a=go(s,map,choose(q));assert(packLoot(a).some(x=>x.id===item.id));const on=go(s,map,{type:'gear-auto-sell',on:true});assert(autoSellDuplicates(on));assert.match(findLootControls(on,q),new RegExp('Sell this ordinary duplicate for '+quote.gold+' gold'));
 const sold=go(on,map,choose(q));assert.equal(sold.gold,a.gold+quote.gold);assert(!packLoot(sold).some(x=>x.id===item.id));assert(!packItems(sold).some(x=>x.id===item.id));assert(sold.backpack.claimed.includes(item.id));assert(act(sold,map,choose(q)).error);
 const kept=go(on,map,choose(q,'keep'));assert.equal(kept.gold,a.gold);assert(packLoot(kept).some(x=>x.id===item.id));
 const packed=go(on,map,choose(q,'pack'));assert.equal(packed.gold,a.gold);assert(packItems(packed).some(x=>x.id===item.id));
 const book=G.commit(G.newArchive(s.seed,true),sold),loaded=G.current(readSave(saveText(book)));assert(autoSellDuplicates(loaded));assert(!packLoot(loaded).some(x=>x.id===item.id));assert.equal(loaded.gold,sold.gold);
 const plan=packTravelPlan(loaded),fresh=G.clone(G.newLanding(9991));installTravelPack(fresh,plan.items,plan.stash,plan.gems,plan.layout,plan.autoSellDuplicates);assert(autoSellDuplicates(fresh));assert(!plan.stash.some(x=>x.id===item.id));
 assert(!autoSellDuplicates(go(on,map,{type:'gear-auto-sell',on:false})));
});
test('no quote for rare, enhanced, gem-bearing, pinned, non-field, or unique gear; sales never touch stored items',()=>{
 const {s,map,q,item}=fixture();for(const x of [{...item,rarity:'Rare'},{...item,affix:'charged'},{...item,socket:'potent'},{...item,gemAward:true},{...item,pinned:true},{...item,id:'loot:'+s.seed+':world:demo'},{...item,type:'forge'}])assert.equal(duplicateQuote(s,x),null);
 const empty=G.clone(s);empty.backpack={version:1,items:[],stash:[],claimed:[],gems:0};assert.equal(duplicateQuote(empty,item),null);
 const on=go(s,map,{type:'gear-auto-sell',on:true}),deep=G.clone(on);deep.fieldFinds[0].searchTurn=deep.turn-1;const upgraded=fieldLoot(deep,deep.fieldFinds[0]);assert(upgraded.gemAward);assert.equal(duplicateQuote(deep,upgraded),null);
 // Existing unclaimed reward before switching on is NOT quietly sold by setting.
 const earlier=go(s,map,choose(q,'keep')),opted=go(earlier,map,{type:'gear-auto-sell',on:true});assert(packLoot(opted).some(x=>x.id===item.id));assert.equal(opted.gold,earlier.gold);assert.equal(chronoGems(opted),chronoGems(earlier));
});
