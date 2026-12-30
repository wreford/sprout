import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {GEAR,PACK_CAPACITY,PACK_WIDTH,PACK_HEIGHT,gearFootprint,fitPack,validPackLayout,packLayout,packGridCells,packMoveOptions,gearStats,chronoGems,socketOptions,packItems,packLoot,stashItems,packTravelPlan,slotsUsed} from './atlas-pack.js';
import {backpackHtml,packTravelHtml,packTravelGridHtml,packGridHtml,pulseTargetHtml,socketMenuHtml,sanctuaryHtml} from './atlas-pack-view.js';
import {beginSaga,advanceSaga,sagaProgress,openSagaChapter,restartParallelSaga} from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const make=()=>G.newArchive(824201,true,{id:'gateway',victory:'sandbox'});
const hero=s=>s.units.find(u=>u.type==='traveler');
const step=(s,order,map=G.campaignMap(s))=>G.transition(E,G.freeze(s),map,order);
const go=(s,order,map)=>{const r=step(s,order,map);assert.equal(r.error,'');return r.state};
function settled(){const a=make(),s=G.current(a);return G.clone(go(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id}))}
test('landing has six real weighted spaces with two starter items but no migration mutation',()=>{
 const s=G.current(make()),snapshot=JSON.stringify(s);assert.equal(PACK_CAPACITY,6);assert.equal(slotsUsed(packItems(s)),3);
 assert.deepEqual(packItems(s).map(x=>[x.type,x.charges]),[['pulse',2],['salve',2]]);
 assert.equal(JSON.stringify(s),snapshot);assert.match(backpackHtml(G,s),/3\/6/);
 assert.match(packTravelHtml(s),/name="gear".+checked/);
});
test('actual expedition earns gear; capacity and claim receipt prevent duplicates',()=>{
 let s=settled(),map=G.campaignMap(s),tile=s.gateSites[0];
 Object.assign(hero(s),{tile,mp:3,hp:100});s.attunedGates=[tile];s.gatewayLinks={[tile]:'eloi'};s.explored=G.geometryOf(s).around(tile,3);s.traveler.charge=6;
 s=go(s,{type:'expedition',tile,choice:0},map);
 const first=packLoot(s)[0];assert(first);assert.match(first.id,/world:eloi/);
 // Existing completed field finds give real optional loot. Ensure one
 // resolution has no new ownership until player claims it.
 const withFind=G.clone(s);withFind.fieldFinds.push({key:'ruin:123',kind:'workshop',tile:123,turn:1,resolved:2,choice:0});
 let n=go(withFind,{type:'gear-take',key:first.id},map);assert(packItems(n).some(x=>x.id===first.id));assert(!packLoot(n).some(x=>x.id===first.id));assert(step(n,{type:'gear-take',key:first.id},map).error);
 const forge=packLoot(n).find(x=>x.type==='forge');
 const trial=step(n,{type:'gear-take',key:forge.id},map);
 if(slotsUsed(packItems(n))+gearStats(forge).size>6)assert.match(trial.error,/full/);
 else{assert.equal(trial.error,'');n=trial.state;assert(slotsUsed(packItems(n))<=6)}
 // Stored item never becomes loot again, and survives the next jump.
 const moved=go(n,{type:'gear-discard',key:first.id},map);assert(stashItems(moved).some(x=>x.id===first.id));assert(!packItems(moved).some(x=>x.id===first.id));assert(!packLoot(moved).some(x=>x.id===first.id));
 assert.equal(packItems(n).some(x=>x.id===first.id),true);
});
test('healing and pulse effect consume charges only on valid use; no hidden restocks',()=>{
 let s=settled();hero(s).hp=55;hero(s).mp=3;const salve=packItems(s).find(x=>x.type==='salve'),pulse=packItems(s).find(x=>x.type==='pulse');
 const n=go(s,{type:'gear-use',key:salve.id});assert.equal(hero(n).hp,95);assert.equal(hero(n).mp,2);assert.equal(packItems(n).find(x=>x.id===salve.id).charges,1);
 const full=go(n,{type:'gear-use',key:salve.id});assert.equal(hero(full).hp,100);assert(!packItems(full).some(x=>x.id===salve.id));assert(step(full,{type:'gear-use',key:salve.id}).error);
 const a=G.clone(full);hero(a).mp=3;const r=a.rivals[0],target={id:a.nextId++,type:'warrior',tile:hero(a).tile,mp:2,hp:70};r.units.push(target);r.war=false;
 assert(step(a,{type:'gear-use',key:pulse.id,rival:0,target:target.id}).error);
 const b=G.clone(a);b.rivals[0].war=true;assert.match(pulseTargetHtml(G,b,pulse.id),/70 → 10 HP/);
 const out=step(b,{type:'gear-use',key:pulse.id,rival:0,target:target.id});assert.equal(out.error,'');assert.equal(out.battle.damage,60);assert.equal(out.state.rivals[0].units.find(x=>x.id===target.id).hp,10);assert.equal(hero(out.state).mp,0);assert.equal(packItems(out.state).find(x=>x.id===pulse.id).charges,1);assert.equal(hero(b).mp,3);assert.equal(packItems(b).find(x=>x.id===pulse.id).charges,2);
});
function solve(a){const s=G.clone(G.current(a)),tile=G.originTile(s);s.landing=false;s.cities=[{id:123,name:'One',tile,buildings:[]},{id:124,name:'Two',tile:tile+1,buildings:[]}];s.techs=G.TECHS.map(t=>t.id);s.expeditions=[{world:'eloi',choice:0,artifact:'Eloi find',turn:20},{world:'roc',choice:0,artifact:'Roc find',turn:24}];s.turn=27;return G.commit(a,G.freeze(s),true)}
test('selected backpack, sanctuary and depleted gear cross authored/procedural route exactly; save, rewind and reopen do not refill',()=>{
 let a=beginSaga(G,make(),{parallel:true,duration:'short'}).archive;
 let s=settled();hero(s).hp=50;s=go(s,{type:'gear-use',key:packItems(s).find(x=>x.type==='salve').id});a=G.commit(a,G.freeze({...s,sagaChapter:'stranded',campaign:{...s.campaign,freeplay:true},sagaDiscoveryGoal:1}));
 a=solve(a);assert(sagaProgress(G,a).complete);
 s=G.current(a);const salve=packItems(s).find(x=>x.type==='salve'),pulse=packItems(s).find(x=>x.type==='pulse'),loot=packLoot(s)[0],selected=[salve.id,loot.id];
 const asked=packTravelPlan(s,selected);assert.equal(asked.error,'');assert.equal(asked.items.length,2);
 assert(packTravelPlan(s,['nonexistent']).error);
 const out=advanceSaga(G,E,a,{gear:selected,jump:'steady'});assert.equal(out.error,'');const n=G.current(out.archive);
 assert.deepEqual(packItems(n),asked.items);assert.equal(packItems(n).find(x=>x.type==='salve').charges,1);
 assert(stashItems(n).some(x=>x.id===pulse.id));assert.equal(packItems(n).some(x=>x.id===pulse.id),false);assert.deepEqual(stashItems(n),asked.stash);
 const saved=readSave(saveText(out.archive,10000));assert.deepEqual(G.current(saved).backpack,n.backpack);
 const prev=openSagaChapter(G,saved,'stranded');const repeat=advanceSaga(G,E,prev.archive,{gear:[pulse.id]});assert.equal(repeat.error,'');assert.deepEqual(G.current(repeat.archive).backpack,n.backpack);
 const fork=G.fork(a,0,0);assert.notDeepEqual(G.current(fork).backpack,n.backpack);
});
test('an emergency jump and explicit new run preserve packed gear and sanctuary, not a fresh starter pack',()=>{
 let a=beginSaga(G,make(),{parallel:true,duration:'short'}).archive,s=G.clone(G.current(a));
 hero(s).hp=30;const salve=packItems(s).find(x=>x.type==='salve');
 s=G.clone(go(s,{type:'gear-use',key:salve.id}));s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · lost';
 a=G.commit(a,G.freeze(s));const out=advanceSaga(G,E,a,{evacuate:true,gear:[salve.id]});assert.equal(out.error,'');
 const n=G.current(out.archive);assert.equal(packItems(n).find(x=>x.id===salve.id).charges,1);assert.equal(packItems(n).length,1);assert.equal(stashItems(n).length,1);
 const fresh=make(),re=restartParallelSaga(G,out.archive,fresh,{duration:'short'});assert.equal(re.error,'');assert.deepEqual(packItems(G.current(re.archive)),packItems(n));assert.deepEqual(stashItems(G.current(re.archive)),stashItems(n));
});
test('a new run from an archived chapter uses the latest physical pack, not historical charges',()=>{
 let a=solve(beginSaga(G,make(),{parallel:true,duration:'short'}).archive);
 const s=G.current(a),salve=packItems(s).find(x=>x.type==='salve');
 const first=advanceSaga(G,E,a,{gear:[salve.id]});assert.equal(first.error,'');
 let now=G.clone(G.current(first.archive));hero(now).hp=35;now=go(now,{type:'gear-use',key:salve.id});
 const current=G.commit(first.archive,now),old=openSagaChapter(G,current,'stranded');
 assert.equal(old.error,'');assert.equal(packItems(G.current(old.archive)).find(x=>x.type==='salve').charges,2);
 const restarted=restartParallelSaga(G,old.archive,make(),{duration:'short'});assert.equal(restarted.error,'');
 assert.equal(packItems(G.current(restarted.archive)).find(x=>x.type==='salve').charges,1);
 assert.deepEqual(stashItems(G.current(restarted.archive)),stashItems(now));
});
test('gate rejects overfilled or forged choices; sanctuary gear can be selected instead',()=>{
 let s=settled();s.expeditions=G.DIMENSIONS.slice(0,6).map(d=>({world:d.id,choice:0,artifact:d.choices[0].artifact,turn:20}));
 const all=[...packItems(s),...packLoot(s)].map(x=>x.id);assert(packTravelPlan(s,all).error);
 const pulse=packItems(s).find(x=>x.type==='pulse');s=go(s,{type:'gear-discard',key:pulse.id});
 assert(stashItems(s).some(x=>x.id===pulse.id));const plan=packTravelPlan(s,[pulse.id]);assert.equal(plan.error,'');assert.equal(plan.items[0].id,pulse.id);assert(!plan.stash.some(x=>x.id===pulse.id));
});
test('seeded loot rolls have real variation and no reload/preview reroll; old stored gear remains plain',()=>{
 const old=settled(),starter=packItems(old);
 const rolls=new Set();
 for(let seed=1;seed<=128;seed++){
  const s=G.clone(old);s.seed=seed;s.fieldFinds=[{key:'ruin:123',kind:'caravan',tile:123,turn:1,resolved:2,choice:0}];
  const [x]=packLoot(s);assert.deepEqual(packLoot(G.clone(s)),[x]);assert.deepEqual(packLoot(s),[x]);rolls.add([x.rarity,x.affix,x.gemAward].join(':'));
 }
 assert(rolls.size>=5,'expected rarity, affix and gem variety');
 const legacy=G.clone(old);legacy.backpack={version:1,items:starter,stash:[],claimed:[]};assert.deepEqual(packItems(legacy),starter);assert.equal(chronoGems(legacy),0);
});
test('gem reward comes from actual gate, collected once on claim or crossing; spent gem enhances exactly once',()=>{
 let s=settled(),map=G.campaignMap(s),tile=s.gateSites[0];
 Object.assign(hero(s),{tile,mp:3,hp:100});s.attunedGates=[tile];s.gatewayLinks={[tile]:'eloi'};s.explored=G.geometryOf(s).around(tile,3);s.traveler.charge=6;
 const before=go(s,{type:'expedition',tile,choice:0},map),loot=packLoot(before)[0];assert(loot.gemAward);assert.equal(chronoGems(before),0);
 assert.match(backpackHtml(G,before),/Chrono gem/);
 const plan=packTravelPlan(before,[]);assert.equal(plan.gems,1);assert.equal(plan.stash.length,3);
 let n=go(before,{type:'gear-take',key:loot.id},map);assert.equal(chronoGems(n),1);
 assert(step(n,{type:'gear-take',key:loot.id},map).error);assert.equal(packTravelPlan(n,[]).gems,1);
 const pulse=packItems(n).find(x=>x.type==='pulse');assert(socketOptions(n,pulse.id).find(x=>x.key==='charged'));assert.match(socketMenuHtml(n,pulse.id),/Charges 2\/2 → 3\/3/);
 const charged=go(n,{type:'gear-socket',key:pulse.id,socket:'charged'},map);assert.equal(chronoGems(charged),0);
 const upgraded=packItems(charged).find(x=>x.id===pulse.id);assert.equal(upgraded.charges,3);assert.equal(gearStats(upgraded).max,3);assert.equal(upgraded.socket,'charged');assert.equal(packItems(n).find(x=>x.id===pulse.id).charges,2);
 assert(step(charged,{type:'gear-socket',key:pulse.id,socket:'compact'},map).error);
 const canAfford=G.clone(charged);canAfford.backpack.gems=2;assert(step(canAfford,{type:'gear-socket',key:pulse.id,socket:'compact'},map).error);assert.equal(chronoGems(canAfford),2);
 assert(!socketOptions(canAfford,pulse.id).length);
});
test('compact socket changes actual pack space and enhanced pulse preview matches actual combat',()=>{
 const setup=settled(),initial=packItems(setup);setup.backpack={version:1,items:initial,stash:[],claimed:[],gems:2};
 const pulse=initial.find(x=>x.type==='pulse'),salve=initial.find(x=>x.type==='salve');
 assert(step(setup,{type:'gear-socket',key:salve.id,socket:'compact'}).error);
 let n=go(setup,{type:'gear-socket',key:pulse.id,socket:'compact'});assert.equal(slotsUsed(packItems(n)),2);assert.equal(gearStats(packItems(n).find(x=>x.id===pulse.id)).size,1);
 assert.equal(chronoGems(n),1);
 let fresh=G.clone(setup);fresh=G.clone(go(fresh,{type:'gear-socket',key:pulse.id,socket:'potent'}));
 const target={id:fresh.nextId++,type:'warrior',tile:hero(fresh).tile,mp:2,hp:90};fresh.rivals[0].units.push(target);fresh.rivals[0].war=true;hero(fresh).mp=3;
 assert.match(pulseTargetHtml(G,fresh,pulse.id),/90 → 15 HP/);
 const out=step(fresh,{type:'gear-use',key:pulse.id,rival:0,target:target.id});assert.equal(out.error,'');assert.equal(out.battle.damage,75);assert.equal(out.state.rivals[0].units.find(x=>x.id===target.id).hp,15);assert.equal(packItems(out.state).find(x=>x.id===pulse.id).charges,1);
});
test('gems, affixes and charges survive failure, save/reopen and restart; sanctuary does not mint twice',()=>{
 let a=beginSaga(G,make(),{parallel:true,duration:'short'}).archive,s=G.clone(G.current(a));
 s.expeditions=[{world:'eloi',choice:0,artifact:'Eloi find',turn:20}];
 const loot=packLoot(s)[0];s=G.clone(go(s,{type:'gear-take',key:loot.id}));
 const salve=packItems(s).find(x=>x.type==='salve');s=G.clone(go(s,{type:'gear-socket',key:salve.id,socket:'potent'}));
 s.expeditions.push({world:'roc',choice:0,artifact:'Roc find',turn:24});
 const expected=packTravelPlan(s,[salve.id]);s.units=s.units.filter(u=>u.type!=='traveler');s.victory='Defeat · lost';a=G.commit(a,G.freeze(s));
 const out=advanceSaga(G,E,a,{evacuate:true,gear:[salve.id]});assert.equal(out.error,'');
 const n=G.current(out.archive);assert.deepEqual(packItems(n),expected.items);assert.deepEqual(stashItems(n),expected.stash);assert.equal(chronoGems(n),expected.gems);
 const save=readSave(saveText(out.archive,10000));assert.deepEqual(G.current(save).backpack,n.backpack);
 const old=openSagaChapter(G,save,'stranded'),repeat=advanceSaga(G,E,old.archive,{evacuate:true,gear:[loot.id]});assert.equal(repeat.error,'');assert.deepEqual(G.current(repeat.archive).backpack,n.backpack);
 const re=restartParallelSaga(G,save,make(),{duration:'short'});assert.equal(re.error,'');assert.equal(chronoGems(G.current(re.archive)),expected.gems);assert.deepEqual(packItems(G.current(re.archive)),expected.items);
});

test('sanctuary is an illustrated read-only view of the actual stored collection, accessible from the pack',()=>{
 const s=settled(),item=packItems(s).find(x=>x.type==='salve'),n=go(s,{type:'gear-discard',key:item.id});
 const html=sanctuaryHtml(n);assert.match(html,/atlas-sanctuary-v107.webp/);assert.match(html,/Healing kit/);assert.match(html,/2 charges/);assert.match(html,/<b>1<\/b> stored/);assert.match(backpackHtml(G,n),/Sanctuary · 1/);
 assert(!html.includes('data-do="gear-take"'));assert.match(readFileSync(new URL('game.js',import.meta.url),'utf8'),/quick\('kit','Pack','atlas-pack'\)/);
});
const fixtureItem=(n,i)=>({id:'spatial-'+i,type:n===1?'salve':n===2?'pulse':'ward',source:'test',charges:1});
test('every original legal six-space combination fits the physical 3×2 pack with no lost gear',()=>{
 assert.equal(PACK_WIDTH,3);assert.equal(PACK_HEIGHT,2);
 const combos=[];
 const all=(prefix=[],left=6)=>{combos.push(prefix);for(let n=1;n<=3&&n<=left;n++)all([...prefix,n],left-n)};
 all();
 for(const sizes of combos){
  const items=sizes.map(fixtureItem),layout=fitPack(items);
  assert(layout,'no layout for '+sizes.join(','));
  assert(validPackLayout(items,layout));assert.equal(packGridCells(items,layout).filter(Boolean).length,slotsUsed(items));
  const state=settled();state.backpack={version:1,items,stash:[],claimed:[],gems:2};
  const before=JSON.stringify(state);assert.deepEqual(packItems(state),items);assert(validPackLayout(packItems(state),packLayout(state)));assert.equal(JSON.stringify(state),before);
 }
 assert(combos.length>50);
});
test('one-, two- and three-space gear have actual distinct shapes and legal rotations',()=>{
 const one=fixtureItem(1,0),domino=fixtureItem(2,1),ward=fixtureItem(3,2);
 assert.deepEqual(gearFootprint(one).cells,[[0,0]]);assert.equal(gearFootprint(one,1),null);
 assert.deepEqual(gearFootprint(domino,0).cells,[[0,0],[1,0]]);assert.deepEqual(gearFootprint(domino,1).cells,[[0,0],[0,1]]);
 assert.equal(gearFootprint(ward).rotations,4);
 assert.equal(new Set([0,1,2,3].map(r=>JSON.stringify(gearFootprint(ward,r).cells.slice().sort()))).size,4);
 const compact={...ward,affix:'compact'};assert.equal(gearFootprint(compact).cells.length,2);
});
test('movement and rotation are actual immutable actions; invalid overlaps/out-of-bounds do not modify state',()=>{
 let s=settled(),items=packItems(s),pulse=items.find(x=>x.type==='pulse'),salve=items.find(x=>x.type==='salve');
 const start=packLayout(s),before=JSON.stringify(s);assert(validPackLayout(items,start));
 const overlap=step(s,{type:'gear-move',key:pulse.id,x:1,y:0});assert(overlap.error);assert.equal(JSON.stringify(overlap.state),before);
 assert(step(s,{type:'gear-move',key:pulse.id,x:-1,y:0}).error);
 assert(step(s,{type:'gear-move',key:pulse.id,x:0,y:2}).error);
 assert(step(s,{type:'gear-move',key:'forged',x:0,y:0}).error);
 assert(step(s,{type:'gear-rotate',key:salve.id}).error);
 assert(packMoveOptions(s,pulse.id).some(p=>p.x===0&&p.y===1));
 let n=go(s,{type:'gear-move',key:pulse.id,x:0,y:1});assert.deepEqual(packLayout(n)[pulse.id],{x:0,y:1,rot:0});assert.deepEqual(packLayout(n)[salve.id],start[salve.id]);assert.deepEqual(packItems(n),items);
 n=go(n,{type:'gear-rotate',key:pulse.id});assert.equal(packLayout(n)[pulse.id].rot,1);assert(validPackLayout(items,packLayout(n)));assert.equal(packLayout(n)[pulse.id].y,0);assert.deepEqual(packItems(n),items);
 const a=go(n,{type:'gear-autopack'});assert.deepEqual(packLayout(a),fitPack(items));assert.deepEqual(packItems(a),items);assert.equal(JSON.stringify(s),before);
});
test('automatic fitting repairs fragmentation without discarding a single item; corrupted old coordinates do not erase gear',()=>{
 const items=[fixtureItem(2,0),fixtureItem(1,1),fixtureItem(3,2)],fragmented={[items[0].id]:{x:0,y:0,rot:0},[items[1].id]:{x:1,y:1,rot:0}};
 const packed=fitPack(items,fragmented);assert(validPackLayout(items,packed));assert.equal(packGridCells(items,packed).filter(Boolean).length,6);
 // Previous positions could not be preserved simultaneously; exact solver
 // placed all three rather than silently removing a charge or an item.
 assert.notDeepEqual([packed[items[0].id],packed[items[1].id]],[fragmented[items[0].id],fragmented[items[1].id]]);
 const s=settled();s.backpack={version:1,items,stash:[],claimed:[],gems:2,layout:{[items[0].id]:{x:900,y:0,rot:0},[items[1].id]:{x:0,y:0,rot:0}}};
 assert.deepEqual(packItems(s),items);assert(validPackLayout(items,packLayout(s)));
});
test('compact enhancement and old pack acquisition keep legal exact positions; save and gate carry layout',()=>{
 let s=settled(),base=packItems(s),pulse=base.find(x=>x.type==='pulse');s.backpack={version:1,items:base,stash:[],claimed:[],gems:1};
 s=go(s,{type:'gear-rotate',key:pulse.id});assert.equal(packLayout(s)[pulse.id].rot,1);
 s=go(s,{type:'gear-socket',key:pulse.id,socket:'compact'});assert.equal(gearStats(packItems(s).find(x=>x.id===pulse.id)).size,1);assert.equal(packLayout(s)[pulse.id].rot,0);assert(validPackLayout(packItems(s),packLayout(s)));
 let a=beginSaga(G,make(),{parallel:true,duration:'short'}).archive;a=G.commit(a,G.freeze({...s,sagaChapter:'stranded',campaign:{...s.campaign,freeplay:true},sagaDiscoveryGoal:1}));
 a=solve(a);const old=G.current(a),selected=packItems(old).map(x=>x.id),plan=packTravelPlan(old,selected);
 assert.equal(plan.error,'');assert.deepEqual(plan.layout,packLayout(old));
 const out=advanceSaga(G,E,a,{gear:selected,jump:'steady'});assert.equal(out.error,'');const n=G.current(out.archive);
 assert.deepEqual(packLayout(n),plan.layout);assert.deepEqual(packItems(n),plan.items);assert.equal(chronoGems(n),plan.gems);
 const save=readSave(saveText(out.archive,10000));assert.deepEqual(G.current(save).backpack,n.backpack);assert(validPackLayout(packItems(G.current(save)),packLayout(G.current(save))));
});
test('mobile inventory markup has six addressable touch cells, one item inspector, legal move anchors and noninteractive gate preview',()=>{
 const s=settled(),items=packItems(s),pulse=items.find(x=>x.type==='pulse'),layout=packLayout(s);
 const html=backpackHtml(G,s,{selected:pulse.id});
 assert.equal((html.match(/class="pack-grid-cell/g)||[]).length,6);assert.match(html,/3 columns and 2 rows/);
 assert.equal((html.match(/class="pack-inspector"/g)||[]).length,1);assert.match(html,/Emergency pulse/);assert.match(html,/data-do="pack-auto"/);assert.match(html,/data-do="pack-select"/);assert.match(html,/data-do="pack-rotate"/);
 const board=html.slice(html.indexOf('class="pack-board-controls"'),html.indexOf('class="pack-inspector"'));
 for(const action of ['pack-move-mode','pack-rotate','pack-auto']){assert(board.includes('data-do="'+action+'"'));assert.equal(html.split('data-do="'+action+'"').length,2)}
 assert.match(board,/Emergency pulse selected/);
 const moving=backpackHtml(G,s,{selected:pulse.id,moving:true});assert.match(moving,/Tap a highlighted square/);assert.match(moving,/data-do="pack-rotate"[^>]*disabled/);
 assert.equal((moving.match(/data-do="pack-place"/g)||[]).length,packMoveOptions(s,pulse.id).length);
 assert.doesNotMatch(moving,/data-do="pack-select"/);
 const gate=packTravelGridHtml(s,[pulse.id]);assert.match(gate,/2 of 6 spaces used/);assert.doesNotMatch(gate,/data-do="pack-/);
 assert.match(packTravelHtml(s),/id="pack-travel-layout"/);
 const ward=fixtureItem(3,0),wardGrid=packGridHtml([ward],{[ward.id]:{x:0,y:0,rot:2}});
 assert.match(wardGrid,/l-shape/);assert.match(wardGrid,/data-rot="2"/);
});

test('a real legendary Scholar’s folio has its own original art in pack, inspector and crossing; ordinary ink stays distinct',()=>{
 let s=settled(),map=G.campaignMap(s),tile=s.gateSites[0];Object.assign(hero(s),{tile,mp:3,hp:100});s.attunedGates=[tile];s.gatewayLinks={[tile]:'atlantis'};s.traveler.charge=6;
 s=go(s,{type:'expedition',tile,choice:0,loot:'pack'},map);const item=packItems(s).find(x=>x.type==='folio');assert(item);assert.equal(gearStats(item).rarity,'Legendary');
 const bag=backpackHtml(G,s,{selected:item.id});assert((bag.match(/legendary-folio-art/g)||[]).length>=2);assert.match(packTravelGridHtml(s,[item.id]),/legendary-folio-art/);
 const rare={...item,rarity:'Rare'};assert.doesNotMatch(packGridHtml([rare],{[rare.id]:{x:0,y:0,rot:0}}),/legendary-folio-art/);
 const css=readFileSync(new URL('atlas-journey.css',import.meta.url),'utf8');assert.match(css,/legendary-folio-art\{background-image:url\(art\/gear-legendary-folio-v163.webp\)/);const bytes=readFileSync(new URL('art/gear-legendary-folio-v163.webp',import.meta.url));assert.equal(bytes.toString('ascii',8,12),'WEBP');
});
