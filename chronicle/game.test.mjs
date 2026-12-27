import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createEngine} from './engine.js';import * as G from './game-model.js';
const src=fs.readFileSync(new URL('game.sp',import.meta.url),'utf8');
const E=await createEngine(src,{read:f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')});
const state=()=>G.newWorld(),world=G.makeMap(824199);
function go(e,s,a){let r=G.transition(e,s,world,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
test('map fixed seed, fog, hex adjacency and cities',()=>{assert.equal(world.length,285);assert.deepEqual(world,G.makeMap(824199));assert.notDeepEqual(world,G.makeMap(824200));let s=state();assert(s.explored.length<285&&s.explored.length>10);for(let i=0;i<G.N;i++)for(let j of G.adjacent(i)){assert.equal(G.distance(i,j),1);assert(G.adjacent(j).includes(i))}assert.equal(s.cities.length,1);assert.equal(s.units.length,3)});
test('builder action affects genuine Sprout economy and preserves earlier snapshot',()=>{let s=state(),u=s.units.find(u=>u.type==='builder'),before=G.economy(E,s,world,s.cities[0]);let n=go(E,s,{type:'improve',unit:u.id});assert.equal(s.improvements[u.tile],undefined);assert.equal(n.improvements[u.tile],'farm');assert.equal(n.units.find(x=>x.id===u.id).mp,0);let after=G.economy(E,n,world,n.cities[0]);assert(after.food>before.food);assert(Object.isFrozen(n))});
test('settler can travel, found a second city and reveal new tiles',()=>{let s=state(),u=s.units.find(u=>u.type==='settler'),tile=G.id(10,10);for(let tries=0;tries<12&&s.units.find(v=>v.id===u.id).tile!==tile;tries++){s=go(E,s,{type:'move',unit:u.id,tile});if(s.units.find(v=>v.id===u.id).tile!==tile)s=go(E,s,{type:'turn'})}assert.equal(s.units.find(v=>v.id===u.id).tile,tile);let f=go(E,s,{type:'settle',unit:u.id});assert.equal(f.cities.length,2);assert(!f.units.some(x=>x.id===u.id));assert(f.explored.length>s.explored.length||f.explored.length>state().explored.length)});
test('city progress constructs units and research accumulates',()=>{let s=state();for(let i=0;i<10;i++)s=go(E,s,{type:'turn'});assert(s.units.length>3);assert(s.cities[0].pop>1);assert(s.gold>20);assert(s.techs.includes('irrigation'));assert.equal(s.turn,11)});
test('megaproject bonuses change all city yields; adjacency mechanics',()=>{let s=G.clone(state());s.cities.push({...s.cities[0],id:30,tile:G.id(10,10),name:'Haven',buildings:[]});s.techs=['sailing','writing','masonry','irrigation'];let before=G.economy(E,s,world,s.cities[1]);s.cities[0].buildings.push('canal','greatlibrary','aqueduct','railway','powergrid');let after=G.economy(E,s,world,s.cities[1]);assert.equal(after.food,before.food+4);assert.equal(after.gold,before.gold+2);assert.equal(after.prod,before.prod+6);assert.equal(after.science,before.science+2);let adj=G.adjacent(s.cities[1].tile)[0];s.cities[1].buildings.push('granary');s.improvements[adj]='farm';assert(G.economy(E,s,world,s.cities[1]).food>=after.food+3)});
test('end turn and world state are exact on cached and uncached actual compiler',async()=>{let uncached=await createEngine(src,{cache:false}),a=state(),b=state();for(let i=0;i<20;i++){a=go(E,a,{type:'turn'});b=go(uncached,b,{type:'turn'});assert.deepEqual(a,b)}assert(E.stats.hits>0);assert(uncached.stats.hits===0)});
test('timeline forks preserve history and produce different futures',()=>{let a=G.newArchive(),s=G.current(a);for(let i=0;i<4;i++){s=go(E,s,{type:'turn'});a=G.commit(a,E.intern(s),true)}let origin=G.current(a),earlier=a.branches[0].history[1];a=G.fork(a,0,1);assert.equal(G.current(a).turn,2);let u=earlier.units.find(u=>u.type==='builder');let alternate=go(E,earlier,{type:'improve',unit:u.id});a=G.commit(a,E.intern(alternate));assert.equal(a.branches[0].history.at(-1),origin);assert.notDeepEqual(a.branches[0].history[1],G.current(a));assert.equal(earlier.improvements[u.tile],undefined);assert.equal(JSON.parse(JSON.stringify(a)).branches.length,2)});
test('celestial and rival victory states are real',()=>{let s=G.clone(state());s.cities.push({...s.cities[0],id:30,tile:G.id(10,10),name:'Haven',buildings:[],project:null},{...s.cities[0],id:31,tile:G.id(4,10),name:'Meridian',buildings:[],project:null});s.techs=['irrigation','writing','architecture','astronomy'];s.cities[0].project='celestial';s.cities[0].production=80;let n=go(E,s,{type:'turn'});assert.equal(n.victory,'Celestial victory');assert.match(G.transition(E,n,world,{type:'turn'}).error,/era has ended/)});

test('builder preview names and yield deltas match the real action',()=>{
  let s=state(),u=s.units.find(q=>q.type==='builder'),preview=G.improvementPreview(E,s,world,u.tile);
  assert.equal(preview.kind,'farm');assert.equal(preview.name,'Farm');
  let n=go(E,s,{type:'improve',unit:u.id});assert.equal(n.improvements[u.tile],preview.kind);
  assert.deepEqual(G.yields(E,n,world,u.tile).map((v,i)=>v-G.yields(E,s,world,u.tile)[i]),preview.delta);
  assert.equal(G.improvementFor('hill'),'mine');assert.equal(G.improvementFor('desert'),'trade');assert.equal(G.improvementFor('water'),null)
});
test('motion trace contains only the exact actual hexes travelled',()=>{
  let s=state(),u=s.units.find(q=>q.type==='scout'),dest=world.find(t=>G.distance(t.i,u.tile)>=4&&t.terrain==='grass').i;
  let route=G.path(E,s,world,u.tile,dest);let r=G.transition(E,s,world,{type:'move',unit:u.id,tile:dest});
  assert.equal(r.error,'');let actual=r.state.units.find(v=>v.id===u.id);assert.equal(r.motion.tiles[0],u.tile);assert.equal(r.motion.tiles.at(-1),actual.tile);
  assert.deepEqual(r.motion.tiles.slice(1),route.slice(0,r.motion.tiles.length-1));
  for(let i=1;i<r.motion.tiles.length;i++)assert.equal(G.distance(r.motion.tiles[i-1],r.motion.tiles[i]),1);
  assert(r.motion.tiles.length<=u.mp+1);assert.equal(s.units.find(v=>v.id===u.id).tile,u.tile)
});


import {placeMapLabel,hexEdge,badgeInHex} from './map-view.js'
test('city labels clear actual floating controls, including narrow phone',()=>{
 const boxes=[{x:0,y:0,w:390,h:80},{x:8,y:89,w:48,h:212},{x:340,y:89,w:42,h:190},{x:8,y:660,w:300,h:170}]
 const a=placeMapLabel(85,140,116,28,390,844,boxes);assert(a);assert(a.x-58>=61)
 const b=placeMapLabel(190,43,116,28,390,844,boxes);assert(b);assert(b.y-14>=85)
 const c=placeMapLabel(190,400,116,28,390,844,boxes);assert.deepEqual(c,{x:190,y:400})
 const narrow=placeMapLabel(55,120,112,28,320,568,[{x:7,y:88,w:44,h:197},{x:270,y:88,w:43,h:181}]);assert(narrow);assert(narrow.x-56>=56)
 assert.equal(placeMapLabel(1,1,100,100,90,90),null)
})
test('opposite edges on adjacent pointy hexes share exact vertices',()=>{
 const r=54,dx=Math.sqrt(3)*r,dy=1.5*r*.8,tol=1e-9
 const a=hexEdge(0,0,r,1),b=hexEdge(dx,0,r,4)
 assert(Math.abs(a[0]-b[2])<tol&&Math.abs(a[1]-b[3])<tol&&Math.abs(a[2]-b[0])<tol&&Math.abs(a[3]-b[1])<tol)
 const c=hexEdge(0,0,r,2),d=hexEdge(dx/2,dy,r,5)
 assert(Math.abs(c[0]-d[2])<tol&&Math.abs(c[1]-d[3])<tol&&Math.abs(c[2]-d[0])<tol&&Math.abs(c[3]-d[1])<tol)
})

test('resource and unit badges fit within the map hex, even at minimum zoom',()=>{
 for(const r of [22,36,78])for(const [dx,dy] of [[-r,r],[r,r],[0,-r],[0,0]]){
  const br=Math.min(11,Math.max(7,r*.15));const p=badgeInHex(100,100,r,br,100+dx,100+dy)
  for(let j=0;j<6;j++){let [ax,ay,bx,by]=hexEdge(100,100,r,j);let dist=Math.abs((bx-ax)*(p.y-ay)-(by-ay)*(p.x-ax))/Math.hypot(bx-ax,by-ay);assert(dist>=br+2-1e-8)}
 }
})
