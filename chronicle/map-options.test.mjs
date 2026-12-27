import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';import {knownReachable} from './automation.js';import {mapStyle,TACTICAL_PALETTE,movementCostLabel,rosterUnits,rosterStatus} from './map-options.js';
test('map modes are visual-only and every actual terrain has a tactical color',()=>{
 assert.equal(mapStyle('tactical'),'tactical');assert.equal(mapStyle('invalid'),'landscape');assert.deepEqual(Object.keys(TACTICAL_PALETTE).sort(),Object.keys(G.TERRAIN).sort());
});
test('movement annotations are exact legal route costs from Sprout, not hex distance',async()=>{
 const e=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),s=G.newWorld(),m=G.makeMap(s.seed),u=s.units.find(x=>x.mp>0),destinations=knownReachable(e,s,m,u);
 assert(destinations.size>0);for(const [k,cost] of destinations){assert.equal(movementCostLabel(destinations,k),String(cost));assert(cost<=u.mp);const q=G.transition(e,s,m,{type:'move',unit:u.id,tile:k,knownOnly:true});assert.equal(q.error,'');assert.equal(q.state.units.find(x=>x.id===u.id).mp,u.mp-cost)}
 assert.equal(movementCostLabel(destinations,u.tile),'');assert.equal(movementCostLabel(new Set([1]),1),'');
});
test('roster filters order manual ready, automated, explicitly waiting, then spent',()=>{
 const u=[{id:3,mp:0,type:'scout'},{id:1,mp:2,type:'builder'},{id:2,mp:1,type:'warrior'},{id:4,mp:2,type:'settler'}],waiting=new Set([4]),auto=q=>['scout','builder'].includes(q.type);
 assert.deepEqual(rosterUnits(u,waiting,auto,'all').map(x=>[x.unit.id,x.status]),[[2,'ready'],[1,'auto'],[4,'waiting'],[3,'spent']]);
 assert.deepEqual(rosterUnits(u,waiting,auto,'ready').map(x=>x.unit.id),[2,1]);assert.deepEqual(rosterUnits(u,waiting,auto,'auto').map(x=>x.unit.id),[1,3]);assert.equal(rosterStatus(u[3],waiting,auto),'waiting');
});
