import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createEngine} from './engine.js';
import {attackSetups} from './attack-setup.js';
import * as G from './game-model.js';
import {DEFAULT_AUTO,knownReachable,exactVisibleRoute,planAutomation} from './automation.js';
import {endTurn} from './turn-flow.js';
import {saveText,readSave} from './world-saves.js';
import {watchStart,watchStep} from './watch-model.js';
import {beginSaga,advanceSaga,openSagaChapter} from './saga-engine.js';
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source);
function field({seed=824199,modern=true,size='compact'}={}){
 const landing=G.newLanding(seed,{id:'sandbox',size,rivals:1,...(modern?{tacticalRules:2}:{})}),g=G.geometryOf(landing);
 const map=G.campaignMap(landing).map(t=>({...t,terrain:'grass',site:false}));
 const founded=G.transition(E,landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});assert.equal(founded.error,'');
 const s=G.clone(founded.state);s.units=[];s.explored=map.map(t=>t.i);s.campaign={version:2,freeplay:true};
 for(const r of s.rivals){r.war=false;r.units=[];r.explored=map.map(t=>t.i)}
 s.rivals[0].war=true;
 const guard=g.id(Math.floor(g.w/2),Math.floor(g.h/2)),ring=g.adjacent(guard),from=ring[0],to=ring.find(k=>g.distance(k,from)===1);
 const outside=g.adjacent(from).find(k=>g.distance(k,guard)===2);
 assert([guard,from,to,outside].every(Number.isInteger));
 return {s,map,g,guard,from,to,outside};
}
const unit=(id,type,tile,mp=2,hp=100)=>({id,type,tile,mp,hp});
const move=(u,tile)=>({type:'move',unit:u.id,tile,knownOnly:true});
const fight=(s,map,u,target,rival=0)=>G.transition(E,s,map,{type:'attack',unit:u.id,rival,target:target.id,kind:'unit'});
const quote=(s,map,u,target)=>G.attackPreview(s,map,u,G.combatTargets(s,u).find(t=>t.id===target.id),E);

test('guarded crossing costs one movement in both directions; reach, path preview and actual movement agree on Compact and Huge',()=>{
 for(const size of ['compact','huge']){
  const {s,map,g,guard,from,to,outside}=field({size}),u=unit(800,'cavalry',from,2);
  s.units=[u];s.rivals[0].units=[unit(900,'spearman',guard,0)];
  assert(g.distance(from,to)===1&&g.distance(guard,from)===1&&g.distance(guard,to)===1);
  const state=G.freeze(s),read=G.travelCostReader(E,state,map);
  assert.equal(read(from,to),2);assert.equal(read(to,from),2);
  assert.equal(read(from,outside),1);assert.equal(read(outside,from),1);
  assert.equal(knownReachable(E,state,map,u).get(to),2);
  const route=exactVisibleRoute(E,state,map,u,to);assert.deepEqual(route,[to]);assert.equal(G.guardedRouteCount(state,map,from,route),1);
  const out=G.transition(E,state,map,move(u,to));assert.equal(out.error,'');
  assert.equal(out.state.units[0].tile,to);assert.equal(out.state.units[0].mp,0);assert.deepEqual(out.motion.tiles,[from,to]);
  assert.deepEqual(G.combatTargets(out.state,out.state.units[0]),[]);assert(fight(out.state,map,out.state.units[0],out.state.rivals[0].units[0]).error,'Guarded crossing used both moves, including the attack');
  assert.equal(state.units[0].mp,2);
  const tired=G.clone(state);tired.units[0].mp=1;
  assert(!knownReachable(E,G.freeze(tired),map,tired.units[0]).has(to));
  assert.match(G.transition(E,tired,map,move(tired.units[0],to)).error,/Not enough movement/);
  const retreat=G.transition(E,tired,map,move(tired.units[0],outside));assert.equal(retreat.error,'');assert.equal(retreat.state.units[0].tile,outside);
 }
});
test('only living known hostile field melee units control edges; no stacking surcharge, no water control and no legacy change',()=>{
 const {s,map,guard,from,to}=field(),u=unit(800,'builder',from,2);
 s.units=[u];s.rivals[0].units=[unit(900,'warrior',guard,0),unit(901,'spearman',guard,0)];
 assert.equal(G.travelCostReader(E,s,map)(from,to),2);
 for(const mutation of [
  x=>x.rivals[0].war=false,
  x=>x.rivals[0].defeated=true,
  x=>x.explored=x.explored.filter(t=>t!==guard),
  x=>x.rivals[0].units=x.rivals[0].units.map(v=>({...v,type:'archer'})),
  x=>x.rivals[0].units=x.rivals[0].units.map(v=>({...v,type:'traveler'})),
  x=>x.rivals[0].units=x.rivals[0].units.map(v=>({...v,hp:0})),
  x=>delete x.tacticalRules
 ]){
  const x=G.clone(s);mutation(x);assert(!G.guardedCrossing(x,map,from,to));
  assert.equal(G.travelCostReader(E,x,map)(from,to),1);
  const r=G.transition(E,x,map,move(u,to));assert.equal(r.error,'');assert.equal(r.state.units[0].mp,1);
 }
 const sea=map.map(t=>t.i===guard?{...t,terrain:'water'}:t);
 assert(!G.guardedCrossing(s,sea,from,to));
 const road=G.clone(s);road.improvements[to]='trade';assert.equal(G.travelCostReader(E,road,map)(from,to),2);
});
test('CPU perspective uses identical guarded costs and reducer, not player-only friction',()=>{
 const {s,map,guard,from,to}=field(),u=unit(901,'cavalry',from,2);
 s.units=[unit(800,'spearman',guard,0)];s.rivals[0].units=[u];
 const side=G.freeze(G.rivalPerspective(s,0));assert.equal(G.tacticalRules(side),2);
 assert.equal(knownReachable(E,side,map,u).get(to),2);
 const out=G.transition(E,side,map,move(u,to));assert.equal(out.error,'');assert.equal(out.state.units[0].mp,0);assert.equal(out.state.units[0].tile,to);
});
test('modern retaliation uses the actual countering matchup and attacker cover; old saves retain exact prior combat formula',()=>{
 const {s,map,guard,from}=field(),u=unit(800,'cavalry',from,2),foe=unit(900,'spearman',guard,2);
 s.units=[u];s.rivals[0].units=[foe];
 const modern=quote(s,map,u,foe),old=G.clone(s);delete old.tacticalRules;
 const legacy=quote(old,map,u,foe);
 assert.equal(modern.damage,legacy.damage);
 assert.equal(modern.counterMatchup,14);assert.equal(modern.counter,legacy.counter+14);
 assert.equal(legacy.counter,E.run('combat-counter',[35,legacy.targetHP,25*.35]));
 const hillside=map.map(t=>t.i===from?{...t,terrain:'hill'}:t),hill=quote(s,hillside,u,foe);
 assert.equal(hill.counterTerrain,4);assert.equal(hill.counter,modern.counter-4);assert.equal(hill.damage,modern.damage);
 assert.deepEqual(hill,G.attackPreview(s,hillside,u,G.combatTargets(s,u).find(t=>t.id===foe.id)));
 const out=fight(G.freeze(s),hillside,u,foe);assert.equal(out.error,'');assert.equal(out.battle.counter,hill.counter);assert.equal(out.battle.damage,hill.damage);
 assert.equal(out.state.units[0].hp,hill.remainingHP);assert.equal(out.state.rivals[0].units[0].hp,hill.targetHP);
});
test('same tactical matchup applies to a rival cavalry attack, plus visible support and rally, without unseen formation bonuses',()=>{
 const {s,map,g,guard,from}=field(),u=unit(900,'cavalry',from,2),foe=unit(800,'spearman',guard,2);
 s.rivals[0].units=[u];s.units=[foe];
 const baseline=G.freeze(G.rivalPerspective(s,0)),q=quote(baseline,map,u,foe);
 assert(q.counterMatchup===14);const out=fight(baseline,map,u,foe);assert.equal(out.error,'');assert.equal(out.battle.counter,q.counter);
 const state=G.clone(s),other=g.adjacent(guard).find(k=>k!==from&&g.distance(k,from)===2);
 state.units.push(unit(801,'warrior',other,0));state.units[0].rallied=true;state.units[0].rallyStrength=5;
 const withBoth=G.rivalPerspective(state,0),p=quote(withBoth,map,u,state.units[0]);
 assert.equal(p.enemySupport,3);assert.equal(p.counterSupport,3);assert.equal(p.counterRally,5);
 state.rivals[0].explored=state.rivals[0].explored.filter(k=>k!==other);
 const hidden=G.rivalPerspective(state,0),h=quote(hidden,map,u,state.units[0]);assert.equal(h.enemySupport,0);assert.equal(h.counterSupport,0);
 assert.equal(fight(hidden,map,u,state.units[0]).battle.counter,h.counter);
});
test('ranged force still repositions automatically outside melee range, and does not trigger a fictitious retaliation',()=>{
 const {s,map,g,guard,from}=field(),u=unit(800,'archer',from,2),foe=unit(900,'warrior',guard,2);
 s.units=[u];s.rivals[0].units=[foe];
 const settings={...DEFAULT_AUTO,military:true,attack:true,heal:true,patrol:true,scouts:false,builders:false};
 const initial=G.freeze(s),plan=planAutomation(E,initial,map,settings);
 assert.deepEqual(plan.steps.map(q=>q.type),['move','attack']);
 assert.equal(g.distance(plan.steps[0].tile,guard),2);
 assert(!G.guardedCrossing(initial,map,from,plan.steps[0].tile));
 assert.equal(plan.battles[0].counter,0);assert.equal(plan.state.units[0].hp,100);
 let replay=initial;for(const order of plan.steps){const out=G.transition(E,replay,map,order);assert.equal(out.error,'');replay=out.state}assert.deepEqual(replay,plan.state);
});
test('actual new journey marker survives worker, save, fork and Watch; no marker is added to historical initial states',async()=>{
 const {s,map,g,guard,from}=field(),u=unit(800,'archer',from,2),foe=unit(900,'warrior',guard,2);
 s.units=[u];s.rivals[0].units=[foe];
 // The worker uses the game's exact persisted map. Use it on both sides.
 const actualMap=G.campaignMap(s),state=G.freeze(s),settings={...DEFAULT_AUTO,military:true,attack:true,heal:true,patrol:true,scouts:false,builders:false};
 const archive={version:1,active:0,branches:[{name:'Origin',history:[state]}]},decoded=readSave(saveText(archive));
 assert.equal(G.tacticalRules(G.current(G.fork(decoded,0,0))),2);
 const auto={settings,overrides:{},skip:[]},expected=endTurn(E,state,actualMap,auto,{fresh:true});assert.equal(expected.error,'');assert(expected.battles.some(b=>b.attacker==='Archer'));
 let deliver;globalThis.self={postMessage:v=>deliver(structuredClone(v))};
 await import('./turn-worker.js');
 const wait=new Promise(resolve=>{deliver=resolve});self.onmessage({data:structuredClone({id:23,source,state,auto,fresh:true})});
 const {out,fault}=await wait;delete globalThis.self;assert(!fault,fault);
 assert.deepEqual([out.state,out.steps,out.battles,out.motions,out.rivalMotions],JSON.parse(JSON.stringify([expected.state,expected.steps,expected.battles,expected.motions,expected.rivalMotions])));
 assert.equal(G.tacticalRules(out.state),2);
 assert.equal(G.tacticalRules(watchStart(E,42,{scenario:{id:'frontier',tacticalRules:2}}).state),2);
 assert.equal(G.tacticalRules(G.newLanding(42)),1);
 assert(!Object.hasOwn(G.newLanding(42,{id:'sandbox'}),'tacticalRules'));
});

test('two real frontier Watch playthroughs make actual tactical decisions on newly seeded campaigns',()=>{
 let battles=0,turns=0;
 for(const seed of [824199,23151]){
  const initial=watchStart(E,seed,{scenario:{id:'frontier',size:'compact',rivals:3,tacticalRules:2}}),map=initial.map;
  let state=initial.state,count=0;
  for(let i=0;i<8&&!state.victory;i++){
   const result=watchStep(E,state,map,'military',{encounters:true});
   assert.equal(result.state.turn,state.turn+1);assert.equal(G.tacticalRules(result.state),2);
   assert(result.battles.every(q=>q.damage>=0&&q.counter>=0));count+=result.battles.length;
   state=result.state;turns++;
  }
  console.log('Frontier seed',seed,'turn',state.turn,'real battles',count);
  battles+=count;
 }
 assert(turns>=8);assert(battles>0,'Watch should fight at least one actual battle');
});
test('a new jump can use modern tactics without modifying the actual archived old world or replay forks',()=>{
 const old=G.newArchive(48221,true,{id:'random'}),saga=beginSaga(G,old,{parallel:true}).archive;
 // Boundary fixture: a previously defeated old world, not a claimed full playthrough.
 const lost=G.clone(G.current(saga));lost.units=lost.units.filter(q=>q.type!=='traveler');lost.victory='Defeat · Atlas fell';lost.turn=6;
 const archive=G.commit(saga,G.freeze(lost),true),before=JSON.stringify(archive);
 const out=advanceSaga(G,E,archive,{evacuate:true,tacticalRules:2});assert.equal(out.error,'');
 assert.equal(G.tacticalRules(G.current(out.archive)),2);assert.equal(JSON.stringify(archive),before);
 const returned=openSagaChapter(G,readSave(saveText(out.archive)),'stranded');assert.equal(returned.error,'');
 assert.equal(G.tacticalRules(G.current(returned.archive)),1);assert.deepEqual(returned.archive.branches,archive.branches);
});

test('combat dialog quotes the real reducer, warns of lethal attacks, and keeps details independent of the one-tap action',()=>{
 const {s,map,guard,from,to}=field(),u=unit(800,'cavalry',from,2,35);
 s.units=[u];s.rivals[0].units=[unit(900,'spearman',guard,2),unit(901,'warrior',to,2,10)];
 let html='';const source=readFileSync(new URL('game.js',import.meta.url),'utf8'),start=source.indexOf('function battleHP('),end=source.indexOf('function supplyNames(',start);
 const scope={G,engine:E,state:s,map,attackSetups,safe:String,unitThumb:()=>'',veteranInfo:()=> 'Regular',dialog:v=>{html=v}};
 const {combatMenu,battleResult}=runInNewContext(source.slice(start,end)+';({combatMenu,battleResult})',scope);
 combatMenu(u);const entries=html.match(/<section class="battle-entry">.*?<\/section>/gs);assert.equal(entries.length,2);
 for(const [i,t] of G.combatTargets(s,u).entries()){
  const v=G.attackPreview(s,map,u,t,E),entry=entries[i],button=entry.slice(0,entry.indexOf('</button>'));
  assert(button.includes('data-do="confirm-attack" data-id="'+t.id+'" data-rival="'+t.rival+'" data-kind="'+t.kind+'"'));
  assert(button.includes(v.hp+' → '+v.targetHP+' HP'));assert(button.includes(v.attackerHP+' → '+v.remainingHP+' HP'));
  assert(!button.includes('<details'));assert(!button.includes('combat-modifiers'));
  assert(entry.includes('</button><details class="battle-details">'));assert(entry.includes('+'+v.xpGain+' XP'));
  const out=G.transition(E,s,map,{type:'attack',unit:u.id,target:t.id,rival:t.rival,kind:t.kind});assert.equal(out.error,'');
  assert.equal(out.state.units.find(q=>q.id===u.id)?.hp??0,v.remainingHP);assert.equal(out.state.rivals[t.rival].units.find(q=>q.id===t.id)?.hp??0,v.targetHP);
  if(v.remainingHP===0)assert.match(button,/battle-result danger">Your unit will fall/);
 }
 assert.match(html,/Attacks spend remaining movement/);
 assert.equal(battleResult({damage:10,counter:0,remainingHP:25,targetHP:1},{kind:'city'},{range:2}).risk,'caution');
 assert.match(battleResult({damage:10,counter:0,remainingHP:25,targetHP:1},{kind:'city'},{range:2}).text,/City holds at 1 HP.*Low health/);
 assert.equal(battleResult({damage:10,counter:0,remainingHP:100,targetHP:0},{kind:'city'},{range:1}).text,'City defence broken');
});
