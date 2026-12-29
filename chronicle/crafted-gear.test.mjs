import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {GEAR,CRAFT_RECIPES,craftOffer,craftSerials,gearStats,gearOffer,packItems,stashItems,chronoGems,packTravelPlan,installTravelPack,packLoot,socketOptions,slotsUsed} from './atlas-pack.js';
import {sanctuaryHtml,backpackHtml} from './atlas-pack-view.js';import {readSave,saveText} from './world-saves.js';
import {beginSaga,advanceSaga,restartParallelSaga} from './saga-engine.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const make=()=>G.newArchive(824201,true,{id:'gateway',victory:'sandbox'}),hero=s=>s.units.find(u=>u.type==='traveler');
const step=(s,a,map=G.campaignMap(s))=>G.transition(E,G.freeze(s),map,a);
const go=(s,a,map)=>{const r=step(s,a,map);assert.equal(r.error,'');return r.state};
const craft=(s,key)=>go(s,{type:'sanctuary-craft',key});
function funded(){let s=G.clone(G.current(make()));s=G.clone(go(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}));s.backpack={version:1,items:packItems(s),stash:[],claimed:[],gems:15};return s}
function unlocked(){let s=funded();s=go(s,{type:'sanctuary-build',key:'supply'});s=go(s,{type:'sanctuary-build',key:'observatory'});return go(s,{type:'gear-socket',key:packItems(s).find(x=>x.type==='salve').id,socket:'charged'})}
test('real unlocks, exact gem spending, one copy across pack and stash, full pack preserves craft',()=>{
 const start=funded();for(const k of Object.keys(CRAFT_RECIPES)){assert(!craftOffer(start,k).ready);assert.match(step(start,{type:'sanctuary-craft',key:k}).error,/Requires/)}
 const s=unlocked(),gold=s.gold,gems=chronoGems(s),a=craft(s,'seedvault');assert.equal(chronoGems(a),gems-1);assert.equal(a.gold,gold);assert.equal(packItems(a).find(x=>x.type==='seedvault').id,'craft:824201:seedvault:1');assert.match(step(a,{type:'sanctuary-craft',key:'seedvault'}).error,/already packed/);
 const b=craft(a,'condenser');assert.equal(slotsUsed(packItems(b)),6);assert.equal(chronoGems(b),gems-3);
 const c=craft(b,'surgeon');assert.equal(chronoGems(c),gems-5);assert(stashItems(c).some(x=>x.id==='craft:824201:surgeon:1'));assert.equal(slotsUsed(packItems(c)),6);assert.match(step(c,{type:'sanctuary-craft',key:'surgeon'}).error,/already stored/);
 assert.match(c.log[0].text,/stored in the sanctuary/);assert.deepEqual(craftSerials(c),{seedvault:1,condenser:1,surgeon:1});
 const broke=G.clone(s);broke.backpack.gems=0;assert.match(step(broke,{type:'sanctuary-craft',key:'seedvault'}).error,/Not enough/);
 assert.match(sanctuaryHtml(c),/<details class="sanctuary-workshop">/);assert.match(sanctuaryHtml(s),/Craft to backpack/);assert.match(sanctuaryHtml(c),/crafted-gear-art/);assert.match(backpackHtml(G,b,{selected:'craft:824201:condenser:1'}),/Aether condenser/);
});
test('Seed vault adds exact capital food, spends one move and charge, only paid rebuild gets next ID',()=>{
 const s=G.clone(craft(unlocked(),'seedvault')),id='craft:824201:seedvault:1';hero(s).mp=3;
 const food=s.cities[0].food,gems=chronoGems(s),item=packItems(s).find(x=>x.id===id);
 assert.equal(gearStats(item).size,1);assert.equal(gearOffer(G,s,item).ready,true);
 const used=go(s,{type:'gear-use',key:id});assert.equal(used.cities[0].food,food+24);assert.equal(hero(used).mp,2);assert(!packItems(used).some(x=>x.id===id));assert(step(used,{type:'gear-use',key:id}).error);
 const next=craft(used,'seedvault');assert.equal(chronoGems(next),gems-1);assert(packItems(next).some(x=>x.id==='craft:824201:seedvault:2'));
 const no=G.clone(next);hero(no).mp=0;assert.match(step(no,{type:'gear-use',key:'craft:824201:seedvault:2'}).error,/movement/);
 assert(!socketOptions(next,'craft:824201:seedvault:2').some(x=>x.key==='compact'));assert(socketOptions(next,'craft:824201:seedvault:2').some(x=>x.key==='potent'));
});
test('condenser restores only missing relic power, cannot waste at full, potentiation has real effect',()=>{
 let s=G.clone(craft(unlocked(),'condenser')),id='craft:824201:condenser:1';hero(s).mp=3;s.traveler.charge=s.traveler.max;
 assert.match(step(s,{type:'gear-use',key:id}).error,/already full/);s=G.clone(s);s.traveler.charge=s.traveler.max-1;
 const item=packItems(s).find(x=>x.id===id),offer=gearOffer(G,s,item);assert.equal(offer.gain,1);const used=go(s,{type:'gear-use',key:id});assert.equal(used.traveler.charge,s.traveler.max);assert.equal(hero(used).mp,2);assert(!packItems(used).some(x=>x.id===id));
 s=G.clone(go(craft(used,'condenser'),{type:'gear-socket',key:'craft:824201:condenser:2',socket:'potent'}));hero(s).mp=3;s.traveler.charge=0;
 assert.equal(gearStats(packItems(s).find(x=>x.id==='craft:824201:condenser:2')).power,3);
 const charged=go(s,{type:'gear-use',key:'craft:824201:condenser:2'});assert.equal(charged.traveler.charge,3);
});
test('surgeon chest heals three most wounded friendly nearby military only; actual preview matches once',()=>{
 const equipped=unlocked(),salve=packItems(equipped).find(x=>x.type==='salve');
 // Base chest explicitly tested without the new physical Field clinic support.
 let s=G.clone(craft(go(equipped,{type:'gear-discard',key:salve.id}),'surgeon')),id='craft:824201:surgeon:1';assert(packItems(s).some(x=>x.id===id));
 const h=hero(s),g=G.geometryOf(s),tile=h.tile,far=G.campaignMap(s).find(t=>g.distance(tile,t.i)>2).i;
 h.hp=10;h.mp=3;s.units.push(...[12,25,60,90].map((hp,i)=>({id:900+i,type:'warrior',hp,mp:2,tile,home:s.cities[0].id})),{id:910,type:'warrior',hp:5,mp:2,tile:far,home:s.cities[0].id},{id:911,type:'builder',hp:10,mp:2,tile});
 const item=packItems(s).find(x=>x.id===id),offer=gearOffer(G,s,item);assert.deepEqual(offer.targets.map(x=>x.id),[900,901,902]);assert.equal(offer.targets.reduce((n,v)=>n+v.gain,0),90);
 const healed=go(s,{type:'gear-use',key:id});assert.equal(hero(healed).mp,2);assert.equal(hero(healed).hp,10);assert.deepEqual(healed.units.filter(u=>u.id>=900).map(u=>u.hp),[42,55,90,90,5,10]);assert(!packItems(healed).some(x=>x.id===id));
 const n=G.clone(craft(healed,'surgeon'));n.units=n.units.filter(u=>u.id<900);hero(n).mp=3;assert.match(step(n,{type:'gear-use',key:'craft:824201:surgeon:2'}).error,/No wounded/);
});
test('craft IDs, gems, charges and stash survive save, jump and old migration without changing normal loot',()=>{
 const old=G.current(make());assert.deepEqual(craftSerials(old),{});assert.equal(packTravelPlan(old).craftSerials,undefined);assert(!packLoot(old).some(x=>Object.hasOwn(CRAFT_RECIPES,x.type)));
 let s=craft(craft(craft(unlocked(),'seedvault'),'condenser'),'surgeon'),book=G.commit(make(),s),restored=G.current(readSave(saveText(book)));assert.deepEqual(restored.backpack,s.backpack);
 const plan=packTravelPlan(restored,['craft:824201:surgeon:1']);assert.equal(plan.error,'');const fresh=G.clone(G.newLanding(99));installTravelPack(fresh,plan.items,plan.stash,plan.gems,plan.layout,plan.autoSellDuplicates,plan.sanctuary,plan.craftSerials);
 assert.deepEqual(packItems(fresh),plan.items);assert.deepEqual(stashItems(fresh),plan.stash);assert.deepEqual(craftSerials(fresh),craftSerials(s));assert.equal(chronoGems(fresh),chronoGems(s));
 // Verify actual emergency saga carryover and restart, including serials.
 let saga=beginSaga(G,make(),{parallel:true,duration:'short'}).archive,t=G.clone(s);t.units=t.units.filter(u=>u.type!=='traveler');t.victory='Defeat · lost';saga=G.commit(saga,G.freeze(t));
 const jumped=advanceSaga(G,E,saga,{evacuate:true,gear:['craft:824201:surgeon:1']});assert.equal(jumped.error,'');assert.deepEqual(craftSerials(G.current(jumped.archive)),craftSerials(s));
 const again=restartParallelSaga(G,jumped.archive,make(),{duration:'short'});assert.equal(again.error,'');assert.deepEqual(craftSerials(G.current(again.archive)),craftSerials(s));assert.equal(packItems(G.current(again.archive))[0].id,'craft:824201:surgeon:1');
});

test('completed-world workshop is usable before a new jump, without reopening orders or resetting craft serials',()=>{
 const s=G.clone(craft(unlocked(),'seedvault'));hero(s).mp=3;
 const consumed=go(s,{type:'gear-use',key:'craft:824201:seedvault:1'}),closed=G.freeze({...consumed,victory:'A rival claims the era'});
 assert(craftOffer(closed,'seedvault').ready);const rebuilt=craft(closed,'seedvault');assert.equal(rebuilt.victory,closed.victory);assert.equal(rebuilt.turn,closed.turn);assert.equal(rebuilt.gold,closed.gold);assert.equal(chronoGems(rebuilt),chronoGems(closed)-1);assert(packItems(rebuilt).some(x=>x.id==='craft:824201:seedvault:2'));assert(step(rebuilt,{type:'gear-use',key:'craft:824201:seedvault:2'}).error);
 const plan=packTravelPlan(consumed),fresh=G.clone(G.newLanding(555));installTravelPack(fresh,plan.items,plan.stash,plan.gems,plan.layout,plan.autoSellDuplicates,plan.sanctuary,plan.craftSerials);
 assert(!packItems(fresh).some(x=>x.type==='seedvault'));assert.equal(craftOffer(fresh,'seedvault').item.id,'craft:555:seedvault:2');assert.notEqual(craftOffer(fresh,'seedvault').item.id,craftOffer(consumed,'seedvault').item.id);
});

test('older handed-off worlds show an explanatory note instead of spending banked gems',()=>{const s=unlocked(),html=sanctuaryHtml(s,{craftAllowed:false});assert.match(html,/gems from this world have already crossed/);assert.doesNotMatch(html,/data-do="sanctuary-craft"/);assert.match(sanctuaryHtml(s),/data-do="sanctuary-craft"/);});
