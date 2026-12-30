import {rulerInRoster} from './leaders.js'
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createEngine} from './engine.js';import * as G from './game-model.js';
const src=fs.readFileSync(new URL('game.sp',import.meta.url),'utf8');
const E=await createEngine(src,{read:f=>fs.readFileSync(new URL(f,import.meta.url),'utf8')});
const state=()=>G.newWorld(),world=G.makeMap(824199);
function go(e,s,a){let r=G.transition(e,s,world,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
test('map fixed seed, fog, hex adjacency and cities',()=>{assert.equal(world.length,285);assert.deepEqual(world,G.makeMap(824199));assert.notDeepEqual(world,G.makeMap(824200));let s=state();assert(s.explored.length<285&&s.explored.length>10);for(let i=0;i<G.N;i++)for(let j of G.adjacent(i)){assert.equal(G.distance(i,j),1);assert(G.adjacent(j).includes(i))}assert.equal(s.cities.length,1);assert.equal(s.units.length,3)});
test('builder action affects genuine Sprout economy and preserves earlier snapshot',()=>{let s=state(),u=s.units.find(u=>u.type==='builder'),before=G.economy(E,s,world,s.cities[0]);let n=go(E,s,{type:'improve',unit:u.id});assert.equal(s.improvements[u.tile],undefined);assert.equal(n.improvements[u.tile],'farm');assert.equal(n.units.find(x=>x.id===u.id).mp,0);let after=G.economy(E,n,world,n.cities[0]);assert(after.food>before.food);assert(Object.isFrozen(n))});
test('settler can travel, found a second city and reveal new tiles',()=>{let s=state(),u=s.units.find(u=>u.type==='settler'),tile=G.id(10,10);for(let tries=0;tries<12&&s.units.find(v=>v.id===u.id).tile!==tile;tries++){s=go(E,s,{type:'move',unit:u.id,tile});if(s.units.find(v=>v.id===u.id).tile!==tile)s=go(E,s,{type:'turn'})}assert.equal(s.units.find(v=>v.id===u.id).tile,tile);let f=go(E,s,{type:'settle',unit:u.id});assert.equal(f.cities.length,2);assert(!f.units.some(x=>x.id===u.id));assert(f.explored.length>s.explored.length||f.explored.length>state().explored.length)});
test('city progress constructs units and research accumulates',()=>{let s=state();for(let i=0;i<10;i++)s=go(E,s,{type:'turn'});assert(s.units.length>3);assert(s.cities[0].pop>1);assert(s.gold>20);assert(s.techs.includes('irrigation'));assert.equal(s.turn,11)});
test('megaproject bonuses change all city yields; adjacency mechanics',()=>{let s=G.clone(state());s.cities.push({...s.cities[0],id:30,tile:G.id(10,10),name:'Haven',buildings:[]});s.techs=['sailing','writing','masonry','irrigation'];let before=G.economy(E,s,world,s.cities[1]);s.cities[0].buildings.push('canal','greatlibrary','aqueduct','railway','powergrid');let after=G.economy(E,s,world,s.cities[1]);assert.equal(after.food,before.food+4);assert.equal(G.domesticNetwork(s,world).counts[30],1);assert.equal(after.gold,before.gold+3);assert.equal(after.prod,before.prod+7);assert.equal(after.science,before.science+2);let adj=G.adjacent(s.cities[1].tile)[0];s.cities[1].buildings.push('granary');s.improvements[adj]='farm';assert(G.economy(E,s,world,s.cities[1]).food>=after.food+3)});
test('end turn and world state are exact on cached and uncached actual compiler',async()=>{let uncached=await createEngine(src,{cache:false}),a=state(),b=state();for(let i=0;i<20&&!a.victory;i++){a=go(E,a,{type:'turn'});b=go(uncached,b,{type:'turn'});assert.deepEqual(a,b)}assert(E.stats.hits>0);assert(uncached.stats.hits===0)});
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

import {DEFAULT_AUTO,planAutomation,automationEnabled,knownReachable,exactVisibleRoute} from './automation.js'
import {chooseOrder,productionChoices,researchChoices} from './automation-policy.js'
test('automation defaults are safe and manual city/research orders are never replaced',()=>{
 const original=state();let off=planAutomation(E,original,world,{...DEFAULT_AUTO,scouts:false,builders:false});assert.equal(off.steps.length,0);assert.equal(off.state,original);let defaults=planAutomation(E,original,world);assert(defaults.steps.some(a=>a.type==='improve'));assert(defaults.steps.every(a=>['move','improve'].includes(a.type)));assert.equal(defaults.state.turn,original.turn);assert.equal(defaults.state.gold,original.gold)
 const all={...DEFAULT_AUTO,research:true,production:true,scouts:true,builders:true,settlers:true,train:true}
 const plan=planAutomation(E,original,world,all,new Set(original.units.map(u=>u.id)))
 assert.equal(plan.steps.length,0);assert.equal(plan.state,original)
})
test('opted-in automation uses real legal transitions without ending turn or spending gold',()=>{
 let s=G.clone(state());s.cities[0].project=null;s.research=null
 const settings={...DEFAULT_AUTO,research:true,production:true,scouts:true,builders:true,settlers:true,focus:'balanced'}
 let plan=planAutomation(E,s,world,settings);assert(plan.steps.some(a=>a.type==='research'));assert(plan.steps.some(a=>a.type==='project'));assert(plan.steps.some(a=>a.type==='improve'))
 for(const a of plan.steps){assert(!['turn','buy','trade'].includes(a.type));if(a.type==='move'){const u=s.units.find(u=>u.id===a.unit);assert(knownReachable(E,s,world,u).has(a.tile));assert(exactVisibleRoute(E,s,world,u,a.tile))}s=go(E,s,a)}
 assert.deepEqual(s,plan.state);assert.equal(s.turn,1);assert(s.gold>=20)
 const before=plan.state;const wait=new Set(before.units.map(x=>x.id));const idle=planAutomation(E,before,world,settings,wait);assert.equal(idle.steps.length,0)
})
test('individual unit automation overrides global deployment and respects chosen strategy',()=>{
 const s=state(),u=s.units.find(u=>u.type==='builder');assert(automationEnabled(DEFAULT_AUTO,u));assert(automationEnabled(DEFAULT_AUTO,u,{[u.id]:true}));assert(!automationEnabled({...DEFAULT_AUTO,builders:true},u,{[u.id]:false}))
 const p=planAutomation(E,s,world,{...DEFAULT_AUTO,scouts:false},new Set(),{[u.id]:true});assert.deepEqual(p.steps,[{type:'improve',unit:u.id}])
 const candidates=[{key:'grow',category:'growth',priority:20},{key:'research',category:'science',priority:20},{key:'expand',category:'expansion',priority:20}];assert.equal(chooseOrder(E,candidates,'science').key,'research');assert.equal(chooseOrder(E,candidates,'expansion').key,'expand');assert.equal(chooseOrder(E,candidates,'growth').key,'grow')
})

test('heap travel planner matches reference route tie-breaks across blocked and varied terrain',()=>{
 function reference(s,from,to){if(from===to)return [];let dist=new Map([[from,0]]),prev=new Map(),q=[from];while(q.length){q.sort((a,b)=>dist.get(a)-dist.get(b)||a-b);let k=q.shift();if(k===to){let p=[];while(k!==from){p.unshift(k);k=prev.get(k)}return p}for(const n of G.adjacent(k)){if(s.rivals.some(r=>r.cities.some(c=>c.tile===n)))continue;let cost=E.run('travel',[world[n].terrain,s.improvements[n]==='trade'||(world[n].terrain!=='water'&&world[n].terrain!=='mountain'&&s.cities.some(c=>c.buildings.includes('railway'))),s.techs.includes('sailing')]);if(cost>=99)continue;let nd=dist.get(k)+cost;if(nd<(dist.get(n)??Infinity)){dist.set(n,nd);prev.set(n,k);if(!q.includes(n))q.push(n)}}}return null}
 let s=G.clone(state());for(let i=0;i<80;i++){let from=(i*13+17)%G.N,to=(i*37+109)%G.N;assert.deepEqual(G.path(E,s,world,from,to),reference(s,from,to))}
 s.techs.push('sailing');s.cities[0].buildings.push('railway');for(let i=0;i<40;i++){let from=(i*17+10)%G.N,to=(i*43+39)%G.N;assert.deepEqual(G.path(E,s,world,from,to),reference(s,from,to))}
})

test('rivals have real production, research, units and fog; legacy worlds migrate without losing cities',()=>{
 let s=state(),before=s,old=G.clone(s);for(const r of old.rivals){delete r.units;delete r.explored;delete r.techs;delete r.science;delete r.research;r.cities=r.cities.map(c=>({tile:c.tile,pop:c.pop}));}
 let migrated=go(E,old,{type:'turn'});for(let i=0;i<3;i++){assert(migrated.rivals[i].units.length>0);assert.equal(migrated.rivals[i].cities[0].tile,old.rivals[i].cities[0].tile)}
 for(let n=0;n<8&&!s.victory;n++)s=go(E,s,{type:'turn'});
 assert(s.rivals.some(r=>r.techs.length>0));assert(s.rivals.some(r=>r.cities.length>1));assert(s.rivals.some(r=>r.cities.some(c=>c.buildings.length>0)));assert(Object.keys(s.improvements).length>0);
 const ids=[...s.cities,...s.units,...s.rivals.flatMap(r=>[...r.cities,...r.units])].map(x=>x.id);assert.equal(new Set(ids).size,ids.length);
 assert.equal(before.rivals[0].cities.length,1);assert.deepEqual(before.improvements,{});
 for(let i=0;i<3;i++){let view=G.rivalPerspective(s,i),o=G.owners(s),p=G.owners(view);for(let k=0;k<G.N;k++)assert.equal(p[k]<0?-1:view.factionOrder[p[k]],o[k]);}
})
test('rival actions use actual movement and cannot create settlements without settlers',()=>{
 let s=G.clone(state());for(const r of s.rivals){r.units=[];r.cities[0].project='granary';r.cities[0].production=0;}
 let n=go(E,s,{type:'turn'});for(let i=0;i<3;i++)assert.equal(n.rivals[i].cities.length,1);
 assert(n.rivals.every(r=>r.explored.length<G.N));assert.deepEqual(n.explored,s.explored);
 const bad=G.transition(E,n,world,{type:'move',unit:999999,tile:0});assert(bad.error);
})

test('rival move traces are adjacent and match final surviving unit positions',()=>{
 const s=state(),out=G.transition(E,s,world,{type:'turn'});assert.equal(out.error,'');assert(out.rivalMotions.length>0);
 for(const route of out.rivalMotions)for(let i=1;i<route.tiles.length;i++)assert.equal(G.distance(route.tiles[i-1],route.tiles[i]),1);
 const last=new Map(out.rivalMotions.map(m=>[m.unit,m.tiles.at(-1)]));
 for(const r of out.state.rivals)for(const u of r.units)if(last.has(u.id))assert.equal(last.get(u.id),u.tile);
})

import {cityAdvisor,homeCity,citySettings,chooseDevelopment} from './automation.js'
test('governor forecast applies real economy without mutation and reports completion',()=>{
 const s=G.clone(state());s.cities[0].project=null;s.research=null;s.cities[0].production=8;
 const before=G.clone(s),order={type:'project',city:s.cities[0].id,project:'granary'};
 const f=G.forecastDevelopment(E,s,world,[order],8);
 assert.deepEqual(s,before);assert(f.state.cities[0].buildings.includes('granary'));assert(f.deadlines[s.cities[0].id+':granary']>0);
 const candidates=productionChoices(E,s,s.cities[0],Object.entries(G.PROJECTS).filter(([k])=>G.availableProject(s,s.cities[0],k)),{train:true});
 const ranked=chooseDevelopment(E,s,world,candidates,{focus:'industry',horizon:8});assert(ranked.choice);assert(ranked.alternatives.length<=4);assert(ranked.alternatives.every(c=>Number.isFinite(c.estimate)));assert.deepEqual(s,before)
 assert.equal(chooseDevelopment(E,s,world,candidates,{focus:'industry',horizon:0}).horizon,0)
})
test('city advisor is read-only and governor commands only its assigned units',()=>{
 let s=G.clone(state()),first=s.cities[0];first.project=null;s.research=null;
 const second={...G.clone(first),id:s.nextId++,tile:G.id(8,12),name:'Second'};
 s.cities.push(second);const scout=s.units.find(u=>u.type==='scout'),builder=s.units.find(u=>u.type==='builder');
 s=go(E,s,{type:'assign-home',unit:scout.id,city:second.id});assert.equal(homeCity(s,scout).id,first.id);assert.equal(homeCity(s,s.units.find(u=>u.id===scout.id)).id,second.id);
 const settings={...DEFAULT_AUTO,cityGovernors:{[first.id]:{mode:'advisor',focus:'science'},[second.id]:{mode:'governor',focus:'industry'}},horizon:4};
 const copy=G.clone(s),advice=cityAdvisor(E,s,world,first,settings);assert(advice.steps.some(a=>a.unit===builder.id));assert.deepEqual(s,copy);
 let plan=planAutomation(E,s,world,settings);assert(plan.steps.some(a=>a.city===second.id));assert(!plan.steps.some(a=>a.city===first.id||a.unit===builder.id));assert(plan.steps.every(a=>!a.unit||a.unit===scout.id));assert.equal(plan.state.turn,s.turn);
 assert.equal(citySettings(settings,first).production,false);
 const override=planAutomation(E,s,world,settings,new Set([scout.id]),{[builder.id]:true});assert(override.steps.some(a=>a.unit===builder.id));assert(!override.steps.some(a=>a.unit===scout.id))
})

test('forecast yield cache is exactly equivalent to fresh economics',()=>{
 const s=G.clone(state());s.cities[0].project=null;s.research=null;
 const orders=[{type:'project',city:s.cities[0].id,project:'granary'},{type:'research',tech:'irrigation'}];
 const direct={get:()=>undefined,set:()=>{}};
 assert.deepEqual(G.forecastDevelopment(E,s,world,orders,12),G.forecastDevelopment(E,s,world,orders,12,direct))
})
test('court diplomacy can be governed, but treaties require the explicit fictional-gold toggle',()=>{
 let s=G.clone(state());const tile=s.rivals[0].cities[0].tile,home=s.cities[0].id;
 const near=G.around(tile,2).find(k=>G.distance(tile,k)===1&&world[k].terrain==='grass');
 s.explored=[...new Set([...s.explored,...G.around(tile,3)])];s.units=[];s.techs.push('currency');
 const config={...DEFAULT_AUTO};const before=s.gold;
 const safe=planAutomation(E,s,world,config);assert(!safe.steps.some(a=>a.type==='trade'));assert.equal(safe.state.gold,before);
 const trade=planAutomation(E,s,world,{...config,allowTrade:true});assert(trade.state.gold>=before-12);assert(trade.state.rivals[0].treaty);assert(trade.steps.some(a=>a.type==='trade'));
 const science=planAutomation(E,s,world,{...config,focus:'science',allowTrade:true});assert.equal(G.treatyKind(science.state.rivals[0]),'knowledge');
})

test('combat preview and Sprout damage agree, peace rejects attacks, war enables them',()=>{
 let s=G.clone(state()),u={id:s.nextId++,type:'warrior',tile:s.cities[0].tile,home:s.cities[0].id,mp:2,hp:100};s.units.push(u);
 const target={id:s.nextId++,type:'archer',tile:G.adjacent(u.tile)[0],mp:2,hp:100};s.rivals[0].units.push(target);s.explored.push(s.rivals[0].cities[0].tile);
 const order={type:'attack',unit:u.id,target:target.id,rival:0,kind:'unit'};
 assert(G.transition(E,s,world,order).error);
 s=go(E,s,{type:'war',rival:0});const t=G.combatTargets(s,u).find(t=>t.id===target.id),v=G.attackPreview(s,world,u,t,E);
 assert.deepEqual(v,G.attackPreview(s,world,u,t));const n=go(E,s,order);assert.equal(n.units.find(q=>q.id===u.id).hp,v.remainingHP);assert.equal(n.rivals[0].units.find(q=>q.id===target.id).hp,v.targetHP);assert.equal(n.units.find(q=>q.id===u.id).mp,0);assert.equal(s.units.find(q=>q.id===u.id).hp,100);
 assert(G.transition(E,n,world,order).error);
 let peace=go(E,n,{type:'peace',rival:0});assert(!peace.rivals[0].war)
})
test('military automation respects opt-in, chooses deterministic legal attacks, fortifies wounded',()=>{
 let s=G.clone(state()),u={id:s.nextId++,type:'warrior',tile:s.cities[0].tile,home:s.cities[0].id,mp:2,hp:100};s.units.push(u);
 const t={id:s.nextId++,type:'archer',tile:G.adjacent(u.tile)[0],mp:2,hp:20};s.rivals[0].units.push(t);s.rivals[0].war=true;
 let no=planAutomation(E,s,world,{...DEFAULT_AUTO,military:true,attack:false});assert(!no.steps.some(a=>a.type==='attack'));
 const yes=planAutomation(E,s,world,{...DEFAULT_AUTO,military:true,attack:true});assert(yes.steps.some(a=>a.type==='attack'));assert(!yes.state.rivals[0].units.some(v=>v.id===t.id));assert.equal(yes.state.turn,s.turn);
 let wound=G.clone(s);wound.units.find(v=>v.id===u.id).hp=30;let p=planAutomation(E,wound,world,{...DEFAULT_AUTO,military:true,attack:true,heal:true});assert(p.steps.some(a=>a.type==='fortify'));let n=go(E,p.state,{type:'turn'});assert(n.units.find(v=>v.id===u.id).hp>=50);
})
test('siege capture transfers city and keeps ID; ranged fire cannot capture',()=>{
 let s=G.clone(state()),c=s.rivals[0].cities[0];s.rivals[0].leaderId='pachacuti';c.hp=9;c.tile=G.adjacent(s.cities[0].tile)[0];s.rivals[0].units=[];s.rivals[0].war=true;let u={id:s.nextId++,type:'archer',tile:s.cities[0].tile,home:s.cities[0].id,mp:2,hp:100};s.units.push(u);
 const order={type:'attack',unit:u.id,target:c.id,rival:0,kind:'city'};
 let ranged=go(E,s,order);assert.equal(ranged.rivals[0].cities[0].hp,1);assert.equal(ranged.cities.length,1);
 let melee=G.clone(ranged);melee.units.find(q=>q.id===u.id).type='warrior';melee.units.find(q=>q.id===u.id).mp=2;let result=G.transition(E,melee,world,order);assert.equal(result.error,'');assert(result.state.cities.some(q=>q.id===c.id));assert.equal(result.state.rivals[0].cities.length,0);assert(result.state.rivals[0].defeated);assert.deepEqual(result.motion.tiles,[u.tile,c.tile]);assert.equal(result.state.cities.find(q=>q.id===c.id).heritage,'andean');
})

test('traveler battery powers finite gadgets and refuses invalid or duplicate spending',()=>{
 let s=state(),base=G.travelerStatus(s);assert.equal(base.charge,6);assert(base.anchor);
 const archived=go(E,s,{type:'gadget',gadget:'archive'});assert.equal(archived.science,s.science+12);assert.equal(G.travelerStatus(archived).charge,4);assert.equal(G.travelerStatus(s).charge,6);
 const second=go(E,archived,{type:'gadget',gadget:'archive'}),third=go(E,second,{type:'gadget',gadget:'archive'});assert.match(G.transition(E,third,world,{type:'gadget',gadget:'archive'}).error,/relic charge/);
 assert(G.transition(E,third,world,{type:'recharge'}).error);
 const charged=G.clone(third);charged.techs.push('electricity');charged.gold=20;const r=go(E,charged,{type:'recharge'});assert.equal(G.travelerStatus(r).charge,2);assert.equal(r.gold,0);
})
test('future echo recovers only real research in an alternate branch, preserving its snapshot',()=>{
 let a=G.newArchive();const past=G.current(a);let future=G.clone(past);future.turn=2;future.techs.push('irrigation');a=G.commit(a,G.freeze(future),true);a=G.fork(a,0,0);
 assert(G.echoOptions(a).some(x=>x.tech==='irrigation'));assert(G.recoverEcho(E,a,'electricity',0).error);
 let recovered=G.recoverEcho(E,a,'irrigation',0);assert.equal(recovered.error,'');assert(recovered.state.techs.includes('irrigation'));assert.equal(G.travelerStatus(recovered.state).charge,4);assert.equal(G.travelerStatus(past).charge,6);assert.equal(a.branches[0].history.at(-1),future);
 a=G.commit(a,recovered.state);assert(G.recoverEcho(E,a,'irrigation',0).error);
})
test('known-only movement never transits undiscovered hexes',()=>{
 let s=G.clone(state()),u=s.units.find(u=>u.type==='scout'),neighbor=G.adjacent(u.tile)[0];s.explored=[u.tile];
 assert(G.transition(E,s,world,{type:'move',unit:u.id,tile:neighbor,knownOnly:true}).error);
 s.explored.push(neighbor);let r=G.transition(E,s,world,{type:'move',unit:u.id,tile:neighbor,knownOnly:true});assert.equal(r.error,'');assert.deepEqual(r.motion.tiles,[u.tile,neighbor])
})

test('field journal is optional, milestone-based and does not reveal future events',()=>{const s=state();assert.equal(G.loreNotes(s).length,1);const t=G.clone(s);t.techs.push('electricity');assert(G.loreNotes(t).some(n=>n.title==='The first spark'));assert.equal(G.loreNotes(s).length,1)})

test('landing starts with settler and Atlas; founding begins production and creates auto scout',()=>{
 let s=G.newLanding();assert.equal(s.cities.length,0);assert.equal(s.units.length,2);const hero=s.units.find(u=>u.type==='traveler'),settler=s.units.find(u=>u.type==='settler');assert.equal(G.travelerStatus(s).anchor.id,hero.id);assert(G.transition(E,s,world,{type:'turn'}).error);s=go(E,s,{type:'settle',unit:settler.id});assert.equal(s.cities.length,1);assert.equal(s.cities[0].project,'builder');assert.equal(s.landing,false);assert(s.units.some(u=>u.type==='scout'));assert(!G.availableProject(s,s.cities[0],'traveler'))
})
test('belief evidence affects yields, not worldview; values, relics, and throne are game state',()=>{
 let s=state(),base=G.economy(E,s,world,s.cities[0]);s=go(E,s,{type:'worldview',key:'atheist'});assert.deepEqual(G.economy(E,s,world,s.cities[0]),base);s=go(E,s,{type:'worldview',key:'spiritual'});assert.deepEqual(G.economy(E,s,world,s.cities[0]),base);s=go(E,s,{type:'value',key:'inquiry'});assert.equal(G.economy(E,s,world,s.cities[0]).science,base.science+1);s=G.clone(s);s.science=5;s=go(E,s,{type:'claim',key:'rain'});s=go(E,s,{type:'examine'});assert.equal(G.society(s).claim.tested,true);assert.equal(G.economy(E,s,world,s.cities[0]).prod,base.prod-1);s=go(E,s,{type:'discard-claim'});assert.equal(G.economy(E,s,world,s.cities[0]).prod,base.prod);s=G.clone(s);s.cities[0].pop=3;s.relics=['astrolabe'];s=go(E,s,{type:'upgrade-throne'});assert.equal(G.society(s).throne,1)
})

test('Atlas awakens nearby known gates exactly once and renews finite relic power',()=>{
 let s=G.clone(G.newLanding()),hero=s.units.find(u=>u.type==='traveler'),site=world.find(t=>t.site);assert(site);hero.tile=site.i;s.explored.push(site.i);s.traveler.charge=1;
 const old=G.clone(s),out=go(E,s,{type:'attune-gate',tile:site.i,unit:hero.id});assert.equal(out.traveler.charge,3);assert.equal(out.science,old.science+4);assert.equal(out.units.find(u=>u.id===hero.id).mp,old.units.find(u=>u.id===hero.id).mp-1);assert(out.attunedGates.includes(site.i));assert(G.transition(E,out,world,{type:'attune-gate',tile:site.i}).error);assert(!old.attunedGates)
})
test('cohesion has a small material effect independently of worldview',()=>{const s=G.clone(state()),c=s.cities[0],base=G.economy(E,s,world,c);s.society={...G.society(s),cohesion:90};assert.equal(G.economy(E,s,world,c).prod,base.prod+1);s.society.cohesion=30;assert.equal(G.economy(E,s,world,c).food,base.food-1)})

test('historical rulers are seeded uniquely and their faction identities persist',()=>{
 const a=G.newLanding(824199),b=G.newLanding(824199);
 assert.deepEqual(a.rivals.map(r=>r.leaderId),b.rivals.map(r=>r.leaderId));
 assert.equal(new Set(a.rivals.map(r=>r.leaderId)).size,3);
 for(const r of a.rivals){assert.equal(r.name,G.LEADERS[r.leaderId].civilization);assert.equal(r.focus,G.LEADERS[r.leaderId].focus);assert.equal(r.cities[0].name,G.LEADERS[r.leaderId].capital)}
 assert.equal(state().rivals[0].name,'Aster') // old campaign fixture unchanged
})
test('all historical patrons have different actual economy or combat effects and unique unit names',()=>{
 const original=state(),c=original.cities[0],base=G.economy(E,original,world,c);const names=new Set();
 for(const [key,l] of Object.entries(G.LEADERS).filter(([k])=>rulerInRoster(null,k))){
  const s=go(E,original,{type:'choose-patron',key});assert.equal(s.leaderId,key);assert(G.transition(E,s,world,{type:'choose-patron',key:'sejong'}).error);
  assert.equal(G.projectTitle(s,l.unit.base),l.unit.name);names.add(l.unit.name);
  let fake={type:l.unit.base,variant:key,mp:1,hp:100,tile:c.tile};
  if(l.unit.mp)assert.equal(G.movement(fake),G.movement({type:l.unit.base})+l.unit.mp);
  if(l.unit.attack)assert.equal(G.combatStats(fake).attack,G.MILITARY[l.unit.base].attack+l.unit.attack);
  if(l.unit.defense)assert.equal(G.combatStats(fake).defense,G.MILITARY[l.unit.base].defense+l.unit.defense);
  const e=G.economy(E,s,world,c);if(key==='hatshepsut')assert.equal(e.prod,base.prod+1);if(key==='ashoka')assert.equal(e.science,base.science+1);if(key==='mansa')assert.equal(e.gold,base.gold+2);if(key==='sejong')assert.equal(e.science,base.science+2);if(key==='qin')assert.equal(e.prod,base.prod+2);
 }
 assert.equal(names.size,Object.keys(G.LEADERS).filter(k=>rulerInRoster(null,k)).length)
})
test('historic signature units are actually trained with their variant and CPU uses same economic rule',()=>{
 let s=go(E,state(),{type:'choose-patron',key:'qin'}),c=s.cities[0];s=G.clone(s);s.cities[0].project='warrior';s.cities[0].production=100;
 s=go(E,s,{type:'turn'});const guard=s.units.find(u=>u.type==='warrior');assert(guard);assert.equal(guard.variant,'qin');assert.equal(G.unitTitle(guard),'Imperial guard');
 let x=G.clone(G.newLanding()),r=x.rivals[0];r.leaderId='sejong';const perspective=G.rivalPerspective(x,0),base=G.economy(E,{...perspective,leaderId:null},world,perspective.cities[0]);assert.equal(G.economy(E,perspective,world,perspective.cities[0]).science,base.science+2)
})

test('work priorities change actual tile choices, growth estimate agrees with Sprout',()=>{
 let s=G.clone(state());s.cities[0].pop=1;const c=s.cities[0];const base=G.economy(E,s,world,c);
 let g=go(E,s,{type:'work-policy',city:c.id,key:'growth'});let i=go(E,s,{type:'work-policy',city:c.id,key:'industry'});
 assert.equal(g.cities[0].workPolicy,'growth');assert.equal(i.cities[0].workPolicy,'industry');
 const a=G.economy(E,g,world,g.cities[0]),b=G.economy(E,i,world,i.cities[0]);assert(a.food>=b.food||b.prod>=a.prod);assert(G.transition(E,s,world,{type:'work-policy',city:c.id,key:'bogus'}).error);
 const eta=G.growthEstimate(E,c,base.food);let stock=c.food;if(eta.turns){for(let t=1;t<=eta.turns;t++){let [pop,f]=E.run('growth',[base.food,stock,c.pop]);assert.equal(pop>c.pop,t===eta.turns);stock=f}}
 assert(G.growthEstimate(E,{...c,pop:12},base.food).capped)
})

test('awakened gates reward ongoing empire science, capped at four',()=>{let s=G.clone(state());s.research=null;s.attunedGates=[1,2,3,4,5];assert.equal(G.gateScience(s),4);const expected=s.science+s.cities.reduce((n,c)=>n+G.economy(E,s,world,c).science,0)+4;let n=go(E,s,{type:'turn'});assert.equal(n.science,expected);assert.equal(G.gateScience(G.newLanding()),0)})

test('first landing and all snapshot branches are machine-internable without undefined fields',()=>{const a=G.newArchive(824199,true);assert.doesNotThrow(()=>E.intern(a));const s=G.current(a);assert.equal(s.units.every(u=>!Object.hasOwn(u,'home')),true);const next=go(E,s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.doesNotThrow(()=>E.intern(G.commit(a,next)));assert(next.units.every(u=>Number.isInteger(u.home)))})
test('new journeys have reproducible varied years and regions while legacy maps are unchanged',()=>{
 const seeds=Array.from({length:48},(_,i)=>824199+i*1229),arrivals=seeds.map(seed=>G.arrivalForSeed(seed));
 assert(new Set(arrivals.map(a=>a.region)).size>=10);assert(new Set(arrivals.map(a=>a.year)).size>=40);
 for(const seed of seeds){const s=G.newLanding(seed);assert.deepEqual(s.arrival,G.arrivalForSeed(seed));const map=G.makeMap(seed,s.arrival.region);assert(!['water','mountain'].includes(map[G.originTile(s)].terrain));assert.doesNotThrow(()=>E.intern(G.newArchive(seed,true)));assert.equal(G.campaignYear(s),s.arrival.year)}
 assert.equal(G.formatYear(-1200),'1200 BCE');assert.equal(G.formatYear(1200),'1200 CE');assert.deepEqual(G.makeMap(824199,null),G.makeMap(824199));
 assert.notDeepEqual(G.makeMap(824199,'andes').map(t=>t.terrain),G.makeMap(824199,'mekong').map(t=>t.terrain))
})
test('Atlas seeks only known gates using actual movement and can awaken once close',()=>{
 let s=G.clone(G.newLanding()),h=s.units.find(u=>u.type==='traveler'),site=world.find(t=>t.site&&G.distance(h.tile,t.i)>3);assert(site);
 s.explored=s.explored.filter(i=>i!==site.i);s.explored=s.explored.filter(i=>!world[i].site);assert.equal(G.heroJourneyOrder(E,s,world),null);
 s.explored=world.map(t=>t.i);const path=G.path(E,s,world,h.tile,site.i);assert(path?.length>=2);let order=G.heroJourneyOrder(E,s,world);assert(order);assert.equal(order.unit,h.id);assert.equal(order.type,'move');assert(order.knownOnly);let next=go(E,s,order);assert(next.units.find(u=>u.id===h.id).mp<h.mp);
 s=G.clone(s);h=s.units.find(u=>u.type==='traveler');h.tile=site.i;order=G.heroJourneyOrder(E,s,world);assert.equal(order.type,'attune-gate');next=go(E,s,order);assert(next.attunedGates.includes(site.i))
})

test('arrival objectives are optional, regional, and award once through ordinary play',()=>{
 const seed=Array.from({length:60},(_,i)=>824199+i*1009).find(n=>['nile','indus','mesopotamia','mekong'].includes(G.arrivalForSeed(n).region));assert(seed);let s=G.newLanding(seed),m=G.makeMap(seed,s.arrival.region);assert.equal(G.arrivalQuest(s,m).goal,'farm');assert(!G.arrivalQuest(s,m).complete);
 const goLocal=(a,order)=>{let r=G.transition(E,a,m,order);assert.equal(r.error,'');return r.state};
 s=goLocal(s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});s=G.clone(s);const c=s.cities[0],id=s.nextId++;s.units.push({id,type:'builder',home:c.id,tile:c.tile,mp:2});const before=G.clone(s);
 s=goLocal(s,{type:'improve',unit:id});assert(s.arrivalQuestRewarded);assert.equal(s.gold,before.gold+6);assert.equal(s.science,before.science+3);assert(G.arrivalQuest(s,m).claimed);const next=goLocal(s,{type:'research',tech:'irrigation'});assert.equal(next.gold,s.gold);assert.equal(next.science,s.science);assert.equal(G.arrivalQuest(state(),world),null)
})

test('literary gateway expeditions require real proximity, one charge and movement; choice is permanent',()=>{
 let s=G.clone(G.newLanding()),hero=s.units.find(u=>u.type==='traveler'),site=world.find(t=>t.site);
 hero.tile=site.i;s.explored.push(site.i);s.traveler.charge=5;
 assert.equal(G.expeditionOptions(s,world).length,0);
 s=go(E,s,{type:'attune-gate',unit:hero.id,tile:site.i});const g=G.expeditionOptions(s,world)[0];assert(g);assert(G.DIMENSIONS.length>=12);
 const pre=G.clone(s),p=g.world.choices[0];const r=go(E,s,{type:'expedition',tile:g.tile,choice:0});
 assert.equal(r.science,pre.science+p.science);assert.equal(r.gold,pre.gold+p.gold);assert.equal(r.traveler.charge,pre.traveler.charge-1);assert.equal(r.units.find(u=>u.id===hero.id).mp,0);assert.equal(r.units.find(u=>u.id===hero.id).tile,site.i);assert.equal(r.expeditions[0].artifact,p.artifact);assert.equal(pre.expeditions,undefined);assert.doesNotThrow(()=>E.intern(r));
 const retry=G.clone(r);retry.units.find(u=>u.id===hero.id).mp=3;assert(G.transition(E,retry,world,{type:'expedition',tile:g.tile,choice:1}).error);
 const alt=go(E,pre,{type:'expedition',tile:g.tile,choice:1});assert.notDeepEqual(alt.expeditions,r.expeditions);
 const distant=G.clone(pre);distant.units.find(u=>u.id===hero.id).tile=world.find(t=>G.distance(t.i,site.i)>4).i;assert(G.transition(E,distant,world,{type:'expedition',tile:g.tile,choice:0}).error);
})
import {figureBounds,figureLayout} from './map-view.js';
test('miniatures with differing art padding share foot position and visible height',()=>{
 const a=new Uint8ClampedArray(20*20*4),b=new Uint8ClampedArray(20*20*4);
 for(let y=2;y<17;y++)for(let x=4;x<9;x++)a[(y*20+x)*4+3]=255;
 for(let y=6;y<15;y++)for(let x=11;x<15;x++)b[(y*20+x)*4+3]=255;
 const ba=figureBounds(a,20,20),bb=figureBounds(b,20,20),la=figureLayout(ba,100),lb=figureLayout(bb,100);
 assert.equal(la.height,lb.height);assert.equal(la.height,84);
 for(const [bounds,l] of [[ba,la],[bb,lb]]){assert(Math.abs(l.top+(bounds.y+bounds.h)*l.scale)<1e-10);assert(Math.abs(l.height-bounds.h*l.scale)<1e-10)}
 assert(figureLayout(ba,100,true).height>la.height);
})

import {HOME_SCENES,HOME_TAGLINES,nextHomeScene,homeSceneForWorld} from './home-art.js';
test('home art has twenty-three distinct assets, no immediate repeats, and no world changes',()=>{
 assert.equal(HOME_SCENES.length,23);assert.equal(HOME_TAGLINES.length,3);
 assert.equal(new Set(HOME_SCENES.map(s=>s.file)).size,HOME_SCENES.length);
 for(const s of HOME_SCENES){assert(fs.existsSync(new URL('art/'+s.file.split('?')[0],import.meta.url)));assert(s.portal.every(x=>x>=0&&x<=100))}
 assert.equal(homeSceneForWorld('porcelain').file,'home-porcelain-v165.webp');assert.equal(homeSceneForWorld('farther').file,'home-farther-v165.webp');assert.equal(homeSceneForWorld('ravenna').file,'home-ravenna-v175.webp');assert.equal(homeSceneForWorld('twain-court').file,'home-twain-v175.webp');assert.equal(homeSceneForWorld('twain-court').faceX,72);assert.equal(homeSceneForWorld('eloi'),null);
 for(let previous=0;previous<HOME_SCENES.length;previous++){const choices=Array.from({length:100},(_,i)=>nextHomeScene(previous,i/100));assert.equal(new Set(choices).size,HOME_SCENES.length-1);assert(!choices.includes(previous));}
})

test('extended campaign has five attainable paths, old campaigns remain compatible, earned victory allows free play',()=>{
 const seed=824199;let s=G.clone(G.newWorld(seed));assert.equal(G.campaignProgress(E,s,world).length,3);
 const before=G.clone(s);s=go(E,s,{type:'extend-campaign'});assert.equal(s.campaign.version,2);assert.deepEqual(s.cities,before.cities);assert.equal(G.campaignProgress(E,s,world).length,5);assert.equal(G.newLanding(seed).campaign.version,2);
 const setup=()=>{let q=G.clone(s);q.cities.push({...q.cities[0],id:70,name:'Harbour',tile:G.id(10,9),buildings:[]},{...q.cities[0],id:71,name:'Haven',tile:G.id(4,9),buildings:[]});q.score=G.score(E,q);return q};
 let c=setup();c.rivals.forEach(r=>r.defeated=true);assert.equal(G.campaignOutcome(E,c,world),'Conquest victory');
 c=setup();c.cities[0].buildings.push('celestial');assert.equal(G.campaignOutcome(E,c,world),'Celestial victory');
 c=setup();c.rivals.forEach(r=>r.treaty=true);c.gold=190;c.techs=['navigation'];assert.equal(G.campaignOutcome(E,c,world),'Federation victory');
 c=setup();c.techs=['irrigation','masonry','writing','sailing','currency'];c.expeditions=G.DIMENSIONS.slice(0,3).map(w=>({world:w.id,artifact:w.choices[0].artifact,tile:0,choice:0,turn:1}));assert.equal(G.campaignOutcome(E,c,world),'Gateway victory');
 c=setup();c.techs=['irrigation','masonry','writing','sailing','currency'];c.cities[0].buildings=['canal','greatlibrary','aqueduct','observatory'];c.cities.forEach(city=>city.pop=6);c.score=G.score(E,c);assert.equal(G.campaignOutcome(E,c,world),'Heritage victory');
 let old=G.clone(c);delete old.campaign;assert.equal(G.campaignOutcome(E,old,world),'Prestige victory');
 c.turn=119;c.techs=[];c.cities[0].buildings=[];c.score=150;assert.equal(G.campaignOutcome(E,c,world),'');c.turn=120;c.rivals.forEach(r=>r.score=20);assert.equal(G.campaignOutcome(E,c,world),'Prestige victory · Era completed');
 let final=G.clone(s);final.victory='Federation victory';const continued=go(E,final,{type:'continue-campaign'});assert.equal(continued.victory,'');assert.equal(continued.campaign.achieved,'Federation victory');assert.equal(continued.campaign.freeplay,true);assert.equal(G.campaignOutcome(E,continued,world),'');
 const full=setup();full.rivals.forEach(r=>{r.treaty=true;r.units=[];r.cities[0].project='granary'});full.gold=200;full.techs=['navigation'];const won=go(E,full,{type:'turn'});assert.equal(won.victory,'Federation victory');assert.equal(go(E,won,{type:'continue-campaign'}).campaign.freeplay,true)
})

import {openBadgeSlot} from './map-view.js';
import {RESOURCES,UNIT_MARKERS} from './map-symbols.js';
test('map annotations stay inside their own hex and avoid city banners even at low zoom',()=>{
 const obstacles=[{x:75,y:76,w:50,h:17},{x:90,y:97,w:12,h:12}];
 const p=openBadgeSlot(100,100,22,8,95,104,obstacles);assert(p);
 for(const o of obstacles)assert(!(p.x+p.br+1>o.x&&p.x-p.br-1<o.x+o.w&&p.y+p.br+1>o.y&&p.y-p.br-1<o.y+o.h));
 for(let j=0;j<6;j++){const [ax,ay,bx,by]=hexEdge(100,100,22,j);assert(Math.abs((bx-ax)*(p.y-ay)-(by-ay)*(p.x-ax))/Math.hypot(bx-ax,by-ay)>=p.br+2-1e-8)}
 assert.equal(openBadgeSlot(100,100,22,8,95,104,[{x:40,y:40,w:120,h:120}]),null);
 assert.equal(Object.keys(UNIT_MARKERS).length,28);assert.equal(UNIT_MARKERS['field-physician'][0],'✚');assert.equal(new Set(Object.values(UNIT_MARKERS).map(v=>v[0])).size,Object.keys(UNIT_MARKERS).length);
 assert.deepEqual(Object.keys(RESOURCES),['grain','ore','gems','fish'])
})

import {ATLAS_SCENES,atlasMoments} from './atlas-scenes.js';
test('illustrated Atlas moments follow actual accomplishments and every asset exists',()=>{
 const s=G.clone(G.newLanding(824200));assert.equal(atlasMoments(s).length,0);
 const settled=go(E,s,{type:'settle',unit:s.units.find(u=>u.type==='settler').id});assert.deepEqual(atlasMoments(settled),['foundation']);const q=G.clone(settled);q.attunedGates=[world.find(t=>t.site).i];q.techs=['masonry'];q.rivals[0].treaty=true;q.cities[0].buildings=['canal'];q.victory='Celestial victory';assert.equal(atlasMoments(q).length,6);
 for(const scene of Object.values(ATLAS_SCENES))assert(fs.existsSync(new URL('art/'+scene.file,import.meta.url)))
})

test('veteran ranks are earned by actual attacks and persist for both armies',()=>{
 let s=G.clone(state()),u={id:s.nextId++,type:'warrior',tile:s.cities[0].tile,mp:2,hp:100,xp:2};s.units.push(u);
 const target={id:s.nextId++,type:'archer',tile:G.adjacent(u.tile)[0],mp:2,hp:100,xp:2};s.rivals[0].units.push(target);s.rivals[0].war=true;
 const order={type:'attack',unit:u.id,target:target.id,rival:0,kind:'unit'};
 const t=G.combatTargets(s,u).find(x=>x.id===target.id),preview=G.attackPreview(s,world,u,t,E),n=go(E,s,order);
 assert.equal(preview.xpGain,2);const promoted=n.units.find(x=>x.id===u.id),defender=n.rivals[0].units.find(x=>x.id===target.id);
 assert.equal(promoted.xp,4);assert.equal(defender.xp,3);assert.equal(G.veteranRank(promoted,E),1);assert.equal(G.veteranName(promoted),'Seasoned');assert.equal(G.combatStats(promoted,E).attack,37);assert.equal(G.combatStats(promoted,E).defense,32);
 assert.equal(G.combatStats(defender,E).attack,39);assert.equal(s.units.find(x=>x.id===u.id).xp,2);
 assert.equal(G.veteranRank(JSON.parse(JSON.stringify(promoted))),1);assert.equal(G.veteranAward({xp:11},true,true,E),12);
 assert.equal(G.veteranAward({xp:11},true,true),12);assert.deepEqual(G.combatStats({type:'archer',xp:10},E),G.combatStats({type:'archer',xp:10}));
});
test('a survivor gains kill XP; old save units without experience start as recruits',()=>{
 const s=G.clone(state()),u={id:s.nextId++,type:'warrior',tile:s.cities[0].tile,mp:2,hp:100};s.units.push(u);
 const t={id:s.nextId++,type:'archer',tile:G.adjacent(u.tile)[0],mp:2,hp:1};s.rivals[0].units.push(t);s.rivals[0].war=true;
 const preview=G.attackPreview(s,world,u,G.combatTargets(s,u).find(v=>v.id===t.id),E);assert.equal(preview.xpGain,4);
 const next=go(E,s,{type:'attack',unit:u.id,target:t.id,rival:0,kind:'unit'});assert.equal(next.units.find(v=>v.id===u.id).xp,4);assert(!next.rivals[0].units.some(v=>v.id===t.id));
 assert.equal(G.veteranXP(u),0);assert.equal(G.veteranRank(u,E),0);assert.equal(G.veteranName(u),'Recruit');
});

test('four explicit trade pacts change real city yields and both factions share the pact',()=>{
 const base=G.clone(state()),city=base.cities[0];city.buildings=['market','granary','library'];base.techs=['navigation','currency'];base.rivals[0].cities[0].tile=G.adjacent(city.tile)[0];base.rivals[0].units=[];base.explored=[...new Set([...base.explored,base.rivals[0].cities[0].tile])];
 base.gold=30;const no=G.economy(E,base,world,city);
 for(const [kind,expected] of [['standard',[0,0,3,0]],['commerce',[0,0,4,0]],['knowledge',[0,0,2,2]],['provision',[3,0,2,0]]]){
  const n=go(E,base,{type:'trade',rival:0,kind});assert.equal(n.gold,18);assert.equal(G.treatyKind(n.rivals[0]),kind);assert.equal(n.rivals[0].tradeSince,base.turn);assert.deepEqual(n.units,base.units);assert.equal(base.rivals[0].treaty,false);
  assert.deepEqual(G.treatyReport(E,n,kind),expected);const after=G.economy(E,n,world,n.cities[0]);assert.deepEqual([after.food-no.food,after.prod-no.prod,after.gold-no.gold,after.science-no.science],[expected[0],expected[1]+1,expected[2],expected[3]+1]);
  const perspective=G.rivalPerspective(n,0);assert.equal(G.treatyKind(perspective.rivals[0]),kind);assert(G.activeTreaty(perspective.rivals[0]));assert.equal(G.goldenAgeStatus(n).remaining,5);assert.equal(G.goldenAgeStatus(perspective).remaining,5);
  assert.deepEqual(G.treatyYield(null,n,n.cities[0],kind),expected);
 }
});
test('renegotiation costs gold, respects cooldown, detaches income on war and preserves legacy treaty',()=>{
 let base=G.clone(state()),c=base.cities[0];base.rivals[0].treaty=true;base.rivals[0].tradeType='commerce';base.rivals[0].tradeSince=base.turn;base.gold=30;base.explored.push(base.rivals[0].cities[0].tile);
 assert(G.transition(E,base,world,{type:'renegotiate',rival:0,kind:'knowledge'}).error);
 base.turn+=5;const next=go(E,base,{type:'renegotiate',rival:0,kind:'knowledge'});assert.equal(next.gold,24);assert.equal(G.treatyKind(next.rivals[0]),'knowledge');assert.equal(G.treatyKind(base.rivals[0]),'commerce');
 assert(G.transition(E,next,world,{type:'renegotiate',rival:0,kind:'provision'}).error);
 const war=go(E,next,{type:'war',rival:0});assert(!G.activeTreaty(war.rivals[0]));assert.deepEqual(G.treatyIncome(E,war,war.cities[0]),[0,0,0,0]);assert.equal(war.rivals[0].tradeType,undefined);
 const legacy=G.clone(base);delete legacy.rivals[0].tradeType;assert.equal(G.treatyKind(legacy.rivals[0]),'standard');assert.deepEqual(G.treatyYield(E,legacy,c,'standard'),[0,0,2,0]);
});

test('production and research ETA use actual rule behavior and never invent income',()=>{
 assert.deepEqual(G.projectEstimate(E,3,4,15),{turns:3,left:12,stalled:false});
 assert.deepEqual(G.projectEstimate(E,15,0,15),{turns:1,left:0,stalled:false});
 assert.deepEqual(G.projectEstimate(E,0,0,15),{turns:null,left:15,stalled:true});
 assert.equal(G.projectEstimate(E,0,1,200,5).beyond,5);
 assert.deepEqual(G.researchEstimate(2,0,10),{left:8,turns:null,stalled:true});
 assert.deepEqual(G.researchEstimate(10,0,10),{left:0,turns:1,stalled:false});
 assert.equal(G.researchEstimate(4,3,10).turns,2);
});
test('growth forecasts distinguish stalled and longer-horizon growth',()=>{
 const capped=G.growthEstimate(E,{pop:12,food:20},10);assert(capped.capped);
 const stalled=G.growthEstimate(E,{pop:5,food:0},0);assert(stalled.stalled);
 const slow=G.growthEstimate(E,{pop:11,food:0},23,5);assert.equal(slow.beyond,5);assert(!slow.stalled);
});

test('city queue completes in order with exact production overflow and frozen snapshots',()=>{
 let s=G.clone(state()),c=s.cities[0];s.rivals.forEach(r=>{r.units=[];r.defeated=true});s.campaign={version:2,freeplay:true,turnLimit:120};s.cities[0].project='scout';s.cities[0].production=25;
 let a=go(E,s,{type:'queue-project',city:c.id,project:'builder'});a=go(E,a,{type:'queue-project',city:c.id,project:'scout'});
 assert.deepEqual(G.queuedProjects(a.cities[0]),['builder','scout']);assert.deepEqual(G.queuedProjects(s.cities[0]),[]);
 const rate=G.economy(E,a,world,a.cities[0]).prod,pred=G.queueForecast(E,a.cities[0],rate);
 assert.equal(pred[0].turns,1);let n=go(E,a,{type:'turn'});
 assert.equal(n.cities[0].project,'builder');assert.equal(n.cities[0].production,25+rate-G.PROJECTS.scout.cost);
 assert.deepEqual(G.queuedProjects(n.cities[0]),['scout']);assert(Object.isFrozen(n.cities[0].queue));assert.equal(a.cities[0].project,'scout');
 n=go(E,n,{type:'turn'});assert.equal(n.cities[0].project,'scout');assert.equal(n.units.filter(u=>u.type==='builder').length,2)
});
test('queued unique projects reserve wonders, reject duplicate buildings and allow reorder/remove',()=>{
 let s=G.clone(state()),c=s.cities[0];s.techs=['sailing','irrigation','writing','masonry'];s.cities.push({...c,id:800,tile:G.id(10,10),name:'Haven',project:'scout',buildings:[]});
 let n=go(E,s,{type:'queue-project',city:c.id,project:'granary'});
 assert(G.transition(E,n,world,{type:'queue-project',city:c.id,project:'granary'}).error);
 n=go(E,n,{type:'queue-project',city:c.id,project:'greatlibrary'});
 assert(!G.availableProject(n,n.cities[1],'greatlibrary'));
 n=go(E,n,{type:'queue-up',city:c.id,index:1});assert.deepEqual(G.queuedProjects(n.cities[0]),['greatlibrary','granary']);
 n=go(E,n,{type:'queue-remove',city:c.id,index:0});assert(G.availableProject(n,n.cities[1],'greatlibrary'));
 n=go(E,n,{type:'project',city:c.id,project:'granary'});assert.deepEqual(G.queuedProjects(n.cities[0]),[]);
});
test('production forecast recognizes repeat unit completion and never mutates the queue',()=>{
 let s=G.clone(state()),c=s.cities[0];c.production=30;c.queue=['scout','builder'];c.project='scout';
 const r=G.forecastDevelopment(E,s,world,[],1);assert.equal(r.deadlines[c.id+':scout'],1);assert.equal(r.state.cities[0].project,'scout');
 assert.deepEqual(c.queue,['scout','builder']);assert.deepEqual(r.state.cities[0].queue,['builder']);
});

test('planning a far discovery automatically schedules real prerequisites and preserves old states',()=>{
 const s=state(),old=G.clone(s);assert.deepEqual(G.researchPath(s,'astronomy'),['writing','architecture','astronomy']);
 const a=go(E,s,{type:'plan-research',tech:'astronomy'});
 assert.equal(a.research,'irrigation');assert.deepEqual(G.queuedResearch(a),['writing','architecture','astronomy']);assert.deepEqual(s,old);
 assert(G.transition(E,a,world,{type:'plan-research',tech:'astronomy'}).error);
 let b=G.clone(a);b.science=200;b.campaign={version:2,freeplay:true,turnLimit:120};b.rivals.forEach(r=>{r.units=[];r.defeated=true});
 const start=b.science;for(const [finished,next] of [['irrigation','writing'],['writing','architecture'],['architecture','astronomy'],['astronomy',null]]){
  const n=go(E,b,{type:'turn'});assert(n.techs.includes(finished));assert.equal(n.research,next);assert.equal(n.techs.length,b.techs.length+1);b=n;
 }
 assert.deepEqual(G.queuedResearch(b),[]);assert(b.science<start);assert(Object.isFrozen(a.researchQueue))
});
test('research plans survive retargeting, reconcile dependencies and clear without losing science',()=>{
 let a=go(E,state(),{type:'plan-research',tech:'astronomy'});
 a=go(E,a,{type:'research',tech:'masonry'});assert.equal(a.research,'masonry');
 assert.deepEqual(G.queuedResearch(a),['irrigation','writing','architecture','astronomy']);
 a=go(E,a,{type:'plan-research',tech:'electricity'});assert.deepEqual(G.queuedResearch(a).slice(-3),['currency','steam','electricity']);
 a=go(E,a,{type:'remove-research-plan',tech:'writing'});assert.deepEqual(G.queuedResearch(a),['irrigation','currency','steam','electricity']);
 const b=go(E,a,{type:'clear-research-plan'});assert.equal(b.research,'masonry');assert.equal(b.science,a.science);assert.deepEqual(G.queuedResearch(b),[]);
});
test('research plan ETA models research cost, overflow, and one completion per turn',()=>{
 let s=G.clone(go(E,state(),{type:'plan-research',tech:'astronomy'}));s.science=10;
 const p=G.researchPlanForecast(E,s,7);assert.deepEqual(p.map(q=>[q.tech,q.turns]),[['irrigation',1],['writing',5],['architecture',9],['astronomy',15]]);
 s.science=200;assert.deepEqual(G.researchPlanForecast(E,s,0).map(q=>q.turns),[1,2,3,4]);
 s.science=0;assert(G.researchPlanForecast(E,s,0).every(q=>q.turns===null));
 const q=G.clone(s);q.science=200;const sim=G.forecastDevelopment(E,q,world,[],4);assert.deepEqual(sim.state.techs,['irrigation','writing','architecture','astronomy']);assert.deepEqual(q.researchQueue,['writing','architecture','astronomy']);
});

test('historical research eras are independent of cost and arrival date',()=>{
 const s=G.clone(state());s.techs=['writing','architecture','astronomy','printing'];
 const eras=G.technologyEras(s);assert.equal(eras.reduce((sum,e)=>sum+e.total,0),G.TECHS.length);
 assert.deepEqual(eras.map(e=>[e.id,e.known]),[['foundations',1],['classical',2],['renaissance',1],['industrial',0],['modern',0]]);
 assert.equal(G.TECHS.find(t=>t.id==='astronomy').era,'classical');
 assert.deepEqual(G.researchPath(state(),'printing'),['writing','printing']);
 assert.deepEqual(G.researchPath(state(),'sanitation'),['writing','architecture','sanitation']);
});
test('new era infrastructure makes worked deposits, libraries, and population meaningful',()=>{
 const s=G.clone(state()),c=s.cities[0];
 c.pop=5;c.buildings=['library'];s.techs=['masonry','metallurgy','irrigation','writing','printing','architecture','sanitation'];
 const local=world.map(t=>({...t})),ore=G.adjacent(c.tile)[0];local[ore].terrain='hill';local[ore].resource='ore';s.improvements[ore]='mine';
 const before=G.economy(E,s,local,c);assert(before.worked.includes(ore));
 assert(G.availableProject(s,c,'foundry'));assert(!G.availableProject(state(),state().cities[0],'foundry'));
 c.buildings.push('foundry','press','waterworks');let after=G.economy(E,s,local,c);
 assert.deepEqual([after.food-before.food,after.prod-before.prod,after.gold-before.gold,after.science-before.science],[3,4,2,5]);
 const earlier=G.clone(s);earlier.cities[0].pop=4;
 let low=G.economy(E,earlier,local,earlier.cities[0]);earlier.cities[0].buildings=earlier.cities[0].buildings.filter(k=>k!=='waterworks');
 assert.equal(low.gold,G.economy(E,earlier,local,earlier.cities[0]).gold);
 c.buildings.push('archive');assert.equal(G.economy(E,s,local,c).science,after.science+3);
 const newer={...c,id:999,name:'Second',tile:G.id(3,10),buildings:[]};s.cities.push(newer);let x=G.economy(E,s,local,newer);c.buildings.pop();assert.equal(x.science,G.economy(E,s,local,newer).science+1);
});
test('both current and legacy rule sources execute era infrastructure, including completed queues',async()=>{
 const e=await createEngine(src);e.replaceSource(src.split('-- Separate era specializations:')[0]);
 assert.deepEqual(e.runPolicy('era-yield',[8,5,3,2,1,2,1,1,1,5,1]),[11,11,5,10]);
 let s=G.clone(state());s.techs=['masonry','metallurgy'];s.cities[0].project='foundry';s.cities[0].production=G.PROJECTS.foundry.cost;
 const after=go(e,s,{type:'turn'});assert(after.cities[0].buildings.includes('foundry'));
 assert.equal(G.economy(e,after,world,after.cities[0]).prod,G.economy(E,after,world,after.cities[0]).prod);
});

test('citizen pins are optional, validated, and override automatic priority without mutating history',()=>{
 let s=state(),c=s.cities[0],base=G.economy(E,s,world,c),tile=G.workableTiles(s,world,c).find(k=>!base.worked.includes(k));
 assert.notEqual(tile,undefined);const quote=G.workTilePreview(E,s,world,c,tile);assert.equal(quote.pinned,true);
 let n=go(E,s,{type:'pin-work-tile',city:c.id,tile});assert.deepEqual(n.cities[0].pinnedTiles,[tile]);assert.equal(s.cities[0].pinnedTiles,undefined);
 let actual=G.economy(E,n,world,n.cities[0]);assert.deepEqual(actual.worked,quote.tiles);assert.deepEqual(['food','prod','gold','science'].map(k=>actual[k]-base[k]),quote.delta);
 let other=G.workableTiles(s,world,c).find(k=>k!==tile);assert(G.transition(E,n,world,{type:'pin-work-tile',city:c.id,tile:other}).error);
 assert(G.transition(E,n,world,{type:'pin-work-tile',city:c.id,tile:c.tile}).error);
 n=go(E,n,{type:'work-policy',city:c.id,key:'industry'});assert(G.economy(E,n,world,n.cities[0]).worked.includes(tile));
 let released=go(E,n,{type:'pin-work-tile',city:c.id,tile});assert.deepEqual(released.cities[0].pinnedTiles,[]);
 let cleared=go(E,n,{type:'clear-work-pins',city:c.id});assert.equal(cleared.cities[0].pinnedTiles,undefined);
});
test('worked land pins survive serialization and invalid or duplicate pins cannot exceed workforce',()=>{
 const s=G.clone(state()),c=s.cities[0],tiles=G.workableTiles(s,world,c);c.pinnedTiles=[-1,c.tile,tiles[0],tiles[0],tiles[1]];assert.deepEqual(G.pinnedTiles(s,world,c),[tiles[0]]);
 const a=G.newArchive(),b=G.commit(a,G.freeze(s)),saved=JSON.parse(JSON.stringify(b));assert.deepEqual(G.pinnedTiles(G.current(saved),world,G.current(saved).cities[0]),[tiles[0]]);
});
test('project yield preview matches the actual treasury economy for local and national construction',()=>{
 const s=G.clone(state()),c=s.cities[0];s.techs=['writing','printing'];c.buildings=['library'];
 const local=G.projectBenefit(E,s,world,c,'press');assert.deepEqual(local,{delta:[0,0,0,5],scope:1});
 assert.equal(G.projectBenefit(E,s,world,c,'scout'),null);
 c.buildings.push('press');let c2={...c,id:707,tile:G.id(4,10),buildings:[]};s.cities.push(c2);
 const q=G.projectBenefit(E,s,world,c,'archive');assert.deepEqual(q,{delta:[0,0,0,4],scope:2});
 assert(!c.buildings.includes('archive'));assert.equal(G.projectBenefit(E,s,world,c,'press'),null);
});

test('new leaders use modifiable shared Sprout economy, not hard-coded UI bonuses',async()=>{
 const e=await createEngine(src),s=G.clone(state()),c=s.cities[0];
 const base=G.economy(e,s,world,c);s.leaderId='wu';assert.equal(G.economy(e,s,world,c).science,base.science+1);
 assert.deepEqual(e.runPolicy('leader-yield',['wu',0,false,4,0,0,true,false]),[0,0,1,1]);
 assert.deepEqual(e.runPolicy('leader-yield',['suleiman',0,false,4,0,0,false,true]),[0,3,0,0]);
 assert.deepEqual(e.runPolicy('leader-yield',['nzinga',2,false,4,0,0,false,false]),[1,0,4,0]);
 assert.deepEqual(e.runPolicy('leader-yield',['nzinga',2,true,4,0,0,false,false]),[0,0,4,0]);
 assert.deepEqual(e.runPolicy('leader-yield',['kamehameha',0,false,4,0,5,false,false]),[2,0,2,0]);
 e.replaceSource(src.split('-- National abilities')[0]);assert.deepEqual(e.runPolicy('leader-yield',['wu',0,false,4,0,0,true,false]),[0,0,1,1]);
});

test('six new discoveries unlock six real projects and preserve existing technology paths',()=>{
 const s=G.clone(state()),c=s.cities[0];
 for(const [tech,project] of [['pottery','storehouse'],['mathematics','academy'],['medicine','hospice'],['banking','mint'],['steel','steelworks'],['radio','broadcast']]){
  assert(!G.availableProject(s,c,project));const route=G.researchPath(s,tech);assert.equal(route.at(-1),tech);
  s.techs.push(...route.filter(t=>!s.techs.includes(t)));assert(G.availableProject(s,c,project));
 }
 assert.equal(G.TECHS.length,27+G.ERA_TECHS.length);assert.equal(G.technologyEras(s).at(-1).id,'modern');
 assert.deepEqual(G.researchPath(state(),'radio'),['masonry','currency','steam','electricity','radio']);
});

test('expanded city specialties and national networks use actual worked land and active trade',()=>{
 const s=G.clone(state()),c=s.cities[0];c.pop=5;c.buildings=['library','market','foundry'];
 s.rivals.forEach((r,i)=>{r.treaty=i<2;r.war=false;r.defeated=false});
 const local=world.map(t=>({...t})),[farm,ore]=G.adjacent(c.tile);local[farm].terrain='grass';local[farm].resource='grain';s.improvements[farm]='farm';local[ore].terrain='hill';local[ore].resource='ore';s.improvements[ore]='mine';
 const base=G.economy(E,s,local,c);assert(base.worked.includes(farm));assert(base.worked.includes(ore));
 c.buildings.push('storehouse','academy','hospice','steelworks','mint','broadcast');
 const after=G.economy(E,s,local,c);
 assert.deepEqual(['food','prod','gold','science'].map(k=>after[k]-base[k]),[6,6,6,9]);
 const second={...c,id:987,name:'Harbour',tile:G.id(2,10),buildings:[]};s.cities.push(second);
 let other=G.economy(E,s,local,second);c.buildings=c.buildings.filter(k=>!['mint','broadcast'].includes(k));
 let normal=G.economy(E,s,local,second);assert.deepEqual(['food','prod','gold','science'].map(k=>other[k]-normal[k]),[0,0,5,3]);
});

test('development rule executes under older Sprout source with identical output',async()=>{
 const engine=await createEngine(src);engine.replaceSource(src.split('-- Additional development paths')[0]);
 const args=[8,5,3,2,1,2,1,1,1,5,1,2,1,1,1,2,1];
 assert.deepEqual(engine.runPolicy('development-yield',args),[15,12,9,11]);
 assert.deepEqual(E.runPolicy('development-yield',args),engine.runPolicy('development-yield',args));
});

test('twelve gateway destinations preserve previous gate mappings and new links are unique and deterministic',()=>{
 const legacy={seed:824199,attunedGates:[12,13,14,15,16,17]};
 const earlier=legacy.attunedGates.map(tile=>G.dimensionFor(legacy,tile).id);
 assert.deepEqual(earlier,G.DIMENSIONS.slice(0,6).map((_,i)=>G.DIMENSIONS[(i+824199%6)%6].id));
 const s=G.clone(G.newLanding(824199)),hero=s.units.find(u=>u.type==='traveler'),site=world.find(t=>t.site);
 s.landing=false;s.explored=world.map(t=>t.i);s.attunedGates=[12,13];hero.tile=site.i;hero.mp=3;
 const before=s.attunedGates.map(tile=>G.dimensionFor(s,tile).id);
 const n=go(E,s,{type:'attune-gate',tile:site.i,unit:hero.id});
 assert.deepEqual(s.attunedGates.map(tile=>G.dimensionFor(n,tile).id),before);
 assert(G.DIMENSIONS.slice(6).includes(G.dimensionFor(n,site.i)));
 const roundtrip=JSON.parse(JSON.stringify(n));assert.equal(G.dimensionFor(roundtrip,site.i).id,G.dimensionFor(n,site.i).id);
 assert.deepEqual(n,go(E,s,{type:'attune-gate',tile:site.i,unit:hero.id}));
});
test('new expedition relic affects only capital yields, is actual permanent choice, and retains older rules',async()=>{
 const s=G.clone(G.newLanding(824199)),site=world.find(t=>t.site),hero=s.units.find(u=>u.type==='traveler');s.landing=false;
 s.cities=G.clone(state().cities);s.cities.push({...s.cities[0],id:999,name:'Other',tile:G.id(10,10),buildings:[]});
 hero.tile=site.i;hero.mp=3;s.attunedGates=[site.i];s.gatewayLinks={[site.i]:'laputa'};s.explored=world.map(t=>t.i);
 const income=(state,city)=>G.economy(E,state,world,state.cities[city]);
 const old=income(s,0),oldOther=income(s,1),n=go(E,s,{type:'expedition',tile:site.i,choice:0}),alt=go(E,s,{type:'expedition',tile:site.i,choice:1});
 assert.equal(income(n,0).science,old.science+2);assert.equal(income(alt,0).prod,old.prod+2);assert.equal(income(n,1).science,oldOther.science+1);assert.equal(income(alt,1).prod,oldOther.prod+1);assert.equal(G.goldenAgeStatus(n).remaining,5);
 assert.deepEqual(G.expeditionLegacy(n),[0,0,0,1]);assert.deepEqual(G.expeditionLegacy(alt),[0,1,0,0]);assert.equal(s.expeditions,undefined);
 const legacy=await createEngine(src);legacy.replaceSource(src.split('-- Other-world artifacts')[0]);
 assert.deepEqual(legacy.runPolicy('artifact-yield',[8,5,3,2,1,2,0,1]),[9,7,3,3]);
 assert.equal(legacy.runPolicy('expedition-value',[14,4,0,'science','science']),62);
 assert(G.loreNotes(n).some(q=>q.title==='The worlds between'));
});

test('observatory national science, academy and gate links are real in Sprout, forecast and actual reducer',async()=>{
 const s=G.clone(state());s.campaign={version:2,freeplay:true};s.rivals.forEach(r=>{r.defeated=true;r.units=[];r.cities=[];r.war=false});
 s.cities[0].project=null;s.cities[0].buildings=['academy'];s.cities.push({...s.cities[0],id:92,tile:G.id(10,10),name:'Haven',buildings:[],project:null});s.techs=['masonry','irrigation','writing','architecture','mathematics'];s.research=null;s.attunedGates=[1,2,3];
 const before=s.cities.map(c=>G.economy(E,s,world,c).science);const benefit=G.projectBenefit(E,s,world,s.cities[0],'observatory');assert.equal(benefit.scope,2);assert.equal(benefit.delta[3],6);
 const n=G.clone(s);n.cities[0].buildings.push('observatory');assert.equal(G.gateScience(s,E),3);assert.equal(G.gateScience(n,E),6);assert.equal(G.gateScience(n),6);
 assert.deepEqual(n.cities.map((c,i)=>G.economy(E,n,world,c).science-before[i]),[2,1]);
 const expected=n.science+n.cities.reduce((sum,c)=>sum+G.economy(E,n,world,c).science,0)+6;
 const forecast=G.forecastDevelopment(E,n,world,[],1);const turn=go(E,n,{type:'turn'});assert.equal(forecast.state.science,expected);assert.equal(turn.science,expected);
 const old=await createEngine(src);old.replaceSource(src.split('-- The sky maps')[0]);assert.equal(G.gateScience(n,old),6);assert.deepEqual(G.economy(old,n,world,n.cities[0]),G.economy(E,n,world,n.cities[0]));
 n.attunedGates=[1,2,3,4,5,6];assert.equal(G.gateScience(n,E),8);assert.equal(E.run('observatory-yield',[7,1]),9);
});
