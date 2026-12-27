import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newWorld,clone,TECHS} from './game-model.js'
import {pendingOrders,nextOrder,canDirectMove,DEFAULT_REMINDERS} from './turn-review.js'
test('turn review respects movement, deliberate waits, idle production and research',()=>{
 const s=clone(newWorld())
 s.units[1].mp=0;s.cities[0].project=null;s.research=null
 const first=pendingOrders(s)
 assert.deepEqual(first.units.map(u=>u.id),[s.units[0].id,s.units[2].id])
 assert.equal(first.cities.length,1);assert(first.research);assert.equal(first.count,4)
 assert.equal(pendingOrders(s,DEFAULT_REMINDERS,new Set([s.units[0].id])).count,3)
 assert.equal(pendingOrders(s,{units:false,cities:false,research:false}).count,0)
 s.techs=TECHS.map(t=>t.id);assert.equal(pendingOrders(s).research,false)
 s.victory='Civic victory';assert.equal(pendingOrders(s).count,0)
})

test('next action cycles unresolved units, city production and research then returns to first',()=>{
 const p={units:[{id:12},{id:13}],cities:[{id:8}],research:true}
 const first=nextOrder(p);assert.deepEqual(first,{kind:'unit',id:12})
 const second=nextOrder(p,first);assert.deepEqual(second,{kind:'unit',id:13})
 const third=nextOrder(p,second);assert.deepEqual(third,{kind:'city',id:8})
 const fourth=nextOrder(p,third);assert.deepEqual(fourth,{kind:'research'})
 assert.deepEqual(nextOrder(p,fourth),first)
 assert.deepEqual(nextOrder({units:[],cities:[{id:8}],research:false},second),third)
 assert.deepEqual(nextOrder({units:[],cities:[],research:false}),{kind:'turn'})
})

test('map-first movement commits only a highlighted destination',()=>{
 const u={id:4,mp:2,tile:10},dest=new Set([9,11,12])
 assert(canDirectMove(true,u,11,dest));assert(!canDirectMove(true,u,19,dest))
 assert(!canDirectMove(true,u,10,new Set([10])));assert(!canDirectMove(false,u,11,dest))
 assert(!canDirectMove(true,{...u,mp:0},11,dest));assert(!canDirectMove(true,null,11,dest))
})
test('visible threats come first and acknowledging does not move or mutate a unit',()=>{
 const s=clone(newWorld());s.rivals[0].war=true;s.rivals[0].units=[{id:999,tile:s.cities[0].tile,type:'warrior',mp:2,hp:100}];
 const p=pendingOrders(s);assert.equal(p.threats.length,1);assert.deepEqual(nextOrder(p),{kind:'threat',id:s.cities[0].id});assert.equal(pendingOrders(s,DEFAULT_REMINDERS,new Set(['threat:'+s.cities[0].id])).threats.length,0);
})

test('empty automatic action consumes its tap rather than silently advancing the turn',async()=>{
 const {readFileSync}=await import('node:fs'),{runInNewContext}=await import('node:vm');
 const src=readFileSync(new URL('game.js',import.meta.url),'utf8');
 const start=src.indexOf('async function nextAction('),end=src.indexOf('document.addEventListener',start);
 assert(start>=0&&end>start);
 let advances=0,autoCalls=0;const scope={snapshotPreview:null,autoRunning:false,state:{},mapView:{isAnimating:()=>false},pendingOrders:()=>({threats:[]}),reminders:{},waits:()=>new Set(),auto:{runOnNext:true},autoRunKey:'',automationKey:()=> 'turn:1',anyAuto:()=>true,runAutomation:async()=>{autoCalls++;scope.autoRunKey='turn:1';return 0},queuedAction:()=>({kind:'turn'}),act:a=>{assert.equal(a.type,'turn');advances++},render:()=>{}};
 const next=runInNewContext(src.slice(start,end)+';nextAction',scope);
 await next();assert.equal(autoCalls,1);assert.equal(advances,0);
 await next();assert.equal(advances,1);
})
