import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import * as P from './atlas-pack.js';import {createEngine} from './engine.js';import {sanctuaryCollection,sanctuaryCollectionHtml,sanctuaryHtml} from './atlas-pack-view.js';import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function go(s,map,a){const r=G.transition(E,G.freeze(s),map,a);assert.equal(r.error,'',a.type+': '+r.error);return r.state}
function fixture(){
 const a=G.newArchive(824201,true,{id:'gateway',victory:'sandbox'}),initial=G.current(a),map=G.campaignMap(initial),site=initial.gateSites[0];
 let s=G.clone(go(initial,map,{type:'settle',unit:initial.units.find(u=>u.type==='settler').id})),h=s.units.find(u=>u.type==='traveler');
 Object.assign(h,{tile:site,mp:3,hp:100});s.explored=G.geometryOf(s).around(site,3);s.traveler.charge=6;s.turn=2;
 s=G.clone(go(s,map,{type:'attune-gate',tile:site,unit:h.id}));s=G.clone(go(s,map,{type:'expedition',tile:site,choice:0,loot:'pack'}));
 const q=s.expeditions.at(-1),item=P.expeditionGearReceipts(s).get(q).item;
 s=G.clone(go(s,map,{type:'gear-discard',key:item.id}));s.fieldFinds.push({key:'ruin:123',kind:'workshop',tile:123,turn:1,resolved:2,choice:0});
 const field=P.packLoot(s).find(q=>q.id.includes(':field:ruin:123'));s=G.clone(go(s,map,{type:'gear-take',key:field.id}));
 return {a,s:G.freeze(s),q,item,field}
}
test('collection identifies packed and stored actual gear from the exact gate and field receipts, no duplicate controls',()=>{
 const {s,q,item,field}=fixture(),before=JSON.stringify(s),c=sanctuaryCollection(s),h=sanctuaryHtml(s);assert.equal(c.packed.length,P.packItems(s).length);assert.equal(c.stored.length,P.stashItems(s).length);assert.equal(c.spaces,P.slotsUsed(P.packItems(s)));
 assert(c.stored.find(x=>x.item.id===item.id).origin.includes(q.artifact));assert(c.stored.find(x=>x.item.id===item.id).origin.includes('Turn 2'));assert.match(c.packed.find(x=>x.item.id===field.id).origin,/The abandoned workshop · Turn 2/);
 assert(h.indexOf('Gear collection')<h.indexOf('Facilities ·'));assert.match(h,/In backpack/);assert.match(h,/Stored at sanctuary/);assert.equal(JSON.stringify(s),before);assert.doesNotMatch(sanctuaryCollectionHtml(c),/data-do=/);
});
test('saved actual origins survive a jump from archival record; old missing or mismatched records stay honest',()=>{
 const {a,s,q,item,field}=fixture(),plan=P.packTravelPlan(s),n=G.clone(G.current(G.newArchive(999,true,{id:'gateway'})));P.installTravelPack(n,plan.items,plan.stash,plan.gems,plan.layout);
 const archived=G.current(readSave(saveText(G.commit(a,s)))),c=sanctuaryCollection(n,[archived]);assert.match(c.stored.find(x=>x.item.id===item.id).origin,new RegExp(q.artifact));assert.match(c.packed.find(x=>x.item.id===field.id).origin,/The abandoned workshop/);
 const unrecorded=sanctuaryCollection(n);assert.equal(unrecorded.stored.find(x=>x.item.id===item.id).origin,item.source);assert.equal(unrecorded.packed.find(x=>x.item.id===field.id).origin,'Field discovery');
 n.backpack.stash.push({id:'legacy:unknown',type:'salve',charges:1});const c2=sanctuaryCollection(n);assert.equal(c2.stored.find(x=>x.item.id==='legacy:unknown').origin,'Origin not recorded');assert.match(sanctuaryCollectionHtml(c2,{current:false}),/This world’s saved collection/);
 const changed=G.clone(archived);changed.expeditions[0].artifact='Wrong history';assert.equal(sanctuaryCollection(n,[changed]).stored.find(x=>x.item.id===item.id).origin,item.source);
});

test('a large collection stays collapsed by default so facilities remain reachable',()=>{
 const {s}=fixture(),n=G.clone(s);for(let i=0;i<8;i++)n.backpack.stash.push({id:'legacy:'+i,type:'salve',charges:1,source:'Old save'});
 const h=sanctuaryHtml(n);assert.match(h,/<details class="sanctuary-stash sanctuary-collection" ><summary>Gear collection/);assert.match(h,/packed · [1-6]\/6/);assert(h.indexOf('Gear collection')<h.indexOf('Facilities ·'));
});

test('throne vault opens every actual physical item without a duplicate ledger or free retrieval',async()=>{
 const {throneGearDetailHtml}=await import('./atlas-pack-view.js'),{s,item,field}=fixture(),map=G.campaignMap(s);
 const enhanced=G.clone(s),base=P.packItems(enhanced).find(x=>x.type==='salve');
 enhanced.backpack.gems=1;
 const n=go(enhanced,map,{type:'gear-socket',key:base.id,socket:'potent'}),before=JSON.stringify(n),c=sanctuaryCollection(n),h=sanctuaryCollectionHtml(c,{interactive:true});
 assert.match(h,/<section class="sanctuary-collection throne-vault"/);assert.doesNotMatch(h,/<details/);assert.equal((h.match(/data-do="throne-gear"/g)||[]).length,c.packed.length+c.stored.length);
 assert.match(h,/Echo gem/);assert.match(h,/In backpack/);assert.match(h,/Stored at sanctuary/);assert(h.includes(item.id)&&h.includes(field.id));
 const store=throneGearDetailHtml(c,item.id,{current:true,crossing:false});assert.match(store,/Stored at sanctuary. Choose it at your next crossing./);assert.doesNotMatch(store,/gear-take|gear-choose|saga-travel/);
 assert.match(throneGearDetailHtml(c,item.id,{current:true,crossing:true}),/data-do="saga-travel"/);
 assert.doesNotMatch(throneGearDetailHtml(c,item.id,{current:false,crossing:true}),/data-do=/);
 assert.equal(throneGearDetailHtml(c,'missing'), '');assert.equal(JSON.stringify(n),before);
 const stowed=go(n,map,{type:'gear-discard',key:base.id}),d=sanctuaryCollection(stowed);assert(!d.packed.some(q=>q.item.id===base.id));assert.equal(d.stored.find(q=>q.item.id===base.id).item.socket,'potent');
 assert.equal(d.packed.length+d.stored.length,c.packed.length+c.stored.length);assert.equal(P.chronoGems(stowed),P.chronoGems(n));
});
