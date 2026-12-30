import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngine} from './engine.js';
import * as G from './game-model.js';
import {productionChoices,rankOrders} from './automation-policy.js';
import {cityProductionAdvice,productionCategorySelection,productionOptions,productionDefaults,projectErrandLabel} from './production-view.js';
import {foundingChoiceText,openingActionLabel} from './opening.js';
import {watchStart} from './watch-model.js';
import {beginSaga,advanceSaga,sagaProgress} from './saga-engine.js';
import {readSave,saveText} from './world-saves.js';
const E=await createEngine(readFileSync(new URL('game.sp',import.meta.url),'utf8'));
const go=(s,map,a)=>{const out=G.transition(E,s,map,a);assert.equal(out.error,'',JSON.stringify(a));return out.state};
const edit=(s,fn)=>{const q=G.clone(s);fn(q);return G.freeze(q)};
const config={id:'random',region:'nile',rivals:2,era:'foundations',pace:'marathon',victory:'sandbox',openingAdventure:1,openingPace:1,expandedArms:1,expandedWorks:1,openingArtisans:2};
const start=opts=>{const landing=G.newLanding(824201,{...config,...opts}),map=G.campaignMap(landing);return {landing,map,s:go(landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id})}};
const seed=start(),map=seed.map;
const idle=edit(seed.s,s=>{s.cities[0].project=null;s.techs=['masonry','pottery','writing'];s.rivals.forEach(r=>{r.war=false});s.units=s.units.filter(u=>!G.isMilitary(u)||u.type==='traveler')});
const city=s=>s.cities[0],advice=(s,focus='balanced')=>cityProductionAdvice(E,s,map,city(s),{focus,view:G.economyView(E,s,map)});
const defend=(s,n=1)=>edit(s,q=>{for(let i=0;i<n;i++)q.units.push({id:q.nextId++,tile:city(q).tile,type:'warrior',hp:100,mp:0,home:city(q).id,fortified:true,standingFortify:true})});
const rows=(s,category,planning=false)=>productionOptions(E,s,map,city(s),category,planning,G.economyView(E,s,map));
const council=(s,map,choice=0)=>go(s,map,{type:'opening-find',key:'council',choice});
test('a fresh idle city without a local defender suggests a real military project without changing state',()=>{
 const before=E.hash(idle),a=advice(idle);assert(a&&G.MILITARY[a.key]&&a.key!=='traveler');assert.equal(a.category,'unit');assert.equal(a.reason,'City needs a defender');
 assert.equal(productionCategorySelection(idle,city(idle),map,null,a),'unit');
 assert(rows(idle,'unit').some(q=>q.k===a.key&&q.enabled));assert.equal(city(idle).project,null);assert.equal(E.hash(idle),before);
 const distant=edit(idle,s=>{const geo=G.geometryOf(s),far=map.find(t=>geo.distance(t.i,city(s).tile)>3).i;for(let i=0;i<4;i++)s.units.push({id:s.nextId++,type:'warrior',home:city(s).id,tile:far,hp:100,mp:2})});
 assert(G.MILITARY[advice(distant).key],'empire-wide troops elsewhere do not defend this town');
});
test('a peaceful city with a fortified garrison recommends useful economic production, not more infantry',()=>{
 const s=defend(idle),a=advice(s);
 assert.equal(a.key,'granary');assert.equal(a.category,'building');assert.equal(productionCategorySelection(s,city(s),map,null,a),'building');
 const opts=productionDefaults(s,rows(s,'building'),'building',a.key);assert.equal(opts.available[0].k,a.key);
 assert(!G.MILITARY[a.key]);
 // Once granary is built a newly researched workshop wins the balanced
 // unit/building tie instead of endlessly selecting the Units tab.
 const finished=edit(s,q=>{city(q).buildings=['granary'];q.techs=['masonry'];});
 assert.equal(advice(finished).key,'workshop');
 const intentional=advice(s,'military');assert(G.MILITARY[intentional.key]);assert.equal(intentional.reason,'Defense focus');
 assert.equal(productionCategorySelection(s,city(s),map,'unit',a),'unit');
 assert.equal(productionCategorySelection(s,city(s),map,'megaproject',a),'megaproject');
});
test('visible hostile troops invite reinforcement; an unseen troop or distant war alone does not',()=>{
 const s=defend(idle),geo=G.geometryOf(s),tile=geo.adjacent(city(s).tile)[0];
 const threatened=edit(s,q=>{q.rivals[0].war=true;q.rivals[0].units.push({id:90909,type:'warrior',tile,hp:100,mp:2});q.explored=[...new Set([...q.explored,tile])].sort((a,b)=>a-b)});
 const response=advice(threatened);assert(G.MILITARY[response.key]);assert.equal(response.reason,'Enemies nearby');
 const hidden=edit(threatened,q=>{q.explored=q.explored.filter(k=>k!==tile)});
 assert(!G.MILITARY[advice(hidden).key]);assert.equal(productionCategorySelection(hidden,city(hidden),map,'unit',advice(hidden)),'unit');
 const enough=defend(threatened,2);assert(!G.MILITARY[advice(enough).key]);
});
test('active, queued, and repeated work takes precedence; explicit tabs preserve the previous control',()=>{
 const s=defend(idle);
 for(const [patch,category] of [[{project:'workshop'},'building'],[{queue:['warrior']},'unit'],[{repeatProject:'warrior'},'unit']]){
  const committed=edit(s,q=>Object.assign(city(q),patch));
  assert.equal(advice(committed),null);assert.equal(productionCategorySelection(committed,city(committed),map,null,null),category);
  assert.equal(productionCategorySelection(committed,city(committed),map,'megaproject',null),'megaproject');
 }
});
test('a recommendation remains visible even for an earlier unit when an upgrade exists',()=>{
 const s=edit(idle,q=>{q.techs.push('bronze')});
 const opts=rows(s,'unit'),candidate=opts.find(q=>q.k==='warrior'&&q.enabled);
 assert(candidate);
 assert(productionDefaults(s,opts,'unit').earlier.some(q=>q.k==='warrior'));
 assert.equal(productionDefaults(s,opts,'unit','warrior').available[0].k,'warrior');
});
test('the shared Sprout priorities are actually called and no forecast or transition runs on opening the chooser',()=>{
 const calls=[],engine=new Proxy(E,{get(target,key){if(key==='runPolicy')return (name,args)=>{calls.push(name);return target.runPolicy(name,args)};const value=target[key];return typeof value==='function'?value.bind(target):value}});
 const s=defend(idle),view=G.economyView(E,s,map);
 const a=cityProductionAdvice(engine,s,map,city(s),{view});
 assert(a);assert(calls.includes('production-priority'));assert(calls.includes('strategy-priority'));assert(!calls.includes('forecast-estimate'));assert(calls.length<180,calls.length);
 // No change to existing planner eligibility or standing training cap.
 const legal=Object.entries(G.PROJECTS).filter(([k])=>G.availableProject(s,city(s),k,map));
 assert(!productionChoices(E,s,city(s),legal,{train:true,trainMilitary:true}).some(q=>q.category==='military'));
});
test('new artisan council actually begins a Granary; legacy council still trains Infantry',()=>{
 const {s,map}=start(),q=G.pendingFinds(s).find(q=>q.key==='council');
 assert.equal(s.openingArtisans,2);assert.match(foundingChoiceText(s,q,G.OPENING_FINDS.council.choices[0]),/builds a granary/);
 const chosen=council(s,map);assert.equal(city(chosen).project,'granary');assert.equal(city(chosen).production,8);assert.equal(chosen.units.filter(u=>u.type==='warrior').length,0);
 assert.equal(chosen.fieldFinds.find(q=>q.key==='council').detail,'Builder joins · +8 production · capital builds Granary');
 const guard=council(s,map,1),u=guard.units.find(u=>u.type==='warrior');assert(G.standingFortified(u));assert.equal(u.mp,0);
 const legacy=start({openingArtisans:0});const old=council(legacy.s,legacy.map);assert.equal(city(old).project,'warrior');assert.match(old.fieldFinds.find(q=>q.key==='council').detail,/capital trains Infantry/);
 const saved=G.current(readSave(saveText(G.commit(G.newArchive(s.seed,true),chosen))));assert.equal(saved.openingArtisans,2);
});
test('the artisan choice never replaces an explicitly chosen or invested project, queue, repeat, or a late claim',()=>{
 const {s,map}=start();
 const manual=go(go(s,map,{type:'project',city:city(s).id,project:'warrior'}),map,{type:'project',city:city(s).id,project:'builder'});
 for(const t of [manual,edit(s,q=>{city(q).production=1}),edit(s,q=>{city(q).queue=['scout']}),edit(s,q=>{city(q).repeatProject='builder'}),edit(s,q=>{q.turn=2})]){
  const old=city(t),out=council(t,map),c=city(out);assert.equal(c.project,old.project);assert.equal(c.production,old.production+8);assert.deepEqual(c.queue,old.queue);assert.equal(c.repeatProject,old.repeatProject);
  const q=G.pendingFinds(t).find(q=>q.key==='council');assert.match(foundingChoiceText(t,q,G.OPENING_FINDS.council.choices[0]),/stays in place/);
 }
});
test('Watch and a newly entered saga world retain the explicit founding-rule marker, not archived worlds',()=>{
 const watched=watchStart(E,824201,{scenario:{...config,openingAdventure:0}});
 assert.equal(council(watched.state,watched.map).cities[0].project,'granary');
 const a=beginSaga(G,G.newArchive(824201,true,{id:'random',pace:'marathon'})).archive,s=G.clone(G.current(a)),tile=G.originTile(s);s.landing=false;
 s.cities=[{id:1234,name:'First',tile,buildings:[]},{id:1235,name:'Second',tile:tile+1,buildings:[]}];s.techs=['writing','pottery','masonry','irrigation'];s.expeditions=[{world:'eloi',choice:2,artifact:'Eloi token',turn:20},{world:'roc',choice:2,artifact:'Guardian clasp',turn:24}];s.gold=8000;s.turn=27;
 const book=G.commit(a,G.freeze(s),true);assert(sagaProgress(G,book).complete);const next=advanceSaga(G,E,book,{openingArtisans:2});assert.equal(next.error,'');
 assert.equal(G.current(next.archive).openingArtisans,2);assert.equal(G.current(next.archive.saga.worlds.stranded).openingArtisans,undefined);
});
test('real building errand preview counts actual completed buildings and wonders, never units or selection itself',()=>{
 const landing=G.newLanding(824201,{id:'gateway',region:'aegean',victory:'sandbox'}),map=G.campaignMap(landing),site=landing.gateSites[0];
 const settled=go(landing,map,{type:'settle',unit:landing.units.find(u=>u.type==='settler').id});
 const prepared=edit(settled,q=>{const atlas=q.units.find(u=>u.type==='traveler');atlas.tile=site;atlas.hp=80;atlas.mp=3;q.traveler.charge=4;q.attunedGates=[site];q.gatewayLinks={[site]:'sampo'};q.explored=G.geometryOf(q).around(site,3).slice();q.arrivalQuestRewarded=true;});
 let s=go(prepared,map,{type:'expedition',tile:site,choice:1}),errand=v=>v.expeditions[0].boon.errand;
 assert.equal(errand(s).kind,'build');assert.equal(errand(s).done,0);assert.equal(projectErrandLabel(s,'granary'),'Gate quest 0/2 · +18 gold when done');assert.equal(projectErrandLabel(s,'warrior'),'');
 s=edit(s,q=>{city(q).project=null;q.techs=['masonry']});const buildingRows=productionOptions(E,s,map,city(s),'building',false,G.economyView(E,s,map));
 assert(buildingRows.find(q=>q.k==='granary').errand);assert.equal(buildingRows.find(q=>q.k==='library').errand,'');
 const wonders=productionOptions(E,s,map,city(s),'megaproject',false,G.economyView(E,s,map));assert(wonders.find(q=>q.k==='pyramid').errand);
 const infantry=go(s,map,{type:'project',city:city(s).id,project:'warrior'});assert.equal(errand(infantry).done,0);
 const builtUnit=go(edit(infantry,q=>{city(q).production=G.projectCost(E,q,'warrior')}),map,{type:'turn'});assert.equal(errand(builtUnit).done,0);assert(builtUnit.units.some(u=>u.type==='warrior'));
 const granary=go(builtUnit,map,{type:'project',city:city(builtUnit).id,project:'granary'});assert.equal(errand(granary).done,0);
 const built=go(edit(granary,q=>{city(q).production=G.projectCost(E,q,'granary')}),map,{type:'turn'});assert.equal(errand(built).done,1);assert.match(projectErrandLabel(built,'workshop'),/1\/2/);
 const final=go(edit(built,q=>{city(q).project='pyramid';city(q).production=G.projectCost(E,q,'pyramid')}),map,{type:'turn'});
 assert.equal(errand(final).done,2);assert.notEqual(errand(final).turn,undefined);assert.equal(projectErrandLabel(final,'workshop'),'');
});
test('optional discovery labels communicate the actual action without another notice',()=>{
 assert.equal(openingActionLabel('archive'),'Investigate archive');assert.equal(openingActionLabel('council'),'Meet the council');
});

import {expansionMilestoneOffer,expansionMilestoneHtml} from './production-view.js';
test('earned settlement milestone is an optional capital expansion alternative, with real reducer and preserved orders',()=>{
 // Controlled Nile start: put the real capital at the T21 milestone condition,
 // then have the existing reducer actually earn (not fabricate) its receipt.
 const {s,map}=start({size:'compact'}),founded=council(s,map);
 let ready=edit(founded,q=>{q.turn=21;q.techs=['masonry','bronze','irrigation','herding'];q.cities[0].project=null;q.cities[0].production=7;q.cities[0].pop=5;q.cities[0].buildings=['granary','workshop'];q.units.push({id:q.nextId++,type:'warrior',home:q.cities[0].id,tile:q.cities[0].tile,hp:100,mp:0,fortified:true,standingFortify:true})});
 ready=go(ready,map,{type:'work-policy',city:ready.cities[0].id,key:'balanced'});
 assert(G.pendingFinds(ready).some(q=>q.key==='crossroads'));
 const c=ready.cities[0],view=G.economyView(E,ready,map),a=cityProductionAdvice(E,ready,map,c,{view,focus:'expansion'}),option=productionOptions(E,ready,map,c,'unit',false,view).find(q=>q.k==='settler');
 assert.equal(a.key,'settler');assert(option.enabled);
 const hash=E.hash(ready),offer=expansionMilestoneOffer(ready,c,a,{option});
 assert.deepEqual(offer,{key:'crossroads',title:'A civilization takes root',reward:'Settler joins · +12 food'});
 assert.match(expansionMilestoneHtml(offer),/data-do="opening-detail" data-key="crossroads"/);
 assert.match(expansionMilestoneHtml(offer),/Settler joins · \+12 food/);
 assert.doesNotMatch(expansionMilestoneHtml(offer),/opening-choose/);
 assert.equal(E.hash(ready),hash);
 for(const no of [expansionMilestoneOffer(ready,c,a,{planning:true,option}),expansionMilestoneOffer(ready,c,{key:'warrior'},{option}),expansionMilestoneOffer(ready,c,a,{option:{...option,enabled:false}}),expansionMilestoneOffer(ready,{...c,id:-1},a,{option}),expansionMilestoneOffer(ready,c,a,{option:null})]){assert.equal(no,null);assert.equal(expansionMilestoneHtml(no),'')}
 // Choosing ordinary production instead leaves the reward intact.
 const manual=go(ready,map,{type:'project',city:c.id,project:'settler'});
 assert.equal(manual.cities[0].production,c.production);assert.equal(manual.cities[0].project,'settler');assert(G.pendingFinds(manual).some(q=>q.key===offer.key));
 // The very same existing decision supports a different reward too.
 const alternate=go(ready,map,{type:'opening-find',key:offer.key,choice:1});
 assert.equal(alternate.cities[0].production,c.production+28);
 assert.equal(alternate.units.filter(u=>u.type==='settler').length,ready.units.filter(u=>u.type==='settler').length);
 const count=ready.units.filter(u=>u.type==='settler').length;
 const claim=go(ready,map,{type:'opening-find',key:offer.key,choice:0});
 assert.equal(claim.units.filter(u=>u.type==='settler').length,count+1);
 assert.equal(claim.cities[0].food,c.food+12);assert.equal(claim.cities[0].production,c.production);assert.equal(claim.cities[0].project,c.project);assert.deepEqual(claim.cities[0].queue,c.queue);
 assert.equal(expansionMilestoneOffer(claim,claim.cities[0],a,{option}),null);
 assert(G.transition(E,claim,map,{type:'opening-find',key:offer.key,choice:0}).error);
 const restored=G.current(readSave(saveText(G.commit(G.newArchive(ready.seed,true),claim))));
 assert.equal(expansionMilestoneOffer(restored,restored.cities[0],a,{option}),null);
 assert.equal(E.hash(ready),hash);
});
