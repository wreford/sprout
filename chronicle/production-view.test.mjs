import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {watchStart} from './watch-model.js';
import {productionGroups,productionOptions,productionBlock,callingSummary,productionDefaults,productionCategorySelection,projectCategory} from './production-view.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const {state,map}=watchStart(E,824201,{scenario:{id:'random',region:'aegean',era:'foundations',rivals:3,victory:'sandbox'}});
const edit=(s,f)=>{const q=G.clone(s);f(q);return G.freeze(q)};
const list=(s,cat,queue=false)=>productionOptions(E,s,map,s.cities[0],cat,queue,G.economyView(E,s,map));
const specializations=(s,queue=false)=>list(s,'building',queue).filter(q=>q.p.group==='specialty');
const action=(s,a)=>G.transition(E,s,map,{city:s.cities[0].id,...a});
const mature=edit(state,s=>{s.techs=['masonry','currency','irrigation','writing','specialties'];s.cities[0].pop=4;s.cities[0].buildings=['market','library','workshop'];s.cities[0].project=null;s.cities[0].queue=[];s.units=s.units.filter(u=>!G.isMilitary(u));s.rivals.forEach(r=>{r.treaty=null;r.war=false})});
test('specializations use Buildings, with no dedicated tab or early locked clutter',()=>{
 const groups=productionGroups(mature,mature.cities[0]).map(([,k])=>k);
 assert.deepEqual(groups,['unit','building','megaproject','program']);
 assert(!productionGroups(state,state.cities[0]).some(([,k])=>k==='calling'));
 assert.equal(specializations(mature).length,3);
 assert.deepEqual(list(mature,'calling'),list(mature,'building'),'old category links normalize');
 assert.equal(projectCategory('collegetown'),'building');
 assert.equal(productionCategorySelection(mature,mature.cities[0],map,'calling'),'building');
 const early=productionDefaults(state,list(state,'building'),'building');assert([...early.available,...early.situational,...early.locked].every(q=>q.p.group!=='specialty'));
 const ready=productionDefaults(mature,list(mature,'building'),'building');assert(ready.available.some(q=>q.k==='collegetown'));assert(ready.situational.some(q=>q.k==='watchtown'));assert(ready.situational.some(q=>q.k==='fairtown'));
 const active=edit(mature,q=>{q.cities[0].project='fairtown'}),queued=edit(mature,q=>{q.cities[0].queue=['fairtown']});
 assert.equal(productionCategorySelection(active,active.cities[0],map,null),'building');assert.equal(productionCategorySelection(queued,queued.cities[0],map,null),'building');
 assert.equal(productionCategorySelection(mature,mature.cities[0],map,null,{category:'calling'}),'building');
});
test('local reality (including zero), not advertised maximum, is visible and exact',()=>{
 const opts=specializations(mature);assert(opts.every(q=>q.enabled&&q.eta&&q.cost>0));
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
 for(const row of specializations(s,true)){assert(!row.enabled);assert.equal(row.eta,null);assert(action(s,{type:'queue-project',project:row.k}).error)}
});
test('current work is not offered as a replacement, but repeating a unit remains legal',()=>{
 const s=edit(mature,q=>{q.cities[0].project='warrior';q.cities[0].queue=[]});
 assert.equal(productionBlock(s,s.cities[0],'warrior',map),'Building now');
 assert(list(s,'unit',true).find(q=>q.k==='warrior').enabled);
 assert.equal(action(s,{type:'queue-project',project:'warrior'}).error,'');
});
test('locked cards have no misleading turn forecast; exact unmet population/building requirements',()=>{
 const s=edit(mature,q=>{q.cities[0].pop=3;q.cities[0].buildings=[]});
 assert(specializations(s).every(q=>!q.enabled&&q.reason==='Requires population 4'&&q.eta===null));
 const t=edit(s,q=>q.cities[0].pop=4);
 assert.equal(specializations(t).find(q=>q.k==='watchtown').reason,'Requires Workshop');
});
test('one real calling finishes through the turn reducer and blocks others',()=>{
 let s=edit(mature,q=>{q.cities[0].production=G.projectCost(E,mature,'collegetown');q.cities[0].project='collegetown'});
 const r=G.transition(E,s,map,{type:'turn'});assert.equal(r.error,'');s=r.state;
 assert(s.cities[0].buildings.includes('collegetown'));assert.deepEqual(callingSummary(s.cities[0]),{key:'collegetown',status:'Established'});
 assert(specializations(s).every(q=>!q.enabled));assert(action(s,{type:'project',project:'watchtown'}).error)
});
import {projectYieldLabel} from './production-view.js';
test('named yields communicate real choices without another reminder',()=>{
 assert.equal(projectYieldLabel({delta:[0,0,0,0],scope:1}),'No yield today');
 assert.equal(projectYieldLabel({delta:[0,4,0,1],scope:1}),'+4 production · +1 science / turn today');
 const s=edit(mature,q=>{q.cities[0].buildings.push('collegetown')});
 const menu=productionDefaults(s,list(s,'building'),'building');assert([...menu.available,...menu.situational,...menu.locked].every(q=>q.p.group!=='specialty'));assert.deepEqual(callingSummary(s.cities[0]),{key:'collegetown',status:'Established'});
});

import {packValue,readSave} from './world-saves.js';
import {cityAdvisor,planAutomation,DEFAULT_AUTO} from './automation.js';
test('a different calling replaces the queued calling atomically, with unrelated jobs and production intact',()=>{
 const s=edit(mature,q=>{const c=q.cities[0];c.project='granary';c.queue=['scout','fairtown','warrior'];c.production=G.projectCost(E,q,'collegetown')});
 const city=s.cities[0],before=E.hash(s),planning=specializations(s,true);
 assert.equal(planning.find(x=>x.k==='collegetown').reason,'Fair Town queued');
 assert.equal(planning.find(x=>x.k==='fairtown').reason,'Already queued');
 assert(action(s,{type:'queue-project',project:'collegetown'}).error);
 const choice=specializations(s).find(x=>x.k==='collegetown');
 assert(choice.enabled);assert.equal(choice.replaces,'Replaces Fair Town queued');assert.equal(choice.eta.left,0);
 const r=action(s,{type:'project',project:'collegetown'});assert.equal(r.error,'');
 const next=readSave(packValue(r.state));assert.deepEqual(next.cities[0].queue,['scout','warrior']);assert.equal(next.cities[0].production,city.production);
 assert.equal(next.cities[0].project,'collegetown');assert.equal(E.hash(s),before);
 const turned=G.transition(E,next,map,{type:'turn'});assert.equal(turned.error,'');
 assert(turned.state.cities[0].buildings.includes('collegetown'));assert(!turned.state.cities[0].buildings.includes('fairtown'));
 assert.equal(turned.state.cities[0].project,'scout');assert.deepEqual(turned.state.cities[0].queue,['warrior']);
 assert(!turned.state.log.some(l=>l.text.includes('skipped unavailable Fair Town')));
});
test('under-construction and queued callings are described distinctly; changing a plan can start it now',()=>{
 const active=edit(mature,q=>{q.cities[0].project='fairtown';q.cities[0].queue=['scout'];q.cities[0].production=13});
 assert.equal(specializations(active,true).find(x=>x.k==='collegetown').reason,'Fair Town under construction');
 assert.equal(specializations(active).find(x=>x.k==='collegetown').replaces,'Replaces Fair Town under construction');
 let r=action(active,{type:'project',project:'collegetown'});assert.equal(r.error,'');assert.equal(r.state.cities[0].production,13);assert.deepEqual(r.state.cities[0].queue,['scout']);
 const queued=edit(mature,q=>{q.cities[0].project='granary';q.cities[0].queue=['scout','fairtown','warrior'];q.cities[0].production=9});
 assert.equal(specializations(queued).find(x=>x.k==='fairtown').replaces,'Starts queued Fair Town now');
 r=action(queued,{type:'project',project:'fairtown'});assert.equal(r.error,'');assert.equal(r.state.cities[0].project,'fairtown');assert.deepEqual(r.state.cities[0].queue,['scout','warrior']);
 assert.equal(r.state.cities[0].production,9);
});
test('governor and read-only advisor keep a manually queued calling; delegated idle choices still work',()=>{
 const s=edit(mature,q=>{q.cities[0].project='granary';q.cities[0].queue=['fairtown'];q.units=[]});
 const settings={...DEFAULT_AUTO,production:true,focus:'science',horizon:0},city=s.cities[0],hash=E.hash(s);
 const advice=cityAdvisor(E,s,map,city,settings),actual=planAutomation(E,s,map,settings);
 assert.equal(advice.committed,'granary');assert.equal(actual.state.cities[0].project,'granary');assert.deepEqual(actual.state.cities[0].queue,['fairtown']);assert.equal(E.hash(s),hash);
 const idle=edit(mature,q=>{q.units=[];q.cities[0].project=null;q.cities[0].queue=[]});
 const proposal=cityAdvisor(E,idle,map,idle.cities[0],settings);
 assert(proposal.development.alternatives.some(c=>c.key==='collegetown'));
 assert.equal(idle.cities[0].project,null); // advisor did not write.
});
