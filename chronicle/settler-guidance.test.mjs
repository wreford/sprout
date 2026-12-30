import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {createEngine} from './engine.js';
import {settlementRecommendation,unitOrder,DEFAULT_AUTO} from './automation.js';import {endTurn,travelSettlers} from './turn-flow.js';import {pendingOrders} from './turn-review.js';
import {saveText,readSave} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const step=(s,map,a)=>G.transition(E,G.freeze(s),map,a),go=(s,map,a)=>{const r=step(s,map,a);assert.equal(r.error,'');return r.state};
function fixture(){
 const l=G.newLanding(824201,{id:'gateway',victory:'sandbox',pace:'marathon'}),map=G.campaignMap(l),s=G.clone(go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}));
 const c=s.cities[0],u={id:901,type:'settler',tile:c.tile,mp:2,home:c.id};s.units.push(u);
 // Known legal sites at least 3 hexes away; route remains real and visible.
 s.explored=map.map(t=>t.i);return {s,map,u}
}
const settler=s=>s.units.find(u=>u.id===901);
test('selected settler suggests a real CPU-scored known legal site, exact route and nearby yields, no mutation',()=>{
 const {s,map,u}=fixture(),before=JSON.stringify(s),hint=settlementRecommendation(E,s,map,u,'balanced');
 assert(hint);assert.notEqual(hint.tile,u.tile);assert.equal(G.settlementReason(s,map,hint.tile),'');assert(s.explored.includes(hint.tile));assert(hint.route.length>0);assert.equal(hint.route.at(-1),hint.tile);assert(hint.cost>0);assert(hint.food>=0&&hint.production>=0);assert.equal(JSON.stringify(s),before);
 assert.deepEqual(settlementRecommendation(E,G.freeze(s),map,u),hint);
 const legal=G.clone(s);settler(legal).tile=hint.tile;assert.equal(settlementRecommendation(E,legal,map,settler(legal)),null);
});
test('explicit one-tap target travels across actual turns without Auto or auto-founding, arrival remains an action',()=>{
 const {s,map,u}=fixture(),hint=settlementRecommendation(E,s,map,u);
 const first=go(s,map,{type:'move',unit:u.id,tile:hint.tile,knownOnly:true,settlementRoute:true});
 assert.equal(settler(first).autoOrder,false);assert.equal(first.cities.length,s.cities.length);
 let n=first;for(let i=0;i<12&&settler(n).tile!==hint.tile;i++){if(settler(n).settlementTarget!==undefined)assert(!pendingOrders(n,undefined,new Set(),map).units.some(q=>q.id===u.id));const out=endTurn(E,n,map,null);assert.equal(out.error,'');n=out.state}
 assert.equal(settler(n).tile,hint.tile);assert.equal(settler(n).settlementTarget,undefined);assert(settler(n).settlementArrived);assert.equal(n.cities.length,s.cities.length);assert(pendingOrders(n,undefined,new Set(),map).units.some(q=>q.id===u.id));assert.equal(unitOrder(E,n,map,settler(n),'balanced',null,{...DEFAULT_AUTO,settlers:true}),null);
 const founded=go(n,map,{type:'settle',unit:u.id});assert.equal(founded.cities.length,s.cities.length+1);assert.equal(founded.cities.at(-1).tile,hint.tile);assert(!settler(founded));
});
test('unseen, rival, blocked, water and no legal known candidate are rejected quietly; no hidden tile recommendation',()=>{
 const {s,map,u}=fixture(),hint=settlementRecommendation(E,s,map,u);
 const blind=G.clone(s);blind.explored=[u.tile,...G.geometryOf(s).adjacent(u.tile)];assert.equal(settlementRecommendation(E,blind,map,settler(blind)),null);assert.match(step(blind,map,{type:'move',unit:u.id,tile:hint.tile,settlementRoute:true}).error,/visible/);
 const water=map.find(t=>t.terrain==='water');assert(water);assert.match(step(s,map,{type:'move',unit:u.id,tile:water.i,settlementRoute:true}).error,/dry land/);
 const rival=G.clone(s);rival.rivals[0].cities[0].tile=hint.tile;assert.match(step(rival,map,{type:'move',unit:u.id,tile:hint.tile,settlementRoute:true}).error,/other cities/);
 const independent=G.clone(s);independent.cityStates=[{id:990,tile:hint.tile,type:'merchant',name:'Independent'}];assert.match(step(independent,map,{type:'move',unit:u.id,tile:hint.tile,settlementRoute:true}).error,/independent city/);
 const blocked=map.map(t=>t.i===u.tile?t:{...t,terrain:'mountain'});assert.equal(settlementRecommendation(E,s,blocked,u),null);
});
test('saved target survives reopen; manual move, explicit cancel, or newly blocked/dangerous route stops',()=>{
 const {s,map,u}=fixture(),hint=settlementRecommendation(E,s,map,u),first=go(s,map,{type:'move',unit:u.id,tile:hint.tile,settlementRoute:true});
 assert(Number.isInteger(settler(first).settlementTarget),'fixture target must be farther than one move');
 const saved=G.current(readSave(saveText(G.commit(G.newArchive(s.seed,true),first))));assert.equal(settler(saved).settlementTarget,hint.tile);
 const cancel=go(saved,map,{type:'settlement-stop',unit:u.id});assert.equal(settler(cancel).settlementTarget,undefined);
 const blocked=G.clone(saved);blocked.rivals[0].cities[0].tile=hint.tile;const stalled=travelSettlers(E,blocked,map).state;assert.equal(settler(stalled).settlementTarget,undefined);assert.match(stalled.log[0].text,/choose another site/);
 const danger=G.clone(saved);danger.rivals[0].war=true;danger.rivals[0].units.push({id:9999,type:'warrior',tile:settler(danger).tile,hp:100,mp:2});const safe=travelSettlers(E,danger,map).state;assert.equal(settler(safe).settlementTarget,undefined);assert.match(safe.log[0].text,/danger/);
 const manual=G.clone(saved);settler(manual).mp=2;const p=G.geometryOf(manual).adjacent(settler(manual).tile).find(k=>!['water','mountain'].includes(map[k].terrain));const changed=go(manual,map,{type:'move',unit:u.id,tile:p,knownOnly:true});assert.equal(settler(changed).settlementTarget,undefined);
});
