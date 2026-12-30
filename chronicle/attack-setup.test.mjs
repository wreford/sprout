import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {attackSetups,MAX_SETUP_OPTIONS} from './attack-setup.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function fixture(type='archer',to=140){
 const l=G.newLanding(824201,{id:'random',size:'compact',pace:'marathon',victory:'sandbox',rivals:1,tacticalRules:2}),map=G.campaignMap(l),land=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(land.error,'');
 const s=G.clone(land.state),c=s.cities[0];s.units=[{id:800,type,tile:141,mp:2,hp:100,home:c.id}];s.rivals[0].units=[{id:900,type:'warrior',tile:to,mp:2,hp:100}];s.rivals[0].war=true;s.rivals[0].warSince=s.turn;
 return {s:G.freeze(s),map};
}
const edit=(s,f)=>{const q=G.clone(s);f(q);return G.freeze(q)};
function doMove(s,map,q){
 const u=s.units[0],out=G.transition(E,s,map,{type:'move',unit:u.id,tile:q.tile,knownOnly:true});assert.equal(out.error,'');
 const next=out.state.units[0],t=G.combatTargets(out.state,next).find(t=>t.id===q.target.id&&t.rival===q.target.rival&&t.kind===q.target.kind);
 assert.equal(next.tile,q.tile);assert.equal(next.mp,q.left);assert(next.mp>0);assert(t);
 assert.deepEqual(G.attackPreview(out.state,map,next,t,E),q.preview);
 return {out,next,t};
}
test('actual ranged reposition preserves 20 HP at same damage, existing move then attack exactly matches the forecast',()=>{
 const {s,map}=fixture(),u=s.units[0],hash=E.hash(s),direct=G.combatTargets(s,u)[0],here=G.attackPreview(s,map,u,direct,E);
 assert.equal(here.damage,26);assert.equal(here.counter,20);
 const options=attackSetups(E,s,map,u);assert.equal(options.length,1);const q=options[0];assert.equal(q.tile,127);
 assert.equal(q.cost,1);assert.equal(q.left,1);assert.equal(q.preview.damage,26);assert.equal(q.preview.counter,0);assert.deepEqual(q.factors,['Avoid counter','20 HP preserved']);
 assert.equal(E.hash(s),hash);assert.equal(s.units[0].tile,141);assert.equal(s.rivals[0].units[0].hp,100);
 const {out,next,t}=doMove(s,map,q);assert.equal(out.state.rivals[0].units[0].hp,100,'move never attacks');
 const hit=G.transition(E,out.state,map,{type:'attack',unit:next.id,rival:t.rival,target:t.id,kind:t.kind});assert.equal(hit.error,'');
 assert.equal(hit.state.units[0].hp,100);assert.equal(hit.state.units[0].mp,0);assert.equal(hit.state.rivals[0].units[0].hp,74);
 assert.equal(hit.battle.damage,26);assert.equal(hit.battle.counter,0);
});
test('nearby known enemy out of range offers legal movement with attack remaining; no setup for old rules or unaffordable movement',()=>{
 let {s,map}=fixture('warrior',110);assert.equal(G.combatTargets(s,s.units[0]).length,0);
 let opts=attackSetups(E,s,map,s.units[0]);
 // Choose actual seed 824201 nearest distance-2 dry target where a one-point
 // move is legal; this also exercises the exact guarded path reader.
 if(!opts.length){const geo=G.geometryOf(s);
  for(const tile of geo.around(s.units[0].tile,2).filter(k=>geo.distance(s.units[0].tile,k)===2&&s.explored.includes(k)&&!['water','mountain'].includes(map[k].terrain))){const next=edit(s,q=>q.rivals[0].units[0].tile=tile),os=attackSetups(E,next,map,next.units[0]);if(os.length){s=next;opts=os;break}}
 }
 assert(opts.length>0&&opts.length<=MAX_SETUP_OPTIONS);assert(opts.every(q=>q.before===undefined&&q.left>0));
 for(const q of opts)doMove(s,map,q);
 for(const mut of [q=>q.units[0].mp=1,q=>delete q.tacticalRules,q=>q.rivals[0].war=false,q=>q.explored=q.explored.filter(k=>k!==q.rivals[0].units[0].tile)]){
  const n=edit(s,mut);assert.deepEqual(attackSetups(E,n,map,n.units[0]),[])
 }
});
test('hidden rival unit, unknown tile, unvisited site and exact guard cost never leak or generate an impossible setup',()=>{
 const {s,map}=fixture(),u=s.units[0],original=attackSetups(E,s,map,u),seen=new Set(s.explored),hidden=map.find(t=>!seen.has(t.i)&&t.terrain==='grass').i;
 const shadow=edit(s,q=>q.rivals[0].units.push({id:901,type:'warrior',tile:hidden,hp:100,mp:2}));
 assert.deepEqual(attackSetups(E,shadow,map,shadow.units[0]),original);
 const blocked=edit(s,q=>q.explored=q.explored.filter(k=>k!==original[0].tile));
 assert(attackSetups(E,blocked,map,blocked.units[0]).every(q=>q.tile!==original[0].tile));
 const site=map.map(t=>t.i===original[0].tile?{...t,site:true}:t);
 assert(attackSetups(E,s,site,u).every(q=>q.tile!==original[0].tile));
 for(const q of original){const actual=G.travelPlan(E,s,map,u.tile,{to:q.tile,knownOnly:true}).route(q.tile);let from=u.tile,cost=0;for(const k of actual){assert(seen.has(k));cost+=G.travelCostReader(E,s,map)(from,k);from=k}assert.equal(cost,q.cost);assert(cost<u.mp)}
});
test('inline map inspector quotes the real selected target, keeps full details optional, and exposes one deliberate better move',async()=>{
 const {runInNewContext}=await import('node:vm'),{s,map}=fixture(),u=s.units[0],t=G.combatTargets(s,u)[0],v=G.attackPreview(s,map,u,t,E),offer=attackSetups(E,s,map,u)[0];
 const source=readFileSync(new URL('game.js',import.meta.url),'utf8'),start=source.indexOf('function battleHP('),end=source.indexOf('function supplyNames(',start),scope={G,engine:E,state:s,map,attackSetups,safe:String,unitThumb:()=>'',veteranInfo:()=> 'Regular',dialog:()=>{}};
 const html=runInNewContext(source.slice(start,end)+';({inlineBattleHtml})',scope).inlineBattleHtml({u,target:t,preview:v,direct:true,offer});
 assert.match(html,/aria-label="Attack preview"/);
 assert.match(html,/100 → 74 HP/);assert.match(html,/100 → 80 HP/);assert.match(html,/No counter/);
 assert.match(html,/After: enemy 74 · you 100 HP/);
 assert.equal((html.match(/data-do="inline-battle-move"/g)||[]).length,1);
 assert.match(html,/<details class="inline-battle-details">/);assert(!html.includes('data-do="full-combat-preview"'));assert.match(html,/data-do="close-battle-focus"/);assert(!html.includes('<dialog'));
});

test('combat target selection binds tile, rival, kind and ID; old direct preview and multiple actual target cycle stay separate from attack',async()=>{
 const {runInNewContext}=await import('node:vm'),{s,map}=fixture(),u=s.units[0],t=G.combatTargets(s,u)[0],v=G.attackPreview(s,map,u,t,E),offer=attackSetups(E,s,map,u)[0],other={...t,id:901,rival:1},sameId={...t,rival:1};
 const source=readFileSync(new URL('game.js',import.meta.url),'utf8'),start=source.indexOf('function battleHP('),end=source.indexOf('function supplyNames(',start),scope={G,engine:E,state:s,map,attackSetups,safe:String,unitThumb:()=>'',veteranInfo:()=> 'Regular',dialog:()=>{}};
 const {battleTargetChoice,battleCycle,inlineBattleHtml}=runInNewContext(source.slice(start,end)+';({battleTargetChoice,battleCycle,inlineBattleHtml})',scope);assert.equal(battleTargetChoice([t,sameId,other],[],t.tile,sameId),sameId);assert.equal(battleTargetChoice([t],[],other.tile,other),null);assert.equal(battleTargetChoice([], [offer],t.tile,t).id,t.id);assert.equal(battleTargetChoice([t,sameId],[],t.tile,null),t);assert.equal(battleCycle([t,other],other).length,2);
 const html=inlineBattleHtml({u,target:t,preview:v,direct:true,offer,choices:[t,other]});assert.match(html,/data-do="cycle-battle-target"/);assert.match(html,/1\/2/);assert.match(html,/Combat details/);assert(!html.includes('data-do="confirm-attack"'));const one=inlineBattleHtml({u,target:t,preview:v,direct:true,offer,choices:[t]});assert(!one.includes('data-do="cycle-battle-target"'));
 const legacy=edit(s,q=>delete q.tacticalRules),oldTarget=G.combatTargets(legacy,legacy.units[0])[0];assert.equal(battleTargetChoice([oldTarget],[],oldTarget.tile,oldTarget),oldTarget);assert.equal(attackSetups(E,legacy,map,legacy.units[0]).length,0);
 assert.match(source,/case 'combat':openBattleOrDialog\(getUnit\(\),d.id!==undefined&&Number.isInteger\(id\)\?id:null\)/);
})
