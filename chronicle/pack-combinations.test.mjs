import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {packItems,packLayout,packCombos,packComboHints,gearOffer,validPackLayout,stashItems} from './atlas-pack.js';import {backpackHtml} from './atlas-pack-view.js';import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const make=()=>G.newArchive(824201,true,{id:'gateway',victory:'sandbox'}),hero=s=>s.units.find(u=>u.type==='traveler');
const step=(s,a,map=G.campaignMap(s))=>G.transition(E,G.freeze(s),map,a),go=(s,a,map)=>{const r=step(s,a,map);assert.equal(r.error,'');return r.state};
const item=(type,charges=1,id=type)=>({id,type,charges,source:'Test recovered gear'}),pos=(x,y,rot=0)=>({x,y,rot});
function fixture(items,layout){
 const a=make(),land=G.current(a),s=G.clone(go(land,{type:'settle',unit:land.units.find(u=>u.type==='settler').id}));hero(s).mp=3;
 s.backpack={version:1,items,stash:[],claimed:[],gems:3,layout};assert(validPackLayout(packItems(s),layout));return s
}
const use=(s,key)=>go(s,{type:'gear-use',key}),combo=(s,key)=>gearOffer(G,s,packItems(s).find(x=>x.id===key)).combo;
test('edge adjacency only, rotation and moving change link immediately; store removes link, no stored buff',()=>{
 const s=fixture([item('seedvault'),item('forge',2)],{seedvault:pos(2,0),forge:pos(0,0)});assert.equal(packCombos(s).length,1);assert.equal(combo(s,'seedvault').production,8);
 const html=backpackHtml(G,s,{selected:'seedvault'});assert.match(html,/Garden workshop · linked/);assert.match(html,/Edge touches Artificer’s tools · \+8 capital production/);
 const rotated=go(s,{type:'gear-rotate',key:'forge'});assert.equal(packLayout(rotated).forge.rot,1);assert.equal(packCombos(rotated).length,0,'row wrap and non-edge are not adjacency');
 assert.match(backpackHtml(G,rotated,{selected:'seedvault'}),/Place an edge beside Artificer’s tools/);
 const moved=go(rotated,{type:'gear-move',key:'seedvault',x:1,y:1});assert.equal(packCombos(moved).length,1);assert(packComboHints(moved,'forge')[0].adjacent);
 const stored=go(moved,{type:'gear-discard',key:'forge'});assert.equal(packCombos(stored).length,0);assert(stashItems(stored).some(x=>x.id==='forge'));assert.deepEqual(Object.keys(stored.backpack).sort(),Object.keys(moved.backpack).sort());
});
test('Garden workshop actually adds 8 production once, never stacks duplicate supports or spends them',()=>{
 const s=fixture([item('seedvault'),item('forge',2,'forge-a'),item('forge',1,'forge-b')],{seedvault:pos(1,1),'forge-a':pos(0,0),'forge-b':pos(2,0,1)});
 assert.equal(packCombos(s).length,1);const n=use(s,'seedvault');assert.equal(n.cities[0].food,s.cities[0].food+24);assert.equal(n.cities[0].production,s.cities[0].production+8);assert.equal(hero(n).mp,2);assert(!packItems(n).some(x=>x.id==='seedvault'));assert.deepEqual(packItems(n).map(x=>x.charges),[2,1]);assert.match(n.log[0].text,/Garden workshop/);
 const raw=fixture([item('seedvault'),item('forge')],{seedvault:pos(2,0),forge:pos(0,0,1)});const plain=use(raw,'seedvault');assert.equal(plain.cities[0].production,raw.cities[0].production);assert.equal(plain.cities[0].food,raw.cities[0].food+24);
});
test('Field clinic treats nearby soldiers and Atlas only by bounded quoted amount',()=>{
 const s=fixture([item('surgeon'),item('salve',2)],{surgeon:pos(0,0),salve:pos(1,0)}),h=hero(s);h.hp=92;
 s.units.push({id:901,type:'warrior',tile:h.tile,hp:25,mp:2,home:s.cities[0].id});
 const q=combo(s,'surgeon');assert.equal(q.hp,8);const n=use(s,'surgeon');assert.equal(hero(n).hp,100);assert.equal(n.units.find(x=>x.id===901).hp,55);assert.equal(hero(n).mp,2);assert.equal(packItems(n)[0].charges,2);
 const lonely=fixture([item('surgeon'),item('salve')],{surgeon:pos(0,0),salve:pos(1,0)});hero(lonely).hp=40;assert.equal(gearOffer(G,lonely,packItems(lonely)[0]).ready,false);assert(step(lonely,{type:'gear-use',key:'surgeon'}).error);
});
test('Aether survey restores one missing charge only on a real survey; support remains charged',()=>{
 const s=fixture([item('lens',2),item('condenser')],{lens:pos(0,0),condenser:pos(1,0)}),h=hero(s);s.explored=[h.tile];s.traveler.charge=s.traveler.max-2;
 const q=combo(s,'lens');assert.equal(q.charge,1);const n=use(s,'lens');assert(n.explored.length>s.explored.length);assert.equal(n.traveler.charge,s.traveler.charge+1);assert.equal(hero(n).mp,2);assert.equal(packItems(n).find(x=>x.id==='condenser').charges,1);
 const full=G.clone(s);full.traveler.charge=full.traveler.max;assert.equal(combo(full,'lens').charge,0);assert.equal(use(full,'lens').traveler.charge,full.traveler.max);
 assert.match(step(n,{type:'gear-use',key:'lens'}).error,/No unexplored/);
});
test('Travelling scholar retains the one move, cannot activate without movement, spends only folio',()=>{
 const s=fixture([item('folio'),item('compass',2)],{folio:pos(0,0),compass:pos(0,1)});assert.equal(combo(s,'folio').refund,1);
 const n=use(s,'folio');assert.equal(n.science,s.science+30);assert.equal(hero(n).mp,3);assert.equal(packItems(n)[0].id,'compass');assert.equal(packItems(n)[0].charges,2);
 const no=G.clone(s);hero(no).mp=0;assert.match(step(no,{type:'gear-use',key:'folio'}).error,/movement/);
});
test('saved layouts retain exact link, legacy layout repairs are read-only, no persisted combo multiplier',()=>{
 const s=fixture([item('seedvault'),item('forge')],{seedvault:pos(2,0),forge:pos(0,0)}),a=G.commit(make(),G.freeze(s)),loaded=G.current(readSave(saveText(a)));
 assert.deepEqual(packLayout(loaded),packLayout(s));assert.deepEqual(packCombos(loaded),packCombos(s));assert.equal(combo(loaded,'seedvault').production,8);
 const old=G.clone(s);delete old.backpack.layout;const before=JSON.stringify(old);assert.deepEqual(packCombos(old),packCombos(old));assert.equal(JSON.stringify(old),before);assert(validPackLayout(packItems(old),packLayout(old)));
 const starter=G.current(make());assert.deepEqual(packCombos(starter),[]);
});
