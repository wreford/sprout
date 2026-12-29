// Worlds of three sizes: their own geometry, fair starts, twelve real rivals, saves and the map.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
import {createEngine} from './engine.js';import * as G from './game-model.js';import {geometryFor,WORLD_SIZES} from './world-geometry.js';import {watchStart,watchStep} from './watch-model.js';
import {packValue,unpackValue,saveText,readSave,bigArchive} from './world-saves.js';import {FACTION_VISUALS} from './faction-visuals.js';import {practiceInitial} from './game-storage.js';import {mountMap} from './map-view.js';import {unitOrder,DEFAULT_AUTO} from './automation.js';
const src=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(src);
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0,20),wet=t=>['water','mountain'].includes(t.terrain);
const landing=(seed,size,more={})=>G.newLanding(seed,{id:'random',size,pace:'marathon',...more});
const settled=(seed,size,more)=>{const s=landing(seed,size,more),map=G.campaignMap(s),out=G.transition(E,s,map,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.equal(out.error,'');return {s:out.state,map,g:G.geometryOf(s)}};

test('Compact starts and maps match v0.68 byte for byte; games match the tactical replay fixtures',()=>{
 // Keep the older start shape; the replay fixtures include intentional tactical-planner and reusable envoy gameplay improvements.
 const classic=s=>{const q=G.clone(s);delete q.campaign.gate;return G.freeze(q)};
 const golden=JSON.parse(readFileSync(new URL('compact-golden.json',import.meta.url),'utf8'));
 assert.equal(hash(G.newWorld(824199)),golden.legacy);
 for(const [seed,id,state,map] of golden.starts){const s=G.newLanding(seed,{id,pace:'marathon'});assert.equal(s.world,undefined);assert.equal(s.scenario.size,undefined);assert.equal(hash(classic(s)),state,id);assert.equal(hash(G.campaignMap(s)),map,id)}
 for(const [seed,id,pace,focus,turns,ended,state] of golden.games){const w=watchStart(E,seed,{scenario:{id,pace}});let s=classic(w.state);while(s.turn<turns&&!s.victory)s=watchStep(E,s,w.map,focus).state;assert.equal(s.turn,ended);assert.equal(hash(s),state,id)}
});

test('every size has exact hex geometry: neighbours, rings and distance agree with a plain search',()=>{
 for(const {w,h} of Object.values(WORLD_SIZES)){
  const g=geometryFor(w,h);assert.equal(g.n,w*h);assert.equal(geometryFor(w,h),g);
  for(const from of [0,w-1,g.n-1,g.n-w,(h>>1)*w+(w>>1),(h>>1)*w+w+3]){
   const steps=new Int32Array(g.n).fill(-1),queue=[from];steps[from]=0;for(const k of queue)for(const n of g.adjacent(k))if(steps[n]<0){steps[n]=steps[k]+1;queue.push(n)}
   assert.equal(queue.length,g.n);for(let k=0;k<g.n;k++)assert.equal(g.distance(from,k),steps[k]);
   for(const r of [0,1,2,3,5])assert.deepEqual([...g.around(from,r)],Array.from({length:g.n},(_,k)=>k).filter(k=>steps[k]<=r));
   assert.deepEqual(g.xy(from),[from%w,Math.floor(from/w)]);assert.equal(g.id(...g.xy(from)),from)
  }
  assert.equal(g.id(w,0),-1);assert.equal(g.id(0,h),-1);
  // The right edge of a row never touches the left edge of the next one.
  assert(!g.adjacent(w-1).includes(w)&&!g.adjacent(2*w-1).includes(2*w));
 }
 assert.throws(()=>geometryFor(4,4));assert.throws(()=>geometryFor(500,500));assert.throws(()=>geometryFor(32.5,40));
});

test('Large and Grand starts are seeded, spread out, connected by land and comparable, in every region',()=>{
 for(const [size,least] of [['large',7],['grand',9],['huge',14]])for(const [i,region] of G.REGIONS.entries()){
  const seed=4001+i*7919,s=landing(seed,size,{region:region.key}),map=G.campaignMap(s),g=G.geometryOf(s),spec=WORLD_SIZES[size],starts=s.world.starts;
  assert.deepEqual(landing(seed,size,{region:region.key}),s);assert.equal(map.length,spec.w*spec.h);assert.equal(s.rivals.length,spec.rivals);
  // The save alone rebuilds the same map, even after the generator has made others.
  assert.deepEqual(G.campaignMap(JSON.parse(JSON.stringify(s))),map);
  assert.equal(new Set(starts).size,spec.rivals+1);assert.deepEqual(s.rivals.map(r=>r.cities[0].tile),starts.slice(1));assert(s.units.every(u=>u.tile===starts[0]));
  for(const a of starts)for(const b of starts)if(a!==b)assert(g.distance(a,b)>=least,size+' '+region.key);
  const reach=new Set([starts[0]]),queue=[starts[0]];for(const k of queue)for(const n of g.adjacent(k))if(!reach.has(n)&&!wet(map[n])){reach.add(n);queue.push(n)}
  const worth=starts.map(k=>{assert(reach.has(k));assert.equal(map[k].resource,'grain');const near=g.around(k,2);assert(near.some(q=>map[q].resource==='ore'));assert(g.around(k,3).filter(q=>!wet(map[q])).length>=22);
   return near.reduce((n,q)=>{const [f,p,c]=E.run('tile-yield',[map[q].terrain,map[q].resource,'',0]);return n+f*2+p*1.5+c},0)});
  assert(Math.min(...worth)>=.62*Math.max(...worth),size+' '+region.key+' '+worth);
 }
 assert.notDeepEqual(G.campaignMap(landing(5,'large')),G.campaignMap(landing(6,'large')));
});

test('twelve rivals are twelve different historical peoples, and any count fits its world',()=>{
 const s=landing(824201,'grand');
 for(const key of ['leaderId','name'])assert.equal(new Set(s.rivals.map(r=>r[key])).size,12);
 assert.equal(new Set(s.rivals.map(r=>r.cities[0].name)).size,12);assert.equal(new Set(s.rivals.map((_,j)=>G.rivalLook(j).color)).size,12);
 assert.deepEqual([0,1,2].map(j=>G.rivalLook(j).color),G.RIVALS.map(r=>r.color));assert.equal(FACTION_VISUALS.length,12);
 for(const [size,max] of [['compact',3],['large',8],['grand',12],['huge',12]])for(let n=1;n<=max;n++)assert.equal(landing(77,size,{rivals:n}).rivals.length,n);
 // Too many rivals for a world falls back to its usual number; an unknown size is Compact.
 assert.equal(G.scenarioSettings({id:'random',size:'compact',rivals:12}).rivals,3);assert.equal(G.scenarioSettings({id:'random',size:'large',rivals:12}).rivals,6);assert.equal(G.scenarioSettings({id:'random',size:'vast'}).size,undefined);
 assert.deepEqual(practiceInitial('?practice=1&seed=9&size=grand&rivals=12').settings,{id:'random',size:'grand',rivals:'12'});
 // Fewer rivals are the nearest ones, so a wide world is not an empty one.
 const few=landing(824201,'grand',{rivals:2}),g=G.geometryOf(few),home=s.world.starts[0],far=s.world.starts.slice(1).map(k=>g.distance(k,home));assert.deepEqual(few.world.starts,s.world.starts.slice(0,3));assert.deepEqual(far,[...far].sort((a,b)=>a-b));
 // With every ruler on the map a patron can still be chosen; otherwise a rival's ruler cannot.
 const {s:full,map}=settled(824201,'grand'),key=full.rivals[3].leaderId;assert.equal(G.transition(E,full,map,{type:'choose-patron',key}).error,'');
 const some=settled(824201,'grand',{rivals:4});assert.notEqual(G.transition(E,some.s,some.map,{type:'choose-patron',key:some.s.rivals[0].leaderId}).error,'');
});

test('every scenario opens on every size and its special rules still hold',()=>{
 for(const p of G.SCENARIOS)for(const size of ['large','grand','huge']){
  const s=G.newLanding(23151,{id:p.id,size}),map=G.campaignMap(s),g=G.geometryOf(s),u=s.units.find(u=>u.type==='settler');
  assert(!wet(map[u.tile]));assert.equal(G.transition(E,s,map,{type:'settle',unit:u.id}).error,'',p.id+' '+size);
  if(p.id==='gateway'){assert.equal(s.gateSites.length,12);assert.equal(s.gateSites.filter(k=>g.distance(k,u.tile)<=3).length>=2,true);assert(s.gateSites.every(k=>g.distance(k,u.tile)<=14))}
  if(p.id==='maritime')assert(g.adjacent(u.tile).some(k=>map[k].terrain==='water'));
  if(p.id==='frontier'){assert(s.rivals[0].war);assert(s.rivals[0].units.some(v=>v.type==='warrior'&&g.distance(v.tile,u.tile)<=3))}
 }
});

test('open worlds of different sizes never affect one another',()=>{
 const sizes=['compact','large','grand','huge'],alone=sizes.map(size=>{const w=watchStart(E,19681,{scenario:{id:'random',size,pace:'marathon'}});let s=w.state;for(let i=0;i<4;i++)s=watchStep(E,s,w.map,'balanced').state;return hash(s)});
 const mixed=sizes.map(size=>watchStart(E,19681,{scenario:{id:'random',size,pace:'marathon'}})),state=mixed.map(w=>w.state);
 for(let i=0;i<4;i++)for(const j of [3,2,0,1])state[j]=watchStep(E,state[j],mixed[j].map,'balanced').state;
 assert.deepEqual(state.map(hash),alone);
});

test('movement, sight, supply, trade, borders and combat use the wide world, including high tile numbers',()=>{
 const {s:start,map:raw,g}=settled(824201,'grand'),map=raw.map(t=>({...t,terrain:'grass',resource:'',site:false}));
 const s=G.clone(start),home=g.id(40,50),[a,b,c]=[g.id(41,50),g.id(42,50),g.id(43,50)];s.explored=map.map(t=>t.i);s.cities[0].tile=home;s.cities[0].pop=4;s.improvements={};
 const r=s.rivals[0];for(const q of s.rivals){q.units=[]}for(const [j,q] of s.rivals.entries())q.cities[0].tile=g.id(2+j*3,3);r.war=true;r.warSince=1;
 s.units=[{id:900,type:'warrior',tile:home,mp:2,hp:100},{id:901,type:'scout',tile:home,mp:3},{id:902,type:'envoy',tile:g.id(6,4),mp:2}];s.techs=['currency','masonry'];s.gold=60;s.nextId=2000;
 // A straight walk across the old map's width: 15 columns would have wrapped.
 const route=G.path(E,s,map,g.id(5,30),g.id(45,30));assert.equal(route.length,40);assert(route.every((k,i)=>!i||g.distance(k,route[i-1])===1));
 const moved=G.transition(E,s,map,{type:'move',unit:901,tile:c});assert.equal(moved.error,'');assert.deepEqual(moved.motion.tiles.length,4);
 const own=G.owners(s);assert.equal(own[a],0);assert.equal(own[g.id(42,50)],0);assert.equal(own[g.id(45,50)],-1);
 r.units=[{id:950,type:'archer',tile:a,mp:2,hp:100}];const u=s.units[0];assert.deepEqual(G.combatTargets(s,u).map(t=>t.id),[950]);r.units[0].tile=b;assert.equal(G.combatTargets(s,u).length,0);r.units[0].tile=a;
 const fight=G.transition(E,s,map,{type:'attack',unit:900,target:950,rival:0,kind:'unit'});assert.equal(fight.error,'');assert(fight.battle.damage>0);
 // Capture a capital at the far corner; the city keeps its identity.
 const t=G.clone(s);t.units[0].tile=g.id(3,3);t.rivals[0].units=[];t.rivals[0].cities[0].hp=5;t.rivals[0].cities.push({...t.rivals[0].cities[0],id:1999,tile:g.id(20,20)});
 const taken=G.transition(E,t,map,{type:'attack',unit:900,target:t.rivals[0].cities[0].id,rival:0,kind:'city'});assert.equal(taken.error,'');assert.equal(taken.battle.capture.tile,g.id(2,3));assert.equal(taken.state.cities.length,2);assert.equal(taken.state.rivals[0].cities.length,1);
 const deal=G.transition(E,s,map,{type:'trade',unit:902,rival:1,kind:'resources'});assert.equal(deal.error,'');assert(deal.state.rivals[1].treaty);
 // A road and a supplied deposit far beyond tile 285.
 const q=G.clone(s);q.cities[0].buildings=['market'];q.cities.push({...q.cities[0],id:1998,name:'Second',tile:g.id(40,54),buildings:[]});const net=G.domesticNetwork(q,map);assert.equal(net.routes.length,1);assert.equal(net.routes[0].length,4);
 const rich=map.map(t=>t.i===a?{...t,resource:'grain'}:t);q.improvements={[a]:'farm'};assert.equal(G.resourceStocks(q,rich)[0][0],1);
 assert.equal(G.transition(E,{...s,units:[{id:960,type:'settler',tile:b,mp:2}]},map,{type:'settle',unit:960}).error,'Settle at least 3 hexes from other cities');
 assert.equal(G.transition(E,{...s,units:[{id:960,type:'settler',tile:c,mp:2}]},map,{type:'settle',unit:960}).error,'');
});

test('a full twelve-rival Marathon opening: every rival explores, researches, builds and expands, the same way each time',async()=>{
 const play=async options=>{const e=await createEngine(src,options),w=watchStart(e,824201,{scenario:{id:'random',size:'grand',pace:'marathon'}});let s=w.state;const first=s;while(s.turn<30&&!s.victory)s=watchStep(e,s,w.map,'balanced').state;return {first,s,map:w.map}};
 const [{first,s,map},again]=await Promise.all([play(),play({aot:false})]);assert.equal(hash(s),hash(again.s));assert.equal(s.turn,30);assert.equal(s.rivals.length,12);
 for(const [j,r] of s.rivals.entries()){
  assert(r.explored.length>first.rivals[j].explored.length+60,r.name+' explored');assert(r.techs.length>=1,r.name+' research');assert(r.cities.length>=2,r.name+' expansion');assert(r.lastDecision,r.name+' decided');assert(r.units.length>=2,r.name+' units');
  assert(r.explored.every((k,i)=>k>=0&&k<map.length&&(!i||k>r.explored[i-1])))
 }
 const cities=[s,...s.rivals].flatMap(q=>q.cities.map(c=>c.tile)),g=G.geometryOf(s);assert.equal(new Set(cities).size,cities.length);for(const a of cities)for(const b of cities)if(a!==b)assert(g.distance(a,b)>=3);
 const ids=[s,...s.rivals].flatMap(q=>[...q.cities,...q.units].map(x=>x.id));assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual(first,again.first);assert.equal(first.turn,1);
});

test('Watch, manual play and a new journey open the same world',()=>{
 const scenario={id:'random',size:'large',pace:'marathon',rivals:8},w=watchStart(E,31337,{scenario}),manual=settled(31337,'large',{rivals:8});
 assert.deepEqual(w.state,manual.s);assert.deepEqual(w.map,manual.map);assert.deepEqual(G.current(G.newArchive(31337,true,scenario)),landing(31337,'large',{rivals:8}));
});

test('packed saves read back exactly, keep every timeline and give up old turns before the present',()=>{
 const w=watchStart(E,824201,{scenario:{id:'random',size:'grand',pace:'marathon'}});let a={version:1,active:0,branches:[{name:'Origin',history:[w.state]}],rules:{r:src}},s=w.state;
 for(let i=0;i<8;i++){s=watchStep(E,s,w.map,'growth').state;a=G.commit(a,s,true)}a=G.fork(a,0,4);
 assert(bigArchive(a));const text=saveText(a);assert.equal(JSON.stringify(readSave(text)),JSON.stringify(a));assert(text.length<JSON.stringify(a).length*.5);
 const back=readSave(text),next=G.transition(E,G.current(back),w.map,{type:'turn'}),same=G.transition(E,G.current(a),w.map,{type:'turn'});assert.equal(next.error,'');assert.deepEqual(next.state,same.state);
 const tight=readSave(saveText(a,1));assert.equal(tight.branches.length,2);assert.deepEqual(tight.branches.map(b=>b.history.length),[1,1]);assert.deepEqual(G.current(tight),G.current(a));
 // Compact saves stay plain JSON, so an existing save is neither changed nor repacked.
 const old={version:1,active:0,branches:[{name:'Origin',history:[G.newLanding(5,{id:'random'})]}]};assert.equal(saveText(old),JSON.stringify(old));assert.deepEqual(readSave(JSON.stringify(old)),old);
 for(const v of [null,true,0,-1.5,'x',[],{},[[1,2,3,4,5,6,7,8,9,10,40]],[1,2,3,4,5,6,7,8,9,null],{a:[-1,0,1,2,3,4,5,6,7,8]},{b:{},a:[[],[{}]]},'[3]'])assert.deepEqual(unpackValue(JSON.parse(packValue(v))),v);
 assert.throws(()=>unpackValue({packed:2,nodes:[],shapes:[]}));
});

test('the map draws, taps and overview reach the far corner of a Huge world without painting all of it',()=>{
 let fills=0;const ctx=new Proxy({fillRect:()=>{fills++},measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:390,height:844,left:0,top:0,right:390,bottom:844},on={},miniOn={},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener:(k,f)=>{on[k]=f},setPointerCapture(){}},mini={getContext:()=>ctx,parentElement:{hidden:false},getBoundingClientRect:()=>({width:95,height:117,left:0,top:0}),addEventListener:(k,f)=>{miniOn[k]=f}};
 const globals={Image:class{},Path2D:class{moveTo(){}lineTo(){}},matchMedia:()=>({matches:true}),devicePixelRatio:2,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>1};
 const old=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const {s:frozen,map,g}=settled(824201,'huge'),s=G.clone(frozen);s.explored=map.map(t=>t.i);s.units=[];for(const r of s.rivals)r.units=[];let picked=null;
  const view=mountMap(canvas,{select:k=>{picked=k},resource:k=>{picked=k},city:()=>{},foreign:t=>{picked=t.tile}},mini);
  // A Compact world was on screen first: switching must not leave its width behind.
  const small=G.newWorld();view.update(small,G.makeMap(small.seed),-1,null);view.setMode('tactical');view.update(s,map,-1,null);
  const tap=(x,y)=>{picked=null;const e={button:0,pointerId:1,pointerType:'touch',clientX:x,clientY:y};on.pointerdown(e);on.pointerup(e);return picked};
  for(const [x,y] of [[2,2],[104,63],[53,33],[104,2]]){const k=g.id(x,y);view.center(k);assert.equal(tap(195,844*.46),k,x+','+y)}
  fills=0;view.draw();assert(fills<1500,'only the visible part is painted: '+fills);
  // The overview's far corner takes the view there.
  const rr=Math.min(6.2,(190-16)/(Math.sqrt(3)*(g.w+.5)),(234-12)/(1.5*.8*(g.h+.4))),target=g.id(103,63);
  miniOn.click({clientX:(8+(103+.5)*Math.sqrt(3)*rr)/2,clientY:(6+63*1.5*.8*rr)/2});const far=tap(195,844*.46);assert(far!==null&&g.distance(far,target)<=1,String(far));
 }finally{for(const [k,v] of Object.entries(old))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('bigger worlds let a people grow further, Compact keeps its five cities',()=>{
 assert.deepEqual(['compact','large','grand','huge'].map(k=>WORLD_SIZES[k].cityGoal),[5,6,8,10]);
 const s=G.clone(settled(824201,'grand').s);assert.equal(G.sizeOf(s).id,'grand');assert.equal(G.sizeOf(G.newWorld()).id,'compact');
});

test('lazy travel answers match an exhaustive search on a wide world',()=>{
 const {s:frozen,map,g}=settled(23151,'large'),s=G.clone(frozen);s.explored=map.map(t=>t.i);
 for(let i=0;i<30;i++){const from=(i*137+401)%g.n,plan=G.travelPlan(E,s,map,from),whole=G.travelPlan(E,s,map,from);const dist=whole.dist;
  for(let j=0;j<6;j++){const to=(i*53+j*211)%g.n,route=plan.route(to);if(!dist.has(to)){assert.equal(route,null);continue}const cost=route.reduce((n,k)=>n+E.run('travel',[map[k].terrain,false,false]),0);assert.equal(cost,dist.get(to));assert.deepEqual(route,whole.route(to))}}
 assert.equal(unitOrder(E,G.freeze(s),map,{id:1,type:'warrior',tile:5,mp:0},'balanced',null,DEFAULT_AUTO),null);
});
