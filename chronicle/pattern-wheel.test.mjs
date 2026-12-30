import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {expeditionLootPreview,packItems,packLoot,gearStats,gearOffer,socketOptions,packTravelPlan,installTravelPack} from './atlas-pack.js';
import {backpackHtml} from './atlas-pack-view.js';
import {saveText,readSave} from './world-saves.js';
import {actionCue} from './sound-policy.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),hero=s=>s.units.find(u=>u.type==='traveler');
const go=(s,map,a)=>{const r=G.transition(E,G.freeze(s),map,a);assert.equal(r.error,'');return G.clone(r.state)};
const fail=(s,map,a)=>{const before=JSON.stringify(s),r=G.transition(E,s,map,a);assert(r.error);assert.equal(JSON.stringify(s),before);assert.equal(r.state,s)};
function fixture(patternGear=1){
 let s=G.clone(G.newLanding(824201,{id:'gateway',victory:'sandbox',patternGear,fieldworks:1,moreWorlds:G.MORE_WORLDS})),map=G.campaignMap(s).map(t=>({...t})),gate=s.gateSites[0];
 s=go(s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});
 Object.assign(hero(s),{tile:gate,mp:3,hp:100});s.explored=G.geometryOf(s).around(gate,3);s.traveler.charge=6;
 s=go(s,map,{type:'attune-gate',tile:gate,unit:hero(s).id});
 s.gatewayLinks={...(s.gatewayLinks||{}),[gate]:'twain-court'};
 return {s,map,gate,w:G.dimensionFor(s,gate)};
}
function packed(){
 const {s,map,gate,w}=fixture(),q=expeditionLootPreview(s,w.id,1,w.choices[1].artifact),n=go(s,map,{type:'expedition',tile:gate,choice:1,loot:'pack'});
 const tile=map.find(t=>G.owners(n)[t.i]===0&&!n.cities.some(c=>c.tile===t.i)&&!n.gateSites.includes(t.i)&&!t.site)?.i;
 assert.notEqual(tile,undefined);map[tile]={...map[tile],terrain:'grass',resource:null,site:false};
 hero(n).tile=tile;hero(n).mp=3;n.explored=[...new Set([...n.explored,tile])];return {s:n,map,tile,q};
}
const offer=(s,map,q)=>gearOffer(G,s,q,{engine:E,map});
test('new marker only: specific Twain route gives a stable rare base wheel and legacy yields forge',()=>{
 for(const version of [0,1]){
  const {s,map,gate,w}=fixture(version);assert.equal(w.id,'twain-court');
  const before=JSON.stringify(s),q=expeditionLootPreview(s,w.id,1,w.choices[1].artifact);assert.equal(JSON.stringify(s),before);
  assert.equal(q.type,version?'patternwheel':'forge');assert.equal(s.patternGear,version?1:undefined);
  if(version){assert.equal(gearStats(q).size,2);assert.equal(q.charges,1);assert.equal(q.rarity,'Rare');assert(!q.affix)}
  else {const prior=G.clone(s);delete prior.patternGear;assert.deepEqual(q,expeditionLootPreview(prior,w.id,1,w.choices[1].artifact));}
  for(const i of [0,2])assert.notEqual(expeditionLootPreview(s,w.id,i,w.choices[i].artifact).type,'patternwheel');
  const done=go(s,map,{type:'expedition',tile:gate,choice:1,loot:'pack'});assert.equal(expeditionLootPreview(done,w.id,1,w.choices[1].artifact),null);
  assert.equal(packItems(done).find(p=>p.id===q.id).type,q.type);assert(!packLoot(done).some(p=>p.id===q.id));
 }
});
test('real reducer: build legal farm, exact cost, no fake builder, actual quest and insight, held state clears',()=>{
 const {s,map,tile,q}=packed();hero(s).held=true;s.expeditions[0].boon={...s.expeditions[0].boon,errand:{kind:'farm',need:1,done:0,pays:'gold',amount:13}};const count=s.units.length;
 const o=offer(s,map,q);assert(o.ready);assert(o.targets.some(t=>t.kind==='farm'));
 const h=backpackHtml(G,s,{selected:q.id,engine:E,map});assert.match(h,/Apprentice’s pattern wheel/);assert.match(h,/pattern-wheel-art/);assert.match(h,/data-do="gear-choose"[^>]*>Use item/);
 const n=go(s,map,{type:'gear-use',key:q.id,kind:'farm'});
 assert.equal(n.improvements[tile],'farm');assert.equal(hero(n).mp,2);assert.equal(hero(n).held,undefined);assert.equal(n.units.length,count);assert(!packItems(n).some(p=>p.id===q.id));assert.equal(n.gold,s.gold+13);assert(n.expeditions[0].boon.errand.turn);assert(n.researchInsights.irrigation);
 assert.equal(actionCue('gear-use','grass',false,s,n),'quest-complete');
 fail(n,map,{type:'gear-use',key:q.id,kind:'farm'});
});
test('invalid site, city, resource sacrifice, fog, movement, overwrite and unavailable fort cannot consume gear',()=>{
 const {s,map,tile,q}=packed(),a={type:'gear-use',key:q.id,kind:'farm'};
 const cases=[n=>hero(n).mp=0,n=>hero(n).tile=n.cities[0].tile,n=>hero(n).tile=n.gateSites[0],n=>n.explored=n.explored.filter(x=>x!==tile),n=>n.improvements[tile]='mine',n=>hero(n).tile=map.find(t=>G.owners(n)[t.i]!==0).i];
 for(const change of cases){const n=G.clone(s);change(n);assert(!offer(n,map,q).ready);fail(n,map,a)}
 for(const terrain of ['water','mountain']){const m=map.map(t=>t.i===tile?{...t,terrain}:t);assert(!offer(s,m,q).ready);fail(s,m,a)}
 const ore=map.map(t=>t.i===tile?{...t,terrain:'hill',resource:'ore'}:t);assert.deepEqual(offer(s,ore,q).targets.map(t=>t.kind),['mine']);fail(s,ore,a);
 fail(s,map,{...a,kind:'fort'});
 const n=G.clone(s);n.techs.push('field-engineering');assert(offer(n,map,q).targets.some(x=>x.kind==='fort'));assert.equal(go(n,map,{...a,kind:'fort'}).improvements[tile],'fort');
});
test('only Fold and Time enhance; saved and travelling pack preserve exact gear, no restore on jump',()=>{
 const {s,map,q}=packed();s.backpack.gems=2;assert.deepEqual(socketOptions(s,q.id).map(x=>x.key||x.id).sort(),['charged','compact']);
 const n=go(s,map,{type:'gear-socket',key:q.id,socket:'charged'});const item=packItems(n).find(x=>x.id===q.id);assert.equal(item.charges,2);assert.equal(gearStats(item).max,2);
 const plan=packTravelPlan(n,[q.id]),m=G.clone(G.newLanding(812834,{id:'gateway',patternGear:1}));installTravelPack(m,plan.items,plan.stash,plan.gems,plan.layout);assert.deepEqual(packItems(m),[item]);
 const a=G.commit(G.newArchive(n.seed,true,{id:'gateway',patternGear:1}),n,true),restored=G.current(readSave(saveText(a,10000)));assert.deepEqual(restored.backpack,n.backpack);assert.equal(restored.patternGear,1);
});

test('all 78 original route loot receipts retain exact v179 seed hash',()=>{const s={seed:824201,units:[{type:'traveler'}],expeditions:[]},values=G.DIMENSIONS.flatMap(w=>w.choices.map((p,i)=>expeditionLootPreview(s,w.id,i,p.artifact)));assert.equal(values.length,78);assert.equal(createHash('sha256').update(JSON.stringify(values)).digest('hex'),'5e3e1972c957feb71b974458f80febea250b825cd2373745c1e8d8936f60508d')});

test('actual wheel use sounds once after a committed new improvement, not a rejected or repeated use',()=>{
 const {s,map,tile,q}=packed();if(s.expeditions[0].boon?.errand)delete s.expeditions[0].boon.errand;
 const action={type:'gear-use',key:q.id,kind:'farm'},r=G.transition(E,G.freeze(s),map,action);
 assert.equal(r.error,'');assert.equal(r.state.improvements[tile],'farm');assert.equal(actionCue(action.type,'grass',false,s,r.state,r),'pattern-wheel');
 const failed=G.transition(E,r.state,map,action);assert(failed.error);assert.notEqual(actionCue(action.type,'grass',false,r.state,failed.state,failed),'pattern-wheel');
 assert.notEqual(actionCue(action.type,'grass',false,r.state,r.state),'pattern-wheel');
});
