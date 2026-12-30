import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {packItems,packLayout,gearFootprint,packMoveOptions,fitPack,validPackLayout} from './atlas-pack.js';import {packDragPreview,backpackHtml,packTravelGridHtml} from './atlas-pack-view.js';import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),a=G.newArchive(824201,true,{id:'gateway',victory:'sandbox'}),base=G.current(a),step=(s,action)=>G.transition(E,G.freeze(s),G.campaignMap(s),action),go=(s,action)=>{const r=step(s,action);assert.equal(r.error,'');return r.state};
const settled=go(base,{type:'settle',unit:base.units.find(u=>u.type==='settler').id}),item=(id,type,charges=1)=>({id,type,charges,source:'Recovered'}),p=(x,y,rot=0)=>({x,y,rot});
const fixture=(items,layout)=>{const s=G.clone(settled);s.backpack={version:1,items,layout,stash:[item('stored','lens')],claimed:['find'],gems:3};assert(validPackLayout(packItems(s),layout));return s};
test('grabbed domino cell offset maps to the actual legal reducer order and preserves everything else',()=>{
 const s=fixture([item('forge','forge',2),item('salve','salve',2)],{forge:p(0,0),salve:p(2,0)});
 const q=packDragPreview(s,'forge',p(1,0),p(2,1));assert.deepEqual(q,{x:1,y:1,rot:0,cells:[{x:1,y:1},{x:2,y:1}],legal:true,unchanged:false});
 const moved=go(s,{type:'gear-move',key:'forge',x:q.x,y:q.y});assert.deepEqual(packLayout(moved),{forge:p(1,1),salve:p(2,0)});
 assert.deepEqual({...moved.backpack,layout:s.backpack.layout},s.backpack);const loaded=G.current(readSave(saveText(G.commit(a,moved))));assert.deepEqual(loaded.backpack,moved.backpack);
});
test('all rotations and grabbed cells preview exactly the reducer legal anchors without mutation',()=>{
 for(let rot=0;rot<4;rot++){
  const gear=item('charm','ward'),shape=gearFootprint(gear,rot),s=fixture([gear,item('salve','salve')],{charm:p(0,0,rot),salve:p(2,0)}),old=JSON.stringify(s),options=packMoveOptions(s,'charm');
  for(const [gx,gy] of shape.cells)for(let y=0;y<2;y++)for(let x=0;x<3;x++){
   const q=packDragPreview(s,'charm',p(gx,gy),p(x,y));assert.equal(q.legal,options.some(v=>v.x===q.x&&v.y===q.y));assert.equal(q.cells.length,3);
   if(q.legal){const next=go(s,{type:'gear-move',key:'charm',x:q.x,y:q.y});assert.deepEqual(packLayout(next).charm,p(q.x,q.y,rot))}
   else assert(step(s,{type:'gear-move',key:'charm',x:q.x,y:q.y}).error);
  }
  assert.equal(JSON.stringify(s),old);
 }
});
test('full backpack cannot drop over another item or off board; no implicit displacement or charge spend',()=>{
 const items=[item('charm','ward'),item('forge','forge'),item('salve','salve')],layout=fitPack(items),s=fixture(items,layout),old=JSON.stringify(s),pos=layout.charm,grab=gearFootprint(items[0],pos.rot).cells[0].map((v,i)=>v+[pos.x,pos.y][i]);
 const q=packDragPreview(s,'charm',p(...grab),p(2,0));assert(!q.legal);assert(step(s,{type:'gear-move',key:'charm',x:q.x,y:q.y}).error);assert.equal(JSON.stringify(s),old);
 assert(!packDragPreview(s,'charm',p(...grab),p(-1,0)).legal);assert.equal(packDragPreview(s,'missing',p(0,0),p(1,1)),null);
});
test('drag is optional only for interactive normal board; accessible Move placement and Rotate/Auto-pack retained',()=>{
 const s=fixture([item('forge','forge'),item('salve','salve')],{forge:p(0,0),salve:p(2,0)});
 const q=backpackHtml(G,s,{selected:'forge'});assert.match(q,/data-drag-key="forge"/);assert.match(q,/data-do="pack-move-mode"/);assert.match(q,/data-do="pack-rotate"/);assert.match(q,/data-do="pack-auto"/);assert.match(q,/aria-label="Select Artificer/);
 const placing=backpackHtml(G,s,{selected:'forge',moving:true});assert.doesNotMatch(placing,/data-drag-key/);assert.match(placing,/data-do="pack-place"/);
 assert.doesNotMatch(packTravelGridHtml(s),/data-drag-key/);assert.doesNotMatch(backpackHtml(G,{...s,victory:'won'}),/data-drag-key/);
});
