import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {BATTLE_DURATION,battleFrame,visibleBattles} from './battle-presentation.js';
import {actionCue,turnCue,watchFrameCue,battleCue,sceneCue} from './sound-policy.js';
import {mountMap} from './map-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
function fixture(type='warrior',hp=100){
 const l=G.newLanding(824201,{id:'random',size:'compact',pace:'marathon',victory:'sandbox',rivals:1,tacticalRules:2}),map=G.campaignMap(l),land=G.transition(E,l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id});assert.equal(land.error,'');
 const s=G.clone(land.state),c=s.cities[0],geo=G.geometryOf(s),dry=k=>!['water','mountain'].includes(map[k].terrain),from=geo.adjacent(c.tile).find(k=>dry(k)&&s.explored.includes(k)),to=type==='archer'?geo.around(from,2).find(k=>geo.distance(from,k)===2&&dry(k)&&s.explored.includes(k)&&k!==c.tile):geo.adjacent(from).find(k=>k!==c.tile&&dry(k)&&s.explored.includes(k));
 s.units=[{id:800,type,tile:from,mp:2,hp:100,home:c.id}];s.rivals[0].units=[{id:900,type:'warrior',tile:to,mp:2,hp}];s.rivals[0].war=true;s.rivals[0].warSince=s.turn;
 const old=G.freeze(s),action={type:'attack',unit:800,kind:'unit',rival:0,target:900},target=G.combatTargets(old,old.units[0]).find(q=>q.id===900),preview=G.attackPreview(old,map,old.units[0],target,E);
 const out=G.transition(E,old,map,action);assert.equal(out.error,'');
 assert.equal(out.battle.damage,preview.damage);assert.equal(out.battle.counter,preview.counter);
 assert.equal(out.state.units.find(u=>u.id===800)?.hp??0,preview.remainingHP);assert.equal(out.state.rivals[0].units.find(u=>u.id===900)?.hp??0,preview.targetHP);
 assert(!JSON.stringify(out.state).includes('"presentation"'));return {old,out,map,from,to,action}
}
test('actual melee, ranged and fallen units have distinct truthful, unsaved receipts and one priority cue',()=>{
 const melee=fixture(),ranged=fixture('archer'),decisive=fixture('warrior',1),rangedDecisive=fixture('archer',1);
 for(const [f,cue,style,lost] of [[melee,'battle-clash','melee',false],[ranged,'battle-ranged','ranged',false],[decisive,'battle-decisive','melee',true],[rangedDecisive,'battle-decisive-ranged','ranged',true]]){
  const {out,old,action,from,to}=f,b=out.battle;assert.deepEqual(b.presentation,{style,attackerId:800,defenderId:900,defenderKind:'unit',attackerLost:false,defenderLost:lost});
  assert.equal(actionCue(action.type,'grass',false,old,out.state,out),cue);assert.equal(actionCue(action.type,'grass',true,old,out.state,out),null);
  assert.equal(turnCue(old,out.state,out),cue);assert.equal(watchFrameCue(old,out.state,{...out,events:[]}),cue);assert.equal(sceneCue({kind:'battle'}),null);
  assert.equal(battleCue({...out.state,explored:out.state.explored.filter(k=>k!==to)},out),null);
  assert.equal(battleCue({...out.state,explored:out.state.explored.filter(k=>k!==from)},out),null);
  assert.equal(battleCue(out.state,{}),null);
 }
 assert.equal(battleCue(melee.out.state,{battles:[melee.out.battle,ranged.out.battle,decisive.out.battle]}),'battle-decisive');
 assert.equal(watchFrameCue(melee.old,{...melee.out.state,techs:[...melee.out.state.techs,'writing']},{...melee.out,events:[]}),'research');
 assert.equal(turnCue(melee.old,{...melee.out.state,victory:'A rival claims the era'},melee.out),'defeat');
 assert.equal(visibleBattles([melee.out.battle],new Set([melee.from])).length,0);
});
test('brief ranged arc, melee nudge and reduced motion static receipt terminate; no imaginary loss',()=>{
 const m=fixture().out.battle,r=fixture('archer').out.battle,d=fixture('warrior',1).out.battle;
 assert(battleFrame(m,90).lunge>0);assert.equal(battleFrame(m,90).shot,null);
 assert.equal(battleFrame(r,90).lunge,0);assert(battleFrame(r,90).shot>0);
 assert.equal(battleFrame(m,350).lunge,0);assert(battleFrame(m,350).damage&&battleFrame(m,350).counter);
 assert(!battleFrame(m,350).lost);assert(battleFrame(d,350).lost);
 for(const b of [m,r,d]){const f=battleFrame(b,0,true);assert.equal(f.lunge,0);assert.equal(f.shot,null);assert(f.damage&&f.counter&&f.settled);assert.equal(battleFrame(b,BATTLE_DURATION),null)}
});
test('surviving figures recoil only at a committed hit or counter and settle without motion for accessibility',()=>{
 const m=fixture().out.battle,r=fixture('archer').out.battle,d=fixture('warrior',1).out.battle;
 for(const b of [m,r]){
  assert.equal(battleFrame(b,0).recoil,0);const land=b.presentation.style==='ranged'?.37:.24;
  const t=(land+.10)*BATTLE_DURATION;assert(battleFrame(b,t).recoil>0);assert(battleFrame(b,t).recoil<=.12);
  assert.equal(battleFrame(b,620).recoil,0);assert.equal(battleFrame(b,620).counterRecoil,0);
  assert.equal(battleFrame(b,300,true).recoil,0);assert.equal(battleFrame(b,300,true).counterRecoil,0);
 }
 assert(battleFrame(m,(.24+.28)*BATTLE_DURATION).counterRecoil>0);
 assert.equal(battleFrame(r,(.37+.28)*BATTLE_DURATION).counterRecoil,0);
 assert.equal(battleFrame(d,300).recoil,0);
 const breach={...r,presentation:{...r.presentation,breach:true}};assert(battleFrame(breach,330).recoil>battleFrame(r,330).recoil);
});
test('actual map battle paint keeps counters legible, clears stale fog, and reduced motion has no recurring frame',()=>{
 const {old,out,map,from,to}=fixture(),labels=[];let now=1000,reduced=false,scheduled=0,change,timeout;
 const ctx=new Proxy({fillText:(str,x,y)=>labels.push({str,x,y}),measureText:x=>({width:String(x).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{}});
 const box={width:320,height:568,left:0,top:0,right:320,bottom:568},canvas={getContext:()=>ctx,getBoundingClientRect:()=>box,addEventListener(){}};
 const globals={performance:{now:()=>now},Image:class{},Path2D:class{moveTo(){}lineTo(){}closePath(){}},matchMedia:()=>({get matches(){return reduced},addEventListener(k,f){change=f}}),devicePixelRatio:1,ResizeObserver:class{observe(){}},document:{querySelectorAll:()=>[],createElement:()=>canvas},requestAnimationFrame:()=>++scheduled,setTimeout:f=>{timeout=f;return 1},clearTimeout(){}};
 const saved=Object.fromEntries(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 try{
  for(const [k,v] of Object.entries(globals))Object.defineProperty(globalThis,k,{value:v,configurable:true,writable:true});
  const view=mountMap(canvas,{},null);view.update(out.state,map,from,800);view.center(from);view.animateBattles([out.battle]);assert(view.isPresenting());view.draw();
  now+=290;labels.length=0;view.draw();assert(labels.some(x=>x.str==='−'+out.battle.damage));assert(labels.some(x=>x.str==='−'+out.battle.counter));
  now+=BATTLE_DURATION;labels.length=0;view.draw();assert(!view.isPresenting());assert(!labels.some(x=>x.str.startsWith('−')));
  view.update({...out.state,explored:out.state.explored.filter(k=>k!==to)},map,from,800);view.animateBattles([out.battle]);assert(!view.isPresenting());
  view.update(out.state,map,from,800);view.animateBattles([out.battle]);now+=2000;view.draw();assert(view.isPresenting(),'delayed first paint starts an actual receipt');now+=BATTLE_DURATION+10;labels.length=0;view.draw();assert(labels.some(x=>x.str==='−'+out.battle.damage),'skipped impact gets one still receipt');now+=201;view.draw();assert(!view.isPresenting());
  view.update(out.state,map,from,800);reduced=true;change();view.animateBattles([out.battle]);const raf=scheduled;labels.length=0;view.draw();view.draw();assert.equal(scheduled,raf);assert(labels.some(x=>x.str==='−'+out.battle.damage));
  now+=BATTLE_DURATION+20;timeout();labels.length=0;view.draw();assert(!view.isPresenting());assert(!labels.some(x=>x.str.startsWith('−')));
 }finally{for(const [k,v] of Object.entries(saved))if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}
});

test('retaliation receipt follows the first impact instead of appearing simultaneously',()=>{
 const m=fixture().out.battle,r={...fixture('archer').out.battle,counter:12};
 for(const b of [m,r]){
  const land=b.presentation.style==='ranged'?.37:.24;
  let f=battleFrame(b,(land+.03)*BATTLE_DURATION);assert(f.damage&&!f.counter);
  f=battleFrame(b,(land+.20)*BATTLE_DURATION);assert(f.damage&&f.counter);
  assert(battleFrame(b,0,true).counter);
 }
});

test('contact sparks are bounded, directional, deterministic and expire rather than surrounding a unit',async()=>{
 const {battleSparks}=await import('./battle-presentation.js');
 const opts={from:[10,10],to:[50,10],r:40,progress:.3,seed:19,style:'melee'};
 const first=battleSparks(opts);assert.equal(first.length,6);assert.deepEqual(first,battleSparks(opts));assert(first.every(q=>Math.hypot(q.x-50,q.y-10)<40&&q.alpha>0&&q.alpha<=1));
 assert.equal(battleSparks({...opts,style:'relic'}).length,7);assert.equal(battleSparks({...opts,lost:true}).length,8);
 assert.deepEqual(battleSparks({...opts,progress:-.1}),[]);assert.deepEqual(battleSparks({...opts,progress:1}),[]);
 assert.notDeepEqual(first,battleSparks({...opts,from:[90,10]}));
});
