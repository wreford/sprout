import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchStart} from './watch-model.js';
import {productionGroups,productionOptions,productionBlock,callingSummary} from './production-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const {state,map}=watchStart(E,824201,{scenario:{id:'random',region:'aegean',era:'foundations',rivals:3,victory:'sandbox'}});
const edit=(s,f)=>{const q=G.clone(s);f(q);return G.freeze(q)};
const list=(s,cat,queue=false)=>productionOptions(E,s,map,s.cities[0],cat,queue,G.economyView(E,s,map));
const action=(s,a)=>G.transition(E,s,map,{city:s.cities[0].id,...a});
const mature=edit(state,s=>{s.techs=['masonry','currency','irrigation','writing','specialties'];s.cities[0].pop=4;s.cities[0].buildings=['market','library','workshop'];s.cities[0].project=null;s.cities[0].queue=[];s.units=s.units.filter(u=>!G.isMilitary(u));s.rivals.forEach(r=>{r.treaty=null;r.war=false})});
test('callings only appear when the player can understand or owns one',()=>{
 assert(!productionGroups(state,state.cities[0]).some(([,k])=>k==='calling'));
 assert(productionGroups(mature,mature.cities[0]).some(([,k])=>k==='calling'));
 assert(!list(mature,'building').some(q=>q.p.group==='specialty'));
 assert.equal(list(mature,'calling').length,3);
});
test('local reality (including zero), not advertised maximum, is visible and exact',()=>{
 const opts=list(mature,'calling');assert(opts.every(q=>q.enabled&&q.eta&&q.cost>0));
 assert.deepEqual(opts.find(q=>q.k==='watchtown').benefit.delta,[0,0,0,0]);
 assert.deepEqual(opts.find(q=>q.k==='fairtown').benefit.delta,[0,0,0,0]);
 assert(opts.find(q=>q.k==='collegetown').benefit.delta[3]>0);
 const before=E.hash(mature);
 for(const q of opts){const result=action(mature,{type:'project',project:q.k});assert.equal(result.error,'');assert.equal(result.state.cities[0].project,q.k)}
 assert.equal(E.hash(mature),before);
});
test('queued exclusive callings never promise a second incompatible calling',()=>{
 const s=edit(mature,q=>{q.cities[0].project='warrior';q.cities[0].queue=['collegetown']});
 assert.deepEqual(callingSummary(s.cities[0]),{key:'collegetown',status:'Queued'});
 for(const row of list(s,'calling',true)){assert(!row.enabled);assert.equal(row.eta,null);assert(action(s,{type:'queue-project',project:row.k}).error)}
});
test('current work is not offered as a replacement, but repeating a unit remains legal',()=>{
 const s=edit(mature,q=>{q.cities[0].project='warrior';q.cities[0].queue=[]});
 assert.equal(productionBlock(s,s.cities[0],'warrior',map),'Building now');
 assert(list(s,'unit',true).find(q=>q.k==='warrior').enabled);
 assert.equal(action(s,{type:'queue-project',project:'warrior'}).error,'');
});
test('locked cards have no misleading turn forecast; exact unmet population/building requirements',()=>{
 const s=edit(mature,q=>{q.cities[0].pop=3;q.cities[0].buildings=[]});
 assert(list(s,'calling').every(q=>!q.enabled&&q.reason==='Requires population 4'&&q.eta===null));
 const t=edit(s,q=>q.cities[0].pop=4);
 assert.equal(list(t,'calling').find(q=>q.k==='watchtown').reason,'Requires Workshop');
});
test('one real calling finishes through the turn reducer and blocks others',()=>{
 let s=edit(mature,q=>{q.cities[0].production=G.projectCost(E,mature,'collegetown');q.cities[0].project='collegetown'});
 const r=G.transition(E,s,map,{type:'turn'});assert.equal(r.error,'');s=r.state;
 assert(s.cities[0].buildings.includes('collegetown'));assert.deepEqual(callingSummary(s.cities[0]),{key:'collegetown',status:'Established'});
 assert(list(s,'calling').every(q=>!q.enabled));assert(action(s,{type:'project',project:'watchtown'}).error)
});
import {projectYieldLabel,hasUnchosenCalling} from './production-view.js';
test('named yields and city calling shortcut communicate real choices without another reminder',()=>{
 assert(hasUnchosenCalling(mature,mature.cities[0],map));
 assert(!hasUnchosenCalling(state,state.cities[0],map));
 assert.equal(projectYieldLabel({delta:[0,0,0,0],scope:1}),'No yield today');
 assert.equal(projectYieldLabel({delta:[0,4,0,1],scope:1}),'+4 production · +1 science / turn today');
 const s=edit(mature,q=>{q.cities[0].project='collegetown'});
 assert(!hasUnchosenCalling(s,s.cities[0],map));
});
