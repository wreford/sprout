import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createEngine} from './engine.js'
import * as G from './game-model.js'
import {collectWatchEvents,sceneRecipe,watchStart,watchStep} from './watch-model.js'
const source=readFileSync(new URL('game.sp',import.meta.url),'utf8'),E=await createEngine(source)
function apply(s,map,a,engine=E){const r=G.transition(engine,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r.state}
const start=(seed=824201,region='aegean',scenario='random')=>watchStart(E,seed,{scenario:{id:scenario,region,era:'foundations',rivals:1,victory:'sandbox',difficulty:'easy'}})
test('first council is optional, awards exactly one actual choice, never blocks an end turn',()=>{
 const {state:s,map}=start();const find=G.pendingFinds(s)[0];assert.equal(find.kind,'council');assert.equal(find.turn,1);
 const a=apply(s,map,{type:'opening-find',key:find.key,choice:0}),b=apply(s,map,{type:'opening-find',key:find.key,choice:1}),c=apply(s,map,{type:'opening-find',key:find.key,choice:2});
 assert.equal(a.units.length,s.units.length+1);assert.equal(a.units.at(-1).type,'builder');assert.equal(a.cities[0].production,s.cities[0].production+8);
 assert.equal(b.units.at(-1).type,'warrior');assert.equal(b.gold,s.gold+6);
 assert.equal(c.science,s.science+14);assert.equal(c.gold,s.gold+16);assert.equal(c.units.length,s.units.length);
 assert.equal(G.pendingFinds(a).length,0);assert.equal(G.pendingFinds(s).length,1);
 assert(G.transition(E,a,map,{type:'opening-find',key:find.key,choice:1}).error);
 assert(G.transition(E,s,map,{type:'opening-find',key:find.key,choice:0.5}).error);
 assert(G.transition(E,s,map,{type:'opening-find',key:'unknown',choice:1}).error);
 assert.equal(apply(s,map,{type:'turn'}).turn,2);
 assert.deepEqual(G.allFinds(JSON.parse(JSON.stringify(a))),G.allFinds(a));
 const events=collectWatchEvents(s,a,map),ev=events.find(e=>e.kind==='opening-find');assert(ev);assert.equal(ev.turn,1);assert.match(ev.detail,/Builder joins/);assert.equal(sceneRecipe(ev,a).art.file,'atlas-first-council-v67.webp');
 assert(!collectWatchEvents(a,a,map).some(e=>e.kind==='opening-find'));
})
test('fresh maps retain original ruins, seed nearby reachable gates, preserve old map and special scenario',()=>{
 for(const seed of [824201,23151,19681,825190])for(const region of G.REGIONS.map(r=>r.key)){
  const s=G.newLanding(seed,{id:'random',region}),map=G.campaignMap(s),origin=G.originTile(s),old=G.makeMap(seed,region);
  const reach=new Set([origin]),q=[origin];for(let i=0;i<q.length;i++)for(const k of G.adjacent(q[i]))if(!reach.has(k)&&!['water','mountain'].includes(map[k].terrain)){reach.add(k);q.push(k)}
  assert(old.filter(t=>t.site).every(t=>map[t.i].site));
  assert(map.filter(t=>t.site&&reach.has(t.i)&&G.distance(t.i,origin)>=2&&G.distance(t.i,origin)<=3).length>=2,region+' '+seed);
  assert.deepEqual(G.campaignMap(JSON.parse(JSON.stringify(s))),map);
  const legacy=G.clone(s);delete legacy.gateSites;assert.deepEqual(G.campaignMap(legacy),old);
  // A campaign from before the three stages keeps its shorter goal.
  const before=G.clone(s);delete before.campaign.gate;assert.equal(G.campaignProgress(E,before,map).find(q=>q.name==='Gateway').goals[2].target,3)
 }
})
test('visiting a ruin produces a unique illustrated opportunity without removing the previous base rewards',()=>{
 let {state:s,map}=start();const hero=s.units.find(u=>u.type==='traveler'),site=map.find(t=>t.site&&G.distance(t.i,hero.tile)===2&&G.path(E,s,map,hero.tile,t.i)?.length);
 assert(site);let a=G.clone(s),h=a.units.find(u=>u.id===hero.id);h.tile=G.adjacent(site.i).find(k=>!['water','mountain'].includes(map[k].terrain)&&G.distance(k,hero.tile)<=2);h.mp=3;a=G.freeze(a);
 const b=apply(a,map,{type:'move',unit:h.id,tile:site.i});assert(b.sites.includes(site.i));assert.equal(b.gold,a.gold+15);assert.equal(b.science,a.science+6);
 const q=G.pendingFinds(b).find(v=>v.tile===site.i);assert(q);assert.equal(q.turn,1);assert.equal(q.key,'ruin:'+site.i);
 const f=G.OPENING_FINDS[q.kind];assert.equal(f.choices.length,3);assert(existsSync(new URL('art/'+f.art,import.meta.url)));
 const c=apply(b,map,{type:'opening-find',key:q.key,choice:0});assert.equal(G.allFinds(c).find(v=>v.key===q.key).resolved,1);
 assert.equal(G.allFinds(c).length,G.allFinds(b).length);assert.equal(G.allFinds(a).length,1);
 const late=G.clone(a);late.turn=51;const d=apply(late,map,{type:'move',unit:h.id,tile:site.i});assert(d.sites.includes(site.i));assert.equal(G.allFinds(d).length,1);
 const old=G.clone(a);delete old.openingTechBase;delete old.fieldFinds;const oldResult=apply(old,map,{type:'move',unit:h.id,tile:site.i});assert(oldResult.sites.includes(site.i));assert.equal(G.allFinds(oldResult).length,0);
})
test('the second and third chapters respond to actual growth, techs or wonders and are not repeated',()=>{
 const {state:s,map}=start();let a=G.clone(s);a.turn=6;a.techs=G.TECHS.slice(0,4).map(t=>t.id);
 let b=apply(a,map,{type:'work-policy',city:s.cities[0].id,key:'balanced'});assert.equal(G.pendingFinds(b).find(q=>q.kind==='crossroads').turn,6);assert(!G.pendingFinds(b).some(q=>q.kind==='horizon'));
 b=G.clone(b);b.turn=15;b.techs=G.TECHS.slice(0,8).map(t=>t.id);
 const c=apply(b,map,{type:'work-policy',city:s.cities[0].id,key:'balanced'});assert(G.pendingFinds(c).some(q=>q.kind==='horizon'));
 assert.equal(G.allFinds(apply(c,map,{type:'work-policy',city:s.cities[0].id,key:'balanced'})).length,3);
 let lateGame=G.clone(c);lateGame.turn=25;lateGame.expeditions=[{world:'a'},{world:'b'},{world:'c'}];let d=apply(lateGame,map,{type:'work-policy',city:s.cities[0].id,key:'balanced'});assert(G.pendingFinds(d).some(q=>q.kind==='exchange'));lateGame=G.clone(d);lateGame.turn=38;lateGame.techs=G.TECHS.slice(0,12).map(t=>t.id);d=apply(lateGame,map,{type:'work-policy',city:s.cities[0].id,key:'balanced'});assert(G.pendingFinds(d).some(q=>q.kind==='testament'));
 let old=G.clone(s);delete old.openingTechBase;delete old.fieldFinds;old.techs=G.TECHS.slice(0,8).map(t=>t.id);assert.equal(G.allFinds(apply(old,map,{type:'work-policy',city:s.cities[0].id,key:'balanced'})).length,0);
 let late=G.clone(a);late.turn=51;assert.equal(G.allFinds(apply(late,map,{type:'work-policy',city:s.cities[0].id,key:'balanced'})).length,1);
})
test('watch chooses different actual rewards according to strategy and uses editable Sprout policy',async()=>{
 const {state:s,map}=start();
 const i=G.findOrder(E,s,'industry',G.PROJECTS),m=G.findOrder(E,s,'military',G.PROJECTS),r=G.findOrder(E,s,'science',G.PROJECTS);
 assert.equal(i.choice,0);assert.equal(m.choice,1);assert.equal(r.choice,2);
 const src=source.replace(/opening-find-value : \[food production gold science recruit cost count focus \|[\s\S]*?\n\]/,'opening-find-value : [food production gold science recruit cost count focus | science]');
 const mod=await createEngine(src);assert.equal(G.findOrder(mod,s,'military',G.PROJECTS).choice,2);
 const out=watchStep(E,s,map,'industry');assert.equal(G.allFinds(out.state).find(q=>q.kind==='council').choice,0);
})
