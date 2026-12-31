import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as G from './game-model.js';import {packItems,packLoot,stashItems} from './atlas-pack.js';import {createEngine} from './engine.js';import {readSave,saveText} from './world-saves.js';import {DEFAULT_AUTO,planAutomation,standingUnitOverrides,automationAssigned} from './automation.js';import {beginSaga,advanceSaga} from './saga-engine.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8')),opts={id:'random',size:'compact',region:'nile',pace:'marathon',victory:'sandbox',rivals:2,tacticalRules:2,frontierEncounters:1,frontierStories:1,frontierParley:1,frontierGuide:1,equipmentMode:1,wearableBuilds:1};
const edit=(s,fn)=>{const d=G.clone(s);fn(d);return G.freeze(d)};
function go(s,map,a){const r=G.transition(E,s,map,a);assert.equal(r.error,'',JSON.stringify(a));return r}
function founded(options=opts){const l=G.newLanding(824201,options),map=G.campaignMap(l),s=go(l,map,{type:'settle',unit:l.units.find(u=>u.type==='settler').id}).state;return {s,map}}
const guide=s=>s.units.find(u=>u.localGuide===1);
function ready(s,map,target,{parley=false}={}){const geo=G.geometryOf(s),tile=geo.adjacent(target.tile).find(k=>!['water','mountain'].includes(map[k].terrain)&&!map[k].site&&!G.frontierLiving(s).some(q=>q.tile===k));assert.notEqual(tile,undefined);
 return edit(s,d=>{const hero=d.units.find(u=>u.type==='traveler');hero.tile=tile;hero.mp=3;hero.hp=100;delete hero.held;delete hero.journey;d.arrivalQuestRewarded=true;d.campaign={...d.campaign,rivalGrace:10000,freeplay:true};d.rivals.forEach(r=>{r.defeated=true;r.war=false});G.reveal(d,tile,2);
 if(parley){d.frontierSites.find(q=>q.id===target.id).hp=30;d.units.push({id:800,type:'warrior',tile,mp:2,hp:45,home:d.cities[0].id,xp:3});d.nextId=Math.max(d.nextId,801)}});
}
function defeat(s,map,target){let q=s;const id=q.units.find(u=>u.type==='traveler').id;for(let i=0;i<6;i++){const actual=q.frontierSites.find(t=>t.id===target.id);if(!actual.hp)return q;const hero=q.units.find(u=>u.id===id);assert(hero&&hero.hp>0);if(!hero.mp)q=go(q,map,{type:'turn'}).state;
 q=go(q,map,{type:'attack',unit:id,target:target.id,rival:-1,kind:'hostile'}).state;}assert.equal(q.frontierSites.find(t=>t.id===target.id).hp,0);return q}
test('first real full-health wolf defeat recruits one local standing-auto scout, no gear or extra prompt',()=>{
 const {s,map}=founded(),wolf=s.frontierSites.find(q=>q.type==='frontier-wolves'),before=ready(s,map,wolf),owned=[packItems(before),stashItems(before),packLoot(before)];
 assert.equal(wolf.hp,G.frontierType(wolf).maxHP);assert(G.frontierGuideAvailable(before,wolf,map));const won=defeat(before,map,wolf),u=guide(won),site=won.frontierSites.find(q=>q.id===wolf.id);
 assert(u);assert(!G.frontierGuideAvailable(won,site,map));assert.equal(site.cleared.guide,u.id);assert.equal(site.hp,0);assert.equal(u.type,'scout');assert.equal(G.unitTitle(u),'Trail guide');assert.equal(u.tile,site.tile);assert.equal(u.mp,0);assert.equal(u.autoOrder,true);assert.equal(won.units.filter(x=>x.localGuide===1).length,1);
 assert(automationAssigned({...DEFAULT_AUTO,scouts:false},u,standingUnitOverrides(won),won));assert.deepEqual([packItems(won),stashItems(won),packLoot(won)],owned);
 assert.match(won.log[0].text,/Trail guide joins/);assert.equal(G.pendingFinds(won).filter(q=>q.key.startsWith('aftermath:')).length,0);
 const exact=G.current(readSave(saveText(G.commit(G.newArchive(won.seed,true,opts),won))));assert.deepEqual(guide(exact),u);assert.deepEqual(exact.frontierSites,won.frontierSites);
 const duplicate=G.transition(E,exact,map,{type:'attack',unit:exact.units.find(x=>x.type==='traveler').id,target:site.id,rival:-1,kind:'hostile'});assert(duplicate.error);assert.equal(duplicate.state,exact);
 const next=go(exact,map,{type:'turn'}).state;assert.equal(guide(next).mp,G.movement(guide(next)));
 const plan=planAutomation(E,next,map,{...DEFAULT_AUTO,scouts:false,research:false,production:false},new Set(),standingUnitOverrides(next),16);
 assert(plan.motions.some(m=>m.unit===u.id),'actual standing guide moves by ordinary scout policy');
});
test('parley is not a defeat: no guide, but first later genuine kill earns one; second kill never replaces a dead guide',()=>{
 const {s,map}=founded(),camp=s.frontierSites.find(q=>q.type==='frontier-raider'),wolf=s.frontierSites.find(q=>q.type==='frontier-wolves');
 let n=ready(s,map,camp,{parley:true}),u=n.units.find(q=>q.id===800),offer=G.frontierParleyOffer(E,n,map,u,camp.id);assert(offer);
 n=go(n,map,{type:'frontier-parley',unit:u.id,target:camp.id,quote:offer.quote}).state;assert(!guide(n));assert.equal(n.frontierSites.find(q=>q.id===camp.id).cleared.method,'parley');assert(G.frontierGuideAvailable(n,wolf,map));assert(!G.frontierGuideAvailable(n,n.frontierSites.find(q=>q.id===camp.id),map));
 n=defeat(ready(n,map,wolf),map,wolf);assert(guide(n));const id=guide(n).id;
 n=edit(n,d=>d.units=d.units.filter(q=>q.id!==id));const other=n.frontierSites.find(q=>q.hp>0&&q.type==='frontier-boar');assert(other);
 n=defeat(ready(n,map,other),map,other);assert(!guide(n));assert.equal(n.frontierSites.filter(q=>q.cleared?.guide!==undefined).length,1);assert.equal(n.frontierSites.find(q=>q.id===wolf.id).cleared.guide,id);
});
test('markerless old world, mere inspection and a future authored jump never invent or carry a local guide',()=>{
 const {s,map}=founded(),wolf=s.frontierSites.find(q=>q.type==='frontier-wolves'),r=ready(s,map,wolf),before=JSON.stringify(r);
 G.combatTargets(r,r.units.find(u=>u.type==='traveler'));assert.equal(JSON.stringify(r),before);assert(!guide(r));
 const {s:old,map:oldMap}=founded({...opts,frontierGuide:0}),oldWolf=old.frontierSites.find(q=>q.type==='frontier-wolves'),beforeOld=ready(old,oldMap,oldWolf),wonOld=defeat(beforeOld,oldMap,oldWolf);assert(!guide(wonOld));assert(!('guide' in wonOld.frontierSites.find(q=>q.id===oldWolf.id).cleared));
 const w=defeat(r,map,wolf),a=beginSaga(G,G.newArchive(w.seed,true,opts)).archive,n=G.clone(w),tile=G.originTile(w);
 n.cities=[{id:1234,name:'First',tile,buildings:[]},{id:1235,name:'Second',tile:tile+1,buildings:[]}];n.techs=['writing','pottery','masonry','irrigation'];n.expeditions=[{world:'eloi',choice:2,artifact:'Eloi token',turn:20},{world:'roc',choice:2,artifact:'Guardian clasp',turn:24}];n.turn=27;n.sagaChapter='stranded';
 const prev=G.commit(a,G.freeze(n),true),cross=advanceSaga(G,E,prev,{frontierGuide:1});assert.equal(cross.error,'');const future=G.current(cross.archive);assert.equal(future.frontierGuide,1);assert(!guide(future));assert(guide(G.current(prev)));
});
