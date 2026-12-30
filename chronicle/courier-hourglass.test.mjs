import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {packItems,stashItems,chronoGems,craftOffer,craftSerials,gearOffer,gearStats,socketOptions,packLoot,packTravelPlan,installTravelPack,gearComparisonFacts} from './atlas-pack.js';
import {backpackHtml,courierTargetHtml,sanctuaryHtml} from './atlas-pack-view.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),key='craft:824201:hourglass:1';
const hero=s=>s.units.find(u=>u.type==='traveler');
const step=(s,a)=>G.transition(E,G.freeze(s),G.campaignMap(s),a);
function go(s,a){const r=step(s,a);assert.equal(r.error,'');return r.state}
function funded(){let s=G.clone(G.newLanding(824201,{id:'sandbox',size:'compact',rivals:2,pace:'marathon'}));s=G.clone(go(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}));s.backpack={version:1,items:packItems(s),stash:[],claimed:[],gems:12};return s}
function crafted(){return go(go(funded(),{type:'sanctuary-build',key:'supply'}),{type:'sanctuary-craft',key:'hourglass'})}
function deployed({many=true}={}){const s=G.clone(crafted()),h=hero(s),geo=G.geometryOf(s),adj=geo.adjacent(h.tile),far=geo.around(h.tile,2).find(k=>geo.distance(h.tile,k)===2);h.mp=3;
 s.units=[h];function add(type,tile,mp=0,extra={}){const q={id:s.nextId++,type,tile,mp,home:s.cities[0].id,...extra};s.units.push(q);return q}
 const scout=add('scout',adj[0]),builder=add('builder',adj[1],many?0:1),settler=add('settler',adj[2],many?0:1),infantry=add('warrior',adj[3],0,{hp:100}),distant=add('builder',far),held=add('scout',adj[4],0,{held:true}),same=add('scout',h.tile);
 return {s,h,scout,builder,settler,infantry,distant,held,same}}
function item(s){return packItems(s).find(x=>x.id===key)}
test('workshop costs exactly two gems, requires Supply house, physical two spaces and unique serial; no new rolls',()=>{
 const start=funded(),loot=packLoot(start),g=chronoGems(start);assert.match(craftOffer(start,'hourglass').reason,/Supply house/);assert.match(step(start,{type:'sanctuary-craft',key:'hourglass'}).error,/Requires Supply house/);
 const home=go(start,{type:'sanctuary-build',key:'supply'}),s=go(home,{type:'sanctuary-craft',key:'hourglass'}),x=item(s);
 assert.equal(chronoGems(s),g-4);assert.equal(gearStats(x).size,2);assert.equal(x.charges,2);assert.equal(gearStats(x).power,2);assert.equal(gearStats(x).max,2);assert.deepEqual(craftSerials(s),{hourglass:1});assert.deepEqual(packLoot(s),loot);assert.match(step(s,{type:'sanctuary-craft',key:'hourglass'}).error,/already packed/);
 assert.deepEqual(socketOptions(s,key).map(x=>x.key),['charged','compact']);assert.equal(gearComparisonFacts(x,x).effect.label,'Movement restored');assert.match(sanctuaryHtml(s),/Courier’s hourglass/);
 const filled=G.clone(home);filled.backpack.items=[...packItems(home),{id:'test:forge',type:'forge',source:'test fixture',charges:2}];const stored=go(filled,{type:'sanctuary-craft',key:'hourglass'});assert(stashItems(stored).some(i=>i.id===key));assert.match(step(stored,{type:'sanctuary-craft',key:'hourglass'}).error,/already stored/);
});
test('target offer is exact, excludes Atlas, military, unavailable/held, far, same-tile and nonexhausted units',()=>{
 const {s,h,scout,builder,settler,infantry,distant,held,same}=deployed(),quote=gearOffer(G,s,item(s));
 assert(quote.ready);assert.deepEqual(quote.targets.map(x=>[x.id,x.gain,x.max]),[[scout.id,2,3],[builder.id,2,2],[settler.id,2,2]]);
 for(const t of [h,infantry,distant,held,same,{id:999}]){let r=step(s,{type:'gear-use',key,target:t.id});assert(r.error);assert.equal(r.state,s)}
 assert(step(s,{type:'gear-use',key}).error);
 const single=deployed({many:false});assert.equal(gearOffer(G,single.s,item(single.s)).preview,'Scout · 0 → 2 / 3 moves.');
 single.scout.mp=1;assert(!gearOffer(G,single.s,item(single.s)).ready);assert.match(step(single.s,{type:'gear-use',key,target:single.scout.id}).error,/No exhausted/);
 const tired=G.clone(s);hero(tired).mp=0;assert.match(step(tired,{type:'gear-use',key,target:scout.id}).error,/movement remaining/);
});
test('one use affects only selected recipient, spends exactly one Atlas move and one charge, caps real movement and cannot repeat before exhaustion',()=>{
 const {s,scout,builder,h}=deployed(),g=chronoGems(s),a=go(s,{type:'gear-use',key,target:scout.id});
 assert.equal(hero(a).mp,h.mp-1);assert.equal(item(a).charges,1);assert.equal(a.units.find(u=>u.id===scout.id).mp,2);assert.equal(a.units.find(u=>u.id===builder.id).mp,0);assert.equal(chronoGems(a),g);assert.match(a.log[0].text,/Scout \+2 movement.*1 charges left/);assert(step(a,{type:'gear-use',key,target:scout.id}).error);
 const b=go(a,{type:'gear-use',key,target:builder.id});assert.equal(hero(b).mp,1);assert.equal(b.units.find(u=>u.id===builder.id).mp,2);assert(!item(b));assert(step(b,{type:'gear-use',key,target:builder.id}).error);
 const c=go(b,{type:'sanctuary-craft',key:'hourglass'});assert.equal(chronoGems(c),g-2);assert.equal(craftSerials(c).hourglass,2);assert(packItems(c).some(x=>x.id==='craft:824201:hourglass:2'));
});
test('pack and targeting UI quotes exact target move, no offer when no recipient and crossing/save preserves charge',()=>{
 const {s,scout,builder}=deployed();let html=backpackHtml(G,s,{selected:key});assert.match(html,/Courier’s hourglass/);assert.match(html,/Choose one exhausted civilian/);assert.match(html,/courier-hourglass-art/);
 const menu=courierTargetHtml(G,s,key);assert.match(menu,/0 → 2 \/ 3 moves/);assert.match(menu,/0 → 2 \/ 2 moves/);assert.equal((menu.match(/data-do="courier-target"/g)||[]).length,3);
 const used=go(s,{type:'gear-use',key,target:scout.id}),plan=packTravelPlan(used,packItems(used).map(x=>x.id));assert.equal(plan.error,'');
 const restored=G.clone(G.newLanding(824203));installTravelPack(restored,plan.items,plan.stash,plan.gems,plan.layout,plan.autoSellDuplicates,plan.sanctuary,plan.craftSerials);assert.equal(item(restored).charges,1);assert.equal(craftSerials(restored).hourglass,1);
 const book={version:1,active:0,branches:[{name:'Origin',history:[used]}]},saved=readSave(saveText(book));assert.equal(item(G.current(saved)).charges,1);
 const tired=G.clone(used);hero(tired).mp=0;assert.equal(courierTargetHtml(G,tired,key),'');html=backpackHtml(G,tired,{selected:key});assert.match(html,/Atlas needs movement remaining/);assert.match(html,/data-do="gear-choose"[^>]*disabled/);
});
