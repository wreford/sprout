import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {FACILITIES,packItems,stashItems,chronoGems,packTravelPlan,installTravelPack,sanctuaryOf,packLoot} from './atlas-pack.js';
import {applySanctuaryLanding,normalizeSanctuary,sanctuaryScene} from './sanctuary.js';
import {sanctuaryHtml} from './atlas-pack-view.js';
import {beginSaga,advanceSaga,openSagaChapter,restartParallelSaga} from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const make=()=>G.newArchive(824201,true,{id:'gateway',victory:'sandbox'});
const step=(s,a,map=G.campaignMap(s))=>G.transition(E,G.freeze(s),map,a);
const go=(s,a,map)=>{const r=step(s,a,map);assert.equal(r.error,'');return r.state};
const hero=s=>s.units.find(u=>u.type==='traveler');
function funded(){
 const s=G.clone(G.current(make()));s.backpack={version:1,items:packItems(s),stash:[],claimed:[],gems:8};return s;
}
function buildAll(s){for(const key of Object.keys(FACILITIES))s=go(s,{type:'sanctuary-build',key});return s}
function solve(a){const s=G.clone(G.current(a)),tile=G.originTile(s);s.landing=false;s.cities=[{id:123,name:'One',tile,buildings:[]},{id:124,name:'Two',tile:tile+1,buildings:[]}];s.techs=G.TECHS.map(t=>t.id);s.expeditions=[{world:'eloi',choice:0,artifact:'Eloi find',turn:20},{world:'roc',choice:0,artifact:'Roc find',turn:24}];s.turn=27;return G.commit(a,G.freeze(s),true)}
test('purchase exactly once, costs real gems, no instantaneous bonus or gear refill; save and legacy migration',()=>{
 const legacy=G.current(make());assert.deepEqual(sanctuaryOf(legacy),{facilities:[],trophies:[]});assert.equal(packTravelPlan(legacy).sanctuary,undefined);
 const start=funded(),before=JSON.stringify(start),a=go(start,{type:'sanctuary-build',key:'observatory'});assert.equal(chronoGems(a),6);assert.deepEqual(sanctuaryOf(a).facilities,['observatory']);
 assert.equal(a.gold,start.gold);assert.equal(a.science,start.science);assert.deepEqual(a.explored,start.explored);assert.deepEqual(packItems(a),packItems(start));assert.equal(JSON.stringify(start),before);
 assert.match(step(a,{type:'sanctuary-build',key:'observatory'}).error,/already built/);assert(step(a,{type:'sanctuary-build',key:'made-up'}).error);
 assert.match(step(legacy,{type:'sanctuary-build',key:'archive'}).error,/Not enough/);
 const all=buildAll(start);assert.equal(chronoGems(all),1);assert.equal(sanctuaryOf(all).facilities.length,3);assert.equal(all.sanctuaryArrival,undefined);
 const archive=G.commit(make(),all),saved=G.current(readSave(saveText(archive)));assert.deepEqual(saved.backpack,all.backpack);assert.match(sanctuaryHtml(saved),/Facilities · 3\/3/);
 assert.deepEqual(normalizeSanctuary({facilities:['archive','archive','bogus'],trophies:['gate','unknown','gate']}),{facilities:['archive'],trophies:['gate']});
});
test('actual successful saga jump applies exact benefits once, preserves six spaces and reopens without duplicate gains',()=>{
 let a=beginSaga(G,make(),{parallel:true,duration:'short'}).archive;
 let s=G.clone(G.current(a));s.backpack={version:1,items:packItems(s),stash:[],claimed:[],gems:8};a=G.commit(a,G.freeze(s));
 const bare=solve(a),owned=solve(G.commit(a,buildAll(s))),jump={jump:'steady',gear:packItems(s).map(x=>x.id)};
 const b=advanceSaga(G,E,bare,jump),c=advanceSaga(G,E,owned,jump);assert.equal(b.error,'');assert.equal(c.error,'');
 const x=G.current(b.archive),y=G.current(c.archive);assert.equal(y.seed,x.seed);assert.equal(y.gold-x.gold,18);assert.equal(y.science-x.science,12);
 const geo=G.geometryOf(y),tile=G.originTile(y),before=new Set(x.explored);let rad=0;while(geo.around(tile,rad+1).every(k=>before.has(k)))rad++;
 const want=[...new Set([...x.explored,...geo.around(tile,rad+1)])].sort((a,b)=>a-b);
 assert.deepEqual(y.explored,want);assert.equal(y.sanctuaryArrival.effects.revealed,want.length-x.explored.length);
 assert.deepEqual(packItems(y),packItems(x));assert.deepEqual(stashItems(y),stashItems(x));assert.equal(chronoGems(x)-chronoGems(y),7);
 const copy=G.clone(y),snapshot=JSON.stringify(copy);assert.equal(applySanctuaryLanding(G,copy),false);assert.equal(JSON.stringify(copy),snapshot);
 const restored=readSave(saveText(c.archive)),past=openSagaChapter(G,restored,'stranded'),reopened=advanceSaga(G,E,past.archive,jump);assert.equal(reopened.error,'');
 assert.deepEqual(G.current(reopened.archive).sanctuaryArrival,y.sanctuaryArrival);assert.equal(G.current(reopened.archive).gold,y.gold);
});
test('emergency crossing and restarted parallel journey retain facilities, physical items and spent charges',()=>{
 let a=beginSaga(G,make(),{parallel:true,duration:'short'}).archive,s=G.clone(G.current(a));
 s.backpack={version:1,items:packItems(s),stash:[],claimed:[],gems:8};s=G.clone(buildAll(s));hero(s).hp=30;
 const salve=packItems(s).find(x=>x.type==='salve');s=G.clone(go(s,{type:'gear-use',key:salve.id}));s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · lost';a=G.commit(a,G.freeze(s));
 const next=advanceSaga(G,E,a,{evacuate:true,gear:[salve.id]});assert.equal(next.error,'');const n=G.current(next.archive);assert.equal(packItems(n)[0].charges,1);assert.deepEqual(sanctuaryOf(n).facilities,sanctuaryOf(s).facilities);assert.equal(n.sanctuaryArrival.effects.gold,18);assert.equal(n.sanctuaryArrival.effects.science,12);
 const rerun=restartParallelSaga(G,next.archive,make(),{duration:'short'});assert.equal(rerun.error,'');const r=G.current(rerun.archive);
 assert.deepEqual(sanctuaryOf(r),sanctuaryOf(n));assert.deepEqual(packItems(r),packItems(n));assert.deepEqual(stashItems(r),stashItems(n));assert.deepEqual(r.sanctuaryArrival.facilities,n.sanctuaryArrival.facilities);assert.equal(chronoGems(r),chronoGems(n));
});
test('earned gate, cache and gemcraft trophies follow actual receipts, never previews or purchase alone',()=>{
 let s=G.clone(G.current(make())),map=G.campaignMap(s);s=G.clone(go(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id},map));
 // A real gate action, not just opening its dialog.
 const tile=s.gateSites[0];Object.assign(hero(s),{tile,mp:3});s.attunedGates=[tile];s.gatewayLinks={[tile]:'eloi'};s.explored=G.geometryOf(s).around(tile,3);s.traveler.charge=6;
 assert(!sanctuaryOf(s).trophies.length);
 s=G.clone(go(s,{type:'expedition',tile,choice:0},map));assert(sanctuaryOf(s).trophies.includes('gate'));
 // A deep cache is only earned once the actual resolution succeeds.
 let q;for(const site of map.filter(t=>t.site).map(t=>t.i)){q={key:'ruin:'+site,kind:'archive',tile:site,turn:s.turn};s.fieldFinds=[q];s.sites=[site];hero(s).tile=site;hero(s).mp=3;if(G.ruinAdventure(s,q)?.canSearch)break}
 assert(G.ruinAdventure(s,q)?.canSearch);assert(!sanctuaryOf(s).trophies.includes('cache'));s=go(s,{type:'ruin-search',key:q.key},map);assert(!sanctuaryOf(s).trophies.includes('cache'));
 s=go(s,{type:'turn'},map);s=G.clone(go(s,{type:'opening-find',key:q.key,choice:0},map));assert(sanctuaryOf(s).trophies.includes('cache'));
 s.backpack={version:1,items:packItems(s),stash:[],claimed:[],gems:2};const item=packItems(s).find(x=>x.type==='salve');assert(!sanctuaryOf(s).trophies.includes('craft'));
 s=go(s,{type:'gear-socket',key:item.id,socket:'charged'},map);assert(sanctuaryOf(s).trophies.includes('craft'));
 const plan=packTravelPlan(s,[]),fresh=G.clone(G.newLanding(99));installTravelPack(fresh,plan.items,plan.stash,plan.gems,plan.layout,plan.autoSellDuplicates,plan.sanctuary);
 assert.deepEqual(sanctuaryOf(fresh).trophies,['gate','cache','craft']);assert.equal(packItems(fresh).length,0);assert.match(sanctuaryHtml(fresh),/Trophies · 3\/3/);assert.match(sanctuaryHtml(fresh),/sanctuary-facilities-v114.webp/);
 assert.match(sanctuaryHtml(fresh),/<details class="sanctuary-stash sanctuary-collection" open><summary>Gear collection/);
});

test('sanctuary purchases remain available at a completed world’s gate, without reopening the civilization',()=>{
 const s=funded(),closed=G.freeze({...s,victory:'Gateway victory'}),bought=go(closed,{type:'sanctuary-build',key:'supply'});
 assert.equal(bought.victory,closed.victory);assert.equal(bought.turn,closed.turn);assert.equal(chronoGems(bought),6);
 assert.equal(bought.gold,closed.gold);assert.equal(bought.science,closed.science);assert.deepEqual(bought.units,closed.units);assert.deepEqual(bought.cities,closed.cities);
 assert.match(step(bought,{type:'turn'}).error,/era has ended/);
 assert.match(sanctuaryHtml(bought),/data-key="archive"/);
});
test('a completed alternate ruin route earns its cache trophy, but a started or merely ready one does not',()=>{
 const s=funded(),q={key:'ruin:7',kind:'archive',tile:7,turn:1,encounter:{route:'archive-v1',started:1,ready:3}};
 const started={...s,turn:3,fieldFinds:[q]};
 assert(!sanctuaryOf(started).trophies.includes('cache'));
 assert(sanctuaryOf({...started,fieldFinds:[{...q,choice:0,resolved:3}]}).trophies.includes('cache'));
});

import {restoreOffer,restorationOffers,gearStats,packLayout} from './atlas-pack.js';
test('Supply house service restores one existing charge for precisely one earned gem, never refills on a jump',()=>{
 let s=funded(),salve=packItems(s).find(x=>x.type==='salve');hero(s).hp=30;
 s=go(s,{type:'gear-use',key:salve.id});assert.equal(packItems(s).find(x=>x.id===salve.id).charges,1);
 assert.match(step(s,{type:'sanctuary-restore',key:salve.id}).error,/Requires the Supply house/);
 s=go(s,{type:'sanctuary-build',key:'supply'});const before=JSON.stringify(s),gems=chronoGems(s),old=packItems(s).find(x=>x.id===salve.id);
 const offer=restoreOffer(s,salve.id);assert(offer.ready);assert.equal(offer.before,1);assert.equal(offer.after,2);assert.equal(offer.cost,1);assert.equal(offer.stored,false);
 const n=go(s,{type:'sanctuary-restore',key:salve.id});assert.equal(chronoGems(n),gems-1);assert.deepEqual(packItems(n).find(x=>x.id===salve.id),{...old,charges:2});
 assert.deepEqual(packLayout(n),packLayout(s));assert.deepEqual(n.units,s.units);assert.deepEqual(n.cities,s.cities);assert.equal(n.turn,s.turn);assert.equal(n.gold,s.gold);assert.equal(JSON.stringify(s),before);
 assert.match(step(n,{type:'sanctuary-restore',key:salve.id}).error,/fully charged/);
 const saved=G.current(readSave(saveText(G.commit(make(),n))));assert.deepEqual(saved.backpack,n.backpack);
 const plan=packTravelPlan(n,[salve.id]),fresh=G.clone(G.newLanding(1234));installTravelPack(fresh,plan.items,plan.stash,plan.gems,plan.layout,plan.autoSellDuplicates,plan.sanctuary,plan.craftSerials);
 assert.equal(packItems(fresh)[0].charges,2);assert.equal(chronoGems(fresh),gems-1);assert(!restoreOffer(fresh,salve.id).ready);
});
test('storage resupply respects actual socket maximum, keeps physical receipt and never revives spent gear',()=>{
 let s=funded(),salve=packItems(s).find(x=>x.type==='salve');
 s=G.clone(go(s,{type:'sanctuary-build',key:'supply'}));s=G.clone(go(s,{type:'gear-socket',key:salve.id,socket:'charged'}));hero(s).hp=5;
 s=G.clone(go(s,{type:'gear-use',key:salve.id}));s=go(s,{type:'gear-discard',key:salve.id});
 const existing=stashItems(s).find(x=>x.id===salve.id),quote=restoreOffer(s,salve.id);assert(quote.stored);assert.equal(quote.max,3);
 const restored=go(s,{type:'sanctuary-restore',key:salve.id});assert.deepEqual(stashItems(restored).find(x=>x.id===salve.id),{...existing,charges:3});assert.deepEqual(packItems(restored),packItems(s));assert.equal(chronoGems(restored),chronoGems(s)-1);
 const broke=G.clone(s);broke.backpack.gems=0;assert.match(step(broke,{type:'sanctuary-restore',key:salve.id}).error,/Not enough/);assert(step(s,{type:'sanctuary-restore',key:'forged-gear'}).error);
 const dead=G.clone(s);dead.units=dead.units.filter(u=>u.type!=='traveler');assert.match(step(dead,{type:'sanctuary-restore',key:salve.id}).error,/Atlas must be present/);
 const closed=G.freeze({...s,victory:'Gateway victory'}),r=go(closed,{type:'sanctuary-restore',key:salve.id});assert.equal(r.victory,closed.victory);assert.equal(r.turn,closed.turn);
});
test('workshop previews exact charges, only shows partial gear, and hides service in previously handed-off worlds',()=>{
 let s=funded();hero(s).hp=15;const salve=packItems(s).find(x=>x.type==='salve');s=go(s,{type:'gear-use',key:salve.id});assert.equal(restorationOffers(s).length,1);
 assert.match(sanctuaryHtml(s),/Requires the Supply house/);s=go(s,{type:'sanctuary-build',key:'supply'});
 const h=sanctuaryHtml(s);assert.match(h,/Restore a charge/);assert.match(h,/Packed · 1 → 2 \/ 2 charges/);assert.match(h,/data-do="sanctuary-restore"/);assert.match(h,/Restore · ◆ 1/);
 assert.doesNotMatch(sanctuaryHtml(s,{craftAllowed:false}),/data-do="sanctuary-restore"/);
 const n=go(s,{type:'sanctuary-restore',key:salve.id});assert.equal(restorationOffers(n).length,0);assert.doesNotMatch(sanctuaryHtml(n),/data-do="sanctuary-restore"/);
 const js=readFileSync(new URL('game.js',import.meta.url),'utf8');assert.match(js,/case 'sanctuary-restore':if\(!sanctuaryWorkshopAllowed\(\)\)/);
});

test('consuming the final charge loses that item; restoration cannot recreate it',()=>{
 let s=G.clone(go(funded(),{type:'sanctuary-build',key:'supply'}));hero(s).hp=5;
 const salve=packItems(s).find(x=>x.type==='salve'),gems=chronoGems(s);
 s=go(s,{type:'gear-use',key:salve.id});s=go(s,{type:'gear-use',key:salve.id});
 assert(!packItems(s).some(x=>x.id===salve.id));assert.equal(restoreOffer(s,salve.id),null);
 const refused=step(s,{type:'sanctuary-restore',key:salve.id});assert.match(refused.error,/no longer in your collection/);assert.equal(chronoGems(refused.state),gems);
});


test('real purchased facilities restore the sanctuary painting in any construction order and on reload',()=>{for(const order of [['observatory','archive','supply'],['archive','supply','observatory'],['supply','observatory','archive']]){let s=funded();assert.equal(sanctuaryScene(sanctuaryOf(s)).level,0);assert.match(sanctuaryHtml(s),/atlas-sanctuary-v107/);for(let i=0;i<order.length;i++){s=go(s,{type:'sanctuary-build',key:order[i]});const scene=sanctuaryScene(sanctuaryOf(s));assert.equal(scene.level,i+1);assert(existsSync(new URL('art/'+scene.art,import.meta.url)));assert.match(sanctuaryHtml(s),new RegExp('data-sanctuary-level="'+(i+1)+'"'));assert.match(sanctuaryHtml(s),new RegExp('atlas-sanctuary-stage'+(i+1)+'-v142'));const loaded=G.current(readSave(saveText(G.commit(make(),s))));assert.deepEqual(sanctuaryScene(sanctuaryOf(loaded)),scene)}}});
