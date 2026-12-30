import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newWorld,clone,TECHS} from './game-model.js'
import {pendingOrders,unitNeedsOrder,newAlarms,nextOrder,canDirectMove,DEFAULT_REMINDERS} from './turn-review.js'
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

test('the Next button never asks for a separate automatic step: one tap with clear orders is one turn',async()=>{
 const {readFileSync}=await import('node:fs'),{runInNewContext}=await import('node:vm');
 const src=readFileSync(new URL('game.js',import.meta.url),'utf8');
 const start=src.indexOf('async function nextAction('),end=src.indexOf('document.addEventListener',start);
 assert(start>=0&&end>start);
 let advances=0,autoCalls=0,cleared=0,moving=true;const scope={switching:false,snapshotPreview:null,thinking:null,autoRunning:false,state:{},map:[],mapView:{isAnimating:()=>moving,clearMotion(){moving=false;cleared++}},pendingOrders:()=>({threats:[]}),reminders:{},reviewWaits:()=>new Set(),auto:{runOnNext:true},runAutomation:async()=>{autoCalls++},queuedAction:()=>({kind:'turn'}),act:a=>{assert.equal(a.type,'turn');advances++},render:()=>{}};
 const next=runInNewContext(src.slice(start,end)+';nextAction',scope);
 for(let i=1;i<=3;i++){await next();assert.equal(advances,i)}
 assert.equal(autoCalls,0);assert.equal(cleared,1);
 scope.thinking={};await next();assert.equal(advances,3,'a turn under way is not ended twice');scope.thinking=null;scope.switching=true;await next();assert.equal(advances,3,'a pending storage transaction is not interrupted by a turn');scope.switching=false;
 scope.pendingOrders=()=>({threats:[{id:7}]});let shown=0;scope.showThreat=id=>{assert.equal(id,7);shown++};await next();assert.equal(advances,3);assert.equal(shown,1);
})

import {readFileSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {automationReadiness,DEFAULT_AUTO,automationEnabled} from './automation.js'
import {goldReminder,goldMilestone,goldOptions} from './turn-review.js'
import {rosterStatus} from './map-options.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source),map=G.makeMap(824199);
function quietFixture(){
 const s=G.clone(G.newLanding(824199));s.landing=false;s.cities=G.clone(G.newWorld().cities);s.campaign={version:2,freeplay:true};
 s.rivals.forEach(r=>{r.war=false;r.units=[];r.cities=[];r.defeated=true});s.explored=map.map(t=>t.i);
 s.research=null;s.techs=G.TECHS.map(t=>t.id);s.cities[0].project='builder';s.units=[];return s
}
test('fully explored scout never offers an empty auto action; known frontier offers a real order',()=>{
 const s=quietFixture(),u={id:991,type:'scout',tile:s.cities[0].tile,mp:3,hp:100};s.units=[u];
 const before=JSON.stringify(s),settings={...DEFAULT_AUTO,builders:false,horizon:0};
 const idle=automationReadiness(E,s,map,settings);assert.equal(idle.canRun,false);assert.deepEqual(idle.idle,[991]);assert.equal(idle.first,null);
 assert.equal(pendingOrders(s,DEFAULT_REMINDERS,new Set(idle.idle)).count,0);assert.equal(JSON.stringify(s),before);
 const frontier=G.clone(s);frontier.explored=G.around(u.tile,1);
 const ready=automationReadiness(E,frontier,map,settings);assert.equal(ready.canRun,true);assert.equal(ready.first.type,'move');
});
test('manual fortify persists through turns and saves, heals, and stays silent while danger is announced separately',()=>{
 let s=quietFixture();const u={id:992,type:'warrior',tile:s.cities[0].tile,mp:2,hp:50};s.units=[u];
 const apply=a=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'');s=G.clone(out.state)};
 apply({type:'fortify',unit:u.id});assert(G.standingFortified(s.units[0]));assert.equal(s.units[0].mp,0);
 for(let i=0;i<2;i++)apply({type:'turn'});
 const v=s.units.find(q=>q.id===u.id);assert(G.standingFortified(v));assert(v.hp>=90);assert(v.mp>0);
 assert.equal(pendingOrders(s).units.some(q=>q.id===u.id),false);assert.equal(rosterStatus(v,new Set(),()=>false),'fortified');
 assert(!automationEnabled({...DEFAULT_AUTO,military:true},v,{},s));assert(G.standingFortified(JSON.parse(JSON.stringify(v))));
 const before=G.clone(s);s.rivals[0].war=true;s.rivals[0].defeated=false;s.rivals[0].units=[{id:994,type:'warrior',tile:G.adjacent(v.tile)[0],mp:2,hp:100}];
 assert(!unitNeedsOrder(s,v));assert(!pendingOrders(s).units.some(q=>q.id===u.id));assert.deepEqual(newAlarms(before,s).map(q=>q.id),[u.id]);assert.deepEqual(newAlarms(s,s),[]);const warning=pendingOrders(s).threats[0];assert(warning);assert.deepEqual(nextOrder(pendingOrders(s)),{kind:'threat',id:warning.id});assert.deepEqual(nextOrder(pendingOrders(s,DEFAULT_REMINDERS,new Set(['threat:'+warning.id]))),{kind:'turn'});assert(G.standingFortified(v));const mp=v.mp;apply({type:'wake',unit:u.id});assert(!G.standingFortified(s.units.find(q=>q.id===u.id)));assert.equal(s.units.find(q=>q.id===u.id).mp,mp);assert(unitNeedsOrder(s,s.units.find(q=>q.id===u.id)));
});
test('automatic resting remains one-turn fortification and restores readiness',()=>{
 let s=quietFixture();s.units=[{id:995,type:'warrior',tile:s.cities[0].tile,mp:2,hp:50}];
 let out=G.transition(E,s,map,{type:'fortify',unit:995,standing:false});assert.equal(out.error,'');assert(out.state.units[0].fortified);assert(!G.standingFortified(out.state.units[0]));
 out=G.transition(E,out.state,map,{type:'turn'});assert.equal(out.error,'');assert(!out.state.units[0].fortified);assert(pendingOrders(out.state).units.some(u=>u.id===995));
});
test('Sprout treasury milestones double, respect legacy source, and need an actual affordable purchase',async()=>{
 for(const [n,want] of [[0,0],[49,0],[50,50],[99,50],[100,100],[199,100],[200,200],[399,200],[400,400],[1000000,819200]])assert.equal(goldMilestone(E,n),want);
 const legacy=await createEngine(source);legacy.replaceSource(source.split('-- Gold reminders')[0]);assert.equal(goldMilestone(legacy,250),200);
 const s=quietFixture();s.gold=100;s.cities[0].production=0;const before=JSON.stringify(s);
 const advice=goldReminder(E,s,map);assert.equal(advice.level,100);assert(advice.options.some(x=>x.kind==='rush'));assert.equal(JSON.stringify(s),before);
 assert.equal(goldReminder(E,s,map,100),null);s.gold=199;assert.equal(goldReminder(E,s,map,100),null);s.gold=200;assert.equal(goldReminder(E,s,map,100).level,200);
 assert.equal(goldReminder(E,s,map,0,false),null);s.cities[0].project=null;assert.deepEqual(goldOptions(E,s,map),[]);assert.equal(goldReminder(E,s,map),null);
});
