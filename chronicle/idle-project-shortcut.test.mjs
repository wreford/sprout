import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as G from './game-model.js';
import {createEngine} from './engine.js';
import {cityProductionAdvice,idleProjectShortcut,productionOptions} from './production-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const go=(s,map,a)=>{const q=G.transition(E,s,map,a);assert.equal(q.error,'');return q.state};
const fixture=()=>{const landing=G.newLanding(824201,{id:'random',region:'nile',size:'compact',rivals:2,pace:'marathon',openingAdventure:1,foundingCouncil:1}),map=G.campaignMap(landing),s=G.clone(go(landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id}));s.cities[0].production=G.projectCost(E,s,s.cities[0].project);return {s:go(s,map,{type:'turn'}),map}};
test('actual finished construction leaves overflow and one legal ordinary recommendation',()=>{
 const {s,map}=fixture(),c=s.cities[0],before=JSON.stringify(s),q=idleProjectShortcut(E,s,map,c),a=cityProductionAdvice(E,s,map,c);
 assert.equal(s.turn,2);assert(c.buildings.includes('granary'));assert.equal(c.project,null);assert(c.production>0);assert.equal(q.key,a.key);assert.equal(q.key,'warrior');assert.equal(q.title,'Train Infantry');assert.equal(q.cost,G.projectCost(E,s,q.key));assert(productionOptions(E,s,map,c,q.category,false,G.economyView(E,s,map)).some(p=>p.k===q.key&&p.enabled));assert.equal(JSON.stringify(s),before);
 const next=go(s,map,{type:'project',city:c.id,project:q.key});assert.equal(next.cities[0].project,q.key);assert.equal(next.cities[0].production,c.production);assert.equal(next.gold,s.gold);assert.equal(next.science,s.science);assert.equal(next.turn,s.turn);assert.equal(idleProjectShortcut(E,next,map,next.cities[0]),null);
});
test('no shortcut for delegated waiting or any existing project, queue or repeat',()=>{
 const {s,map}=fixture(),c=s.cities[0];assert.equal(idleProjectShortcut(E,s,map,c,{waiting:true}),null);
 for(const fields of [{project:'builder'},{project:'unknown'},{queue:['warrior']},{repeatProject:'warrior'}]){
  const q=G.clone(s);Object.assign(q.cities[0],fields);assert.equal(idleProjectShortcut(E,q,map,q.cities[0]),null,JSON.stringify(fields));
 }
});
test('free settlement alternative is not bypassed by a one-tap shortcut',()=>{
 const {s,map}=fixture(),raw=G.clone(s);raw.cities[0].project=null;raw.techs=['masonry','bronze','irrigation','herding'];raw.turn=21;raw.cities[0].pop=5;raw.cities[0].buildings=['granary','workshop'];
 raw.units.push({id:raw.nextId++,type:'warrior',home:raw.cities[0].id,tile:raw.cities[0].tile,hp:100,mp:0,fortified:true,standingFortify:true});
 const q=go(G.freeze(raw),map,{type:'work-policy',city:raw.cities[0].id,key:'balanced'});assert(G.pendingFinds(q).some(x=>x.key==='crossroads'));
 const a=cityProductionAdvice(E,q,map,q.cities[0],{focus:'expansion'});assert.equal(a?.key,'settler');assert.equal(idleProjectShortcut(E,q,map,q.cities[0],{focus:'expansion'}),null);
});
